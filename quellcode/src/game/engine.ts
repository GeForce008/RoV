// ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
// Auralis-Engine: Three.js-Welt, Third-Person-Steuerung, aktives Kampfsystem
// (leicht/schwer, Blocken, Ausweichen, F√§higkeiten, Krits, Treffer-Feedback),
// Gegner-KI, Sammelknoten, NPCs, simulierte Mitspieler, Wetter & Tag/Nacht.
// Die Kampflogik ist datengetrieben (WEAPONS in state.ts) und damit modular
// f√ºr alle 14 Waffenarten der Stufe 2.
// ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
import * as THREE from "three";
// Stufe 38: Klassischer THREE.WebGLRenderer (WebGL2). Der WebGPURenderer
// mit forceWebGL (Stufe 31‚Äì37, Node-Renderer) kompilierte beim ersten Frame
// tausende Materialien einzeln TSL->GLSL ohne Program-Cache (Log: 38 s
// "Shader kompilieren"). Der klassische Renderer cached Programme nach
// Material-Parametern, identische Materialien teilen sich ein Programm.
// Wasser/Himmel sind wieder GLSL-ShaderMaterial, Terrain
// MeshStandardMaterial + onBeforeCompile (Formeln wie Stufe 31/32).
// WICHTIG Build: build.mjs darf "three" NICHT mehr auf three.webgpu.js
// aliasen (dort fehlt WebGLRenderer) ‚Äì Alias muss raus (Parent).
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { texturMaterial } from "./texturen";
import { DISCOVERY_RADIUS, POI_DISCOVERY_RADIUS, discoveryCellsAround } from "./karte";
import { debugLog, installDebugLog, loadPhase, loadProgress, loadSummary, memInfo } from "./debuglog";
import { buildWeltOverrides, mergeBericht, mergeWeltOverrides3, stabileObjektId, uploadWeltOverrides, weltOverridesLeer } from "./weltOverrides";
import { cacheBustUrl, EDITOR_VERSION, hasEditorMarker, isEditorAppLocation, weltOverridesInfo, weltOverridesUrls, type WeltOverridesInfo } from "./editorBoot";
import {
  analyzeColliderFix, autoColliderLocals, auswahlBounds, colliderInBounds, gateColliderLocals,
  localFromWorld, paletteColliderLocals, transformColliderSpec,
  matchColliderChange, planColliderFix, specOf, specsEqual, worldFromLocal,
  type ColliderChange, type ColliderFixBericht, type ColliderFixOptionen,
  type ColliderSpec, type LocalCollider,
} from "./colliderEditor";
import { GAME_VERSION } from "./sponsors";
import { fetchWeltLive, fetchWeltLiveMeta, publishWeltLive } from "./firebase";
import { applyVoiceSettings, speakGreeting, speakQuest, speakStoryDialogue, speakThanks } from "./speech";
import { bauplanFuerPaletteTyp, parsePaletteTyp } from "./bauplanKatalog";
import {
  clampPolygon, deformierePunkt, eigenBauplanId, polygonIstStandard,
  standardPolygon, texturAnwendungNormalisieren, texturPruefen,
  type EigenBauplan, type EditorTextur, type PolygonDeform,
  type TexturAnwendung,
} from "./editorExtras";
import {
CONTRACTS,
FACTIONS,
FACTION_QUESTS,
GUILD_QUESTS,
GUILD_HALL_EVENTS,
ITEMS,
LEVEL_CAP,
MOUNTS,
QUESTS,
SADDLE_COLORS,
mountDef,
REGIONS,
STORY_QUESTS,
WEEKLY_CHALLENGES,
addRegionInfluence,
currentMutation,
currentSeasonEvent,
dayKey,
noteExpertise,
objectiveMatches,
periodProgress,
regionAt,
seasonKey,
weekKey,
STATUS_INFO,
WEAPONS,
activeTrophies,
armorWeight,
effectiveAttrs,
houseComfort,
houseStageDef,
houseStageOf,

gearScore,
maxHp,
maxMana,
maxStamina,
professionXpForLevel,
FISH_SPECIES,
FISHING_SPOTS,
FISHING_MAX_LEVEL,
fishingSpotById,
fishingLevelFromXp,
SIDE_QUESTS,
TREASURE_MAPS,
nearestServiceNpc,
STALL_NPC_IDS,
COMPANION_NPC_IDS,
VIEWPOINTS,
STARSTONES,
currentSeason,
SEASON_LABELS,
weaponSkinDef, companionDef,
companionLevel, PROFESSION_QUESTS, MOUNT_RACES, mountCareFactor,
LEGENDARY_QUESTS, questMarkersFor, RARITY,
type QuestMarker, type QuestMarkerState, arenaModeDef, fortressTokenBonus, mutationAffixes, mutationTierFactor, pvpSeasonKey, weeklyRaidChallenge,
type SeasonId,
type FishingRegion,
rollGear,
weaponXpForLevel,
xpForLevel,
type GameState,
type ObjectiveDef,
type ObjectiveProgress,
type StatusId,
type WeaponId,
BALANCE,
DEFAULT_KEYBINDS,

CRAFT_PLOTS_RAW,
CRAFT_HOUSE_PROFESSIONS,
WORLD_SCALE,
STATIONS_RAW,
FISHING_SPOTS_RAW,
TREASURE_MAPS_RAW,
VIEWPOINTS_RAW,
STARSTONES_RAW,
DISCOVERY_XP,
POTION_EFFECTS,
HEAL_POTIONS_BEST_FIRST,
MANA_POTIONS_BEST_FIRST,
BAZAAR_STALLS,
npcShopForNpcName,
UNDERGROUND_CITY,
UNDERGROUND_STATIONS,
FACTION_TERRITORIES,
factionTerritoryAt
} from "./state";

/** Stufe 30: Welt 1,7x linear (780 m -> 1326 m, Fl√§che ~2,9x).
 *  Bau-Regime: Alle build*-Funktionen arbeiten weiter in den alten
 *  Koordinaten (Literale/Daten unver√§ndert). Am Ende von buildWorld()
 *  skaliert scaleWorldPositions() die fertige Szene + Kollisions-/
 *  Boden-/Interaktionsdaten um den Ursprung: Orte, H√§user und Objekte
 *  r√ºcken auseinander, ihre Gr√∂√üen bleiben gleich. Danach gilt das
 *  Laufzeit-Regime: Spieler/NPCs/Gegner/Quests/Karten in neuen
 *  Koordinaten, terrainHeight() rechnet intern auf alte zur√ºck.
 *  Instanz-Koordinaten (x~4000: Dungeons/Raids/Haus/Gildenhalle/
 *  Vorschau/Tiefenstadt) werden nie skaliert.
 *  Stufe 54/55 (Rainer): Welt wirklich physisch gr√∂√üer wie New World,
 *  Schritt f√ºr Schritt ‚Äì Nordlande (K√∂nigssteppe, roh z bis ‚àí770) und
 *  Ostlande (Smaragdlande, roh x bis 940) in Rohkoordinaten gebaut und
 *  mit skaliert (Laufzeit Ost bis ca. x=1600). Die Instanzen sind daf√ºr
 *  von x~1500 auf x~4000 ger√ºckt; Instanz-Schwelle ist x > 2000. */
export const W = (v: number) => v * WORLD_SCALE;
const INSTANCE_X = 2000; // Stufe 55: Ostlande Laufzeit bis ca. 1660, Instanzen x~4000
let worldScaled = false;
/** Stufe 40: Version des Shader-Warmups f√ºr den localStorage-Marker.
 *  Bei Material-/Shader-√Ñnderungen erh√∂hen ‚Äì dann gilt der n√§chste
 *  Start wieder als ‚Äûkalt‚Äú (kein Cache-Verdacht, kleine Chunks). */
const SHADER_WARMUP_VERSION = "stufe42-v1";
const SHADER_WARMUP_MARKER_KEY = "auralis-shader-warm-v1";

const POIS_RAW = [
  { id: "stadt", name: "Grauwacht (Stadt)", x: 0, z: 72, icon: "üè∞" },
  { id: "wald", name: "Gr√ºnwald", x: -72, z: 6, icon: "üå≤" },
  { id: "see", name: "Stillsee", x: -34, z: -42, icon: "üé£" },
  { id: "berge", name: "Eisenz√§hne (Berge)", x: 92, z: -88, icon: "‚õ∞Ô∏è" },
  { id: "ruinen", name: "Ruinen von Karath", x: -84, z: -84, icon: "üèõÔ∏è" },
  { id: "festung", name: "Festung Sturmwacht", x: 88, z: -38, icon: "‚öîÔ∏è" }, // v4.8.1: neu n√∂rdlich des alten, von Ronny eingerissenen Standorts,
  { id: "kueste", name: "Banditenk√ºste", x: 46, z: 104, icon: "üè¥‚Äç‚ò†Ô∏è" },
  { id: "boss", name: "Goraths Revier", x: 34, z: -118, icon: "üíÄ" },
  { id: "frostmark", name: "Frostmark (Schneegebiet)", x: -150, z: -185, icon: "‚ùÑÔ∏è" },
  { id: "moor", name: "Nebelmoor (Sumpf)", x: 175, z: 70, icon: "üå´Ô∏è" },
  { id: "wueste", name: "Sandmeer (W√ºste)", x: 232, z: -58, icon: "üèúÔ∏è" },
  { id: "hochland", name: "Windh√∂he (Hochland)", x: -198, z: -32, icon: "üå¨Ô∏è" },
  { id: "frosthoehle", name: "Frosth√∂hle (Expedition)", x: -168, z: -218, icon: "üßä" },
  { id: "moorruine", name: "Versunkene Ruine (Expedition)", x: 204, z: 92, icon: "üèõÔ∏è" },
  { id: "salzhafen", name: "Salzhafen (Hafenstadt)", x: -165, z: 92, icon: "‚öì" },
  { id: "gruenau", name: "Dorf Gr√ºnau", x: -98, z: 48, icon: "üè°" },
  { id: "sturmblick", name: "Au√üenposten Sturmblick", x: 132, z: 18, icon: "üóº" },
  { id: "aschenlande", name: "Aschenwacht (Vulkanland)", x: 208, z: -188, icon: "üåã" },
  { id: "vulkan", name: "Vulkan der Aschenlande", x: 252, z: -238, icon: "üî•" },
  { id: "rebenhain", name: "Rebenhain (H√ºgelland)", x: -258, z: 52, icon: "üçá" },
  { id: "glutkammer", name: "Glutkammer (Expedition)", x: 226, z: -206, icon: "üåã" },
  { id: "weinkeller", name: "Weinkeller-Katakomben (Expedition)", x: -248, z: 30, icon: "üç∑" },
  { id: "gildenhalle", name: "Gildenhalle von Grauwacht", x: -38, z: 68, icon: "üè∞" },
  { id: "handwerksviertel", name: "Handwerksviertel von Grauwacht", x: 74, z: 72, icon: "üî®" },
  { id: "sturmthron", name: "Sturmthron von Veyra (Raid)", x: 142, z: 28, icon: "‚ö°" },
  { id: "pirateninsel", name: "Sturmhafen (Pirateninsel)", x: -285, z: 228, icon: "üè¥‚Äç‚ò†Ô∏è" },
  { id: "piratenlager", name: "Piratenlager von Sturmhafen", x: -330, z: 215, icon: "‚ò†Ô∏è" },
  { id: "krakenarena", name: "Arena des Krakenkapit√§ns", x: -238, z: 248, icon: "ü¶ë" },
  { id: "dschungel", name: "Yumara (Dschungelstadt)", x: 235, z: 222, icon: "üå¥" },
  { id: "blattheim", name: "Dorf Blattheim", x: 264, z: 202, icon: "üè°" },
  { id: "tempelruinen", name: "Tempelruinen von Yumara", x: 200, z: 246, icon: "üóø" },
  { id: "sonnentempel", name: "Sonnentempel (Expedition)", x: 196, z: 252, icon: "‚òÄÔ∏è" },
  { id: "sonnenarena", name: "Arena des Sonnenjaguars", x: 278, z: 262, icon: "üêÜ" },
  { id: "tiefenbahnhof", name: "Tiefenbahnhof Grauwacht ¬∑ Zug in die Tiefenstadt", x: -28, z: 118, icon: "üöÇ" },
  // Stufe 53 (Rainer): Gebiete gr√∂√üer und besser aufgeteilt wie New World ‚Äì
  // die bisher leeren Zwischenr√§ume sind jetzt eigene Teilgebiete mit
  // Namen, Levelbereich und Entdeckungs-XP statt namenloser Wildnis.
  { id: "ostmark", name: "Ostmark-Wiesen", x: 150, z: -40, icon: "üåæ" },
  { id: "westwald", name: "Westwald", x: -150, z: -70, icon: "üå≤" },
  { id: "suedwiesen", name: "S√ºdwiesen", x: 72, z: 88, icon: "üåº" },
  { id: "frostpass", name: "Frostpass", x: -228, z: -118, icon: "üèîÔ∏è" },
  { id: "aschenrand", name: "Aschenrand", x: 168, z: -120, icon: "üåã" },
  { id: "nordwildnis", name: "Nordwildnis", x: 16, z: -156, icon: "üê∫" },
  // Stufe 54 (Rainer): Die Welt wird wirklich physisch gr√∂√üer wie New World,
  // Schritt f√ºr Schritt. Schritt 1: die Nordlande (K√∂nigssteppe) ‚Äì neues,
  // riesiges Land n√∂rdlich der bisherigen Welt, durchs Nordtor erreichbar.
  { id: "nordtor", name: "Nordtor zur K√∂nigssteppe", x: 24, z: -268, icon: "üß≠" },
  { id: "koenigssteppe", name: "Feste K√∂nigsblick (K√∂nigssteppe)", x: 30, z: -430, icon: "üè∞" },
  { id: "spiegelsee", name: "Spiegelsee", x: -140, z: -520, icon: "üé£" },
  { id: "koenigsruinen", name: "K√∂nigsruinen", x: 190, z: -610, icon: "üèõÔ∏è" },
  { id: "turmderwinde", name: "Turm der Winde", x: -230, z: -640, icon: "üóº" },
  { id: "steppenweite", name: "Weite der K√∂nigssteppe", x: 40, z: -560, icon: "üåæ" },
  // Stufe 55 (Rainer): ‚ÄûDann bau weiter oder was‚Äú ‚Äì Schritt 2 der echten
  // Welt-Vergr√∂√üerung: die Ostlande (Smaragdlande) √∂stlich von Sandmeer,
  // Aschenlande und Nebelmoor, durchs Osttor erreichbar.
  { id: "osttor", name: "Osttor zu den Smaragdlanden", x: 338, z: -96, icon: "üß≠" },
  { id: "smaragdlande", name: "Smaragdwacht (Smaragdlande)", x: 560, z: -120, icon: "üåø" },
  { id: "smaragdsee", name: "Smaragdsee", x: 700, z: 30, icon: "üé£" },
  { id: "kristallruinen", name: "Kristallruinen", x: 800, z: -320, icon: "üíé" },
  { id: "morgenroeteturm", name: "Turm der Morgenr√∂te", x: 860, z: 90, icon: "üóº" },
  { id: "smaragdwald", name: "Smaragdwald", x: 640, z: -300, icon: "üå≤" },
] as const;

/**
 * Stufe 53: Gebietsradius je Ort in Metern (exportiert skaliert f√ºr die
 * 1326-m-Welt). Gro√üe Territorien wie in New World: Ein Gebiet gilt, bis
 * man wirklich im n√§chsten ist ‚Äì nicht mehr nur 62 m um jeden Punkt,
 * dazwischen ‚ÄûWildnis‚Äú. Kleine Orte (Halle, Bahnhof, Dungeon-Eing√§nge)
 * bleiben klein und gewinnen in ihrer N√§he trotzdem (normierter
 * Abstand in updateZone).
 */
const ZONE_RADIUS_RAW: Record<string, number> = {
  stadt: 82, wald: 88, see: 56, berge: 88, ruinen: 68, festung: 74,
  kueste: 62, boss: 58, frostmark: 112, moor: 98, wueste: 108,
  hochland: 102, frosthoehle: 46, moorruine: 46, salzhafen: 84,
  gruenau: 58, sturmblick: 60, aschenlande: 112, vulkan: 72,
  rebenhain: 102, glutkammer: 46, weinkeller: 46, gildenhalle: 42,
  handwerksviertel: 52, sturmthron: 48, pirateninsel: 94,
  piratenlager: 52, krakenarena: 52, dschungel: 98, blattheim: 56,
  tempelruinen: 58, sonnentempel: 46, sonnenarena: 52,
  tiefenbahnhof: 34, ostmark: 92, westwald: 92, suedwiesen: 72,
  frostpass: 88, aschenrand: 88, nordwildnis: 92,
  // Stufe 54: Nordlande ‚Äì gro√üe Zonen wie in New World
  nordtor: 44, koenigssteppe: 86, spiegelsee: 92, koenigsruinen: 96,
  turmderwinde: 80, steppenweite: 130,
  // Stufe 55: Ostlande ‚Äì gro√üe Zonen wie in New World
  osttor: 46, smaragdlande: 88, smaragdsee: 94, kristallruinen: 98,
  morgenroeteturm: 82, smaragdwald: 140,
};
export const ZONE_RADIUS: Record<string, number> = Object.fromEntries(
  Object.entries(ZONE_RADIUS_RAW).map(([k, v]) => [k, v * WORLD_SCALE]),
);

/**
 * Stufe 53: Stra√üennetz, das die gro√üen Gebiete verbindet (wie die
 * Wege zwischen den Territorien in New World). Bau-Koordinaten (roh),
 * eine Quelle f√ºr Gel√§ndefarbe, Weltkarte und Vegetations-Freihaltung.
 * Festung Sturmwacht steht seit v4.8.1 roh bei (88,-38).
 */
export const ROAD_SEGMENTS: [number, number, number, number][] = [
  [0, -118, 0, 72], // Grauwacht ‚Üí Norden (Stillsee/Ruinen-Weg)
  [0, 72, 0, 118], // Grauwacht ‚Üí S√ºdtor/Tiefenbahnhof
  [-16, 72, -98, 80], [-98, 80, -162, 88], // K√ºstenstra√üe ‚Üí Gr√ºnau ‚Üí Salzhafen
  [-165, 92, -258, 52], // Salzhafen ‚Üí Rebenhain
  [-98, 48, -84, -20], [-84, -20, -84, -72], // Gr√ºnau ‚Üí Ruinen von Karath
  [-98, 48, -72, 6], // Gr√ºnau ‚Üí Gr√ºnwald
  [0, 72, 62, -38], [62, -38, 132, 18], // Grauwacht ‚Üí Festung ‚Üí Sturmblick
  [132, 18, 175, 70], // Sturmblick ‚Üí Nebelmoor
  [175, 70, 228, -48], // Nebelmoor ‚Üí Sandmeer
  [228, -48, 208, -188], // Sandmeer ‚Üí Aschenwacht
  [-98, 48, -198, -32], // Gr√ºnau ‚Üí Windh√∂he
  [-198, -32, -150, -185], // Windh√∂he ‚Üí Frostmark
  [-258, 52, -198, -32], // Rebenhain ‚Üí Windh√∂he
  [0, -40, 66, -62], // Nordstra√üe ‚Üí Eisenz√§hne
  [88, 30, 64, 92], // Festung ‚Üí S√ºdwiesen/Banditenk√ºste
  [0, 72, -38, 68], // Grauwacht ‚Üí Gildenhalle
  // Stufe 54: Stra√üen in die neuen Nordlande (K√∂nigssteppe)
  [16, -156, 24, -268], [24, -268, 28, -360], [28, -360, 30, -430], // Nordwildnis ‚Üí Nordtor ‚Üí Feste K√∂nigsblick
  [30, -430, -60, -478], [-60, -478, -128, -496], // Feste ‚Üí Spiegelsee (S√ºdufer)
  [30, -430, 118, -522], [118, -522, 186, -600], // Feste ‚Üí K√∂nigsruinen
  [-128, -496, -196, -584], [-196, -584, -228, -632], // Spiegelsee ‚Üí Turm der Winde
  [208, -188, 238, -318], [238, -318, 150, -408], [150, -408, 44, -428], // Aschenwacht ‚Üí Oststra√üe ‚Üí Feste
  [-150, -185, -186, -322], [-186, -322, -160, -452], [-160, -452, -134, -492], // Frostmark ‚Üí Weststra√üe ‚Üí Spiegelsee
  // Stufe 55: Stra√üen in die neuen Ostlande (Smaragdlande)
  [232, -58, 338, -96], [338, -96, 452, -112], [452, -112, 560, -120], // Sandmeer ‚Üí Osttor ‚Üí Smaragdwacht
  [208, -188, 330, -210], [330, -210, 470, -170], [470, -170, 552, -128], // Aschenwacht ‚Üí Smaragdwacht (Nordstra√üe)
  [175, 70, 300, 44], [300, 44, 452, -40], [452, -40, 552, -112], // Nebelmoor ‚Üí Smaragdwacht (S√ºdstra√üe)
  [560, -120, 640, -40], [640, -40, 688, 18], // Smaragdwacht ‚Üí Smaragdsee (Westufer)
  [560, -120, 660, -220], [660, -220, 788, -308], // Smaragdwacht ‚Üí Kristallruinen
  [688, 18, 780, 60], [780, 60, 852, 86], // Smaragdsee ‚Üí Turm der Morgenr√∂te
  [560, -120, 560, -300], [560, -300, 640, -300], // Smaragdwacht ‚Üí Smaragdwald
];

export const POIS = POIS_RAW.map((p) => ({ ...p, x: W(p.x), z: W(p.z) }));

/**
 * Stufe 43: Jede Meeres-√úberfahrt hat ihren eigenen gro√üen Steg mit
 * Kapit√§n-NPC und Karten-Markierung (‚õµ auf Minimap + Weltkarte).
 */
const FERRY_PIERS_RAW = [
  { id: "salz-yumara", from: "Salzhafen", to: "Yumara", captain: "Kapit√§nin Ilka", cost: 60, x: -192, z: 136 },
  { id: "salz-sturm", from: "Salzhafen", to: "Sturmhafen", captain: "Kapit√§n Joren", cost: 40, x: -178, z: 136 },
  { id: "sturm-salz", from: "Sturmhafen", to: "Salzhafen", captain: "Kapit√§n Roan", cost: 40, x: -285, z: 184 },
  { id: "yumara-salz", from: "Yumara", to: "Salzhafen", captain: "Kapit√§nin Tia", cost: 60, x: 235, z: 184 },
] as const;
/** F√§hrstege in der 1326-m-Welt (Rohkoordinaten √ó WORLD_SCALE). */
export const FERRY_PIERS = FERRY_PIERS_RAW.map((p) => ({ ...p, x: p.x * WORLD_SCALE, z: p.z * WORLD_SCALE }));

/**
 * Stufe 43: Gasth√§user als Respawn-Punkt wie in New World ‚Äì bei der
 * Wirtin am Gasthaus mit E setzen, nach dem Tod dort erwachen.
 * x/z = Punkt vor der Gasthaust√ºr, an dem man erwacht.
 */
const INNS_RAW = [
  { id: "grauwacht", name: "Gasthaus ‚ÄûZum Goldenen Krug‚Äú", city: "Grauwacht", innkeeper: "Wirtin Hanna", x: -26.5, z: 52 },
  { id: "salzhafen", name: "Gasthaus ‚ÄûZur Salzgischt‚Äú", city: "Salzhafen", innkeeper: "Wirtin Grete", x: -184, z: 79.5 },
  { id: "rebenhain", name: "Gasthaus Rebenkrug", city: "Rebenhain", innkeeper: "Wirtin Rosa", x: -258, z: 46 },
  { id: "sturmhafen", name: "Taverne ‚ÄûZum goldenen Anker‚Äú", city: "Sturmhafen", innkeeper: "Wirtin Coco", x: -294, z: 217.5 },
  { id: "yumara", name: "Gasthaus ‚ÄûZur Orchidee‚Äú", city: "Yumara", innkeeper: "Wirtin Lani", x: 246, z: 216 },
  { id: "smaragdwacht", name: "Gasthaus ‚ÄûZum Smaragdblatt‚Äú", city: "Smaragdwacht", innkeeper: "Wirtin Tilda", x: 544, z: -104 }, // Stufe 55: Ostlande
] as const;
/** Gasth√§user in der 1326-m-Welt (Rohkoordinaten √ó WORLD_SCALE). */
export const INNS = [
  ...INNS_RAW.map((inn) => ({ ...inn, x: inn.x * WORLD_SCALE, z: inn.z * WORLD_SCALE })),
  { id: "tiefenstadt", name: "Gasthaus ‚ÄûZum Kristallherz‚Äú", city: "Tiefenstadt", innkeeper: "Wirtin Selma", x: 3850, z: 2185 },
] as const;

/** Schnellreise-Schreine mit Position (f√ºr Respawn am n√§chsten Schrein). */
const SHRINE_POINTS_RAW = [
  { id: "stadt", name: "Grauwacht", x: 10, z: 62 },
  { id: "salzhafen", name: "Salzhafen", x: -156, z: 82 },
  { id: "gruenau", name: "Dorf Gr√ºnau", x: -92, z: 42 },
  { id: "sturmblick", name: "Au√üenposten Sturmblick", x: 126, z: 12 },
  { id: "festung", name: "Festung Sturmwacht", x: 62, z: -38 },
  { id: "ruinen", name: "Ruinen von Karath", x: -62, z: -76 },
  { id: "see", name: "Stillsee", x: -14, z: -24 },
  { id: "berge", name: "Eisenz√§hne", x: 58, z: -52 },
  { id: "frostmark", name: "Frostmark", x: -143, z: -180 },
  { id: "moor", name: "Nebelmoor", x: 161, z: 60 },
  { id: "wueste", name: "Sandmeer", x: 221, z: -42 },
  { id: "hochland", name: "Windh√∂he", x: -191, z: -22 },
  { id: "aschenlande", name: "Aschenwacht", x: 200, z: -180 },
  { id: "rebenhain", name: "Rebenhain", x: -250, z: 44 },
  { id: "pirateninsel", name: "Sturmhafen (Pirateninsel)", x: -276, z: 218 },
  { id: "dschungel", name: "Yumara (Dschungelinsel)", x: 226, z: 210 },
  // Stufe 54: Schreine in den neuen Nordlanden
  { id: "koenigsblick", name: "Feste K√∂nigsblick", x: 22, z: -420 },
  { id: "spiegelsee", name: "Spiegelsee", x: -128, z: -492 },
  // Stufe 55: Schreine in den neuen Ostlanden
  { id: "smaragdwacht", name: "Smaragdwacht", x: 552, z: -110 },
  { id: "smaragdsee", name: "Smaragdsee", x: 688, z: 18 },
] as const;

export const SHRINE_POINTS = SHRINE_POINTS_RAW.map((p) => ({ ...p, x: W(p.x), z: W(p.z) }));

/** Lavafluss-Segmente der Aschenlande (Visual + Schadenszone). */
const LAVA_SEGMENTS_RAW: [number, number, number, number][] = [
  [260, -240, 244, -218],
  [244, -218, 228, -197],
  [228, -197, 219, -175],
];

export const LAVA_SEGMENTS: [number, number, number, number][] =
  LAVA_SEGMENTS_RAW.map(([x1, z1, x2, z2]) => [W(x1), W(z1), W(x2), W(z2)]);

// ‚îÄ‚îÄ Stufe 3: Dungeons / Expeditionen ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
// Jeder Dungeon ist eine eigene Instanz-Dimension weit au√üerhalb der Welt
// (wie der Haus-Innenraum). Betreten per Portal in der Welt oder √ºber den
// Dungeonfinder im Men√º, jeweils mit Lade-√úbergang. Gruppenmitglieder sind
// ehrlich simuliert, bis das Multiplayer-Backend echte Spieler bringt.
export type DungeonId = "karath" | "frosthoehle" | "moorruine" | "glutkammer" | "weinkeller" | "sonnentempel";
export type DungeonDifficulty = "normal" | "schwer" | "mutiert";
export interface DungeonDef {
  id: DungeonId;
  name: string;
  region: string;
  recommendedLevel: number;
  entrance: { x: number; z: number; label: string };
  center: { x: number; z: number };
  midBoss: string;
  endBoss: string;
  desc: string;
  lootItem: string;
  accent: string;
  setId?: string;
}
const DUNGEONS_RAW: DungeonDef[] = [
  {
    id: "karath", name: "Grab von Karath", region: "Ruinen von Karath", recommendedLevel: 8,
    entrance: { x: -84, z: -72, label: "Ruinen von Karath" }, center: { x: 4000, z: 420 },
    midBoss: "H√ºter der Asche", endBoss: "Grabw√§chter von Karath",
    desc: "Verfluchte Grabkammern unter den Ruinen: Verdorbene, Ascheh√ºter, Runensiegel und der Grabw√§chter.",
    lootItem: "karathrelikt", accent: "#ba68c8",
  },
  {
    id: "frosthoehle", name: "Frosth√∂hle der Frostmark", region: "Frostmark", recommendedLevel: 12,
    entrance: { x: -168, z: -210, label: "Frostmark" }, center: { x: 4000, z: 140 },
    midBoss: "Eishexe Yrsa", endBoss: "Skarn, der Frostriese",
    desc: "Eisige H√∂hlen unter den Bergen: Frostskelette, Eisfallen, Runensiegel und ein Riese aus Eis und Stein.",
    lootItem: "frostessenz", accent: "#81d4fa",
  },
  {
    id: "moorruine", name: "Versunkene Ruine im Nebelmoor", region: "Nebelmoor", recommendedLevel: 10,
    entrance: { x: 204, z: 84, label: "Nebelmoor" }, center: { x: 4000, z: -140 },
    midBoss: "Sumpfschamane Malach", endBoss: "Vess, die Moork√∂nigin",
    desc: "√úberflutete Tempelr√§ume im Sumpf: Moorspinnen, Giftfallen, Runensiegel und die K√∂nigin des Moores.",
    lootItem: "moorherz", accent: "#9ccc65",
  },
  {
    id: "weinkeller", name: "Weinkeller-Katakomben", region: "Rebenhain", recommendedLevel: 12,
    entrance: { x: -248, z: 30, label: "Rebenhain" }, center: { x: 4000, z: 980 },
    midBoss: "Kellermeisterin Odilia", endBoss: "F√ºrst Rebenherz, der Kellerf√ºrst",
    desc: "Alter Weinkeller √ºber verfluchten Katakomben: F√§sser, Grabnischen, Giftreben, Runensiegel und der Kellerf√ºrst. Set-Beute: Kellerwacht.",
    lootItem: "kellerrelikt", accent: "#aed581", setId: "kellerwacht",
  },
  {
    id: "glutkammer", name: "Glutkammer", region: "Aschenlande", recommendedLevel: 18,
    entrance: { x: 226, z: -206, label: "Aschenwacht" }, center: { x: 4000, z: 700 },
    midBoss: "Aschepriesterin Pyrra", endBoss: "Hohepriester Ignivar",
    desc: "Vulkanh√∂hle mit Lavafl√ºssen, Obsidian, Schwefel und Glutkult: Feuerfallen, Runensiegel und der Hohepriester der Glut. Set-Beute: Glutkammer.",
    lootItem: "glutkern", accent: "#ff7043", setId: "glutkammer",
  },
  {
    id: "sonnentempel", name: "Sonnentempel von Yumara", region: "Dschungelinsel Yumara", recommendedLevel: 24,
    entrance: { x: 196, z: 252, label: "Tempelruinen von Yumara" }, center: { x: 4000, z: 1540 },
    midBoss: "Sonnenpriesterin Ixchel", endBoss: "Hohepriester der Sonne",
    desc: "Uralter Tempel unter den Ruinen von Yumara: Tempelw√§chter, Dschungelspinnen, Giftfallen, Runensiegel und der Hohepriester der Sonne. Set-Beute: Tempelwacht.",
    lootItem: "tempelrelikt", accent: "#66bb6a", setId: "tempelwacht",
  },
];
export const DUNGEONS: DungeonDef[] = DUNGEONS_RAW.map((d) => ({
  ...d, entrance: { ...d.entrance, x: W(d.entrance.x), z: W(d.entrance.z) },
}));
export const WORLD_BOSSES_RAW = [
  { id: "gorath", name: "Gorath, der Weltenbrecher", region: "Norden von Grauwacht", x: 34, z: -118 },
  { id: "skarn-welt", name: "Hrimnir, der Frostkoloss", region: "Frostmark", x: -196, z: -226 },
  { id: "vess-welt", name: "Morghul, Schrecken des Moores", region: "Nebelmoor", x: 206, z: 104 },
  { id: "kharun", name: "Kharun, Sandmeer-Tyrann", region: "Sandmeer", x: 262, z: -86 },
  { id: "pyrothar", name: "Pyrothar, Herz des Vulkans", region: "Aschenlande", x: 242, z: -220 },
  { id: "kraken", name: "Krakenkapit√§n von Sturmhafen", region: "Pirateninsel Sturmhafen", x: -238, z: 248 },
  { id: "sonnenjaguar", name: "Sonnenjaguar von Yumara", region: "Dschungelinsel Yumara", x: 278, z: 262 },
  { id: "varghul", name: "Varghul, der Steppenk√∂nig", region: "K√∂nigssteppe (Nordlande)", x: 205, z: -625 }, // Stufe 54
  { id: "sylvaris", name: "Sylvaris, Herz des Smaragdwaldes", region: "Kristallruinen (Ostlande)", x: 815, z: -335 }, // Stufe 55
] as const;

export const WORLD_BOSSES = WORLD_BOSSES_RAW.map((b) => ({ ...b, x: W(b.x), z: W(b.z) }));

/**
 * Stufe 7: Erster Raid ‚ÄûThron der Leere‚Äú ‚Äì gro√üe Instanz f√ºr 10 Spieler
 * (9 simulierte Mitspieler, ehrlich gekennzeichnet) mit drei Bossen,
 * Runen-Mechanik, Warnzonen, unterbrechbaren Zaubern und Wochenbelohnung.
 */
export interface RaidDef {
  id: string;
  name: string;
  region: string;
  recommendedLevel: number;
  groupSize: number;
  entrance: { x: number; z: number; label: string };
  center: { x: number; z: number };
  accent: string;
  desc: string;
  bosses: { name: string; mechanic: string }[];
  setId?: string;
  lootItem: string;
  runeName: string;
  trashLabel: string;
  guardLabel: string;
  colors: { floor: number; path: number; wall: number; trim: number; glow: number; banner: string };
}
const RAIDS_RAW: RaidDef[] = [
  {
    id: "thron",
    name: "Thron der Leere",
    region: "Leerenriss n√∂rdlich von Grauwacht",
    recommendedLevel: 20,
    groupSize: 10,
    entrance: { x: 34, z: -34, label: "Leerenriss" },
    center: { x: 4000, z: -700 },
    accent: "#ba68c8",
    desc: "Tief unter dem Leerenriss thront die Brut der Leere: Torw√§chter Vexal, die Runenmutter Syrra und Vharok, Herold der Leere. Drei Bosse, Runensiegel und eine w√∂chentliche Raid-Belohnung mit legend√§rer Beutechance.",
    bosses: [
      { name: "Vexal, Torw√§chter der Leere", mechanic: "Beschw√∂rt Leerenbrut und wirkt unterbrechbare Zauber ‚Äì Adds schnell weg, Zauber mit 3 Treffern brechen." },
      { name: "Syrra, die Runenmutter", mechanic: "Ihr Schild f√§llt erst, wenn beide Leerenrunen aktiv sind ‚Äì aktiviere sie mit E, w√§hrend die Gruppe sie besch√§ftigt." },
      { name: "Vharok, Herold der Leere", mechanic: "Warnzonen, Phasen bei 66 %/33 %, Wutphase unter 20 % und der gro√üe Leerenstrahl ‚Äì ausweichen!" },
    ],
    lootItem: "umbralsplitter",
    runeName: "Leerenrune",
    trashLabel: "Leerenbrut",
    guardLabel: "Runenw√§chter",
    colors: { floor: 0x2c2738, path: 0x3d3358, wall: 0x453d5c, trim: 0x7a5fd0, glow: 0xba68c8, banner: "#7a5fd0" },
  },
  {
    id: "sturmthron",
    name: "Sturmthron von Veyra",
    region: "Sturmblick",
    recommendedLevel: 22,
    groupSize: 10,
    entrance: { x: 142, z: 28, label: "Sturmblick" },
    center: { x: 4000, z: -1260 },
    accent: "#ffd54f",
    desc: "√úber Sturmblick kreist der Sturmthron der alten Himmelswache: Sturmtor-H√ºter Brakk, Siegelweberin Veyra und Orkanf√ºrst Thalor. Drei Bosse, Sturmsiegel-Mechanik, Blitz-Warnzonen und Set-Beute des Sturmthrons.",
    bosses: [
      { name: "Brakk, H√ºter des Sturmtors", mechanic: "Beschw√∂rt Sturmdiener und wirkt den unterbrechbaren Ruf des Orkans ‚Äì Adds weg, Zauber mit 3 Treffern brechen." },
      { name: "Veyra, die Siegelweberin", mechanic: "Ihr Sturmschild f√§llt erst, wenn beide Sturmsiegel aktiv sind ‚Äì aktiviere sie mit E, w√§hrend die Gruppe sie besch√§ftigt." },
      { name: "Thalor, F√ºrst des Orkans", mechanic: "Blitz-Warnzonen, Phasen bei 66 %/33 %, Wutphase unter 20 % und der Himmelssturz ‚Äì ausweichen!" },
    ],
    setId: "sturmthron",
    lootItem: "sturmsiegel",
    runeName: "Sturmsiegel",
    trashLabel: "Sturmwache",
    guardLabel: "Siegelw√§chter",
    colors: { floor: 0x333a42, path: 0x4a4230, wall: 0x55606a, trim: 0xc9a24b, glow: 0xffd54f, banner: "#c9a24b" },
  },
];
export const RAIDS: RaidDef[] = [
  ...RAIDS_RAW.map((r) => ({
    ...r, entrance: { ...r.entrance, x: W(r.entrance.x), z: W(r.entrance.z) },
  })),
  {
    // Stufe 51 (Rainer): Riesiger 20er-Raid unter der neutralen
    // Tiefenstadt. Eingang am Nordtor der Meisterhallen; in der Stadt
    // selbst bleibt Frieden, gek√§mpft wird nur tief darunter.
    id: "tiefenherz",
    name: "Das Tiefenherz",
    region: "Tiefenstadt ¬∑ unter dem Friedensplatz",
    recommendedLevel: 40,
    groupSize: 20,
    entrance: { x: 4000, z: 1965, label: "Tiefenstadt ¬∑ Nordtor der Meisterhallen" },
    center: { x: 4000, z: 2750 },
    accent: "#7fe7d2",
    desc: "Tief unter der neutralen Tiefenstadt schl√§gt das Tiefenherz. 20 Spieler (19 Mitspieler simuliert) stellen sich dem Torw√§chter des Tiefenherzens, der Siegelh√ºterin der vier Banner und dem K√∂nig unter dem Berg. Endgame-Raid mit der gr√∂√üten Beute von Auralis.",
    bosses: [
      { name: "Torw√§chter des Tiefenherzens", mechanic: "Beschw√∂rt Kristallbrut und wirkt unterbrechbare Tiefenrufe ‚Äì Adds schnell weg, Zauber mit 3 Treffern brechen." },
      { name: "Siegelh√ºterin der vier Banner", mechanic: "Ihr Kristallschild f√§llt erst, wenn beide Tiefensiegel aktiv sind ‚Äì aktiviere sie mit E, w√§hrend die 20er-Gruppe sie besch√§ftigt." },
      { name: "K√∂nig unter dem Berg", mechanic: "Endboss: Kristall-Warnzonen, Phasen bei 66 %/33 %, Wutphase unter 20 % und der Herzschlag der Tiefe ‚Äì ausweichen!" },
    ],
    lootItem: "tiefenherzsplitter",
    runeName: "Tiefensiegel",
    trashLabel: "Kristallbrut",
    guardLabel: "Herzw√§chter",
    colors: { floor: 0x22333a, path: 0x2a4a4a, wall: 0x3a4a52, trim: 0x2a9a7b, glow: 0x7fe7d2, banner: "#2a9a7b" },
  },
];
export const RAID = RAIDS[0]!;

/**
 * Stufe 18 Balance: Mindestlevel f√ºr Instanzen. Darunter kein Zutritt ‚Äì
 * ein Level-1-Spieler geh√∂rt nicht in einen Level-19-Raid.
 */
export function dungeonMinLevel(def: DungeonDef, difficulty: DungeonDifficulty): number {
  const base = Math.max(1, def.recommendedLevel - 2);
  return difficulty === "mutiert" ? def.recommendedLevel + 6
    : difficulty === "schwer" ? def.recommendedLevel + 3
    : base;
}
export function raidMinLevel(def: RaidDef): number {
  return Math.max(1, def.recommendedLevel - 2);
}
/**
 * Schadensfaktor nach Leveldifferenz (Spieler/Gruppe ‚Üí Gegner):
 * Viel h√∂heres Gegnerlevel = kaum Schaden (Lv. 1 gegen Lv. 19 ‚âà 5 %),
 * niedrigeres Gegnerlevel = etwas mehr Schaden.
 */
export function levelDiffDamageFactor(playerLevel: number, enemyLevel: number): number {
  const diff = enemyLevel - playerLevel;
  if (diff <= 0) return Math.min(1.3, 1 - diff * 0.02);
  return Math.max(0.05, Math.pow(0.82, diff));
}
/** Umgekehrt: Gegner mit viel h√∂herem Level trifft den Spieler deutlich h√§rter. */
export function levelDiffTakenFactor(playerLevel: number, enemyLevel: number): number {
  const diff = enemyLevel - playerLevel;
  if (diff <= 0) return Math.max(0.55, 1 + diff * 0.04);
  return Math.min(3.2, 1 + diff * 0.18);
}

export interface LootEntry { icon: string; name: string; detail: string; color: string; count: number }

export interface Hooks {
  float(sx: number, sy: number, text: string, color: string, big: boolean): void;
  toast(msg: string, color?: string): void;
  chat(from: string, text: string, channel: string): void;
  openPanel(panel: string): void;
  onDeath(): void;
  onHurt(): void;
  /** Maus-Modus an/aus (Pointer Lock oder Fallback) ‚Äì f√ºr Hinweis & Fadenkreuz im HUD. */
  onMouseMode?(active: boolean): void;
  /** Lade-/√úbergangseffekt beim Teleport in die Haus-Instanz (null = aus). */
  onTransition?(label: string | null): void;
  /** NPC-Dialog √∂ffnen/aktualisieren (null = schlie√üen). */
  onDialog?(dialog: DialogState | null): void;
  /** Loot-Fenster beim √ñffnen einer Truhe (blockiert das Spiel nicht). */
  onLoot?(title: string, entries: LootEntry[]): void;
  /** Stufe 17: Belohnungs-Fenster bei Quest-/Event-Abgabe. */
  onReward?(title: string, entries: LootEntry[]): void;
}
// ‚îÄ‚îÄ NPC-Dialoge ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
// Jeder NPC hat ein Gespr√§ch mit Antwortm√∂glichkeiten. Optionen f√ºhren zu
// weiteren Dialogknoten, √∂ffnen Panels (Quest/Markt/Haus ‚Ä¶) oder l√∂sen
// Aktionen aus (Heilung, Segen). {name} = NPC-Name, {player} = Spielername.
export interface DialogState {
  npcName: string;
  role: string;
  text: string;
  /** Stufe 44/46: roher Dialogtext, wie er vertont wurde ({player}/{name}). */
  voiceText?: string;
  /** Stufe 44/46: Dialogstimme einmal √ºberspringen (Story-Dialog l√§uft). */
  voiceSkip?: boolean;
  /** Stufe 48: Quest am NPC ‚Äì ‚ÄûVorlesen‚Äú liest die Quest, nicht den Gru√ü. */
  voiceQuest?: { giver: string; title: string; desc: string };
  options: { id: string; label: string }[];
}
interface DialogOption {
  id: string;
  label: string;
  next?: string;
  panel?: string;
  action?: "heal" | "buff" | "end";
}
interface DialogNode {
  text: string;
  options: DialogOption[];
}
const END: DialogOption = { id: "end", label: "Auf Wiedersehen.", action: "end" };
const BACK: DialogOption = { id: "back", label: "Zur√ºck ‚Ä¶", next: "start" };
export const NPC_DIALOGS: Record<string, Record<string, DialogNode>> = {
  // Stufe 17: Handwerksviertel-Berufs-NPCs
  saegemeister: {
    start: {
      text: "Willkommen in der S√§gem√ºhle, {player}. Hier wird aus St√§mmen Bauholz ‚Äì Holzverarbeitung an meinem S√§gewerk gibt Bonus-Erfahrung. Im Viertel findest du alle Berufe unter einem Dach, und s√ºdlich liegt ein Grundst√ºck f√ºr dein eigenes Berufshaus.",
      options: [
        { id: "craft", label: "Zeig mir das Handwerk.", panel: "crafting" },
        { id: "haus", label: "Erz√§hl mir vom Grundst√ºck.", panel: "haus" },
        END,
      ],
    },
  },
  gerberin: {
    start: {
      text: "Riech das? Eichenrinde und Leder, {player}. In meiner Gerberei wird aus Fellen feines Leder. H√§ute bringst du vom Jagen mit ‚Äì Lederverarbeitung lernst du hier am schnellsten.",
      options: [
        { id: "craft", label: "Zeig mir das Handwerk.", panel: "crafting" },
        END,
      ],
    },
  },
  alchemistin: {
    start: {
      text: "Vorsicht, {player}, der gr√ºne Trank blubbert noch. In meinem Alchemielabor brauen wir Heiltr√§nke, Elixiere und Schlimmeres. Kr√§uter aus dem Gr√ºnwald sind der Anfang von allem.",
      options: [
        { id: "craft", label: "Zeig mir das Handwerk.", panel: "crafting" },
        END,
      ],
    },
  },
  schneiderin: {
    start: {
      text: "Ein Ma√üband, {player}, schnell! In meiner Schneiderei entstehen Stoffr√ºstungen und feine Gew√§nder. Weberei an meinen Webst√ºhlen gibt Bonus-Erfahrung ‚Äì und sitzt wie angegossen.",
      options: [
        { id: "craft", label: "Zeig mir das Handwerk.", panel: "crafting" },
        END,
      ],
    },
  },
  koch: {
    start: {
      text: "Hunger, {player}? In der Gro√ük√ºche des Viertels kochen wir f√ºr ganz Grauwacht. Gutes Essen gibt Buffs ‚Äì und Kochen an meinen Herden gibt Bonus-Erfahrung.",
      options: [
        { id: "craft", label: "Zeig mir das Handwerk.", panel: "crafting" },
        END,
      ],
    },
  },
  juwelierin: {
    start: {
      text: "Edelsteine l√ºgen nie, {player}. In meiner Juwelierwerkstatt schleifen wir Ringe und Amulette, die jeden Kampf drehen. Bring mir Steine aus den Eisenz√§hnen.",
      options: [
        { id: "craft", label: "Zeig mir das Handwerk.", panel: "crafting" },
        END,
      ],
    },
  },
  mara: {
    start: {
      text: "Willkommen in Grauwacht, {player}. Ich bin Hauptmannin Mara. Die W√∂lfe vor den Toren, Banditen an der K√ºste ‚Äì und im Norden streift Gorath. Was brauchst du?",
      options: [
        { id: "quests", label: "Welche Aufgaben gibt es f√ºr mich?", panel: "quests" },
        { id: "gorath", label: "Erz√§hl mir von Gorath, dem Weltenbrecher.", next: "gorath" },
        { id: "regionen", label: "Was liegt jenseits von Grauwacht?", next: "regionen" },
        END,
      ],
    },
    gorath: {
      text: "Gorath ist ein Riese aus den alten Kriegen, n√∂rdlich von hier. Wer ihn besiegt, wird in ganz Auralis besungen. Aber geh nicht unvorbereitet ‚Äì blocke seine Schl√§ge oder weiche aus, wenn er ausholt.",
      options: [BACK, END],
    },
    regionen: {
      text: "Die Welt ist gr√∂√üer geworden, als unsere Karten zeigen: Im Nordwesten die verschneite Frostmark, √∂stlich das Nebelmoor, fern im Osten die W√ºste Sandmeer und im Westen das Hochland Windh√∂he. Aktiviere die Schreine dort f√ºr Schnellreisen.",
      options: [BACK, END],
    },
  },
  edda: {
    start: {
      text: "Ah, ein Kunde mit Ambitionen! Ich bin Edda. Bring mir Erz und Holz, dann schmieden wir dir etwas Ordentliches. An meiner Schmiede lernst du schneller.",
      options: [
        { id: "craft", label: "Zeig mir die Werkbank. (Crafting)", panel: "crafting" },
        { id: "waffen", label: "Welche Waffen kannst du fertigen?", next: "waffen" },
        { id: "material", label: "Wo finde ich gutes Material?", next: "material" },
        END,
      ],
    },
    waffen: {
      text: "Gro√üschwert, Zweihandaxt, Speer, Rapier ‚Äì sogar Muskete und Donnerb√ºchse. F√ºr Eisstulpen und Leerenhandschuh brauchst du Auralis-Splitter von Elitegegnern. Alle Rezepte stehen als Info im Men√º ‚Äì hergestellt wird hier an der Schmiede, wie es sich geh√∂rt.",
      options: [BACK, END],
    },
    material: {
      text: "Eisenerz in den Eisenz√§hnen im Nordosten und auf der Windh√∂he. Gr√ºnholz im Gr√ºnwald. Und Frostkristalle aus der Frostmark ‚Äì die zahlen H√§ndler wie Gold!",
      options: [BACK, END],
    },
  },
  bero: {
    start: {
      text: "Beste Preise in ganz Auralis, {player}! Die Kurse schwanken mit Angebot und Nachfrage ‚Äì heute kaufen, morgen verkaufen, so wird man reich.",
      options: [
        { id: "markt", label: "Zeig mir deine Waren. (nur hier beim NPC, ohne Kauf-Cap)", panel: "markt" },
        { id: "spielermarkt", label: "Spielermarkt & Lagerhaus. (nur hier beim NPC)", panel: "spielermarkt" },
        { id: "tipp", label: "Hast du einen Handelstipp?", next: "tipp" },
        { id: "waffen", label: "Verkaufst du auch Waffen?", next: "waffen" },
        END,
      ],
    },
    tipp: {
      text: "Frostkristalle aus der Frostmark und Silberfische vom Stillsee bringen ordentlich Gold. Und verkauf Erz, bevor die Bergleute den Markt fluten ‚Äì die Kurse siehst du am Pfeil.",
      options: [BACK, END],
    },
    waffen: {
      text: "Alle 14 Waffenarten, mein Freund! Vom Rapier bis zum Leerenhandschuh. Schau im Markt unter ‚ÄûWaffen‚Äú ‚Äì oder stell sie selbst her, wenn du sparsam bist.",
      options: [BACK, END],
    },
  },
  ylva: {
    start: {
      text: "Die Verderbnis fl√ºstert aus den Ruinen von Karath ‚Ä¶ h√∂rst du es auch, {player}? Ich bin Ylva von der Nachtwacht. Die alten Dinge erwachen.",
      options: [
        { id: "quests", label: "Welche Aufgaben hast du f√ºr mich?", panel: "quests" },
        { id: "arkan", label: "üîÆ Arkaner Kreis ‚Äì hier arkan wirken. (Crafting)", panel: "crafting" },
        { id: "grab", label: "Was ist das Grab von Karath?", next: "grab" },
        { id: "frost", label: "Was wei√üt du √ºber die Frostmark?", next: "frost" },
        END,
      ],
    },
    grab: {
      text: "Eine Expedition unter den Ruinen ‚Äì eine von dreien. Auch in der Frostmark und im Nebelmoor warten Dungeons mit Zwischenbossen, Runensiegeln und Endbossen. Den Dungeonfinder findest du im Men√º, deine Gruppe ist simuliert.",
      options: [BACK, END],
    },
    frost: {
      text: "Weit im Nordwesten, wo der Schnee nie schmilzt. Frostkristalle wachsen dort aus dem Eis ‚Äì bring mir welche, und ich belohne dich. Aber Vorsicht vor den Frostw√∂lfen und dem W√§chter der Frostmark.",
      options: [BACK, END],
    },
  },
  maklerin: {
    start: {
      text: "Willkommen im Maklerhaus von Grauwacht, {player}! Ich bin Maklerin Freya. Hier siehst du alle freien H√§user und Grundst√ºcke mit Preis, Gr√∂√üe und Lage ‚Äì auf der Karte markiert. Zur Besichtigung l√§ufst du hin oder ich zoome dich direkt hin, und nach Kauf oder Abbruch bringe ich dich sauber hierher zur√ºck.",
      options: [
        { id: "makler", label: "Zeig mir die freien H√§user & Grundst√ºcke.", panel: "makler" },
        { id: "ablauf", label: "Wie l√§uft eine Besichtigung ab?", next: "ablauf" },
        { id: "berufshaus", label: "Was ist ein Berufshaus-Grundst√ºck?", next: "berufshaus" },
        END,
      ],
    },
    ablauf: {
      text: "Ganz einfach: Angebot antippen, dann ‚ÄûBesichtigung‚Äú ‚Äì du wirst vor die T√ºr gezoomt oder l√§ufst dem goldenen Lichtstrahl nach. Vor Ort entscheidest du: Kaufen oder nicht kaufen. In beiden F√§llen teleportiere ich dich zur√ºck zum Maklerhaus, genau dorthin, wo du gestartet bist. Kein Festh√§ngen, versprochen.",
      options: [
        { id: "makler", label: "Zeig mir die Angebote.", panel: "makler" },
        BACK, END,
      ],
    },
    berufshaus: {
      text: "Ein Grundst√ºck f√ºr dein eigenes Berufshaus: Beruf w√§hlen, in vier Stufen ausbauen, Mitarbeiter einstellen, Lager und Verkaufsstand betreiben. Jedes Grundst√ºck gibt es nur einmal ‚Äì wer zuerst kauft, dem geh√∂rt es, serverseitig eingetragen.",
      options: [
        { id: "makler", label: "Zeig mir die Grundst√ºcke.", panel: "makler" },
        BACK, END,
      ],
    },
  },
  tobin: {
    start: {
      text: "Tobin, Baumeister von Grauwacht. Die Palisade braucht immer Holz ‚Äì aber f√ºr dich habe ich etwas Besseres: ein eigenes Haus am Westtor!",
      options: [
        { id: "haus", label: "Erz√§hl mir vom Haus. (Wohnen)", panel: "haus" },
        { id: "bauen", label: "Wie gro√ü sind die H√§user hier?", next: "bauen" },
        { id: "moor", label: "Was ist das Nebelmoor?", next: "moor" },
        END,
      ],
    },
    bauen: {
      text: "Rathaus, Gasthaus, Schmiede, Markthalle ‚Äì geh ruhig hinein und sieh dich um, die T√ºren stehen offen. Dein eigenes Haus ist von innen sogar noch viel gr√∂√üer, als es von au√üen aussieht. Eine eigene Dimension, sozusagen!",
      options: [BACK, END],
    },
    moor: {
      text: "Ein Sumpf √∂stlich der Festung, voller Moorspinnen und Nebel. Das Sumpfkraut dort ist gut f√ºr Tr√§nke ‚Äì aber pass auf ihr Gift auf, {player}.",
      options: [BACK, END],
    },
  },
  sia: {
    start: {
      text: "Drei Fraktionen ringen um Auralis, {player}: Sonnenbund, Nachtwacht und Sturmklinge. Deine Wahl z√§hlt ‚Äì Festung Sturmwacht geh√∂rt dem, der sie h√§lt!",
      options: [
        { id: "fraktion", label: "Zeig mir Fraktionen, Gilden & PvP.", panel: "fraktion" },
        { id: "duell", label: "Wie funktionieren Duelle?", next: "duell" },
        { id: "krieg", label: "Und der Gebietskrieg?", next: "krieg" },
        END,
      ],
    },
    duell: {
      text: "Aktiviere PvP f√ºr offenes PvP, Arenen 1v1/3v3/5v5, das w√∂chentliche Duell-Turnier, Kopfgelder auf geflaggte Rivalen, den Au√üenposten-Rush mit Versorgungslager oder den Gebietskrieg mit Belagerungsger√§ten. Im Krieg-Men√º erkl√§rst du Regionen den Krieg, gibst Strategie-Befehle und baust die Festung bis zur Zitadelle aus. Siege geben Wertung, Ehrenmarken, Saisonpunkte und Gold. Gegner sind noch simuliert.",
      options: [BACK, END],
    },
    krieg: {
      text: "Zieh zur Festung Sturmwacht im Osten, besiege die Verteidiger und halte die Festung. Dann wehen die Banner deiner Fraktion √ºber ihren Mauern.",
      options: [BACK, END],
    },
  },
  lina: {
    start: {
      text: "Hallo {player}! Ich bin Lina. Am Stillsee bei√üen die Silberfische am besten, wenn es d√§mmert. Angelst du auch?",
      options: [
        { id: "fisch", label: "Was f√§ngt man im Stillsee?", next: "fisch" },
        { id: "see", label: "Ist es am See gef√§hrlich?", next: "see" },
        END,
      ],
    },
    fisch: {
      text: "Silberfische! Gebraten geben sie Kraft, und Bero zahlt gutes Gold daf√ºr. Der Angelsteg ist am Ostufer ‚Äì einfach mit E angeln.",
      options: [BACK, END],
    },
    see: {
      text: "Am Ufer ist es friedlich. Nur im Gr√ºnwald dahinter heulen nachts die W√∂lfe ‚Ä¶ und neuerdings auch Spinnen im S√ºden des Waldes.",
      options: [BACK, END],
    },
  },
  bram: {
    start: {
      text: "Halt! ‚Ä¶ Ach, du bist es, {player}. Wache Bram, Nordtor. Alles ruhig hier ‚Äì noch. Was gibt es?",
      options: [
        { id: "gefahr", label: "Welche Gefahren lauern drau√üen?", next: "gefahr" },
        { id: "stadt", label: "Was sollte ich in Grauwacht sehen?", next: "stadt" },
        END,
      ],
    },
    gefahr: {
      text: "W√∂lfe im Westen, Banditen an der S√ºdk√ºste, Verdorbene in den Ruinen im Nordwesten. Und seit Kurzem h√∂rt man von Frostw√∂lfen in der Frostmark. Bleib wachsam!",
      options: [BACK, END],
    },
    stadt: {
      text: "Das gro√üe Rathaus am Platz, das Gasthaus, Eddas Schmiede und die Markthalle ‚Äì geh √ºberall hinein, die T√ºren sind offen. Und der Brunnen in der Mitte, unser Stolz!",
      options: [BACK, END],
    },
  },
  odo: {
    start: {
      text: "Odo, Stadtwache. Ich stehe hier seit Sonnenaufgang. Wenn du Langeweile hast: Die Palisade k√∂nnte eine Wache mehr gebrauchen.",
      options: [
        { id: "dienst", label: "Wie ist der Dienst an der Palisade?", next: "dienst" },
        { id: "geruecht", label: "Hast du Ger√ºchte geh√∂rt?", next: "geruecht" },
        END,
      ],
    },
    dienst: {
      text: "Kalt, lang, und Milo stiehlt mir die √Ñpfel. Aber jemand muss die Stadt sch√ºtzen, solange Gorath im Norden streift.",
      options: [BACK, END],
    },
    geruecht: {
      text: "Man sagt, in der W√ºste Sandmeer liege eine Oase mit Palmen ‚Äì und R√§uber, die auf Karawanen lauern. Und im Nebelmoor soll eine Sumpfhexe wohnen ‚Ä¶",
      options: [BACK, END],
    },
  },
  pia: {
    start: {
      text: "Willkommen in meiner B√§ckerei, {player}! Frisches Brot, warme Mahlzeiten ‚Äì ein voller Bauch k√§mpft besser. Probier mal!",
      options: [
        { id: "buff", label: "Gern, ich nehme eine Mahlzeit. (St√§rkung)", action: "buff" },
        { id: "rezept", label: "Kann ich das selbst kochen?", next: "rezept" },
        END,
      ],
    },
    rezept: {
      text: "Wildbret und Heilkraut, oder zwei Silberfische ‚Äì an der K√ºche beim Gro√ükoch (Rezept-Info im Men√º B). Eine herzhafte Mahlzeit gibt dir mehr Schaden f√ºr drei Minuten.",
      options: [BACK, END],
    },
  },
  milo: {
    start: {
      text: "Hey! Du bist ein echter Held, oder? Ich bin Milo! Hast du schon Gorath gesehen? Ist er wirklich so gro√ü wie ein Haus?",
      options: [
        { id: "gorath", label: "Gr√∂√üer, Milo. Viel gr√∂√üer.", next: "gorath" },
        { id: "spiel", label: "Was spielst du hier?", next: "spiel" },
        END,
      ],
    },
    gorath: {
      text: "WOW. Wenn ich gro√ü bin, besiege ich ihn auch! Mit einem Gro√üschwert! Oder einer Donnerb√ºchse! BUMM!",
      options: [BACK, END],
    },
    spiel: {
      text: "Ich verstecke mich vor Wache Bram und klaue √Ñpfel. Und ich z√§hle die Schiffe im Hafen. Heute waren es drei!",
      options: [BACK, END],
    },
  },
  anselm: {
    start: {
      text: "Ah, {player}. Anselm mein Name. Ich habe Grauwacht wachsen sehen ‚Äì vom Zeltlager zur Stadt mit Rathaus und Markthalle.",
      options: [
        { id: "geschichte", label: "Erz√§hl mir von fr√ºher.", next: "geschichte" },
        { id: "rat", label: "Hast du einen Rat f√ºr mich?", next: "rat" },
        END,
      ],
    },
    geschichte: {
      text: "Fr√ºher gab es nur die Ruinen von Karath und den Stillsee. Dann kamen die drei Fraktionen, die Palisade, die H√§user. Und jetzt entdeckt ihr sogar die Frostmark und das Sandmeer ‚Ä¶ die Welt wird gr√∂√üer, mein Kind.",
      options: [BACK, END],
    },
    rat: {
      text: "Wechsle deine Waffe mit X, bevor der Gegner zu nah kommt. Und speichere deine Skillpunkte nicht zu lange ‚Äì ein toter Held braucht keine Punkte.",
      options: [BACK, END],
    },
  },
  freya: {
    start: {
      text: "Willkommen in der Frostmark, {player}. Ich bin Freya, Eisw√§chterin dieses Lagers. Der Schneefall h√∂rt hier nie auf ‚Äì w√§rm dich am Feuer.",
      options: [
        { id: "heal", label: "Ich bin verletzt. Kannst du helfen? (Heilung)", action: "heal" },
        { id: "kristalle", label: "Wo wachsen die Frostkristalle?", next: "kristalle" },
        { id: "waechter", label: "Wer ist der W√§chter der Frostmark?", next: "waechter" },
        END,
      ],
    },
    kristalle: {
      text: "√úberall um das Lager herum ragen sie aus dem Schnee ‚Äì leuchtend blau, du kannst sie nicht √ºbersehen. Mit E abbaust du sie. Ylva in Grauwacht zahlt gut daf√ºr.",
      options: [BACK, END],
    },
    waechter: {
      text: "Ein uralter Riese aus Eis und Stein, westlich von hier. Und s√ºdwestlich des Lagers liegt die Frosth√∂hle ‚Äì eine Expedition mit Eishexe Yrsa und Skarn, dem Frostriesen. Nimm deine Gruppe mit!",
      options: [BACK, END],
    },
  },
  morla: {
    start: {
      text: "Hihihi ‚Ä¶ ein Besucher im Nebelmoor! Ich bin Morla. Die Moorspinnen lassen dich in Ruhe, wenn du mir Sumpfkraut bringst. Oder brauchst du Heilung, Liebes?",
      options: [
        { id: "heal", label: "Heile mich bitte. (Heilung)", action: "heal" },
        { id: "moor", label: "Was lebt hier im Moor?", next: "moor" },
        { id: "kraut", label: "Wozu ist Sumpfkraut gut?", next: "kraut" },
        END,
      ],
    },
    moor: {
      text: "Moorspinnen, ein Schamane ‚Äì und die versunkene Ruine im S√ºdosten! Darin haust Vess, die Moork√∂nigin. Betritt sie durchs Portal oder den Dungeonfinder, hihihi.",
      options: [BACK, END],
    },
    kraut: {
      text: "Heiltr√§nke, Manatr√§nke, Mahlzeiten! Ernte es mit E an den gr√ºnen B√ºscheln. Aber tritt nicht in die T√ºmpel, die sind tiefer, als sie aussehen.",
      options: [BACK, END],
    },
  },
  samira: {
    start: {
      text: "Salaam, Reisender! Samira, Karawanenh√§ndlerin des Sandmeers. Wasser, Waren, Waffen ‚Äì an meiner Oase findest du alles au√üer Schatten.",
      options: [
        { id: "markt", label: "Zeig mir deine Waren. (nur hier beim NPC, ohne Kauf-Cap)", panel: "markt" },
        { id: "spielermarkt", label: "Spielermarkt & Lagerhaus. (nur hier beim NPC)", panel: "spielermarkt" },
        { id: "wueste", label: "Wie √ºberlebt man in der W√ºste?", next: "wueste" },
        { id: "raeuber", label: "Und die W√ºstenr√§uber?", next: "raeuber" },
        END,
      ],
    },
    wueste: {
      text: "Trink an der Oase, meide die Mittagshitze und folge den Kakteen zur√ºck zum Lager. Erzadern gibt es in den D√ºnen ‚Äì die W√§chter der W√ºste bewachen sie eifers√ºchtig.",
      options: [BACK, END],
    },
    raeuber: {
      text: "Sie lauern in den D√ºnen und schie√üen mit Donnerb√ºchsen. Halte Abstand oder st√ºrm mit dem Schild voran ‚Äì ihre Schrotladung streut stark.",
      options: [BACK, END],
    },
  },
  dorn: {
    start: {
      text: "Gr√º√üe von der Windh√∂he, {player}. Dorn, Bergf√ºhrer. Hier oben pfeift der Wind und die Hochlandw√∂lfe sind hungrig. Was f√ºhrt dich her?",
      options: [
        { id: "heal", label: "Ich brauche eine Pause. (Heilung)", action: "heal" },
        { id: "hochland", label: "Was gibt es auf der Windh√∂he?", next: "hochland" },
        { id: "aussicht", label: "Die Aussicht ist unglaublich!", next: "aussicht" },
        END,
      ],
    },
    hochland: {
      text: "Erzadern, Hochlandkraut, Tannen und Felsen. Und der W√§chter der Windh√∂he im S√ºden ‚Äì ein Elitegegner, der seltene Beute tr√§gt.",
      options: [BACK, END],
    },
    aussicht: {
      text: "Von hier siehst du den Gr√ºnwald, den Stillsee und bei klarem Wetter sogar die Frostmark im Norden. Auralis ist gro√ü geworden, nicht wahr?",
      options: [BACK, END],
    },
  },
  hafenmeisterin: {
    start: {
      text: "Willkommen in Salzhafen, {player}! Ich bin Hafenmeisterin Runa. Schiffe aus dem S√ºden, Salz aus den Pfannen und der beste Fischmarkt von Auralis ‚Äì was darf es sein?",
      options: [
        { id: "markt", label: "Zeig mir den Hafenmarkt. (nur hier beim NPC, ohne Kauf-Cap)", panel: "markt" },
        { id: "spielermarkt", label: "Spielermarkt & Lagerhaus. (nur hier beim NPC)", panel: "spielermarkt" },
        { id: "stadt", label: "Erz√§hl mir von Salzhafen.", next: "stadt" },
        { id: "schiffe", label: "Wohin segeln die Schiffe?", next: "schiffe" },
        END,
      ],
    },
    stadt: {
      text: "Salzhafen ist die zweite Stadt von Auralis: Gasthaus ‚ÄûZur Salzgischt‚Äú, Fischmarkt, Schmiede, Leuchtturm und ein Stall mit den schnellsten Schimmeln der K√ºste. Westlich von Grauwacht, immer an der K√ºste entlang.",
      options: [BACK, END],
    },
    schiffe: {
      text: "Die Sturmklinge-Kapit√§ne segeln ins S√ºdmeer ‚Äì Salz, Fisch und Ger√ºchte bringen sie zur√ºck. Eines Tages, wenn das Backend steht, segeln hier echte Spieler mit.",
      options: [BACK, END],
    },
  },
  stallmeister: {
    start: {
      text: "Ein Pferd gef√§llig, {player}? Braune, Schimmel, Rappen und F√ºchse ‚Äì alle gesund und sattelfest. Mit T steigst du auf und ab, Shift ist der Galopp.",
      options: [
        { id: "stall", label: "Zeig mir die Pferde. (Reittiere)", panel: "reittier" },
        { id: "tipp", label: "Welches Pferd ist das schnellste?", next: "tipp" },
        END,
      ],
    },
    tipp: {
      text: "Der Nachtwacht-Rappe ist der schnellste, der Salzhafen-Schimmel der treueste. Sattelfarben wechselst du jederzeit im Reittier-Men√º ‚Äì kostenlos, versteht sich.",
      options: [BACK, END],
    },
  },
  wirtin: {
    start: {
      text: "Willkommen in der Salzgischt, {player}! Fischsuppe, dunkles Bier und ein warmes Bett ‚Äì die Seefahrer schw√∂ren drauf. Setz dich!",
      options: [
        { id: "heal", label: "Eine Fischsuppe, bitte. (Heilung)", action: "heal" },
        { id: "buff", label: "Auf die Sturmklinge! (Segen)", action: "buff" },
        { id: "geruecht", label: "Was erz√§hlt man sich im Hafen?", next: "geruecht" },
        END,
      ],
    },
    geruecht: {
      text: "Man sagt, Banditen √ºberfallen neuerdings Au√üenposten und Karawanen. Wenn das Horn erklingt, ist ein Welt-Event im Gange ‚Äì hin da, es gibt Belohnung!",
      options: [BACK, END],
    },
  },
  dorfschulze: {
    start: {
      text: "Gr√º√üe aus Gr√ºnau, {player}! Unser Dorf lebt vom Wald und den Feldern. Bleib zum Essen ‚Äì oder hilf uns gegen die W√∂lfe im Gr√ºnwald.",
      options: [
        { id: "quests", label: "Welche Aufgaben gibt es?", panel: "quests" },
        { id: "dorf", label: "Erz√§hl mir von Gr√ºnau.", next: "dorf" },
        END,
      ],
    },
    dorf: {
      text: "Gr√ºnau liegt zwischen Grauwacht und Salzhafen. Nachts gehen alle heim in ihre H√§user, tags√ºber ist der Dorfplatz voller Leben ‚Äì so wie es sich geh√∂rt.",
      options: [BACK, END],
    },
  },
  wachhauptmann: {
    start: {
      text: "Halt ‚Äì ach, ein Abenteurer. Hauptmann Falk, Au√üenposten Sturmblick. Wir bewachen die Stra√üe zwischen Festung und Nebelmoor. Banditen lieben diesen Pass ‚Ä¶",
      options: [
        { id: "event", label: "Was ist mit den √úberf√§llen?", next: "event" },
        { id: "quests", label: "Braucht ihr Hilfe? (Quests)", panel: "quests" },
        END,
      ],
    },
    event: {
      text: "Immer wieder greifen Banditen Au√üenposten an oder √ºberfallen Karawanen. Wird ein Welt-Event angek√ºndigt, eil herbei: Verteidige den Punkt, besiege alle Angreifer und kassiere Gold, XP und Beute.",
      options: [BACK, END],
    },
  },
  kaia: {
    start: {
      text: "Halt, {player}! Aschenwacht ist kein Ausflugsziel ‚Äì der Vulkan spuckt Asche, Glutw√∂lfe jagen unsere Sammler und der Glutkult opfert Reisende. Wenn du helfen willst: Sprich mit den NPCs mit ! √ºber dem Kopf ‚Äì Quests gibt es nur bei ihnen. √úbersicht: Questlog (J).",
      options: [
        { id: "quests", label: "Zeig mir die Aufgaben der Aschenlande.", panel: "quests" },
        { id: "pyrothar", label: "Was ist Pyrothar?", next: "pyrothar" },
        { id: "lava", label: "Wie gef√§hrlich ist die Lava?", next: "lava" },
        END,
      ],
    },
    pyrothar: {
      text: "Pyrothar, das Herz des Vulkans ‚Äì ein Weltboss aus Feuer und Stein am Lavafluss nord√∂stlich von hier. Er kehrt alle f√ºnf Minuten zur√ºck. Allein nur mit bester Ausr√ºstung, sonst nimm eine Gruppe mit.",
      options: [BACK, END],
    },
    lava: {
      text: "T√∂dlich, wenn du drin stehen bleibst. Der Lavafluss brennt dich jede Sekunde. Spring dr√ºber oder lauf au√üen herum ‚Äì und nimm Heiltr√§nke mit.",
      options: [BACK, END],
    },
  },
  rurik: {
    start: {
      text: "Obsidian, {player}! Schwarzes Vulkanglas ‚Äì sch√§rfer als Stahl. Bring mir welches von den Felsen, dann schmiede ich dir die Aschenwacht-R√ºstung. Rezept-Info im Men√º (B), geschmiedet wird an meiner Schmiede.",
      options: [
        { id: "crafting", label: "Zeig mir das Crafting.", panel: "crafting" },
        { id: "glutkern", label: "Was ist ein Glutkern?", next: "glutkern" },
        END,
      ],
    },
    glutkern: {
      text: "Seltenster Fund am Obsidian ‚Äì ein pulsierender Kern aus dem Vulkanherzen. Daraus wird Schmuck von h√∂chstem Wert. Oder verkauf ihn teuer am Markt.",
      options: [BACK, END],
    },
  },
  liese: {
    start: {
      text: "Willkommen in Rebenhain, {player}! Weinberge, Bauernh√∂fe und der beste Wein von Auralis. Die Weinlese l√§uft ‚Äì hilfst du uns? Sprich mit den NPCs mit ! √ºber dem Kopf ‚Äì Quests gibt es nur bei ihnen. √úbersicht: Questlog (J).",
      options: [
        { id: "quests", label: "Zeig mir die Aufgaben von Rebenhain.", panel: "quests" },
        { id: "wein", label: "Erz√§hl mir vom Rebenhain-Wein.", next: "wein" },
        { id: "buff", label: "Ich h√§tte gern eine St√§rkung.", action: "buff" },
        END,
      ],
    },
    wein: {
      text: "Vier H√§nde voll Trauben, ein Fass, Geduld ‚Äì fertig ist der Rebenhain-Wein. Gibt Kraft f√ºr den Kampf. Das Rezept lernst du in der Kochkunst.",
      options: [BACK, END],
    },
  },
  brambert: {
    start: {
      text: "Dorfschulze Brambert, zu Diensten. Rebenr√§uber stehlen unsere Ernte, {player}. Und im Herbst wird hier das Erntefest gefeiert ‚Äì dann leuchten die H√ºgel golden.",
      options: [
        { id: "quests", label: "Welche Aufgaben gibt es?", panel: "quests" },
        { id: "karte", label: "Gibt es hier Sch√§tze?", next: "karte" },
        END,
      ],
    },
    karte: {
      text: "Man sagt, Elitegegner und Bosse tragen Schatzkarten bei sich. Acht Truhen soll es in Auralis geben ‚Äì mit R√§tselhinweisen statt Kreuzen. Viel Gl√ºck, Schatzj√§ger!",
      options: [BACK, END],
    },
  },
  sable: {
    start: {
      text: "Ahoi, {player}! Kapit√§nin Sable von Sturmhafen. Die Meuterer des Krakenkapit√§ns pl√ºndern meine Stadt ‚Äì und er selbst haust in der Arena im Osten. Hilfst du uns?",
      options: [
        { id: "quests", label: "Zeig mir die Aufgaben von Sturmhafen.", panel: "quests" },
        { id: "kraken", label: "Erz√§hl mir vom Krakenkapit√§n.", next: "kraken" },
        { id: "buff", label: "Ein Schluck Rum f√ºr die Kraft?", action: "buff" },
        END,
      ],
    },
    kraken: {
      text: "Der Krakenkapit√§n ist der Weltboss dieser Insel ‚Äì riesig, w√ºtend und voller Dublonen. Seine Arena liegt √∂stlich von Sturmhafen. Nimm eine Gruppe mit oder sei sehr gut ger√ºstet, Landratte!",
      options: [BACK, END],
    },
  },
  coco: {
    start: {
      text: "Willkommen im ‚ÄûGoldenen Anker‚Äú, {player}! Ich bin Wirtin Coco. Kokosn√ºsse, Ananas und der beste Piratenrum des S√ºdmeers ‚Äì was darf es sein?",
      options: [
        { id: "quests", label: "Welche Aufgaben gibt es hier?", panel: "quests" },
        { id: "rum", label: "Wie brennt man Piratenrum?", next: "rum" },
        { id: "buff", label: "Ich h√§tte gern eine St√§rkung.", action: "buff" },
        END,
      ],
    },
    rum: {
      text: "Zwei Kokosn√ºsse, ein L√∂ffel H√ºgelhonig, ein Kupferkessel und Geduld ‚Äì fertig ist der Piratenrum. Das Rezept steht in der Kochkunst. Gibt Kraft f√ºr den Kampf!",
      options: [BACK, END],
    },
  },
  marla: {
    start: {
      text: "Psst, {player}! Ich bin Marla, Tierh√§ndlerin von Sturmhafen. Goldkrabben, Piratenpapageien und andere Begleiter warten auf dich ‚Äì sie folgen dir und helfen im Kampf!",
      options: [
        { id: "begleiter", label: "Zeig mir deine Begleiter.", panel: "begleiter" },
        { id: "quests", label: "Welche Aufgaben gibt es?", panel: "quests" },
        END,
      ],
    },
  },
  piratennpc: {
    start: {
      text: "Arrr, {player}! Sturmhafen ist Piratenland. Hier gilt: Wer Gold hat, hat Freunde. Perlen, Korallen und Dublonen ‚Äì alles hat seinen Preis.",
      options: [
        { id: "markt", label: "Zeig mir den Markt von Sturmhafen. (nur hier beim NPC, ohne Kauf-Cap)", panel: "markt" },
        { id: "spielermarkt", label: "Spielermarkt & Lagerhaus. (nur hier beim NPC)", panel: "spielermarkt" },
        { id: "schiff", label: "Wie komme ich zur√ºck nach Salzhafen?", next: "schiff" },
        END,
      ],
    },
    schiff: {
      text: "Am Nordkai von Sturmhafen liegt das Schiff nach Salzhafen. Einfach hingehen und E dr√ºcken ‚Äì die √úberfahrt kostet ein paar Gold, aber der Wind steht gut!",
      options: [BACK, END],
    },
  },
  // ‚îÄ‚îÄ Stufe 11: Dschungelinsel Yumara ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  amara: {
    start: {
      text: "Willkommen in Yumara, {player}. Ich bin Priesterin Amara. Seit dem Neumond sind die Tempelw√§chter erwacht und der Sonnenjaguar streift durch seine Arena. Hilfst du uns?",
      options: [
        { id: "quests", label: "Welche Aufgaben gibt es in Yumara?", panel: "quests" },
        { id: "jaguar", label: "Erz√§hl mir vom Sonnenjaguar.", next: "jaguar" },
        { id: "tempel", label: "Was ist der Sonnentempel?", next: "tempel" },
        { id: "heal", label: "Kannst du mich heilen?", action: "heal" },
        END,
      ],
    },
    jaguar: {
      text: "Der Sonnenjaguar ist der Weltboss dieser Insel ‚Äì uralt, riesig und Tr√§ger der Sonnenscheibe. Seine Arena liegt im S√ºdosten von Yumara. Nimm eine Gruppe mit oder sei sehr gut ger√ºstet!",
      options: [BACK, END],
    },
    tempel: {
      text: "Westlich der Stadt liegen die Tempelruinen. Darunter wartet die Expedition ‚ÄûSonnentempel von Yumara‚Äú mit dem Hohepriester der Sonne. Jade, Tempelrelikte und die Tempelwacht-R√ºstung sind deine Beute.",
      options: [BACK, END],
    },
  },
  tavo: {
    start: {
      text: "Sei gegr√º√üt, {player}! H√§ndler Tavo von Yumara. Bananen, Kakao, Orchideen und Jade ‚Äì der Dschungel gibt alles her. Was darf es sein?",
      options: [
        { id: "markt", label: "Zeig mir den Markt von Yumara. (nur hier beim NPC, ohne Kauf-Cap)", panel: "markt" },
        { id: "spielermarkt", label: "Spielermarkt & Lagerhaus. (nur hier beim NPC)", panel: "spielermarkt" },
        { id: "quests", label: "Welche Aufgaben gibt es?", panel: "quests" },
        { id: "waren", label: "Was ist hier wertvoll?", next: "waren" },
        END,
      ],
    },
    waren: {
      text: "Jade aus den Ruinen, Kakao f√ºr hei√üe Schokolade und Orchideen f√ºr die Alchemisten. Und Jaguarfell ‚Äì aber daf√ºr musst du erst an den Jaguaren vorbei, mein Freund.",
      options: [BACK, END],
    },
  },
  nia: {
    start: {
      text: "Hallo {player}! Ich bin Nia, Stallmeisterin von Yumara. Mein Dschungelpanther ist das schnellste Reittier von Auralis ‚Äì und mit guter Pflege wird er noch schneller. Schau ihn dir an!",
      options: [
        { id: "reittier", label: "Zeig mir deine Reittiere.", panel: "reittier" },
        { id: "pflege", label: "Wie pflege ich mein Reittier?", next: "pflege" },
        { id: "rennen", label: "Gibt es hier Rennen?", next: "rennen" },
        END,
      ],
    },
    pflege: {
      text: "F√ºttere und b√ºrste dein Tier ‚Äì Pflege geht √ºberall, kaufen und Rennen starten nur hier im Stall. Gut gepflegt l√§uft es bis zu neun Prozent schneller, vernachl√§ssigt wird es langsamer. Bananen und Wildbret eignen sich als Futter.",
      options: [BACK, END],
    },
    rennen: {
      text: "Die gro√üe Grauwacht-Runde und der Salzhafen-K√ºsten-Sprint warten auf dich ‚Äì starte sie hier bei mir im Stall und reite durch alle Kontrollpunkte. Gold und Ruhm f√ºr schnelle Reiter!",
      options: [BACK, END],
    },
  },
  dschungelnpc: {
    start: {
      text: "Gr√º√üe aus Yumara, {player}! Der Dschungel ist sch√∂n, aber bleib auf den Wegen ‚Äì Jaguare und Tempelw√§chter sind keine Haustiere.",
      options: [
        { id: "markt", label: "Wo ist der Markt?", panel: "markt" },
        { id: "schiff", label: "Wie komme ich zur√ºck nach Salzhafen?", next: "schiff" },
        END,
      ],
    },
    schiff: {
      text: "Am Nordkai von Yumara liegt das Schiff nach Salzhafen. Einfach hingehen und E dr√ºcken ‚Äì die √úberfahrt kostet sechzig Gold.",
      options: [BACK, END],
    },
  },
  // ‚îÄ‚îÄ Stufe 47 (Rainer): Dienst-NPCs in eigenen H√§usern ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  barbierin: {
    start: {
      text: "Willkommen im Barbierhaus, {player}! Ich bin Lotta. Setz dich vor den Spiegel ‚Äì Frisur, Bart, Gesicht und Outfit √§ndern wir hier, dein Held bleibt sonst ganz der alte.",
      options: [
        { id: "barbier", label: "ü™û Aussehen √§ndern. (Barbier)", panel: "barbier" },
        { id: "tipp", label: "Was steht mir?", next: "tipp" },
        END,
      ],
    },
    tipp: {
      text: "Ein Held braucht einen Look, den man auf 50 Meter erkennt. Probier einfach alles aus ‚Äì im Spiegel siehst du jede √Ñnderung sofort, und es kostet dich nichts.",
      options: [BACK, END],
    },
  },
  stallmeisterin: {
    start: {
      text: "Willkommen im Stall von Grauwacht, {player}! Ich bin Frieda. Pferde, Kampfeber, Waldhirsch und Riesen-Grauwolf ‚Äì und Reitrennen startest du auch hier bei mir, nicht im Men√º.",
      options: [
        { id: "stall", label: "üê¥ Zeig mir die Reittiere & Rennen.", panel: "reittier" },
        { id: "rennen", label: "Wie laufen die Reitrennen?", next: "rennen" },
        END,
      ],
    },
    rennen: {
      text: "Start hier im Stall dr√ºcken, dann spawnst du mit drei NPC-Reitern auf der Rennstrecke durch Wald und Berge. Nur Ringe in der Reihenfolge und beritten z√§hlen. Galopp mit Shift ‚Äì und keine Sorge, der Spawn ist jetzt sauber auf dem Boden.",
      options: [BACK, END],
    },
  },
  jaeger: {
    start: {
      text: "Wulfhart, J√§ger von Grauwacht. *lacht* Ja, ich verkaufe dir einen Wolfswelpen, eine Katze oder sogar einen Drachling ‚Äì Begleiter gibt es bei mir im J√§gerhaus, nicht im Men√º. Sie folgen dir und helfen im Kampf.",
      options: [
        { id: "begleiter", label: "üêæ Zeig mir deine Begleiter.", panel: "begleiter" },
        { id: "witz", label: "Verkaufst du auch J√§ger?", next: "witz" },
        END,
      ],
    },
    witz: {
      text: "Ha! Der war gut, {player}. Nein ‚Äì aber der Rotfuchs da hinten hat schon drei Helden in den Gr√ºnwald gef√ºhrt und alle kamen zur√ºck. Fast alle.",
      options: [BACK, END],
    },
  },
  lagerverwalterin: {
    start: {
      text: "Willkommen im Lagerhaus von Grauwacht, {player}! Ich bin Greta. Spielermarkt, Auftr√§ge, Karawanen und die regionalen Lagerh√§user ‚Äì alles hier bei mir, nicht im Men√º. Im Men√º schaust du nur nach, was du hast.",
      options: [
        { id: "spielermarkt", label: "üß∞ Spielermarkt & Lager √∂ffnen.", panel: "spielermarkt" },
        { id: "lager", label: "Wie funktionieren die Lagerh√§user?", next: "lager" },
        END,
      ],
    },
    lager: {
      text: "Jedes Lager ist getrennt, wie in den gro√üen Handelsst√§dten: Ware in der Frostmark liegt nicht in Grauwacht bereit. Ein- und Auslagern geht hier bei mir am Lagerhaus.",
      options: [BACK, END],
    },
  },
  waffenbauer: {
    start: {
      text: "Torben, Waffenbauer. Klingen, Speere, B√∂gen ‚Äì an meiner Werkbank im Handwerksviertel fertigst du sie selbst. Holz zum Holzmeister, Edelsteine zur Juwelierin, Waffen zu mir!",
      options: [
        { id: "craft", label: "üî® Werkbank ‚Äì hier craften.", panel: "crafting" },
        END,
      ],
    },
  },
  sim: {
    start: {
      text: "Hey {player}! Ich bin {name}. Sch√∂n, dich hier drau√üen zu treffen ‚Äì Auralis wird von Tag zu Tag gr√∂√üer.",
      options: [
        { id: "tipp", label: "Hast du einen Tipp f√ºr mich?", next: "tipp" },
        { id: "wohin", label: "Wohin gehst du gerade?", next: "wohin" },
        END,
      ],
    },
    tipp: {
      text: "Wechsle mit X zwischen Nah- und Fernkampfwaffe und aktiviere jeden Schrein, den du findest ‚Äì Schnellreisen sparen Stunden. Die neuen Regionen haben alle eigene Schreine!",
      options: [BACK, END],
    },
    wohin: {
      text: "Vielleicht in die Frostmark, Frostkristalle sammeln. Oder ins Sandmeer an die Oase. Mal sehen, was der Tag bringt. Viel Erfolg dir!",
      options: [BACK, END],
    },
  },
};


/** Spielerhaus am Westtor: Zentrum, T√ºr in der Ostwand (zur Stadt). */
export const PLAYER_HOUSE = { x: -30 * WORLD_SCALE, z: 70 * WORLD_SCALE, doorX: -27 * WORLD_SCALE, doorZ: 70 * WORLD_SCALE } as const;

/**
 * Innenraum-Instanz des eigenen Hauses (‚Äûandere Dimension‚Äú, wie sp√§ter
 * Dungeons): weit au√üerhalb der offenen Welt, von innen viel gr√∂√üer als
 * das Haus von au√üen. Betreten/Verlassen per Teleport mit √úbergangseffekt.
 */
export const HOUSE_INSTANCE = { x: 4000, z: -420, w: 34, d: 26 } as const;
/** Stufe 9: Gildenhalle als eigene begehbare Instanz + Eingang in Grauwacht. */
export const PREVIEW_STAGE = { x: 4000, z: 1260 };

/** Stufe 43/46 (gro√ües Update): Eigene Renn-Instanz/Division (Wald + Berge, NPC-Reiter). */
export const RACE_INSTANCE = { x: 4000, z: 320 } as const;
const GUILD_HALL = { x: 4000, z: -980, w: 46, d: 34, entranceX: -38 * WORLD_SCALE, entranceZ: 68 * WORLD_SCALE } as const;

/**
 * 2D-Kollision (Kreis gegen Box/Kreis) f√ºr H√§user, Mauern, B√§ume, Felsen.
 * `active` erlaubt dynamische Hindernisse wie die Haust√ºr: geschlossen =
 * Widerstand, offen = Durchgang. Im Multiplayer entscheidet sp√§ter der
 * Server mit `houseAccessFor`, ob ein Besucher durch die offene T√ºr darf.
 */
export type Collider =
  | { kind: "box"; x: number; z: number; hw: number; hd: number; rot: number; active?: () => boolean; top?: number; base?: number }
  | { kind: "circle"; x: number; z: number; r: number; active?: () => boolean; top?: number; base?: number };

type EnemyType = "wolf" | "eber" | "spinne" | "bandit" | "skelett" | "verdorben" | "schamane" | "elite" | "boss" | "grabwaechter" | "rivale"
  // Stufe 43/46 (gro√ües Update): mehr Kreaturen als Gegner/Questziele
  | "baer" | "hirsch" | "krabbe" | "golem" | "geist" | "schlange" | "skorpion" | "affe";

interface Enemy {
  type: EnemyType;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  dmg: number;
  speed: number;
  xp: number;
  group: THREE.Group;
  home: THREE.Vector3;
  state: "idle" | "chase" | "attack" | "dead" | "return";
  attackCd: number;
  windup: number;
  respawnAt: number;
  wanderAt: number;
  wanderTarget: THREE.Vector3;
  flash: number;
  knock: THREE.Vector3;
  barBg: THREE.Sprite;
  barFg: THREE.Sprite;
  ranged: boolean;
  shootCd: number;
  skinning: boolean;
  duel: boolean;
  war: boolean;
  /** Stufe 10: Wache, die dieser Gegner gerade bek√§mpft (Stadtwachen-Alarm). */
  guardTarget?: Npc | null;
  /** Stufe 17: Gruppenmitglied (Tank), das die Aggro h√§lt ‚Äì bis zu dieser Zeit. */
  aggroPartyName?: string | null;
  aggroPartyUntil?: number;
  /** Aktive Statuseffekte: Endzeit, Schaden/Sekunde, n√§chster Tick. */
  statuses: Partial<Record<StatusId, { until: number; dps: number; nextTick: number }>>;
  baseScale: number;
  strafeSeed: number;
  questTag?: string;
  /** Stufe 3: Dungeon-Zugeh√∂rigkeit und Rolle im Ablauf. */
  dungeonId?: DungeonId;
  role?: "trash" | "midboss" | "endboss" | "add";
  /** Stufe 3: Weltboss-ID (gorath/skarn-welt/vess-welt/kharun). */
  worldBossId?: string;
  /** Stufe 3: PvP-Modus des Rivalen (offen/Duell/Krieg/Au√üenposten). */
  pvpMode?: "open" | "duel" | "war" | "outpost" | "arena" | "bounty" | "territory";
  factionName?: string;
  /** Stufe 5: Endboss der Hauptgeschichte (Malachar). */
  storyBoss?: boolean;
  /** Boss-Mechaniken: Phase, Wut, unterbrechbarer Zauber, Mechanik-Timer. */
  phase: number;
  enraged: boolean;
  mechanicAt: number;
  castUntil: number;
  castName: string;
  castHits: number;
  announced: boolean;
  /** Stufe 6: Gegner eines dynamischen Welt-Events (respawnt nicht). */
  worldEvent?: boolean;
  /** Stufe 16: wie viele Diener dieser Boss schon beschworen hat (Deckel). */
  summonsUsed?: number;
  /** Stufe 7: Raid-Boss-Nummer (1‚Äì3) bzw. Raid-Gegnergruppe. */
  raidBoss?: number;
  raidTrash?: boolean;
  raidId?: string;
}

interface Npc {
  name: string;
  role: string;
  group: THREE.Group;
  home: THREE.Vector3;
  wander: boolean;
  target: THREE.Vector3;
  waitUntil: number;
  lines: string[];
  panel?: string;
  simulatedPlayer?: boolean;
  /** Schl√ºssel in NPC_DIALOGS. */
  dialogKey: string;
  /** Kurze Gr√º√üe f√ºr Sprechblasen in der Welt. */
  greetings: string[];
  bubble: THREE.Sprite | null;
  bubbleUntil: number;
  /** Stufe 6: Patrouillen-Wegpunkte (Wachen) ‚Äì Tagesablauf. */
  patrol?: { x: number; z: number }[];
  patrolIdx?: number;
  /** Stufe 10: Stadtwache mit Wachsamkeit, Kampf und Verst√§rkung. */
  guard?: {
    faction: string;
    post: { x: number; z: number };
    level: number;
    dmg: number;
    hp: number;
    maxHp: number;
    target: Enemy | null;
    attackCd: number;
    swingUntil: number;
    alertCdUntil: number;
    retreatUntil: number;
  };
  /** Stufe 6: Gliedma√üen f√ºr Lauf-Animation. */
  limbs?: Limbs;
  /** Stufe 17: Quest-Zeichen √ºber dem Kopf (! verf√ºgbar, ? abgabebereit/l√§uft). */
  questMarker?: THREE.Sprite | null;
  questMarkerState?: QuestMarkerState | null;
  /** Stufe 47: N√§he-Spruch ‚Äì war Spieler schon nah / letzter Spruch / Rotation. */
  greetNear?: boolean;
  greetAt?: number;
  greetIdx?: number;
}

// Stufe 33/34: Welt-Editor im Spiel. Jedes editierbare Objekt ist eine
// Gruppe mit ID/Typ/Name; Original-Transform wird beim ersten Editor-
// Start festgehalten (echte Weltkoordinaten nach Stufe-30-Skalierung).
// Stufe 34: zus√§tzlich Instanz-Teile (InstancedMesh-Matrizen), Wege mit
// Wegpunkten, Zonen-Radius, Batching-√úberf√ºhrung (convertible) und
// neu gesetzte Palette-Objekte (isNew).
interface EditorInstPart {
  mesh: THREE.InstancedMesh;
  index: number;
  /** Original-Matrix der Instanz (vor jeder Editor-√Ñnderung). */
  orig: THREE.Matrix4;
}
interface EditorRoadData {
  pts: { x: number; z: number }[];
  origPts: { x: number; z: number }[];
  width: number;
  origWidth: number;
  paved: boolean;
  rebuilt: boolean;
}
interface EditorObject {
  id: string;
  /** Editor v1.5: stabile ID (Typ+Name+Originalplatz), √ºberlebt
   *  ID-Verschiebungen durch Spiel-Updates. Alte id bleibt Export-
   *  Schl√ºssel f√ºrs Spiel, stabileId hat beim Laden Vorrang. */
  stabileId?: string;
  typ: string;
  name: string;
  obj: THREE.Object3D;
  orig: { x: number; z: number; rot: number; scale: number } | null;
  yOffset: number;
  origYOffset?: number;
  deleted: boolean;
  /** NPC/Gegner: Spawn-/Home-Position ist das Original. */
  home?: { x: number; z: number };
  /** Stufe 34: Instanz-Objekt (Baum/Felsen/Deko/Gras ‚Ä¶) √ºber Matrizen. */
  instParts?: EditorInstPart[];
  /** Stufe 34: Proxy-Originalmatrix f√ºr Delta-Berechnung der Instanzen. */
  instProxyOrig?: THREE.Matrix4;
  /** Stufe 34: Weg mit Wegpunkten + Breite. */
  road?: EditorRoadData;
  /** Stufe 34: Zonen-Objekt (SafeZone/Region/Ort) mit Radius in Metern. */
  radius?: number;
  origRadius?: number;
  /** Stufe 34: im Normalspiel gebatcht, beim Editor-Start √ºberf√ºhrt. */
  convertible?: boolean;
  converted?: boolean;
  /** Stufe 34: per Palette neu gesetzt / dupliziert. */
  isNew?: boolean;
  /** Stufe 34: nur im Editor sichtbar (Daten-Marker: Zonen, Angel ‚Ä¶). */
  proxyOnly?: boolean;
  /** Stufe 34: Auswahl-Radius f√ºrs Anklicken (Instanzen/Proxys). */
  pickR?: number;
  /** Stufe 34: Palette-Typ f√ºr Export neuer Objekte. */
  paletteTyp?: string;
  /** v1.9.3 Kopierfunktion: Original-Name bei NPC/Gegner/Knoten,
   *  damit der Klon Spawn/Dialog/Quest des Originals bekommt. */
  kopieVon?: string;
  /** Stufe 40: zugeordnete Collider (undefined = Zuordnung noch nicht
   *  gelaufen, [] = gepr√ºft, keine Collider). Wandern bei jedem
   *  Schieben/Drehen/Skalieren/L√∂schen mit (syncEditorColliders). */
  colliders?: EditorColliderLink[];
  /** Stufe 41: Zuordnungs-Stufe (0=offen, 1=vor Batching-√úberf√ºhrung,
   *  2=final mit BBoxen). Verhindert, dass H√§user nur einen Teil ihrer
   *  Collider bekommen, weil BBoxen im Batching fehlten. */
  colliderAssignStage?: number;
  /** Editor v1.4: eigene Textur / Polygon-Verformung am Objekt. */
  textur?: TexturAnwendung | null;
  origTextur?: TexturAnwendung | null;
  polygon?: PolygonDeform | null;
  origPolygon?: PolygonDeform | null;
}

/** Stufe 40: Ein Collider, der fest zu einem Editor-Objekt geh√∂rt.
 *  Gespeichert wird der Offset im Objekt-Rahmen des Originals, damit
 *  die aktuelle Lage jederzeit deterministisch aus dem aktuellen
 *  Objekt-Transform folgt (idempotent, auch bei Override-Reload). */
interface EditorColliderLink {
  collider: Collider;
  /** Offset Collider-Zentrum ‚Üí Objekt, im Original-Rahmen, durch
   *  Original-Skalierung geteilt (Sync multipliziert mit aktueller). */
  lx: number;
  lz: number;
  /** Collider-Rotation minus Objekt-Rotation (nur Box). */
  dRot: number;
  /** Halbbreiten/Radius bei Skalierung 1 (Originalwert / Orig-Scale). */
  baseHw: number;
  baseHd: number;
  baseR: number;
  /** Oberkante √ºber Boden am Original-Ort (top folgt Gel√§nde+Scale). */
  topAboveGround: number;
  /** Unterkante √ºber Boden (v1.9.5, Dach/Fenster hoch gesetzt). */
  baseAboveGround?: number;
  /** Original-active (z. B. Haust√ºr offen/zu), wird mit !deleted UND-verkn√ºpft. */
  activeOrig?: () => boolean;
  /** Stufe 40: f√ºr Palette-/Import-Objekt neu erzeugt (nicht zugeordnet). */
  owned?: boolean;
  /** Stufe 41: Datensatz dieses Colliders (ID/Original/gel√∂scht). */
  record?: EditorColliderRecord;
}

/** Stufe 41: Jeder Collider ist ein eigenes, editierbares Objekt mit
 *  stabiler ID und Original-Snapshot. Besitzer-Collider wandern √ºber
 *  ihren Link mit dem Objekt und sind relativ feinjustierbar;
 *  verwaiste/eigenst√§ndige Collider (owner=null) stehen f√ºr sich. */
interface EditorColliderRecord {
  id: string;
  collider: Collider;
  owner: EditorObject | null;
  link: EditorColliderLink | null;
  /** Original-Lage vor jeder √Ñnderung; null = neu gesetzt (Palette/
   *  Duplikat/eigenst√§ndig), existiert in der Originalwelt nicht. */
  origSpec: EditorColliderSpec | null;
  /** Standard-Link ohne Feinjustierung (Reset-Ziel). */
  origLink: Pick<EditorColliderLink, "lx" | "lz" | "dRot" | "baseHw" | "baseHd" | "baseR" | "topAboveGround" | "baseAboveGround"> | null;
  /** Automatisch erg√§nzt (Haus/Mauer/Tor/‚Ä¶ ohne Collider): Spiel
   *  erzeugt ihn selbst, Export nur bei √Ñnderung/L√∂schung. */
  auto?: boolean;
  deleted: boolean;
}

/** Stufe 40/41: Collider-Spezifikation f√ºr Export/Import (absolute
 *  Werte, mit stabiler Collider-ID). */
type EditorColliderSpec = ColliderSpec;
/** Stufe 41: Kollision-Werkzeug (Collider anklicken/ziehen/drehen). */
type EditorTool = "auswahl" | "verschieben" | "drehen" | "skalieren" | "terrain" | "setzen" | "kollision" | "polygon";
type EditorBrushMode = "heben" | "senken" | "glaetten" | "abflachen" | "berg" | "tal";
interface EditorSnap {
  id: string; x: number; z: number; rot: number; scale: number;
  deleted: boolean; yOffset: number; radius?: number;
  textur?: TexturAnwendung | null;
  polygon?: PolygonDeform | null;
}
/** Stufe 41: Collider-Snapshot f√ºr Undo/Redo. */
interface EditorColliderSnap {
  id: string;
  spec: EditorColliderSpec | null; // null = gel√∂scht
  ownerId: string | null;
  origSpec: EditorColliderSpec | null;
  auto?: boolean;
  link: EditorColliderRecord["origLink"];
}
interface EditorUndoEntry {
  label: string;
  objs: EditorSnap[];
  terrain?: [number, number][];
  roads?: { id: string; pts: { x: number; z: number }[]; width: number; deleted: boolean }[];
  colliders?: EditorColliderSnap[];
  /** Editor v1.4: Texturen/Boden-Patches/Eigen-Baupl√§ne als JSON. */
  extras?: string;
}

interface Limbs {
  armR: THREE.Group; armL: THREE.Group; legR: THREE.Group; legL: THREE.Group;
  foreR: THREE.Group; foreL: THREE.Group; shinR: THREE.Group; shinL: THREE.Group;
}

interface Node3D {
  kind: "holz" | "erz" | "kraut" | "fisch" | "eis";
  group: THREE.Group;
  pos: THREE.Vector3;
  available: boolean;
  respawnAt: number;
  label: string;
  /** Stufe 4: 2 = reicher/seltener Knoten (Silbererz, Hartholz, Mondblume ‚Ä¶). */
  tier?: number;
  /** Stufe 4: abweichendes Haupt-Item dieses Knotens. */
  item?: string;
  /** Stufe 8: abweichender seltener Zusatzfund (z. B. Glutkern am Obsidian). */
  rareItem?: string;
  /** Stufe 16: Angelstelle aus FISHING_SPOTS (Level-Anforderung + G√ºte). */
  fishingSpotId?: string;
  /** Stufe 25: Abbau-Visual (Baum f√§llt, Ader leert sich) statt Gruppe verstecken. */
  harvestFx?: () => void;
  /** Stufe 25: Respawn-Visual (Baum w√§chst nach, Ader f√ºllt sich). */
  respawnFx?: () => void;
}

interface Projectile {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  dmg: number;
  fromPlayer: boolean;
  /** Stufe 16: Schuss eines Gruppenmitglieds (sichtbar, eigener Schaden). */
  fromParty?: boolean;
  /** Stufe 17: Gegner-Schuss auf das Gruppenmitglied mit diesem Namen. */
  targetPartyName?: string;
  aoe: number;
  color: string;
  life: number;
  weapon?: WeaponId;
  status?: StatusId;
  statusChance?: number;
  crit?: boolean;
}

interface ParticleBurst {
  points: THREE.Points;
  vel: Float32Array;
  life: number;
  maxLife: number;
}

const SKIN_TONES = [0xf2c9a0, 0xe0ac82, 0xc68642, 0x8d5524, 0x5c3a21];
const HAIR_COLORS = [0x2b1d12, 0x6b4423, 0xb07d3c, 0xd9c27a, 0x9e9e9e, 0x7a2e1d];
const EYE_COLORS = [0x4a3220, 0x2e5a3c, 0x2a4a7a, 0x6a7a7a, 0x7a4a1a, 0x3a3a3a];
const OUTFIT_COLORS = [0x3d4a42, 0x5a2e2e, 0x2e3a5a, 0x4a3a1a, 0x2e4a3a, 0x3a2a4a];

/** Silberfluss: Verlauf vom Stillsee zur K√ºste. */
// Stufe 22: Fluss weiter westlich um die gr√∂√üere Stadt herum, damit die
// weiter auseinander stehenden H√§user nicht im Ufer stehen.
const RIVER_PATH_RAW: [number, number][] = [[-30, -24], [-24, -2], [-34, 20], [-48, 44], [-54, 70], [-56, 96], [-36, 116], [-12, 126]];
/** v1.9.6: Flusslauf gegl√§ttet (Chaikin, Endpunkte fest). Vorher
 *  erzeugte die eckige Polylinie Knicke/Kanten im Ufer (Ronnys
 *  Screenshots) ‚Äì Abstandsfeld + Bett-Band folgen jetzt der Kurve. */
function chaikinPath(pts: [number, number][], rounds: number): [number, number][] {
  let cur = pts;
  for (let r = 0; r < rounds; r++) {
    const out: [number, number][] = [cur[0]!];
    for (let i = 0; i < cur.length - 1; i++) {
      const [x1, z1] = cur[i]!; const [x2, z2] = cur[i + 1]!;
      out.push([x1 * 0.75 + x2 * 0.25, z1 * 0.75 + z2 * 0.25]);
      out.push([x1 * 0.25 + x2 * 0.75, z1 * 0.25 + z2 * 0.75]);
    }
    out.push(cur[cur.length - 1]!);
    cur = out;
  }
  return cur;
}
const RIVER_PATH_SMOOTH_RAW = chaikinPath(RIVER_PATH_RAW, 3);
export const RIVER_PATH: [number, number][] = RIVER_PATH_SMOOTH_RAW.map(([x, z]) => [W(x), W(z)]);

/** Stufe 17: Sichere Zonen ‚Äì St√§dte/D√∂rfer. Hier spawnen keine Gegner,
 *  eingedrungene Gegner kehren um und Wachen greifen sie an. */
const SAFE_ZONES_RAW: { name: string; x: number; z: number; r: number }[] = [
  { name: "Grauwacht", x: 0, z: 72, r: 58 }, // Stufe 22: noch gr√∂√üere Stadt, H√§user weiter auseinander
  { name: "Gr√ºnau", x: -98, z: 48, r: 32 },
  { name: "Salzhafen", x: -165, z: 92, r: 36 },
  { name: "Rebenhain", x: -258, z: 52, r: 34 },
  { name: "Sturmblick", x: 132, z: 18, r: 32 },
  { name: "Aschenwacht", x: 208, z: -188, r: 34 },
  { name: "Lager Frostmark", x: -150, z: -185, r: 30 },
  { name: "Blattheim", x: 264, z: 202, r: 32 },
  { name: "Yumara", x: 235, z: 222, r: 36 },
  { name: "Sturmhafen", x: -285, z: 228, r: 36 },
  { name: "Gildenhalle", x: -38, z: 68, r: 20 },
  { name: "Handwerksviertel Grauwacht", x: 76, z: 77, r: 46 }, // Stufe 22
  { name: "Tiefenbahnhof Grauwacht", x: -28, z: 118, r: 26 }, // Stufe 51
  { name: "Feste K√∂nigsblick", x: 30, z: -430, r: 38 }, // Stufe 54: Nordlande
  { name: "Smaragdwacht", x: 560, z: -120, r: 38 }, // Stufe 55: Ostlande
];

/** Laufzeit-Zonen (neue Koordinaten, Radius mit Stadtanlage skaliert). */
export const SAFE_ZONES = [
  ...SAFE_ZONES_RAW.map((zn) => ({ ...zn, x: W(zn.x), z: W(zn.z), r: zn.r * WORLD_SCALE })),
  { name: "Tiefenstadt (neutral)", x: 4000, z: 2150, r: 345 }, // Stufe 51: kein Kampf
];

export function safeZoneAt(x: number, z: number): { name: string; x: number; z: number; r: number } | null {
  for (const zn of SAFE_ZONES) {
    if (Math.hypot(x - zn.x, z - zn.z) < zn.r) return zn;
  }
  return null;
}

/**
 * Stufe 53 (Rainer): ‚ÄûDie Stadt brauchst du nicht so vollklatschen mit
 * B√ºschen und so.‚Äú ‚Äì In St√§dten/D√∂rfern (sichere Zonen der Oberwelt)
 * w√§chst keine Wildvegetation mehr: keine B√ºsche, kein hohes Gras,
 * keine Blumenwiesen, Felsen oder Baumst√§mme zwischen den H√§usern.
 * Die Natur steht drau√üen in den gro√üen Gebieten, die Stadt bleibt
 * offen und aufger√§umt (Beete/B√§nke/Laternen als Stadt-Deko bleiben).
 * Bau-Koordinaten (roh, wie alle build*-Funktionen); pad < 0 erlaubt
 * einen schmalen gr√ºnen Rand am Stadtrand.
 */
export function inSettlement(x: number, z: number, pad = 0): boolean {
  for (const zn of SAFE_ZONES_RAW) {
    if (Math.hypot(x - zn.x, z - zn.z) < zn.r + pad) return true;
  }
  return false;
}

/** Abstand zum Silberfluss in Laufzeit-Koordinaten (neue Welt). */
export function distToRiver(x: number, z: number): number {
  return distToRiverPath(x, z, RIVER_PATH);
}
/** Abstand in Bau-Koordinaten (alte Welt, f√ºr Bau-Funktionen/Terrain-Formel). */
function distToRiverOld(x: number, z: number): number {
  return distToRiverPath(x, z, RIVER_PATH_SMOOTH_RAW);
}
function distToRiverPath(x: number, z: number, path: [number, number][]): number {
  let best = Infinity;
  for (let i = 0; i < path.length - 1; i++) {
    const [x1, z1] = path[i]!;
    const [x2, z2] = path[i + 1]!;
    const dx = x2 - x1; const dz = z2 - z1;
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - (x1 + dx * t), z - (z1 + dz * t)));
  }
  return best;
}

const smooth01 = (v: number) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
/** Stufe 19: Flusssohle des Silberflusses ‚Äì startet auf Stillsee-Niveau
 *  (Wasser -0,5) und senkt sich sanft zur K√ºste, statt unter See/Erde zu laufen. */
export function riverBedHeight(z: number): number {
  return Math.max(-1.55, -0.92 - Math.max(0, z + 24) * 0.0045);
}
export function riverWaterHeight(z: number): number {
  const base = riverBedHeight(z) + 0.48;
  const lakeBlend = smooth01((z + 26) / 18); // Quelle b√ºndig mit Stillsee (-0,5)
  const seaBlend = smooth01((z - 96) / 22);  // M√ºndung b√ºndig mit Meer (-0,55)
  return (-0.5 * (1 - lakeBlend) + base * lakeBlend) * (1 - seaBlend) + -0.55 * seaBlend;
}

const terrainMemo = new Map<number, number>();
// ‚îÄ‚îÄ Stufe 34: Terrain-Editor-Deltas ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
// Sparse H√∂hen-Deltas √ºber der analytischen Terrain-Formel, als Grid in
// Laufzeit-Koordinaten (Welt 1326 m, Zellweite wie Terrain-Mesh ~2,83 m).
// Solange kein Pinsel benutzt wurde, ist das Grid null und terrainHeight()
// kostet exakt so viel wie vorher (Normalspiel-Perf unver√§ndert).
const r2 = (v: number) => Math.round(v * 100) / 100;
const TERRAIN_DELTA_SEG = 468;
const TERRAIN_DELTA_SIZE = 780 * WORLD_SCALE;
let terrainDeltaGrid: Float32Array | null = null;
function terrainDeltaSample(x: number, z: number): number {
  if (!terrainDeltaGrid) return 0;
  // Stufe 55: Deltas decken die Basiswelt ab; Nord-/Ostlande au√üerhalb
  // bekommen kein Rand-Delta aufgeklemmt.
  if (Math.abs(x) > TERRAIN_DELTA_SIZE / 2 || Math.abs(z) > TERRAIN_DELTA_SIZE / 2) return 0;
  const seg = TERRAIN_DELTA_SEG;
  const cell = TERRAIN_DELTA_SIZE / seg;
  const gx = Math.max(0, Math.min(seg - 0.001, (x + TERRAIN_DELTA_SIZE / 2) / cell));
  const gz = Math.max(0, Math.min(seg - 0.001, (z + TERRAIN_DELTA_SIZE / 2) / cell));
  const i = Math.floor(gx); const j = Math.floor(gz);
  const fx = gx - i; const fz = gz - j;
  const g = terrainDeltaGrid;
  const stride = seg + 1;
  const h00 = g[j * stride + i] ?? 0;
  const h10 = g[j * stride + i + 1] ?? h00;
  const h01 = g[(j + 1) * stride + i] ?? h00;
  const h11 = g[(j + 1) * stride + i + 1] ?? h00;
  return h00 * (1 - fx) * (1 - fz) + h10 * fx * (1 - fz) + h01 * (1 - fx) * fz + h11 * fx * fz;
}
/** Stufe 25 (Perf-Runde 1 in die Quelle portiert): H√∂hen-Memo auf 0,25-m-Raster. */
export function terrainHeight(x: number, z: number): number {
  if (x > INSTANCE_X) return 0;
  // Stufe 34: Editor-Terrain-Deltas (nur wenn der Pinsel benutzt wurde).
  const delta = terrainDeltaGrid ? terrainDeltaSample(x, z) : 0;
  // Stufe 30: Nach dem Skalierungs-Pass kommen Laufzeit-Koordinaten,
  // die Formel selbst bleibt in der alten Welt definiert.
  if (worldScaled) { x /= WORLD_SCALE; z /= WORLD_SCALE; }
  const qx = Math.round(x * 4);
  const qz = Math.round(z * 4);
  const key = (qx + 4000) * 10000 + (qz + 4000);
  const hit = terrainMemo.get(key);
  if (hit !== undefined) return hit + delta;
  const h = terrainHeightRaw(qx / 4, qz / 4);
  if (terrainMemo.size > 90000) terrainMemo.clear();
  terrainMemo.set(key, h);
  return h + delta;
}
function terrainHeightRaw(x: number, z: number): number {
  if (x > INSTANCE_X) return 0; // Dungeon-Arena
  let h =
    Math.sin(x * 0.021) * 2.2 +
    Math.cos(z * 0.017) * 2.6 +
    Math.sin((x + z) * 0.008) * 3.4;
  // Berge im Nordosten
  const md = Math.hypot(x - 105, z + 105);
  h += Math.max(0, 26 - md * 0.32) * 1.15;
  const md2 = Math.hypot(x - 60, z + 135);
  h += Math.max(0, 18 - md2 * 0.3);
  // K√ºste im S√ºden f√§llt ins Meer (v1.9.6: Smoothstep statt linearer
  // Rampe ‚Äì keine abgehackte K√ºstenkante/Klippe mehr, Ronnys Screenshot)
  if (z > 96) h -= smooth01((z - 96) / 34) * 6.8;
  // Stillsee: echtes Becken mit Seegrund, Wasserlinie (r=23,6 ‚Üí h=-0,5)
  // und Strandring ‚Äì die Wasseroberfl√§che liegt b√ºndig im Gel√§nde.
  const ld = Math.hypot(x + 34, z + 42); // v1.9.3: runder See, kein Bogen/Knick
  if (ld < 40) {
    const prof: [number, number][] = [[0, -2.7], [12, -2.5], [18, -1.7], [21, -1.05], [23.6, -0.5], [26, -0.05], [29, 0.4], [34, 0.85]];
    let ph = prof[prof.length - 1]![1];
    for (let i = 1; i < prof.length; i++) {
      if (ld <= prof[i]![0]) {
        const [r0, h0] = prof[i - 1]!; const [r1, h1] = prof[i]!;
        ph = h0 + (h1 - h0) * smooth01((ld - r0) / (r1 - r0)); // v1.9.3 weich statt Knick
        break;
      }
    }
    const t = Math.max(0, Math.min(1, (ld - 29) / 11));
    const sm = t * t * (3 - 2 * t);
    h = ph * (1 - sm) + h * sm;
  }
  // Stadtplateau gl√§tten
  const td = Math.hypot(x, z - 72);
  if (td < 58) {
    const t = Math.max(0, (td - 38) / 20);
    h = 1.2 * (1 - t) + h * t;
  }
  // Festung gl√§tten
  const fd = Math.hypot(x - 88, z + 38); // Festung Sturmwacht v4.8.1 (88,-38)
  if (fd < 34) {
    const t = Math.max(0, (fd - 20) / 14);
    h = 3.2 * (1 - t) + h * t;
  }
  // Ruinen gl√§tten
  const rd = Math.hypot(x + 84, z + 84);
  if (rd < 32) {
    const t = Math.max(0, (rd - 18) / 14);
    h = 2.4 * (1 - t) + h * t;
  }
  // ‚îÄ‚îÄ Neue Regionen (Karten-Erweiterung) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  // Frostmark: verschneite Bergkette im fernen Nordwesten, Lager-Plateau
  for (const [px, pz, ph] of [[-195, -240, 34], [-125, -245, 30], [-225, -185, 27], [-105, -205, 22], [-175, -275, 38]] as [number, number, number][]) {
    const d = Math.hypot(x - px, z - pz);
    h += Math.max(0, ph - d * 0.42);
  }
  const frostCamp = Math.hypot(x + 150, z + 185);
  if (frostCamp < 46) {
    // Stufe 26: Plateau gro√ü genug f√ºr alle Lagerh√§user (vorher hingen
    // Hausecken 5‚Äì11 m im Berghang)
    const t = Math.max(0, (frostCamp - 26) / 20);
    h = 5.5 * (1 - t) + h * t;
  }
  // Windh√∂he: Hochland-Plateau im Westen
  const high = Math.hypot(x + 198, z + 32);
  if (high < 62) {
    const t = Math.max(0, (high - 34) / 28);
    h = (11 + Math.sin(x * 0.05) * 1.1) * (1 - t) + h * t;
  }
  // Nebelmoor: flacher Sumpf √∂stlich der Festung
  const moor = Math.hypot(x - 175, z - 70);
  if (moor < 58) {
    const t = Math.max(0, (moor - 36) / 22);
    h = 0.7 * (1 - t) + h * t;
  }
  // Sandmeer: D√ºnen im fernen Osten, Oasen-Camp gegl√§ttet
  const desert = Math.hypot(x - 235, z + 58);
  if (desert < 85) {
    const dune = 2.2 + Math.sin(x * 0.055 + z * 0.02) * 1.7 + Math.cos(z * 0.07) * 1.1;
    const t = Math.max(0, (desert - 55) / 30);
    h = dune * (1 - t) + h * t;
  }
  const oasis = Math.hypot(x - 228, z + 52);
  if (oasis < 22) {
    const t = Math.max(0, (oasis - 11) / 11);
    h = 1.6 * (1 - t) + h * t;
  }
  // Oase im Sandmeer: Becken mit Wasserlinie h=1,0 bei r=8,4
  const od = Math.hypot(x - 214, z + 40);
  if (od < 20) {
    const prof: [number, number][] = [[0, 0.15], [4, 0.3], [6.5, 0.62], [8.4, 1.0], [10, 1.45], [12.5, 1.8]];
    let ph = prof[prof.length - 1]![1];
    for (let i = 1; i < prof.length; i++) {
      if (od <= prof[i]![0]) {
        const [r0, h0] = prof[i - 1]!; const [r1, h1] = prof[i]!;
        ph = h0 + (h1 - h0) * ((od - r0) / (r1 - r0));
        break;
      }
    }
    const t = Math.max(0, Math.min(1, (od - 10) / 7));
    const sm = t * t * (3 - 2 * t);
    h = ph * (1 - sm) + h * sm;
  }
  // ‚îÄ‚îÄ Stufe 6: Salzhafen (Hafenstadt) + D√∂rfer ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  // Stadtplateau an der S√ºdk√ºste; s√ºdlich davon f√§llt das Gel√§nde ins
  // Hafenbecken (Kai + Schiffe), n√∂rdlich steigt es sanft an.
  const harbor = Math.hypot(x + 165, z - 86);
  if (harbor < 62) {
    const t = Math.max(0, (harbor - 40) / 22);
    h = 1.5 * (1 - t) + h * t;
  }
  if (z > 108 && x > -215 && x < -115) h -= (z - 108) * 0.18; // Hafenbecken
  const gruenau = Math.hypot(x + 98, z - 48);
  if (gruenau < 30) {
    const t = Math.max(0, (gruenau - 17) / 13);
    h = 1.8 * (1 - t) + h * t;
  }
  const sturmblick = Math.hypot(x - 132, z - 18);
  if (sturmblick < 30) {
    const t = Math.max(0, (sturmblick - 17) / 13);
    h = 2.6 * (1 - t) + h * t;
  }
  // ‚îÄ‚îÄ Stufe 8: Aschenlande (Vulkanland im fernen Nordosten) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  const volc = Math.hypot(x - 266, z + 252);
  h += Math.max(0, 36 - volc * 0.5);
  if (volc < 15) h -= (15 - volc) * 0.85; // Krater-Senke mit Lava
  const ashTown = Math.hypot(x - 208, z + 188);
  if (ashTown < 42) {
    const t = Math.max(0, (ashTown - 24) / 18);
    h = 3.2 * (1 - t) + h * t;
  }
  const ashArena = Math.hypot(x - 242, z + 220);
  if (ashArena < 30) {
    const t = Math.max(0, (ashArena - 15) / 15);
    h = 7.5 * (1 - t) + h * t;
  }
  // ‚îÄ‚îÄ Stufe 8: Rebenhain (gr√ºnes H√ºgelland im S√ºdwesten) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  const hills = Math.hypot(x + 258, z - 52);
  if (hills < 100) {
    const fall = Math.max(0, 1 - hills / 100);
    h += (Math.sin(x * 0.045) * Math.cos(z * 0.04) * 2.7 + 2.3) * fall;
  }
  if (hills < 38) {
    const t = Math.max(0, (hills - 21) / 17);
    h = 2.4 * (1 - t) + h * t;
  }
  // K√ºste: Das Gel√§nde f√§llt an der ganzen S√ºdk√ºste gleichm√§√üig unter den
  // Meeresspiegel (-0,55), damit die Wasserfl√§che nirgends schwebt oder
  // als Scheibe √ºber Land ragt. Am Hafenbecken erst ab z=104 (Kai).
  if (z > 104 && x > -215 && x < -115) h = Math.min(h, 1.5 - (z - 104) * 0.17);
  else if (z > 94) h = Math.min(h, 1.3 - (z - 94) * 0.16);
  // Inselrand: Gel√§nde sinkt an allen R√§ndern weich unter den Meeresspiegel
  const edge = Math.max(Math.abs(x), Math.abs(z + 40));
  if (edge > 322) {
    const t = Math.min(1, (edge - 322) / 58);
    const sm = t * t * (3 - 2 * t);
    h = h * (1 - sm) + (-3.2) * sm;
  }
  // ‚îÄ‚îÄ Stufe 10: Pirateninsel Sturmhafen im S√ºdmeer (Schiff ab Salzhafen) ‚îÄ‚îÄ
  // Eigene Insel mit Stadtplateau, Palmenstrand, H√ºgel und Boss-Arena.
  // Das Wasser liegt b√ºndig am Strand (Meeresspiegel -0,55), nichts schwebt.
  const islD = Math.hypot(x + 285, z - 235);
  if (islD < 105) {
    let ih: number;
    if (islD < 40) ih = 2.3 + Math.sin(x * 0.06) * Math.cos(z * 0.05) * 0.35;
    else if (islD < 62) {
      const t = (islD - 40) / 22;
      const sm = t * t * (3 - 2 * t);
      ih = 2.3 * (1 - sm) + (-2.1) * sm; // Strand f√§llt ins Meer
    } else ih = -2.1 - Math.min(1.4, (islD - 62) * 0.05);
    // H√ºgel im S√ºdwesten (Aussichtspunkt)
    const hillD = Math.hypot(x + 320, z - 264);
    ih += Math.max(0, 13.5 - hillD * 0.42);
    // Stadtplateau Sturmhafen gl√§tten
    const townD = Math.hypot(x + 285, z - 222);
    if (townD < 34) {
      const t = Math.max(0, (townD - 21) / 13);
      ih = 2.3 * (1 - t) + ih * t;
    }
    // Arena des Krakenkapit√§ns (Osten) gl√§tten
    const arenaD = Math.hypot(x + 238, z - 248);
    if (arenaD < 24) {
      const t = Math.max(0, (arenaD - 14) / 10);
      ih = 2.6 * (1 - t) + ih * t;
    }
    // Nordkai / Anlegestelle sanft ans Wasser
    const dockD = Math.hypot(x + 285, z - 186);
    if (dockD < 20) {
      const t = Math.max(0, (dockD - 9) / 11);
      ih = 1.1 * (1 - t) + ih * t;
    }
    const blend = Math.max(0, Math.min(1, (islD - 82) / 20));
    const bsm = blend * blend * (3 - 2 * blend);
    h = ih * (1 - bsm) + h * bsm;
  }
  // ‚îÄ‚îÄ Stufe 11: Dschungelinsel Yumara im S√ºdostmeer (Schiff ab Salzhafen) ‚îÄ‚îÄ
  // Eigene Insel mit Tempelstadt, Dorf Blattheim, Tempelruinen und
  // Sonnenarena. Wasser liegt b√ºndig am Strand (Meeresspiegel -0,55).
  const junD = Math.hypot(x - 235, z - 238);
  if (junD < 115) {
    let jh: number;
    if (junD < 50) jh = 2.6 + Math.sin(x * 0.05) * Math.cos(z * 0.045) * 0.5;
    else if (junD < 74) {
      const t = (junD - 50) / 24;
      const sm = t * t * (3 - 2 * t);
      jh = 2.6 * (1 - sm) + (-2.2) * sm; // Strand f√§llt ins Meer
    } else jh = -2.2 - Math.min(1.4, (junD - 74) * 0.05);
    // Tempelh√ºgel im Nordwesten (Aussichtspunkt)
    const jHill = Math.hypot(x - 210, z - 206);
    jh += Math.max(0, 12.5 - jHill * 0.4);
    // Stadtplateau Yumara gl√§tten
    const jTown = Math.hypot(x - 235, z - 222);
    if (jTown < 46) {
      // Stufe 26: Plateau deckt Markt/Tempel/H√§user ab (kein Hang-Glitch)
      const t = Math.max(0, (jTown - 31) / 15);
      jh = 2.6 * (1 - t) + jh * t;
    }
    // Dorf Blattheim gl√§tten
    const jVillage = Math.hypot(x - 264, z - 202);
    if (jVillage < 32) {
      const t = Math.max(0, (jVillage - 20) / 12);
      jh = 2.7 * (1 - t) + jh * t;
    }
    // Tempelruinen-Plateau gl√§tten
    const jTemple = Math.hypot(x - 200, z - 246);
    if (jTemple < 30) {
      const t = Math.max(0, (jTemple - 18) / 12);
      jh = 3.0 * (1 - t) + jh * t;
    }
    // Sonnenarena (S√ºdosten) gl√§tten
    const jArena = Math.hypot(x - 278, z - 262);
    if (jArena < 26) {
      const t = Math.max(0, (jArena - 15) / 11);
      jh = 2.9 * (1 - t) + jh * t;
    }
    // Nordkai / Anlegestelle sanft ans Wasser
    const jDock = Math.hypot(x - 235, z - 182);
    if (jDock < 22) {
      const t = Math.max(0, (jDock - 10) / 12);
      jh = 1.2 * (1 - t) + jh * t;
    }
    const blend = Math.max(0, Math.min(1, (junD - 92) / 22));
    const bsm = blend * blend * (3 - 2 * blend);
    h = jh * (1 - bsm) + h * bsm;
  }
  // ‚îÄ‚îÄ Stufe 54: Nordlande / K√∂nigssteppe (Welt physisch gr√∂√üer, Schritt 1) ‚îÄ‚îÄ
  // Neues, riesiges Land n√∂rdlich der bisherigen Welt: ca. 640 √ó 540 m
  // Steppe mit Spiegelsee, Feste K√∂nigsblick, K√∂nigsruinen, Turm der
  // Winde und Schneeberg-Kette am fernen Nordrand. Die Landmasse blendet
  // weich in die alte Welt ein (max mit Bestand: Frostmark-/Vulkan-Berge
  // bleiben stehen) und f√§llt an den R√§ndern ins Meer ab.
  {
    const ndx = Math.max(-310 - x, x - 330, 0);
    const ndz = Math.max(-770 - z, z + 230, 0);
    const nd = Math.hypot(ndx, ndz);
    if (nd < 70) {
      const f = smooth01(1 - nd / 70);
      // Weite, sanft gewellte Steppe, steigt langsam nach Norden an
      let nh =
        2.7 +
        Math.sin(x * 0.012 + 1.3) * 2.0 +
        Math.cos(z * 0.010 - 0.7) * 2.3 +
        Math.sin((x - z) * 0.005) * 1.6 +
        Math.min(3.2, Math.max(0, (-z - 320) * 0.006));
      // Schneeberg-Kette am fernen Nordrand + Randberge West/Ost
      for (const [px, pz, ph] of [[-260, -740, 40], [-120, -765, 46], [30, -775, 42], [180, -760, 44], [300, -735, 38], [-300, -640, 26], [320, -560, 24], [-305, -450, 20], [325, -380, 18]] as [number, number, number][]) {
        const d = Math.hypot(x - px, z - pz);
        nh += Math.max(0, ph - d * 0.34);
      }
      // Spiegelsee: echtes Becken, Wasserlinie h=0,9 bei r=41, Strandring
      const sd = Math.hypot(x + 140, z + 520);
      if (sd < 64) {
        const prof: [number, number][] = [[0, -1.6], [22, -1.3], [32, -0.4], [41, 0.9], [45, 1.5], [52, 2.3]];
        let ph = prof[prof.length - 1]![1];
        for (let i = 1; i < prof.length; i++) {
          if (sd <= prof[i]![0]) {
            const [r0, h0] = prof[i - 1]!; const [r1, h1] = prof[i]!;
            ph = h0 + (h1 - h0) * ((sd - r0) / (r1 - r0));
            break;
          }
        }
        const t = Math.max(0, Math.min(1, (sd - 50) / 12));
        const sm = t * t * (3 - 2 * t);
        nh = ph * (1 - sm) + nh * sm;
      }
      // K√∂nigsruinen-Plateau gl√§tten
      const ruinD = Math.hypot(x - 190, z + 610);
      if (ruinD < 44) {
        const t = Math.max(0, (ruinD - 26) / 18);
        nh = 4.4 * (1 - t) + nh * t;
      }
      // Turm der Winde auf eigenem H√ºgel
      const towerD = Math.hypot(x + 230, z + 640);
      nh += Math.max(0, 12 - towerD * 0.3);
      // Feste K√∂nigsblick: ebenes Plateau (offene Feste, nicht vollgestellt)
      const festeD = Math.hypot(x - 30, z + 430);
      if (festeD < 54) {
        const t = Math.max(0, (festeD - 34) / 20);
        const sm = t * t * (3 - 2 * t);
        nh = 3.4 * (1 - sm) + nh * sm;
      }
      const blended = nh * f + -3.2 * (1 - f);
      h = Math.max(h, blended);
    }
  }
  // ‚îÄ‚îÄ Stufe 55: Ostlande / Smaragdlande (Welt physisch gr√∂√üer, Schritt 2) ‚îÄ‚îÄ
  // Neues, riesiges Land √∂stlich der bisherigen Welt: ca. 640 √ó 740 m
  // Smaragdwald mit Stadt Smaragdwacht, Smaragdsee, Kristallruinen,
  // Turm der Morgenr√∂te und Bergkette am fernen Ostrand. Blendet weich
  // in Sandmeer/Aschenlande/Nebelmoor ein und f√§llt an den R√§ndern ins
  // Meer ab (max mit Bestand: Vulkan/D√ºnen bleiben stehen).
  {
    const edx = Math.max(300 - x, x - 940, 0);
    const edz = Math.max(-560 - z, z - 180, 0);
    const ed = Math.hypot(edx, edz);
    if (ed < 70) {
      const f = smooth01(1 - ed / 70);
      // Weites, sanft gewelltes Waldland, steigt nach Osten/Norden an
      let eh =
        3.0 +
        Math.sin(x * 0.010 - 0.6) * 2.1 +
        Math.cos(z * 0.011 + 1.1) * 2.2 +
        Math.sin((x + z) * 0.005) * 1.7 +
        Math.min(3.0, Math.max(0, (x - 560) * 0.005));
      // Bergkette am Ostrand + Nordberge (ferner Horizont wie New World)
      for (const [px, pz, ph] of [[880, -520, 44], [760, -545, 40], [620, -540, 36], [480, -535, 30], [920, -360, 34], [930, -140, 30], [915, 60, 26], [900, 160, 22], [360, -500, 24]] as [number, number, number][]) {
        const d = Math.hypot(x - px, z - pz);
        eh += Math.max(0, ph - d * 0.34);
      }
      // Smaragdsee: echtes Becken, Wasserlinie h=1,0 bei r=42, Strandring
      const sd = Math.hypot(x - 700, z - 30);
      if (sd < 66) {
        const prof: [number, number][] = [[0, -1.5], [23, -1.2], [33, -0.3], [42, 1.0], [46, 1.6], [54, 2.4]];
        let ph = prof[prof.length - 1]![1];
        for (let i = 1; i < prof.length; i++) {
          if (sd <= prof[i]![0]) {
            const [r0, h0] = prof[i - 1]!; const [r1, h1] = prof[i]!;
            ph = h0 + (h1 - h0) * ((sd - r0) / (r1 - r0));
            break;
          }
        }
        const t = Math.max(0, Math.min(1, (sd - 52) / 12));
        const sm = t * t * (3 - 2 * t);
        eh = ph * (1 - sm) + eh * sm;
      }
      // Kristallruinen-Plateau gl√§tten
      const ruinD = Math.hypot(x - 800, z + 320);
      if (ruinD < 46) {
        const t = Math.max(0, (ruinD - 27) / 19);
        eh = 4.6 * (1 - t) + eh * t;
      }
      // Turm der Morgenr√∂te auf eigenem H√ºgel
      const towerD = Math.hypot(x - 860, z - 90);
      eh += Math.max(0, 12 - towerD * 0.3);
      // Smaragdwacht: ebenes Plateau (offene Stadt, nicht vollgestellt)
      const townD = Math.hypot(x - 560, z + 120);
      if (townD < 56) {
        const t = Math.max(0, (townD - 35) / 21);
        const sm = t * t * (3 - 2 * t);
        eh = 3.6 * (1 - sm) + eh * sm;
      }
      const blended = eh * f + -3.2 * (1 - f);
      h = Math.max(h, blended);
    }
  }
  // ‚îÄ‚îÄ Stufe 16: √úberschwemmungen repariert ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  // 1) Silberfluss bekommt ein echtes Flussbett: Das Gel√§nde senkt sich zum
  //    Fluss hin ab, das Wasser liegt dadurch UNTER den Ufern statt wie ein
  //    blauer Teppich √ºber Wiesen, Stra√üen und H√§usern.
  const riverD = distToRiverOld(x, z);
  if (riverD < 5.5 && islD > 70 && junD > 80) {
    const t = 1 - riverD / 5.5;
    h -= t * t * 1.15;
  }
  // 2) Siedlungen bleiben trocken: Plateau-Mindesth√∂he in allen St√§dten und
  //    D√∂rfern, auch dort, wo die K√ºsten-Absenkung fr√ºher H√§user und Stra√üen
  //    (S√ºden von Grauwacht, Salzhafen) unter den Meeresspiegel zog.
  //    [x, z, Radius, H√∂he, maxZ, minZ] (K√ºste/Kai bleibt Wasser)
  const dryTowns: [number, number, number, number, number, number][] = [
    [0, 72, 64, 1.25, 124, -999],      // Stufe 22: Grauwacht gr√∂√üer inkl. S√ºdh√§user + Palisade
    [76, 77, 56, 1.35, 140, -999],     // Stufe 22: Handwerksviertel gr√∂√üer, H√§user weit getrennt
    [-165, 86, 42, 1.55, 104, -999],   // Salzhafen (Kai ab z=106 bleibt Wasser)
    [-98, 48, 24, 1.85, 999, -999],    // Gr√ºnau
    [132, 18, 24, 2.65, 999, -999],    // Sturmblick
    [-258, 52, 28, 2.45, 999, -999],   // Rebenhain
    [208, -188, 30, 3.25, 999, -999],  // Aschenwacht
    [-150, -185, 24, 5.55, 999, -999], // Frostmark-Lager
    [228, -52, 16, 1.65, 999, -999],   // Oasen-Camp (Oase selbst bleibt Wasser)
    [-285, 222, 30, 2.35, 999, 204],   // Sturmhafen (Nordkai bleibt Wasser)
    [235, 222, 30, 2.65, 999, 204],    // Yumara (Nordkai bleibt Wasser)
    [264, 202, 20, 2.75, 999, -999],   // Blattheim
    [88, -38, 26, 3.25, 999, -999],    // Festung Sturmwacht v4.8.1
    [-84, -84, 24, 2.45, 999, -999],   // Ruinen von Karath
    [30, -430, 34, 3.45, 999, -999],   // Stufe 54: Feste K√∂nigsblick (Nordlande)
    [560, -120, 34, 3.65, 999, -999],  // Stufe 55: Smaragdwacht (Ostlande)
  ];
  for (const [tx, tz, tr, th, maxZ, minZ] of dryTowns) {
    // Stufe 19: Plateau l√§uft am Ufer sanft aus (Strandb√∂schung √ºber ~16 m)
    // statt harter Kante mit Loch/Klippe zwischen Land und Wasser.
    let target = th;
    if (z > maxZ) {
      if (z > maxZ + 32) continue;
      target = th - (z - maxZ) * 0.14;
    } else if (z < minZ) {
      if (z < minZ - 32) continue;
      target = th - (minZ - z) * 0.14;
    }
    if (Math.hypot(x - 214, z + 40) < 10.5) continue;
    const d = Math.hypot(x - tx, z - tz);
    // v1.9.6: Reichweite weich √ºber die K√ºstengrenze blenden ‚Äì der
    // Sprung tr+14 -> tr+28 an maxZ riss eine Stufe/Klippe ins Ufer
    // s√ºdlich von Grauwacht (z=124, Ronnys Screenshot).
    const coastT = Math.max(
      maxZ > -900 ? smooth01((z - maxZ) / 18) : 0,
      minZ < 900 ? smooth01((minZ - z) / 18) : 0,
    );
    const reach = tr + 14 + 14 * coastT; // Uferb√∂schung breiter
    if (d < reach && h < target) {
      const t = d <= tr ? 1 : 1 - (d - tr) / (reach - tr);
      const w = t * t * (3 - 2 * t);
      h = h + (target - h) * w;
    }
  }
  // 3) Stra√üen und Wege trocken halten (Mindesth√∂he entlang der Routen,
  //    Flussquerung an der Br√ºcke bleibt ausgenommen).
  const roadSegs: [number, number, number, number, number][] = [
    [0, -118, 0, 72, 0.95],          // Nordstra√üe Grauwacht
    [36, 72, 74, 72, 1.2],           // Stufe 17: Stra√üe ins Handwerksviertel
    [74, 38, 74, 106, 1.2],          // Stufe 17: Viertel-Hauptstra√üe Nord-S√ºd
    [56, 72, 92, 72, 1.2],           // Stufe 17: Viertel-Hauptstra√üe Ost-West
    [-16, 72, -98, 80, 1.15],        // K√ºstenstra√üe West
    [-98, 80, -162, 88, 1.15],       // K√ºstenstra√üe Salzhafen
    [-165, 92, -258, 52, 1.2],       // Stra√üe nach Rebenhain
    [228, -48, 208, -188, 1.1],      // Stra√üe in die Aschenlande
    [-98, 48, -84, -20, 1.0],        // Weg Gr√ºnau ‚Üí Stillsee
    [16, -156, 30, -430, 1.4],       // Stufe 54: K√∂nigsstra√üe Nordtor ‚Üí Feste
    [30, -430, -128, -496, 1.4],     // Stufe 54: Feste ‚Üí Spiegelsee
    [30, -430, 186, -600, 1.4],      // Stufe 54: Feste ‚Üí K√∂nigsruinen
    [232, -58, 560, -120, 1.4],      // Stufe 55: Sandmeer ‚Üí Osttor ‚Üí Smaragdwacht
    [560, -120, 688, 18, 1.4],       // Stufe 55: Smaragdwacht ‚Üí Smaragdsee
    [560, -120, 788, -308, 1.4],     // Stufe 55: Smaragdwacht ‚Üí Kristallruinen
  ];
  if (riverD > 8.5) {
    for (const [x1, z1, x2, z2, rh] of roadSegs) {
      const dx = x2 - x1; const dz = z2 - z1;
      const tt = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz)));
      const d = Math.hypot(x - (x1 + dx * tt), z - (z1 + dz * tt));
      if (d < 9 && h < rh) {
        const t = d <= 4.5 ? 1 : 1 - (d - 4.5) / 4.5;
        const w = t * t * (3 - 2 * t);
        h = h + (rh - h) * w;
      }
    }
  }
  // 3a) Stufe 22: Stadtplateaus wirklich gl√§tten (nicht nur Mindesth√∂he).
  // Vorher lag der Handwerksviertel-Platz auf einem ~6 m hohen H√ºgel und
  // die S√ºdstra√üe auf 1,35 m ‚Äì Wege brachen an Grasb√∂schungen ab und
  // endeten abrupt. Jetzt ist das Gel√§nde in beiden Stadtteilen eben und
  // l√§uft am Rand √ºber ~24 m sanft aus; Stra√üen, Pl√§tze und Haust√ºren
  // schlie√üen dadurch ohne Klippe, Rampe oder Schweben aneinander an.
  // Flussbett (unten eingeschnitten) und Hafen/K√ºste bleiben ausgenommen.
  {
    const plateaus: [number, number, number, number, number][] = [
      // [x, z, ebener Radius, H√∂he, Auslauf-Radius]
      [0, 72, 46, 1.25, 24],   // Grauwacht Altstadt
      [76, 77, 44, 1.7, 24],   // Handwerksviertel (vorher H√ºgel bis 6,8 m); Torstra√üe = sanfte Rampe
    ];
    for (const [px, pz, flatR, ph, blendR] of plateaus) {
      const d = Math.hypot(x - px, z - pz);
      if (d >= flatR + blendR) continue;
      let w = d <= flatR ? 1 : 1 - smooth01((d - flatR) / blendR);
      // Zum Fluss hin nicht aufsch√ºtten (Ufer bleibt Ufer)
      w *= smooth01((riverD - 5.5) / 7);
      // Zum Hafen/Meer im S√ºden sanft auslaufen lassen
      if (z > 124) w *= 1 - smooth01((z - 124) / 26); // v1.9.2 weich statt linearer Kante
      if (w > 0) h = h * (1 - w) + ph * w;
    }
  }
  // v1.9: Silberfluss m√ºndet in kleinen Teich (Becken bei -48,44 auf
  // dem Flusslauf), weiche √úberg√§nge per Smoothstep-Profil.
  const teichD = Math.hypot(x + 48, z - 44);
  if (teichD < 30) {
    // v1.9.2: breiteres, flacheres Uferprofil ‚Äì keine Klippe/abgehackte Kante
    const prof: [number, number][] = [[0, -1.9], [6, -1.7], [9.5, -1.05], [11.5, -0.55], [14, -0.15], [17, 0.25], [21, 0.5]];
    let ph = prof[prof.length - 1]![1];
    for (let i = 1; i < prof.length; i++) if (teichD <= prof[i]![0]) {
      const [r0, h0] = prof[i - 1]!; const [r1, h1] = prof[i]!;
      ph = h0 + (h1 - h0) * smooth01((teichD - r0) / (r1 - r0)); break;
    }
    const sm = smooth01((teichD - 13) / 15); // v1.9.3
    h = ph * (1 - sm) + h * sm;
  }
  // 4) Inland-Mindesth√∂he: Kein Gel√§ndepunkt im Landesinneren liegt mehr
  //    unter dem Meeresspiegel ‚Äì die Ozeanfl√§che kann nirgends mehr durch
  //    Senken in St√§dten, auf Stra√üen oder Wiesen durchschlagen. Ausnahmen
  //    sind die echten Gew√§sser (See, Oase, Flussbett, Moor-Teich, K√ºste,
  //    Inselstr√§nde, Kartenrand).
  const lakeD = Math.hypot(x + 34, z + 42);
  const oasisD = Math.hypot(x - 214, z + 40);
  const pondD = Math.hypot(x - 182, z - 84);
  const edgeD = Math.max(Math.abs(x), Math.abs(z + 40));
  const spiegelD = Math.hypot(x + 140, z + 520); // Stufe 54: Spiegelsee
  const smaragdD = Math.hypot(x - 700, z - 30); // Stufe 55: Smaragdsee
  const inNorthLand = z < -220 && x > -330 && x < 350; // Stufe 54: Nordlande sind trockenes Land
  const inEastLand = x > 290 && x < 960 && z > -580 && z < 200; // Stufe 55: Ostlande sind trockenes Land
  const inWaterBody =
    lakeD < 32 || oasisD < 10.5 || pondD < 9 || teichD < 15 || riverD < 11 ||
    spiegelD < 45 || smaragdD < 46 ||
    (z >= 94 && !inEastLand) || (edgeD > 322 && !inNorthLand && !inEastLand) ||
    islD <= 70 || junD <= 82;
  // Stufe 17: Trockene Mindesth√∂he mit sanfter Wellenform statt flacher
  // Scheibe ‚Äì St√§dte, D√∂rfer, Stra√üen und Wiesen liegen √ºberall deutlich
  // √ºber dem Meeresspiegel (-0,55), Wasser bleibt in seinen Senken.
  if (!inWaterBody) {
    const dryFloor = 0.52 + Math.sin(x * 0.11 + 1.7) * Math.cos(z * 0.09) * 0.13;
    // v1.9.2: Mindesth√∂he am Wasserrand weich einblenden statt Stufe/Klippe
    const waterDist = Math.min(lakeD - 32, oasisD - 10.5, pondD - 9, teichD - 15, riverD - 11, spiegelD - 45, smaragdD - 46, inEastLand ? 999 : 94 - z);
    const wDry = smooth01(waterDist / 10);
    if (h < dryFloor) h = h + (dryFloor - h) * wDry;
  }
  // Stufe 19: Berufshaus-Grundst√ºcke sind ebene Baupl√§tze (kein Schweben/
  // Einsinken am Hang), Positionen frei von anderen H√§usern gew√§hlt.
  const plotPads: [number, number, number][] = [
     [76, 118, 1.7], [-14, 20, 1.35], [114, 72, 1.9], [-120, 30, 1.25], // Stufe 22: an Stadtplateaus angepasst
    [-98, 74, 1.7], [-152, 82, 1.55], [-202, 84, 2.4], [-238, 82, 1.25],
    [-276, 34, 2.45], [212, 228, 3.0], [264, 180, 2.6], [-270, 254, 2.45],
  ];
  for (const [px, pz, ph] of plotPads) {
    const d = Math.hypot(x - px, z - pz);
    if (d < 17) {
      const w = 1 - smooth01((d - 10.5) / 6.5);
      h = h * (1 - w) + ph * w;
    }
  }
  // v1.9.6: Silberfluss-Kanal als LETZTER Schritt, nur absenkend
  // (min-Profil). Vorher dammten Teich-Profil (z~30/62: Sohle auf
  // 0 m), Stadtplateau und Mindesth√∂he den Fluss zu, die M√ºndung
  // stieg auf +1,25 statt ins Meer zu laufen (Ronnys Screenshots:
  // abgehacktes Ufer/Klippe). Jetzt: Sohle durchgehend unter der
  // Wasserlinie (-0,55), B√∂schung breit/weich bis 17 m, Uferh√∂he
  // zur K√ºste hin auf Wasserlinie abgesenkt = b√ºndige M√ºndung.
  // See/Teich bleiben tiefer (min gewinnt), nichts wird angehoben.
  if (riverD < 17 && islD > 70 && junD > 80) {
    const bed = riverBedHeight(z);
    const coastLower = smooth01((z - 92) / 26) * 1.15;
    const bankTarget = Math.min(Math.max(h, bed + 1.15), bed + 1.9 - coastLower);
    let prof: number;
    if (riverD < 3.4) {
      prof = bed + Math.pow(riverD / 3.4, 2) * 0.18;
    } else if (riverD < 9.5) {
      const sm = smooth01((riverD - 3.4) / 6.1);
      prof = (bed + 0.18) * (1 - sm) + bankTarget * sm;
    } else {
      const sm = smooth01((riverD - 9.5) / 7.5);
      prof = bankTarget * (1 - sm) + h * sm;
    }
    if (prof < h) h = prof;
  }
  return h;
}

const matCache = new Map<string, THREE.MeshStandardMaterial>(); // v5.3.2 geteilte Materialien
function mat(color: number, rough = 0.85, metal = 0): THREE.MeshStandardMaterial {
  const key = `${color}|${rough}|${metal}`;
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); m.userData.sharedMat = true; matCache.set(key, m); }
  return m;
}


// Geometrie mit Vertex-Farbe versehen und transformieren (f√ºr gemergte Meshes)
function colored(
  geo: THREE.BufferGeometry,
  color: number,
  x = 0, y = 0, z = 0,
  rx = 0, ry = 0, rz = 0,
  sx = 1, sy = 1, sz = 1,
): THREE.BufferGeometry {
  geo = geo.clone(); // Stufe 25: geteilte Geometrien nie mutieren
  const c = new THREE.Color(color);
  const count = (geo.attributes.position as THREE.BufferAttribute).count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const m = new THREE.Matrix4()
    .makeRotationFromEuler(new THREE.Euler(rx, ry, rz))
    .setPosition(x, y, z);
  m.multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
  geo.applyMatrix4(m);
  return geo;
}

function mergedMesh(parts: THREE.BufferGeometry[], rough = 0.85, metal = 0): THREE.Mesh {
  // Polyeder (Oktaeder) sind nicht indiziert, andere Geometrien schon ‚Äì
  // f√ºrs Mergen alles in nicht-indizierte Form bringen.
  const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const geo = mergeGeometries(flat, false);
  const mmKey = `vc|${rough}|${metal}`;
  let mm = matCache.get(mmKey);
  if (!mm) { mm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal }); mm.userData.sharedMat = true; matCache.set(mmKey, mm); }
  const mesh = new THREE.Mesh(geo ?? parts[0]!, mm);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ‚îÄ‚îÄ Stufe 26: D√§cher passgenau + durchsichtige Fenster mit Innenraum ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
// Gemeinsame, geteilte Materialien: Glas (transparent, leichter Glanz),
// Innenraum-Deko (unbeleuchtet/Vertexfarben = immer sichtbar, keine
// PointLights pro Haus) und Deko (Vertexfarben, beleuchtet). Tageszeit
// steuert updateHouseWindowFx() aus updateSky() ‚Äì nur 2 Materialien,
// kein Shader-Wechsel, kein FPS-Problem.
let houseWindowFxCache: {
  glass: THREE.MeshPhysicalMaterial;
  interior: THREE.MeshBasicMaterial;
  deco: THREE.MeshStandardMaterial;
} | null = null;
function houseWindowFx() {
  if (!houseWindowFxCache) {
    houseWindowFxCache = {
      glass: new THREE.MeshPhysicalMaterial({
        color: 0xbcd6e2, transparent: true, opacity: 0.32,
        roughness: 0.06, metalness: 0, specularIntensity: 1.2,
        emissive: 0xff9d3c, emissiveIntensity: 0.03, depthWrite: false,
      }),
      interior: new THREE.MeshBasicMaterial({ vertexColors: true }),
      deco: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
    };
  }
  return houseWindowFxCache;
}
/** Nacht: Glas + Innenraum warm leuchtend; Tag: Glas klar, Innenraum neutral. */
function updateHouseWindowFx(clock: number) {
  if (!houseWindowFxCache) return;
  // Dunkelheit 0 (Tag) ‚Ä¶ 1 (Nacht), weiche D√§mmerungs-Rampen.
  const ramp = (a: number, b: number, v: number) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const dark = clock >= 12 ? ramp(18.1, 20.1, clock) : 1 - ramp(4.9, 6.4, clock);
  const fx = houseWindowFxCache;
  fx.glass.opacity = 0.3 + dark * 0.16;
  fx.glass.emissiveIntensity = 0.03 + dark * 0.85;
  fx.glass.color.setHex(0xbcd6e2).lerp(new THREE.Color(0xffc98a), dark * 0.85);
  // Innenraum: tags leicht ged√§mpft-k√ºhl, nachts warm und heller (Kerzenlicht).
  fx.interior.color.setRGB(
    0.72 + dark * 0.5, 0.74 + dark * 0.16, 0.78 - dark * 0.3,
  );
}

/**
 * Echtes Walmdach als eine Geometrie: Traufe exakt Grundfl√§che + √úberstand
 * (o je Seite), First entlang der l√§ngeren Seite, Firstenden so einger√ºckt,
 * dass alle Fl√§chen gleiche Neigung haben (Firsth√∂he ‚àù kleinere Seite).
 * Ersetzt die alte 4-seitige ConeGeometry-Pyramide, deren Grundfl√§che
 * rechnerisch ~13 % zu breit war und bei langen H√§usern eine Spitze statt
 * eines Firsts hatte. Basis (Traufe) bei y=0, First bei y=h.
 */
function hipRoofGeometry(w: number, d: number, h: number, o: number): THREE.BufferGeometry {
  const long = Math.max(w, d);
  const short = Math.min(w, d);
  const ex = long / 2 + o; // halbe Traufl√§nge (lange Achse a)
  const ez = short / 2 + o; // halbe Traufbreite (kurze Achse b)
  const rh = (long - short) / 2; // halbe Firstl√§nge
  const slopeV = Math.hypot(h, ez) / 2.4;
  const swap = d > w; // lange Achse ist z statt x
  const P = (a: number, y: number, b: number): [number, number, number] =>
    swap ? [b, y, a] : [a, y, b];
  const pos: number[] = [];
  const uv: number[] = [];
  const tri = (
    p1: [number, number, number], p2: [number, number, number], p3: [number, number, number],
    u1: [number, number], u2: [number, number], u3: [number, number],
  ) => {
    // Achsen-Tausch (x‚Üîz) dreht die Wicklung um ‚Üí Reihenfolge spiegeln.
    const pts = swap ? [p1, p3, p2] : [p1, p2, p3];
    const uvs = swap ? [u1, u3, u2] : [u1, u2, u3];
    for (const p of pts) pos.push(p[0], p[1], p[2]);
    for (const u of uvs) uv.push(u[0], u[1]);
  };
  const quad = (
    p1: [number, number, number], p2: [number, number, number],
    p3: [number, number, number], p4: [number, number, number],
    u1: [number, number], u2: [number, number], u3: [number, number], u4: [number, number],
  ) => { tri(p1, p2, p3, u1, u2, u3); tri(p1, p3, p4, u1, u3, u4); };
  // Lange Seiten (Trapez): b = ¬±ez ‚Üí First
  quad(P(-ex, 0, ez), P(ex, 0, ez), P(rh, h, 0), P(-rh, h, 0),
    [-ex / 2.4, 0], [ex / 2.4, 0], [rh / 2.4, slopeV], [-rh / 2.4, slopeV]);
  quad(P(ex, 0, -ez), P(-ex, 0, -ez), P(-rh, h, 0), P(rh, h, 0),
    [ex / 2.4, 0], [-ex / 2.4, 0], [-rh / 2.4, slopeV], [rh / 2.4, slopeV]);
  // Kurze Seiten (Walm-Dreiecke)
  tri(P(ex, 0, ez), P(ex, 0, -ez), P(rh, h, 0),
    [-ez / 2.4, 0], [ez / 2.4, 0], [0, slopeV]);
  tri(P(-ex, 0, -ez), P(-ex, 0, ez), P(-rh, h, 0),
    [-ez / 2.4, 0], [ez / 2.4, 0], [0, slopeV]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

/** Trauf-Brett (Fascia) + Untersicht (Soffit) als Deko-Teile unter der Traufe. */
function eaveTrimParts(w: number, d: number, o: number, y: number, color: number): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    // Fascia senkrecht an der Traufkante
    parts.push(colored(boxGeometry(w + o * 2 + 0.06, 0.2, 0.07), color, 0, y - 0.08, s * (d / 2 + o)));
    parts.push(colored(boxGeometry(0.07, 0.2, d + o * 2 + 0.06), color, s * (w / 2 + o), y - 0.08, 0));
    // Soffit waagerecht von der Wand zur Traufkante (kein Blick ins Dach)
    parts.push(colored(boxGeometry(w + o * 2, 0.05, o + 0.14), color, 0, y - 0.03, s * (d / 2 + o / 2 - 0.03)));
    parts.push(colored(boxGeometry(o + 0.14, 0.05, d + o * 2), color, s * (w / 2 + o / 2 - 0.03), y - 0.03, 0));
  }
  return parts;
}

interface WallHole { u: number; y: number; w: number; h: number }
/**
 * Wand als ein gemergtes Mesh mit echten √ñffnungen (Fenster/T√ºr): Die Wand
 * wird in waagerechte Streifen an den √ñffnungskanten zerlegt und jeder
 * Streifen um die √ñffnungen herum gef√ºllt. Lokale Achsen: x = entlang der
 * Wand (zentriert), y = 0‚Ä¶h ab Basis, z = Wandst√§rke (zentriert).
 * UVs laufen in Welt-Metern durch (Textur rei√üt an Teilst√ºcken nicht).
 */
function wallPanelGeometry(len: number, h: number, thick: number, holes: WallHole[]): THREE.BufferGeometry {
  const ys = new Set<number>([0, h]);
  for (const hole of holes) {
    ys.add(Math.max(0, hole.y - hole.h / 2));
    ys.add(Math.min(h, hole.y + hole.h / 2));
  }
  const sorted = [...ys].sort((a, b) => a - b);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i + 1 < sorted.length; i++) {
    const y0 = sorted[i]!;
    const y1 = sorted[i + 1]!;
    if (y1 - y0 < 0.01) continue;
    const midY = (y0 + y1) / 2;
    const cuts = holes
      .filter((hole) => midY > hole.y - hole.h / 2 && midY < hole.y + hole.h / 2)
      .map((hole) => [hole.u - hole.w / 2, hole.u + hole.w / 2] as [number, number])
      .sort((a, b) => a[0] - b[0]);
    let cursor = -len / 2;
    const spans: [number, number][] = [];
    for (const [c0, c1] of cuts) {
      if (c0 > cursor) spans.push([cursor, Math.min(c0, len / 2)]);
      cursor = Math.max(cursor, c1);
    }
    if (cursor < len / 2) spans.push([cursor, len / 2]);
    for (const [s0, s1] of spans) {
      if (s1 - s0 < 0.01) continue;
      const pw = s1 - s0;
      const ph = y1 - y0;
      const cx = (s0 + s1) / 2;
      const geo = new THREE.BoxGeometry(pw, ph, thick);
      // UV in Metern (geteilt durch Mustergr√∂√üe), damit Fachwerk/Putz √ºber
      // alle Teilst√ºcke hinweg gleich gro√ü und ohne Versatz weiterl√§uft.
      const p = geo.attributes.position as THREE.BufferAttribute;
      const n = geo.attributes.normal as THREE.BufferAttribute;
      const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
      for (let v = 0; v < p.count; v++) {
        const vx = p.getX(v) + cx;
        const vy = p.getY(v) + midY;
        const vz = p.getZ(v);
        if (Math.abs(n.getZ(v)) > 0.5) uvAttr.setXY(v, vx / 6, vy / 6);
        else if (Math.abs(n.getX(v)) > 0.5) uvAttr.setXY(v, vz / 6, vy / 6);
        else uvAttr.setXY(v, vx / 6, vz / 6);
      }
      geo.translate(cx, midY, 0);
      parts.push(geo.index ? geo.toNonIndexed() : geo);
    }
  }
  return mergeGeometries(parts, false) ?? new THREE.BoxGeometry(len, h, thick);
}

/**
 * Ein Fenster als Teile f√ºr die gemergten Deko-/Glas-Meshes eines Hauses:
 * Rahmen (4 Leisten), Sprossen (Kreuz), Fensterbank, optional L√§den +
 * Blumenkasten, Glas exakt in der Wand√∂ffnung (cx/cy/cz = √ñffnungsmitte
 * auf der Wandebene, ry = Wandrichtung, Au√üenseite = +z lokal).
 */
function windowUnitParts(
  deco: THREE.BufferGeometry[], glass: THREE.BufferGeometry[],
  cx: number, cy: number, cz: number, ry: number,
  winW: number, winH: number, frameColor: number,
  shutterColor: number | null, flowerBox: boolean,
  flowerPick: () => number,
) {
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const off = (lx: number, lz: number): [number, number] =>
    [cx + lx * cos + lz * sin, cz - lx * sin + lz * cos];
  const part = (geo: THREE.BufferGeometry, color: number, lx: number, ly: number, lz: number) => {
    const [px, pz] = off(lx, lz);
    deco.push(colored(geo, color, px, ly, pz, 0, ry, 0));
  };
  // Glas in der √ñffnung (leicht nach innen versetzt, kein Z-Fighting)
  {
    const [px, pz] = off(0, -0.02);
    glass.push(colored(boxGeometry(winW, winH, 0.04), 0xffffff, px, cy, pz, 0, ry, 0));
  }
  const fw = 0.11; // Rahmenleisten-Breite
  part(boxGeometry(winW + fw * 2, fw, 0.2), frameColor, 0, cy + winH / 2 + fw / 2, 0.02);
  part(boxGeometry(winW + fw * 2, fw, 0.2), frameColor, 0, cy - winH / 2 - fw / 2, 0.02);
  part(boxGeometry(fw, winH, 0.2), frameColor, -winW / 2 - fw / 2, cy, 0.02);
  part(boxGeometry(fw, winH, 0.2), frameColor, winW / 2 + fw / 2, cy, 0.02);
  // Sprossen-Kreuz vor dem Glas
  part(boxGeometry(0.055, winH, 0.06), frameColor, 0, cy, 0.03);
  part(boxGeometry(winW, 0.055, 0.06), frameColor, 0, cy, 0.03);
  // Fensterbank
  part(boxGeometry(winW + 0.34, 0.09, 0.3), frameColor, 0, cy - winH / 2 - fw - 0.03, 0.08);
  if (shutterColor !== null) {
    for (const side of [-1, 1])
      part(boxGeometry(0.42, winH + 0.14, 0.06), shutterColor, side * (winW / 2 + 0.34), cy, 0.06);
  }
  if (flowerBox) {
    part(boxGeometry(winW + 0.16, 0.24, 0.3), 0x6b4a2a, 0, cy - winH / 2 - 0.3, 0.2);
    for (let i = 0; i < 3; i++)
      part(new THREE.SphereGeometry(0.11, 7, 6), flowerPick(),
        -winW / 3 + i * (winW / 3), cy - winH / 2 - 0.12, 0.22);
  }
}

/**
 * Sparsame Inneneinrichtung f√ºr geschlossene H√§user (durch die Fenster
 * sichtbar): Boden, Teppich, Tisch+St√ºhle+Kerze, Regal mit B√ºchern, Bett,
 * Kisten/Fass, Kamin mit Glut, H√§ngelampe; optional Zwischendecke mit
 * Obergeschoss (Bett/Kiste/Kerze) und Decke unter dem Dach. Alles als
 * Teile f√ºr EIN gemergtes Mesh mit dem geteilten Innen-Material
 * (unbeleuchtet, Vertexfarben, nachts warm ‚Äì keine PointLights).
 * Koordinaten: Hausmitte 0/0, Boden bei floorY, Decke bei ceilY.
 */
function houseInteriorParts(
  w: number, d: number, floorY: number, ceilY: number,
  splitY: number, rng: () => number,
): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  const box = (bw: number, bh: number, bd: number, color: number, x: number, y: number, z: number, ry = 0) =>
    parts.push(colored(boxGeometry(bw, bh, bd), color, x, y, z, 0, ry, 0));
  const mirror = rng() < 0.5 ? -1 : 1;
  const wood = 0x7a5636;
  const woodDark = 0x5d4023;
  // Boden + Teppich + Decke (schlie√üt den Blick ins Dach / durchs Haus)
  box(w - 0.16, 0.1, d - 0.16, 0x8a6a44, 0, floorY + 0.05, 0);
  box(w * 0.46, 0.04, d * 0.42, rng() < 0.5 ? 0x7a2e2e : 0x2e4a6b, mirror * w * 0.08, floorY + 0.12, d * 0.06);
  box(w - 0.16, 0.14, d - 0.16, 0x9a8468, 0, ceilY - 0.07, 0);
  const furnish = (baseY: number, topY: number, upper: boolean) => {
    // Tisch mit Kerze (Silhouette nahe der Frontfenster)
    const tx = mirror * w * 0.2;
    const tz = d * 0.16;
    box(1.7, 0.09, 1.0, wood, tx, baseY + 0.76, tz);
    for (const [ox, oz] of [[-0.72, -0.38], [0.72, -0.38], [-0.72, 0.38], [0.72, 0.38]] as const)
      box(0.09, 0.72, 0.09, woodDark, tx + ox, baseY + 0.36, tz + oz);
    box(0.07, 0.22, 0.07, 0xf2e8d0, tx + 0.3, baseY + 0.92, tz);
    parts.push(colored(new THREE.SphereGeometry(0.07, 7, 6), 0xffd27a, tx + 0.3, baseY + 1.1, tz));
    box(0.5, 0.08, 0.36, 0xb84a32, tx - 0.35, baseY + 0.85, tz + 0.1); // Buch/Schale
    // Zwei St√ºhle
    for (const s of [-1, 1]) {
      box(0.46, 0.07, 0.44, wood, tx + s * 0.45, baseY + 0.46, tz + s * 0.78);
      box(0.46, 0.62, 0.07, woodDark, tx + s * 0.45, baseY + 0.8, tz + s * 0.98);
    }
    // Regal an der R√ºckwand mit farbigen B√ºchern/Flaschen
    const sx = -mirror * w * 0.26;
    box(1.9, 1.95, 0.34, woodDark, sx, baseY + 0.98, -d / 2 + 0.38);
    const bookCols = [0xb84a32, 0x2a6b5e, 0xc9a24b, 0x5a4a8a, 0x7a3b2a, 0x4a6b8a];
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 6; i++)
        box(0.16, 0.42, 0.1, bookCols[(i + r * 2) % bookCols.length]!,
          sx - 0.72 + i * 0.29, baseY + 0.52 + r * 0.6, -d / 2 + 0.58);
    // Bett an der Seitenwand
    const bx = mirror * (w / 2 - 0.85);
    box(1.25, 0.42, 2.3, woodDark, bx, baseY + 0.24, -d * 0.18);
    box(1.12, 0.22, 2.16, upper ? 0x4a5a8a : 0x6b7a4a, bx, baseY + 0.55, -d * 0.18);
    box(0.72, 0.16, 0.44, 0xf0e6d2, bx, baseY + 0.68, -d * 0.18 - 0.78);
    // Kisten + Fass in der Ecke
    box(0.72, 0.72, 0.72, 0xa9743f, -mirror * (w / 2 - 0.62), baseY + 0.36, d / 2 - 0.68);
    box(0.56, 0.56, 0.56, 0x8a6238, -mirror * (w / 2 - 0.66), baseY + 1.0, d / 2 - 0.72, 0.4);
    parts.push(colored(new THREE.CylinderGeometry(0.34, 0.3, 0.82, 10), wood,
      -mirror * (w / 2 - 1.5), baseY + 0.41, d / 2 - 0.6));
    if (!upper) {
      // Kamin an der R√ºckwand mit Glut (emissive-Look ohne Licht)
      const fx = mirror * w * 0.3;
      box(1.5, 1.7, 0.55, 0x7d7668, fx, baseY + 0.85, -d / 2 + 0.48);
      box(0.85, 0.8, 0.2, 0x2a1c12, fx, baseY + 0.48, -d / 2 + 0.72);
      parts.push(colored(new THREE.SphereGeometry(0.3, 8, 7), 0xff8f3c, fx, baseY + 0.42, -d / 2 + 0.78));
    }
    // H√§ngelampe unter der Decke (heller Punkt, kein echtes Licht)
    box(0.05, Math.max(0.3, topY - baseY - 2.05), 0.05, 0x3a2e1e, 0, (topY + baseY + 2.05) / 2, 0);
    parts.push(colored(new THREE.SphereGeometry(0.17, 8, 7), 0xffe2a8, 0, baseY + 2.0, 0));
  };
  if (splitY > 0) {
    // Zwischendecke (Obergeschoss-Boden) + einfache Treppenstufen an der Wand
    box(w - 0.16, 0.14, d - 0.16, 0x8a6a44, 0, splitY - 0.07, 0);
    for (let i = 0; i < 5; i++)
      box(0.85, 0.16, 0.34, wood, -mirror * (w / 2 - 0.65),
        floorY + ((splitY - floorY) * (i + 1)) / 6, d * 0.28 - i * 0.36);
    furnish(floorY + 0.1, splitY, false);
    furnish(splitY, ceilY, true);
  } else {
    furnish(floorY + 0.1, ceilY, false);
  }
  return parts;
}

/** Gemergtes Mesh aus Deko-/Innen-/Glas-Teilen mit geteiltem Material. */
function mergedPartsMesh(
  parts: THREE.BufferGeometry[],
  material: THREE.Material,
  shadow = true,
): THREE.Mesh | null {
  if (!parts.length) return null;
  const geo = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)), false);
  if (!geo) return null;
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  return mesh;
}

function hashKindColor(kind: string): number {
  const colors = [0x2a6b5e, 0x7a3b2a, 0x4a5a6a, 0x5a4a8a, 0xb84a32];
  let h = 0;
  for (let i = 0; i < kind.length; i++) h = (h * 31 + kind.charCodeAt(i)) >>> 0;
  return colors[h % colors.length]!;
}

/** Stufe 25: Deterministischer Zufall aus Weltposition (gleiches Haus = gleiches Aussehen). */
function seededRng(x: number, z: number, salt = 0): () => number {
  let h = (Math.imul(Math.round(x * 8) + 374761393, 668265263)
    ^ Math.imul(Math.round(z * 8) + 2246822519, 3266489917)
    ^ Math.imul(salt + 1, 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  let a = (h ^ (h >>> 16)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stufe 25: Fels-Geometrie statt glatter Dodecaeder ‚Äì Icosaeder (Detail 1)
 * wird richtungsabh√§ngig verformt (gleiche Richtung = gleiche Verformung,
 * keine Risse an duplizierten Vertices), unten abgeflacht, mit Vertexfarben
 * (hellere Kuppe, moosiger Fu√ü). Wenige gecachte Varianten f√ºr alle Felsen.
 */
const rockGeoCache = new Map<string, THREE.BufferGeometry>();
function rockGeometry(seed = 0, detail = 1): THREE.BufferGeometry {
  const key = `${seed % 8}:${detail}`;
  const hit = rockGeoCache.get(key);
  if (hit) return hit;
  const sd = (seed % 8) * 1.618;
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    const n =
      Math.sin(v.x * 3.1 + sd) * Math.cos(v.y * 2.7 - sd * 0.7) * 0.16 +
      Math.sin(v.z * 4.3 - sd * 1.3) * Math.cos(v.x * 2.2 + sd) * 0.12 +
      Math.sin((v.x + v.y * 1.7 + v.z * 0.6) * 7.1 + sd * 2.1) * 0.055;
    const r = 1 + n;
    let y = v.y * r * 0.86;
    if (y < -0.52) y = -0.52 + (y + 0.52) * 0.35; // Standfl√§che
    pos.setXYZ(i, v.x * r, y, v.z * r);
    const shade = 0.78 + Math.max(0, v.y) * 0.3 + n * 0.55;
    const moss = Math.max(0, -v.y) * 0.35;
    colors[i * 3] = shade * (1 - moss * 0.45);
    colors[i * 3 + 1] = shade * (1 - moss * 0.12);
    colors[i * 3 + 2] = shade * (1 - moss * 0.55);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const uv = geo.attributes.uv as THREE.BufferAttribute | undefined;
  if (uv) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * 2.2);
  geo.computeVertexNormals();
  rockGeoCache.set(key, geo);
  return geo;
}

/** Fels-Mesh aus gecachter Geometrie; size = ungef√§hren Radius. */
let rockSeedCounter = 0;
function rockMesh(size: number, material: THREE.Material, seed = -1): THREE.Mesh {
  const sd = seed >= 0 ? seed : rockSeedCounter++;
  const m = new THREE.Mesh(rockGeometry(sd, size < 0.55 ? 0 : 1), material);
  m.scale.set(size, size * 0.92, size);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Stufe 25: Geteilte Box-Geometrien (gleiche Ma√üe = ein GPU-Puffer). */
const boxGeoCache = new Map<string, THREE.BoxGeometry>();
function boxGeometry(w: number, h: number, d: number): THREE.BoxGeometry {
  const key = `${w.toFixed(2)}|${h.toFixed(2)}|${d.toFixed(2)}`;
  let geo = boxGeoCache.get(key);
  if (!geo) {
    if (boxGeoCache.size > 900) boxGeoCache.clear();
    geo = new THREE.BoxGeometry(w, h, d);
    boxGeoCache.set(key, geo);
  }
  return geo;
}

/**
 * Stufe 28: Alle Namensschilder in einem Register, damit sie zentral
 * weich ein-/ausfaden (Kamera zu nah = aus, weit weg = langsam weg)
 * statt hart zu poppen. Jedes Schild hat sein eigenes SpriteMaterial,
 * Opacity wird pro Schild gesetzt (nichts Geteiltes wird global gefadet).
 */
const nameplateRegistry: THREE.Sprite[] = [];

/** Weicher Fade: 0 unter near0, 1 ab near1, wieder 0 ab far1 (smoothstep). */
function plateFadeOpacity(dist: number, near0: number, near1: number, far0: number, far1: number): number {
  const sm = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return sm(near0, near1, dist) * (1 - sm(far0, far1, dist));
}

function nameSprite(text: string, color = "#ffffff", scale = 1): THREE.Sprite {
  // Stufe 22: Schrift deutlich gr√∂√üer, sch√§rfer und kontrastreicher.
  // Canvas in 2,5-facher Aufl√∂sung (vorher 34 px Schrift auf max. 1024 px
  // Breite = sichtbar verschwommen und lange Schilder abgeschnitten),
  // kein Schatten-Blur mehr, daf√ºr dunkle Kontur um die Buchstaben,
  // fast deckender Hintergrund und kr√§ftiger Goldrand.
  const FONT = "bold 88px Georgia, 'Times New Roman', serif";
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = FONT;
  const textW = Math.ceil(measure.measureText(text).width);
  const c = document.createElement("canvas");
  c.width = Math.min(4096, Math.max(640, textW + 150));
  c.height = 184;
  const g = c.getContext("2d")!;
  g.beginPath();
  g.roundRect(10, 14, c.width - 20, 156, 36);
  g.fillStyle = "rgba(10,15,12,0.94)";
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = "#e3b959";
  g.stroke();
  g.font = FONT;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = 14;
  g.strokeStyle = "rgba(0,0,0,0.92)";
  g.strokeText(text, c.width / 2, 96, c.width - 170);
  g.fillStyle = color === "#ffffff" ? "#fff3c4" : color;
  g.fillText(text, c.width / 2, 96, c.width - 170);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  const spr = new THREE.Sprite(
    // Stufe 47: depthTest aus ‚Äì Namensschilder bleiben auch hinter
    // St√§nden/Hausecken lesbar (Rainer: ‚Äûman sieht die NPCs nicht‚Äú).
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }),
  );
  spr.renderOrder = 999;
  // Etwas gr√∂√üer in der Welt als vorher (2,5 m ‚Üí 2,95 m Mindestbreite)
  const wWorld = Math.min(5.2, Math.max(2.2, (c.width / 640) * 2.4)) * scale; // Stufe 24 + Hotfix 24.1: Deckel enger
  spr.scale.set(wWorld, wWorld * (184 / c.width), 1);
  spr.userData.baseScaleX = spr.scale.x;
  spr.userData.baseScaleY = spr.scale.y;
  // Stufe 24/47: Nameplates nach dem Wasser und (Stufe 47) ohne
  // depthTest zeichnen, damit NPC-Schilder lesbar bleiben.
  spr.renderOrder = 999;
  spr.name = "nameplate";
  spr.visible = false;
  spr.userData.plateBaseOpacity = 1;
  nameplateRegistry.push(spr); // Stufe 28: zentraler Fade
  return spr;
}

/**
 * Stufe 43: Echtes Wandschild f√ºr H√§user/Geb√§ude ‚Äì Holztafel flach und
 * gerade an der Fassade montiert (parallel zur Wand, dreht sich NICHT zur
 * Kamera wie ein Sprite), Text vollst√§ndig lesbar und nie abgeschnitten,
 * verdeckt weder T√ºr noch Sicht. Die Gruppe zeigt mit +z nach au√üen;
 * Aufrufer positionieren/rotieren sie an die jeweilige Hauswand.
 */
function wallSign(text: string, color = "#ffe9b0", maxWidth = 6, height = 0.8): THREE.Group {
  const FONT = "bold 96px Georgia, 'Times New Roman', serif";
  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = FONT;
  const textW = Math.ceil(measure.measureText(text).width);
  const c = document.createElement("canvas");
  c.width = Math.min(4096, Math.max(720, textW + 280));
  c.height = 200;
  const g = c.getContext("2d")!;
  // Dunkle Holztafel mit Goldrand
  g.fillStyle = "#241a10";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#8a6a3a";
  g.lineWidth = 6;
  for (let y = 50; y < c.height; y += 50) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke();
  }
  g.strokeStyle = "#e3b959";
  g.lineWidth = 12;
  g.strokeRect(12, 12, c.width - 24, c.height - 24);
  g.font = FONT;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = 14;
  g.strokeStyle = "rgba(0,0,0,0.92)";
  g.strokeText(text, c.width / 2, c.height / 2 + 4, c.width - 190);
  g.fillStyle = color;
  g.fillText(text, c.width / 2, c.height / 2 + 4, c.width - 190);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  // Breite aus dem Text-Seitenverh√§ltnis, gedeckelt ‚Äì bei langen Namen
  // wird die Tafel proportional kleiner statt den Text abzuschneiden.
  let w = height * (c.width / c.height);
  let h = height;
  if (w > maxWidth) { h = height * (maxWidth / w); w = maxWidth; }
  const grp = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x4a3520, roughness: 0.85 }),
  );
  board.castShadow = true;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }),
  );
  face.position.z = 0.055;
  grp.add(board, face);
  grp.name = "wallsign";
  return grp;
}

/** Sprechblase mit Text √ºber dem Kopf eines NPCs (Stufe 22: 2√ó Aufl√∂sung). */
function bubbleSprite(text: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(250,245,230,0.98)";
  g.strokeStyle = "rgba(70,52,26,0.95)";
  g.lineWidth = 8;
  const r = 52;
  g.beginPath();
  g.roundRect(16, 16, 736, 176, r);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(344, 188);
  g.lineTo(384, 244);
  g.lineTo(424, 188);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = "#211809";
  g.font = "bold 62px Georgia, 'Times New Roman', serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > 24 && line) {
      lines.push(line);
      line = w;
    } else line = (line + " " + w).trim();
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => g.fillText(l, 384, lines.length > 1 ? 78 + i * 68 : 106));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const spr = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }),
  );
  spr.renderOrder = 1000;
  spr.scale.set(4.1, 1.37, 1);
  spr.renderOrder = 1000; // Stufe 47: Sprechblase ueber allem lesbar
  spr.name = "bubble";
  spr.userData.plateBaseOpacity = 1;
  return spr;
}

/**
 * Stufe 17: Quest-Zeichen √ºber dem NPC-Kopf.
 * Goldenes ‚Äû!‚Äú = Quest verf√ºgbar, goldenes ‚Äû?‚Äú = abgabebereit,
 * graues ‚Äû?‚Äú = Quest l√§uft bereits. Mit dunkler Kontur + Schein,
 * damit es auch gegen hellen Himmel gut sichtbar ist.
 */
function questMarkerSprite(state: QuestMarkerState): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = c.height = 320; // Stufe 22: doppelte Aufl√∂sung = scharf
  const g = c.getContext("2d")!;
  const gold = state !== "active";
  const cx = 160;
  const cy = 160;
  if (gold) {
    const glow = g.createRadialGradient(cx, cy, 16, cx, cy, 152);
    glow.addColorStop(0, "rgba(255,213,79,0.55)");
    glow.addColorStop(0.55, "rgba(255,183,77,0.22)");
    glow.addColorStop(1, "rgba(255,183,77,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, 320, 320);
  }
  g.font = "900 208px Georgia, 'Times New Roman', serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.strokeStyle = "rgba(26,18,4,0.92)";
  g.lineWidth = 34;
  const sign = state === "available" ? "!" : "?";
  g.strokeText(sign, cx, cy + 8);
  const grad = g.createLinearGradient(0, 52, 0, 268);
  if (gold) {
    grad.addColorStop(0, "#fff3b0");
    grad.addColorStop(0.45, "#ffd54f");
    grad.addColorStop(1, "#e09a1f");
  } else {
    grad.addColorStop(0, "#cfd8dc");
    grad.addColorStop(1, "#78909c");
  }
  g.fillStyle = grad;
  g.fillText(sign, cx, cy + 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const spr = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex, transparent: true, depthWrite: false, depthTest: false,
      opacity: gold ? 1 : 0.82,
    }),
  );
  spr.name = "questmarker";
  spr.userData.plateBaseOpacity = gold ? 1 : 0.82;
  spr.renderOrder = 998;
  const s = gold ? 1.05 : 0.8;
  spr.scale.set(s, s, 1);
  return spr;
}

/**
 * Stufe 17: Grasb√ºschel aus gebogenen Halmen statt Kegel-Tannen.
 * Mehrere schmale, spitz zulaufende Dreieck-Halme mit Farbverlauf
 * (dunkel unten, hell oben), instanziiert verwendbar.
 */
function grassTuftGeometry(blades = 7, height = 0.55, spread = 0.22): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  let seed = 987654;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const dark = new THREE.Color(0x2e4d26);
  const light = new THREE.Color(0x86a860);
  const tmp = new THREE.Color();
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2 + rnd() * 0.9;
    const bx = Math.sin(a) * spread * (0.25 + rnd() * 0.75);
    const bz = Math.cos(a) * spread * (0.25 + rnd() * 0.75);
    const lean = 0.12 + rnd() * 0.3;
    const h = height * (0.72 + rnd() * 0.55);
    const w = 0.035 + rnd() * 0.02;
    // Halm als schmales Dreieck: Basis quer zur Biegerichtung, Spitze versetzt
    const px = Math.cos(a) * w;
    const pz = -Math.sin(a) * w;
    const base = pos.length / 3;
    pos.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz,
      bx + Math.sin(a) * lean * h, h, bz + Math.cos(a) * lean * h);
    tmp.copy(dark).offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.05);
    col.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
    tmp.copy(light).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.09);
    col.push(tmp.r, tmp.g, tmp.b);
    idx.push(base, base + 1, base + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Stufe 17: Blatt-Textur f√ºr Baumkronen/B√ºsche (statt glatter Kugeln). */
function leafTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  // Stufe 52: dunkler Grund + helle Blattspitzen = Tiefe in der Krone.
  g.fillStyle = "#5d7050";
  g.fillRect(0, 0, 256, 256);
  let seed = 13579;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 9000; i++) {
    const v = 58 + rnd() * 158;
    g.fillStyle = `rgba(${v * 0.5},${v},${v * 0.38},${0.5 + rnd() * 0.5})`;
    const x = rnd() * 256;
    const y = rnd() * 256;
    g.save();
    g.translate(x, y);
    g.rotate(rnd() * Math.PI);
    g.beginPath();
    g.ellipse(0, 0, 2.5 + rnd() * 4.5, 1.2 + rnd() * 2, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Schiebt eine Figur (Kreis mit Radius) aus allen Hindernissen heraus.
 * Gleiten entlang von W√§nden entsteht dadurch von selbst. L√§uft f√ºr
 * Spieler, Gegner und NPCs, damit niemand durch H√§user l√§uft.
 */
const colliderGrids = new WeakMap<readonly Collider[], { len: number; version: number; cells: Map<number, [number, Collider][]> }>();
/** Stufe 40: Collider werden im Editor/Override in-place verschoben
 *  (gleiche Array-L√§nge) ‚Äì ohne Versionsz√§hler bliebe das 16-m-Raster
 *  auf dem alten Ort stehen (unsichtbare Wand alt, keine Wand neu). */
let colliderGridVersion = 0;
let colliderStamp = 0; // v5.3.2
function invalidateColliderGrid(): void { colliderGridVersion++; }
/** Stufe 25 (Perf-Runde 1 portiert): 16-m-Raster statt Vollscan aller Collider.
 *  3√ó3-Zellen + Originalreihenfolge, damit das Ergebnis dem Vollscan entspricht. */
function colliderCandidates(colliders: readonly Collider[], x: number, z: number): Collider[] {
  let entry = colliderGrids.get(colliders);
  if (!entry || entry.len !== colliders.length || entry.version !== colliderGridVersion) {
    const cells = new Map<number, [number, Collider][]>();
    colliders.forEach((c, idx) => {
      const reach = (c.kind === "circle" ? c.r : Math.hypot(c.hw, c.hd)) + 1.2;
      const x0 = Math.floor((c.x - reach) / 16);
      const x1 = Math.floor((c.x + reach) / 16);
      const z0 = Math.floor((c.z - reach) / 16);
      const z1 = Math.floor((c.z + reach) / 16);
      for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
        const key = (cx + 512) * 4096 + (cz + 512);
        const arr = cells.get(key);
        if (arr) arr.push([idx, c]); else cells.set(key, [[idx, c]]);
      }
    });
    entry = { len: colliders.length, version: colliderGridVersion, cells };
    colliderGrids.set(colliders, entry);
  }
  const cx = Math.floor(x / 16);
  const cz = Math.floor(z / 16);
  // v5.3.2: kein Set/Sort/Map pro Aufruf (lief je Figur x2 P√§sse/Frame),
  // Dedupe per Stempel am Collider, Reihenfolge = Zellen (2 P√§sse gleichen aus).
  const stamp = ++colliderStamp;
  const found: Collider[] = [];
  for (let ix = cx - 1; ix <= cx + 1; ix++) for (let iz = cz - 1; iz <= cz + 1; iz++) {
    const cell = entry.cells.get((ix + 512) * 4096 + (iz + 512));
    if (!cell) continue;
    for (const pair of cell) {
      const c = pair[1] as Collider & { _stamp?: number };
      if (c._stamp !== stamp) { c._stamp = stamp; found.push(c); }
    }
  }
  return found;
}

export function resolveCollisions(
  colliders: readonly Collider[],
  pos: { x: number; z: number; y?: number },
  radius: number,
) {
  for (let pass = 0; pass < 2; pass++) {
    for (const c of colliderCandidates(colliders, pos.x, pos.z)) {
      // Stufe 43/46: Keine unsichtbaren W√§nde ‚Äì wer √ºber ein niedriges
      // Hindernis springt (Kiste, Tisch, Bank, Fass), wird nicht mehr
      // in der Luft von seiner Hitbox gestoppt. W√§nde/B√§ume/Geb√§ude
      // (hoch) blockieren weiterhin.
      if (pos.y !== undefined && c.top !== undefined && c.base !== undefined
        && c.top - c.base <= 2.3 && pos.y > c.top - 0.3) continue;
      // Editor v1.9.5: Unter einem hoch gesetzten Collider (Dach auf
      // W√§nden, Fenster) geht man durch ‚Äì Kopf unter Unterkante.
      if (pos.y !== undefined && c.base !== undefined && pos.y + 1.7 < c.base) continue;
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const reach = (c.kind === "circle" ? c.r : Math.max(c.hw, c.hd)) + radius;
      if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
      if (c.active && !c.active()) continue;
      if (c.kind === "circle") {
        const rr = c.r + radius;
        const d2 = dx * dx + dz * dz;
        if (d2 >= rr * rr || d2 === 0) continue;
        const d = Math.sqrt(d2);
        pos.x = c.x + (dx / d) * rr;
        pos.z = c.z + (dz / d) * rr;
        continue;
      }
      // In den lokalen Raum der (ggf. gedrehten) Box transformieren
      // (rot = rotation.y des Objekts)
      const cos = Math.cos(c.rot);
      const sin = Math.sin(c.rot);
      let lx = dx * cos - dz * sin;
      let lz = dx * sin + dz * cos;
      const qx = THREE.MathUtils.clamp(lx, -c.hw, c.hw);
      const qz = THREE.MathUtils.clamp(lz, -c.hd, c.hd);
      if (qx === lx && qz === lz) {
        // Zentrum steckt in der Box: √ºber die flachste Seite herausschieben
        const pushX = c.hw + radius - Math.abs(lx);
        const pushZ = c.hd + radius - Math.abs(lz);
        if (pushX < pushZ) lx = Math.sign(lx || 1) * (c.hw + radius);
        else lz = Math.sign(lz || 1) * (c.hd + radius);
      } else {
        const ex = lx - qx;
        const ez = lz - qz;
        const d2 = ex * ex + ez * ez;
        if (d2 >= radius * radius || d2 === 0) continue;
        const d = Math.sqrt(d2);
        lx = qx + (ex / d) * radius;
        lz = qz + (ez / d) * radius;
      }
      pos.x = c.x + lx * cos + lz * sin;
      pos.z = c.z - lx * sin + lz * cos;
    }
  }
}

/** Stufe 16: Echter anderer Spieler aus der Server-Anwesenheit. */
export interface RemotePlayerView {
  accountId: string;
  charName: string;
  level: number;
  zone: string;
  x: number;
  z: number;
  yaw: number;
  faction: string;
  appearance: string;
}

/** Stufe 18: Berufshaus eines echten Spielers (vom Server) f√ºr die Welt. */
export interface ServerPlotView {
  plotId: string;
  ownerChar: string;
  profession: string;
  stage: number;
  houseName: string;
  roofColor: string;
  bannerColor: string;
}

export class Engine {
  state: GameState;
  hooks: Hooks;
  // HUD-lesbare Werte
  stamina = 100;
  interactLabel = "";
  zoneName = "Grauwacht";
  /** Stufe 17: Spieler steht in einer sicheren Zone (Stadt/Dorf). */
  inSafeZone = false;
  weather = "Klar";
  // Admin-Modus (nur Rainer, lokal): Gottmodus, Fliegen, NoClip, Tempo, Wetter.
  adminGod = false;
  adminFly = false;
  adminNoClip = false;
  adminSpeed = 1;
  adminWeather: string | null = null;
  adminTimeSpeed = 1; // Admin: Zeitgeschwindigkeit (0 = Pause)

  /** Admin: Tageszeit setzen (0‚Äì24 Uhr). */
  adminSetClock(hour: number) {
    this.clock = ((hour % 24) + 24) % 24;
  }
  /** Admin: Wetter festlegen (null = automatisch). */
  adminSetWeather(w: string | null) {
    this.adminWeather = w;
    if (w) this.weather = w;
  }
  /** Admin: Gegner/Weltboss vor dem Spieler spawnen. */
  adminSpawnEnemy(kind: string) {
    const f = this.facing();
    const x = this.player.position.x + f.x * 9;
    const z = this.player.position.z + f.z * 9;
    const lvl = Math.max(1, this.state.level);
    if (kind === "weltboss") {
      this.makeEnemy("boss", x, z, { name: "Gorath, der Weltenbrecher (Admin)", level: Math.max(15, lvl), worldBossId: "gorath" });
    } else if (kind === "elite") {
      this.makeEnemy("elite", x, z, { level: lvl + 2 });
    } else if (kind === "bandit") {
      this.makeEnemy("bandit", x, z, { level: lvl });
    } else {
      this.makeEnemy("wolf", x, z, { level: lvl });
    }
  }
  /** Admin: Leben/Mana/Ausdauer auff√ºllen. */
  adminRefill() {
    const st = this.state;
    st.hp = maxHp(st);
    st.mana = maxMana(st);
    this.stamina = maxStamina(st);
  }
  clock = 9.5;
  channel = 0; // 0..1 Sammel-Fortschritt
  target: { name: string; hp: number; maxHp: number; level: number } | null = null;
  // Stufe 20: Zielbalken h√§ngt am echten Gegner (kein Snapshot f√ºr immer):
  // Er verschwindet bei Tod, gro√üer Entfernung, Ablauf oder sicherer Zone.
  private targetEnemy: Enemy | null = null;
  private targetUntil = 0;
  bossBar: {
    name: string; hp: number; maxHp: number;
    phase: number; enraged: boolean; cast: string; castFrac: number;
  } | null = null;
  warActive = false;
  warProgress = 0;
  inDungeon = false;
  /** Stufe 3 HUD: aktuelles Dungeon-Ziel, Gruppe, PvP-Modi. */
  dungeonHud: { name: string; objective: string; difficulty: string } | null = null;
  partyHud: { name: string; role: string; hpFrac: number }[] = [];
  outpostHud: { score: number; enemyScore: number; points: string } | null = null;
  duelHud = "";
  arenaHud = "";
  /** Stufe 7 HUD: Schwimmen/Tauchen + Angel-Minispiel. */
  swimming = false;
  diving = false;
  airFrac = 1;
  fishingHud: { phase: string; label: string; meter: number; zoneLo: number; zoneHi: number; tension?: number; progress?: number; fighting?: boolean } | null = null;
  /** Stufe 48: Linksklick/Taste/Button gehalten = einholen (New-World-Angeln). */
  reelHeld = false;
  /** Stufe 6 HUD: Reittier + dynamisches Welt-Event. */
  mounted = false;
  worldEventHud: { title: string; desc: string; remaining: number; x: number; z: number; objective: string; progress: string; secondsLeft: number } | null = null;
  /** In der Innenraum-Instanz des eigenen Hauses. */
  inHouseInstance = false;
  inGuildHall = false;
  /** Stufe 51: Spieler ist in der neutralen Tiefenstadt (kein Kampf). */
  inUndergroundCity = false;
  private territoryCity = "";
  private territoryGraceUntil = 0;
  private territoryWarnedAt = -999;
  private territoryWaveAt = 0;
  menuMode = true;
  worldReady = false;
  /** v4.8.2 (Ronny): Weltbau erst beim Betreten (Charakter+Server gew√§hlt),
   *  Hauptmen√º startet sofort nur mit Vorschau-B√ºhne. Editor baut sofort. */
  worldBuildStarted = false;
  /** v4.8.3 (Ronny): Echter Ladebildschirm ‚Äì solange der Weltbau l√§uft,
   *  ist 3D AUS (kein Update/Render der unfertigen Welt in Ultra).
   *  Log 2026-12-16: Phasen selbst ms, aber 16-40s Pausen dazwischen,
   *  weil jeder Zwischenframe die halbe Welt rendern + Shader
   *  kompilieren musste. Editor rendert weiter (er muss sehen). */
  get weltLaedt(): boolean { return this.worldBuildStarted && !this.worldReady && !this.editorAppMode; }
  private menuStageBuilt = false;
  /** Stufe 39: Editor-Anwendung (editor.html/Auralis-Editor.html/?editor/Marker).
   * Engine kennt den Modus selbst, damit Weltbau-Ende keine Men√º-Vorschau
   * mehr einschaltet und startEditor() nicht am menuMode-Gate scheitert. */
  readonly editorAppMode = typeof window !== "undefined" &&
    isEditorAppLocation(window.location.pathname, window.location.search, hasEditorMarker(window, document));
  /** Sichtbarer Weltbau-Fehler (statt still stehen zu bleiben, Stufe 39). */
  worldLoadError: string | null = null;
  /** Stand der geladenen welt-overrides.json (Version/Zeit/Quelle). */
  weltOverridesStand: WeltOverridesInfo | null = null;
  /** Editor v1.7: Basis-Stand beim Laden (Objekt-Merge gleichzeitiges Arbeiten). */
  private editorBasisOverrides: unknown = null;
  /** Stufe 40: Ergebnis des Shader-Warmups (Ladephase, s. unten). */
  shaderWarmupStand: {
    programme: number; repraesentanten: number; materialien: number;
    dauerMs: number; cacheVerdacht: boolean; version: string;
  } | null = null;
  private shaderWarmupDone = false;
  private buildPromise: Promise<void> | null = null;
  private posLogAt = 0;
  private loadStartedAt = 0;
  previewYaw = 0;
  previewDist = 5.0;
  /** Eigene Vorschau-B√ºhne (Charaktererstellung/Barbier): Held gro√ü & frei sichtbar. */
  previewMode = false;
  previewSide: "right" | "left" = "right";
  previewWide = false;
  blocking = false;
  /** Echter Pointer Lock aktiv (Browser hat die Maus eingefangen). */
  pointerLocked = false;
  /**
   * Maus-Modus aktiv: Kamera folgt der Maus ohne gedr√ºckte Taste.
   * L√§uft √ºber Pointer Lock, wenn der Browser ihn erlaubt ‚Äì sonst √ºber
   * den Fallback (Mausbewegung relativ zur letzten Position + Randdrehen),
   * damit es auch im eingebetteten App-Fenster funktioniert.
   */
  mouseModeActive = false;
  /** true, solange der Fallback statt Pointer Lock die Kamera steuert. */
  mouseFallback = false;
  /** Spieler will die feste Maus (nur F7/Esc/Men√º gibt sie bewusst frei). */
  private mouseLockWanted = false;
  private lockRetryAt = 0;
  /** Panel offen: Spielfigur steht still, Cursor geh√∂rt dem Men√º. */
  uiOpen = false;
  // ‚îÄ‚îÄ Stufe 33/34: Welt-Editor im Spiel (ESC ‚Üí Editor) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  editorActive = false;
  private editorObjects: EditorObject[] = [];
  private editorById = new Map<string, EditorObject>();
  private editorByStabileId = new Map<string, EditorObject>();
  private editorCounters: Record<string, number> = {};
  private editorCamPos = new THREE.Vector3();
  private editorYaw = 0;
  private editorPitch = -0.35;
  private editorSpeed = 26;
  private editorKeys = new Set<string>();
  private editorSelected: EditorObject | null = null;
  private editorSelection: EditorObject[] = [];
  private editorDrag: {
    moved: boolean; startX: number; startY: number;
    grabX: number; grabZ: number; planeY: number;
    starts: Map<string, { x: number; z: number; rot: number; scale: number }>;
    centroid: { x: number; z: number };
    /** v1.9.6: besitzerlose Collider im Auswahlbereich, wandern exakt mit. */
    mitnahme: { rec: EditorColliderRecord; start: EditorColliderSpec }[];
  } | null = null;
  private editorLook: { x: number; y: number } | null = null;
  private editorUndoStack: EditorUndoEntry[] = [];
  private editorRedoStack: EditorUndoEntry[] = [];
  // Editor v1.9.4: Autosave-Entwurf + Crash-Schutz. Nach jeder Aktion
  // wird der Stand temporaer abgelegt (localStorage), bei Lag/Crash/
  // Neustart automatisch wiederhergestellt statt Live-Stand.
  private editorDraftTimer: ReturnType<typeof setTimeout> | null = null;
  private editorDraftDirty = false;
  private editorDraftChecked = false;
  private editorDraftSavedAt: string | null = null;
  private editorDraftRestoredAt: string | null = null;
  private editorDraftWarned = false;
  private editorDraftHooks = false;
  private editorInfoCache: { at: number; objectChanges: number; colliderChanges: number; standalone: number; terrainCells: number } | null = null;
  private editorRing: THREE.Group | null = null;
  /** Editor v1.8.2: pulsierende Huelle um die Auswahl (Fade in/out),
   *  damit man nach Kamera-Sprung aus der Objektliste sofort sieht,
   *  welches Objekt gemeint ist. Nur Overlay, keine Material-Aenderung
   *  am Objekt (Materialien sind geteilt/gebatcht). */
  private editorPulse: THREE.Group | null = null;
  private editorRay = new THREE.Raycaster();
  // Stufe 34: Werkzeuge, Pinsel, Palette, Mehrfachauswahl, Wege, Terrain
  private editorTool: EditorTool = "verschieben";
  private editorBrushMode: EditorBrushMode = "heben";
  private editorBrushSize = 18;
  private editorBrushStrength = 1.6;
  private editorSnap = false;
  private editorSnapSize = 1;
  private editorPlaceTyp = "baum";
  // Editor v1.3: Bauplan-Ghost (halbtransparente Vorschau am Mauszeiger)
  private editorGhost: THREE.Group | null = null;
  private editorGhostTyp = "";
  private editorGhostRot = 0;
  private editorGhostScale = 1;
  private editorGhostFrei = true;
  private editorGhostAt: { x: number; z: number } | null = null;
  private editorBrushRing: THREE.Mesh | null = null;
  private editorBrushAt: { x: number; z: number } | null = null;
  private editorBrushStroke: { cells: Map<number, number>; targetY: number; lastAt: number } | null = null;
  private editorTerrainBase: Float32Array | null = null;
  private editorMarquee: { x0: number; y0: number; x1: number; y1: number; div: HTMLDivElement } | null = null;
  private editorRoadDraft: { pts: { x: number; z: number }[]; line: THREE.Line | null } | null = null;
  private editorRoadDraftWidth = 4.5;
  private editorRoadDraftPaved = false;
  private editorWaypointHandles: THREE.Group | null = null;
  private editorWaypointDrag: { eo: EditorObject; index: number; planeY: number; offX: number; offZ: number } | null = null;
  /** Stufe 40: Collider im Editor sichtbar (halbtransparent rot/orange),
   *  standardm√§√üig AN, per setEditorShowColliders/editorToggleColliders. */
  private editorShowColliders = true;
  private editorColliderViz: THREE.Group | null = null;
  private editorColliderVizDirty = true;
  private editorColliderVizAt = 0;
  private editorColliderVizCam = { x: 1e9, z: 1e9 };
  /** Stufe 40: Collider, die schon einem Editor-Objekt geh√∂ren
   *  (jeder Collider h√∂chstens ein Besitzer, deterministisch). */
  private editorColliderClaimed = new Set<Collider>();
  private editorColliderOwner = new Map<Collider, EditorObject>();
  /** Stufe 41: Collider-Datens√§tze (ID/Original/Besitzer/gel√∂scht),
   *  aktive Collider-Auswahl + Mehrfachauswahl (verwaiste Liste). */
  private editorColliderRecords: EditorColliderRecord[] = [];
  private editorColliderByCollider = new Map<Collider, EditorColliderRecord>();
  private editorColliderById = new Map<string, EditorColliderRecord>();
  private editorColliderRecordsReady = false;
  private editorColliderCounter = 0;
  private editorSelectedCollider: EditorColliderRecord | null = null;
  private editorColliderSelection: EditorColliderRecord[] = [];
  private editorColliderDrag: {
    records: EditorColliderRecord[]; moved: boolean;
    startX: number; startY: number; grabX: number; grabZ: number; planeY: number;
    starts: Map<string, EditorColliderSpec>; undoPushed?: boolean;
  } | null = null;
  private editorColliderVizBoxes: EditorColliderRecord[] = [];
  private editorColliderVizCircles: EditorColliderRecord[] = [];
  private editorColliderHighlight: THREE.Mesh | null = null;
  private editorColliderUndoCoalesce = { key: "", at: 0 };
  /** Editor v1.2: zuletzt analysierter Auto-Fix-Bericht (Vorschau);
   *  angewendet wird exakt dieser Stand, nicht eine neue Analyse. */
  private editorColliderFixBericht: ColliderFixBericht | null = null;
  // Editor v1.4: eigene Texturen, Boden-Patches, Polygon, Eigen-Baupl√§ne
  private editorTexturen = new Map<string, EditorTextur>();
  private editorBodenPatches: { id: string; x: number; z: number; anwendung: TexturAnwendung; mesh: THREE.Mesh | null }[] = [];
  private editorEigenBauplaene: EigenBauplan[] = [];
  private editorPolygonHandles: THREE.Group | null = null;
  private editorPolygonDrag: { ecke: number; startX: number; startY: number; start: { dx: number; dy: number; dz: number } } | null = null;
  private editorOrigMaterialien = new WeakMap<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private editorOrigGeometrien = new WeakMap<THREE.Mesh, { geo: THREE.BufferGeometry; pos: Float32Array }>();
  private editorInstRegistered = false;
  private editorDataRegistered = false;
  private editorConverted = false;
  private editorChunks: {
    chunk: THREE.Mesh; origGeo: THREE.BufferGeometry; rebuiltGeo: THREE.BufferGeometry | null;
    sources: { mesh: THREE.Mesh; parent: THREE.Object3D | null; eo: EditorObject | null; start: number; count: number }[];
  }[] = [];
  cooldowns: Record<string, number> = {}; // key -> Zeitstempel bereit
  now = 0;
  /** Aktive Statuseffekte auf dem Spieler (f√ºrs HUD). */
  statusText = "";

  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private clockT = new THREE.Clock();
  private raf = 0;
  private disposed = false;

  private player = new THREE.Group();
  private playerBody = new THREE.Group();
  private armR = new THREE.Group();
  private armL = new THREE.Group();
  private legR = new THREE.Group();
  private legL = new THREE.Group();
  private foreR = new THREE.Group();
  private foreL = new THREE.Group();
  private shinR = new THREE.Group();
  private shinL = new THREE.Group();
  /** Gangphase wird aus der echten Geschwindigkeit integriert (kein Springen). */
  private gaitPhase = 0;
  private gaitBlend = 0;
  private gaitSpeed = 0;
  private sprintBlend = 0;
  private weaponMount = new THREE.Group();
  private playerCape: THREE.Group | null = null;

  private yaw = 0; // Blickrichtung nach Norden (-z), Kamera dahinter im S√ºden
  private pitch = 0.32;
  private camDist = 8.5;
  /** Stufe 24: geglaettete Kamera-Distanz (Kollision zieht weich heran). */
  private camDistSmooth = 8.5;
  private plateTmpV = new THREE.Vector3(); // Stufe 28: Nameplate-Fade ohne Allokation
  /** Stufe 24: Schwimm-Blend 0=Land, 1=Wasser (weicher Uebergang). */
  private swimBlend = 0;
  private vel = new THREE.Vector3();
  private vy = 0;
  private grounded = true;
  private keys = new Set<string>();
  private joystick = { x: 0, y: 0 };
  private sprintToggle = false;
  sensitivity = 1;
  soundOn = true;
  /** Schwache/Software-Grafik erkannt: reduzierte Qualit√§t statt Ruckeln. */
  private lowPower = false;

  private attackAnim = 0;
  private attackCombo = 0;
  private attackLockUntil = 0;
  private dodgeUntil = 0;
  private dodgeDir = new THREE.Vector3();
  private dodgeSpeed = 13.5;
  private playerStatuses: Partial<Record<StatusId, { until: number; dps: number; nextTick: number }>> = {};
  private hurtAt = -99;
  private buffUntil = 0;
  private buffMult = 1;
  private channelUntil = 0;
  /**
   * Stufe 48 Punkt 8 (Rainer): Angeln wie in New World statt E-Meter.
   * Auswerfen ‚Üí Schwimmer wird anget√§uscht (Fisch knabbert, Schwimmer
   * zuckt) ‚Üí Schwimmer verschwindet beim Biss ‚Üí ziehen (Linksklick/E)
   * ‚Üí Linksklick halten und einholen, Spannung beachten, bei Kampf
   * des Fischs loslassen. Kein FPS-abh√§ngiges Timing-Fenster mehr.
   */
  private fishing: {
    node: Node3D; region: FishingRegion; biteAt: number;
    phase: "wait" | "bite" | "reel"; castPower: number; reelUntil: number; hookedAt: number;
    teaseAt: number; teasesLeft: number; lastTeaseAt: number;
    reelProgress: number; tension: number; fightUntil: number; nextFightAt: number;
    perfectHook: boolean;
  } | null = null;
  private bobber: THREE.Group | null = null;
  private fishingCastPos: THREE.Vector3 | null = null;
  private bobberLine: THREE.Line | null = null;
  private waterMats: { material: THREE.ShaderMaterial; uniforms: { uTime: { value: number }; uSky: { value: THREE.Color }; uSunDir: { value: THREE.Vector3 }; uSunColor: { value: THREE.Color }; uWaveAmp: { value: number }; [k: string]: { value: any } }; baseWaveAmp?: number }[] = []; // Stufe 38: GLSL-Uniform-Handles {value}
  /** Stufe 43/46: Brunnen-Effekte (Wasserstrahl, B√∂gen, Tropfen, Ringe). */
  private fountainFx: {
    rings: THREE.Mesh[]; streams: THREE.Mesh[];
    drops: THREE.Points; dropData: { a: number; r: number; ph: number }[];
    topY: number; waterY: number; radius: number;
  }[] = [];
  /** Stufe 17: Gel√§nde-H√∂henkarte f√ºr den Wasser-Shader (Wasser nie √ºber Land). */
  private heightTex: THREE.DataTexture | null = null;
  private heightTexN = 0;
  private terrainHeightTexture(): THREE.DataTexture {
    if (this.heightTex) return this.heightTex;
    // Stufe 55: H√∂henkarte deckt Nord- + Ostlande ab (roh x ‚àí675‚Ä¶1275,
    // z ‚àí875‚Ä¶1075, quadratisch 1950 m roh; Shader-UV unten gleich).
    const N = this.lowPower ? 768 : 1536;
    this.heightTexN = N;
    const data = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = (-675 + (i / (N - 1)) * 1950) * WORLD_SCALE;
        const z = (-875 + (j / (N - 1)) * 1950) * WORLD_SCALE;
        const h = terrainHeightRaw(x / WORLD_SCALE, z / WORLD_SCALE) + terrainDeltaSample(x, z);
        data[j * N + i] = Math.max(0, Math.min(255, Math.round(((h + 12) / 72) * 255)));
      }
    }
    const tex = new THREE.DataTexture(data, N, N, THREE.RedFormat);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    this.heightTex = tex;
    return tex;
  }
  /** v1.9.3: H√∂henkarte im Rechteck nach Terrain-Pinsel/Import
   *  nachziehen, sonst zeigt der Wasser-Shader eckige Teiche √ºber
   *  ge√§ndertem Gel√§nde (er kannte nur die Basis-Formel). */
  private refreshHeightTextureRegion(minX: number, minZ: number, maxX: number, maxZ: number) {
    if (!this.heightTex || !this.heightTexN) return;
    const N = this.heightTexN;
    const data = this.heightTex.image.data as Uint8Array;
    const span = 1950 * WORLD_SCALE; // Stufe 55: wie terrainHeightTexture
    const minHx = -675 * WORLD_SCALE;
    const minHz = -875 * WORLD_SCALE;
    const i0 = Math.max(0, Math.floor(((minX - minHx) / span) * (N - 1)));
    const i1 = Math.min(N - 1, Math.ceil(((maxX - minHx) / span) * (N - 1)));
    const j0 = Math.max(0, Math.floor(((minZ - minHz) / span) * (N - 1)));
    const j1 = Math.min(N - 1, Math.ceil(((maxZ - minHz) / span) * (N - 1)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = minHx + (i / (N - 1)) * span;
      const z = minHz + (j / (N - 1)) * span;
      const h = terrainHeightRaw(x / WORLD_SCALE, z / WORLD_SCALE) + terrainDeltaSample(x, z);
      data[j * N + i] = Math.max(0, Math.min(255, Math.round(((h + 12) / 72) * 255)));
    }
    this.heightTex.needsUpdate = true;
  }
  /** Stufe 8: Lava-Materialien (pulsierendes Gl√ºhen) + Admin-Jahreszeit. */
  private lavaMats: THREE.MeshStandardMaterial[] = [];
  adminSeason: SeasonId | null = null;
  season: SeasonId = currentSeason();
  get seasonLabel(): string {
    return SEASON_LABELS[this.adminSeason ?? this.season];
  }
  /** Admin: Jahreszeit festlegen (null = echter Kalender). */
  adminSetSeason(s: SeasonId | null) {
    this.adminSeason = s;
    if (s) this.season = s;
  }
  private fishSchools: { group: THREE.Group; cx: number; cz: number; y: number; phase: number }[] = [];
  private air = 100;
  private lavaTick = 0;
  private swimRippleAt = 0;
  private rainRingAt = 0;
  private channelAction: (() => void) | null = null;
  private channelTotal = 1.25;
  private channelTarget: { group: THREE.Group; kind: string; baseY: number } | null = null;
  private channelFxAt = 0;
  // Stufe 25 Perf: Licht-Pool + statisches Distanz-Culling (Runden 2/3 portiert)
  private perfReady = false;
  private perfFrame = 0;
  private lightSrc: { x: number; y: number; z: number; color: number; distance: number; decay: number; light: THREE.PointLight; torch: boolean }[] = [];
  private lightPool: { light: THREE.PointLight; src: { x: number; y: number; z: number; color: number; distance: number; decay: number; light: THREE.PointLight; torch: boolean } | null }[] = [];
  private lightPoolAt = 0;
  private lightRescanAt = 0;
  private staticCull: { obj: THREE.Object3D; x: number; z: number; r: number; culled: boolean }[] = [];
  private detailCull: { obj: THREE.Object3D; x: number; z: number; r: number; culled: boolean }[] = [];
  private staticCullAt = 0;
  /**
   * Stufe 53 (Rainer): Radius-Laden um den Spieler. Umgebung wird nur
   * im eingestellten Umkreis (Einstellungen, 120‚Äì480 m) gezeichnet und
   * l√§dt beim Laufen in kleinen Portionen nach (n√§chste Objekte zuerst),
   * statt bei jedem Schritt alles auf einmal ‚Äì gegen FPS-Einbr√ºche.
   * Detail-Vegetation (Gras/Blumen/Farne) l√§dt in 55 % des Radius.
   * Gel√§nde, Wasser, Himmel und ferne Berge bleiben immer sichtbar.
   * Im Editor und in Instanzen (Dungeon/Tiefenstadt/Haus) bleibt alles an.
   */
  private radiusCull: { obj: THREE.Object3D; x: number; z: number; r: number; detail: boolean; culled: boolean; wasHidden: boolean; parent?: THREE.Object3D | null; detached?: boolean }[] = []; // v5.3.1 Chunk-Streaming: ferne Chunks aus Szene loesen (RAM/Traverse runter)
  private radiusLastX = Number.NaN;
  private radiusLastZ = Number.NaN;
  private interactLabelCache = "";
  private fallingTrees: { pivot: THREE.Group; t: number; stump: THREE.Object3D | null; pos: THREE.Vector3 }[] = [];
  private growingNodes: { group: THREE.Group; t: number }[] = [];

  private enemies: Enemy[] = [];
  private npcs: Npc[] = [];
  private nodes: Node3D[] = [];
  private projectiles: Projectile[] = [];
  private bursts: ParticleBurst[] = [];
  // Stufe 27: Boden-Loot-Drops (Lichtstrahl + schwebendes Icon + Label).
  // Aufsammeln automatisch bei N√§he < 2,2 m oder per E (bis 3,4 m).
  private lootDrops: {
    group: THREE.Group; icon: THREE.Mesh; label: THREE.Sprite;
    x: number; z: number; baseY: number; phase: number;
    expiresAt: number; pickupAt: number; name: string; color: string;
    soundKind: string; apply: () => string;
  }[] = [];
  private sandstormWas = false;
  private rings: { mesh: THREE.Mesh; life: number; maxR: number }[] = [];
  private interactables: {
    pos: THREE.Vector3;
    label: string | (() => string);
    action: () => void;
    radius?: number;
    when?: () => boolean;
  }[] = [];
  private colliders: Collider[] = [];
  /** Begehbare Bodenfl√§chen √ºber dem Gel√§nde (Geb√§udeb√∂den, Kais, Teppiche). */
  private floors: { x: number; z: number; hw: number; hd: number; rot: number; y: number; scaled?: boolean }[] = [];
  /** Stufe 30: Stra√üen/Pl√§tze registrieren B√∂den schon in neuen Koordinaten. */
  private floorPreScaled = false;
  /** Stufe 19: Geb√§ude-Grundrisse ‚Äì Vegetation darf nie in H√§usern wachsen. */
  private buildingFootprints: { x: number; z: number; hw: number; hd: number; rot: number }[] = [];
  /** Stufe 22: Ebenen-Z√§hler f√ºr Stra√üen/Pl√§tze (Polygon-Offset), damit
   *  sich √ºberlappende Wegst√ºcke an Kreuzungen nicht mehr flackernd
   *  √ºberlagern (Z-Fighting), sondern sauber √ºbereinander liegen. */
  private streetLayer = 0;
  /** Stufe 20: H√∂hen der echten Gel√§nde-Mesh-Vertices. Die Physik nutzt
   *  exakt die sichtbare Dreiecksfl√§che statt der analytischen Formel ‚Äì
   *  sonst sinken F√º√üe an H√§ngen/Kanten kurz ins gerenderte Gel√§nde.
   *  Stufe 55: Mesh rechteckig roh 1950 √ó 1300 m (x ‚àí675‚Ä¶1275,
   *  z ‚àí875‚Ä¶425), Laufzeit √ó1,7, Zentrum roh (300, ‚àí225) ‚Äì Nordlande
   *  und Ostlande liegen voll auf dem Mesh. */
  private terrainGrid: Float32Array | null = null;
  private terrainSegX = 936;
  private terrainSegZ = 624;
  private terrainMeshHeight(x: number, z: number): number {
    if (!this.terrainGrid) return terrainHeight(x, z);
    const segX = this.terrainSegX;
    const segZ = this.terrainSegZ;
    const cellX = (1950 * WORLD_SCALE) / segX;
    const cellZ = (1300 * WORLD_SCALE) / segZ;
    const gx = Math.max(0, Math.min(segX - 0.001, (x + 675 * WORLD_SCALE) / cellX));
    const gz = Math.max(0, Math.min(segZ - 0.001, (z + 875 * WORLD_SCALE) / cellZ));
    const i = Math.floor(gx); const j = Math.floor(gz);
    const fx = gx - i; const fz = gz - j;
    const g = this.terrainGrid;
    const stride = segX + 1;
    const h00 = g[j * stride + i] ?? 0;
    const h10 = g[j * stride + i + 1] ?? h00;
    const h01 = g[(j + 1) * stride + i] ?? h00;
    const h11 = g[(j + 1) * stride + i + 1] ?? h00;
    // PlaneGeometry-Dreiecke: (00,10,01) und (10,11,01)
    if (fx + fz <= 1) return h00 + (h10 - h00) * fx + (h01 - h00) * fz;
    return h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
  }
  private registerFootprint(x: number, z: number, w: number, d: number, rot: number) {
    this.buildingFootprints.push({ x, z, hw: w / 2, hd: d / 2, rot });
  }
  /**
   * Stufe 26: Haus-Platzierung pr√ºfen ‚Äì keine √úberlappung mit anderen
   * Geb√§uden/Berufshaus-Grundst√ºcken (SAT-Test), kein Wasser/Flussbett
   * unter den Ecken, kein extremer Hang. Deterministisch.
   */
  private placementOk(x: number, z: number, w: number, d: number, rot: number, margin = 0.7): boolean {
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    let minH = Infinity;
    let maxH = -Infinity;
    for (const [lx, lz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2],
      [0, -d / 2], [0, d / 2], [-w / 2, 0], [w / 2, 0], [0, 0]] as const) {
      const wx = x + lx * cos + lz * sin;
      const wz = z - lx * sin + lz * cos;
      const h = terrainHeight(wx, wz);
      minH = Math.min(minH, h);
      maxH = Math.max(maxH, h);
      if (distToRiverOld(wx, wz) < 5.2) return false; // Flussbett + B√∂schung frei
    }
    if (minH < -0.12) return false; // Wasser unter einer Ecke
    if (maxH - minH > 3.0) return false; // zu steiler Hang (Haus versinkt/schwebt)
    const rects: { x: number; z: number; hw: number; hd: number; rot: number }[] = [
      ...this.buildingFootprints,
      // Berufshaus-H√§user (max. Stufe) auch vor deren Registrierung meiden
      ...CRAFT_PLOTS_RAW.map((pl) => ({ x: pl.x, z: pl.z + 1.5, hw: 7.6, hd: 6.5, rot: 0 })),
    ];
    const cand = { x, z, hw: w / 2 + margin, hd: d / 2 + margin, rot };
    const cornersOf = (r: typeof cand): [number, number][] => {
      const c = Math.cos(r.rot);
      const sn = Math.sin(r.rot);
      return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sz]) => {
        const lx = sx * r.hw;
        const lz = sz * r.hd;
        return [r.x + lx * c + lz * sn, r.z - lx * sn + lz * c] as [number, number];
      });
    };
    const candCorners = cornersOf(cand);
    for (const r of rects) {
      if (Math.hypot(x - r.x, z - r.z) > Math.max(w, d) + Math.max(r.hw, r.hd) * 2 + 4) continue;
      const other = cornersOf(r);
      const axes: [number, number][] = [
        [Math.cos(rot), -Math.sin(rot)], [Math.sin(rot), Math.cos(rot)],
        [Math.cos(r.rot), -Math.sin(r.rot)], [Math.sin(r.rot), Math.cos(r.rot)],
      ];
      let separated = false;
      for (const [ax, az] of axes) {
        const pa = candCorners.map(([px, pz]) => px * ax + pz * az);
        const pb = other.map(([px, pz]) => px * ax + pz * az);
        if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) {
          separated = true;
          break;
        }
      }
      if (!separated) return false;
    }
    return true;
  }
  /** N√§chsten g√ºltigen Platz in deterministischen Ringen suchen (oder null). */
  private findPlacement(
    x: number, z: number, w: number, d: number, rot: number, maxRing = 19, margin = 0.7,
  ): [number, number] | null {
    if (this.placementOk(x, z, w, d, rot, margin)) return [x, z];
    const startAngle = seededRng(x, z, 26)() * Math.PI * 2;
    for (const r of [3, 5, 8, 11, 15, 19]) {
      if (r > maxRing) break;
      for (let i = 0; i < 16; i++) {
        const a = startAngle + (i / 16) * Math.PI * 2;
        const nx = x + Math.sin(a) * r;
        const nz = z + Math.cos(a) * r;
        if (this.placementOk(nx, nz, w, d, rot, margin)) return [nx, nz];
      }
    }
    return null;
  }
  isClearOfBuildings(x: number, z: number, margin: number): boolean {
    for (const b of this.buildingFootprints) {
      const dx = x - b.x; const dz = z - b.z;
      if (Math.hypot(dx, dz) > Math.max(b.hw, b.hd) + margin + 2) continue;
      const cos = Math.cos(b.rot); const sin = Math.sin(b.rot);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= b.hw + margin && Math.abs(lz) <= b.hd + margin) return false;
    }
    return true;
  }
  /** Stufe 20: Reine Gel√§ndeh√∂he (sichtbares Mesh) unter den F√º√üen. */
  terrainGroundY(x: number, z: number): number {
    if (x > INSTANCE_X) return 0;
    return Math.max(
      this.terrainMeshHeight(x, z),
      this.terrainMeshHeight(x + 0.38, z), this.terrainMeshHeight(x - 0.38, z),
      this.terrainMeshHeight(x, z + 0.38), this.terrainMeshHeight(x, z - 0.38),
    );
  }
  private addFloor(x: number, z: number, w: number, d: number, rot: number, y: number) {
    this.floors.push({ x, z, hw: w / 2, hd: d / 2, rot, y, scaled: this.floorPreScaled || undefined });
  }
  /**
   * Echte Bodenh√∂he an einer Position: Gel√§nde bzw. h√∂chste begehbare
   * Fl√§che, die von der aktuellen H√∂he aus per Stufe erreichbar ist
   * (max. 0,65 m hoch). Verhindert Einsinken in B√∂den/Kais/Teppiche.
   */
  groundHeightAt(x: number, z: number, currentY = Number.POSITIVE_INFINITY): number {
    // Stufe 20: Exakte H√∂he der sichtbaren Gel√§nde-Dreiecke unter den
    // F√º√üen (Mitte + Fu√ürand), OHNE Deckel. Der fr√ºhere +0,16-m-Deckel
    // lie√ü die F√º√üe an H√§ngen/Plateau-Kanten ins Mesh einsinken, weil
    // die gerenderte Fl√§che dort √ºber der analytischen H√∂he liegt.
    let ground = this.terrainGroundY(x, z);
    for (const f of this.floors) {
      if (f.y <= ground || f.y > currentY + 0.65) continue;
      const dx = x - f.x;
      const dz = z - f.z;
      if (Math.abs(dx) > f.hw + Math.abs(dz) || Math.abs(dz) > f.hd + Math.abs(dx)) {
        if (Math.hypot(dx, dz) > Math.max(f.hw, f.hd) + 0.5) continue;
      }
      const cos = Math.cos(f.rot);
      const sin = Math.sin(f.rot);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= f.hw && Math.abs(lz) <= f.hd) ground = f.y;
    }
    return ground;
  }
  // Spielerhaus: T√ºrfl√ºgel (animiert), Dach (wird innen ausgeblendet),
  // Einrichtung (wird aus dem Spielstand aufgebaut), Statuslampe & Schilder.
  private houseDoor: THREE.Group | null = null;
  private houseInterior: THREE.Group | null = null;
  // Stufe 42/49: Haus & Lager wachsen zusammen. Stufe 49 (Rainer):
  // Der Innenraum wird je Ausbaustufe EXAKT neu gebaut (W√§nde, Boden,
  // Decke, M√∂bel und Kollisionen in denselben Ma√üen, b√ºndig aufeinander)
  // statt die ganze Gruppe zu skalieren ‚Äì das Skalieren lie√ü W√§nde,
  // Schilder und platzierte M√∂bel versetzt stehen und erzeugte
  // unsichtbare W√§nde, die nicht zur sichtbaren Wand passten.
  private houseInstanceGroup: THREE.Group | null = null;
  private houseInstanceColliders: Collider[] = [];
  private houseInstanceFloor: { x: number; z: number; hw: number; hd: number; rot: number; y: number; scaled?: boolean } | null = null;
  private houseInstanceSpots: { pos: THREE.Vector3 }[] = [];
  private houseInstanceBuiltStage = -1;
  private houseInteriorBuiltStage = -1;
  private houseAnnex: THREE.Group | null = null;
  private houseStageSign: THREE.Sprite | null = null;
  private houseLamp: THREE.Mesh | null = null;
  private houseSignOwned: THREE.Group | null = null;
  private houseSignSale: THREE.Group | null = null;
  private houseDoorAngle = 0;
  private transitioning = false;
  private pendingTransition: {
    phase: "out" | "in";
    at: number;
    x: number;
    z: number;
    yaw: number;
    done?: () => void;
  } | null = null;
  /** Direkt begehbare NPC-H√§user (keine Instanz): Dach wird innen ausgeblendet. */
  private enterableHouses: { x: number; z: number; rot: number; w: number; d: number; roof: THREE.Group }[] = [];
  /** Letzte Mausposition (Client-Koordinaten) f√ºr den Fallback-Modus. */
  private lastMouseX: number | null = null;
  private lastMouseY: number | null = null;
  /** Wir haben den Pointer Lock selbst beendet ‚Äì Change-Event ignorieren. */
  private expectLockExit = false;

  private sun = new THREE.DirectionalLight(0xfff2d8, 2.6);
  private hemi = new THREE.HemisphereLight(0xbfd9e8, 0x3d4a33, 0.9);
  private rain: THREE.Points | null = null;
  private stars: THREE.Points | null = null;
  private clouds: THREE.Group[] = [];
  private water: THREE.Mesh | null = null;
  private lake: THREE.Mesh | null = null;
  private torchLights: THREE.PointLight[] = [];
  private weatherUntil = 320;
  private baseWeather = "Klar";
  private chatTimer = 18;
  private ambientTimer = 6;
  private shake = 0;
  // Stufe 14: FPS-Messung + automatische Qualit√§t (gegen Ruckler)
  fps = 60;
  private fpsFrames = 0;
  private fpsTime = 0;
  private gpuRendererName = "";
  private softwareRenderer = false;
  /** Stufe 38: nur noch WebGL (Einstellung bleibt f√ºr Kompatibilit√§t). */
  private rendererSetting: "webgl" = "webgl";
  rendererBackend: "WebGL" | "‚Ä¶" = "‚Ä¶";
  private lastDrawCalls = 0;
  private lastTriangles = 0;
  private renderErrorCount = 0;
  private renderErrorLogAt = 0;
  private rendererReady = false;
  private frameMsEma = 16;
  private updateMsEma = 0;
  private profEma: Record<string, number> = {}; // v5.3.2 Sektions-Profiling
  private prof(name: string, fn: () => void) { const t = performance.now(); fn(); const d = performance.now() - t; this.profEma[name] = (this.profEma[name] ?? d) * 0.95 + d * 0.05; }
  profSummary() { return Object.entries(this.profEma).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k}=${v.toFixed(2)}`).join(' '); }
  private renderMsEma = 0;
  private fpsLogAt = 0;
  private fpsWindowMin = 999;
  private fpsWindowSum = 0;
  private fpsWindowN = 0;
  private longFrameLogAt = 0;
  private longFramesSuppressed = 0;
  private terrainMesh: THREE.Mesh | null = null;
  private vegAllowed = true;
  private shaftsAllowed = true;
  private perfStats = { instancedMeshes: 0, instancedChunks: 0, chunkedInstances: 0, staticCullObjects: 0, sceneObjects: 0, mergedMeshes: 0, mergedChunks: 0, mergedTriangles: 0 };
  private appliedQualitySig = "";
  private plateMarkCount = -1;
  // Stufe 28.2: wiederverwendete Temps (keine Allokation pro Frame)
  private skyTmp = new THREE.Color();
  private skyTmp2 = new THREE.Color();
  private vecTmp = new THREE.Vector3();
  private shaftMats: THREE.MeshBasicMaterial[] | null = null;
  private cloudMats: THREE.MeshStandardMaterial[] | null = null;
  private chestLooted = false;
  private secretLooted = false;
  private chestLids = new Map<string, THREE.Group>();
  private openingChests: { lid: THREE.Group; t: number }[] = [];
  // ‚îÄ‚îÄ Stufe 3: Dungeon-Lauf, Gruppe, Mechaniken, PvP ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  private dungeonRun: {
    def: DungeonDef;
    difficulty: DungeonDifficulty;
    stage: number; // 0 Raum1, 1 Zwischenboss, 2 Runen, 3 Endboss, 4 fertig
    runes: number;
    checkpoint: { x: number; z: number };
    /** Stufe 49: Wo der Spieler reingegangen ist ‚Äì Ziel des End-Teleporters. */
    returnTo: { x: number; z: number; label: string };
    rewarded: boolean;
    startedAt: number;
    mutationId?: string;
    mutationName?: string;
    mutationTier?: number;
    affixIds?: string[];
    affixNames?: string[];
  } | null = null;
  // ‚îÄ‚îÄ Stufe 7: Raid ‚ÄûThron der Leere‚Äú ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  inRaid = false;
  private raidRun: {
    def: RaidDef;
    stage: number; // 0 Trash, 1 Boss1, 2 Trash, 3 Boss2 (Runen), 4 Boss3, 5 fertig
    runes: number;
    checkpoint: { x: number; z: number };
    returnTo: { x: number; z: number; label: string };
    rewarded: boolean;
    startedAt: number;
  } | null = null;
  private raidGates: { raidId: string; stage: number; mesh: THREE.Mesh }[] = [];
  private raidRunes: { raidId: string; index: number; mesh: THREE.Mesh; lit: boolean }[] = [];
  private dungeonGates: { dungeonId: DungeonId; stage: number; mesh: THREE.Mesh }[] = [];
  private dungeonRunes: { dungeonId: DungeonId; index: number; mesh: THREE.Mesh; lit: boolean }[] = [];
  private dungeonTraps: { dungeonId: DungeonId; x: number; z: number; r: number; kind: string; nextAt: number }[] = [];
  /** Stufe 16: sichtbare echte Mitspieler (Positionen vom Server, Interpolation hier). */
  private remotePlayers = new Map<string, {
    group: THREE.Group; limbs: Limbs; name: string; level: number;
    targetX: number; targetZ: number; targetYaw: number;
    gaitPhase: number; lastSeenAt: number;
  }>();
  /** Anzahl aktuell sichtbarer echter Mitspieler (f√ºr HUD/Online-Men√º). */
  remotePlayerCount = 0;
  remotePlayerNames: string[] = [];
  private party: {
    name: string; role: "Tank" | "Heiler" | "DPS";
    group: THREE.Group; hp: number; maxHp: number; cd: number; healCd: number;
    /** Stufe 16: Gliedma√üen + Waffe f√ºr sichtbare Angriffe, Schwung-Zeit, Gangphase. */
    limbs?: Limbs; weapon?: WeaponId; swingUntil?: number; gaitPhase?: number;
    /** Stufe 17: Kampf-KI ‚Äì Ziel, Spott-Cooldown, Ausweich-Phase, K.-o.-Zeit. */
    target?: Enemy | null; tauntCd?: number; strafeSeed?: number; downedUntil?: number;
    /** Stufe 22: A*-Wegfindung ‚Äì Wegpunkt-Liste um W√§nde durch T√ºren,
     *  Ziel/Repath-Zeit f√ºr den Cache, Feststeck-Erkennung mit Teleport. */
    navPath?: { x: number; z: number }[]; navGoalX?: number; navGoalZ?: number;
    navRepathAt?: number; stuckT?: number; stuckX?: number; stuckZ?: number;
  }[] = [];
  /** Stufe 17: Quest-Marker-Aktualisierung (alle 0,5 s neu bewerten). */
  private questMarkerTimer = 0;
  /** Stufe 17: Gruppe wurde f√ºr einen Weltboss gerufen (danach wieder gehen). */
  private worldBossParty = false;
  private telegraphs: {
    mesh: THREE.Mesh; x: number; z: number; r: number; at: number; dmg: number; color: string; name: string;
  }[] = [];
  private duelState: { enemy: Enemy; startsAt: number } | null = null;
  // Stufe 13: Arena (1v1/3v3/5v5 + Duell-Turnier), Belagerungsger√§te
  private arenaState: { modeId: string; teamSize: number; enemies: Enemy[]; startsAt: number; tournament: boolean } | null = null;
  private siegeGroup: THREE.Group | null = null;
  private siegeShotAt = 0;
  private outpost: {
    score: number; enemyScore: number; wave: number;
    points: { name: string; x: number; z: number; owner: "neutral" | "player" | "enemy"; progress: number; mesh: THREE.Mesh }[];
  } | null = null;
  private pvpSpawnTimer = 0;
  /** Verz√∂gerte Aktionen √ºber die Spielschleife (statt Timer, die Browser drosseln). */
  private scheduled: { at: number; fn: () => void }[] = [];
  private schedule(delaySeconds: number, fn: () => void) {
    this.scheduled.push({ at: this.now + delaySeconds, fn });
  }
  private audio: AudioContext | null = null;
  private musicTimer = 0;
  private visitedZones = new Set<string>();
  /** Stufe 41: letzte Entdeckungszelle (Karte aufdecken, gedrosselt). */
  private lastDiscoveryKey = "";
  // ‚îÄ‚îÄ Stufe 6: Reittier, Welt-Events, Wildleben, Grafik/Sound ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  // Stufe 10: Begleiter/Haustier
  private companionGroup: THREE.Group | null = null;
  private companionLegs: THREE.Group[] = [];
  private companionWings: THREE.Group[] = [];
  private companionTail: THREE.Group | null = null;
  private companionHead: THREE.Group | null = null;
  private companionPhase = 0;
  private companionAttackAt = 0;
  private companionLungeUntil = 0;
  private craftAnimUntil = 0;
  private mountGroup: THREE.Group | null = null;
  private mountLegs: THREE.Group[] = [];
  private mountTail: THREE.Group | null = null;
  private mountHead: THREE.Group | null = null;
  private gallopPhase = 0;
  private hoofTimer = 0;
  // Stufe 11: Reitrennen (Kontrollpunkte, Zeit, Belohnung)
  raceHud: { title: string; checkpoint: number; total: number; seconds: number; label: string; place?: number } | null = null;
  private raceFloorAdded = false;
  // Stufe 47 (Rainer): Charakter zur√ºcksetzen ‚Äì sichere Weg-Historie,
  // damit ‚Äû10 m zur√ºck‚Äú auf echtem, freiem Boden landet.
  private safeTrail: { x: number; y: number; z: number; rot: number; at: number }[] = [];
  private safeTrailAt = 0;
  private resetAt = -999;
  private stuckCheck: { x: number; z: number; at: number } | null = null;
  private stuckHintAt = -999;
  private race: {
    defId: string; name: string; targetSeconds: number; gold: number; xp: number;
    points: { x: number; z: number; label: string }[]; idx: number; startedAt: number;
    markers: THREE.Group[]; group: THREE.Group;
    returnPos: { x: number; z: number };
    npcs: { name: string; group: THREE.Group; legs: THREE.Group[]; idx: number; speed: number; finishedAt: number }[];
    dismountSince: number; warnedDismount: boolean;
  } | null = null;
  private worldEvent: {
    id: string; kind: "combat" | "escort" | "invasion" | "fishing" | "crafting" | "seasonal";
    title: string; desc: string; x: number; z: number;
    enemies: Enemy[]; endsAt: number; rewardGold: number; rewardXp: number;
    progress: number; target: number; wave: number; maxWaves: number;
    wagon: THREE.Group | null; route: { x: number; z: number }[]; routeIdx: number;
    spawnType: EnemyType; spawnName: string; level: number; nextWaveAt: number;
    wagonCollider: Collider | null;
  } | null = null;
  private guildHallDynamic: THREE.Group | null = null;
  private nextWorldEventAt = 75; // erstes Event kurz nach Spielstart
  private wildlife: {
    kind: string;
    group: THREE.Group; home: THREE.Vector3; target: THREE.Vector3;
    waitUntil: number; phase: number; head: THREE.Group | null; legs: THREE.Group[];
  }[] = [];
  private birds: { group: THREE.Group; cx: number; cz: number; r: number; h: number; speed: number; phase: number; wingL: THREE.Mesh; wingR: THREE.Mesh }[] = [];
  private ships: { group: THREE.Group; baseY: number; phase: number }[] = [];
  private extraVeg: THREE.Group | null = null;
  /** Stufe 52: dichte Wiesen/Blumen/Farne (auf Grafik ‚Äûniedrig‚Äú ausgeblendet). */
  private landscapeDetail: THREE.Group | null = null;
  /** Stufe 52: Schornsteinrauch als ein Punkte-System (kein Sprite je Haus). */
  private chimneySmoke: THREE.Points | null = null;
  private chimneySmokeBase: { x: number; y: number; z: number; phase: number }[] = [];
  /** Stufe 52: ferne Bergkette am Horizont (Material wird Tag/Nacht get√∂nt).
   *  Stufe 56: Die Kette wandert wie Himmel/Sterne mit dem Spieler
   *  (Horizont-Ring), statt fest in der Welt zu stehen ‚Äì sonst stehen
   *  die grauen Bergkegel nach der Welt-Vergr√∂√üerung (Stufe 54/55)
   *  mitten in den Nord-/Ostlanden und verdecken als riesige graue
   *  Fl√§chen die Welt (Rainers Screenshot). */
  private distantPeaksMat: THREE.MeshBasicMaterial | null = null;
  private distantPeaks: THREE.Mesh | null = null;
  private lightShafts: THREE.Group | null = null;
  private leafFall: THREE.Points | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private animated: THREE.Object3D[] = [];
  private frame = 0;

  constructor(canvas: HTMLCanvasElement, state: GameState, hooks: Hooks) {
    this.canvas = canvas;
    this.state = state;
    this.hooks = hooks;
    installDebugLog();
    // Stufe 36/38: WebGPU komplett raus (Ronny, Freeze + 38-s-Compile).
    // Immer klassischer WebGLRenderer, alte gespeicherte Wahl
    // auto/webgpu wird auf webgl migriert. Synchron, kein init().
    try { window.localStorage.setItem("auralis-renderer-v1", "webgl"); } catch { /* ignorieren */ }
    if (state.settings) state.settings.renderer = "webgl";
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas, antialias: true, powerPreference: "high-performance",
      });
    } catch (err) {
      debugLog("GPU", `WebGLRenderer konnte nicht erstellt werden: ${err instanceof Error ? err.message : String(err)}`);
      this.hooks.toast("Grafik konnte nicht gestartet werden ‚Äì bitte Seite neu laden.", "#ef9a9a");
      throw err;
    }
    this.rendererBackend = "WebGL";
    this.rendererReady = true;
    debugLog("GPU", "Renderer=WebGL (klassischer WebGLRenderer, Stufe 38)");
    {
      // Software-Renderer (z. B. Testumgebung) erkennen und Qualit√§t senken;
      // auf einer echten Grafikkarte bleibt alles auf hoch. Direkt aus dem
      // echten Kontext (kein Wegwerf-Kontext mehr n√∂tig).
      try {
        const gl = this.renderer.getContext();
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        this.gpuRendererName = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
        this.softwareRenderer = /swiftshader|software|llvmpipe/i.test(this.gpuRendererName);
        this.lowPower = this.softwareRenderer;
      } catch {
        this.lowPower = false;
      }
      if (this.gpuRendererName)
        debugLog("GPU", `Renderer: ${this.gpuRendererName}${this.softwareRenderer ? " ‚Äì WARNUNG: Software-Renderer (SwiftShader/llvmpipe), keine echte Grafikkarte aktiv!" : ""}`);
    }
    canvas.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      debugLog("WEBGL", "WebGL-Kontext verloren (GPU-Treiber/Reset?)");
    });
    canvas.addEventListener("webglcontextrestored", () => {
      debugLog("WEBGL", "WebGL-Kontext wiederhergestellt");
    });
    // Stufe 28.2: Start-PixelRatio gedeckelt (applySettings setzt gleich
    // danach den echten Wert inkl. Pixel-Budget).
    this.renderer.setPixelRatio(this.lowPower ? 0.4 : Math.min(Math.max(window.devicePixelRatio, 1.25), 1.5));
    this.renderer.shadowMap.enabled = !this.lowPower;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // Stufe 38: Schatten nur auf Anforderung (perfTick setzt needsUpdate
    // im Takt). Klassischer Renderer: renderer.shadowMap.autoUpdate=false
    // + needsUpdate=true rendert genau einen Schatten-Pass; zus√§tzlich
    // sun.shadow.autoUpdate=false/needsUpdate (applySettings/perfTick).
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.1, 900);
    this.scene.fog = new THREE.Fog(0xa8c4c9, 70, 340);
    this.bindInput();
    this.resize();
    this.stamina = maxStamina(state);
    // v4.8.2 (Ronny): Map NICHT beim Spielstart durchladen. Hauptmen√º
    // sofort (nur Held + Vorschau-B√ºhne), Weltbau erst in startGame()
    // nach Charakter- + Serverwahl (ensureWorldBuilt). Editor wie bisher
    // sofort komplett, sonst h√§tte er keine Welt zum Bearbeiten.
    this.inUndergroundCity = this.isInUndergroundCity(state.pos.x, state.pos.z);
    if (this.editorAppMode) this.ensureWorldBuilt();
    else this.buildMenuStage();
  }

  /** v4.8.2: Nur Men√º-Vorschau (Licht, Held, B√ºhne) ‚Äì kein Weltbau. */
  private buildMenuStage() {
    if (this.menuStageBuilt) return;
    this.menuStageBuilt = true;
    this.scene.background = new THREE.Color(0x9fc6d8);
    this.sun.castShadow = !this.lowPower;
    this.sun.position.set(40, 70, 25);
    this.scene.add(this.sun, this.sun.target, this.hemi);
    this.buildPlayer();
    this.buildPreviewStage();
    this.setPreviewMode(true, "right", true);
    debugLog("LADEN", "Hauptmen√º bereit (nur Vorschau-B√ºhne) ‚Äì Weltbau startet erst beim Betreten.");
  }

  /** v4.8.2: Weltbau genau einmal starten (Beitritt oder Editor). */
  ensureWorldBuilt(): Promise<void> {
    if (!this.buildPromise) {
      this.worldBuildStarted = true;
      debugLog("LADEN", "Weltbau gestartet (Charakter + Server gew√§hlt).");
      this.buildPromise = this.buildWorldAsync();
      void this.buildPromise.catch((err) => {
        this.worldLoadError = err instanceof Error ? err.message : String(err);
        this.logEngineError("Weltbau", err);
        try { window.dispatchEvent(new CustomEvent("auralis-world-error", { detail: { message: this.worldLoadError } })); } catch { /* egal */ }
      });
    }
    return this.buildPromise;
  }

  /** v4.8.2 (Ronny): Keine Fade-in-Kamerafahrt mehr ‚Äì Kamera steht beim
   *  Betreten sofort hinter dem Spieler statt von der B√ºhne herzufliegen. */
  snapCameraToPlayer() {
    const target = this.player.position.clone().add(new THREE.Vector3(0, this.mounted ? 2.9 : 1.9, 0));
    const dist = this.camDist + (this.mounted ? 2.4 : 0);
    this.camDistSmooth = dist;
    this.camera.position.set(
      target.x + Math.sin(this.yaw) * Math.cos(this.pitch) * dist,
      target.y + Math.sin(this.pitch) * dist,
      target.z + Math.cos(this.yaw) * Math.cos(this.pitch) * dist,
    );
    this.camera.lookAt(target.clone().add(this.facing().multiplyScalar(2.2)));
  }

  /** Vorschau-B√ºhne an/aus: Held steht auf freiem Podest, Kamera fest darauf. */
  setPreviewMode(on: boolean, side: "right" | "left" = "right", wide = false) {
    this.previewSide = side;
    this.previewWide = wide;
    if (on) {
      this.previewMode = true;
      this.previewYaw = 0;
      this.previewDist = wide ? 14 : 5.0;
      this.mounted = false;
      this.player.position.set(PREVIEW_STAGE.x, 0.27, PREVIEW_STAGE.z);
      this.player.rotation.y = 0;
      this.vel.set(0, 0, 0);
    } else if (this.previewMode) {
      this.previewMode = false;
      const p = this.state.pos;
      this.inUndergroundCity = this.isInUndergroundCity(p.x, p.z);
      this.player.position.set(p.x, this.groundHeightAt(p.x, p.z) + 0.03, p.z);
      this.vel.set(0, 0, 0);
    }
  }

  /** Freie B√ºhne f√ºr Charaktererstellung & Barbier ‚Äì nichts verdeckt den Helden. */
  private buildPreviewStage() {
    const cx = PREVIEW_STAGE.x;
    const cz = PREVIEW_STAGE.z;
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    this.scene.add(g);
    // Gro√üer Steinboden + Podest
    const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 36), mat(0x3d4a42, 0.95));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    g.add(ground);
    const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 0.26, 28), mat(0x6a5a48, 0.85));
    podium.position.y = 0.13;
    podium.castShadow = true;
    podium.receiveShadow = true;
    g.add(podium);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.05, 8, 40),
      new THREE.MeshStandardMaterial({ color: 0xc9a24b, emissive: 0x8a6a24, emissiveIntensity: 0.8, roughness: 0.4, metalness: 0.6 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.27;
    g.add(ring);
    this.addFloor(cx, cz, 5, 5, 0, 0.26);
    // Hintergrund: S√§ulen + Banner weit hinter dem Helden (nie zwischen Kamera & Held)
    for (const px of [-10.5, 10.5]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 7.5, 12), mat(0x8a7a66, 0.9));
      pillar.position.set(px, 3.75, -11);
      pillar.castShadow = true;
      g.add(pillar);
      const capital = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.5, 1.7), mat(0xc9a24b, 0.5, 0.5));
      capital.position.set(px, 7.6, -11);
      g.add(capital);
      const banner = new THREE.Mesh(
        new THREE.PlaneGeometry(1.7, 4.4),
        new THREE.MeshStandardMaterial({ color: 0x2a6b5e, side: THREE.DoubleSide, roughness: 0.92 }),
      );
      banner.position.set(px, 4.6, -10.3);
      g.add(banner);
      // Feuerschalen seitlich hinten
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.3, 0.5, 10), mat(0x4a3520, 0.7, 0.4));
      bowl.position.set(px * 0.62, 1.15, -5.2);
      g.add(bowl);
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.0, 8), mat(0x3a2c1c, 0.8));
      stand.position.set(px * 0.62, 0.5, -5.2);
      g.add(stand);
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xff8f3c, emissive: 0xff5722, emissiveIntensity: 2.4, roughness: 0.6 }),
      );
      flame.position.set(px * 0.62, 1.55, -5.2);
      flame.scale.y = 1.5;
      g.add(flame);
    }
    const arch = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.7, 1.1), mat(0x8a7a66, 0.9));
    arch.position.set(0, 8.05, -11);
    arch.castShadow = true;
    g.add(arch);
    // Studio-Licht: warmes Hauptlicht von vorn, k√ºhles F√ºlllicht von der Seite
    const key = new THREE.PointLight(0xffe2b0, 90, 30, 1.6);
    key.position.set(3.5, 4.5, 6.5);
    g.add(key);
    const fill = new THREE.PointLight(0xbcd8ff, 45, 28, 1.6);
    fill.position.set(-5.5, 3.2, 4.5);
    g.add(fill);
    const rim = new THREE.PointLight(0xffc98a, 35, 24, 1.7);
    rim.position.set(0, 4.2, -6);
    g.add(rim);
  }

  // ‚îÄ‚îÄ Weltaufbau ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
  private addBox(
    parent: THREE.Object3D,
    w: number, h: number, d: number,
    x: number, y: number, z: number,
    color: number, rough = 0.85, metal = 0,
  ): THREE.Mesh {
    const m = new THREE.Mesh(boxGeometry(w, h, d), mat(color, rough, metal));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  private addBoxCollider(x: number, z: number, w: number, d: number, rot = 0, active?: () => boolean, height?: number) {
    // Stufe 16: Oberkante f√ºr Sichtlinien (Sch√ºsse/Zauber durch W√§nde).
    // Ohne Angabe gesch√§tzt: lange d√ºnne Box = Wand, gro√üe Box = Geb√§ude,
    // kleine Box = Tisch/Fass (dar√ºber kann man schie√üen).
    const base = x > INSTANCE_X ? 0 : terrainHeight(x, z);
    const est = height ?? (Math.min(w, d) <= 0.65 && Math.max(w, d) >= 2 ? 4.2
      : w * d >= 9 ? 5.5
      : w * d >= 3.5 ? 1.6
      : 1.15);
    this.colliders.push({ kind: "box", x, z, hw: w / 2, hd: d / 2, rot, active, top: base + est, base });
  }

  private addCircleCollider(x: number, z: number, r: number, active?: () => boolean, height?: number) {
    const base = x > INSTANCE_X ? 0 : terrainHeight(x, z);
    const est = height ?? (r >= 0.75 ? 5.5 : r >= 0.4 ? 1.3 : 1.2);
    this.colliders.push({ kind: "circle", x, z, r, active, top: base + est, base });
  }

  /**
   * Stufe 16: Sichtlinie zwischen zwei Punkten ‚Äì blockiert, wenn die Strecke
   * eine Wand/ein Geb√§ude/einen Baum unterhalb seiner Oberkante kreuzt.
   * Verhindert Sch√ºsse und Zauber durch Dungeon-W√§nde, Tore und Etagen.
   */
  hasLineOfSight(from: THREE.Vector3, to: THREE.Vector3): boolean {
    return this.segmentBlockedAt(from, to) === null;
  }

  /** Erster Trefferpunkt einer Strecke an einem Hindernis oder null. */
  private segmentBlockedAt(from: THREE.Vector3, to: THREE.Vector3): THREE.Vector3 | null {
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const len2 = dx * dx + dz * dz;
    if (len2 < 0.0001) return null;
    let bestT = Infinity;
    for (const c of this.colliders) {
      if (c.active && !c.active()) continue;
      const reach = (c.kind === "circle" ? c.r : Math.hypot(c.hw, c.hd)) + 0.1;
      // Grober Abstandstest: Mittelpunkt zur Strecke
      const tMid = Math.max(0, Math.min(1, ((c.x - from.x) * dx + (c.z - from.z) * dz) / len2));
      const mx = from.x + dx * tMid - c.x;
      const mz = from.z + dz * tMid - c.z;
      if (mx * mx + mz * mz > reach * reach) continue;
      let tHit: number | null = null;
      if (c.kind === "circle") {
        const fx = from.x - c.x;
        const fz = from.z - c.z;
        const b = 2 * (fx * dx + fz * dz);
        const cc = fx * fx + fz * fz - c.r * c.r;
        const disc = b * b - 4 * len2 * cc;
        if (disc < 0) continue;
        const t = (-b - Math.sqrt(disc)) / (2 * len2);
        if (t > 0.001 && t < 0.999) tHit = t;
        else if (cc < 0) tHit = 0.001; // Start im Hindernis
      } else {
        // Strecke in den lokalen Raum der Box transformieren, Slab-Test
        const cos = Math.cos(c.rot);
        const sin = Math.sin(c.rot);
        const ox = from.x - c.x;
        const oz = from.z - c.z;
        const lox = ox * cos - oz * sin;
        const loz = ox * sin + oz * cos;
        const ldx = dx * cos - dz * sin;
        const ldz = dx * sin + dz * cos;
        let tMin = 0;
        let tMax = 1;
        let ok = true;
        for (const [o, d, half] of [[lox, ldx, c.hw], [loz, ldz, c.hd]] as [number, number, number][]) {
          if (Math.abs(d) < 0.00001) {
            if (Math.abs(o) > half) { ok = false; break; }
          } else {
            let t1 = (-half - o) / d;
            let t2 = (half - o) / d;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
            tMin = Math.max(tMin, t1);
            tMax = Math.min(tMax, t2);
            if (tMin > tMax) { ok = false; break; }
          }
        }
        if (!ok) continue;
        if (tMax > 0.001 && tMin < 0.999) tHit = Math.max(tMin, 0.001);
      }
      if (tHit === null || tHit >= bestT) continue;
      // H√∂he am Trefferpunkt: √ºber der Oberkante fliegt das Geschoss dr√ºber
      const yAt = from.y + (to.y - from.y) * tHit;
      const top = c.top ?? Number.POSITIVE_INFINITY;
      if (yAt < top - 0.05) bestT = tHit;
    }
    if (bestT === Infinity) return null;
    return new THREE.Vector3(
      from.x + dx * bestT,
      from.y + (to.y - from.y) * bestT,
      from.z + dz * bestT,
    );
  }

  resolveCollisions(pos: THREE.Vector3, radius: number) {
    resolveCollisions(this.colliders, pos, radius);
  }

  /** Steht die Spielfigur in der Innenraum-Instanz des eigenen Hauses? */
  isPlayerInHouse(): boolean {
    return this.inHouseInstance;
  }
  isPlayerInGuildHall(): boolean {
    return this.inGuildHall;
  }

  /**
   * Teleport mit Lade-/√úbergangseffekt (ausblenden, versetzen, einblenden).
   * Wird f√ºr die Haus-Instanz genutzt ‚Äì sp√§ter genauso f√ºr Dungeons.
   */
  private transitionTeleport(label: string, x: number, z: number, yaw: number, done?: () => void) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.clearKeys();
    this.hooks.onTransition?.(label);
    this.sound("chime");
    // √úber die Spielschleife gesteuert statt per Timer: l√§uft auch dann
    // zuverl√§ssig weiter, wenn der Browser Timer drosselt.
    this.pendingTransition = { phase: "out", at: performance.now() + 650, x, z, yaw, done };
  }

  private updateTransition() {
    const tr = this.pendingTransition;
    if (!tr || performance.now() < tr.at) return;
    if (tr.phase === "out") {
      this.yaw = tr.yaw;
      this.teleportTo(tr.x, tr.z);
      const f = this.facing();
      this.player.rotation.y = Math.atan2(f.x, f.z);
      tr.done?.();
      tr.phase = "in";
      tr.at = performance.now() + 550;
    } else {
      this.pendingTransition = null;
      this.transitioning = false;
      this.hooks.onTransition?.(null);
    }
  }

  /** Durch die offene Haust√ºr in die gro√üe Innenraum-Instanz. */
  enterHouseInstance() {
    if (!this.houseAccessFor(true) || this.inHouseInstance || this.inGuildHall || this.inDungeon || this.inRaid) return;
    const stageScale = houseStageDef(houseStageOf(this.state) || 1).interiorScale;
    this.transitionTeleport(
      "Betrete dein Haus ‚Ä¶",
      HOUSE_INSTANCE.x,
      HOUSE_INSTANCE.z + (HOUSE_INSTANCE.d / 2) * stageScale - 4.4,
      0,
      () => {
        this.inHouseInstance = true;
        this.hooks.toast("Willkommen zu Hause! Ausgang ist die T√ºr hinter dir (E).", "#ffe082");
      },
    );
  }

  /** Zur√ºck vor die Haust√ºr in die offene Welt. */
  exitHouseInstance() {
    if (!this.inHouseInstance) return;
    this.transitionTeleport(
      "Zur√ºck nach Grauwacht ‚Ä¶",
      PLAYER_HOUSE.doorX + 2.2,
      PLAYER_HOUSE.doorZ,
      -Math.PI / 2,
      () => {
        this.inHouseInstance = false;
      },
    );
  }

  /** Stufe 9: Gildenhalle betreten (Eingang in Grauwacht oder Gildenmen√º). */
  enterGuildHall() {
    if (this.inGuildHall) return;
    if (this.inDungeon || this.inRaid || this.inHouseInstance || this.duelState || this.outpost || this.warActive) {
      this.hooks.toast("Verlasse zuerst die laufende Instanz bzw. den PvP-Modus, bevor du die Gildenhalle betrittst.", "#ef9a9a");
      return;
    }
    if (!this.state.guild) {
      this.hooks.toast("Die Gildenhalle ist f√ºr Gildenmitglieder. Gr√ºnde eine Gilde oder tritt einer bei ‚Äì ich √∂ffne das Gildenmen√º.", "#ffe082");
      this.hooks.openPanel("fraktion");
      return;
    }
    this.mounted = false;
    this.syncGuildHallVisuals();
    this.transitionTeleport(
      `Betrete die Gildenhalle von ${this.state.guild} ‚Ä¶`,
      GUILD_HALL.x,
      GUILD_HALL.z + 12.5,
      0,
      () => {
        this.inGuildHall = true;
        this.state.guildHallVisits++;
        this.syncGuildHallVisuals();
        this.hooks.toast(`üè∞ Willkommen in der Gildenhalle von ${this.state.guild}! Bank links, Troph√§en rechts, Event-Tafel am Eingang. Mitglieder sind simuliert.`, "#ffe082");
        this.hooks.chat("System", `${this.state.name} betritt die Gildenhalle von ${this.state.guild}.`, "Gilde");
      },
    );
  }

  exitGuildHall() {
    if (!this.inGuildHall) return;
    this.transitionTeleport(
      "Zur√ºck nach Grauwacht ‚Ä¶",
      GUILD_HALL.entranceX + 3.5,
      GUILD_HALL.entranceZ,
      -Math.PI / 2,
      () => {
        this.inGuildHall = false;
        this.hooks.toast("Du stehst wieder vor der Gildenhalle in Grauwacht.", "#7fe7d2");
      },
    );
  }

  /** Stufe 51: Liegt eine Position in der Tiefenstadt (480 √ó 480 m)? */
  isInUndergroundCity(x: number, z: number): boolean {
    return Math.abs(x - UNDERGROUND_CITY.x) <= UNDERGROUND_CITY.w / 2
      && Math.abs(z - UNDERGROUND_CITY.z) <= UNDERGROUND_CITY.d / 2;
  }

  /** Stufe 51: Mit der Tiefenbahn vom Bahnhof Grauwacht in die Tiefenstadt. */
  enterUndergroundCity() {
    if (this.inUndergroundCity || this.transitioning) return;
    if (this.inDungeon || this.inRaid || this.inHouseInstance || this.inGuildHall || this.duelState || this.outpost || this.warActive || this.arenaState) {
      this.hooks.toast("Verlasse zuerst die laufende Instanz bzw. den PvP-Modus, bevor du in die Tiefenstadt f√§hrst.", "#ef9a9a");
      return;
    }
    this.mounted = false;
    this.transitionTeleport(
      "üöÇ Die Tiefenbahn f√§hrt durch den Berg in die Tiefenstadt ‚Ä¶",
      UNDERGROUND_CITY.x,
      UNDERGROUND_CITY.z + 175,
      0,
      () => {
        this.inUndergroundCity = true;
        this.questEvent("visit", "tiefenstadt");
        this.hooks.toast("üöÇ Willkommen in der Tiefenstadt ‚Äì der gr√∂√üten Stadt von Auralis (480 √ó 480 m, √ºber viermal so gro√ü wie Grauwacht)! Neutral: kein Kampf, alle Fraktionen gemeinsam. Norden: Meisterhallen mit allen Berufen. Osten: Markt. Westen: Wohnviertel. Mitte: Friedensplatz. Die Tiefenbahn-Stationen bringen dich durch die Stadt.", "#7fe7d2");
        this.hooks.chat("System", `${this.state.name} erreicht mit der Tiefenbahn die neutrale Tiefenstadt.`, "Stadt");
      },
    );
  }

  /** Stufe 51: Mit der Tiefenbahn zur√ºck nach Grauwacht. */
  exitUndergroundCity() {
    if (!this.inUndergroundCity || this.transitioning) return;
    this.mounted = false;
    this.transitionTeleport(
      "üöÇ Die Tiefenbahn f√§hrt zur√ºck nach Grauwacht ‚Ä¶",
      W(UNDERGROUND_CITY.stationX + 7),
      W(UNDERGROUND_CITY.stationZ - 6.2),
      -Math.PI / 2,
      () => {
        this.inUndergroundCity = false;
        this.hooks.toast("Du bist zur√ºck am Tiefenbahnhof von Grauwacht. Drau√üen sind die Fraktionen wieder feindlich ‚Äì pass auf dich auf!", "#7fe7d2");
      },
    );
  }

  /** Stufe 51: Tiefenbahn innerhalb der Stadt (Bahnhof/Zentrum/Berufe/Markt/Wohnen). */
  rideCityTrain(x: number, z: number, label: string) {
    if (!this.inUndergroundCity || this.transitioning) return;
    this.mounted = false;
    this.transitionTeleport(`üöÇ Tiefenbahn: ${label} ‚Ä¶`, x, z, 0, () => {
      this.inUndergroundCity = true;
    });
  }

  /** Banner, Wappen, Troph√§en und simulierte Mitglieder an den Spielstand angleichen. */
  syncGuildHallVisuals() {
    if (this.guildHallDynamic) {
      this.scene.remove(this.guildHallDynamic);
      this.guildHallDynamic = null;
    }
    const s = this.state;
    const g = new THREE.Group();
    g.position.set(GUILD_HALL.x, 0, GUILD_HALL.z);
    this.guildHallDynamic = g;
    const color = new THREE.Color(s.guildColor || "#c9a24b");
    const color2 = new THREE.Color(s.guildColor2 || "#e8dcc0");
    // Gro√üe Banner in Gildenfarbe an beiden L√§ngsw√§nden + Stirnwand.
    // Stufe 12: Muster in der zweiten Gildenfarbe (Streifen/Kreuz/Sonne/Zacken).
    const bannerAt = (x: number, z: number, ry: number) => {
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 4.6),
        new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.92 }),
      );
      cloth.position.set(x, 3.5, z);
      cloth.rotation.y = ry;
      cloth.castShadow = true;
      g.add(cloth);
      const pattern = new THREE.Group();
      pattern.position.set(x, 3.5, z);
      pattern.rotation.y = ry;
      const cloth2 = new THREE.MeshStandardMaterial({ color: color2, side: THREE.DoubleSide, roughness: 0.92 });
      const addPatch = (w: number, h: number, px: number, py: number) => {
        const patch = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cloth2);
        patch.position.set(px, py, 0.03);
        pattern.add(patch);
      };
      if (s.guildBanner === "kreuz") {
        addPatch(0.55, 4.6, 0, 0);
        addPatch(2.2, 0.55, 0, 0.6);
      } else if (s.guildBanner === "sonne") {
        const sun = new THREE.Mesh(new THREE.CircleGeometry(0.72, 20), cloth2);
        sun.position.set(0, 0.65, 0.03);
        pattern.add(sun);
        addPatch(2.2, 0.4, 0, -1.9);
      } else if (s.guildBanner === "zacken") {
        for (let i = 0; i < 4; i++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 4), cloth2);
          spike.position.set(-0.82 + i * 0.55, -1.85, 0.03);
          spike.rotation.z = Math.PI;
          pattern.add(spike);
        }
        addPatch(2.2, 0.35, 0, 1.95);
      } else {
        addPatch(2.2, 0.7, 0, 0.4);
        addPatch(2.2, 0.35, 0, -1.7);
      }
      g.add(pattern);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.18, 0.08), mat(0xc9a24b, 0.45, 0.65));
      trim.position.set(x, 5.85, z);
      trim.rotation.y = ry;
      g.add(trim);
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.34),
        new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xc9a24b, emissiveIntensity: 1.1, roughness: 0.25 }),
      );
      gem.position.set(x, 4.15, z);
      gem.scale.y = 1.5;
      g.add(gem);
    };
    for (const z of [-10, -2, 6]) {
      bannerAt(-GUILD_HALL.w / 2 + 0.55, z, Math.PI / 2);
      bannerAt(GUILD_HALL.w / 2 - 0.55, z, -Math.PI / 2);
    }
    bannerAt(-7, -GUILD_HALL.d / 2 + 0.55, 0);
    bannerAt(7, -GUILD_HALL.d / 2 + 0.55, 0);
    const title = nameSprite(
      s.guild ? `${s.guildEmblem} ${s.guild}` : "üè∞ Gildenhalle",
      s.guildColor || "#ffe9b0",
      1.35,
    );
    title.position.set(0, 6.4, -GUILD_HALL.d / 2 + 1.1);
    title.visible = true;
    g.add(title);
    // Troph√§en: leuchtende Pokale f√ºr echte Fortschritte des Charakters
    const trophyValues = [
      s.dungeonClears,
      s.raidClears,
      s.bossKills,
      s.guildWarWins,
      s.treasuresDug.length + s.viewpointsFound.length,
      s.eventsCompleted,
    ];
    trophyValues.forEach((value, i) => {
      if (value <= 0) return;
      const x = GUILD_HALL.w / 2 - 2.2;
      const z = -11 + i * 3.6;
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.2, 0.85, 10),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, emissive: 0x8a6a24, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.8 }),
      );
      cup.position.set(x, 1.65, z);
      cup.castShadow = true;
      g.add(cup);
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.2),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4, roughness: 0.2 }),
      );
      gem.position.set(x, 2.35, z);
      gem.scale.y = 1.5;
      g.add(gem);
    });
    const bankSign = nameSprite(`üè¶ Gildenbank ¬∑ ${s.guildBankGold} Gold`, "#ffe9b0", 0.95);
    bankSign.position.set(-GUILD_HALL.w / 2 + 3.4, 3.6, -8);
    bankSign.visible = true;
    g.add(bankSign);
    // Versammlungsplatz: simulierte Mitglieder um den langen Tisch
    const seats: [number, number, number][] = [
      [-4.2, -5.5, Math.PI / 2], [-4.2, -2, Math.PI / 2], [-4.2, 1.5, Math.PI / 2], [-4.2, 5, Math.PI / 2],
      [4.2, -5.5, -Math.PI / 2], [4.2, -2, -Math.PI / 2], [4.2, 1.5, -Math.PI / 2], [4.2, 5, -Math.PI / 2],
    ];
    s.guildMembers.slice(0, seats.length).forEach((member, i) => {
      const seat = seats[i]!;
      const hash = member.name.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 23);
      const female = ["Mirabel", "Liora", "Nyxara", "Elowen", "Runa"].includes(member.name);
      const parts = this.humanoid({
        skin: SKIN_TONES[hash % SKIN_TONES.length] ?? SKIN_TONES[0]!,
        cloth: color.getHex(),
        trim: 0xc9a24b,
        hairStyle: female ? 2 : hash % 4,
        hairColor: HAIR_COLORS[(hash >> 3) % HAIR_COLORS.length] ?? 0x2b1d12,
        female,
        faceShape: (hash >> 5) % 4,
        eyeColor: (hash >> 7) % EYE_COLORS.length,
        beard: female ? 0 : (hash >> 9) % 4,
        build: (hash >> 11) % 3,
        cape: color.getHex(),
        armor: member.role !== "Mitglied",
      });
      parts.group.position.set(seat[0], 0.08, seat[1]);
      parts.group.rotation.y = seat[2];
      const label = nameSprite(`${member.name} ¬∑ ${member.role} (simuliert)`, "#a5d6a7", 0.72);
      label.position.y = 2.72;
      parts.group.add(label);
      g.add(parts.group);
    });
    // Stufe 12: Ausgebaute R√§ume der Gildenhalle (Werkstatt/Bibliothek/Schatzkammer)
    const hallLevel = Math.max(0, Math.min(3, s.guildHallLevel ?? 0));
    if (hallLevel >= 1) {
      // Werkstatt-Raum: Werkbank, Amboss, Werkzeugregal (linke Wand hinten)
      const wx = -GUILD_HALL.w / 2 + 2.6;
      this.addBox(g, 3.4, 0.18, 1.3, wx, 1.0, 10.5, 0x6b4423);
      this.addBox(g, 3.2, 0.95, 1.1, wx, 0.48, 10.5, 0x4a3520);
      this.addBox(g, 1.1, 0.55, 0.5, wx - 0.8, 1.38, 10.5, 0x8a8f96, 0.3, 0.9);
      this.addBox(g, 0.12, 1.5, 0.12, wx + 0.9, 1.85, 10.5, 0xc9a24b, 0.4, 0.7);
      const sign = nameSprite("üî® Werkstatt-Raum", "#ffe9b0", 0.85);
      sign.position.set(wx, 3.1, 10.5);
      sign.visible = true;
      g.add(sign);
    }
    if (hallLevel >= 2) {
      // Bibliothek: B√ºcherregale mit bunten B√ºchern (rechte Wand hinten)
      const bx = GUILD_HALL.w / 2 - 1.6;
      const bookColors = [0xb84a32, 0x2a6b5e, 0x4a5a8a, 0xc9a24b, 0x7a3b5e];
      for (const bz of [8.5, 11.5]) {
        this.addBox(g, 0.7, 3.4, 2.6, bx, 1.7, bz, 0x4a3520);
        for (let shelf = 0; shelf < 4; shelf++)
          for (let b = 0; b < 6; b++)
            this.addBox(g, 0.4, 0.55, 0.3, bx - 0.25, 0.75 + shelf * 0.78, bz - 1.0 + b * 0.4, bookColors[(b + shelf) % bookColors.length]!);
      }
      const sign = nameSprite("üìö Bibliothek", "#ffe9b0", 0.85);
      sign.position.set(bx - 0.8, 3.9, 10);
      sign.visible = true;
      g.add(sign);
    }
    if (hallLevel >= 3) {
      // Schatzkammer: Goldtruhen und M√ºnzhaufen an der Stirnwand
      for (const cx of [-3.2, 0, 3.2]) {
        this.addBox(g, 1.7, 0.95, 1.1, cx, 0.48, -GUILD_HALL.d / 2 + 2.2, 0x6b4423);
        this.addBox(g, 1.75, 0.35, 1.15, cx, 1.1, -GUILD_HALL.d / 2 + 2.2, 0x8a6a3a);
        const gold = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 12, 8),
          new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0x8a6a24, emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.8 }),
        );
        gold.position.set(cx, 1.32, -GUILD_HALL.d / 2 + 2.2);
        gold.scale.y = 0.55;
        g.add(gold);
      }
      const sign = nameSprite("üí∞ Schatzkammer", "#ffe9b0", 0.9);
      sign.position.set(0, 3.0, -GUILD_HALL.d / 2 + 2.4);
      sign.visible = true;
      g.add(sign);
    }
    this.scene.add(g);
  }

  /**
   * Wer darf ins Spielerhaus? Eigent√ºmer immer; Besucher nur bei offener
   * T√ºr. Diese Regel nutzt sp√§ter der Multiplayer-Server f√ºr echte
   * Mitspieler ‚Äì in Stufe 1 gibt es noch keine Besucher.
   */
  houseAccessFor(isOwner: boolean): boolean {
    return isOwner ? this.state.house : this.state.house && this.state.houseOpen;
  }

  /** Haust√ºr √∂ffnen/schlie√üen (Status wird im Spielstand gespeichert). */
  setHouseOpen(open: boolean) {
    if (!this.state.house) return;
    this.state.houseOpen = open;
    // Stufe 12: Besucher-Regel mit der T√ºr synchron halten.
    this.state.houseVisitorRule = open
      ? (this.state.houseVisitorRule === "geschlossen" ? "offen" : this.state.houseVisitorRule)
      : "geschlossen";
    this.sound(open ? "chime" : "talk");
    this.hooks.toast(
      open
        ? "Haust√ºr ge√∂ffnet. Sp√§ter d√ºrfen Besucher im Multiplayer dein Haus besichtigen."
        : "Haust√ºr geschlossen. Niemand kommt herein.",
      open ? "#a5d6a7" : "#ffe082",
    );
    this.syncHouseVisuals();
  }

  /** T√ºr, Schilder, Lampe und Einrichtung an den Spielstand angleichen. */
  syncHouseVisuals(snapDoor = false) {
    if (snapDoor) this.houseDoorAngle = this.state.houseOpen ? -1.85 : 0;
    if (this.houseSignOwned) this.houseSignOwned.visible = this.state.house;
    if (this.houseSignSale) this.houseSignSale.visible = !this.state.house;
    if (this.houseLamp) {
      const m = this.houseLamp.material as THREE.MeshStandardMaterial;
      const open = this.state.house && this.state.houseOpen;
      m.color.setHex(open ? 0x66bb6a : 0xef5350);
      m.emissive.setHex(open ? 0x2e7d32 : 0xb71c1c);
    }
    this.buildHouseInterior();
    this.applyHouseStageVisuals();
  }

  /**
   * Stufe 42/49: Haus & Lager in 4 Stufen sichtbar machen ‚Äì der
   * Innenraum w√§chst mit der Ausbaustufe und wird daf√ºr in den exakten
   * Ma√üen der Stufe neu gebaut (keine Gruppen-Skalierung mehr, siehe
   * Felder oben); au√üen w√§chst ein Anbau (Lagerfl√ºgel) an der S√ºdwand
   * des Spielerhauses. Stufe 1 = kleines Haus ohne Anbau, Stufe 4 =
   * Meisterhaus.
   */
  private applyHouseStageVisuals() {
    const stage = houseStageOf(this.state);
    const builtStage = stage || 1;
    if (this.houseInstanceGroup && this.houseInstanceBuiltStage !== builtStage) {
      this.buildHouseInstance();
    }
    if (this.houseInterior && this.houseInteriorBuiltStage !== builtStage) {
      this.buildHouseInterior();
    }
    // Anbau au√üen (S√ºdwand des Spielerhauses am Westtor)
    if (this.houseAnnex) {
      this.scene.remove(this.houseAnnex);
      this.houseAnnex = null;
    }
    if (this.houseStageSign) {
      this.scene.remove(this.houseStageSign);
      this.houseStageSign = null;
    }
    if (stage >= 1) {
      const def = houseStageDef(stage);
      const sign = nameSprite(
        `üè† ${def.name} ¬∑ Stufe ${stage}/4 ¬∑ ${def.lagerName}`,
        stage >= 4 ? "#ffd54f" : "#a5d6a7",
        1.0,
      );
      // Vor scaleWorldPositions() RAW, danach skaliert (sonst doppelt).
      sign.position.set(worldScaled ? PLAYER_HOUSE.x + 3.6 : PLAYER_HOUSE.x / WORLD_SCALE + 3.6 / WORLD_SCALE, 4.85, worldScaled ? PLAYER_HOUSE.z : PLAYER_HOUSE.z / WORLD_SCALE);
      sign.visible = true;
      this.scene.add(sign);
      this.houseStageSign = sign;
    }
    if (stage < 2) return;
    const cx = worldScaled ? PLAYER_HOUSE.x : PLAYER_HOUSE.x / WORLD_SCALE;
    const cz = worldScaled ? PLAYER_HOUSE.z : PLAYER_HOUSE.z / WORLD_SCALE;
    const y = terrainHeight(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, y, cz);
    // Anbau-Gr√∂√üe je Stufe: Breite √ó Tiefe (ab S√ºdwand z=+3,5) √ó H√∂he
    const size = stage === 2 ? { w: 5, d: 3, h: 3.2 }
      : stage === 3 ? { w: 6.5, d: 4.5, h: 3.8 }
      : { w: 8, d: 6, h: 4.6 };
    const az = 3.5 + size.d / 2;
    this.boxMat(g, size.w + 0.6, 1.6, size.d + 0.6, 0, -0.7, az, this.materials().stone!);
    this.boxMat(g, size.w, size.h, size.d, 0, size.h / 2, az, this.materials().fachwerk!);
    // Dach (Pyramide) + Schornstein ab Stufe 3
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(size.w, size.d) * 0.78, stage >= 4 ? 2.4 : 1.8, 4),
      stage >= 4 ? this.materials().shingleTeal! : mat(0x7a3b2a, 0.9),
    );
    roof.position.set(0, size.h + (stage >= 4 ? 1.2 : 0.9), az);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(size.w / Math.max(size.w, size.d), 1, size.d / Math.max(size.w, size.d));
    roof.castShadow = true;
    g.add(roof);
    if (stage >= 3) this.addBox(g, 0.55, 1.6, 0.55, size.w / 2 - 0.9, size.h + 1.1, az + size.d / 2 - 0.9, 0x7d7668);
    // Lager-Tor an der S√ºdseite + leuchtende Fenster
    const gateW = stage >= 4 ? 2.6 : 1.9;
    this.boxMat(g, gateW, 2.5, 0.16, 0, 1.25, az + size.d / 2 + 0.05, this.materials().woodPlanks!);
    this.addBox(g, gateW + 0.2, 0.2, 0.2, 0, 2.62, az + size.d / 2 + 0.05, 0x4a3520);
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xffca7a, emissive: 0xff9d3c, emissiveIntensity: 0.6, roughness: 0.4,
    });
    for (const wx of [-size.w / 2 + 0.9, size.w / 2 - 0.9]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.95, 0.1), winMat);
      win.position.set(wx, 2.1, az + size.d / 2 + 0.06);
      g.add(win);
    }
    // Kisten & F√§sser vor dem Lager-Tor (mehr je Stufe)
    const crates: [number, number, number][] = [
      [-gateW / 2 - 0.9, az + size.d / 2 + 0.7, 0.95],
      [gateW / 2 + 0.9, az + size.d / 2 + 0.7, 0.85],
      ...(stage >= 3 ? [[-gateW / 2 - 0.9, az + size.d / 2 + 0.7, 0.7] as [number, number, number]] : []),
      ...(stage >= 4 ? [[gateW / 2 + 1.9, az + size.d / 2 + 0.6, 1.05] as [number, number, number]] : []),
    ];
    crates.forEach(([px, pz, s], i) => {
      const lift = i === 2 ? 0.95 : 0;
      this.addBox(g, s, s, s, px, lift + s / 2, pz, 0x9a7448);
      this.addBox(g, s + 0.06, 0.12, s + 0.06, px, lift + s / 2, pz, 0x4a3520);
    });
    for (const bx of stage >= 4 ? [-size.w / 2 - 0.7, size.w / 2 + 0.7] : [size.w / 2 + 0.7]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 1.05, 12), mat(0x6b4a2a));
      barrel.position.set(bx, 0.53, az + size.d / 2 - 0.6);
      barrel.castShadow = true;
      g.add(barrel);
    }
    // Meisterhaus: goldene Banner + Turmspitze mit Kugel
    if (stage >= 4) {
      for (const bx of [-size.w / 2 + 0.35, size.w / 2 - 0.35]) {
        const banner = new THREE.Mesh(
          new THREE.PlaneGeometry(0.85, 2.6),
          new THREE.MeshStandardMaterial({ color: 0x7a2e2e, side: THREE.DoubleSide, roughness: 0.92 }),
        );
        banner.position.set(bx, 2.9, az + size.d / 2 + 0.14);
        g.add(banner);
        this.addBox(g, 0.95, 0.14, 0.08, bx, 4.25, az + size.d / 2 + 0.14, 0xc9a24b, 0.4, 0.7);
      }
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xc9a24b, emissiveIntensity: 1.3, roughness: 0.25 }),
      );
      orb.position.set(0, size.h + 2.75, az);
      g.add(orb);
    }
    const lagerSign = nameSprite(
      `üß∞ ${houseStageDef(stage).lagerName} ¬∑ Stufe ${stage}/4`,
      "#ffe9b0",
      0.95,
    );
    lagerSign.position.set(0, size.h + 0.55, az + size.d / 2 + 0.5);
    lagerSign.visible = true;
    g.add(lagerSign);
    this.scene.add(g);
    this.houseAnnex = g;
  }

  private matCache: Record<string, THREE.MeshStandardMaterial> | null = null;
  private waterTex: THREE.CanvasTexture | null = null;
  private skyDome: THREE.Mesh | null = null;
  /** Stufe 38: GLSL-Uniforms der Himmelskuppel ({value}-Handles). */
  private skyUniforms: { top: { value: THREE.Color }; horizon: { value: THREE.Color } } | null = null;
  private sunSprite: THREE.Sprite | null = null;
  private moonSprite: THREE.Sprite | null = null;
  private pollen: THREE.Points | null = null;

  /**
   * Prozedurale PBR-artige Texturen (Fachwerk, Schindeln, Holz, Stein,
   * Gras-Detail, Wasser) ‚Äì im Browser erzeugt, keine kopierten Assets.
   * Zusammen mit dynamischen Schatten, Nebel und warmem Sonnenlicht hebt
   * das die Optik deutlich √ºber flache Low-Poly-Farben.
   */
  private materials(): Record<string, THREE.MeshStandardMaterial> {
    if (this.matCache) return this.matCache;
    const noise = (c: CanvasRenderingContext2D, s: number, n: number, alpha: number) => {
      for (let i = 0; i < n; i++) {
        const v = 90 + Math.random() * 120;
        c.fillStyle = `rgba(${v},${v * 0.92},${v * 0.78},${alpha})`;
        c.fillRect(Math.random() * s, Math.random() * s, 2.5, 2.5);
      }
    };
    // Stufe 25: drei Fachwerk-Varianten (Balkenbild + Putzton), geteilt statt Clone je Haus.
    const fachwerkMat = (putz: string, balken: string, muster: number) => new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = putz;
        c.fillRect(0, 0, s, s);
        noise(c, s, 700, 0.14);
        c.fillStyle = balken;
        c.fillRect(0, 0, s, 18);
        c.fillRect(0, s - 18, s, 18);
        c.fillRect(0, s / 2 - 9, s, 18);
        c.fillRect(0, 0, 18, s);
        c.fillRect(s - 18, 0, 18, s);
        c.fillRect(s / 2 - 9, 0, 18, s);
        if (muster !== 1) {
          c.save();
          c.translate(s / 4, s / 4);
          c.rotate(muster === 2 ? -0.72 : 0.72);
          c.fillRect(-90, -8, 180, 16);
          c.restore();
          c.save();
          c.translate((3 * s) / 4, (3 * s) / 4);
          c.rotate(muster === 2 ? 0.72 : -0.72);
          c.fillRect(-90, -8, 180, 16);
          c.restore();
        }
        if (muster === 1) { // Andreaskreuze in beiden Feldern
          for (const [cx, cy] of [[s / 4, s / 4], [(3 * s) / 4, (3 * s) / 4], [(3 * s) / 4, s / 4], [s / 4, (3 * s) / 4]] as const) {
            c.save(); c.translate(cx, cy); c.rotate(0.72); c.fillRect(-80, -7, 160, 14); c.restore();
            c.save(); c.translate(cx, cy); c.rotate(-0.72); c.fillRect(-80, -7, 160, 14); c.restore();
          }
        }
        c.fillStyle = "rgba(90,84,76,0.9)";
        c.fillRect(0, s - 34, s, 16);
      }, 1.6, 1),
      roughness: 0.92,
    });
    const fachwerk = fachwerkMat("#e6d7b4", "#4a3520", 0);
    const fachwerkB = fachwerkMat("#efe3c2", "#3d2c1c", 1);
    const fachwerkC = fachwerkMat("#e2cfa8", "#5a4030", 2);
    const shingle = (base: string, dark: string) =>
      new THREE.MeshStandardMaterial({
        map: this.canvasTexture((c, s) => {
          c.fillStyle = base;
          c.fillRect(0, 0, s, s);
          const rows = 7;
          for (let r = 0; r < rows; r++) {
            const y = (r * s) / rows;
            const off = r % 2 ? 21 : 0;
            for (let i = -1; i < 7; i++) {
              c.fillStyle = (i + r) % 3 ? base : dark;
              c.beginPath();
              c.roundRect(i * 42 + off + 2, y + 2, 38, s / rows + 8, 7);
              c.fill();
              c.strokeStyle = "rgba(30,18,12,0.55)";
              c.stroke();
            }
          }
          noise(c, s, 350, 0.1);
        }, 3, 2),
        roughness: 0.9,
      });
    const woodPlanks = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#7a5636";
        c.fillRect(0, 0, s, s);
        for (let i = 0; i < 5; i++) {
          c.fillStyle = i % 2 ? "#835f3c" : "#6f4e2e";
          c.fillRect((i * s) / 5, 0, s / 5 - 3, s);
          c.strokeStyle = "rgba(46,32,19,0.5)";
          for (let j = 0; j < 6; j++) {
            c.beginPath();
            const x = (i * s) / 5 + 8 + j * 8;
            c.moveTo(x, 0);
            c.bezierCurveTo(x + 3, s * 0.3, x - 3, s * 0.7, x + 2, s);
            c.stroke();
          }
        }
        noise(c, s, 300, 0.1);
      }, 1, 1),
      roughness: 0.85,
    });
    const stone = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#655e54";
        c.fillRect(0, 0, s, s);
        const rows = 5;
        for (let r = 0; r < rows; r++) {
          const off = r % 2 ? 32 : 0;
          for (let i = -1; i < 4; i++) {
            c.fillStyle = ["#7d7668", "#8a8272", "#71695c", "#7a7264"][(r * 2 + i + 4) % 4]!;
            c.beginPath();
            c.roundRect(i * 64 + off + 3, (r * s) / rows + 3, 58, s / rows - 6, 9);
            c.fill();
          }
        }
        noise(c, s, 600, 0.13);
      }, 2, 1),
      roughness: 0.97,
    });
    const grassDetail = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        // Stufe 17: nat√ºrliche Wiesen-Textur ‚Äì feine Halme, sanfte
        // Farbflecken, kaum Braun (fr√ºher gro√üe braune Kleckse).
        // Stufe 52: satter, dichter, mit Bl√ºtenpunkten wie eine echte Wiese.
        c.fillStyle = "#a9bc8e";
        c.fillRect(0, 0, s, s);
        for (let i = 0; i < 130; i++) {
          const g = 92 + Math.random() * 86;
          c.fillStyle = `rgba(${g * 0.55},${g},${g * 0.38},0.2)`;
          c.beginPath();
          c.ellipse(Math.random() * s, Math.random() * s, 14 + Math.random() * 34, 9 + Math.random() * 22, Math.random() * 3, 0, Math.PI * 2);
          c.fill();
        }
        for (let i = 0; i < 8200; i++) {
          const g = 92 + Math.random() * 128;
          c.strokeStyle = `rgba(${g * 0.48},${g},${g * 0.36},0.85)`;
          c.lineWidth = 1;
          const x = Math.random() * s;
          const y = Math.random() * s;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + (Math.random() - 0.5) * 3, y - 3 - Math.random() * 4, x + (Math.random() - 0.5) * 5, y - 5 - Math.random() * 6);
          c.stroke();
        }
        for (let i = 0; i < 150; i++) {
          c.fillStyle = ["rgba(255,250,230,0.75)", "rgba(242,209,107,0.7)", "rgba(232,183,200,0.65)", "rgba(201,184,232,0.6)"][i % 4]!;
          c.beginPath();
          c.arc(Math.random() * s, Math.random() * s, 0.8 + Math.random() * 1.3, 0, Math.PI * 2);
          c.fill();
        }
        for (let i = 0; i < 46; i++) {
          c.fillStyle = "rgba(110,92,62,0.14)";
          c.beginPath();
          c.arc(Math.random() * s, Math.random() * s, 1.5 + Math.random() * 3.5, 0, Math.PI * 2);
          c.fill();
        }
      }, 289, 289),
      roughness: 1,
    });
    this.waterTex = this.canvasTexture((c, s) => {
      c.fillStyle = "#2a7d94";
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 90; i++) {
        c.strokeStyle = `rgba(190,230,240,${0.12 + Math.random() * 0.3})`;
        c.lineWidth = 1.6;
        const y = Math.random() * s;
        const x = Math.random() * s;
        const len = 18 + Math.random() * 55;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + len / 2, y - 4 - Math.random() * 5, x + len, y);
        c.stroke();
      }
    }, 14, 8);
    const water = new THREE.MeshStandardMaterial({
      map: this.waterTex,
      bumpMap: this.waterTex,
      bumpScale: 0.6,
      color: 0xa8dcea,
      emissive: 0x0d3442,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.88,
      roughness: 0.08,
      metalness: 0.12,
    });
    const leaf = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true });
    const bark = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#5d4630";
        c.fillRect(0, 0, s, s);
        for (let i = 0; i < 46; i++) {
          c.strokeStyle = `rgba(${40 + Math.random() * 40},${28 + Math.random() * 26},16,0.8)`;
          c.lineWidth = 2 + Math.random() * 4;
          const x = Math.random() * s;
          c.beginPath();
          c.moveTo(x, 0);
          c.bezierCurveTo(x + 9, s * 0.33, x - 9, s * 0.66, x + 4, s);
          c.stroke();
        }
      }, 1, 2),
      roughness: 1,
    });
    // Stufe 24: echte PBR-Texturen aus assets/texturen (eingebettet),
    // prozedurale Canvas-Texturen bleiben Fallback, falls ein Set fehlt.
    const pbr = (name: string, rep: number, farbe?: number) =>
      texturMaterial(name, { wiederholung: rep, farbe });
    // Stufe 25: geteilte Paletten (Klone teilen sich die Texturen) ‚Äì H√§user
    // variieren √ºber Materialwahl statt Clone je Haus (weniger Shader/Uploads).
    const tint = (base: THREE.MeshStandardMaterial | null, farbe: number, vertexColors = false) => {
      if (!base) return null;
      const m = base.clone();
      m.color = new THREE.Color(farbe);
      if (vertexColors) m.vertexColors = true;
      return m;
    };
    const plasterBase = pbr("plaster", 2);
    const stoneBase = pbr("stone", 2);
    const planksBase = pbr("planks", 1);
    const roofBase = pbr("roof", 3);
    this.matCache = {
      fachwerk,
      fachwerkB,
      fachwerkC,
      plasterA: tint(plasterBase, 0xf2e4c4) ?? fachwerk,
      plasterB: tint(plasterBase, 0xe8d8b8) ?? fachwerkB,
      plasterC: tint(plasterBase, 0xdcc8a8) ?? fachwerkC,
      plasterRose: tint(plasterBase, 0xeccdb4) ?? fachwerk,
      plasterSage: tint(plasterBase, 0xd4dcbc) ?? fachwerkB,
      plasterSky: tint(plasterBase, 0xc8d4dc) ?? fachwerkC,
      brickWall: pbr("brick", 2) ?? stone,
      stoneWall: tint(stoneBase, 0xcabfa8) ?? stone,
      planksWall: tint(planksBase, 0xb08a62) ?? woodPlanks,
      planksDark: tint(planksBase, 0x8a6a4a) ?? woodPlanks,
      planksPier: (() => { const m = tint(planksBase, 0xc4a87e, true); return m ?? woodPlanks; })(),
      shingleTerra: tint(roofBase, 0xe0a184) ?? shingle("#a05236", "#8a4632"),
      shingleBrown: tint(roofBase, 0xa88a72) ?? shingle("#6b4a34", "#5a3d2b"),
      shingleGreen: tint(roofBase, 0x7ab894) ?? shingle("#2e7a35", "#256b2e"),
      shingleDark: tint(roofBase, 0x6a6a72) ?? shingle("#3a3a42", "#2e2e34"),
      shinglePlum: tint(roofBase, 0xb08aa8) ?? shingle("#5a3a4a", "#4a2f3d"),
      rock: (() => { const m = tint(stoneBase, 0xb8b0a2, true); if (m) m.flatShading = true; return m ?? stone; })(),
      rockDark: (() => { const m = tint(stoneBase, 0x7d766c, true); if (m) m.flatShading = true; return m ?? stone; })(),
      rockWarm: (() => { const m = tint(stoneBase, 0xc4a888, true); if (m) m.flatShading = true; return m ?? stone; })(),
      rockPale: (() => { const m = tint(stoneBase, 0xd0c8b8, true); if (m) m.flatShading = true; return m ?? stone; })(),
      ruinStone: tint(stoneBase, 0xcfc4ae, true) ?? stone,
      ruinSand: tint(stoneBase, 0xdcc49c, true) ?? stone,
      shingleRed: pbr("roof", 3, 0xd8a08a) ?? shingle("#8a4632", "#743a29"),
      shingleTeal: pbr("roof", 3, 0x8fc4b4) ?? shingle("#2f6b5e", "#26574c"),
      shingleSlate: pbr("roof", 3, 0xa8b8c8) ?? shingle("#4a5a6a", "#3c4a58"),
      woodPlanks: pbr("planks", 1) ?? woodPlanks,
      stone: pbr("stone", 2) ?? stone,
      cobble: pbr("cobble", 1) ?? stone,
      gravel: pbr("gravel", 1) ?? stone,
      dirt: pbr("dirt", 1) ?? stone,
      brick: pbr("brick", 2) ?? stone,
      plaster: pbr("plaster", 2) ?? fachwerk,
      metal: pbr("metal", 1) ?? stone,
      grassDetail: pbr("grass", 289, 0xd8e4c8) ?? grassDetail,
      water,
      leaf,
      bark,
    };
    return this.matCache;
  }

  /**
   * Stufe 7: Echtes Wasser ‚Äì Wellen, Himmels-Reflexion, Sonnenglanz,
   * Uferschaum, Transparenz. Stufe 38: wieder klassisches GLSL-
   * ShaderMaterial (Stufe 31‚Äì37 TSL/NodeMaterial, Formel 1:1 √ºbernommen
   * inkl. der zwei Korrekturen aus Stufe 31: Zweig-Reihenfolge Modus
   * 5/6 greift, center/radius mit WORLD_SCALE). Umgekehrte smoothstep-
   * Kanten (GLSL formal UB) als 1-smoothstep (rstep). Uniform-Handles
   * bleiben {value}-Objekte, Aufrufer (updateSky/applySettings) wie
   * bisher. Alle Wasserfl√§chen teilen sich EIN Shader-Programm
   * (gleicher GLSL-Code, nur Uniform-Werte unterscheiden sich).
   * tonemapping/colorspace-Chunks am Ende = gleiche Ausgabe wie
   * MeshBasicMaterial/NodeMaterial (ACES + sRGB).
   */
  private makeWaterMaterial(opts: {
    deep?: number; shallow?: number; opacity?: number; foamMode?: number;
    center?: [number, number]; radius?: number; flow?: [number, number]; waveAmp?: number;
  } = {}): THREE.ShaderMaterial {
    const u = {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(opts.deep ?? 0x0d4a63) },
      uShallow: { value: new THREE.Color(opts.shallow ?? 0x3fa8bf) },
      uSky: { value: new THREE.Color(0x9fc6d8) },
      uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) },
      uSunColor: { value: new THREE.Color(0xfff2d8) },
      uOpacity: { value: opts.opacity ?? 0.82 },
      uFoamMode: { value: opts.foamMode ?? 0 },
      uCenter: { value: new THREE.Vector2((opts.center?.[0] ?? 0) * WORLD_SCALE, (opts.center?.[1] ?? 0) * WORLD_SCALE) },
      uRadius: { value: (opts.radius ?? 10) * WORLD_SCALE },
      uFlow: { value: new THREE.Vector2(opts.flow?.[0] ?? 0, opts.flow?.[1] ?? 0) },
      uWaveAmp: { value: opts.waveAmp ?? 0.09 },
      uHeightMap: { value: this.terrainHeightTexture() },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        varying vec2 vUv;
        uniform float uTime;
        uniform float uWaveAmp;
        void main() {
          vUv = uv;
          vec4 wp0 = modelMatrix * vec4(position, 1.0);
          // Wellenh√∂he in Welt-Y, zur√ºck in lokalen Raum (Wasserfl√§chen
          // sind rotiert, Wasserfall steht senkrecht).
          float dy = (sin(wp0.x * 0.21 + wp0.z * 0.13 + uTime * 1.1)
            + cos(wp0.z * 0.17 - wp0.x * 0.09 + uTime * 0.8)) * uWaveAmp * 0.6;
          vec3 displaced = position + (inverse(modelMatrix) * vec4(0.0, dy, 0.0, 0.0)).xyz;
          vec4 wp = modelMatrix * vec4(displaced, 1.0);
          vWorld = wp.xyz; // inkl. Vertex-Verschiebung
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vWorld;
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uSky;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uOpacity;
        uniform float uFoamMode;
        uniform vec2 uCenter;
        uniform float uRadius;
        uniform vec2 uFlow;
        uniform sampler2D uHeightMap;
        // textureLod(0): kein implizites Mip-Derivativ, Sampling nach
        // discard ist sicher; H√∂henkarte hat keine Mips.
        float terrainH(vec2 xz) {
          vec2 huv = (xz - vec2(-1147.5, -1487.5)) / 3315.0; // Stufe 55: roh x ‚àí675, z ‚àí875, Spanne 1950√ó1,7
          if (huv.x < 0.0 || huv.x > 1.0 || huv.y < 0.0 || huv.y > 1.0) return -12.0;
          return textureLod(uHeightMap, huv, 0.0).r * 72.0 - 12.0;
        }
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 uu = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), uu.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), uu.x),
            uu.y);
        }
        float fbm(vec2 p) {
          return noise(p) * 0.55 + noise(p * 2.13 + 7.3) * 0.3 + noise(p * 4.41 + 13.7) * 0.15;
        }
        float waveH(vec2 p) {
          return fbm(p * 0.34 + vec2(uTime * 0.045, uTime * 0.032)) * 1.25
            + fbm(p * 1.05 - vec2(uTime * 0.065, uTime * 0.05)) * 0.42;
        }
        float rstep(float hi, float lo, float x) { return 1.0 - smoothstep(lo, hi, x); }
        void main() {
          float mode = uFoamMode;
          vec2 p = vWorld.xz + uFlow * uTime;
          // Stufe 28.2 Perf: billige Verwerf-Pr√ºfung VOR dem Wellenrauschen.
          if (mode > 3.5 && mode < 4.5) {
            if (vWorld.y - terrainH(vWorld.xz) < -0.35) discard;
          } else if (mode > 0.5 && mode < 1.5) {
            if (length(vWorld.xz - uCenter) > uRadius + 1.6) discard;
            if (terrainH(vWorld.xz) > vWorld.y + 0.3) discard;
          } else if (mode > 1.5 && mode < 2.5) {
            float islD = length(vWorld.xz - vec2(-285.0, 235.0));
            float junD = length(vWorld.xz - vec2(235.0, 238.0));
            float edge = max(abs(vWorld.x), abs(vWorld.z + 40.0));
            bool atSea = vWorld.z > 97.0
              || (islD > 50.0 && islD < 135.0)
              || (junD > 62.0 && junD < 145.0)
              || edge > 314.0;
            if (!atSea) discard;
            if (terrainH(vWorld.xz) > vWorld.y + 0.3) discard;
          }

          float e = 0.55;
          float h = waveH(p);
          vec3 n = normalize(vec3(
            (waveH(p + vec2(e, 0.0)) - h) * 0.34, 1.0,
            (waveH(p + vec2(0.0, e)) - h) * 0.34));
          vec3 viewDir = normalize(cameraPosition - vWorld);
          float fres = pow(1.0 - max(dot(viewDir, n), 0.0), 2.6);
          float depthMix = 0.45 + (h - 1.0) * 0.18 + fres * 0.35;
          float shoreFade = 1.0;
          float foam = 0.0;

          if (mode > 0.5 && mode < 1.5) {
            float tH = terrainH(vWorld.xz);
            if (tH > vWorld.y + 0.3) discard;
            float d = length(vWorld.xz - uCenter);
            if (d > uRadius + 1.6) discard;
            float shore = smoothstep(uRadius - 5.5, uRadius + 0.6, d);
            depthMix = mix(0.92, 0.12, shore);
            shoreFade = (1.0 - smoothstep(uRadius - 1.8, uRadius + 1.8, d) * 0.94)
              * smoothstep(-0.32, 0.24, vWorld.y - tH);
            float lap = noise(vec2(
              atan(vWorld.z - uCenter.y, vWorld.x - uCenter.x) * 9.0,
              d * 1.4 - uTime * 0.55));
            foam = smoothstep(uRadius - 2.4, uRadius - 0.2, d)
              * smoothstep(0.55, 0.92, lap) * 0.5;
          } else if (mode > 1.5 && mode < 2.5) {
            float islD = length(vWorld.xz - vec2(-285.0, 235.0));
            float junD = length(vWorld.xz - vec2(235.0, 238.0));
            float edge = max(abs(vWorld.x), abs(vWorld.z + 40.0));
            bool atSea = vWorld.z > 97.0
              || (islD > 50.0 && islD < 135.0)
              || (junD > 62.0 && junD < 145.0)
              || edge > 314.0;
            if (!atSea) discard;
            float tH = terrainH(vWorld.xz);
            if (tH > vWorld.y + 0.3) discard;
            float waterDepth = vWorld.y - tH;
            float shore = max(rstep(132.0, 103.0, vWorld.z), rstep(1.6, 0.25, waterDepth));
            depthMix = mix(depthMix, 0.22, shore * 0.75);
            shoreFade = (0.35 + smoothstep(96.5, 104.0, vWorld.z) * 0.65)
              * smoothstep(-0.3, 0.32, waterDepth);
            float islBand = rstep(68.0, 57.0, islD) * smoothstep(43.0, 54.0, islD);
            float junBand = rstep(80.0, 69.0, junD) * smoothstep(55.0, 66.0, junD);
            float lap = fbm(vWorld.xz * 0.5 + vec2(0.0, uTime * -0.35));
            foam = max(shore * 0.8, max(islBand, junBand))
              * smoothstep(0.58, 0.95, lap) * 0.55;
          } else if (mode < 0.5) {
            shoreFade *= smoothstep(-0.38, 0.16, vWorld.y - terrainH(vWorld.xz));
          } else if (mode > 4.5 && mode < 5.5) {
            // Stufe 28: Wasserfall ‚Äì R√§nder faden, Str√∂mungsstreifen nach unten.
            float edgeX = smoothstep(0.0, 0.34, vUv.x) * rstep(1.0, 0.66, vUv.x);
            float edgeY = smoothstep(0.0, 0.16, vUv.y) * rstep(1.0, 0.9, vUv.y);
            float streak = fbm(vec2(vUv.x * 9.0, vUv.y * 3.0 + uTime * 1.15));
            float streak2 = fbm(vec2(vUv.x * 22.0 + 7.0, vUv.y * 6.0 + uTime * 1.9));
            shoreFade = edgeX * edgeY * (0.35 + streak * 0.65);
            depthMix = 0.18 + streak2 * 0.3;
            foam = smoothstep(0.62, 0.95, streak2) * 0.55 + rstep(0.22, 0.0, vUv.y) * 0.45;
          } else if (mode > 5.5) {
            // Stufe 28: Pf√ºtze ‚Äì radial weich auslaufender Rand.
            float rad = length(vUv - 0.5) * 2.0;
            shoreFade = 1.0 - smoothstep(0.62, 0.98, rad);
            depthMix = mix(0.75, 0.2, smoothstep(0.0, 1.0, rad));
          } else if (mode > 3.5) {
            // Stufe 26: EIN Wasserspiegel f√ºr Meer/See/Fluss.
            float tH = terrainH(vWorld.xz);
            float depth = vWorld.y - tH;
            if (depth < -0.35) discard;
            shoreFade = smoothstep(-0.22, 0.16, depth);
            depthMix = mix(0.14, 0.94, smoothstep(0.12, 2.4, depth));
            float lap = fbm(vWorld.xz * 0.85 + vec2(uTime * 0.05, uTime * -0.09));
            float foamBand = rstep(0.42, 0.1, depth) * smoothstep(-0.05, 0.12, depth);
            foam = foamBand * smoothstep(0.52, 0.9, lap) * 0.55;
          } else if (mode > 2.5) {
            // Fluss: R√§nder weich auslaufen lassen, leichte Str√∂mungsflecken
            float edge = min(vUv.x, 1.0 - vUv.x);
            shoreFade = smoothstep(0.0, 0.22, edge);
            foam = rstep(0.16, 0.02, edge)
              * smoothstep(0.6, 0.95, fbm(vec2(vUv.x * 6.0, vUv.y * 60.0 - uTime * 1.4))) * 0.4;
            depthMix = 0.35 + (1.0 - edge * 2.0) * 0.25;
          }

          vec3 col = mix(uShallow, uDeep, clamp(depthMix, 0.0, 1.0));
          col = mix(col, uSky, clamp(fres * 0.36, 0.0, 0.42));
          vec3 hv = normalize(viewDir + normalize(uSunDir));
          float spec = pow(max(dot(n, hv), 0.0), 180.0);
          col += uSunColor * spec * 0.9;
          foam += smoothstep(1.72, 2.05, h) * 0.1;
          col = mix(col, vec3(0.96, 0.99, 1.0), clamp(foam, 0.0, 0.75));
          float alpha = clamp((uOpacity + fres * 0.18 + foam * 0.4) * shoreFade, 0.0, 0.96);
          if (alpha < 0.015) discard;
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.waterMats.push({ material: mat, uniforms: u });
    return mat;
  }

  /**
   * Wasserstand an einer Position oder null (Stufe 26: ein Spiegel).
   * Meer/Stillsee/Silberfluss teilen sich -0,55 ‚Äì Wasser ist genau dort,
   * wo das Gel√§nde darunter liegt. Nur Oase (+1,0) und Moor-Teich liegen
   * erh√∂ht und behalten eigene St√§nde.
   */
  waterLevelAt(x: number, z: number): number | null {
    if (x > INSTANCE_X) return null;
    if (Math.hypot(x - W(-140), z - W(-520)) < 41 * WORLD_SCALE) return 0.9; // Stufe 54: Spiegelsee
    if (Math.hypot(x - W(700), z - W(30)) < 42 * WORLD_SCALE) return 1.0; // Stufe 55: Smaragdsee
    if (Math.hypot(x - W(214), z + W(40)) < 8.2 * WORLD_SCALE) return 1.0; // Oase (Becken-Wasserlinie)
    if (Math.hypot(x - W(182), z - W(84)) < 7.5 * WORLD_SCALE) return terrainHeight(W(182), W(84)) + 0.12; // Moor-Teich
    if (terrainHeight(x, z) < -0.62) return -0.55;
    return null;
  }

  /** Stufe 19: Trockener Standplatz? Kai/Br√ºcke/Boden √ºber Wasser z√§hlt als trocken. */
  isDryGround(x: number, z: number, currentY = Number.POSITIVE_INFINITY): boolean {
    const wl = this.waterLevelAt(x, z);
    if (wl === null) return true;
    return this.groundHeightAt(x, z, currentY) >= wl - 0.22;
  }
  /** N√§chsten trockenen Punkt suchen (NPC-Spawn-Schutz gegen Wasser). */
  private drySpotNear(x: number, z: number): [number, number] {
    if (this.isDryGround(x, z)) return [x, z];
    for (let r = 2; r <= 26; r += 2) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const nx = x + Math.sin(a) * r; const nz = z + Math.cos(a) * r;
        if (this.isDryGround(nx, nz)) return [nx, nz];
      }
    }
    return [x, z];
  }

  /** Stufe 22: Steckt ein Punkt in einer Wand/einem Geb√§ude/einem
   *  Hindernis? (Geb√§ude-Grundrisse + Kollisionen, mit Sicherheitsrand.)
   *  Grundlage daf√ºr, dass kein NPC mehr in einer Hauswand steht oder
   *  seine Wege durch W√§nde f√ºhren. */
  private pointBlocked(x: number, z: number, margin = 0.55): boolean {
    if (!this.isClearOfBuildings(x, z, margin)) return true;
    for (const c of colliderCandidates(this.colliders, x, z)) { // v5.3.1 Raster statt Vollscan
      const dx = x - c.x;
      const dz = z - c.z;
      const reach = (c.kind === "circle" ? c.r : Math.hypot(c.hw, c.hd)) + margin;
      if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
      if (c.active && !c.active()) continue;
      if (c.kind === "circle") {
        if (dx * dx + dz * dz < (c.r + margin) * (c.r + margin)) return true;
        continue;
      }
      const cos = Math.cos(c.rot);
      const sin = Math.sin(c.rot);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= c.hw + margin && Math.abs(lz) <= c.hd + margin) return true;
    }
    return false;
  }

  /** Stufe 22: N√§chsten freien, trockenen Standplatz suchen ‚Äì NPCs und
   *  ihre Wegpunkte werden beim Erstellen aus W√§nden herausgeholt. */
  private freeSpotNear(x: number, z: number): [number, number] {
    const [dx0, dz0] = this.drySpotNear(x, z);
    if (!this.pointBlocked(dx0, dz0)) return [dx0, dz0];
    for (let r = 1.2; r <= 22; r += 1.2) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + r;
        const nx = x + Math.sin(a) * r;
        const nz = z + Math.cos(a) * r;
        if (this.isDryGround(nx, nz) && !this.pointBlocked(nx, nz)) return [nx, nz];
      }
    }
    return [dx0, dz0];
  }

  /** Stufe 22: Ist die gerade Strecke frei (kein Weg durch eine Wand)?
   *  Abtastung alle ~1,2 m gegen Geb√§ude-Grundrisse und Hindernisse. */
  private segmentClear(x1: number, z1: number, x2: number, z2: number): boolean {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(1, Math.ceil(len / 1.2));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (this.pointBlocked(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, 0.45)) return false;
    }
    return true;
  }

  /** Flache Scheibe (T√ºmpel/Eis) ans Gel√§nde anpassen ‚Äì keine schwebenden Kanten. */
  private conformDisc(mesh: THREE.Mesh, cx: number, cz: number, lift: number) {
    const geo = mesh.geometry as THREE.BufferGeometry;
    geo.rotateX(-Math.PI / 2);
    mesh.rotation.x = 0;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = cx + pos.getX(i);
      const z = cz + pos.getZ(i);
      pos.setY(i, terrainHeight(x, z) + lift);
    }
    geo.computeVertexNormals();
  }

  /** Fluss vom Stillsee zur K√ºste, Wasserfall, Fischschw√§rme, neue Angelpl√§tze. */
  private buildWaterExtras() {
    const s = this.scene;
    // Stufe 26: Kein Fluss-Wasserband mehr ‚Äì die eine Wasser-Ebene
    // (-0,55) f√ºllt das eingeschnittene Kanalbett (Sohle -0,92‚Ä¶-1,55)
    // von selbst, Uferlinie = echte Schnittlinie mit dem Gel√§nde.
    const rawPath = RIVER_PATH_SMOOTH_RAW; // v1.9.6 gegl√§ttete Kurve, Bau-Koordinaten
    const path: [number, number][] = [];
    for (let i = 0; i < rawPath.length - 1; i++) {
      const [x1, z1] = rawPath[i]!;
      const [x2, z2] = rawPath[i + 1]!;
      const steps = Math.max(2, Math.round(Math.hypot(x2 - x1, z2 - z1) / 3.5));
      for (let k = 0; k < steps; k++) path.push([x1 + (x2 - x1) * (k / steps), z1 + (z2 - z1) * (k / steps)]);
    }
    path.push(rawPath[rawPath.length - 1]!);
    // Stufe 19: Flussbett-Band (Sand/Kies/B√∂schung) liegt b√ºndig √ºber dem
    // groben Gel√§nde-Mesh ‚Äì keine blauen Flecken/L√∂cher mehr im Flusslauf.
    {
      // Stufe 25: feinere Ufer-Abstufung Gras‚ÜíErde‚ÜíSand‚Üínasses Bett, mit
      // Rausch-Aufbruch statt harter Farbb√§nder + Erd-Textur.
      const offsets = [-11, -9.5, -7.8, -6.2, -4.8, -3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6, 4.8, 6.2, 7.8, 9.5, 11];
      const cGrassB = new THREE.Color(0x9aa87e);
      const cDirtB = new THREE.Color(0xb59a72);
      const cSandB = new THREE.Color(0xdcc49c);
      const cWetB = new THREE.Color(0x8a7a62);
      const bp: number[] = []; const bc: number[] = []; const bi: number[] = []; const buv: number[] = [];
      path.forEach(([x, z], i) => {
        const [nx, nz] = path[Math.min(i + 1, path.length - 1)]!;
        const [px, pz] = path[Math.max(i - 1, 0)]!;
        let dx = nx - px; let dz = nz - pz;
        const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
        offsets.forEach((off, oi) => {
          const vx = x + -dz * off; const vz = z + dx * off;
          const bedY = riverBedHeight(z) + Math.pow(Math.min(1, Math.abs(off) / 3.4), 2) * 0.18;
          const bankY = riverBedHeight(z) + 1.55;
          const profY = Math.abs(off) <= 3.4 ? bedY
            : Math.abs(off) <= 9.5 ? (riverBedHeight(z) + 0.18) + (bankY - riverBedHeight(z) - 0.18) * smooth01((Math.abs(off) - 3.4) / 6.1)
            : terrainHeight(vx, vz);
          // v1.9.6: Band folgt dem Gel√§nde exakt (Terrain ist auf
          // dasselbe Profil geschnitten) ‚Äì kein Wall/keine Stufe.
          bp.push(vx, Math.max(terrainHeight(vx, vz), profY) + 0.04, vz);
          buv.push(off / 3.2, i * 0.42);
          const ao = Math.abs(off) + Math.sin(vx * 0.55 + vz * 0.4) * 0.55;
          const c = new THREE.Color();
          if (ao > 6.4) c.copy(cDirtB).lerp(cGrassB, Math.min(1, (ao - 6.4) / 3.6));
          else if (ao > 3.4) c.copy(cSandB).lerp(cDirtB, (ao - 3.4) / 3.0);
          else c.copy(cWetB).lerp(cSandB, Math.max(0, (ao - 1.4) / 1.7));
          bc.push(c.r, c.g, c.b);
          void oi;
        });
        if (i > 0) {
          const a = (i - 1) * offsets.length;
          for (let oi = 0; oi < offsets.length - 1; oi++) {
            bi.push(a + oi, a + oi + 1, a + offsets.length + oi, a + oi + 1, a + offsets.length + oi + 1, a + offsets.length + oi);
          }
        }
      });
      const bedGeo = new THREE.BufferGeometry();
      bedGeo.setAttribute("position", new THREE.Float32BufferAttribute(bp, 3));
      bedGeo.setAttribute("color", new THREE.Float32BufferAttribute(bc, 3));
      bedGeo.setAttribute("uv", new THREE.Float32BufferAttribute(buv, 2));
      bedGeo.setIndex(bi);
      bedGeo.computeVertexNormals();
      const bedMat = this.materials().dirt!.clone();
      bedMat.vertexColors = true;
      bedMat.polygonOffset = true;
      bedMat.polygonOffsetFactor = -1;
      const bedMesh = new THREE.Mesh(bedGeo, bedMat);
      bedMesh.receiveShadow = true;
      s.add(bedMesh);
    }
    // Stufe 17: Ufersteine und Schilfb√ºschel s√§umen den Kanal
    {
      let seed = 777;
      const rrnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const bankCount = this.lowPower ? 90 : 220;
      const bankRocks = new THREE.InstancedMesh(
        rockGeometry(3, 1),
        this.materials().rock!,
        bankCount,
      );
      const bankReeds = new THREE.InstancedMesh(
        grassTuftGeometry(8, 0.95, 0.15),
        new THREE.MeshStandardMaterial({ roughness: 1, vertexColors: true, side: THREE.DoubleSide }),
        bankCount,
      );
      const dummy = new THREE.Object3D();
      let placedR = 0;
      let placedReed = 0;
      for (let i = 0; i < bankCount * 4 && (placedR < bankCount || placedReed < bankCount); i++) {
        const seg = path[Math.floor(rrnd() * path.length)]!;
        const side = rrnd() < 0.5 ? -1 : 1;
        const off = 3.6 + rrnd() * 1.6;
        const x = seg[0] + side * off + (rrnd() - 0.5) * 1.6;
        const z = seg[1] + (rrnd() - 0.5) * 2.4;
        if (Math.hypot(x + 52, z - 78) < 7) continue; // Br√ºcke frei
        const h = terrainHeight(x, z);
        if (rrnd() < 0.5 && placedR < bankCount) {
          const sc = 0.5 + rrnd() * 0.9;
          dummy.position.set(x, h + 0.08 * sc, z);
          dummy.rotation.set(rrnd() * 3, rrnd() * 3, rrnd() * 3);
          dummy.scale.set(sc * 0.45, sc * 0.32, sc * 0.45 * (0.8 + rrnd() * 0.4));
          dummy.updateMatrix();
          bankRocks.setMatrixAt(placedR++, dummy.matrix);
        } else if (placedReed < bankCount) {
          const sc = 0.7 + rrnd() * 0.7;
          dummy.position.set(x, h - 0.05, z);
          dummy.rotation.set((rrnd() - 0.5) * 0.15, rrnd() * Math.PI * 2, (rrnd() - 0.5) * 0.15);
          dummy.scale.set(sc, sc, sc);
          dummy.updateMatrix();
          bankReeds.setMatrixAt(placedReed, dummy.matrix);
          bankReeds.setColorAt(placedReed, new THREE.Color().setHSL(0.25, 0.35, 0.78 + rrnd() * 0.3));
          placedReed++;
        }
      }
      bankRocks.count = placedR;
      bankReeds.count = placedReed;
      bankRocks.castShadow = true;
      this.tagEditorInstanced(bankRocks, "felsen", "Uferstein", { group: "uferstein", pickR: 0.7 });
      this.tagEditorInstanced(bankReeds, "schilf", "Schilf", { group: "uferschilf", pickR: 0.6 });
      s.add(bankRocks, bankReeds);
    }
    // Holzbr√ºcke √ºber den Silberfluss an der K√ºstenstra√üe (westlich von Grauwacht)
    {
      const bx = -52; const bz = 78;
      const endA = terrainHeight(bx - 5.4 * Math.cos(0.35), bz + 5.4 * Math.sin(0.35));
      const endB = terrainHeight(bx + 5.4 * Math.cos(0.35), bz - 5.4 * Math.sin(0.35));
      const by = Math.max(endA, endB, 0.55); // Stufe 26: Wasserspiegel -0,55 + 1,1
      const bridge = new THREE.Group();
      bridge.position.set(bx, by, bz);
      bridge.rotation.y = 0.35;
      bridge.scale.x = WORLD_SCALE; // Stufe 30: Flussbett 1,7x breiter
      for (let i = 0; i < 9; i++)
        this.boxMat(bridge, 1.15, 0.22, 4.6, -4.6 + i * 1.15, 0.1 + Math.sin((i / 8) * Math.PI) * 0.35, 0, this.materials().woodPlanks!);
      for (const side of [-2.1, 2.1]) {
        const rail = this.addBox(bridge, 10.4, 0.14, 0.14, 0, 1.15, side, 0x5d4023);
        rail.rotation.z = 0;
        for (let i = 0; i < 5; i++)
          this.addBox(bridge, 0.14, 1.05, 0.14, -4.6 + i * 2.3, 0.62, side, 0x5d4023);
      }
      for (const px of [-4.2, 4.2]) for (const pz of [-1.9, 1.9]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 4.2, 7), mat(0x4a3520, 0.95));
        post.position.set(px, -1.7, pz);
        bridge.add(post);
      }
      s.add(bridge);
      this.floorPreScaled = true;
      this.addFloor(W(bx), W(bz), 11.4 * WORLD_SCALE, 4.6, 0.35, by + 0.32);
      this.floorPreScaled = false;
      const sign = nameSprite("üåâ Silberfluss-Br√ºcke", "#a8e6ff", 0.95);
      sign.position.set(bx, by + 3.6, bz);
      s.add(sign);
    }
    // Wasserfall am Nordwestufer des Stillsees (Stufe 28 neu modelliert:
    // vorher dunkler Felsbrocken mitten im See mit blauer Rechteck-Scheibe
    // = Wasserfall-Plane ohne Kanten-Fade + Quellbach-/Becken-Scheiben).
    // Jetzt: heller Felsriegel am Ufer, schmaler Fall mit weichen R√§ndern
    // und Str√∂mungsstreifen (foamMode 5), Gischt nur am Fu√ü, keine
    // zus√§tzlichen blauen Fl√§chen. Basis-Felsen sitzen als kleine
    // Insel-Felsen mit Schaumring im Wasser statt als Berg im See.
    {
      const rockMat = this.materials().rock!; // hell wie Ufersteine, nicht rockDark
      // Felsriegel an Land hinter dem Fall (NW-Ufer, Seezentrum -34/-42)
      const cliff: [number, number, number, number][] = [
        [-56.5, -57.5, 2.3, 1.15], [-54.2, -59.0, 1.8, 0.8], [-58.6, -55.2, 1.6, 0.65],
        [-55.0, -55.6, 1.35, 1.5], [-57.8, -59.6, 1.5, 0.45], [-53.4, -56.8, 1.1, 1.85],
      ];
      for (const [rx, rz, rSize, lift] of cliff) {
        const rock = rockMesh(rSize, rockMat);
        rock.position.set(rx, terrainHeight(rx, rz) + rSize * 0.32 + lift, rz);
        rock.rotation.set(rx * 0.37, rz * 0.53, rx * 0.21);
        rock.scale.y *= 1.18;
        rock.castShadow = true;
        rock.receiveShadow = true;
        s.add(rock);
        this.addCircleCollider(rx, rz, rSize * 0.82);
      }
      // Zwei kleine Basis-Felsen im Wasser am Fu√ü (Insel-Felsen mit Ufer)
      for (const [rx, rz, rSize] of [[-50.9, -53.1, 0.85], [-49.7, -51.9, 0.6]] as [number, number, number][]) {
        const rock = rockMesh(rSize, rockMat);
        rock.position.set(rx, -0.55 + rSize * 0.28, rz);
        rock.rotation.set(rx, rz, 0.4);
        rock.castShadow = true;
        s.add(rock);
      }
      const fallMat = this.makeWaterMaterial({
        foamMode: 5, opacity: 0.78, flow: [0, -7], waveAmp: 0,
        shallow: 0xd8f2f8, deep: 0x6fb9cf,
      });
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.9, 1, 8), fallMat);
      // Kopf an den Felsen (~4,3 m), Fu√ü im See (-0,55), Blick zum Seezentrum
      fall.position.set(-52.3, 1.85, -54.6);
      fall.rotation.set(0.1, Math.atan2(-34 - -52.3, -42 - -54.6), 0);
      fall.renderOrder = 3;
      s.add(fall);
      const mist = new THREE.Mesh(
        new THREE.SphereGeometry(1.7, 14, 10),
        new THREE.MeshBasicMaterial({ color: 0xeaf6fa, transparent: true, opacity: 0.16, depthWrite: false }),
      );
      mist.position.set(-51.2, -0.25, -53.4);
      mist.scale.y = 0.42;
      mist.renderOrder = 3;
      s.add(mist);
      const foamRing = new THREE.Mesh(
        new THREE.RingGeometry(0.9, 2.3, 26),
        new THREE.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }),
      );
      foamRing.rotation.x = -Math.PI / 2;
      foamRing.position.set(-51.0, -0.42, -53.2);
      foamRing.renderOrder = 3;
      s.add(foamRing);
    }
    // Uferzone: Schilf und verankerte Steine an der Wasserlinie (See + Oase)
    {
      let seed = 4242;
      const rrnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const reedCount = this.lowPower ? 130 : 300;
      const reeds = new THREE.InstancedMesh(
        grassTuftGeometry(9, 1.25, 0.16),
        new THREE.MeshStandardMaterial({ roughness: 1, vertexColors: true, side: THREE.DoubleSide }),
        reedCount,
      );
      const dummy = new THREE.Object3D();
      let placed = 0;
      for (let i = 0; i < reedCount * 3 && placed < reedCount; i++) {
        const oasis = i % 5 === 4;
        const a = rrnd() * Math.PI * 2;
        const rad = oasis ? 8.7 + rrnd() * 1.1 : 24.1 + rrnd() * 1.9;
        const x = (oasis ? 214 : -34) + Math.sin(a) * rad;
        const z = (oasis ? -40 : -42) + Math.cos(a) * rad;
        if (!oasis && x > -24 && x < -8 && z > -39 && z < -30) continue; // Stufe 25: Angelsteg-Korridor frei
        const sc = 0.7 + rrnd() * 0.75;
        dummy.position.set(x, Math.max(terrainHeight(x, z), -0.62), z);
        dummy.rotation.set((rrnd() - 0.5) * 0.14, rrnd() * Math.PI * 2, (rrnd() - 0.5) * 0.14);
        dummy.scale.set(sc, sc * (0.85 + rrnd() * 0.5), sc);
        dummy.updateMatrix();
        reeds.setMatrixAt(placed, dummy.matrix);
        reeds.setColorAt(placed, new THREE.Color().setHSL(0.24 + rrnd() * 0.05, 0.35, 0.75 + rrnd() * 0.35));
        placed++;
      }
      reeds.count = placed;
      this.tagEditorInstanced(reeds, "schilf", "Schilf", { group: "seeschilf", pickR: 0.6 });
      s.add(reeds);
      const shoreRockMat = this.materials().rock!;
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + rrnd() * 0.2;
        const rad = 25.2 + rrnd() * 2.4;
        const x = -34 + Math.sin(a) * rad;
        const z = -42 + Math.cos(a) * rad;
        const rs = 0.35 + rrnd() * 0.85;
        const rock = rockMesh(rs, shoreRockMat);
        rock.position.set(x, terrainHeight(x, z) - rs * 0.32, z);
        rock.rotation.set(rrnd() * 3, rrnd() * 3, rrnd() * 3);
        rock.castShadow = true;
        rock.receiveShadow = true;
        s.add(rock);
      }
    }
    // Fischschw√§rme: sichtbare Silhouetten + Ringe an Angelpl√§tzen
    const spots: [number, number, number][] = [
      [-26, -46, -0.5], [-38, -34, -0.5], [16, 116, -0.55], [-186, 142, -0.55],
      [182, 84, terrainHeight(182, 84) + 0.2], [214, -40, 1.0], [-29, 30, terrainHeight(-29, 30) + 0.2],
    ];
    const fishMat = new THREE.MeshBasicMaterial({ color: 0x12333f, transparent: true, opacity: 0.55 });
    for (const [cx, cz, y] of spots) {
      const group = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const fish = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.85, 6), fishMat);
        fish.rotation.z = Math.PI / 2;
        fish.scale.y = 1;
        fish.scale.z = 0.35;
        group.add(fish);
      }
      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(1.7, 1.85, 36),
        new THREE.MeshBasicMaterial({ color: 0xdff4fa, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
      );
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.06;
      group.add(ringMesh);
      group.position.set(cx, y - 0.22, cz);
      s.add(group);
      this.fishSchools.push({ group, cx, cz, y: y - 0.22, phase: Math.random() * 6.28 });
    }
    // Neue Angelpl√§tze: Fluss + Oase
    this.nodes.push({
      kind: "fisch", group: new THREE.Group(), fishingSpotId: "silberfluss",
      pos: new THREE.Vector3(-28.5, terrainHeight(-28.5, 28), 28),
      available: true, respawnAt: 0, label: "Angeln (Silberfluss-Ufer)",
    });
    this.nodes.push({
      kind: "fisch", group: new THREE.Group(), fishingSpotId: "oase",
      pos: new THREE.Vector3(221, 1.0, -38),
      available: true, respawnAt: 0, label: "Angeln (Oase im Sandmeer)",
    });
    // Stufe 16: Meister-Angelstellen (hohes Angel-Level n√∂tig)
    this.nodes.push({
      kind: "fisch", group: new THREE.Group(), fishingSpotId: "stillsee-tiefe",
      pos: new THREE.Vector3(-59.5, terrainHeight(-59.5, -42), -42),
      available: true, respawnAt: 0, label: "Angeln (Stillsee-Tiefenstelle)",
    });
    this.nodes.push({
      kind: "fisch", group: new THREE.Group(), fishingSpotId: "tiefwasser",
      pos: new THREE.Vector3(64, -0.55, 104),
      available: true, respawnAt: 0, label: "Angeln (Tiefwasser vor der S√ºdk√ºste)",
    });
    this.buildFishingSpotMarkers();
  }

  /**
   * Stufe 16: Sichtbare Markierung jeder Angelstelle ‚Äì Holzschild mit Name,
   * erforderlichem Angel-Level und G√ºte-Sternen plus leuchtender Ring am
   * Wasser. Gesperrte Stellen erkennt man am Schloss im Schild.
   */
  private buildFishingSpotMarkers() {
    for (const spot of FISHING_SPOTS_RAW) {
      // Stufe 43/46: Schild steht auf Steg/Kai (Deckh√∂he), nicht im Wasser
      const deckY: Record<string, number> = {
        "stillsee-steg": 0.55, "salzhafen-kai": 0.8,
        "sturmhafen-kai": 0.8, "yumara-kai": 0.8,
      };
      const gy = deckY[spot.id] ?? Math.max(terrainHeight(spot.x, spot.z), -0.55);
      const g = new THREE.Group();
      g.position.set(spot.x, gy, spot.z);
      // Pfosten + Schild
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.2, 7), mat(0x5d4023, 0.95));
      post.position.y = 1.1;
      post.castShadow = true;
      g.add(post);
      const board = this.boxMat(g, 1.7, 0.85, 0.1, 0, 2.05, 0, this.materials().woodPlanks!);
      board.castShadow = true;
      // Stufe 43/46: Nur EIN Stern + G√ºte-Zahl, klar lesbar
      const sign = nameSprite(
        `üé£ ${spot.name} ¬∑ Lv. ${spot.reqLevel} ¬∑ ‚òÖ${spot.tier}`,
        spot.tier >= 4 ? "#ffd54f" : "#a8e6ff",
        1.0,
      );
      sign.position.y = 3.15;
      sign.visible = true;
      g.add(sign);
      // Ring auf dem Wasser / am Ufer
      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(1.5, 1.72, 36),
        new THREE.MeshBasicMaterial({
          color: spot.tier >= 4 ? 0xffd54f : 0x81d4fa,
          transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false,
        }),
      );
      ringMesh.rotation.x = -Math.PI / 2;
      const wl = this.waterLevelAt(W(spot.x), W(spot.z)); // Laufzeit-Koordinaten (Stufe 30)
      ringMesh.position.y = (wl !== null ? wl + 0.07 : gy + 0.07) - gy;
      g.add(ringMesh);
      this.scene.add(g);
      this.registerEditable(g, "angelstelle", `Angelstelle: ${spot.name}`, { id: `angel:${spot.id}`, convertible: true });
    }
  }

  private buildTerrainWater() {
    const s = this.scene;
    s.background = new THREE.Color(0x9fc6d8);
    this.sun.castShadow = !this.lowPower;
    this.sun.shadow.mapSize.set(this.lowPower ? 512 : 1536, this.lowPower ? 512 : 1536);
    this.sun.shadow.camera.left = -58;
    this.sun.shadow.camera.right = 58;
    this.sun.shadow.camera.top = 58;
    this.sun.shadow.camera.bottom = -58;
    this.sun.shadow.camera.far = 320;
    s.add(this.sun, this.sun.target, this.hemi);

    // Gel√§nde mit Vertex-Farben (Gras, Sand, Fels, Schnee)
    // Stufe 55: roh 1950 √ó 1300 m, Zentrum roh (300, ‚àí225) ‚Äì Basiswelt
    // 1326 m (780√ó1,7) plus Nordlande/Ostlande dar√ºber hinaus.
    const sizeX = 1950 * WORLD_SCALE;
    const sizeZ = 1300 * WORLD_SCALE;
    const segX = this.lowPower ? 468 : 936; // Vertex-Abstand roh ~2,1 m
    const segZ = this.lowPower ? 312 : 624;
    this.terrainSegX = segX;
    this.terrainSegZ = segZ;
    this.terrainGrid = new Float32Array((segX + 1) * (segZ + 1));
    const geo = new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const shoreArr = new Float32Array(pos.count * 2); // Stufe 25: x=Ufer-Blend, y=nass
    const groundArr = new Float32Array(pos.count * 4); // Stufe 32: x=W√ºste y=Schnee z=Asche w=Moor/Trocken
    // Stufe 52: sattere Wiesen wie im Referenzbild (tiefes Gr√ºn, sonnige
    // Flecken, dunkler Waldboden) statt einer flachen Gr√ºnfl√§che.
    const cGrass = new THREE.Color(0x46682f);
    const cGrass2 = new THREE.Color(0x74984a);
    const cMeadowSun = new THREE.Color(0x93a84e);
    const cForestFloor = new THREE.Color(0x354d2a);
    const cFlowerTint = new THREE.Color(0x7d8f4a);
    const cSand = new THREE.Color(0xc2a878);
    const cRock = new THREE.Color(0x6f6a63);
    const cSnow = new THREE.Color(0xe8ecec);
    const cDirt = new THREE.Color(0x6b5636);
    const tmp = new THREE.Color();
    const season = currentSeason();
    const distSeg = (x: number, z: number, x1: number, z1: number, x2: number, z2: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const tt = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - (x1 + dx * tt), z - (z1 + dz * tt));
    };
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + 300 * WORLD_SCALE; // Stufe 55: Mesh-Zentrum roh x=300 (Ostlande)
      const z = pos.getZ(i) - 225 * WORLD_SCALE; // Stufe 54: Mesh-Zentrum roh z=‚àí225 (Nordlande)
      const h = terrainHeightRaw(x / WORLD_SCALE, z / WORLD_SCALE);
      pos.setY(i, h);
      // Stufe 20: Vertex-H√∂hen f√ºr die Physik (exakte Mesh-Oberfl√§che).
      // Vertex-Reihenfolge der PlaneGeometry = Zeilen (z) √ó Spalten (x).
      if (this.terrainGrid) this.terrainGrid[i] = h;
      // Farb-Logik in alten Koordinaten (Biome/Ufer/Stra√üen wie bisher)
      const ox = x / WORLD_SCALE; const oz = z / WORLD_SCALE;
      const n = Math.sin(ox * 0.35) * Math.cos(oz * 0.31) * 0.5 + 0.5;
      const n2 = Math.sin(ox * 0.045 + 2.1) * Math.cos(oz * 0.052 - 1.3) * 0.5 + 0.5;
      tmp.copy(cGrass).lerp(cGrass2, n * 0.55 + n2 * 0.45);
      // Stufe 52: Wiesen-Mosaik ‚Äì gro√üe sonnige Flecken, feine Struktur,
      // Waldboden im Gr√ºnwald/Norden, bl√ºhende T√∂nung auf offenen Wiesen.
      // Farb-Logik bleibt in Bau-Koordinaten (ox/oz), Welt ist 1326 m.
      const patch = Math.sin(ox * 0.021 + 1.3) * Math.cos(oz * 0.019 - 0.6) * 0.5 + 0.5;
      const patch2 = Math.sin(ox * 0.008 - oz * 0.011 + 4.0) * 0.5 + 0.5;
      if (h > 0.42 && h < 10) {
        tmp.lerp(cMeadowSun, Math.max(0, patch - 0.55) * 0.85);
        tmp.lerp(cFlowerTint, Math.max(0, patch2 - 0.62) * 0.55);
        const forestD = Math.min(Math.hypot(ox + 72, oz - 6), Math.hypot(ox + 40, oz + 70), Math.hypot(ox - 30, oz + 60));
        if (forestD < 62) tmp.lerp(cForestFloor, (1 - forestD / 62) * 0.5);
        const fine = Math.sin(ox * 1.7) * Math.cos(oz * 1.55) * 0.5 + 0.5;
        tmp.offsetHSL(0, 0, (fine - 0.5) * 0.028);
      }
      // Stufe 17: Sand nur an echten Ufern (See, Oase, Fluss, K√ºste, Inseln),
      // Seegrund dunkel-sandig f√ºr Tiefe ‚Äì keine Sandfl√§chen im Inland.
      const lakeColD = Math.hypot(ox + 34, oz + 42);
      const oasisColD = Math.hypot(ox - 214, oz + 40);
      const pondColD = Math.hypot(ox - 182, oz - 84);
      const teichColD = Math.hypot(ox + 48, oz - 44);
      const spiegelColD = Math.hypot(ox + 140, oz + 520); // Stufe 54
      const smaragdColD = Math.hypot(ox - 700, oz - 30); // Stufe 55
      const shoreD = Math.min(
        Math.abs(lakeColD - 24.5), Math.abs(oasisColD - 9.2), Math.abs(pondColD - 8.2),
        Math.abs(spiegelColD - 43), Math.abs(smaragdColD - 44),
        Math.abs(teichColD - 12),
        distToRiverOld(ox, oz) - 2.4,
        oz > 88 ? Math.abs(oz - 101) : 999,
        Math.abs(Math.hypot(ox + 285, oz - 235) - 54),
        Math.abs(Math.hypot(ox - 235, oz - 238) - 66),
      );
      // Stufe 25: weicher Ufer-√úbergang Gras‚ÜíErde‚ÜíSand‚Üínass, per Rauschen
      // aufgebrochen (keine harten Farbb√§nder); Textur-Blend im Shader unten.
      const effShoreD = shoreD + (n2 - 0.5) * 3.4 + (n - 0.5) * 1.5;
      // v1.9.2: Ufer buendig zur Hoehe ‚Äì Textur folgt der Wasserlinie
      // (h=-0,55) weich ins Wasser, kein Farbband/abgehackte Kante.
      let shore = smooth01((11 - effShoreD) / 11) * smooth01((1.9 - h) / 1.7);
      if (h < 0.45 && shoreD < 13) shore = Math.max(shore, smooth01((0.45 - h) / 1.15) * 0.97);
      shore = Math.max(0, Math.min(1, shore * (0.9 + 0.2 * n)));
      let wet = shoreD < 10 ? smooth01((0.35 - h) / 0.95) : 0;
      if (h < -0.55) wet = Math.max(wet, 0.85);
      shoreArr[i * 2] = shore;
      shoreArr[i * 2 + 1] = wet;
      if (h < -0.55) tmp.copy(new THREE.Color(0xa8946e)).lerp(new THREE.Color(0x4c5a4e), Math.min(1, (-h - 0.55) / 2.4));
      else if (shore > 0.02) tmp.lerp(new THREE.Color(0xe9dcbc), shore * 0.82);
      else if (h > 13) tmp.copy(cRock).lerp(cSnow, Math.min(1, (h - 16) / 12));
      else if (h > 8) tmp.lerp(cRock, (h - 8) / 6);
      void cSand;
      const td = Math.hypot(ox, oz - 72);
      if (td < 30) tmp.lerp(cDirt, 0.45);
      // Biome der neuen Regionen
      const frostD = Math.hypot(ox + 160, oz + 205);
      if (frostD < 118) tmp.lerp(cSnow, Math.min(1, (118 - frostD) / 52) * 0.92);
      const desertD = Math.hypot(ox - 235, oz + 58);
      if (desertD < 108) tmp.lerp(new THREE.Color(0xdcc08a), Math.min(1, (108 - desertD) / 48));
      const moorD = Math.hypot(ox - 175, oz - 70);
      if (moorD < 82) tmp.lerp(new THREE.Color(0x3d4a2e), Math.min(1, (82 - moorD) / 38) * 0.85);
      const highD = Math.hypot(ox + 198, oz + 32);
      if (highD < 86) tmp.lerp(new THREE.Color(0x8a8a5e), Math.min(1, (86 - highD) / 44) * 0.7);
      // Stufe 53: Teilgebiete mit eigener Farbe ‚Äì Ostmark (trockene
      // Wiesen), Westwald (tiefes Gr√ºn), S√ºdwiesen (hell), Nordwildnis.
      const ostD = Math.hypot(ox - 150, oz + 40);
      if (ostD < 78) tmp.lerp(new THREE.Color(0x9aa054), Math.min(1, (78 - ostD) / 40) * 0.55);
      const westD = Math.hypot(ox + 150, oz + 70);
      if (westD < 80) tmp.lerp(new THREE.Color(0x2f5230), Math.min(1, (80 - westD) / 42) * 0.6);
      const suedD = Math.hypot(ox - 72, oz - 88);
      if (suedD < 58) tmp.lerp(new THREE.Color(0x8fae52), Math.min(1, (58 - suedD) / 30) * 0.5);
      // Stufe 54: K√∂nigssteppe ‚Äì goldgr√ºne Weite, trockener nach Norden,
      // Spiegelsee-Ufer sandig, Schnee auf den fernen Nordbergen.
      if (oz < -240 && ox > -330 && ox < 350 && h > 0.42) {
        const steppeT = Math.min(1, (-oz - 240) / 220);
        tmp.lerp(new THREE.Color(0xa8a052), 0.42 + steppeT * 0.3);
        if (spiegelColD < 52 && h < 1.9) tmp.lerp(cSand, Math.max(0, 1 - Math.abs(spiegelColD - 43) / 9) * 0.85);
        if (h > 13) tmp.copy(cRock).lerp(cSnow, Math.min(1, (h - 16) / 12));
        else if (h > 8) tmp.lerp(cRock, (h - 8) / 6);
      }
      // Stufe 55: Smaragdlande ‚Äì sattes Smaragdgr√ºn, Smaragdsee-Ufer
      // sandig, Schnee auf den fernen Ostbergen.
      if (ox > 320 && oz > -580 && oz < 200 && h > 0.42) {
        tmp.lerp(new THREE.Color(0x2e7a4a), 0.5);
        if (smaragdColD < 54 && h < 2.0) tmp.lerp(cSand, Math.max(0, 1 - Math.abs(smaragdColD - 44) / 9) * 0.85);
        if (h > 13) tmp.copy(cRock).lerp(cSnow, Math.min(1, (h - 16) / 12));
        else if (h > 8) tmp.lerp(cRock, (h - 8) / 6);
      }
      // Weg von der Stadt nach Norden
      if (Math.abs(ox) < 3.2 && oz < 72 && oz > -120) tmp.lerp(cDirt, 0.55);
      // Stufe 6: K√ºstenstra√üe Grauwacht ‚Üî Gr√ºnau ‚Üî Salzhafen + Hafenplatz
      const roadZ = 72 + Math.max(0, (-ox - 20)) * 0.1;
      if (ox < -18 && ox > -168 && Math.abs(oz - Math.min(roadZ, 88)) < 3.0) tmp.lerp(cDirt, 0.6);
      const harborD = Math.hypot(ox + 165, oz - 88);
      if (harborD < 34) tmp.lerp(new THREE.Color(0x9a8a6e), 0.55);
      if (harborD < 55 && oz > 104) tmp.lerp(cSand, 0.7);
      // Stufe 8: Aschenlande (dunkle Asche, Lava-Gl√ºhen) & Rebenhain (saftiges Gr√ºn)
      const ashD = Math.hypot(ox - 238, oz + 218);
      if (ashD < 128) tmp.lerp(new THREE.Color(0x453a33), Math.min(1, (128 - ashD) / 50) * 0.94);
      if (ashD < 60) tmp.lerp(new THREE.Color(0x2e2622), Math.min(1, (60 - ashD) / 30) * 0.7);
      for (const [lx1, lz1, lx2, lz2] of LAVA_SEGMENTS_RAW) {
        if (distSeg(ox, oz, lx1, lz1, lx2, lz2) < 2.6) tmp.lerp(new THREE.Color(0xd84315), 0.85);
      }
      // Stufe 10: Pirateninsel ‚Äì tropisches Gr√ºn, Sandstrand, Stadtplatz
      const islColD = Math.hypot(ox + 285, oz - 235);
      if (islColD < 78) {
        if (h < 0.9) tmp.lerp(new THREE.Color(0xe6d29a), 0.9);
        else tmp.lerp(new THREE.Color(0x4e8a3e), Math.min(1, (78 - islColD) / 30) * 0.85);
        const islTownD = Math.hypot(ox + 285, oz - 222);
        if (islTownD < 24) tmp.lerp(new THREE.Color(0xa08a66), 0.55);
        if (Math.abs(ox + 285) < 3.0 && oz > 182 && oz < 252) tmp.lerp(cDirt, 0.6);
        if (Math.abs(oz - 228) < 3.0 && ox > -332 && ox < -240) tmp.lerp(cDirt, 0.55);
      }
      // Stufe 11: Dschungelinsel ‚Äì tiefes Gr√ºn, Sandstrand, Stadtplatz, Wege
      const junColD = Math.hypot(ox - 235, oz - 238);
      if (junColD < 88) {
        if (h < 0.9) tmp.lerp(new THREE.Color(0xe6d29a), 0.9);
        else tmp.lerp(new THREE.Color(0x2e6b34), Math.min(1, (88 - junColD) / 34) * 0.88);
        const junTownD = Math.hypot(ox - 235, oz - 222);
        if (junTownD < 25) tmp.lerp(new THREE.Color(0xa8946e), 0.55);
        if (Math.abs(ox - 235) < 3.0 && oz > 180 && oz < 262) tmp.lerp(cDirt, 0.6);
        if (Math.abs(oz - 230) < 3.0 && ox > 192 && ox < 282) tmp.lerp(cDirt, 0.55);
        if (distSeg(ox, oz, 235, 222, 200, 246) < 2.8) tmp.lerp(cDirt, 0.55);
        if (distSeg(ox, oz, 235, 222, 264, 202) < 2.8) tmp.lerp(cDirt, 0.55);
      }
      const hillsD = Math.hypot(ox + 258, oz - 52);
      if (hillsD < 118) tmp.lerp(new THREE.Color(0x5f9142), Math.min(1, (118 - hillsD) / 48) * 0.75);
      // Weinberg-Reihen bei Rebenhain
      const vineD = Math.min(Math.hypot(ox + 272, oz - 34), Math.hypot(ox + 240, oz - 72));
      if (vineD < 19) {
        const stripe = Math.sin(ox * 1.15) > 0 ? new THREE.Color(0x4a7a34) : new THREE.Color(0x6b4a5e);
        tmp.lerp(stripe, 0.55);
      }
      // Stufe 53: Ganzes Stra√üennetz zwischen den gro√üen Gebieten ‚Äì
      // man sieht im Gel√§nde, welcher Weg in welches Territorium f√ºhrt.
      for (const [rx1, rz1, rx2, rz2] of ROAD_SEGMENTS) {
        if (distSeg(ox, oz, rx1, rz1, rx2, rz2) < 3.0) { tmp.lerp(cDirt, 0.6); break; }
      }
      // Stufe 8: Jahreszeiten-F√§rbung der Landschaft (echter Kalender)
      const inGreen = frostD >= 118 && desertD >= 108 && ashD >= 128 && moorD >= 82 && islColD >= 78 && junColD >= 88 && h >= 0.42 && h < 13;
      if (inGreen && season === "winter") tmp.lerp(cSnow, 0.5);
      else if (inGreen && season === "herbst") tmp.lerp(new THREE.Color(0xa86a32), 0.38);
      else if (inGreen && season === "fruehling") tmp.lerp(new THREE.Color(0x7fae52), 0.3);
      // Stufe 32: Biom-Boden-Texturgewichte (weiche √úberg√§nge, echte
      // Sand-/Schnee-/Asche-/Moor-Textur statt Gras-Textur in Biomfarbe)
      // v1.9.2 dynamisch nach Hoehe: tief = Sand, hoch = Schnee
      groundArr[i * 4] = Math.max(
        Math.max(0, Math.min(1, (108 - desertD) / 48)) * (h < 13 ? 1 : 0),
        smooth01((0.9 - h) / 1.3) * smooth01((13 - shoreD) / 13),
      );
      groundArr[i * 4 + 1] = Math.max(
        Math.max(0, Math.min(1, (118 - frostD) / 52)),
        smooth01((h - 11) / 8),
        inGreen && season === "winter" ? 0.45 : 0,
      );
      groundArr[i * 4 + 2] = Math.max(0, Math.min(1, (128 - ashD) / 50));
      groundArr[i * 4 + 3] = Math.max(
        Math.max(0, Math.min(1, (82 - moorD) / 38)) * 0.9,
        Math.max(0, Math.min(1, (86 - highD) / 44)) * 0.55,
      );
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aShore", new THREE.BufferAttribute(shoreArr, 2));
    geo.setAttribute("aGround", new THREE.BufferAttribute(groundArr, 4));
    geo.computeVertexNormals();
    // Stufe 38: Terrain als MeshStandardMaterial + onBeforeCompile
    // (Stufe 31‚Äì37 MeshStandardNodeMaterial/TSL). Gleiche Formel wie
    // Stufe 25/32: Weltkoordinaten-UVs mit festen Kachelgr√∂√üen in
    // Metern (Gras 4,6 m, Erde 3,2 m, Sand/Kies 2,6 m, Fels 3,4 m),
    // Biom-Texturen (W√ºste/Moor/Asche/Schnee), Steilhang-Fels,
    // Ufer-Blend Gras‚ÜíErde (dirt)‚ÜíSand (gravel hell get√∂nt), nasser
    // Saum dunkler. diffuse = groundTex * material.color (grassBase)
    // * Vertexfarben ‚Äì exakt wie colorNode vorher (colorNode ersetzte
    // Farbe+Map, Vertexfarben multiplizierten danach). Normal-/
    // Roughness-Map bleiben Standard-Chunks (vUv, Repeat der Textur).
    // map ist gesetzt (Anisotropie-Pflege in applySettings + Fallback),
    // der map_fragment-Chunk wird durch die Formel unten ersetzt.
    const grassBase = this.materials().grassDetail!;
    const groundMat = new THREE.MeshStandardMaterial({
      color: grassBase.color.clone(),
      map: grassBase.map,
      normalMap: grassBase.normalMap,
      normalScale: grassBase.normalScale.clone(),
      roughnessMap: grassBase.roughnessMap,
      roughness: grassBase.roughness,
      metalness: grassBase.metalness,
      vertexColors: true,
    });
    groundMat.userData.auralisNoMerge = true; // aShore/aGround-Attribute nie wegmergen
    const dirtTex = this.materials().dirt!.map;
    const gravelTex = this.materials().gravel!.map;
    const stoneTex = this.materials().stone!.map;
    if (grassBase.map && dirtTex && gravelTex) {
      const grassMap = grassBase.map;
      groundMat.onBeforeCompile = (shader) => {
        shader.uniforms.uGrassMap = { value: grassMap };
        shader.uniforms.uDirtMap = { value: dirtTex };
        shader.uniforms.uGravelMap = { value: gravelTex };
        shader.uniforms.uStoneMap = { value: stoneTex ?? gravelTex };
        shader.vertexShader = /* glsl */ `
          attribute vec2 aShore;
          attribute vec4 aGround;
          varying vec2 vShore;
          varying vec4 vGroundW;
          varying vec3 vGroundWorldPos;
          varying float vGroundNormalY;
        ` + shader.vertexShader.replace(
          "#include <project_vertex>",
          /* glsl */ `#include <project_vertex>
            vShore = aShore;
            vGroundW = aGround;
            vGroundWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
            vGroundNormalY = normal.y;`,
        );
        shader.fragmentShader = /* glsl */ `
          uniform sampler2D uGrassMap;
          uniform sampler2D uDirtMap;
          uniform sampler2D uGravelMap;
          uniform sampler2D uStoneMap;
          varying vec2 vShore;
          varying vec4 vGroundW;
          varying vec3 vGroundWorldPos;
          varying float vGroundNormalY;
        ` + shader.fragmentShader.replace(
          "#include <map_fragment>",
          /* glsl */ `
          {
            vec2 wp = vGroundWorldPos.xz;
            // Zweite, versetzt skalierte Gras-Probe bricht das Kachel-Raster auf
            vec3 grassTexC = mix(
              texture2D(uGrassMap, wp / 4.6).rgb,
              texture2D(uGrassMap, wp / 13.7 + vec2(0.37, 0.61)).rgb,
              0.38);
            vec3 dirtTexC = texture2D(uDirtMap, wp / 3.2).rgb * vec3(1.12, 0.98, 0.78);
            vec3 sandTexC = texture2D(uGravelMap, wp / 2.6).rgb * vec3(1.32, 1.18, 0.88);
            vec3 groundTex = grassTexC;
            // Biome mit eigener Boden-Textur statt Gras in Biomfarbe
            groundTex = mix(groundTex, sandTexC * vec3(1.06, 0.98, 0.82), smoothstep(0.05, 0.85, vGroundW.x)); // W√ºste
            groundTex = mix(groundTex, dirtTexC * vec3(0.62, 0.66, 0.5), smoothstep(0.05, 0.85, vGroundW.w)); // Moor/Hochland
            groundTex = mix(groundTex, dirtTexC * vec3(0.42, 0.4, 0.42), smoothstep(0.05, 0.9, vGroundW.z)); // Asche
            vec3 snowTexC = texture2D(uGravelMap, wp / 3.8).rgb * vec3(1.5, 1.55, 1.65);
            groundTex = mix(groundTex, snowTexC, smoothstep(0.08, 0.9, vGroundW.y)); // Schnee
            // Steilh√§nge: Fels-Textur nach Gel√§ndeneigung (kein Gras an Klippen)
            vec3 rockTexC = texture2D(uStoneMap, wp / 3.4).rgb * vec3(1.05, 1.02, 0.98);
            float slope = 1.0 - smoothstep(0.62, 0.86, vGroundNormalY);
            groundTex = mix(groundTex, rockTexC, slope * mix(1.0, 0.25, vGroundW.y));
            // v1.9.2: Hoehen-dynamisch + Ufer buendig ins Wasser muenden
            float hgt = vGroundWorldPos.y;
            groundTex = mix(groundTex, sandTexC, smoothstep(0.9, -0.4, hgt) * smoothstep(0.02, 0.5, vShore.x));
            groundTex = mix(groundTex, snowTexC, smoothstep(11.0, 19.0, hgt) * smoothstep(0.45, 0.8, vGroundNormalY));
            groundTex = mix(groundTex, dirtTexC, smoothstep(0.04, 0.55, vShore.x));
            groundTex = mix(groundTex, sandTexC, smoothstep(0.4, 0.95, vShore.x));
            groundTex *= mix(1.0, 0.62, vShore.y);
            diffuseColor.rgb *= groundTex;
          }`,
        );
      };
      // Eigener Cache-Key: Terrain-Programm nie mit Standard-Materialien
      // verwechseln (onBeforeCompile-Code steht sonst im Key).
      groundMat.customProgramCacheKey = () => "auralis-terrain-v192";
    }
    const ground = new THREE.Mesh(geo, groundMat);
    ground.position.set(300 * WORLD_SCALE, 0, -225 * WORLD_SCALE); // Stufe 55: Nord- + Ostlande
    ground.receiveShadow = true;
    s.add(ground);
    this.terrainMesh = ground; // Stufe 28.2: in Instanzen/Vorschau ausblenden

    // Stufe 26: EIN Wasser als eine Ebene auf Wasserspiegel-H√∂he (-0,55)
    // unter der ganzen Map (Ronnys Idee). Meer, Stillsee und Silberfluss
    // liegen alle auf diesem Niveau (Flussbett/Seegrund/K√ºste sind darunter
    // eingeschnitten), also erscheint Wasser genau dort, wo das Gel√§nde
    // tiefer liegt ‚Äì keine separaten Fluss-/See-/Meer-St√ºcke mit Kanten
    // oder Scheiben √ºber Land mehr. Nur die erh√∂hte Oase (+1,0) und der
    // Moor-Teich behalten eigene kleine Fl√§chen.
    this.water = new THREE.Mesh(
      // Stufe 55: Wasserspiegel auch um Nord- + Ostlande (roh 2800 √ó 2400)
      new THREE.PlaneGeometry(2800 * WORLD_SCALE, 2400 * WORLD_SCALE, this.lowPower ? 64 : 128, this.lowPower ? 64 : 128),
      this.makeWaterMaterial({ foamMode: 4, opacity: 0.84, waveAmp: 0.035 }),
    );
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.set(300 * WORLD_SCALE, -0.55, -225 * WORLD_SCALE);
    this.water.renderOrder = 2;
    s.add(this.water);
    this.lake = this.water; // Kompatibilit√§t (Sichtbarkeits-Listen)
    this.buildWaterExtras();

  }

  /** Stufe 37: Weltbau phasenweise, jede Phase gemessen + Ladebalken. */
  private async buildWorldAsync(): Promise<void> {
    this.loadStartedAt = performance.now();
    // v4.8.3: Nur setTimeout(0) ‚Äì kein rAF, sonst h√§ngt jede Phase an
    // einem Render-Frame der unfertigen Welt. Browser malt die
    // Lade-UI zwischen den Phasen trotzdem (3D ist pausiert).
    const yieldUi = () => new Promise<void>((r) => setTimeout(r, 0));
    const phases: [string, number, () => void][] = [
      ["Gel√§nde & Wasser", 4, () => this.buildTerrainWater()],
      ["Charakter", 10, () => { if (!this.menuStageBuilt) this.buildPlayer(); }],
      ["Stadt Grauwacht (H√§user & Wege)", 16, () => this.buildTown()],
      ["Handwerksviertel", 22, () => this.buildCraftQuarter()],
      ["Stadt-Deko", 26, () => this.buildTownDecor()],
      ["Hafenstadt Salzhafen", 31, () => this.buildHarborCity()],
      ["D√∂rfer", 37, () => this.buildVillages()],
      ["St√§lle & Reittiere", 41, () => this.buildStables()],
      ["Tiere & Leben", 45, () => { this.buildWildlife(); this.buildRegionLife(); }],
      ["Spielerhaus & Gildenhalle", 50, () => { this.buildHouseInstance(); this.buildGuildHall(); if (!this.menuStageBuilt) this.buildPreviewStage(); }],
      ["Festung & Ruinen", 55, () => { this.buildFortress(); this.buildRuins(); }],
      ["Regionen", 61, () => this.buildRegions()],
      ["Neue Regionen (W√ºste/Frost/Asche)", 67, () => this.buildNewRegions()],
      ["Pirateninsel", 71, () => this.buildPirateIsland()],
      ["Dschungelinsel", 75, () => this.buildJungle()],
      ["Tiefenstadt (neutral, 480 √ó 480 m)", 79, () => this.buildUndergroundCity()],
      ["Nordlande & Ostlande (Welt gr√∂√üer)", 80, () => { this.buildNorth54(); this.buildEast55(); }], // Stufe 54/55: Bau-Koordinaten, vor Vegetation/Skalierung
      ["Vegetation & Natur (B√§ume/Felsen)", 81, () => { this.buildExtraVegetation(); this.buildNature(); this.buildLandscape52(); this.buildTerritories53(); }], // Stufe 52/53: Landschaft + Gebiets-Tore (Bau-Koordinaten, vor Skalierung)
      ["Sammelknoten & Sch√§tze", 85, () => this.buildCollectibles()],
      ["Dungeons & Raids", 88, () => { this.buildDungeons(); this.buildRaids(); }],
      ["Welt skalieren (1,7x)", 90, () => this.scaleWorldPositions()],
      ["Tiefenbahnhof Grauwacht", 91, () => this.buildTiefenbahnhof()],
      ["Mauern, Palisaden & Orts-Stil", 93, () => this.buildStage32()],
      ["Deko-Paket", 95, () => this.buildDecorPack()],
      ["Himmel", 96, () => this.buildSky()],
      ["NPCs & Gegner spawnen", 97, () => this.spawnAll()],
      ["Optimierung (Batching/Instanzen/Culling)", 98, () => this.perfInit()],
    ];
    for (const [name, pct, fn] of phases) {
      await yieldUi();
      await loadPhase(name, pct, fn);
      debugLog("LADEN", `Szenen-Objekte bisher: ${this.scene.children.length} Top-Level${memInfo()}`);
    }
    // Stufe 41: Kollision zuordnen + fehlende erg√§nzen, BEVOR Live-
    // Daten angewendet werden ‚Äì auch wenn welt-overrides.json leer ist
    // (H√§user/Mauern/Tore haben dann im Spiel trotzdem Kollision).
    // Batching kurz √ºberf√ºhren (BBoxen), danach wiederherstellen.
    await loadPhase("Kollision zuordnen (H√§user, Mauern, Tore)", 98, () => {
      // Kein Batching-√úberf√ºhren hier (Kosten): Typ-Radien + Footprints
      // reichen f√ºr Zuordnung/Auto; finale Zuordnung mit BBoxen l√§uft
      // bei Overrides/Editor-Start nach dem √úberf√ºhren.
      this.captureEditorOrigins();
      debugLog("EDITOR", `Kollision bereit: ${this.editorColliderClaimed.size}/${this.colliders.length} zugeordnet, ${this.editorColliderRecords.filter((r) => !r.deleted && !r.owner).length} verwaist`);
    });
    await loadPhase("Live-Daten laden (welt-overrides.json von GitHub Pages)", 98, async () => {
      // Overrides-Fehler d√ºrfen den Weltbau nie killen (Stufe 39):
      // Originalwelt + sichtbarer Stand statt worldReady=false f√ºr immer.
      try { await this.loadWeltOverrides(); }
      catch (err) {
        this.logEngineError("Live-Daten", err);
        this.weltOverridesStand = { ...(this.weltOverridesStand ?? weltOverridesInfo(null, "")), fehler: err instanceof Error ? err.message : String(err) };
      }
    });
    this.applySettings();
    this.refreshMountVisual();
    this.refreshCompanionVisual();
    const p = this.state.pos;
    this.player.position.set(p.x, this.groundHeightAt(p.x, p.z) + 0.03, p.z);
    // Stufe 39: Im Editor keine Men√º-Vorschau (Held auf Podest weit drau√üen)
    // und kein menuMode-Gate ‚Äì direkt Editor-f√§hig. Im Spiel wie bisher.
    if (this.editorAppMode) {
      this.previewMode = false;
      this.menuMode = false;
      this.uiOpen = false;
    } else if (!this.menuStageBuilt) {
      this.setPreviewMode(true, "right", true);
    }
    // v4.8.2: Mit Men√º-B√ºhne bleibt Vorschau aus ‚Äì startGame hat den
    // Spieler schon gesetzt, Kamera wird dort gesnappt (kein Fade-in).
    // Stufe 40: ALLE Material-Programme einmalig in der Ladephase
    // kompilieren (nicht mehr nur nahe Repr√§sentanten im Hintergrund),
    // damit es im Spiel keine Compile-Ruckler beim Sichtbarwerden gibt.
    await loadPhase("Shader werden einmalig vorbereitet", 99, async () => {
      await this.warmupShadersComplete();
    });
    this.worldReady = true;
    const total = Math.round(performance.now() - this.loadStartedAt);
    loadProgress(100, "Fertig");
    debugLog("LADEN", `‚úî Welt komplett geladen in ${total}ms. Phasen: ${loadSummary()}${memInfo()}`);
    try { window.dispatchEvent(new CustomEvent("auralis-world-ready")); } catch { /* egal */ }
  }

  /**
   * Stufe 25/26: Wohnhaus mit deterministischer Variation aus der Position
   * (Seed = x/z): Breite/Tiefe/Stockwerke, Dachform (Sattel/Walm/Pult),
   * Fachwerk-/Putz-/Ziegel-/Stein-/Plankenwand, Fenster, T√ºr, Balkon oder
   * Seitenanbau, Schornstein, Gauben.
   * Stufe 26: Echte Ma√üe in Metern (kein scaleY-Strecken mehr, das D√§cher,
   * T√ºren und Fenster vertikal verzerrt hat), Dach exakt auf der Grundfl√§che
   * mit 0,42‚Äì0,54 m √úberstand und Firsth√∂he proportional zur kleineren
   * Seite, W√§nde mit echten Fenster√∂ffnungen, transparentes Glas und
   * sparsame Inneneinrichtung dahinter (ein gemergtes Mesh, keine Lichter).
   * Kollision/Fu√üabdruck folgen der echten (variierten) Grundfl√§che,
   * Materialien sind geteilt (Palette in materials()).
   */
  private house(
    x: number, z: number, rot: number, w0: number, d0: number,
    _wall: number, roof: number, signText?: string, // _wall: Wandfarbe kommt seit Stufe 25 aus dem Seed
  ) {
    const rng = seededRng(x, z, 25);
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)]!;
    const w = w0 * 1.04 * (0.94 + rng() * 0.12);
    const d = d0 * 1.04 * (0.94 + rng() * 0.12);
    const floors = rng() < 0.45 ? 2 : 1;
    const baseY = 0.45; // Sockel-Oberkante / Erdgeschoss-Boden
    const groundH = 2.9;
    const upperH = 2.65;
    const wallH = floors === 2 ? groundH + upperH : groundH + 0.25;
    const wallTop = baseY + wallH;
    const splitY = floors === 2 ? baseY + groundH : 0;
    const eaveY = wallTop + 0.14; // Traufe √ºber dem Traufbalken
    const roofForm = rng() < 0.52 ? "sattel" : rng() < 0.82 ? "walm" : "pult";
    const ridgeAlongX = w >= d ? rng() < 0.85 : rng() < 0.15;
    const across = ridgeAlongX ? d : w;
    const roofH = roofForm === "sattel"
      ? Math.max(1.9, Math.min(3.6, across * (0.44 + rng() * 0.1)))
      : roofForm === "walm"
        ? Math.max(1.9, Math.min(3.4, Math.min(w, d) * (0.42 + rng() * 0.1)))
        : Math.max(1.5, Math.min(2.7, d * (0.3 + rng() * 0.06)));
    const eave = 0.42 + rng() * 0.12; // einheitlicher, moderater √úberstand
    const annexSide = rng() < 0.34 ? (rng() < 0.5 ? -1 : 1) : 0;
    const annexW = annexSide ? 2.2 + rng() * 0.9 : 0;
    const annexD = d * (0.54 + rng() * 0.14);
    const annexH = 2.45;
    const balcony = !annexSide && floors === 2 && rng() < 0.65;
    const doorX = pick([-w / 4, 0, 0, w / 4] as const);
    const jetty = floors === 2 ? 0.12 + rng() * 0.12 : 0;
    const mats = this.materials();
    const timber = pick([0x4a3520, 0x3d2c1c, 0x5a4030, 0x4a3226] as const);
    const shutterColor = pick([0x2a6b5e, 0x7a3b2a, 0x4a5a6a, 0x5a4a8a, 0x6b7a3a, 0x8a5a2a] as const);
    const wallStyle = rng();
    const wallMat = wallStyle < 0.42
      ? pick([mats.fachwerk!, mats.fachwerkB!, mats.fachwerkC!])
      : wallStyle < 0.72
        ? pick([mats.plasterA!, mats.plasterB!, mats.plasterC!, mats.plasterRose!, mats.plasterSage!, mats.plasterSky!])
        : wallStyle < 0.82 ? mats.brickWall!
        : wallStyle < 0.91 ? mats.stoneWall!
        : mats.planksWall!;
    const upperMat = floors === 2 && rng() < 0.5
      ? pick([mats.fachwerk!, mats.fachwerkB!, mats.fachwerkC!, mats.planksDark!])
      : wallMat;
    const roofFamily = roof === 0x2a6b5e || roof === 0x2e7a35
      ? [mats.shingleTeal!, mats.shingleGreen!, mats.shingleDark!]
      : roof === 0x4a5a6a
        ? [mats.shingleSlate!, mats.shingleDark!, mats.shingleBrown!]
        : [mats.shingleRed!, mats.shingleTerra!, mats.shingleBrown!, mats.shinglePlum!];
    const roofMat = rng() < 0.78
      ? pick(roofFamily)
      : pick([mats.shingleRed!, mats.shingleTerra!, mats.shingleTeal!, mats.shingleSlate!, mats.shingleBrown!, mats.shingleGreen!, mats.shingleDark!, mats.shinglePlum!]);

    // Stufe 26: Platzierung sichern (√úberlappung/Wasser/Fluss/Hang) ‚Äì
    // notfalls deterministisch versetzen, sonst Haus auslassen.
    {
      const placed = this.findPlacement(
        x + annexSide * annexW * 0.5, z, w + annexW, d, rot);
      if (!placed) return new THREE.Group();
      x = placed[0] - annexSide * annexW * 0.5;
      z = placed[1];
    }
    this.registerFootprint(x, z, w + annexW + 1.6, d + 2.2, rot);
    this.addBoxCollider(x, z, w, d, rot, undefined, eaveY + roofH);
    const g = new THREE.Group();
    const y = terrainHeight(x, z);
    g.position.set(x, y, z);
    g.rotation.y = rot;
    const hCos = Math.cos(rot);
    const hSin = Math.sin(rot);
    let hMin = y;
    for (const [lx, lz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, d / 2 + 1.3],
      [annexSide * (w / 2 + annexW), 0]] as const)
      hMin = Math.min(hMin, terrainHeight(x + lx * hCos + lz * hSin, z - lx * hSin + lz * hCos));
    const hFoundH = Math.max(1.7, y + 0.5 - (hMin - 0.9));
    this.boxMat(g, w + 0.65, hFoundH, d + 0.65, 0, 0.5 - hFoundH / 2, 0, mats.stone!);

    const deco: THREE.BufferGeometry[] = [];
    const glassParts: THREE.BufferGeometry[] = [];
    const flowerPick = () => pick([0xe57373, 0xf2a7c3, 0xffe082, 0xba68c8] as const);

    // ‚îÄ‚îÄ Fensterplan (vor den W√§nden, damit √ñffnungen exakt passen) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const winW = 0.82 + rng() * 0.16;
    const winH = 1.08 + rng() * 0.18;
    type Win = { wall: "front" | "back" | "left" | "right"; u: number; cy: number; upper: boolean };
    const windows: Win[] = [];
    const frontRow = (cy: number, upper: boolean) => {
      const count = w > 10 ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const wx = -w / 2 + ((i + 0.5) / count) * w + (rng() - 0.5) * 0.4;
        if (!upper && Math.abs(wx - doorX) < 1.4) continue;
        if (upper && balcony && Math.abs(wx - doorX) < 1.55) continue;
        windows.push({ wall: "front", u: wx, cy, upper });
      }
    };
    frontRow(baseY + 1.62, false);
    if (floors === 2) frontRow(splitY + 1.5, true);
    const backRow = (cy: number, upper: boolean) => {
      const count = upper ? 3 : 3;
      for (let i = 0; i < count; i++)
        windows.push({ wall: "back", u: -w / 2 + ((i + 0.5) / count) * w + (rng() - 0.5) * 0.4, cy, upper });
    };
    backRow(baseY + 1.62, false);
    if (floors === 2) backRow(splitY + 1.5, true);
    for (const side of [-1, 1] as const) {
      const count = d > 8.6 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const wz = -d / 2 + ((i + 0.5) / count) * d + (rng() - 0.5) * 0.4;
        if (annexSide === side && Math.abs(wz + d * 0.08) < annexD / 2 + 0.55) {
          // Anbau verdeckt Erdgeschoss; Obergeschoss-Fenster bleibt m√∂glich
          if (floors === 2) windows.push({ wall: side < 0 ? "left" : "right", u: wz, cy: splitY + 1.5, upper: true });
          continue;
        }
        windows.push({ wall: side < 0 ? "left" : "right", u: wz, cy: baseY + 1.62, upper: false });
        if (floors === 2 && rng() < 0.75)
          windows.push({ wall: side < 0 ? "left" : "right", u: wz, cy: splitY + 1.5, upper: true });
      }
    }

    // ‚îÄ‚îÄ W√§nde mit echten √ñffnungen (je Geschoss ein gemergtes Mesh) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const thick = 0.24;
    const buildWalls = (ww: number, dd: number, base: number, hh: number, upper: boolean, material: THREE.Material) => {
      const holesFor = (wallName: Win["wall"]): WallHole[] => {
        const holes = windows
          .filter((win) => win.wall === wallName && win.upper === upper)
          .map((win) => ({ u: win.u, y: win.cy - base, w: winW, h: winH }));
        if (wallName === "front" && !upper)
          holes.push({ u: doorX, y: 1.1, w: 1.16, h: 2.2 }); // T√ºr√∂ffnung
        if (wallName === "front" && upper && balcony)
          holes.push({ u: doorX, y: 1.05, w: 1.05, h: 2.1 }); // Balkont√ºr
        return holes;
      };
      const panels: THREE.BufferGeometry[] = [];
      const panel = (len: number, holes: WallHole[], px: number, pz: number, ry: number) => {
        const geo = wallPanelGeometry(len, hh, thick, holes);
        const m = new THREE.Matrix4().makeRotationY(ry).setPosition(px, base, pz);
        geo.applyMatrix4(m);
        panels.push(geo);
      };
      panel(ww, holesFor("front"), 0, dd / 2 - thick / 2, 0);
      panel(ww, holesFor("back"), 0, -dd / 2 + thick / 2, 0);
      panel(dd - thick * 2, holesFor("left"), -ww / 2 + thick / 2, 0, -Math.PI / 2);
      panel(dd - thick * 2, holesFor("right"), ww / 2 - thick / 2, 0, -Math.PI / 2);
      const geo = mergeGeometries(panels.map((p) => (p.index ? p.toNonIndexed() : p)), false);
      if (geo) {
        const mesh = new THREE.Mesh(geo, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        g.add(mesh);
      }
    };
    buildWalls(w, d, baseY, floors === 2 ? groundH : wallH, false, wallMat);
    if (floors === 2) {
      buildWalls(w + jetty * 2, d + jetty * 2, splitY, upperH, true, upperMat);
      this.addBox(g, w + jetty * 2 + 0.24, 0.24, d + jetty * 2 + 0.24, 0, splitY, 0, timber);
    }
    // Traufbalken rundum (Dach sitzt darauf, eaveY = Oberkante)
    this.addBox(g, w + jetty * 2 + 0.3, 0.28, d + jetty * 2 + 0.3, 0, wallTop, 0, timber);

    // Fenster-Einheiten (Rahmen/Sprossen/L√§den/Glas) in die Merge-Listen
    for (const win of windows) {
      const ww = win.upper ? w + jetty * 2 : w;
      const dd = win.upper ? d + jetty * 2 : d;
      const shutters = win.wall === "back" ? rng() < 0.35 : rng() < 0.7;
      const flowers = win.wall === "front" && rng() < 0.45;
      if (win.wall === "front")
        windowUnitParts(deco, glassParts, win.u, win.cy, dd / 2, 0, winW, winH, timber, shutters ? shutterColor : null, flowers, flowerPick);
      else if (win.wall === "back")
        windowUnitParts(deco, glassParts, win.u, win.cy, -dd / 2, Math.PI, winW, winH, timber, shutters ? shutterColor : null, false, flowerPick);
      else if (win.wall === "left")
        windowUnitParts(deco, glassParts, -ww / 2, win.cy, win.u, -Math.PI / 2, winW, winH, timber, shutters ? shutterColor : null, false, flowerPick);
      else
        windowUnitParts(deco, glassParts, ww / 2, win.cy, win.u, Math.PI / 2, winW, winH, timber, shutters ? shutterColor : null, false, flowerPick);
    }
    if (balcony) // Balkont√ºr als verglaste T√ºr in der √ñffnung
      windowUnitParts(deco, glassParts, doorX, splitY + 1.05, (d + jetty * 2) / 2, 0, 1.05, 2.1, timber, null, false, flowerPick);

    // Fachwerk-Eckpfosten + Schwellen (auch auf Putz, sparsam)
    if (rng() < (wallStyle < 0.42 ? 0.55 : 1)) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        deco.push(colored(boxGeometry(0.26, wallH, 0.26), timber, sx * (w / 2 - 0.02), baseY + wallH / 2, sz * (d / 2 - 0.02)));
      for (const sz of [-1, 1])
        deco.push(colored(boxGeometry(w + 0.06, 0.2, 0.1), timber, 0, baseY + 0.14, sz * (d / 2 + 0.01)));
    }

    // ‚îÄ‚îÄ Dach: exakt Grundfl√§che + √úberstand, First ‚àù kleinere Seite ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const ridgeY = eaveY + roofH;
    if (roofForm === "walm") {
      const roofMesh = new THREE.Mesh(hipRoofGeometry(w + jetty * 2, d + jetty * 2, roofH, eave), roofMat);
      roofMesh.position.y = eaveY;
      roofMesh.castShadow = true;
      roofMesh.receiveShadow = true;
      g.add(roofMesh);
      deco.push(...eaveTrimParts(w + jetty * 2, d + jetty * 2, eave, eaveY, timber));
      // Firstbalken auf dem kurzen First
      const rh = Math.abs(w - d) / 2;
      if (rh > 0.4)
        deco.push(colored(
          boxGeometry(w >= d ? rh * 2 + 0.3 : 0.26, 0.16, w >= d ? 0.26 : rh * 2 + 0.3),
          timber, 0, ridgeY + 0.04, 0));
    } else if (roofForm === "pult") {
      // Pultdach: eine Schr√§ge, hohe Seite hinten, Keilw√§nde an den Seiten
      const run = d + eave * 2;
      const slabLen = Math.hypot(run, roofH);
      const slab = this.boxMat(g, w + eave * 2, 0.16, slabLen, 0, eaveY + roofH / 2, 0, roofMat);
      slab.rotation.x = Math.atan2(roofH, run);
      for (const side of [-1, 1]) {
        const shape = new THREE.Shape();
        shape.moveTo(-d / 2, 0);
        shape.lineTo(d / 2, 0);
        shape.lineTo(d / 2, roofH + 0.14);
        shape.closePath();
        const wedge = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false }), wallMat);
        wedge.rotation.y = Math.PI / 2;
        wedge.position.set(side * (w / 2) - 0.11, wallTop, 0);
        wedge.castShadow = true;
        wedge.receiveShadow = true;
        g.add(wedge);
      }
      this.boxMat(g, w, roofH + 0.14, 0.24, 0, wallTop + (roofH + 0.14) / 2, -d / 2 + 0.12, wallMat);
      if (roofH > 1.9) { // kleines Fenster in der hohen R√ºckwand
        deco.push(colored(boxGeometry(0.78, 0.95, 0.06), 0x4a3421, -w * 0.22, wallTop + roofH * 0.52, -d / 2 - 0.03));
        windowUnitParts(deco, glassParts, -w * 0.22, wallTop + roofH * 0.52, -d / 2 - 0.12, Math.PI, 0.6, 0.78, timber, null, false, flowerPick);
      }
      deco.push(
        colored(boxGeometry(w + eave * 2 + 0.06, 0.2, 0.07), timber, 0, eaveY - 0.08, d / 2 + eave),
        colored(boxGeometry(w + eave * 2, 0.05, eave + 0.14), timber, 0, eaveY - 0.03, d / 2 + eave / 2 - 0.03),
      );
    } else {
      // Satteldach: zwei Schr√§gen + Giebel b√ºndig an den Stirnw√§nden
      const along = ridgeAlongX ? w : d;
      const half = across / 2 + eave;
      const slopeLen = Math.hypot(half, roofH);
      const ang = Math.atan2(roofH, half);
      for (const side of [-1, 1]) {
        const slope = this.boxMat(g,
          ridgeAlongX ? along + eave * 2 : slopeLen, 0.16,
          ridgeAlongX ? slopeLen : along + eave * 2,
          ridgeAlongX ? 0 : side * half / 2, eaveY + roofH / 2, ridgeAlongX ? side * half / 2 : 0,
          roofMat);
        if (ridgeAlongX) slope.rotation.x = side * ang;
        else slope.rotation.z = -side * ang;
      }
      deco.push(colored(
        boxGeometry(ridgeAlongX ? along + eave * 2 : 0.28, 0.2, ridgeAlongX ? 0.28 : along + eave * 2),
        timber, 0, ridgeY + 0.05, 0));
      // Traufleisten an den beiden Traufseiten
      for (const side of [-1, 1]) {
        if (ridgeAlongX)
          deco.push(colored(boxGeometry(along + eave * 2, 0.18, 0.07), timber, 0, eaveY - 0.07, side * half));
        else
          deco.push(colored(boxGeometry(0.07, 0.18, along + eave * 2), timber, side * half, eaveY - 0.07, 0));
      }
      for (const end of [-1, 1]) {
        const shape = new THREE.Shape();
        shape.moveTo(-across / 2, 0);
        shape.lineTo(across / 2, 0);
        shape.lineTo(0, roofH + 0.14);
        shape.closePath();
        const gable = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false }), wallMat);
        gable.castShadow = true;
        gable.receiveShadow = true;
        if (ridgeAlongX) {
          gable.rotation.y = Math.PI / 2;
          gable.position.set(end * (w / 2) - 0.12, wallTop, 0);
        } else {
          gable.position.set(0, wallTop, end * (d / 2) - 0.12);
        }
        g.add(gable);
        // Giebelfenster mit dunkler R√ºckwand (Dachboden), b√ºndig im Giebel
        if (roofH > 2.15 && rng() < 0.8) {
          const gy = wallTop + roofH * 0.4;
          if (ridgeAlongX) {
            deco.push(colored(boxGeometry(0.06, 0.92, 0.74), 0x4a3421, end * (w / 2 + 0.04), gy, 0));
            windowUnitParts(deco, glassParts, end * (w / 2 + 0.14), gy, 0, end * Math.PI / 2, 0.55, 0.75, timber, null, false, flowerPick);
          } else {
            deco.push(colored(boxGeometry(0.74, 0.92, 0.06), 0x4a3421, 0, gy, end * (d / 2 + 0.04)));
            windowUnitParts(deco, glassParts, 0, gy, end * (d / 2 + 0.14), end > 0 ? 0 : Math.PI, 0.55, 0.75, timber, null, false, flowerPick);
          }
        }
      }
    }

    // ‚îÄ‚îÄ Schornstein(e) auf dem First (Pult: an der hohen Seite) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const chimneys = rng() < 0.75 ? 1 : rng() < 0.3 ? 2 : 0;
    for (let i = 0; i < chimneys; i++) {
      let cx = 0;
      let cz = 0;
      let topY = ridgeY + 0.78;
      if (roofForm === "pult") {
        cx = (i === 0 ? 1 : -1) * w * 0.26;
        cz = -d / 2 + 0.55;
        topY = ridgeY + 0.65;
      } else if (roofForm === "walm") {
        const rh = Math.abs(w - d) / 2;
        const t = (i === 0 ? 1 : -1) * Math.min(rh * 0.65, w * 0.22);
        if (w >= d) cx = t; else cz = t;
      } else {
        const t = (i === 0 ? 1 : -1) * (ridgeAlongX ? w : d) * 0.24;
        if (ridgeAlongX) cx = t; else cz = t;
      }
      const chH = 2.1;
      this.boxMat(g, 0.56, chH, 0.56, cx, topY - chH / 2, cz, mats.stone!);
      this.addBox(g, 0.74, 0.16, 0.74, cx, topY + 0.06, cz, 0x5a544c);
      deco.push(colored(boxGeometry(0.34, 0.3, 0.34), 0x6b6257, cx, topY + 0.28, cz));
    }

    // ‚îÄ‚îÄ Dachgauben b√ºndig auf der Frontschr√§ge (Sattel l√§ngs / Walm) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const dormerOk = roofForm === "walm" || (roofForm === "sattel" && ridgeAlongX);
    const dormers = dormerOk && rng() < 0.6 ? (rng() < 0.3 ? 2 : 1) : 0;
    for (let i = 0; i < dormers; i++) {
      const maxDx = Math.max(0.9, w / 2 - 1.55);
      const dx = dormers === 1 ? (rng() - 0.5) * maxDx : (i === 0 ? -maxDx * 0.66 : maxDx * 0.66);
      const zF = d / 2 - 0.5; // Gaubenfront knapp hinter der Fassade
      const bodyBase = eaveY - 0.28;
      const bodyTop = bodyBase + 1.32;
      this.boxMat(g, 1.16, 1.32, 1.35, dx, bodyBase + 0.66, zF - 0.67, wallMat);
      deco.push(colored(boxGeometry(0.8, 1.02, 0.05), 0x4a3421, dx, bodyBase + 0.7, zF - 0.01));
      windowUnitParts(deco, glassParts, dx, bodyBase + 0.7, zF + 0.07, 0, 0.62, 0.86, timber, null, false, flowerPick);
      // Eigenes kleines Satteldach, hinten in die Hauptschr√§ge laufend
      for (const side of [-1, 1]) {
        const slab = this.boxMat(g, 0.8, 0.09, 1.6, dx + side * 0.32, bodyTop + 0.2, zF - 0.55, roofMat);
        slab.rotation.z = -side * 0.6;
      }
      deco.push(colored(boxGeometry(0.14, 0.1, 1.6), timber, dx, bodyTop + 0.42, zF - 0.55));
      const tri = new THREE.Shape();
      tri.moveTo(-0.58, 0);
      tri.lineTo(0.58, 0);
      tri.lineTo(0, 0.44);
      tri.closePath();
      const dormerGable = new THREE.Mesh(
        new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), wallMat);
      dormerGable.position.set(dx, bodyTop, zF - 0.08);
      dormerGable.castShadow = true;
      g.add(dormerGable);
    }

    // ‚îÄ‚îÄ T√ºr, Vorbau, Stufe, Laterne ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    this.boxMat(g, 1.16, 2.2, 0.1, doorX, baseY + 1.1, d / 2 + 0.02, mats.woodPlanks!);
    deco.push(
      colored(boxGeometry(1.5, 0.18, 0.2), timber, doorX, baseY + 2.32, d / 2 + 0.04),
      colored(boxGeometry(0.18, 2.35, 0.2), timber, doorX - 0.68, baseY + 1.17, d / 2 + 0.04),
      colored(boxGeometry(0.18, 2.35, 0.2), timber, doorX + 0.68, baseY + 1.17, d / 2 + 0.04),
    );
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), mat(0xc9a24b, 0.3, 0.85));
    knob.position.set(doorX + 0.42, baseY + 1.05, d / 2 + 0.13);
    g.add(knob);
    this.boxMat(g, 2.0, 0.22, 1.05, doorX, 0.16, d / 2 + 0.55, mats.stone!);
    if (rng() < 0.8) { // Vorbau: Dach √ºber der T√ºr (nicht durch sie hindurch)
      for (const px of [doorX - 1.5, doorX + 1.5])
        deco.push(colored(boxGeometry(0.16, 2.85, 0.16), timber, px, 1.42, d / 2 + 1.28));
      const porchRoof = this.addBox(g, 3.45, 0.12, 1.8, doorX, 3.04, d / 2 + 0.72, roof);
      porchRoof.rotation.x = 0.16;
    } else {
      const awning = this.addBox(g, 2.5, 0.09, 1.25, doorX, baseY + 2.62, d / 2 + 0.58, shutterColor);
      awning.rotation.x = 0.3;
    }
    deco.push(colored(boxGeometry(0.07, 0.44, 0.07), timber, doorX + 1.05, baseY + 2.35, d / 2 + 0.28));
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 9, 8),
      new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xff9d3c, emissiveIntensity: 1.9 }),
    );
    lantern.position.set(doorX + 1.05, baseY + 2.05, d / 2 + 0.28);
    g.add(lantern);
    for (const px of [-w / 2 + 1.1, w / 2 - 1.1]) {
      if (Math.abs(px - doorX) < 1.7 || rng() < 0.25) continue;
      deco.push(colored(boxGeometry(1.5, 0.5, 0.7), 0x6b4a2a, px, 0.25, d / 2 + 0.85));
      for (let i = 0; i < 4; i++)
        deco.push(colored(boxGeometry(0.28, 0.34, 0.28), flowerPick(), px - 0.5 + i * 0.34, 0.66, d / 2 + 0.85));
    }
    if (rng() < 0.6) {
      const bx = (rng() < 0.5 ? -1 : 1) * (w / 2 - 0.85);
      if (Math.abs(bx - doorX) > 1.9) {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.35, 0.92, 12), mats.woodPlanks!);
        barrel.position.set(bx, 0.46, d / 2 + 0.78);
        barrel.castShadow = true;
        g.add(barrel);
        this.boxMat(g, 0.82, 0.82, 0.82, bx - Math.sign(bx) * 1.0, 0.41, d / 2 + 0.72, mats.woodPlanks!);
      }
    }

    // ‚îÄ‚îÄ Balkon oder Seitenanbau ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    if (balcony) {
      const balW = 2.9 + rng() * 1.2;
      const balY = splitY + 0.02;
      const frontZ = (d + jetty * 2) / 2;
      deco.push(
        colored(boxGeometry(balW, 0.14, 1.18), timber, doorX, balY, frontZ + 0.62),
        colored(boxGeometry(balW, 0.09, 0.09), timber, doorX, balY + 0.82, frontZ + 1.18),
      );
      const posts = Math.max(4, Math.round(balW / 0.55));
      for (let i = 0; i <= posts; i++)
        deco.push(colored(boxGeometry(0.08, 0.82, 0.08), timber,
          doorX - balW / 2 + (i / posts) * balW, balY + 0.41, frontZ + 1.18));
      for (const px of [doorX - balW / 2 + 0.2, doorX + balW / 2 - 0.2])
        deco.push(colored(boxGeometry(0.14, balY, 0.14), timber, px, balY / 2, frontZ + 1.12));
      for (let i = 0; i < 3; i++)
        deco.push(colored(new THREE.SphereGeometry(0.12, 7, 6), flowerPick(),
          doorX - balW / 3 + i * (balW / 3), balY + 0.92, frontZ + 1.14));
    }
    if (annexSide) {
      const ax = annexSide * (w / 2 + annexW / 2);
      const annexBase = 0.35;
      const annexTop = annexBase + annexH;
      this.boxMat(g, annexW, annexH, annexD, ax, annexBase + annexH / 2, -d * 0.08,
        rng() < 0.5 ? mats.planksDark! : wallMat);
      // Pultdach des Anbaus: hoch an der Hauswand, tief au√üen, Keil gef√ºllt
      this.boxMat(g, 0.26, 0.85, annexD, annexSide * (w / 2 + 0.13), annexTop + 0.32, -d * 0.08, wallMat);
      const annexRoof = this.boxMat(g, annexW + 0.72, 0.14, annexD + 0.66,
        ax, annexTop + 0.3, -d * 0.08, roofMat);
      annexRoof.rotation.z = -annexSide * 0.3;
      // Fenster mit Innen-Diorama (Anbau ist massiv): dunkle R√ºckwand +
      // Tisch-/Kerzen-Silhouette zwischen R√ºckwand und Glas.
      const faceX = annexSide * (w / 2 + annexW);
      const winY = annexBase + annexH * 0.58;
      deco.push(
        colored(boxGeometry(0.05, 1.0, 0.84), 0x4a3421, faceX + annexSide * 0.03, winY, -d * 0.08),
        colored(boxGeometry(0.05, 0.34, 0.62), 0x7a5636, faceX + annexSide * 0.06, winY - 0.3, -d * 0.08),
        colored(new THREE.SphereGeometry(0.06, 7, 6), 0xffd27a, faceX + annexSide * 0.07, winY - 0.02, -d * 0.08),
      );
      windowUnitParts(deco, glassParts, faceX + annexSide * 0.14, winY, -d * 0.08,
        annexSide * Math.PI / 2, 0.68, 0.9, timber, null, false, flowerPick);
      const wx = x + ax * hCos + (-d * 0.08) * hSin;
      const wz = z - ax * hSin + (-d * 0.08) * hCos;
      this.addBoxCollider(wx, wz, annexW, annexD, rot, undefined, annexTop + 0.85);
    }

    // ‚îÄ‚îÄ Innenraum (durch die Fenster sichtbar) + Glas + Deko mergen ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const interiorMesh = mergedPartsMesh(
      houseInteriorParts(w - 0.1, d - 0.1, baseY, wallTop, splitY, rng),
      houseWindowFx().interior, false);
    if (interiorMesh) g.add(interiorMesh);
    const glassMesh = mergedPartsMesh(glassParts, houseWindowFx().glass, false);
    if (glassMesh) {
      glassMesh.renderOrder = 5; // nach Wasser (1‚Äì3), vor Nameplates (10)
      g.add(glassMesh);
    }
    const decoMesh = mergedPartsMesh(deco, houseWindowFx().deco);
    if (decoMesh) g.add(decoMesh);

    // Verkaufsschild am Pfosten im Vorgarten (nicht mehr im/√ºberm Dach)
    if (signText) {
      const sx = doorX + (doorX <= 0 ? 2.7 : -2.7);
      const sz = d / 2 + 2.3;
      this.addBox(g, 0.16, 2.6, 0.16, sx, 1.3, sz, timber);
      // Stufe 43/46: gerade Holztafel, Text vollst√§ndig eingepasst
      const spr = wallSign(`üè† ${signText}`, "#ffe9b0", Math.min(w * 0.62, 5.2), 0.72);
      spr.position.set(sx, 2.35, sz);
      spr.visible = true;
      const sprBack = wallSign(`üè† ${signText}`, "#ffe9b0", Math.min(w * 0.62, 5.2), 0.72);
      sprBack.position.set(sx, 2.35, sz);
      sprBack.rotation.y = Math.PI;
      g.add(spr, sprBack);
    }
    this.scene.add(g);
    // Stufe 33: Haus im Welt-Editor greifbar (Meshes je Material gemergt)
    this.registerEditable(g, "haus", signText ? `Haus: ${signText}` : "Haus", { merge: true });
    return g;
  }

  private torch(x: number, z: number, withLight = false, editorId?: string, editorName = "Fackel") {
    const y = terrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), mat(0x4a3520));
    pole.position.y = 1.3;
    pole.castShadow = true;
    g.add(pole);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffb74d, emissive: 0xff8f00, emissiveIntensity: 2.4 }),
    );
    flame.position.y = 2.75;
    flame.scale.y = 1.5;
    g.add(flame);
    if (withLight && !this.lowPower) {
      const l = new THREE.PointLight(0xff9d3c, 0, 18, 1.6);
      l.position.set(x, y + 2.8, z);
      this.scene.add(l);
      this.torchLights.push(l);
    }
    this.scene.add(g);
    this.registerEditable(g, "deko", editorName, { convertible: true, ...(editorId ? { id: editorId, stabileId: `s:deko:${editorId}` } : {}) });
  }

  private banner(x: number, z: number, colorHex: string, rot = 0, editorId?: string, editorName = "Banner") {
    const y = terrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rot;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 6), mat(0x3a2817));
    pole.position.y = 2.3;
    g.add(pole);
    const cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 2.1),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), side: THREE.DoubleSide, roughness: 0.9 }),
    );
    cloth.position.set(0.62, 3.4, 0);
    cloth.castShadow = true;
    g.add(cloth);
    this.scene.add(g);
    this.registerEditable(g, "deko", editorName, { convertible: true, ...(editorId ? { id: editorId, stabileId: `s:deko:${editorId}` } : {}) });
  }

  private shrine(x: number, z: number, id: string, label: string) {
    this.addCircleCollider(x, z, 0.85);
    const y = terrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    this.addBox(g, 2.2, 0.4, 2.2, 0, 0.2, 0, 0x8a8578);
    const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 3.4, 6), mat(0x9a958a, 0.7));
    ob.position.y = 2.1;
    ob.castShadow = true;
    g.add(ob);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42),
      new THREE.MeshStandardMaterial({ color: 0x7fe7d2, emissive: 0x1fbfa5, emissiveIntensity: 1.6, roughness: 0.2 }),
    );
    crystal.position.y = 4.15;
    crystal.name = "shrineCrystal";
    g.add(crystal);
    this.animated.push(crystal);
    this.scene.add(g);
    this.registerEditable(g, "schrein", `Schrein: ${label}`, { id: `schrein:${id}` });
    this.interactables.push({
      pos: new THREE.Vector3(x, y, z),
      label: `Schnellreise-Schrein: ${label}`,
      action: () => {
        if (!this.state.shrines.includes(id)) {
          this.state.shrines.push(id);
          this.hooks.toast(`Schrein entdeckt: ${label}. Schnellreise √ºber die Weltkarte (M).`, "#7fe7d2");
          this.gainXp(30);
        } else {
          this.hooks.toast("Der Schrein erf√ºllt dich mit Kraft. Leben & Mana regenerieren schneller.", "#7fe7d2");
        }
        this.state.hp = Math.min(maxHp(this.state), this.state.hp + maxHp(this.state) * 0.35);
        this.state.mana = maxMana(this.state);
        this.burst(new THREE.Vector3(W(x), y + 2, W(z)), "#7fe7d2", 26);
        this.sound("chime");
      },
    });
  }

  /** Prozedurale Textur (Holz, Stein, Tapete ‚Ä¶) ‚Äì keine externen Assets. */
  private canvasTexture(
    draw: (g: CanvasRenderingContext2D, s: number) => void,
    repeatX = 1,
    repeatY = 1,
  ): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    draw(g, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  private boxMat(
    parent: THREE.Object3D,
    w: number, h: number, d: number,
    x: number, y: number, z: number,
    material: THREE.Material,
  ): THREE.Mesh {
    const m = new THREE.Mesh(boxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  /**
   * Innenraum-Instanz des eigenen Hauses: von innen viel gr√∂√üer als au√üen
   * (34 √ó 26 m) mit Wohnraum & Kamin, K√ºche, Schlafraum und Lager/Werkbank.
   * Nur das Spielerhaus nutzt diese Dimension; NPC-H√§user betritt man direkt.
   */
  private buildHouseInstance() {
    // Alten Ausbau vollst√§ndig abbauen (Gruppe, Kollisionen, Boden,
    // Interaktionspunkte), damit nichts vom kleineren Haus stehen bleibt.
    if (this.houseInstanceGroup) {
      this.scene.remove(this.houseInstanceGroup);
      this.houseInstanceGroup = null;
    }
    if (this.houseInstanceColliders.length > 0) {
      const old = new Set<Collider>(this.houseInstanceColliders);
      this.colliders = this.colliders.filter((c) => !old.has(c));
      this.houseInstanceColliders = [];
    }
    if (this.houseInstanceFloor) {
      this.floors = this.floors.filter((f) => f !== this.houseInstanceFloor);
      this.houseInstanceFloor = null;
    }
    if (this.houseInstanceSpots.length > 0) {
      const oldPos = new Set(this.houseInstanceSpots.map((sp) => sp.pos));
      this.interactables = this.interactables.filter((i) => !oldPos.has(i.pos));
      this.houseInstanceSpots = [];
    }
    const colliderStart = this.colliders.length;
    const floorStart = this.floors.length;
    const { x: cx, z: cz } = HOUSE_INSTANCE;
    const stage = houseStageOf(this.state) || 1;
    const S = houseStageDef(stage).interiorScale;
    const W = HOUSE_INSTANCE.w * S;
    const D = HOUSE_INSTANCE.d * S;
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    const hw = W / 2;
    const hd = D / 2;
    const wallH = 4.6;
    // Raum-Anker: Trennw√§nde fest bei x = ¬±6, Seitenr√§ume wachsen mit.
    const westCx = (-hw - 6) / 2; // Mitte K√ºche/Lager
    const eastCx = (6 + hw) / 2; // Mitte Schlaf-/Arbeitsraum
    const sideW = hw - 6; // Breite der Seitenr√§ume
    const kitchenCz = -hd / 2;
    const lagerCz = hd / 2;
    const bedroomCz = (-hd + 2) / 2;
    const studyCz = (2 + hd) / 2;
    const diningZ = hd - 9.6; // Esstisch im Wohnraum (S√ºden)
    const fireZ = -hd; // Kamin an der Nordwand

    // ‚îÄ‚îÄ Texturen ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const woodFloor = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#7a5636";
        c.fillRect(0, 0, s, s);
        for (let i = 0; i < 6; i++) {
          c.fillStyle = i % 2 ? "#835f3c" : "#73502f";
          c.fillRect(0, (i * s) / 6, s, s / 6 - 3);
          c.strokeStyle = "rgba(46,32,19,0.55)";
          for (let j = 0; j < 7; j++) {
            c.beginPath();
            const y = (i * s) / 6 + 6 + j * 6;
            c.moveTo(0, y);
            c.bezierCurveTo(s * 0.3, y + 3, s * 0.7, y - 3, s, y + 2);
            c.stroke();
          }
        }
      }, 9, 7),
      roughness: 0.8,
    });
    const plaster = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#e3d3ae";
        c.fillRect(0, 0, s, s);
        for (let i = 0; i < 900; i++) {
          c.fillStyle = `rgba(${150 + Math.random() * 60},${125 + Math.random() * 45},80,0.16)`;
          c.fillRect(Math.random() * s, Math.random() * s, 3, 3);
        }
        c.fillStyle = "rgba(122,86,54,0.85)";
        c.fillRect(0, s - 26, s, 26); // Holz-Sockelleiste
      }, 6, 1),
      roughness: 0.95,
      emissive: 0x4a3d28, emissiveIntensity: 0.35,
    });
    const stoneWall = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#6f6a63";
        c.fillRect(0, 0, s, s);
        const rows = 5;
        for (let r = 0; r < rows; r++) {
          const off = r % 2 ? 32 : 0;
          for (let i = -1; i < 4; i++) {
            c.fillStyle = ["#7d7668", "#857d6e", "#756e60"][(r + i + 4) % 3]!;
            c.fillRect(i * 64 + off + 3, (r * s) / rows + 3, 58, s / rows - 6);
          }
        }
      }, 5, 1),
      roughness: 0.95,
      emissive: 0x35322c, emissiveIntensity: 0.4,
    });
    const wallpaper = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#4a5a52";
        c.fillRect(0, 0, s, s);
        c.fillStyle = "rgba(201,162,75,0.5)";
        for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 14, 0, 4, s);
        c.fillStyle = "rgba(232,220,192,0.35)";
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 4; j++) {
            c.beginPath();
            c.arc(i * 32 + 16, j * 64 + 32, 5, 0, Math.PI * 2);
            c.fill();
          }
      }, 5, 1),
      roughness: 0.95,
      emissive: 0x22302a, emissiveIntensity: 0.45,
    });
    const tiles = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#b8c4bd";
        c.fillRect(0, 0, s, s);
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++) {
            c.fillStyle = (i + j) % 2 ? "#a8b8ae" : "#c4d0c6";
            c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
          }
      }, 4, 4),
      roughness: 0.5,
    });
    const rugMat = new THREE.MeshStandardMaterial({
      map: this.canvasTexture((c, s) => {
        c.fillStyle = "#7a2e2e";
        c.fillRect(0, 0, s, s);
        c.strokeStyle = "#c9a24b";
        c.lineWidth = 10;
        c.strokeRect(14, 14, s - 28, s - 28);
        c.lineWidth = 4;
        c.strokeRect(38, 38, s - 76, s - 76);
        c.fillStyle = "rgba(201,162,75,0.8)";
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 5; j++) {
            c.save();
            c.translate(48 + i * 40, 48 + j * 40);
            c.rotate(Math.PI / 4);
            c.fillRect(-8, -8, 16, 16);
            c.restore();
          }
      }),
      roughness: 1,
    });
    const darkWood = mat(0x4a3520, 0.85);
    const wood = mat(0x6b4a2a, 0.85);
    const lightWood = mat(0x9a7448, 0.85);

    // ‚îÄ‚îÄ Boden, Teppiche, Deckenbalken ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    // Boden und Decke exakt auf Raumma√ü: keine Bodenstreifen mehr, die
    // √ºber die Wand hinaus ins Dunkel ragen (Stufe 49).
    this.boxMat(g, W, 0.2, D, 0, -0.1, 0, woodFloor);
    this.addFloor(cx, cz, W, D, 0, 0.08); // Boden + Teppiche: F√º√üe obenauf
    this.boxMat(g, sideW, 0.06, hd, westCx, 0.03, kitchenCz, tiles); // K√ºche: exakt der Raum
    this.boxMat(g, 7.5, 0.07, 10, 0, 0.04, -hd + 10, rugMat); // Wohnraum
    this.boxMat(g, 3, 0.07, 7, 0, 0.04, hd - 4.5, rugMat); // Eingangsl√§ufer
    this.boxMat(g, Math.min(8, sideW - 2), 0.07, 6, eastCx, 0.04, bedroomCz - 1, rugMat); // Schlafzimmer
    const beamCount = Math.max(3, Math.round(W / 4.6));
    for (let i = 0; i < beamCount; i++) {
      const bx = -hw + ((i + 0.5) * W) / beamCount;
      this.addBox(g, 0.35, 0.4, D, bx, wallH + 0.1, 0, 0x4a3520);
    }
    this.addBox(g, W, 0.35, 0.35, 0, wallH + 0.32, 0, 0x4a3520);
    // Komplette Decke √ºber dem ganzen Innenraum, exakt auf Raumma√ü.
    this.boxMat(g, W, 0.22, D, 0, wallH + 0.55, 0, plaster);

    // ‚îÄ‚îÄ W√§nde (mit Kollision) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const wall = (
      x: number, z: number, w: number, d: number,
      material: THREE.Material = plaster,
    ) => {
      this.boxMat(g, w, wallH, d, x, wallH / 2, z, material);
      this.addBoxCollider(cx + x, cz + z, w, d);
    };
    // Au√üenw√§nde b√ºndig auf der Raumkante: Wandmitte 0,2 m innen,
    // Au√üenfl√§che exakt auf ¬±hw/¬±hd (Boden-/Deckenkante). Ecken sto√üen
    // ohne √úberlappung und ohne L√ºcke aneinander. S√ºdwand mit Ausgangst√ºr.
    wall(0, -hd + 0.2, W, 0.4, stoneWall); // Nord
    wall(-hw + 0.2, 0, 0.4, D - 0.8, stoneWall); // West, zwischen Nord/S√ºd
    wall(hw - 0.2, 0, 0.4, D - 0.8, stoneWall); // Ost
    wall((-hw - 0.85) / 2, hd - 0.2, hw - 0.85, 0.4, stoneWall); // S√ºd links der T√ºr
    wall((hw + 0.85) / 2, hd - 0.2, hw - 0.85, 0.4, stoneWall); // S√ºd rechts der T√ºr
    this.boxMat(g, 1.7, wallH - 2.5, 0.4, 0, 2.5 + (wallH - 2.5) / 2, hd - 0.2, stoneWall);
    // Ausgangst√ºr (geschlossen dargestellt, E = verlassen), exakt in der √ñffnung
    this.addBox(g, 1.55, 2.5, 0.14, 0, 1.25, hd - 0.2, 0x5d4023);
    this.addBox(g, 1.55, 0.18, 0.2, 0, 2.1, hd - 0.2, 0x4a3520);
    this.addBox(g, 1.55, 0.18, 0.2, 0, 0.45, hd - 0.2, 0x4a3520);
    const exitKnob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mat(0xc9a24b, 0.3, 0.85));
    exitKnob.position.set(0.58, 1.15, hd - 0.33);
    g.add(exitKnob);
    this.addBoxCollider(cx, cz + hd - 0.2, 1.7, 0.4);
    const exitSign = nameSprite("Ausgang ¬∑ E", "#ffe9b0", 0.8);
    exitSign.position.set(0, 3.0, hd - 0.9);
    exitSign.visible = true;
    g.add(exitSign);
    // Trennw√§nde mit T√ºr√∂ffnungen, von Au√üenwand-Innenfl√§che zu
    // Au√üenwand-Innenfl√§che ‚Äì sie enden exakt an der Au√üenwand.
    const partitionX = (x: number, gaps: number[], material: THREE.Material) => {
      const edges = [-hd + 0.4, ...gaps.flatMap((gz) => [gz - 0.85, gz + 0.85]), hd - 0.4];
      for (let i = 0; i < edges.length; i += 2) {
        const a = edges[i]!;
        const b = edges[i + 1]!;
        if (b - a > 0.1) wall(x, (a + b) / 2, 0.32, b - a, material);
      }
      for (const gz of gaps) {
        this.boxMat(g, 0.32, wallH - 2.5, 1.7, x, 2.5 + (wallH - 2.5) / 2, gz, material);
        this.addBox(g, 0.44, 2.5, 0.16, x, 1.25, gz - 0.85, 0x4a3520);
        this.addBox(g, 0.44, 2.5, 0.16, x, 1.25, gz + 0.85, 0x4a3520);
      }
    };
    partitionX(-6, [kitchenCz, lagerCz], plaster); // K√ºche/Lager | Wohnraum
    partitionX(6, [bedroomCz, studyCz], wallpaper); // Wohnraum | Schlaf-/Arbeitsraum
    // Querw√§nde K√ºche|Lager und Schlaf|Arbeit, exakt zwischen Au√üen- und Trennwand
    const partitionZ = (z: number, x0: number, x1: number, gapX: number, material: THREE.Material) => {
      wall((x0 + gapX - 0.85) / 2, z, gapX - 0.85 - x0, 0.32, material);
      wall((gapX + 0.85 + x1) / 2, z, x1 - gapX - 0.85, 0.32, material);
      this.boxMat(g, 1.7, wallH - 2.5, 0.32, gapX, 2.5 + (wallH - 2.5) / 2, z, material);
      this.addBox(g, 0.16, 2.5, 0.44, gapX - 0.85, 1.25, z, 0x4a3520);
      this.addBox(g, 0.16, 2.5, 0.44, gapX + 0.85, 1.25, z, 0x4a3520);
    };
    partitionZ(0, -hw + 0.4, -6, westCx, plaster);
    partitionZ(2, 6, hw - 0.4, eastCx, wallpaper);

    // ‚îÄ‚îÄ Fenster mit Tageslicht + Vorh√§ngen, Bilder ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const winGlow = new THREE.MeshStandardMaterial({
      color: 0xcfe6f2, emissive: 0x9fc6d8, emissiveIntensity: 0.85, roughness: 0.3,
    });
    const windowAt = (x: number, z: number, ry: number) => {
      const grp = new THREE.Group();
      grp.position.set(x, 2.7, z);
      grp.rotation.y = ry;
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.1, 0.08), winGlow);
      grp.add(pane);
      this.addBox(grp, 1.9, 0.14, 0.14, 0, 1.1, 0, 0x4a3520);
      this.addBox(grp, 1.9, 0.14, 0.14, 0, -1.1, 0, 0x4a3520);
      this.addBox(grp, 0.14, 2.3, 0.14, -0.9, 0, 0, 0x4a3520);
      this.addBox(grp, 0.14, 2.3, 0.14, 0.9, 0, 0, 0x4a3520);
      this.addBox(grp, 0.09, 2.1, 0.1, 0, 0, 0.02, 0x4a3520);
      this.addBox(grp, 1.7, 0.09, 0.1, 0, 0, 0.02, 0x4a3520);
      this.addBox(grp, 0.42, 2.5, 0.1, -1.12, 0.05, 0.1, 0x7a2e2e);
      this.addBox(grp, 0.42, 2.5, 0.1, 1.12, 0.05, 0.1, 0x7a2e2e);
      g.add(grp);
    };
    for (const wx of [westCx, -3.5, 3.5, eastCx]) windowAt(wx, -hd + 0.44, 0);
    for (const wx of [westCx, eastCx]) windowAt(wx, hd - 0.44, Math.PI);
    for (const wz of [-hd + 6, hd - 7]) {
      windowAt(-hw + 0.44, wz, Math.PI / 2);
      windowAt(hw - 0.44, wz, -Math.PI / 2);
    }
    const painting = (x: number, z: number, ry: number, c1: number, c2: number) => {
      const grp = new THREE.Group();
      grp.position.set(x, 2.8, z);
      grp.rotation.y = ry;
      this.addBox(grp, 1.9, 1.35, 0.09, 0, 0, 0, 0xc9a24b, 0.4, 0.6);
      this.addBox(grp, 1.65, 1.1, 0.11, 0, 0, 0.01, c1);
      const sun = new THREE.Mesh(new THREE.CircleGeometry(0.26, 16), mat(c2, 0.6));
      sun.position.set(0.35, 0.22, 0.08);
      grp.add(sun);
      this.addBox(grp, 1.65, 0.34, 0.12, 0, -0.38, 0.01, 0x2f5a2e);
      g.add(grp);
    };
    painting(-6.21, -1, -Math.PI / 2, 0x87b5cc, 0xffe082);
    painting(6.21, 0, Math.PI / 2, 0xe8a06a, 0xfff2d8);
    painting(eastCx, -hd + 0.45, 0, 0x5a7a9a, 0xe8dcc0);

    // ‚îÄ‚îÄ M√∂bel-Helfer ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    const table = (x: number, z: number, w = 2.4, d = 1.3) => {
      this.boxMat(g, w, 0.13, d, x, 0.92, z, wood);
      for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as [number, number][]) {
        this.boxMat(g, 0.13, 0.88, 0.13, x + lx * (w / 2 - 0.14), 0.44, z + lz * (d / 2 - 0.14), darkWood);
      }
      this.addBoxCollider(cx + x, cz + z, w, d);
    };
    const chair = (x: number, z: number, ry: number) => {
      const grp = new THREE.Group();
      grp.position.set(x, 0, z);
      grp.rotation.y = ry;
      this.boxMat(grp, 0.56, 0.09, 0.54, 0, 0.52, 0, wood);
      this.boxMat(grp, 0.56, 0.85, 0.09, 0, 0.98, -0.25, wood);
      for (const [lx, lz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]] as [number, number][]) {
        this.boxMat(grp, 0.08, 0.5, 0.08, lx, 0.25, lz, darkWood);
      }
      g.add(grp);
      this.addBoxCollider(cx + x, cz + z, 0.56, 0.54);
    };
    const shelf = (x: number, z: number, ry: number, withBooks = true) => {
      const grp = new THREE.Group();
      grp.position.set(x, 0, z);
      grp.rotation.y = ry;
      this.boxMat(grp, 2.2, 2.6, 0.42, 0, 1.3, 0, darkWood);
      for (let row = 0; row < 3; row++) {
        this.boxMat(grp, 2.0, 0.07, 0.36, 0, 0.55 + row * 0.72, 0.05, lightWood);
        if (withBooks) {
          for (let i = 0; i < 9; i++) {
            if ((i + row) % 5 === 4) continue;
            this.addBox(grp, 0.15, 0.44, 0.26, -0.82 + i * 0.19, 0.82 + row * 0.72, 0.08,
              [0xb84a32, 0x2a6b5e, 0xc9a24b, 0x5a4a8a, 0x7a3b2a][(i + row * 2) % 5]!);
          }
        }
      }
      g.add(grp);
      const cos = Math.cos(ry);
      const sin = Math.sin(ry);
      this.addBoxCollider(cx + x, cz + z, Math.abs(cos) > 0.5 ? 2.2 : 0.5, Math.abs(cos) > 0.5 ? 0.5 : 2.2);
      void sin;
    };
    const plant = (x: number, z: number, s = 1) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.22 * s, 0.45 * s, 9), mat(0x9a5a3a));
      pot.position.set(x, 0.23 * s, z);
      pot.castShadow = true;
      g.add(pot);
      for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.2 * s, 1.15 * s, 6), mat(i % 2 ? 0x3a6b35 : 0x4a8a3a));
        const a = (i / 5) * Math.PI * 2;
        leaf.position.set(x + Math.sin(a) * 0.18 * s, 0.95 * s, z + Math.cos(a) * 0.18 * s);
        leaf.rotation.set(Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4);
        g.add(leaf);
      }
      this.addCircleCollider(cx + x, cz + z, 0.34 * s);
    };
    const lampLight = (x: number, z: number, y = 3.4, intensity = 16) => {
      const l = new THREE.PointLight(0xffd9a0, intensity, 30, 1.35); // Stufe 48: reicht auch im erweiterten Haus in jede Ecke
      l.position.set(x, y, z);
      g.add(l);
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 0.5, 10, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, emissive: 0xff9d3c, emissiveIntensity: 0.7, side: THREE.DoubleSide }),
      );
      shade.position.set(x, y + 0.15, z);
      g.add(shade);
      this.addBox(g, 0.05, wallH - y, 0.05, x, (wallH + y) / 2 + 0.2, z, 0x2a2018);
    };
    const roomSign = (text: string, x: number, z: number) => {
      const spr = nameSprite(text, "#ffe9b0", 0.85);
      spr.position.set(x, 3.9, z);
      spr.visible = true;
      g.add(spr);
    };

    // ‚îÄ‚îÄ Wohnraum: Kamin, Sofa, Esstisch ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    roomSign("Wohnraum", 0, -hd + 3.5);
    this.boxMat(g, 3.4, 3.6, 1.1, 0, 1.8, fireZ + 0.95, stoneWall);
    this.addBox(g, 1.9, 1.5, 0.7, 0, 0.85, fireZ + 1.35, 0x241a12);
    this.addBox(g, 3.8, 0.22, 1.35, 0, 2.35, fireZ + 1.0, 0x4a3520);
    this.addBoxCollider(cx, cz + fireZ + 0.95, 3.4, 1.1);
    const fire = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xff8f00, emissive: 0xff6d00, emissiveIntensity: 2.8 }),
    );
    fire.position.set(0, 0.72, fireZ + 1.45);
    fire.scale.set(1.25, 0.85, 0.7);
    g.add(fire);
    const fireLight = new THREE.PointLight(0xff9d3c, 26, 20, 1.6);
    fireLight.position.set(0, 1.7, fireZ + 2.6);
    g.add(fireLight);
    for (const lx of [-2.6, 2.6]) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.5, 8), mat(0x5d4023));
      log.rotation.z = Math.PI / 2;
      log.position.set(lx, 0.26, fireZ + 1.5);
      g.add(log);
    }
    // Sofa + Sessel + Couchtisch vor dem Kamin
    const sofa = (x: number, z: number, ry: number, len: number, color: number) => {
      const grp = new THREE.Group();
      grp.position.set(x, 0, z);
      grp.rotation.y = ry;
      this.boxMat(grp, len, 0.55, 1.05, 0, 0.48, 0, mat(color, 0.95));
      this.boxMat(grp, len, 0.95, 0.28, 0, 1.0, -0.42, mat(color, 0.95));
      this.boxMat(grp, 0.3, 0.75, 1.05, -len / 2 + 0.15, 0.72, 0, mat(color, 0.95));
      this.boxMat(grp, 0.3, 0.75, 1.05, len / 2 - 0.15, 0.72, 0, mat(color, 0.95));
      for (let i = 0; i < Math.floor(len / 1.1); i++) {
        this.boxMat(grp, 0.92, 0.18, 0.85, -len / 2 + 0.75 + i * 1.05, 0.8, 0.05, mat(0xe8dcc0, 0.95));
      }
      g.add(grp);
      const cos = Math.abs(Math.cos(ry));
      this.addBoxCollider(cx + x, cz + z, cos > 0.5 ? len : 1.1, cos > 0.5 ? 1.1 : len);
    };
    sofa(0, fireZ + 6.8, Math.PI, 3.6, 0x5a3a4a);
    sofa(-3.6, fireZ + 4.8, Math.PI / 2, 1.7, 0x2a6b5e);
    sofa(3.6, fireZ + 4.8, -Math.PI / 2, 1.7, 0x2a6b5e);
    table(0, fireZ + 4.8, 1.9, 1.0);
    // Esstisch mit St√ºhlen + Kerzen
    table(0, diningZ, 3.4, 1.6);
    for (const [chx, chz, ry] of [[-1.2, diningZ - 1.3, 0], [0, diningZ - 1.3, 0], [1.2, diningZ - 1.3, 0], [-1.2, diningZ + 1.3, Math.PI], [0, diningZ + 1.3, Math.PI], [1.2, diningZ + 1.3, Math.PI]] as [number, number, number][]) {
      chair(chx, chz, ry);
    }
    for (const kx of [-1.1, 0, 1.1]) {
      const candle = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xff9d3c, emissiveIntensity: 2.4 }),
      );
      candle.position.set(kx, 1.22, diningZ);
      g.add(candle);
      this.addBox(g, 0.09, 0.3, 0.09, kx, 1.05, diningZ, 0xe8dcc0);
    }
    shelf(-5.55, hd - 2.5, Math.PI / 2);
    shelf(5.55, -hd + 2.5, -Math.PI / 2);
    plant(-5.2, -hd + 1.2, 1.25);
    plant(5.2, hd - 1.2, 1.1);
    lampLight(0, -hd + 9, 3.5, 18);

    // ‚îÄ‚îÄ K√ºche (Nordwest) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    roomSign("K√ºche", westCx, -hd + 3.5);
    // Arbeitszeile b√ºndig an Nord- und Westwand (Innenfl√§che = Wandfl√§che)
    const counterLen = Math.min(11, sideW - 1.6);
    this.boxMat(g, counterLen, 1.05, 1.15, westCx, 0.53, -hd + 0.98, lightWood);
    this.boxMat(g, counterLen + 0.2, 0.1, 1.3, westCx, 1.1, -hd + 0.98, mat(0x8a8578, 0.5));
    this.addBoxCollider(cx + westCx, cz - hd + 0.98, counterLen, 1.15);
    const westCounterLen = Math.max(3.5, hd - 6);
    this.boxMat(g, 1.15, 1.05, westCounterLen, -hw + 0.98, 0.53, -hd + 1.6 + westCounterLen / 2, lightWood);
    this.addBoxCollider(cx - hw + 0.98, cz - hd + 1.6 + westCounterLen / 2, 1.15, westCounterLen);
    // Herd mit T√∂pfen, Sp√ºle, H√§ngeschr√§nke
    const herdX = westCx - counterLen / 2 + 1.2;
    const sinkX = westCx + counterLen / 2 - 1.2;
    this.addBox(g, 1.7, 0.12, 1.0, herdX, 1.18, -hd + 0.98, 0x2a2a2a, 0.4, 0.6);
    for (const [px, pz] of [[herdX - 0.4, -hd + 0.78], [herdX + 0.4, -hd + 1.18]] as [number, number][]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.36, 12), mat(0x5a5e63, 0.35, 0.85));
      pot.position.set(px, 1.42, pz);
      g.add(pot);
    }
    this.addBox(g, 1.5, 0.14, 0.9, sinkX, 1.16, -hd + 0.98, 0x9aa5ad, 0.3, 0.8);
    this.addBox(g, 0.09, 0.55, 0.09, sinkX, 1.45, -hd + 0.63, 0x9aa5ad, 0.3, 0.8);
    for (const sx of [herdX, westCx, sinkX]) {
      this.boxMat(g, 2.1, 1.15, 0.55, sx, 3.15, -hd + 0.68, wood);
    }
    // K√ºchentisch, St√ºhle, Vorr√§te
    table(westCx, kitchenCz + 0.3, 2.8, 1.5);
    chair(westCx - 0.9, kitchenCz - 0.9, 0);
    chair(westCx + 0.9, kitchenCz - 0.9, 0);
    chair(westCx - 0.9, kitchenCz + 1.5, Math.PI);
    chair(westCx + 0.9, kitchenCz + 1.5, Math.PI);
    for (const [bx, bz] of [[-hw + 1.2, -2.2], [-hw + 2.1, -2.2], [-hw + 1.65, -3.1]] as [number, number][]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.95, 12), mat(0x7a5636));
      barrel.position.set(bx, 0.48, bz);
      barrel.castShadow = true;
      g.add(barrel);
      this.addCircleCollider(cx + bx, cz + bz, 0.45);
    }
    plant(-7.2, -hd + 1.2, 0.95);
    lampLight(westCx, kitchenCz, 3.5, 16);

    // ‚îÄ‚îÄ Lager & Werkbank (S√ºdwest) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    roomSign("Lager & Werkbank", westCx, hd - 3.5);
    // Werkbank + Amboss + Werkzeugwand, b√ºndig an der S√ºdwand
    this.boxMat(g, 4.2, 0.18, 1.4, westCx, 1.02, hd - 1.1, wood);
    this.boxMat(g, 4.0, 0.85, 1.2, westCx, 0.45, hd - 1.1, darkWood);
    this.addBoxCollider(cx + westCx, cz + hd - 1.1, 4.2, 1.4);
    this.addBox(g, 0.85, 0.42, 0.42, westCx - 1.1, 1.32, hd - 1.1, 0x5a5e63, 0.3, 0.9);
    this.addBox(g, 0.5, 0.3, 0.34, westCx - 1.1, 1.02, hd - 1.1, 0x3a3e43, 0.4, 0.8);
    this.boxMat(g, 4.4, 1.7, 0.12, westCx, 2.6, hd - 0.46, lightWood);
    for (let i = 0; i < 6; i++) {
      this.addBox(g, 0.09, 0.75, 0.09, westCx - 1.7 + i * 0.68, 2.6, hd - 0.59, 0x8a9299, 0.35, 0.85);
      this.addBox(g, 0.3, 0.12, 0.09, westCx - 1.7 + i * 0.68, 3.0, hd - 0.59, 0x6b4a2a);
    }
    shelf(-hw + 0.61, lagerCz - 1, Math.PI / 2, false);
    shelf(-hw + 0.61, lagerCz + 3, Math.PI / 2, false);
    // Kisten & F√§sser
    const crate = (x: number, z: number, s: number, y = 0) => {
      this.boxMat(g, s, s, s, x, y + s / 2, z, lightWood);
      this.boxMat(g, s + 0.06, 0.12, s + 0.06, x, y + s / 2, z, darkWood);
      if (y === 0) this.addBoxCollider(cx + x, cz + z, s, s);
    };
    crate(-7.2, hd - 1.2, 1.15);
    crate(-7.2, hd - 1.2, 0.85, 1.15);
    crate(-7.3, hd - 2.6, 0.95);
    crate(-7.6, 3.2, 1.0);
    crate(-7.6, 4.5, 0.8);
    for (const [bx, bz] of [[-hw + 1.1, 1.3], [-hw + 2.1, 1.5]] as [number, number][]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 1.05, 12), mat(0x6b4a2a));
      barrel.position.set(bx, 0.53, bz);
      g.add(barrel);
      this.addCircleCollider(cx + bx, cz + bz, 0.48);
    }

    // ‚îÄ‚îÄ Schlafraum (Nordost) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    roomSign("Schlafraum", eastCx, -hd + 3.5);
    // Doppelbett mit Decke & Kissen, Kopfende b√ºndig an der Nordwand
    const bedX = hw - 2.8;
    const bedZ = -hd + 3.5;
    this.boxMat(g, 2.5, 0.55, 3.6, bedX, 0.35, bedZ, darkWood);
    this.boxMat(g, 2.3, 0.35, 3.35, bedX, 0.78, bedZ, mat(0xe8dcc0, 0.95));
    this.boxMat(g, 2.34, 0.2, 2.3, bedX, 0.95, bedZ + 0.6, mat(0x2a6b5e, 0.95));
    this.boxMat(g, 0.95, 0.24, 0.6, bedX - 0.55, 1.02, bedZ - 1.4, mat(0xffffff, 0.95));
    this.boxMat(g, 0.95, 0.24, 0.6, bedX + 0.55, 1.02, bedZ - 1.4, mat(0xffffff, 0.95));
    this.boxMat(g, 2.5, 1.5, 0.22, bedX, 1.1, -hd + 0.51, darkWood);
    this.addBoxCollider(cx + bedX, cz + bedZ, 2.5, 3.6);
    for (const nx of [bedX - 1.7, bedX + 1.7]) {
      this.boxMat(g, 0.75, 0.75, 0.65, nx, 0.38, -hd + 0.73, wood);
      this.addBoxCollider(cx + nx, cz - hd + 0.73, 0.75, 0.65);
      const candle = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xff9d3c, emissiveIntensity: 2.2 }),
      );
      candle.position.set(nx, 1.0, -hd + 0.73);
      g.add(candle);
    }
    // Kleiderschrank, Kommode, Spiegel, Sessel ‚Äì b√ºndig an den W√§nden
    this.boxMat(g, 2.8, 3.0, 0.85, 8.0, 1.5, -hd + 0.83, darkWood);
    this.addBox(g, 0.08, 2.7, 0.06, 8.0, 1.5, -hd + 1.28, 0xc9a24b, 0.4, 0.7);
    this.addBoxCollider(cx + 8.0, cz - hd + 0.83, 2.8, 0.85);
    this.boxMat(g, 0.7, 1.1, 2.2, hw - 0.75, 0.55, -4.5, wood);
    this.addBoxCollider(cx + hw - 0.75, cz - 4.5, 0.7, 2.2);
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.9, 1.05),
      new THREE.MeshStandardMaterial({ color: 0xcfe6f2, metalness: 0.9, roughness: 0.12 }),
    );
    mirror.position.set(hw - 0.44, 2.1, -4.5);
    g.add(mirror);
    sofa(9.0, -3.6, Math.PI / 2, 1.7, 0x7a3b2a);
    plant(hw - 1.1, -1.6, 1.05);
    lampLight(eastCx, bedroomCz, 3.5, 14);

    // ‚îÄ‚îÄ Arbeits- & Troph√§enraum (S√ºdost) ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ‚îÄ
    roomSign("Arbeitszimmer", eastCx, hd - 3.5);
    table(eastCx, studyCz + 1.1, 3.0, 1.5);
    chair(eastCx, studyCz - 0.2, 0);
    // Pergamente & B√ºcher auf dem Schreibtisch
    this.addBox(g, 0.85, 0.04, 0.6, eastCx - 0.4, 1.02, studyCz + 1.1, 0xe8dcc0);
    this.addBox(g, 0.6, 0.04, 0.45, eastCx + 0.7, 1.02, studyCz + 1.4, 0xd8c9a8);
    for (let i = 0; i < 3; i++) {
      this.addBox(g, 0.42, 0.11, 0.32, eastCx - 1.3, 1.05 + i * 0.12, studyCz + 0.7, [0xb84a32, 0x2a6b5e, 0x5a4a8a][i]!);
    }
    shelf(hw - 0.61, studyCz - 1.5, -Math.PI / 2);
    shelf(hw - 0.61, studyCz + 2.5, -Math.PI / 2);
    // R√ºstungsst√§nder
    this.boxMat(g, 0.16, 2.0, 0.16, 7.6, 1.0, hd - 1.4, darkWood);
    this.addBox(g, 0.85, 1.0, 0.48, 7.6, 1.45, hd - 1.4, 0x6a7a82, 0.35, 0.85);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat(0x8a9299, 0.3, 0.9));
    helm.position.set(7.6, 2.25, hd - 1.4);
    g.add(helm);
    this.addCircleCollider(cx + 7.6, cz + hd - 1.4, 0.5);
    plant(hw - 1.1, hd - 1.1, 1.15);
    lampLight(eastCx, studyCz + 1, 3.5, 15);
    // Jeder Raum + Eingang eigenes Licht, damit keine Ecke/Wand
    // schwarz (unsichtbar) ist.
    lampLight(westCx, lagerCz, 3.5, 16); // Lager & Werkbank
    lampLight(0, hd - 3.5, 3.5, 16); // Eingang
    lampLight(eastCx, bedroomCz + 3, 3.5, 14); // Schlafraum-S√ºd
    lampLight(westCx, kitchenCz + 3, 3.5, 14); // K√ºche-S√ºd

    // Ausgang & Ausruhen als Interaktionen
    const exitPos = new THREE.Vector3(cx, 0, cz + hd - 1.4);
    this.houseInstanceSpots.push({ pos: exitPos });
    this.interactables.push({
      pos: exitPos,
      radius: 2.6,
      when: () => this.inHouseInstance,
      label: "Haus verlassen (zur√ºck nach Grauwacht)",
      action: () => this.exitHouseInstance(),
    });
    const restPos = new THREE.Vector3(cx, 0, cz - hd + 3.2);
    this.houseInstanceSpots.push({ pos: restPos });
    this.interactables.push({
      pos: restPos,
      radius: 3.0,
      when: () => this.inHouseInstance,
      label: "Am Kamin ausruhen",
      action: () => {
        const s = this.state;
        s.hp = maxHp(s);
        s.mana = maxMana(s);
        const buff = Math.min(600, 300 + houseComfort(s) * 3); // Stufe 27: 5-10 Min.
        s.fireplaceBuffSeconds = Math.max(s.fireplaceBuffSeconds, buff);
        this.hooks.toast(`üî• Am Kamin ausgeruht! Leben & Mana voll, Kamin-Buff +15 % Schaden f√ºr ${Math.round(buff / 60)} Minuten.`, "#a5d6a7");
        this.burst(this.player.position.clone().add(new THREE.Vector3(0, 1.4, 0)), "#a5d6a7", 22, 2.6);
        this.sound("heal");
      },
    });

    this.scene.add(g);
    // Stufe 49: Gebaute Stufe + eigene Kollisionen/Boden merken, damit
    // ein Ausbau den Innenraum exakt neu bauen kann (Abbau oben).
    this.houseInstanceGroup = g;
    this.houseInstanceColliders = this.colliders.slice(colliderStart);
    this.houseInstanceFloor = this.floors[floorStart] ?? null;
    this.houseInstanceBuiltStage = stage;
    // Anbau/Schild au√üen an die Stufe angleichen.
    this.applyHouseStageVisuals();
  }

  /**
   * Stufe 9: Begehbare Gildenhalle (46 √ó 34 m) mit Versammlungstisch,
   * Gildenbank, Troph√§enwand, Event-Tafel und Eingang in Grauwacht.
   * Banner/Wappen/Mitglieder kommen dynamisch aus dem Spielstand.
   */
  private buildGuildHall() {
    const { x: cx, z: cz, w: W, d: D } = GUILD_HALL;
    const hw = W / 2;
    const hd = D / 2;
    const wallH = 7;
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    // Boden auf H√∂he 0 + begehbare Fl√§che (kein Einsinken)
    this.boxMat(g, W + 1, 0.2, D + 1, 0, -0.1, 0, this.materials().woodPlanks!);
    this.addFloor(cx, cz, W, D, 0, 0.08);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(13, 0.06, 19), mat(0x5e2e35, 0.98));
    rug.position.set(0, 0.11, 0);
    rug.receiveShadow = true;
    g.add(rug);
    const wall = (x: number, z: number, w: number, d: number) => {
      this.boxMat(g, w, wallH, d, x, wallH / 2, z, this.materials().stone!);
      this.addBoxCollider(cx + x, cz + z, w, d);
    };
    wall(0, -hd, W, 0.5);
    wall(-hw, 0, 0.5, D);
    wall(hw, 0, 0.5, D);
    wall(-(hw / 2 + 1), hd, hw - 2, 0.5);
    wall(hw / 2 + 1, hd, hw - 2, 0.5);
    this.boxMat(g, 2, wallH - 2.8, 0.5, 0, 2.8 + (wallH - 2.8) / 2, hd, this.materials().stone!);
    this.addBox(g, 1.85, 2.8, 0.16, 0, 1.4, hd - 0.06, 0x5d4023);
    this.addBoxCollider(cx, cz + hd, 2, 0.5);
    const exitSign = nameSprite("Ausgang ¬∑ E", "#ffe9b0", 0.85);
    exitSign.position.set(0, 3.35, hd - 0.8);
    exitSign.visible = true;
    g.add(exitSign);
    // Deckenbalken + S√§ulen
    for (let i = -4; i <= 4; i++) this.addBox(g, 0.4, 0.45, D, i * 5, wallH + 0.15, 0, 0x4a3520);
    for (const [px, pz] of [[-15, -11], [15, -11], [-15, 0], [15, 0], [-15, 11], [15, 11]] as [number, number][]) {
      this.addCircleCollider(cx + px, cz + pz, 1.05);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, wallH, 10), mat(0x7d7668, 0.92));
      col.position.set(px, wallH / 2, pz);
      col.castShadow = true;
      g.add(col);
      this.addBox(g, 2.1, 0.45, 2.1, px, 0.22, pz, 0x6a645a);
      this.addBox(g, 2.1, 0.45, 2.1, px, wallH - 0.22, pz, 0x6a645a);
    }
    // Langer Versammlungstisch mit St√ºhlen, Kerzen und Karten
    this.boxMat(g, 4.6, 0.22, 15, 0, 1.02, 0, this.materials().woodPlanks!);
    this.addBoxCollider(cx, cz, 4.6, 15);
    for (const [lx, lz] of [[-1.9, -6.8], [1.9, -6.8], [-1.9, 6.8], [1.9, 6.8], [-1.9, 0], [1.9, 0]] as [number, number][]) {
      this.addBox(g, 0.32, 1, 0.32, lx, 0.5, lz, 0x4a3520);
    }
    for (const z of [-5.5, -2, 1.5, 5]) {
      for (const x of [-3.4, 3.4]) {
        this.addBox(g, 0.85, 0.12, 0.85, x, 0.58, z, 0x6b4a2a);
        this.addBox(g, 0.85, 1.15, 0.12, x + (x < 0 ? -0.38 : 0.38), 1.12, z, 0x5d4023);
        this.addCircleCollider(cx + x, cz + z, 0.48);
      }
    }
    for (const z of [-6, -3, 0, 3, 6]) {
      const candle = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xff9d3c, emissiveIntensity: 2.5 }),
      );
      candle.position.set(0, 1.42, z);
      g.add(candle);
      this.addBox(g, 0.1, 0.34, 0.1, 0, 1.22, z, 0xe8dcc0);
    }
    this.addBox(g, 2.6, 0.05, 3.6, 0, 1.16, -1.5, 0xd8c9a8);
    this.addBox(g, 1.8, 0.05, 2.4, 0.4, 1.17, 3.8, 0xe8dcc0);
    // Kamin an der Stirnwand
    this.boxMat(g, 6.5, 4.6, 1.3, 0, 2.3, -hd + 0.95, this.materials().stone!);
    this.addBox(g, 3.4, 2.2, 0.8, 0, 1.15, -hd + 1.35, 0x241a12);
    this.addBoxCollider(cx, cz - hd + 1, 6.5, 1.5);
    const fire = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xff8f00, emissive: 0xff6d00, emissiveIntensity: 2.9 }),
    );
    fire.position.set(0, 0.85, -hd + 1.55);
    fire.scale.set(1.5, 0.85, 0.7);
    g.add(fire);
    // Gildenbank-Tresor (Westwand)
    this.boxMat(g, 1.6, 3.4, 7.5, -hw + 1.15, 1.7, -8, mat(0x4a4238, 0.55, 0.55));
    this.addBoxCollider(cx - hw + 1.15, cz - 8, 1.7, 7.5);
    const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.28, 22), mat(0x8a9299, 0.3, 0.9));
    vaultDoor.rotation.z = Math.PI / 2;
    vaultDoor.position.set(-hw + 2.05, 1.75, -8);
    g.add(vaultDoor);
    const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 18), mat(0xc9a24b, 0.35, 0.85));
    vaultWheel.rotation.y = Math.PI / 2;
    vaultWheel.position.set(-hw + 2.28, 1.75, -8);
    g.add(vaultWheel);
    for (let i = 0; i < 5; i++) {
      this.addBox(g, 0.9, 0.55, 0.65, -hw + 2.6, 0.36 + (i % 2) * 0.58, -11 + i * 1.35, i % 2 ? 0xc9a24b : 0x7a5a2a, 0.45, 0.55);
    }
    // Troph√§enwand (Ostwand): Podeste, Pokale kommen dynamisch dazu
    for (let i = 0; i < 6; i++) {
      const z = -11 + i * 3.6;
      this.boxMat(g, 1.5, 1.25, 1.7, hw - 2.2, 0.62, z, this.materials().stone!);
      this.addBoxCollider(cx + hw - 2.2, cz + z, 1.5, 1.7);
    }
    const trophySign = nameSprite("üèÜ Troph√§en der Gilde", "#ffe9b0", 0.95);
    trophySign.position.set(hw - 2.4, 3.6, -2);
    trophySign.visible = true;
    g.add(trophySign);
    // Event-Tafel nahe Eingang
    this.boxMat(g, 4.6, 2.7, 0.28, 10.5, 2.15, hd - 0.75, this.materials().woodPlanks!);
    this.addBoxCollider(cx + 10.5, cz + hd - 0.75, 4.6, 0.5);
    for (let i = 0; i < 6; i++) {
      this.addBox(g, 0.95, 1.15, 0.06, 8.9 + (i % 3) * 1.55, 2.55 - Math.floor(i / 3) * 1.25, hd - 0.95, i % 2 ? 0xe8dcc0 : 0xd8c9a8);
    }
    const boardSign = nameSprite("üìú Gilden-Events", "#ffe9b0", 0.95);
    boardSign.position.set(10.5, 4.05, hd - 1);
    boardSign.visible = true;
    g.add(boardSign);
    // F√§sser, Kisten, Pflanzen, Waffenst√§nder als Deko (mit Kollision)
    for (const [bx, bz] of [[-19, 12.5], [-17.6, 13.4], [19, 12.5], [17.6, 13.4], [-19, -14.5], [19, -14.5]] as [number, number][]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.55, 1.25, 12), mat(0x7a5636, 0.9));
      barrel.position.set(bx, 0.63, bz);
      barrel.castShadow = true;
      g.add(barrel);
      this.addCircleCollider(cx + bx, cz + bz, 0.68);
    }
    if (!this.lowPower) {
      for (const [lx, lz] of [[-10, -6], [10, 6]] as [number, number][]) {
        const light = new THREE.PointLight(0xffd9a0, 34, 38, 1.55);
        light.position.set(lx, 5.4, lz);
        g.add(light);
      }
      const fireLight = new THREE.PointLight(0xff9d3c, 30, 26, 1.6);
      fireLight.position.set(0, 2.2, -hd + 3.4);
      g.add(fireLight);
    }
    this.scene.add(g);
    // Interaktionen in der Halle
    this.interactables.push(
      {
        pos: new THREE.Vector3(cx, 0, cz + hd - 1.7),
        radius: 3,
        when: () => this.inGuildHall,
        label: "Gildenhalle verlassen (Grauwacht)",
        action: () => this.exitGuildHall(),
      },
      {
        pos: new THREE.Vector3(cx - hw + 3.6, 0, cz - 8),
        radius: 3.6,
        when: () => this.inGuildHall,
        label: () => `Gildenbank √∂ffnen (${this.state.guildBankGold} Gold ¬∑ Lager)`,
        action: () => {
          this.hooks.toast("üè¶ Gildenbank: Ein-/Auszahlungen und Lager verwaltest du im Gildenmen√º.", "#ffe082");
          this.hooks.openPanel("fraktion");
        },
      },
      {
        pos: new THREE.Vector3(cx + hw - 4.2, 0, cz - 2),
        radius: 3.8,
        when: () => this.inGuildHall,
        label: "Troph√§en der Gilde ansehen",
        action: () => {
          const s = this.state;
          this.hooks.toast(
            `üèÜ Troph√§en: ${s.dungeonClears} Expeditionen ¬∑ ${s.raidClears} Raids ¬∑ ${s.bossKills} Weltbosse ¬∑ ${s.guildWarWins} Gildenkriege ¬∑ ${s.treasuresDug.length} Sch√§tze ¬∑ ${s.viewpointsFound.length} Aussichtspunkte ¬∑ ${s.eventsCompleted} Welt-Events.`,
            "#ffe082",
          );
          this.sound("chime");
        },
      },
      {
        pos: new THREE.Vector3(cx + 10.5, 0, cz + hd - 2.2),
        radius: 3.8,
        when: () => this.inGuildHall,
        label: "Event-Tafel: Gilden-Events ansehen",
        action: () => {
          this.hooks.toast("üìú Gilden-Events: W√∂chentliche Ziele mit Belohnung f√ºr dich und die Gildenbank ‚Äì im Gildenmen√º abholen.", "#a5d6a7");
          this.hooks.openPanel("fraktion");
        },
      },
      {
        pos: new THREE.Vector3(cx, 0, cz + 9.5),
        radius: 4,
        when: () => this.inGuildHall,
        label: "Versammlung einberufen (simulierte Mitglieder)",
        action: () => {
          const names = this.state.guildMembers.slice(0, 3).map((m) => m.name).join(", ") || "deine Gilde";
          this.hooks.toast(`üè∞ Versammlung von ${this.state.guild}: ${names} sind da (simuliert). Ziele stehen an der Event-Tafel.`, "#a5d6a7");
          this.hooks.chat(this.state.guildMembers[0]?.name ?? "Gilde", "Bereit f√ºrs n√§chste Gilden-Event! (simuliert)", "Gilde");
          this.sound("horn");
        },
      },
    );
    // Stufe 43/46: Freistehendes Tor mit S√§ulen/T√ºr davor entfernt ‚Äì die
    // gro√üe Halle (26 √ó 18 m, buildGuildHallOuter) steht direkt da, Schild
    // gerade an der Fassade, Banner am Vorplatz. Mit E an der Hallent√ºr
    // (Vorplatz) betritt man die Gilden-Instanz mit Bank/Troph√§en/Events.
    const ex = -40;
    const ez = 63.2;
    this.banner(ex - 5.2, ez + 1.5, "#c9a24b", 0.5);
    this.banner(ex + 5.2, ez + 1.5, "#7a2e2e", -0.5);
    this.interactables.push({
      pos: new THREE.Vector3(ex, 0, ez),
      radius: 5.2,
      when: () => !this.inGuildHall,
      label: () => this.state.guild ? `Gildenhalle betreten (${this.state.guild})` : "Gildenhalle (Gilde n√∂tig ‚Äì Men√º √∂ffnen)",
      action: () => this.enterGuildHall(),
    });
    this.buildGuildHallOuter();
    this.syncGuildHallVisuals();
  }

  /**
   * Stufe 41: Die gro√üe Gildenhalle von Grauwacht als echtes, begehbares
   * Geb√§ude hinter dem Tor (26 √ó 18 m, ca. 12 m hoch mit Dach/T√ºrmen).
   * Bau in RAW-Koordinaten wie alle Geb√§ude; Kollisions-/Boden-/Interaktions-
   * Zentren werden mit lokalem Offset / WORLD_SCALE angelegt, damit sie nach
   * scaleWorldPositions() exakt an den sichtbaren W√§nden liegen (Gr√∂√üen
   * bleiben echte Meter). Die offene Doppelt√ºr f√ºhrt in den Vorraum; von
   * dort geht es per E in die Gildenhallen-Instanz (Bank/Troph√§en/Events).
   * Lage so gew√§hlt, dass Gasthaus, Spielerhaus, Markthalle, Stra√üen und
   * NPC-Wege frei bleiben.
   */
  private buildGuildHallOuter() {
    const cx = -44;
    const cz = 55;
    const rot = 0.45;
    const w = 26;
    const d = 18;
    const height = 8.2;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const y = terrainHeight(cx, cz);
    const mats = this.materials();
    const timber = 0x4a3520;
    // Lokaler Offset -> RAW-Zentrum f√ºr Collider/Boden/Interaktion.
    const rawAt = (lx: number, lz: number): [number, number] => [
      cx + (lx * cos + lz * sin) / WORLD_SCALE,
      cz + (-lx * sin + lz * cos) / WORLD_SCALE,
    ];
    const boxColliderAt = (lx: number, lz: number, ww: number, dd: number, h = height) => {
      const [rx, rz] = rawAt(lx, lz);
      this.addBoxCollider(rx, rz, ww, dd, rot, undefined, h + 6);
    };
    const circleColliderAt = (lx: number, lz: number, r: number, h = height) => {
      const [rx, rz] = rawAt(lx, lz);
      this.addCircleCollider(rx, rz, r, undefined, h + 6);
    };

    this.registerFootprint(cx, cz, w + 3, d + 3, rot);
    const g = new THREE.Group();
    g.position.set(cx, y, cz);
    g.rotation.y = rot;

    // Tiefes Steinfundament (Uferseite/Flussn√§he) + Boden + Teppich
    let minY = y;
    for (const [lx, lz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [0, d / 2 + 2]] as const) {
      const [rx, rz] = rawAt(lx, lz);
      minY = Math.min(minY, terrainHeight(rx, rz));
    }
    const foundH = Math.max(2.4, y + 0.35 - (minY - 1.2));
    this.boxMat(g, w + 1.1, foundH, d + 1.1, 0, 0.35 - foundH / 2, 0, mats.stone!);
    this.boxMat(g, w, 0.18, d, 0, 0.26, 0, mats.woodPlanks!);
    this.addFloor(cx, cz, w, d, rot, y + 0.38);
    this.addBox(g, 7, 0.05, 13, 0, 0.38, 0.5, 0x5e2e35);
    this.addBox(g, 6.2, 0.06, 12.2, 0, 0.39, 0.5, 0x7a2e2e);

    // W√§nde mit echten √ñffnungen: gro√üe Doppelt√ºr (4,4 √ó 4,6 m) vorne,
    // hohe Fenster auf zwei Ebenen an allen Seiten.
    const thick = 0.4;
    const winW = 1.5;
    const winH = 2.3;
    const frontXs = [-10, -6.2, 6.2, 10];
    const sideZs = [-5.4, 0, 5.4];
    const holes = (us: number[], door = false): WallHole[] => [
      ...(door ? [{ u: 0, y: 2.3, w: 4.4, h: 4.6 }] : []),
      ...us.flatMap((u) => [
        { u, y: 2.7, w: winW, h: winH },
        { u, y: 6.1, w: winW, h: winH },
      ]),
    ];
    const panels: THREE.BufferGeometry[] = [];
    const panel = (len: number, hs: WallHole[], px: number, pz: number, ry: number) => {
      const geo = wallPanelGeometry(len, height, thick, hs);
      geo.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(px, 0.35, pz));
      panels.push(geo);
    };
    panel(w, holes(frontXs, true), 0, d / 2 - thick / 2, 0);
    panel(w, holes(frontXs), 0, -d / 2 + thick / 2, 0);
    panel(d - thick * 2, holes(sideZs), -w / 2 + thick / 2, 0, -Math.PI / 2);
    panel(d - thick * 2, holes(sideZs), w / 2 - thick / 2, 0, -Math.PI / 2);
    const wallGeo = mergeGeometries(panels.map((pp) => (pp.index ? pp.toNonIndexed() : pp)), false);
    if (wallGeo) {
      const wallMesh = new THREE.Mesh(wallGeo, mats.stoneWall!);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      g.add(wallMesh);
    }
    // Glas + Rahmen in den Fenster√∂ffnungen
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xbfd9e8, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.1,
      emissive: 0xffca7a, emissiveIntensity: 0.22,
    });
    const windowAt = (lx: number, lz: number, ry: number) => {
      for (const wy of [3.05, 6.45]) {
        const glass = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.06), glassMat);
        glass.position.set(lx, wy, lz);
        glass.rotation.y = ry;
        g.add(glass);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.22, 0.14, 0.14), mat(timber, 0.9));
        frame.position.set(lx, wy + winH / 2 + 0.05, lz);
        frame.rotation.y = ry;
        g.add(frame);
        const sill = frame.clone();
        sill.position.y = wy - winH / 2 - 0.05;
        g.add(sill);
      }
    };
    for (const u of frontXs) { windowAt(u, d / 2 - thick / 2, 0); windowAt(u, -d / 2 + thick / 2, 0); }
    for (const u of sideZs) { windowAt(-w / 2 + thick / 2, u, Math.PI / 2); windowAt(w / 2 - thick / 2, u, Math.PI / 2); }

    // Wand-Kollision mit T√ºr√∂ffnung (Segmente statt Vollblock)
    boxColliderAt(0, -d / 2, w, thick);
    boxColliderAt(-w / 2, 0, thick, d);
    boxColliderAt(w / 2, 0, thick, d);
    const segW = (w - 4.4) / 2;
    boxColliderAt(-(2.2 + segW / 2), d / 2, segW, thick);
    boxColliderAt(2.2 + segW / 2, d / 2, segW, thick);

    // Eckt√ºrme vorne + Strebepfeiler an den Seiten
    for (const side of [-1, 1] as const) {
      const tx = side * (w / 2 + 0.4);
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.2, 10.6, 12), mats.stone!);
      tower.position.set(tx, 5.3, d / 2 - 0.4);
      tower.castShadow = true;
      tower.receiveShadow = true;
      g.add(tower);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.9, 12), mats.shingleSlate!);
      cap.position.set(tx, 12.05, d / 2 - 0.4);
      cap.castShadow = true;
      g.add(cap);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0xc9a24b, 0.35, 0.85));
      finial.position.set(tx, 13.7, d / 2 - 0.4);
      g.add(finial);
      circleColliderAt(tx, d / 2 - 0.4, 2.15, 11);
      for (const bz of [-5.4, 0, 5.4]) {
        this.boxMat(g, 0.9, 6.4, 1.1, side * (w / 2 + 0.45), 3.2, bz, mats.stone!);
        boxColliderAt(side * (w / 2 + 0.45), bz, 0.9, 1.1, 6.4);
      }
    }

    // Traufbalken, gro√ües Walmdach (wird innen ausgeblendet), Firstzier
    this.addBox(g, w + 0.5, 0.4, d + 0.5, 0, height + 0.5, 0, timber);
    const roofGrp = new THREE.Group();
    const roofMesh = new THREE.Mesh(hipRoofGeometry(w, d, 3.9, 0.85), mats.shingleSlate!);
    roofMesh.position.y = height + 0.65;
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    roofGrp.add(roofMesh);
    this.addBox(roofGrp, w - d + 1.2, 0.22, 0.4, 0, height + 4.62, 0, 0xc9a24b, 0.4, 0.7);
    roofGrp.userData.noEditorMerge = true;
    g.add(roofGrp);

    // Eingang: breite Steintreppe, offene Doppelt√ºr, Laternen, Banner, Schild
    for (let i = 0; i < 3; i++) {
      this.boxMat(g, 6.4 - i * 0.7, 0.22, 1.1, 0, 0.11 + i * 0.12, d / 2 + 1.7 - i * 0.75, mats.stone!);
    }
    {
      const [fx, fz] = rawAt(0, d / 2 + 1.6);
      this.addFloor(fx, fz, 6.4, 3.2, rot, y + 0.3);
    }
    for (const side of [-1, 1] as const) {
      const leaf = this.boxMat(g, 2.15, 4.5, 0.16, side * 3.05, 2.6, d / 2 - 0.85, mats.woodPlanks!);
      leaf.rotation.y = side * -0.85; // offen nach innen
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xff9d3c, emissiveIntensity: 2.2 }),
      );
      lantern.position.set(side * 3.1, 5.3, d / 2 + 0.55);
      g.add(lantern);
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 3.6),
        new THREE.MeshStandardMaterial({
          color: side < 0 ? 0xc9a24b : 0x7a2e2e, side: THREE.DoubleSide, roughness: 0.9,
        }),
      );
      cloth.position.set(side * 4.6, 5.6, d / 2 + 0.28);
      cloth.castShadow = true;
      g.add(cloth);
      this.addBox(g, 1.7, 0.1, 0.1, side * 4.6, 7.45, d / 2 + 0.28, timber);
    }
    // Stufe 43/46: Schild als gerade Holztafel an der Hallenfassade
    const sign = wallSign("üè∞ Gildenhalle von Grauwacht", "#ffe9b0", 10, 0.95);
    sign.position.set(0, height - 0.85, d / 2 + 0.28);
    sign.visible = true;
    g.add(sign);

    // Innenraum: S√§ulenreihen, langer Tisch, Kamin, Banner, Kronleuchter
    for (const px of [-8.5, 8.5]) {
      for (const pz of [-5, 0.5, 6]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, height, 10), mats.stone!);
        col.position.set(px, height / 2 + 0.35, pz);
        col.castShadow = true;
        g.add(col);
        this.addBox(g, 1.5, 0.4, 1.5, px, 0.55, pz, 0x6a645a);
        circleColliderAt(px, pz, 0.75);
      }
    }
    this.boxMat(g, 3.6, 0.22, 11, 0, 1.25, -0.5, mats.woodPlanks!);
    boxColliderAt(0, -0.5, 3.6, 11, 1.4);
    for (const bx of [-2.7, 2.7]) {
      this.addBox(g, 0.7, 0.14, 10, bx, 0.82, -0.5, 0x6b4a2a);
      boxColliderAt(bx, -0.5, 0.7, 10, 0.9);
    }
    for (const cz2 of [-4, -0.5, 3]) {
      const candle = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xffca7a, emissive: 0xff9d3c, emissiveIntensity: 2.5 }),
      );
      candle.position.set(0, 1.62, cz2);
      g.add(candle);
    }
    this.boxMat(g, 6, 4.4, 1.2, 0, 2.55, -d / 2 + 1.0, mats.stone!);
    this.addBox(g, 3.2, 2.0, 0.7, 0, 1.35, -d / 2 + 1.45, 0x241a12);
    boxColliderAt(0, -d / 2 + 1.0, 6, 1.4, 4.4);
    const fire = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xff8f00, emissive: 0xff6d00, emissiveIntensity: 2.9 }),
    );
    fire.position.set(0, 1.0, -d / 2 + 1.7);
    fire.scale.set(1.5, 0.85, 0.7);
    g.add(fire);
    for (const side of [-1, 1] as const) {
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 4.2),
        new THREE.MeshStandardMaterial({
          color: side < 0 ? 0x7a2e2e : 0xc9a24b, side: THREE.DoubleSide, roughness: 0.9,
        }),
      );
      cloth.position.set(side * 6.5, 5.4, -d / 2 + 0.55);
      g.add(cloth);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.55, 1.25, 12), mat(0x7a5636, 0.9));
      barrel.position.set(side * 11, 0.98, d / 2 - 1.6);
      barrel.castShadow = true;
      g.add(barrel);
      circleColliderAt(side * 11, d / 2 - 1.6, 0.68, 1.3);
    }
    if (!this.lowPower) {
      const light = new THREE.PointLight(0xffd9a0, 36, 40, 1.55);
      light.position.set(0, 6.4, 0);
      g.add(light);
      const fireLight = new THREE.PointLight(0xff9d3c, 26, 24, 1.6);
      fireLight.position.set(0, 2.4, -d / 2 + 3.4);
      g.add(fireLight);
    }
    this.scene.add(g);
    this.enterableHouses.push({ x: cx, z: cz, rot, w, d, roof: roofGrp });
    this.registerEditable(g, "haus", "üè∞ Gildenhalle von Grauwacht", { merge: true });

    // Vorplatz vor der Halle (Richtung Tor/Stra√üe)
    const [vx, vz] = rawAt(0, d / 2 + 6.5);
    this.groundDisc(vx, vz, 7.5, mats.cobble!, 0.1);

    // Von innen in die Instanz (Bank/Troph√§en/Events) ‚Äì Tor bleibt auch.
    const [ix, iz] = rawAt(0, d / 2 - 3.2);
    this.interactables.push({
      pos: new THREE.Vector3(ix, 0, iz),
      radius: 4.2,
      when: () => !this.inGuildHall,
      label: () => this.state.guild
        ? `In die Gildenhalle (${this.state.guild}) ‚Äì Bank, Troph√§en & Events`
        : "Gildenhalle (Gilde n√∂tig ‚Äì Men√º √∂ffnen)",
      action: () => this.enterGuildHall(),
    });
  }

  /**
   * Das eigene Haus am Westtor: echte W√§nde mit T√ºr√∂ffnung in der Ostwand,
   * begehbarer Innenraum, animierter T√ºrfl√ºgel. Geschlossene T√ºr = Kollision
   * (niemand kommt durch), offene T√ºr = Durchgang. Der T√ºr-Status steht im
   * Spielstand (`houseOpen`), damit sp√§ter im Multiplayer Besucher ein
   * offenes Haus besichtigen d√ºrfen und ein geschlossenes nicht.
   */
  private buildPlayerHouse() {
    // Bau in alten Koordinaten; Laufzeit-Konstante ist skaliert (Stufe 30)
    const cx = PLAYER_HOUSE.x / WORLD_SCALE;
    const cz = PLAYER_HOUSE.z / WORLD_SCALE;
    const y = terrainHeight(cx, cz);
    const wallC = 0xe0d0ae;
    const timber = 0x4a3520;
    const g = ◊èwÁﬁ ◊¨¢h≠µÁMÕ%ê§ÅÏ4(ÄÄÄÄÄÅÃπâΩÕÕ-•±±Ã¨¨Ï4(ÄÄÄÄÄÅÃπ›Ω…±ë	ΩÕÕ-•±±Õmîπ›Ω…±ë	ΩÕÕ%ëtÄÙÄ°Ãπ›Ω…±ë	ΩÕÕ-•±±Õmîπ›Ω…±ë	ΩÕÕ%ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ°Ö–Åëï∏Å]ï±—âΩÕÃÄëÌîππÖµïÙÅâïÈ›’πùï∏ÑÅ»Å≠ï°…–Å•∏Ä‘Å5•π’—ï∏ÅÈ’ÀÒç¨πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å]ï±—âΩÕÃÅâïÕ•ïù–ËÄëÌîππÖµïÙÑÅMï±—ïπîÅ	ï’—îÅï…°Ö±—ï∏πÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â≠•±∞à∞Åîπ›Ω…±ë	ΩÕÕ%êÄÙÙÙÄâùΩ…Ö—†àÄ¸ÄâùΩ…Ö—†àÄËÄâ›ï±—âΩÕÃà§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†ââΩÕÃà∞Åîπ›Ω…±ë	ΩÕÕ%ê∞Äƒ∞ÅlâÖπ‰à∞Äâ›ï±—âΩÕÃât§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî°…ïù•Ωπ–°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πË§π•ê∞Äƒ¿§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†‡§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°îπ—Â¡îÄÙÙÙÄââΩÕÃàÄòòÄÖîπÕ—Ω…Â	ΩÕÃ§ÅÏ4(ÄÄÄÄÄÅÃπâΩÕÕ-•±±Ã¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â≠•±∞à∞ÄâùΩ…Ö—†à§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†ââΩÕÃà∞ÄâùΩ…Ö—†à∞Äƒ∞ÅlâÖπ‰à∞Äâ›ï±—âΩÕÃât§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπÕ—Ω…Â	ΩÕÃ§ÅÏ4(ÄÄÄÄÄÅÃπÕ—Ω…Â•πÖ±ï-•±±Ã¨¨Ï4(ÄÄÄÄÄÅÃπôÖç—•ΩπQΩ≠ïπÃÄ¨ÙÄƒ‘¿Ï4(ÄÄÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄƒ»¿Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî†âù…Ö’›Öç°–à∞Ä»‘§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†ƒ‘§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ°Ö–Å5Ö±Öç°Ö»∞Åëï∏Å1ïï…ïπØŸπ•ú∞ÅâïÕ•ïù–ÑÅ•îÅM—•µµîÅëï»Å1ïï…îÅŸï…Õ—’µµ–πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~NXÅ5Ö±Öç°Ö»Å•Õ–ÅâïÕ•ïù–ÑÅ-ï°…îÅÈ‘ÅMï°ï…•∏Åe±ŸÑÄ†¸§ÅÈ’ÀÒç¨Å’πêÅ°Ω±îÅë•»Åë•îÅ	ï±Ω°π’πúÅâï§Å•°»ÅÖà∏à∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπë’πùïΩπ%êÄòòÅîπ…Ω±îÄÙÙÙÄâµ•ëâΩÕÃà§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Åi›•Õç°ïπâΩÕÃÅâïÕ•ïù–ËÄëÌîππÖµïÙÑÅÖÃÅªëç°Õ—îÅQΩ»ÉŸôôπï–ÅÕ•ç†πÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â1•Ω…ÑÄ°!ï•±ï…•∏∞ÅÕ•µ’±•ï…–§à∞Äâ’–ÅùïµÖç°–ÑÅ]ï•—ï»ÅÈ’¥ÅI’πïπÕ•ïùï∞∏à∞Äâ…’¡¡îà§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ…Ö•ë	ΩÕÃ§ÅÏ4(ÄÄÄÄÄÅÃπ…Ö•ë	ΩÕÕ-•±±Ã¨¨Ï4(ÄÄÄÄÄÅ•òÄ°îπ…Ö•ë%ê§ÅÃπ…Ö•ë	ΩÕÕ-•±±Õ	Â%ëmîπ…Ö•ë%ëtÄÙÄ°Ãπ…Ö•ë	ΩÕÕ-•±±Õ	Â%ëmîπ…Ö•ë%ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~FDÅIÖ•êµ	ΩÕÃÅâïÕ•ïù–ËÄëÌîππÖµïÙÄ†ëÌîπ…Ö•ë	ΩÕÕÙºÃ§ÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ’πêÅë•îÅIÖ•ëù…’¡¡îÅ°Öâï∏ÄëÌîππÖµïÙÅâïÕ•ïù–ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ•òÄ°îπ…Ö•ë	ΩÕÃÄÙÙÙÄÃ§Å—°•ÃπçΩµ¡±ï—ïIÖ•ê†§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπë’πùïΩπ%êÄòòÅîπ…Ω±îÄÙÙÙÄâïπëâΩÕÃà§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπçΩµ¡±ï—ï’πùïΩ∏°î§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°îπ—Â¡îÄÙÙÙÄâù…Öâ›Öïç°—ï»àÄòòÄÖîπë’πùïΩπ%êÄòòÄÖîπÕ—Ω…Â	ΩÕÃ§ÅÏ4(ÄÄÄÄÄÅÃπë’πùïΩπ±ïÖ…Ã¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â≠•±∞à∞Äâ≠Ö…Ö—†à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ¡Ÿ¡5ΩëîÄÙÙÙÄâÖ…ïπÑàÄòòÅ—°•ÃπÖ…ïπÖM—Ö—î§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å±ïô–ÄÙÅ—°•ÃπÖ…ïπÖM—Ö—îπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πÕ—Ö—îÄÑÙÙÄâëïÖêà§π±ïπù—†Ï4(ÄÄÄÄÄÅ•òÄ°±ïô–Ä¯Ä¿§Å—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å…ïπÑËÅïùπï»ÅâïÕ•ïù–ÉäLÅπΩç†ÄëÌ±ïô—ÙÉÒâ…•úÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅï±ÕîÅ—°•Ãπô•π•Õ°…ïπÑ°—…’î§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ¡Ÿ¡5ΩëîÄÙÙÙÄââΩ’π—‰àÄòòÅÃπâΩ’π—‰§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÖµΩ’π–ÄÙÅÃπâΩ’π—‰πÖµΩ’π–Ï4(ÄÄÄÄÄÅÃπâΩ’π—‰ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅÃπâΩ’π—•ïÕΩπî¨¨Ï4(ÄÄÄÄÄÅÃπâΩ’π—ÂΩ±ëÖ…πïêÄ¨ÙÅÖµΩ’π–Ï4(ÄÄÄÄÄÅÃπ¡Ÿ¡-•±±Ã¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÄ»¿∞Å°ΩπΩ»ËÄƒÿ∞ÅùΩ±êËÅÖµΩ’π–∞Å—Ω≠ïπÃËÄÿ¿∞ÅÕïÖÕΩ∏ËÄ–¿ÅÙ§Ï4(ÄÄÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄ‘¿Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â¡Ÿ¿à∞ÄâÖπ‰à§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†ƒ¿§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~J¿Å-Ω¡ôùï±êÅÖâùïÕç°±ΩÕÕï∏ËÄëÌîππÖµïÙÅâïÕ•ïù–ÑÄ¨ëÌÖµΩ’π—ÙÅΩ±ê∞Ä¨ƒÿÅ°…ïπµÖ…≠ï∏∞Ä¨»¿Å]ï…—’πúπÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ°Ö–ÅëÖÃÅ-Ω¡ôùï±êÅÖ’òÄëÌîππÖµïÙÅÖâùïÕç°±ΩÕÕï∏Ä°Õ•µ’±•ï…—ï»ÅI•ŸÖ±î§ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÅÒÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ’—¡ΩÕ–à§ÅÏ4(ÄÄÄÄÄÅÃπ¡Ÿ¡-•±±Ã¨¨Ï4(ÄÄÄÄÄÅçΩπÕ–Å…Ö—•πùÖ•∏ÄÙÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÄ¸Äƒ‡ÄËÄ‡Ï4(ÄÄÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÅ…Ö—•πùÖ•∏∞Å°ΩπΩ»ËÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÄ¸Ä‡ÄËÄ–∞ÅùΩ±êËÄ¿∞Å—Ω≠ïπÃËÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÄ¸ÄÃ‘ÄËÄƒ‘∞ÅÕïÖÕΩ∏ËÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÄ¸Äƒ‡ÄËÄ‡ÅÙ§Ï4(ÄÄÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄ»‘Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅAŸ@µM•ïúÅùïùï∏ÄëÌîππÖµïÙÑÄ¨ëÌ…Ö—•πùÖ•πÙÅ]ï…—’πú∞Å…Ö≠—•ΩπÕµÖ…≠ï∏Å’πêÅ°…ïπµÖ…≠ï∏Åï…°Ö±—ï∏πÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ°Ö–ÄëÌîππÖµïÙÅ•¥ÅAŸ@ÅâïÕ•ïù–Ä°Õ•µ’±•ï…—ï»Åïùπï»§πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â¡Ÿ¿à∞ÄâÖπ‰à§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî°îπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ’—¡ΩÕ–àÄ¸ÄâÕ—’…µ›Öç°–àÄËÅ…ïù•Ωπ–°Ãπ¡ΩÃπ‡∞ÅÃπ¡ΩÃπË§π•ê∞Åîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÄ¸Ä‡ÄËÄ‘§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†ÿ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ›Ö»ÄòòÅ—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÅÃπ¡Ÿ¡-•±±Ã¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÄ¿∞Å°ΩπΩ»ËÄÃ∞ÅùΩ±êËÄ¿∞Å—Ω≠ïπÃËÄ¿∞ÅÕïÖÕΩ∏ËÄÿÅÙ§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â¡Ÿ¿à∞ÄâÖπ‰à§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî†âÕ—’…µ›Öç°–à∞Äÿ§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†ÿ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±ïô–ÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏π›Ö»ÄòòÅï∏πÕ—Ö—îÄÑÙÙÄâëïÖêà§π±ïπù—†Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°±ïô–Ä¯Ä¿Ä¸ÅÅYï…—ï•ë•ùï»ÅâïÕ•ïù–ÉäLÅπΩç†ÄëÌ±ïô—ÙÉÒâ…•ú∏ÅÖπ∏Åë•îÅïÕ—’πúÅ°Ö±—ï∏ÖÄÄËÄâ±±îÅYï…—ï•ë•ùï»ÅâïÕ•ïù–ÑÅ!Ö±—îÅë•îÅïÕ—’πú∞Åâ•ÃÅëï»Å	Ö±≠ï∏ÅŸΩ±∞Å•Õ–∏à∞Äàçôôà‹—êà§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‡ËÅMç°Ö—È≠Ö…—ï∏ÅôÖ±±ï∏ÅŸΩ∏Å±•—ïùïùπï…∏Å’πêÅ	ΩÕÕï∏ÏÅëï»4(ÄÄÄÄººÅ1ïï…ïπô±’ç†µM≠•∏Å•Õ–ÅÕï±—ïπîÅ	ï’—îÅŸΩ∏Å]ï±—âΩÕÕï∏Å’πêÅëï¥ÅIÖ•ê∏4(ÄÄÄÅ•òÄ°îπ—Â¡îÄÙÙÙÄâï±•—îàÅÒÅîπ—Â¡îÄÙÙÙÄââΩÕÃàÅÒÅîπ—Â¡îÄÙÙÙÄâù…Öâ›Öïç°—ï»àÅÒÅîπ…Ω±îÄÙÙÙÄâµ•ëâΩÕÃàÅÒÅîπ…Ω±îÄÙÙÙÄâïπëâΩÕÃà§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åµ•ÕÕ•πúÄÙÅQIMUI}5ALπô•±—ï»†°¥§ÄÙ¯ÄÖÃπ—…ïÖÕ’…ï5Ö¡Ãπ•πç±’ëïÃ°¥π•ê§§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ¡°ÖπçîÄÙÅîπ›Ω…±ë	ΩÕÕ%êÅÒÅîπ…Ö•ë	ΩÕÃÄ¸Ä¿∏‹‘ÄËÅîπ—Â¡îÄÙÙÙÄââΩÕÃàÅÒÅîπ…Ω±îÄÙÙÙÄâïπëâΩÕÃàÄ¸Ä¿∏‘‘ÄËÄ¿∏Ã‘Ï4(ÄÄÄÄÄÅ•òÄ°µ•ÕÕ•πúπ±ïπù—†Ä¯Ä¿ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÅµÖ¡°Öπçî§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµÖ¿ÄÙÅµ•ÕÕ•πùm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®Åµ•ÕÕ•πúπ±ïπù—†•tÑÏ4(ÄÄÄÄÄÄÄÅÃπ—…ïÖÕ’…ï5Ö¡Ãπ¡’Õ†°µÖ¿π•ê§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖëë%—ï¥†âÕç°Ö—È≠Ö…—îà∞Äƒ§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~^Îæ‚<ÅMç°Ö—È≠Ö…—îÅùïô’πëï∏ËÉäxëÌµÖ¿π—•—±ï˜äpÄ†ëÌµÖ¿π…ïù•ΩπÙ§ÑÅKë—Õï±°•π›ï•ÃÅ•¥ÅE’ïÕ—±ΩúÉäHÅMç£ë—ÈîπÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ†°îπ›Ω…±ë	ΩÕÕ%êÅÒÅîπ…Ö•ë	ΩÕÃ§ÄòòÄÖÃπ’π±Ωç≠ïëM≠•πÃπ•πç±’ëïÃ†â±ïï…îà§ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏–§ÅÏ4(ÄÄÄÄÄÄÄÅÃπ’π±Ωç≠ïëM≠•πÃπ¡’Õ††â±ïï…îà§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãär†Å]Öôôï∏µM≠•∏Åô…ï•ùïÕç°Ö±—ï–ËÉäy1ïï…ïπô±’ç£äpÑÅ%¥Å]Öôôï∏µ5ïªÄ°@§ÅÖ’Õﬂë°±ï∏∏à∞ÄàçâÑÿ·å‡à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄƒ¿ËÅA•…Ö—ïπâï’—î∞ÅA•…Ö—ïπ…’òÅ’πêÅ-…Ö≠ïπÈÖ°∏4(ÄÄÄÅ•òÄ°îπ≈’ïÕ—QÖúÄÙÙÙÄâ¡•…Ö–à§ÅÏ4(ÄÄÄÄÄÅÃπ›Ω…±ë	ΩÕÕ-•±±Õlâ¡•…Ö—ïπ	ïÕ•ïù–âtÄÙÄ°Ãπ›Ω…±ë	ΩÕÕ-•±±Õlâ¡•…Ö—ïπ	ïÕ•ïù–âtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÄÄÅÃπ¡•…Ö—ïIï¿Ä¨ÙÄ–Ï4(ÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏‘‘§Å—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ¡•…Ö—ïπùΩ±êà∞Äƒ§Ï4(ÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏Ã§Å—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ¡Ö¡Öùï•ôïëï»à∞Äƒ§Ï4(ÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏»§Å—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ…’¥à∞Äƒ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ›Ω…±ë	ΩÕÕ%êÄÙÙÙÄâ≠…Ö≠ï∏à§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ≠…Ö≠ïπÈÖ°∏à∞Äƒ§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ¡•…Ö—ïπùΩ±êà∞Ä–§Ï4(ÄÄÄÄÄÅÃπ¡•…Ö—ïIï¿Ä¨ÙÄÿ¿Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~öDÅï»Å-…Ö≠ïπ≠Ö¡•”ë∏Å•Õ–ÅâïÕ•ïù–ÉäLÅM—’…µ°Öôï∏Å•Õ–Åô…ï§ÑÅMï•πîÅ	ï’—îÅ±•ïù–ÅÖ¥Å	Ωëï∏∏à∞Äàççî‰Õê‡à§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄƒƒËÅÕç°’πùï±âï’—î∞Åe’µÖ…ÑµI’òÅ’πêÅMΩππïπÕç°ï•âî4(ÄÄÄÅ•òÄ°îπ≈’ïÕ—QÖúÄÙÙÙÄâ©Öù’Ö»àÄòòÄÖîπ›Ω…±ë	ΩÕÕ%ê§ÅÏ4(ÄÄÄÄÄÅÃπ©’πù±ïIï¿Ä¨ÙÄÃÏ4(ÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏‘‘§Å—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ¡Öπ—°ï…ôï±∞à∞Äƒ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ≈’ïÕ—QÖúÄÙÙÙÄâ—ïµ¡ï±›Öïç°—ï»à§ÅÏ4(ÄÄÄÄÄÅÃπ©’πù±ïIï¿Ä¨ÙÄ–Ï4(ÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏–‘§Å—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ©Öëîà∞Äƒ§Ï4(ÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏ƒ‘§Å—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ—ïµ¡ï±…ï±•≠–à∞Äƒ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπ›Ω…±ë	ΩÕÕ%êÄÙÙÙÄâÕΩππïπ©Öù’Ö»à§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞ÄâÕΩππïπÕç°ï•âîà∞Äƒ§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ©Öëîà∞ÄÃ§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ¡Ö›π%—ïµ…Ω¿°ë…Ω¡AΩÃ∞Äâ¡Öπ—°ï…ôï±∞à∞Ä»§Ï4(ÄÄÄÄÄÅÃπ©’πù±ïIï¿Ä¨ÙÄ‡¿Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãäbæ‚<Åï»ÅMΩππïπ©Öù’Ö»Å•Õ–ÅâïÕ•ïù–ÑÅe’µÖ…ÑÅôï•ï…–Åë•ç†ÅÖ±ÃÅ-•πêÅëï»ÅMΩππîÉäLÅÕï•πîÅ	ï’—îÅ±•ïù–ÅÖ¥Å	Ωëï∏∏à∞Äàçôôî¿‡»à§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄƒ¿ËÅÖ≠—•Ÿï»Å	ïù±ï•—ï»ÅÕÖµµï±–Å…ôÖ°…’πúÅ’πêÅÕ—ï•ù–Å•¥Å1ïŸï∞4(ÄÄÄÅ•òÄ°ÃπÖç—•ŸïΩµ¡Öπ•Ω∏ÄòòÅÃπΩ›πïëΩµ¡Öπ•ΩπÃπ•πç±’ëïÃ°ÃπÖç—•ŸïΩµ¡Öπ•Ω∏§§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâïôΩ…îÄÙÅçΩµ¡Öπ•Ωπ1ïŸï∞°ÃπçΩµ¡Öπ•Ωπa¡mÃπÖç—•ŸïΩµ¡Öπ•ΩπtÄ¸¸Ä¿§Ï4(ÄÄÄÄÄÅÃπçΩµ¡Öπ•Ωπa¡mÃπÖç—•ŸïΩµ¡Öπ•ΩπtÄÙÄ°ÃπçΩµ¡Öπ•Ωπa¡mÃπÖç—•ŸïΩµ¡Öπ•ΩπtÄ¸¸Ä¿§Ä¨Å5Ö—†πµÖ‡†»∞Å5Ö—†π…Ω’πê°îπ·¿Ä®Ä¿∏ƒ»§§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖô—ï»ÄÙÅçΩµ¡Öπ•Ωπ1ïŸï∞°ÃπçΩµ¡Öπ•Ωπa¡mÃπÖç—•ŸïΩµ¡Öπ•ΩπtÄ¸¸Ä¿§Ï4(ÄÄÄÄÄÅ•òÄ°Öô—ï»Ä¯ÅâïôΩ…î§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅëïòÄÙÅçΩµ¡Öπ•Ωπïò°ÃπÖç—•ŸïΩµ¡Öπ•Ω∏§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌëïò¸π•çΩ∏Ä¸¸Äã¬~B¯âÙÄëÌÃπçΩµ¡Öπ•Ωπ9ÖµïÕmÃπÖç—•ŸïΩµ¡Öπ•ΩπtÅÒÅëïò¸ππÖµîÅÒÄâ	ïù±ï•—ï»âÙÅï……ï•ç°–Å1ïŸï∞ÄëÌÖô—ï…ÙÑÅM”ë…≠ï…ï»Å	Ωπ’ÃÅ’πêÅ-Öµ¡ô°•±ôîπÄ∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â≠•±∞à∞Åîπ≈’ïÕ—QÖúÄ¸¸Åîπ—Â¡î∞Äƒ∞Åîπ≈’ïÕ—QÖúÄ¸Åmîπ—Â¡ïtÄËÅmt§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ—Ö…ùï—πïµ‰ÄÙÙÙÅîÅÒÅ—°•Ãπ—Ö…ùï–¸ππÖµîÄÙÙÙÅîππÖµî§ÅÏÅ—°•Ãπ—Ö…ùï–ÄÙÅπ’±∞ÏÅ—°•Ãπ—Ö…ùï—πïµ‰ÄÙÅπ’±∞ÏÅÙ4(ÄÅÙ4(4(ÄÄº®®ÅM—Ö—’Õïôôï≠–ÅÖ’òÅëï∏ÅM¡•ï±ï»Ä°•ô–Åëï»ÅM¡•ππï∏∞ÅYï…ëï…âπ•ÃÅëï»ÅMç°ÖµÖπï∏Éäò§∏Ä®º4(ÄÅÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã°Õ—Ö—’ÃËÅM—Ö—’Õ%ê∞Åë¡ÃÄÙÄ–§ÅÏ4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹ÄÅ—°•ÃπëΩëùïUπ—•∞ÅÒÅ—°•ÃπÕ—Ö—îπ°¿ÄÙÄ¿§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Åë’»ÄÙÅÕ—Ö—’ÃÄÙÙÙÄâÕ—’∏àÄ¸Äƒ∏ƒÄËÅÕ—Ö—’ÃÄÙÙÙÄâÕ±Ω‹àÄ¸ÄÃÄËÄ–∏‘Ï4(ÄÄÄÅ—°•Ãπ¡±ÖÂï…M—Ö—’ÕïÕmÕ—Ö—’ÕtÄÙÅÏÅ’π—•∞ËÅ—°•ÃππΩ‹Ä¨Åë’»∞Åë¡Ã∞Åπï·—Q•ç¨ËÅ—°•ÃππΩ‹Ä¨Ä¿∏‰ÅÙÏ4(ÄÄÄÅçΩπÕ–Å•πôºÄÙÅMQQUM}%9=mÕ—Ö—’ÕtÏ4(ÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏‰∞Ä¿§§∞Å•πôºππÖµî∞Å•πôºπçΩ±Ω»∞Å—…’î§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å‘Åâ•Õ–ÄëÌ•πôºππÖµîπ—Ω1Ω›ï…ÖÕî†•ÙÑÄëÌ•πôºπëïÕçÙπÄ∞Å•πôºπçΩ±Ω»§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ°’…—A±ÖÂï»°…Ö›µúËÅπ’µâï»∞Åô…Ω¥ËÅQ!IπYïç—Ω»Ã∞ÅïπïµÂ1ïŸï∞¸ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ°—°•ÃπÖëµ•πΩê§Å…ï—’…∏ÏÄººÅëµ•∏µΩ——µΩë’ÃËÅ’πŸï…›’πëâÖ»4(ÄÄÄÅ•òÄ°Ãπ°¿ÄÙÄ¿ÅÒÅ—°•Ãπµïπ’5Ωëî§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹ÄÅ—°•ÃπëΩëùïUπ—•∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏Ã∞Ä¿§§∞Äâ’Õùï›•ç°ï∏Ñà∞ÄàçÑ·îŸôòà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄƒ‡Å	Ö±ÖπçîËÅŸ•ï∞Å£Ÿ°ï…ïÃÅïùπï…±ïŸï∞ÄÙÅëï’—±•ç†Åµï°»ÅMç°Öëï∏∏4(ÄÄÄÄººÅ=πîµM°Ω–µMç°’—ËÅâ±ï•â–∞ÅÕ—ï•ù–ÅÖâï»Åâï§Åù…ø}ï»Å•ôôï…ïπËÅÖ’òÄÿ‘Äî∏4(ÄÄÄÅçΩπÕ–Å—Ö≠ïπÖç—Ω»ÄÙÅïπïµÂ1ïŸï∞ÄÑÙÙÅ’πëïô•πïê4(ÄÄÄÄÄÄ¸Å±ïŸï±•ôôQÖ≠ïπÖç—Ω»°Ãπ±ïŸï∞∞ÅïπïµÂ1ïŸï∞§ÄËÄƒÏ4(ÄÄÄÅçΩπÕ–ÅçÖ¡…ÖåÄÙÅïπïµÂ1ïŸï∞ÄÑÙÙÅ’πëïô•πïêÄòòÅïπïµÂ1ïŸï∞Ä¥ÅÃπ±ïŸï∞Ä¯ÙÄÿÄ¸Ä¿∏ÿ‘ÄËÄ¿∏–‘Ï4(ÄÄÄÅ±ï–ÅëµúÄÙÅ5Ö—†πµ•∏°…Ö›µúÄ®Å—Ö≠ïπÖç—Ω»Ä®Ä†¿∏‰»Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä¿∏ƒÿ§∞ÅµÖ·!¿°Ã§Ä®ÅçÖ¡…Öå§Ï4(ÄÄÄÄººÅM—’ôîÄƒÃËÅYï…—ï•ë•ù’πùÕ¡Ö±•ÕÖëîÅ•¥Åïâ•ï—Õ≠…•ïú4(ÄÄÄÅ•òÄ°—°•Ãπ›Ö…ç—•ŸîÄòòÄ°ÃπÕ•ïùïπù•πïÃπ¡Ö±•ÕÖëîÄ¸¸Ä¿§Ä¯Ä¿§ÅëµúÄ®ÙÄ¿∏‡Ï4(ÄÄÄÅ•òÄ°Ãπ›ïÖ¡ΩπM≠•±±ÕmÃπÖç—•Ÿï]ïÖ¡Ωπtπ•πç±’ëïÃ†âàƒ¿à§§ÅëµúÄ®ÙÄ¿∏‰»Ï4(ÄÄÄÄººÅKÒÕ—’πúÅ…ïë’È•ï…–ÅMç°Öëï∏4(ÄÄÄÅëµúÄ®ÙÅ5Ö—†πµÖ‡†¿∏–‘∞ÄƒÄ¥ÅùïÖ…MçΩ…î°Ã§ÄºÄ‰¿¿§Ï4(ÄÄÄÅçΩπÕ–Å—Ω——Öç≠ï»ÄÙÅô…Ω¥πç±Ωπî†§πÕ’à°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§πÕï—d†¿§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÅçΩπÕ–ÅôÖç•πùΩ–ÄÙÅ—Ω——Öç≠ï»πëΩ–°—°•ÃπôÖç•πú†§§Ï4(ÄÄÄÅ•òÄ°—°•Ãπâ±Ωç≠•πúÄòòÅôÖç•πùΩ–Ä¯Ä¿∏ƒ‘§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åâ±Ωç≠AΩ›ï»ÄÙÅ5Ö—†πµ•∏†¿∏‰»∞Å]A=9MmÃπÖç—•Ÿï]ïÖ¡Ωπtπâ±Ωç¨Ä¨Ä°Ãπ›ïÖ¡ΩπM≠•±±ÕmÃπÖç—•Ÿï]ïÖ¡Ωπtπ•πç±’ëïÃ†âà‡à§Ä¸Ä¿∏ƒÄËÄ¿§§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕ—Öµ•πÖΩÕ–ÄÙÅ…Ö›µúÄ®Äƒ∏ƒ‘Ä®Ä°Ãπ›ïÖ¡ΩπM≠•±±ÕmÃπÖç—•Ÿï]ïÖ¡Ωπtπ•πç±’ëïÃ†âà»à§Ä¸Ä¿∏‹ÄËÄƒ§Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπÕ—Öµ•πÑÄ¯ÙÅÕ—Öµ•πÖΩÕ–§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ—Öµ•πÑÄ¥ÙÅÕ—Öµ•πÖΩÕ–Ï4(ÄÄÄÄÄÄÄÅëµúÄ®ÙÄƒÄ¥Åâ±Ωç≠AΩ›ï»Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏Ã∞Ä¿§§∞Äâïâ±Ωç≠–Ñà∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°—°•ÃπôÖç•πú†§πµ’±—•¡±ÂMçÖ±Ö»†¿∏‡§§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏Ã∞Ä¿§§∞Äàçôôî¿‡»à∞Äƒ–∞ÄÃ§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†ââ±Ωç¨à§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ°Ö≠îÄÙÅ5Ö—†πµÖ‡°—°•ÃπÕ°Ö≠î∞Ä¿∏¿‡§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ—Öµ•πÑÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â	±Ωç¨Åùïâ…Ωç°ï∏ÉäLÅ≠ï•πîÅ’ÕëÖ’ï»Åµï°»Ñà∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°’…–à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°’…–à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠ÃπΩπ!’…–†§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ°Ö≠îÄÙÅ5Ö—†πµÖ‡°—°•ÃπÕ°Ö≠î∞Ä¿∏ƒÿ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ±ï–Åô•πÖ∞ÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê°ëµú§§Ï4(ÄÄÄÄººÅM•µ’±•ï…—ï»ÅQÖπ¨Åõëπù–Å•¥Å’πùïΩ∏Åùï±ïùïπ—±•ç†ÅQ…ïôôï»ÅÖà4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÄòòÅ—°•Ãπ¡Ö…—‰πÕΩµî†°¥§ÄÙ¯Å¥π…Ω±îÄÙÙÙÄâQÖπ¨àÄòòÅ¥π°¿Ä¯Ä¿§ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏ƒ‘ÄòòÅô•πÖ∞Ä¯Äÿ§ÅÏ4(ÄÄÄÄÄÅô•πÖ∞ÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê°ô•πÖ∞Ä®Ä¿∏Ã‘§§Ï4(ÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏‹∞Ä¿§§∞Äâ	…Öπ∏Ä°QÖπ¨§Åâ±Ωç≠–Ñà∞ÄàçÑ·îŸôòà§Ï4(ÄÄÄÅÙ4(ÄÄÄÅÃπ°¿Ä¥ÙÅô•πÖ∞Ï4(ÄÄÄÄººÅM—’ôîÄ‘ËÅ5’—Ö—•ΩπÃµôôï≠—îÅ•∏Åµ’—•ï…—ï∏Å·¡ïë•—•Ωπï∏4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÄòòÅ—°•Ãπë’πùïΩπI’∏¸πë•ôô•ç’±—‰ÄÙÙÙÄâµ’—•ï…–àÄòòÅÃπ°¿Ä¯Ä¿ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏Ã‘§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åµ•êÄÙÅ—°•Ãπë’πùïΩπI’∏πµ’—Ö—•Ωπ%êÏ4(ÄÄÄÄÄÅ•òÄ°µ•êÄÙÙÙÄâô…ΩÕ—â…Öπêà§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†âÕ±Ω‹à∞Ä¿§Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°µ•êÄÙÙÙÄââ±’—µΩπêà§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†ââ±ïïêà∞Ä‘§Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°µ•êÄÙÙÙÄâ±ïï…ïπô±’ç†à§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†â¡Ω•ÕΩ∏à∞Ä‘§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄƒÃËÅ5’—Ö—•ΩπÃµôô•·î4(ÄÄÄÄÄÅçΩπÕ–ÅÖôô•·ïÃÄÙÅ—°•Ãπë’πùïΩπI’∏πÖôô•·%ëÃÄ¸¸ÅmtÏ4(ÄÄÄÄÄÅ•òÄ°Öôô•·ïÃπ•πç±’ëïÃ†âù•ô—πïâï∞à§§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†â¡Ω•ÕΩ∏à∞Ä‘§Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°Öôô•·ïÃπ•πç±’ëïÃ†âô…ΩÕ—ù…•ôòà§§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†âÕ±Ω‹à∞Ä¿§Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°Öôô•·ïÃπ•πç±’ëïÃ†ââ±’—ë’…Õ–à§§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†ââ±ïïêà∞Äÿ§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ…ïπÑÅŸï…±Ω…ï∏∞ÅâïŸΩ»ÅïÃÅ”Ÿë±•ç†Å›•…êÄ°’π—ï»Ä»¿ÄîÅ1ïâï∏§4(ÄÄÄÅ•òÄ°—°•ÃπÖ…ïπÖM—Ö—îÄòòÅ—°•ÃππΩ‹Ä¯ÙÅ—°•ÃπÖ…ïπÖM—Ö—îπÕ—Ö…—Õ–ÄòòÅÃπ°¿ÄÙÅµÖ·!¿°Ã§Ä®Ä¿∏»ÄòòÅÃπ°¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÅÃπ°¿ÄÙÅ5Ö—†π…Ω’πê°µÖ·!¿°Ã§Ä®Ä¿∏»§Ï4(ÄÄÄÄÄÅ—°•Ãπô•π•Õ°…ïπÑ°ôÖ±Õî§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ’ï±∞ÅŸï…±Ω…ï∏∞ÅâïŸΩ»ÅïÃÅ”Ÿë±•ç†Å›•…êÄ°’π—ï»Ä»¿ÄîÅ1ïâï∏§4(ÄÄÄÅ•òÄ°—°•Ãπë’ï±M—Ö—îÄòòÅÃπ°¿ÄÙÅµÖ·!¿°Ã§Ä®Ä¿∏»ÄòòÅÃπ°¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÅÃπ°¿ÄÙÅ5Ö—†π…Ω’πê°µÖ·!¿°Ã§Ä®Ä¿∏»§Ï4(ÄÄÄÄÄÅ—°•Ãπ±ΩÕï’ï∞†§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ°’…—–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏‘∞Ä¿§§∞ÅÄ¥ëÌô•πÖ±ıÄ∞Äàçïò‘Ã‘¿à∞Åô•πÖ∞Ä¯Ä»–§Ï4(ÄÄÄÅ•òÄ°Ãπ°¿ÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÅÃπ°¿ÄÙÄ¿Ï4(ÄÄÄÄÄÅÃπëïÖ—°Ã¨¨Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âëïÖ—†à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠ÃπΩπïÖ—††§Ï4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â‘Åâ•Õ–Å•∏Åëï»Å•±ëïπ°Ö±±îÅùïôÖ±±ï∏Å’πêÅï…›Öç°Õ–ÅÖ¥ÅYï…ÕÖµµ±’πùÕ—•Õç†∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†ƒ∏ÿ∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅÃπ°¿ÄÙÅµÖ·!¿°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅÃπµÖπÑÄÙÅµÖ·5ÖπÑ°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°U%1}!10π‡∞ÅU%1}!10πËÄ¨Äƒ»∏‘∞Äâ•±ëïπ°Ö±±îà§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ•πIÖ•êÄòòÅ—°•Ãπ…Ö•ëI’∏§ÅÏ4(ÄÄÄÄÄÄÄÄººÅQΩêÅ•¥ÅIÖ•êËÅIïÕ¡Ö›∏ÅÖ¥Å°ïç≠¡Ω•π–∞Å±ïâïπëï»Å	ΩÕÃÅÕï—È–ÅÕ•ç†ÅÈ’ÀÒç¨4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπ…Ö•ëI’∏Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â‘Åâ•Õ–Å•¥ÅIÖ•êÅùïôÖ±±ï∏ÉäLÅëï•πîÅIÖ•ëù…’¡¡îÅâ…•πù–Åë•ç†ÅÈ’¥Å°ïç≠¡Ω•π–ÅÈ’ÀÒç¨∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â5•…Öâï∞Ä°!ï•±ï…•∏∞ÅÕ•µ’±•ï…–§à∞Äâ%ç†Å°ÖàÅë•ç†ÑÅ¥Å°ïç≠¡Ω•π–ÅÕÖµµï±∏Å›•»Å’πÃÅπï‘∏à∞Äâ…’¡¡îà§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†ƒ∏ÿ∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅÃπ°¿ÄÙÅµÖ·!¿°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅÃπµÖπÑÄÙÅµÖ·5ÖπÑ°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅ—°•Ãπ¡Ö…—‰§Å¥π°¿ÄÙÅ¥πµÖ·!¿Ï4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åï∏ÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ï∏π…Ö•ë	ΩÕÃÄòòÅï∏πÕ—Ö—îÄÑÙÙÄâëïÖêà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏π°¿ÄÙÅï∏πµÖ·!¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏π¡°ÖÕîÄÙÄƒÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πïπ…ÖùïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πçÖÕ—Uπ—•∞ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πù…Ω’¿π¡ΩÕ•—•Ω∏πçΩ¡‰°ï∏π°Ωµî§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ï∏π…Ö•ëQ…ÖÕ†ÄòòÅï∏π…Ω±îÄÙÙÙÄâÖëêàÄòòÅï∏πÕ—Ö—îÄÑÙÙÄâëïÖêà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°ï∏πù…Ω’¿§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πÕ—Ö—îÄÙÄâëïÖêàÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏π…ïÕ¡Ö›π–ÄÙÅ9’µâï»π5a}M}%9QHÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°…’∏π…’πïÃÄ¯Ä¿ÄòòÅ…’∏πÕ—ÖùîÄÙÙÙÄÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ…’∏π…’πïÃÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å…’πîÅΩòÅ—°•Ãπ…Ö•ëI’πïÃπô•±—ï»†°»§ÄÙ¯Å»π…Ö•ë%êÄÙÙÙÅ…’∏πëïòπ•ê§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ…’πîπ±•–ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄ°…’πîπµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§πïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ÄÙÄ¿∏ƒ‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°…’∏πç°ïç≠¡Ω•π–π‡∞Å…’∏πç°ïç≠¡Ω•π–πË∞ÅÅIÖ•êµ°ïç≠¡Ω•π–ËÄëÌ…’∏πëïòππÖµïıÄ§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÄòòÅ—°•Ãπë’πùïΩπI’∏§ÅÏ4(ÄÄÄÄÄÄÄÄººÅQΩêÅ•¥Å’πùïΩ∏ËÅIïÕ¡Ö›∏ÅÖ¥Å°ïç≠¡Ω•π–∞Å	ΩÕÃÅÕï—È–ÅÕ•ç†ÅÈ’ÀÒç¨4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπë’πùïΩπI’∏Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â‘Åâ•Õ–Å•¥Å’πùïΩ∏ÅùïôÖ±±ï∏ÉäLÅëï•πîÅ…’¡¡îÅâ…•πù–Åë•ç†ÅÈ’¥Å°ïç≠¡Ω•π–ÅÈ’ÀÒç¨∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â1•Ω…ÑÄ°!ï•±ï…•∏∞ÅÕ•µ’±•ï…–§à∞Äâ%ç†Å°ÖàÅë•ç†ÑÅ¥Å°ïç≠¡Ω•π–Åùï°–ÅïÃÅ›ï•—ï»∏à∞Äâ…’¡¡îà§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†ƒ∏ÿ∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅÃπ°¿ÄÙÅµÖ·!¿°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅÃπµÖπÑÄÙÅµÖ·5ÖπÑ°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅ—°•Ãπ¡Ö…—‰§Å¥π°¿ÄÙÅ¥πµÖ·!¿Ï4(ÄÄÄÄÄÄÄÄÄÄººÅ1ïâïπëîÅ	ΩÕÕîΩëëîÅÈ’ÀÒç≠Õï—Èï∏∞ÅëÖµ•–Åëï»ÅYï…Õ’ç†ÅôÖ•»Åπï‘ÅÕ—Ö…—ï–4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åï∏ÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ï∏πë’πùïΩπ%êÄÙÙÙÅ…’∏πëïòπ•êÄòòÅï∏πÕ—Ö—îÄÑÙÙÄâëïÖêàÄòòÄ°ï∏π…Ω±îÄÙÙÙÄâµ•ëâΩÕÃàÅÒÅï∏π…Ω±îÄÙÙÙÄâïπëâΩÕÃà§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏π°¿ÄÙÅï∏πµÖ·!¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏π¡°ÖÕîÄÙÄƒÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πïπ…ÖùïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πçÖÕ—Uπ—•∞ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πù…Ω’¿π¡ΩÕ•—•Ω∏πçΩ¡‰°ï∏π°Ωµî§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ï∏πë’πùïΩπ%êÄÙÙÙÅ…’∏πëïòπ•êÄòòÅï∏π…Ω±îÄÙÙÙÄâÖëêàÄòòÅï∏πÕ—Ö—îÄÑÙÙÄâëïÖêà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°ï∏πù…Ω’¿§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏πÕ—Ö—îÄÙÄâëïÖêàÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅï∏π…ïÕ¡Ö›π–ÄÙÅ9’µâï»π5a}M}%9QHÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°…’∏πç°ïç≠¡Ω•π–π‡∞Å…’∏πç°ïç≠¡Ω•π–πË∞ÅÅ°ïç≠¡Ω•π–ËÄëÌ…’∏πëïòππÖµïıÄ§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Å±ΩÕÃÄÙÅ5Ö—†πµ•∏†»‘¿∞Å5Ö—†πô±ΩΩ»°ÃπùΩ±êÄ®Ä¿∏¿–§§Ï4(ÄÄÄÄÄÅÃπùΩ±êÄ¥ÙÅ±ΩÕÃÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ–Ãº–ÿËÅÖÕ—°Ö’ÃµIïÕ¡Ö›∏Ä°âï§Åëï»Å]•…—•∏ÅùïÕï—È–§Å°Ö–ÅYΩ……ÖπúÉäL4(ÄÄÄÄÄÄººÅµÖ∏Åï…›Öç°–Å•¥ÅÖÕ—°Ö’ÃÅ›•îÅ•∏Å9ï‹Å]Ω…±ê∏Å=°πîÅùïÕï—È—ïÃÅÖÕ—°Ö’Ã4(ÄÄÄÄÄÄººÅâ±ï•â–ÅïÃÅâï•¥Åªëç°Õ—ï∏Åïπ—ëïç≠—ï∏ÅMç°…ï•∏Ä°M—’ôîÄ‡§∏4(ÄÄÄÄÄÅçΩπÕ–Å•π∏ÄÙÅ%99Lπô•πê†°§§ÄÙ¯Å§π•êÄÙÙÙÅÃπ•ππIïÕ¡Ö›∏§Ï4(ÄÄÄÄÄÅ•òÄ°•π∏§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°Ãπ¡Ÿ¿ÅÒÅ—°•ÃπΩ’—¡ΩÕ–ÅÒÅ—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅÃπ¡Ÿ¡ïÖ—°Ã¨¨Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†¿∞Äÿ§Ï4(ÄÄÄÄÄÄÄÄÄÅÃπ¡Ÿ¡IÖ—•πúÄÙÅ5Ö—†πµÖ‡†ÿ¿¿∞ÅÃπ¡Ÿ¡IÖ—•πúÄ¥Äƒ–§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•ÃπΩ’—¡ΩÕ–§Å—°•Ãπô•π•Õ°=’—¡ΩÕ–°ôÖ±Õî∞Äâ‘Åâ•Õ–Å•¥Å◊}ïπ¡ΩÕ—ï∏µI’Õ†ÅùïôÖ±±ï∏∏à§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ›Ö…ç—•ŸîÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ›Ö…A…Ωù…ïÕÃÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπç±ïÖ…M•ïùïA…Ω¡Ã†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âïâ•ï—Õ≠…•ïúÅŸï…±Ω…ï∏ÉäLÅë•îÅYï…—ï•ë•ùï»Å°Ö±—ï∏Åë•îÅïÕ—’πú∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å‘Åâ•Õ–ÅùïôÖ±±ï∏Å’πêÅï…›Öç°Õ–Å•∏Åëï•πï¥ÅÖÕ—°Ö’ÃËÄëÌ•π∏ππÖµïÙÄ†ëÌ•π∏πç•—ÂÙ§∏Ä†¥ëÌ±ΩÕÕÙÅΩ±ê∞Å’ÕÀÒÕ—’πúÅâ±ï•â–•Ä∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†ƒ∏ÿ∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅÃπ°¿ÄÙÅµÖ·!¿°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅÃπµÖπÑÄÙÅµÖ·5ÖπÑ°Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπë’πùïΩπI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°•π∏π‡∞Å•π∏πË∞Å•π∏ππÖµî§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~n?æ‚<Å]•±±≠Ωµµï∏ÅÈ’ÀÒç¨Å•¥ÄëÌ•π∏ππÖµïÙÑÄëÌ•π∏π•ππ≠ïï¡ï…ÙÅ°Ö–Åë•ç†ÅùïÕ’πêÅùï¡ô±ïù–πÄ∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅM—’ôîÄ‡ËÅIïÕ¡Ö›∏ÅÖ¥Åªëç°Õ—ï∏Åïπ—ëïç≠—ï∏ÅMç°…ï•∏ÅÕ—Ö—–Å•µµï»Å…Ö’›Öç°–∏4(ÄÄÄÄÄÅçΩπÕ–ÅëïÖ—°`ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ï4(ÄÄÄÄÄÅçΩπÕ–ÅëïÖ—°hÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕ°…•πîÄÙÅM!I%9}A=%9QL4(ÄÄÄÄÄÄÄÄπô•±—ï»†°Õ¿§ÄÙ¯ÅÃπÕ°…•πïÃπ•πç±’ëïÃ°Õ¿π•ê§§4(ÄÄÄÄÄÄÄÄπÕΩ…–†°Ñ∞Åà§ÄÙ¯Å5Ö—†π°Â¡Ω–°Ñπ‡Ä¥ÅëïÖ—°`∞ÅÑπËÄ¥ÅëïÖ—°h§Ä¥Å5Ö—†π°Â¡Ω–°àπ‡Ä¥ÅëïÖ—°`∞ÅàπËÄ¥ÅëïÖ—°h§•l¡t4(ÄÄÄÄÄÄÄÄ¸¸ÅM!I%9}A=%9QMl¡tÑÏ4(ÄÄÄÄÄÅ•òÄ°Ãπ¡Ÿ¿ÅÒÅ—°•ÃπΩ’—¡ΩÕ–ÅÒÅ—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÄÄÅÃπ¡Ÿ¡ïÖ—°Ã¨¨Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†¿∞Äÿ§Ï4(ÄÄÄÄÄÄÄÅÃπ¡Ÿ¡IÖ—•πúÄÙÅ5Ö—†πµÖ‡†ÿ¿¿∞ÅÃπ¡Ÿ¡IÖ—•πúÄ¥Äƒ–§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃπΩ’—¡ΩÕ–§Å—°•Ãπô•π•Õ°=’—¡ΩÕ–°ôÖ±Õî∞Äâ‘Åâ•Õ–Å•¥Å◊}ïπ¡ΩÕ—ï∏µI’Õ†ÅùïôÖ±±ï∏∏à§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ›Ö…ç—•ŸîÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ›Ö…A…Ωù…ïÕÃÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπç±ïÖ…M•ïùïA…Ω¡Ã†§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âïâ•ï—Õ≠…•ïúÅŸï…±Ω…ï∏ÉäLÅë•îÅYï…—ï•ë•ùï»Å°Ö±—ï∏Åë•îÅïÕ—’πú∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å‘Åâ•Õ–ÅùïôÖ±±ï∏Å’πêÅï…›Öç°Õ–ÅÖ¥ÅMç°…ï•∏ËÄëÌÕ°…•πîππÖµïÙ∏Ä†¥ëÌ±ΩÕÕÙÅΩ±ê∞Å’ÕÀÒÕ—’πúÅâ±ï•â–•Ä∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†ƒ∏ÿ∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅÃπ°¿ÄÙÅµÖ·!¿°Ã§Ï4(ÄÄÄÄÄÄÄÅÃπµÖπÑÄÙÅµÖ·5ÖπÑ°Ã§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπë’πùïΩπI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°Õ°…•πîπ‡Ä¨Ä»∏‘∞ÅÕ°…•πîπËÄ¨Ä»∏‘∞ÅÕ°…•πîππÖµî§Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄººÉäRäR Å%π—ï…Ö≠—•Ω∏ÄòÅIï•Õï∏ÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÅ¡…•ŸÖ—îÅπïÖ…ïÕ—%π—ï…Öç—Öâ±î†§ËÅÏÅ±Öâï∞ËÅÕ—…•πúÏÅÖç—•Ω∏ËÄ†§ÄÙ¯ÅŸΩ•êÅÙÅÅπ’±∞ÅÏ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅ±ï–ÅâïÕ–ËÅÏÅ±Öâï∞ËÅÕ—…•πúÏÅÖç—•Ω∏ËÄ†§ÄÙ¯ÅŸΩ•êÅÙÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÅ±ï–ÅâïÕ—•Õ–ÄÙÄ–∏–Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å•–ÅΩòÅ—°•Ãπ•π—ï…Öç—Öâ±ïÃ§ÅÏ4(ÄÄÄÄÄÅ•òÄ°•–π›°ï∏ÄòòÄÖ•–π›°ï∏†§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ5Ö—†π°Â¡Ω–°•–π¡ΩÃπ‡Ä¥Å¿π‡∞Å•–π¡ΩÃπËÄ¥Å¿πË§Ï4(ÄÄÄÄÄÅ•òÄ°êÄÄ°•–π…Öë•’ÃÄ¸¸ÄÃ∏–§ÄòòÅêÄÅâïÕ—•Õ–Ä¨Ä»§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°êÄÅâïÕ—•Õ–ÅÒÄÖâïÕ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅâïÕ—•Õ–ÄÙÅêÏ4(ÄÄÄÄÄÄÄÄÄÅâïÕ–ÄÙÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ±Öâï∞ËÅ—Â¡ïΩòÅ•–π±Öâï∞ÄÙÙÙÄâô’πç—•Ω∏àÄ¸Å•–π±Öâï∞†§ÄËÅ•–π±Öâï∞∞4(ÄÄÄÄÄÄÄÄÄÄÄÅÖç—•Ω∏ËÅ•–πÖç—•Ω∏∞4(ÄÄÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅπΩëîÅΩòÅ—°•ÃππΩëïÃ§ÅÏ4(ÄÄÄÄÄÅ•òÄ†ÖπΩëîπÖŸÖ•±Öâ±î§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ5Ö—†π°Â¡Ω–°πΩëîπ¡ΩÃπ‡Ä¥Å¿π‡∞ÅπΩëîπ¡ΩÃπËÄ¥Å¿πË§Ï4(ÄÄÄÄÄÅ•òÄ°êÄÄ°πΩëîπ≠•πêÄÙÙÙÄâô•Õç†àÄ¸Äÿ∏»ÄËÄÃ∏ÿ§ÄòòÅêÄÅâïÕ—•Õ–§ÅÏ4(ÄÄÄÄÄÄÄÅâïÕ—•Õ–ÄÙÅêÏ4(ÄÄÄÄÄÄÄÅ±ï–Å±Öâï∞ÄÙÅπΩëîπ±Öâï∞Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ¡Ω–ÄÙÅπΩëîπ≠•πêÄÙÙÙÄâô•Õç†àÄ¸Åô•Õ°•πùM¡Ω—	Â%ê°πΩëîπô•Õ°•πùM¡Ω—%ê§ÄËÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅ•òÄ°Õ¡Ω–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅô•Õ°•πù1ïŸï±…Ωµa¿°—°•ÃπÕ—Ö—îπô•Õ°•πùa¿§π±ïŸï∞Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ—Ö…ÃÄÙÅÉäbëÌÕ¡Ω–π—•ï…ıÄÏÄººÅM—’ôîÄ–Ãº–ÿËÅï•∏ÅM—ï…∏Ä¨ÅiÖ°∞4(ÄÄÄÄÄÄÄÄÄÅ±Öâï∞ÄÙÅ±Ÿ∞Ä¯ÙÅÕ¡Ω–π…ï≈1ïŸï∞4(ÄÄÄÄÄÄÄÄÄÄÄÄ¸ÅÉ¬~:åÄëÌÕ¡Ω–ππÖµïÙÄëÌÕ—Ö…ÕÙÉäLÅπùï±∏Ä°πùï∞µ1ÿ∏ÄëÌ±Ÿ±Ù•Ä4(ÄÄÄÄÄÄÄÄÄÄÄÄËÅÉ¬~RHÄëÌÕ¡Ω–ππÖµïÙÄëÌÕ—Ö…ÕÙÉäLÅπùï∞µ1ÿ∏ÄëÌÕ¡Ω–π…ï≈1ïŸï±ÙÅªŸ—•úÄ°ë‘ËÄëÌ±Ÿ±Ù•ÄÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅâïÕ–ÄÙÅÏÅ±Öâï∞∞ÅÖç—•Ω∏ËÄ†§ÄÙ¯Å—°•ÃπùÖ—°ï»°πΩëî§ÅÙÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ»‹ËÅ	Ωëï∏µ1ΩΩ–Å¡ï»ÅÅÖ’ôÕÖµµï±∏Ä°’—ºµ;ë°îÄÄ»∞»Å¥Åùï°–ÅÖ’ç†§∏4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åë…Ω¿ÅΩòÅ—°•Ãπ±ΩΩ—…Ω¡Ã§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ5Ö—†π°Â¡Ω–°ë…Ω¿π‡Ä¥Å¿π‡∞Åë…Ω¿πËÄ¥Å¿πË§Ï4(ÄÄÄÄÄÅ•òÄ°êÄÄÃ∏–ÄòòÅêÄÅâïÕ—•Õ–§ÅÏ4(ÄÄÄÄÄÄÄÅâïÕ—•Õ–ÄÙÅêÏ4(ÄÄÄÄÄÄÄÅâïÕ–ÄÙÅÏÅ±Öâï∞ËÅÄëÌë…Ω¿ππÖµïÙÅÖ’ôÕÖµµï±πÄ∞ÅÖç—•Ω∏ËÄ†§ÄÙ¯Å—°•Ãπ¡•ç≠’¡1ΩΩ—…Ω¿°ë…Ω¿§ÅÙÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâëïÖêàÄòòÅîπÕ≠•ππ•πú§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°êÄÄÃ∏–ÄòòÅêÄÅâïÕ—•Õ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅâïÕ—•Õ–ÄÙÅêÏ4(ÄÄÄÄÄÄÄÄÄÅâïÕ–ÄÙÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ±Öâï∞ËÅÄëÌîππÖµïÙÅ£ë’—ïπÄ∞4(ÄÄÄÄÄÄÄÄÄÄÄÅÖç—•Ω∏ËÄ†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅîπÕ≠•ππ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å—ΩΩ∞ÄÙÅ—°•ÃπÕ—Ö—îπ—ΩΩ±Ãπ°Öï’—ï∏Ä¸¸Ä¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ—Ö…—°Öππï∞°5Ö—†πµÖ‡†¿∏–‘∞Äƒ∏¿Ä¥Å—ΩΩ∞Ä®Ä¿∏ƒ‘§∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ—°•ÃπÕ—Ö—îπ¡…ΩôïÕÕ•ΩπÃπ°Öï’—ï∏¸π±ïŸï∞Ä¸¸ÄƒÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖµΩ’π–ÄÙÄ»Ä¨Å5Ö—†πô±ΩΩ»°±Ÿ∞ÄºÄÿ§Ä¨Ä°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏»‘Ä¨Å—ΩΩ∞Ä®Ä¿∏ƒ»Ä¸ÄƒÄËÄ¿§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖëë%—ï¥†â±ïëï»à∞ÅÖµΩ’π–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ—Ö—îπùÖ—°ï…ïêÄ¨ÙÅÖµΩ’π–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ±ï–Åï·—…ÑÄÙÄààÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏ƒÄ¨Å—ΩΩ∞Ä®Ä¿∏¿‘Ä¨Å±Ÿ∞Ä®Ä¿∏¿¿–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖëë%—ï¥†âë•ç≠ïÕ±ïëï»à∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅï·—…ÑÄÙÄàÄ¨ƒÅ•ç≠ïÃÅ1ïëï»Ä°Õï±—ï∏Ñ§àÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âùÖ—°ï»à∞Äâë•ç≠ïÕ±ïëï»à∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏–‘§Å—°•ÃπÖëë%—ï¥†âô±ï•Õç†à∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπùÖ•πA…ΩôïÕÕ•Ωπa¿†â°Öï’—ï∏à∞Äƒ‡Ä¨Å—ΩΩ∞Ä®ÄÃ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπùÖ•πa¿†ƒ»§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Ä¨ëÌÖµΩ’π—ÙÅIΩ°±ïëï»Ä°#ë’—ï∏§∏ëÌï·—…ÖıÄ∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âùÖ—°ï»à∞Äâ±ïëï»à∞ÅÖµΩ’π–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â¡•ç≠’¿à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ∞4(ÄÄÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ…ï—’…∏ÅâïÕ–Ï4(ÄÅÙ4(4(ÄÅ•π—ï…Öç–†§ÅÏ4(ÄÄÄÅ•òÄ°—°•ÃπµΩ’π—ïê§Å—°•ÃπµΩ’π—ïêÄÙÅôÖ±ÕîÏÄººÅÈ’¥ÅM¡…ïç°ï∏ΩMÖµµï±∏ÅÖâÕ—ï•ùï∏4(ÄÄÄÅ•òÄ°—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ’•=¡ï∏§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°—°•Ãπô•Õ°•πú§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπô•Õ°•πùM—…•≠î†§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å•–ÄÙÅ—°•ÃππïÖ…ïÕ—%π—ï…Öç—Öâ±î†§Ï4(ÄÄÄÅëïâ’ù1Ωú†â%9QI-Q%=8à∞Å•–Ä¸ÅÅÅùïëÀÒç≠–ËÄëÌ•–π±Öâï±ÙÅâï§ÄëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡•Ù∞ëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË•ÙÅiΩπîÙëÌ—°•ÃπÈΩπï9ÖµïıÄÄËÅÅÅùïëÀÒç≠–ËÅπ•ç°—ÃÅ•∏ÅIï•ç°›ï•—îÅâï§ÄëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡•Ù∞ëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË•ÙÅiΩπîÙëÌ—°•ÃπÈΩπï9ÖµïıÄ§Ï4(ÄÄÄÅ•òÄ°•–§Å•–πÖç—•Ω∏†§Ï4(ÄÅÙ4(4(ÄÄº®®ÅM—’ôîÄ‹ËÅπùï±∏Åµ•–Å1ïŸï±ÕÂÕ—ï¥ÉäLÅ]’…òµ5ï—ï»∞Å	•ÕÃ∞Åπ°•ïà∞ÅM¡Öππ’πùÃµ•π°Ω±ï∏∏Ä®º4(ÄÅ¡…•ŸÖ—îÅô•Õ°•πùIïù•Ω∏°πΩëîËÅ9ΩëîÕ§ËÅ•Õ°•πùIïù•Ω∏ÅÏ4(ÄÄÄÅçΩπÕ–ÅÕ¡Ω–ÄÙÅô•Õ°•πùM¡Ω—	Â%ê°πΩëîπô•Õ°•πùM¡Ω—%ê§Ï4(ÄÄÄÅ•òÄ°Õ¡Ω–§Å…ï—’…∏ÅÕ¡Ω–π…ïù•Ω∏Ï4(ÄÄÄÅçΩπÕ–Å∞ÄÙÅπΩëîπ±Öâï∞Ï4(ÄÄÄÅ•òÄ°∞π•πç±’ëïÃ†âM—•±±Õïîà§§Å…ï—’…∏ÄâÕïîàÏ4(ÄÄÄÅ•òÄ°∞π•πç±’ëïÃ†âM•±âï…ô±’ÕÃà§§Å…ï—’…∏Äâô±’ÕÃàÏ4(ÄÄÄÅ•òÄ°∞π•πç±’ëïÃ†â-Ö§à§§Å…ï—’…∏Äâ°Öôï∏àÏ4(ÄÄÄÅ•òÄ°∞π•πç±’ëïÃ†â5ΩΩ»à§§Å…ï—’…∏ÄâµΩΩ»àÏ4(ÄÄÄÅ•òÄ°∞π•πç±’ëïÃ†â=ÖÕîà§§Å…ï—’…∏ÄâΩÖÕîàÏ4(ÄÄÄÅ…ï—’…∏Äâµïï»àÏ4(ÄÅÙ4(4(ÄÄº®®Å]’…ôÈ•ï∞Å•¥Åïç°—ï∏Å]ÖÕÕï»ÅπÖ°îÅëï¥Åπùï±¡±Ö—ËÉäLÅÕΩπÕ–Åπ’±∞∏Ä®º4(ÄÅ¡…•ŸÖ—îÅô•Õ°•πùÖÕ—QÖ…ùï–°πΩëîËÅ9ΩëîÕ§ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÅÏ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅ±ï–ÅâïÕ–ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÅ±ï–ÅâïÕ—MçΩ…îÄÙÅ%πô•π•—‰Ï4(ÄÄÄÅôΩ»Ä°±ï–Å»ÄÙÄ¿ÏÅ»ÄÙÄÿÏÅ»Ä¨ÙÄƒ∏‘§ÅÏ4(ÄÄÄÄÄÅôΩ»Ä°±ï–ÅÑÄÙÄ¿ÏÅÑÄÅ5Ö—†πA$Ä®Ä»ÏÅÑÄ¨ÙÅ5Ö—†πA$ÄºÄ‡§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å‡ÄÙÅπΩëîπ¡ΩÃπ‡Ä¨Å5Ö—†πÕ•∏°Ñ§Ä®Å»Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅËÄÙÅπΩëîπ¡ΩÃπËÄ¨Å5Ö—†πçΩÃ°Ñ§Ä®Å»Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ—°•Ãπ›Ö—ï…1ïŸï±–°‡∞ÅË§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°±Ÿ∞ÄÙÙÙÅπ’±∞§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—ï……Ö•π!ï•ù°–°‡∞ÅË§Ä¯Å±Ÿ∞Ä¨Ä¿∏¿‘§ÅçΩπ—•π’îÏÄººÅ≠ï•∏Å]ÖÕÕï»ÉÒâï»Å1Öπê4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ—A±ÖÂï»ÄÙÅ5Ö—†π°Â¡Ω–°‡Ä¥Å¿π‡∞ÅËÄ¥Å¿πË§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•Õ—A±ÖÂï»ÄÄ»∏»ÅÒÅë•Õ—A±ÖÂï»Ä¯Äƒƒ§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕçΩ…îÄÙÅ»Ä¨Å5Ö—†πÖâÃ°ë•Õ—A±ÖÂï»Ä¥Ä‘∏‘§Ä®Ä¿∏–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ÕçΩ…îÄÅâïÕ—MçΩ…î§ÅÏÅâïÕ—MçΩ…îÄÙÅÕçΩ…îÏÅâïÕ–ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°‡∞Å±Ÿ∞∞ÅË§ÏÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ…ï—’…∏ÅâïÕ–Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÕ—Ö…—•Õ°•πú°πΩëîËÅ9ΩëîÕ§ÅÏ4(ÄÄÄÄººÅM—’ôîÄƒÿËÅπùï±Õ—ï±±ï∏Åµ•–Å1ïŸï∞µπôΩ…ëï…’πúÉäLÅùïÕ¡ï……—îÅM—ï±±ï∏4(ÄÄÄÄººÅï…≠≥ë…ï∏∞Å›ï±ç°ïÃÅπùï∞µ1ïŸï∞Åôï°±–Å’πêÅ›ºÅµÖ∏ÅïÃÅï……ï•ç°–∏4(ÄÄÄÅçΩπÕ–ÅÕ¡Ω–ÄÙÅô•Õ°•πùM¡Ω—	Â%ê°πΩëîπô•Õ°•πùM¡Ω—%ê§Ï4(ÄÄÄÅçΩπÕ–ÅµÂ1Ÿ∞ÄÙÅô•Õ°•πù1ïŸï±…Ωµa¿°—°•ÃπÕ—Ö—îπô•Õ°•πùa¿§π±ïŸï∞Ï4(ÄÄÄÅ•òÄ°Õ¡Ω–ÄòòÅµÂ1Ÿ∞ÄÅÕ¡Ω–π…ï≈1ïŸï∞§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åπï·–ÄÙÅ%M!%9}MA=QLπô•±—ï»†°Õ¿§ÄÙ¯ÅÕ¿π…ï≈1ïŸï∞ÄÙÅµÂ1Ÿ∞§4(ÄÄÄÄÄÄÄÄπÕΩ…–†°Ñ∞Åà§ÄÙ¯Åàπ—•ï»Ä¥ÅÑπ—•ï»ÅÒÅàπ…ï≈1ïŸï∞Ä¥ÅÑπ…ï≈1ïŸï∞•l¡tÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÄÄÅÉ¬~RHÄëÌÕ¡Ω–ππÖµïÙÅ•Õ–ÅπΩç†ÅÈ‘ÅÕç°›ï»ËÅπùï∞µ1ïŸï∞ÄëÌÕ¡Ω–π…ï≈1ïŸï±ÙÅªŸ—•ú∞Åë‘Å°ÖÕ–ÄëÌµÂ1Ÿ±Ù∏ÅÄÄ¨4(ÄÄÄÄÄÄÄÅÅ!•ï»Åâïß}ï∏ËÄëÌÕ¡Ω–π±ΩΩ—ÙπÄÄ¨4(ÄÄÄÄÄÄÄÄ°πï·–Ä¸ÅÄÅQ…Ö•π•ï…îÅÖ∏Åëï•πï»ÅâïÕ—ï∏ÅΩôôïπï∏ÅM—ï±±îËÄëÌπï·–ππÖµïÙÄ°1ÿ∏ÄëÌπï·–π…ï≈1ïŸï±Ù§πÄÄËÄàà§∞4(ÄÄÄÄÄÄÄÄàçôôçå‡¿à∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†ââ±Ωç¨à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~>(Åi’¥Åπùï±∏ÅÖπÃÅUôï»ÅΩëï»ÅÖ’òÅëï∏ÅM—ïúÑà∞ÄàçÑ·îŸôòà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅçÖÕ—AΩÃÄÙÅ—°•Ãπô•Õ°•πùÖÕ—QÖ…ùï–°πΩëî§Ï4(ÄÄÄÅ•òÄ†ÖçÖÕ—AΩÃ§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~:åÅ‘Åµ’ÕÕ–ÅÖ¥Å]ÖÕÕï»ÅÕ—ï°ï∏ÉäLÅ›•…òÅë•îÅπùï∞Å•∏ÅMïî∞Å±’ÕÃÅΩëï»Å5ïï»ÅÖ’ÃÑà∞Äàçôôçå‡¿à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπô•Õ°•πùÖÕ—AΩÃÄÙÅçÖÕ—AΩÃÏ4(ÄÄÄÅçΩπÕ–Å—ΩΩ∞ÄÙÅ—°•ÃπÕ—Ö—îπ—ΩΩ±ÃπÖπùï±∏Ä¸¸Ä¿Ï4(ÄÄÄÅçΩπÕ–ÅâÖ•–ÄÙÅ—°•ÃπÕ—Ö—îπô•Õ°•πù	Ö•–Ï4(ÄÄÄÅçΩπÕ–ÅâÖ•—M¡ïïêÄÙÅâÖ•–ÄÙÙÙÄâ≠Ωïëï…}›’…¥àÄ¸Ä¿∏‘‘ÄËÅâÖ•–ÄÙÙÙÄâ≠ï•πï»àÄ¸ÄƒÄËÄ¿∏‡Ï4(ÄÄÄÅ•òÄ°âÖ•–ÄÑÙÙÄâ≠ï•πï»à§ÅÏ4(ÄÄÄÄÄÅ•òÄ†°—°•ÃπÕ—Ö—îπ•πŸïπ—Ω…ÂmâÖ•—tÄ¸¸Ä¿§Ä¯Ä¿§Å—°•ÃπÕ—Ö—îπ•πŸïπ—Ω…ÂmâÖ•—tÑ¥¥Ï4(ÄÄÄÄÄÅï±ÕîÅÏÅ—°•ÃπÕ—Ö—îπô•Õ°•πù	Ö•–ÄÙÄâ≠ï•πï»àÏÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â/Ÿëï»Å±ïï»ÉäLÅΩ°πîÅ/Ÿëï»Åùï°–ÅïÃÅ›ï•—ï»∏Å9Öç°≠Ö’ôï∏Å•¥Åπùï∞µïπÕ—ï»Ä°d§∏à∞Äàçôôçå‡¿à§ÏÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å›ïÖ—°ï…	•—îÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÄ¸Ä¿∏ÿ‡4(ÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ9ïâï∞àÄ¸Ä¿∏‡»4(ÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÄ¸Äƒ∏–‘4(ÄÄÄÄÄÄËÄƒÏ4(ÄÄÄÅ—°•Ãπô•Õ°•πúÄÙÅÏ4(ÄÄÄÄÄÅπΩëî∞Å…ïù•Ω∏ËÅ—°•Ãπô•Õ°•πùIïù•Ω∏°πΩëî§∞4(ÄÄÄÄÄÅâ•—ï–ËÅ—°•ÃππΩ‹Ä¨Ä†Ã∏»Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Å5Ö—†πµÖ‡†ƒ∏‡∞Ä‘∏»Ä¥Å—ΩΩ∞Ä®Ä¿∏–‘§§Ä®ÅâÖ•—M¡ïïêÄ®Å›ïÖ—°ï…	•—î∞4(ÄÄÄÄÄÅ¡°ÖÕîËÄâ›Ö•–à∞ÅçÖÕ—AΩ›ï»ËÄ¿∏‹‹∞Å…ïï±Uπ—•∞ËÄ¿∞Å°ΩΩ≠ïë–ËÄ¿∞4(ÄÄÄÄÄÅ—ïÖÕï–ËÅ—°•ÃππΩ‹Ä¨Äƒ∏ƒÄ¨Å5Ö—†π…ÖπëΩ¥†§Ä®Äƒ∏»∞4(ÄÄÄÄÄÅ—ïÖÕïÕ1ïô–ËÄ»Ä¨Å5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÄÃ§∞Å±ÖÕ—QïÖÕï–ËÄ¥‰‰∞4(ÄÄÄÄÄÅ…ïï±A…Ωù…ïÕÃËÄ¿∞Å—ïπÕ•Ω∏ËÄ¿∞Åô•ù°—Uπ—•∞ËÄ¿∞Åπï·—•ù°—–ËÄ¿∞Å¡ï…ôïç—!ΩΩ¨ËÅôÖ±Õî∞4(ÄÄÄÅÙÏ4(ÄÄÄÅ—°•Ãπ…ïï±!ï±êÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•ÃπÕ°Ω›	Ωââï»°πΩëî§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†âùÖ—°ï»à§Ï4(ÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅô•Õ°•πù1ïŸï±…Ωµa¿°—°•ÃπÕ—Ö—îπô•Õ°•πùa¿§π±ïŸï∞Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÅÕ¡Ω–4(ÄÄÄÄÄÄÄÄ¸ÅÉ¬~:åÄëÌÕ¡Ω–ππÖµïÙÉäbëÌÕ¡Ω–π—•ï…ÙÄ°πùï∞µ1ÿ∏ÄëÌ±Ÿ±Ù§ÉäLÅ∑Ÿù±•ç°îÅëπùîËÄëÌÕ¡Ω–π±ΩΩ—Ù∏Å	ïΩâÖç°—îÅëï∏ÅMç°›•µµï»ËÅi’ç≠ï∏ÄÙÅ•Õç†Å”ë’Õç°–ÅÖ∏∞ÅYï…Õç°›•πëï∏ÄÙÅ	%ML∞ÅëÖπ∏ÅÈ•ï°ï∏ÖÄ4(ÄÄÄÄÄÄÄÄËÅÉ¬~:åÅ’Õùï›Ω…ôï∏Ä°πùï∞µ1ÿ∏ÄëÌ±Ÿ±Ù§ÉäLÅMç°›•µµï»ÅâïΩâÖç°—ï∏ËÅi’ç≠ï∏ÄÙÅÖπ”ë’Õç°ï∏∞ÅYï…Õç°›•πëï∏ÄÙÅ	%ML∞ÅëÖπ∏ÅÈ•ï°ï∏ÖÄ∞4(ÄÄÄÄÄÄàçÑ·îŸôòà∞4(ÄÄÄÄ§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏à§Å—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~2üæ‚<ÅIïùïπ›ï——ï»ÉäLÅë•îÅ•Õç°îÅâïß}ï∏Å°ï’—îÅÕç°πï±±ï»Ñà∞ÄàçÑ·å·ëêà§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅçÖπçï±•Õ°•πú°µÕú¸ËÅÕ—…•πú§ÅÏ4(ÄÄÄÅ—°•Ãπô•Õ°•πúÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπ…ïï±!ï±êÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπô•Õ°•πù!’êÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπç±ïÖ…	Ωââï»†§Ï4(ÄÄÄÅ•òÄ°µÕú§Å—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°µÕú∞ÄàçïòÂÑÂÑà§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅç±ïÖ…	Ωââï»†§ÅÏ4(ÄÄÄÅ•òÄ°—°•ÃπâΩââï»§ÅÏÅ—°•ÃπÕçïπîπ…ïµΩŸî°—°•ÃπâΩââï»§ÏÅ—°•ÃπâΩââï»ÄÙÅπ’±∞ÏÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπâΩââï…1•πî§ÅÏÅ—°•ÃπÕçïπîπ…ïµΩŸî°—°•ÃπâΩââï…1•πî§ÏÅ—°•ÃπâΩââï…1•πîÄÙÅπ’±∞ÏÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÕ°Ω›	Ωââï»°πΩëîËÅ9ΩëîÕ§ÅÏ4(ÄÄÄÅ—°•Ãπç±ïÖ…	Ωââï»†§Ï4(ÄÄÄÅçΩπÕ–ÅúÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÅçΩπÕ–Å—Ω¿ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπM¡°ï…ïïΩµï—…‰†¿∏ƒ–∞Äƒ¿∞Ä‡§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡·ê‡–Ãƒ‘∞Å…Ω’ù°πïÕÃËÄ¿∏–ÅÙ§§Ï4(ÄÄÄÅ—Ω¿π¡ΩÕ•—•Ω∏π‰ÄÙÄ¿∏ƒÏ4(ÄÄÄÅçΩπÕ–ÅâΩ——Ω¥ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπM¡°ï…ïïΩµï—…‰†¿∏ƒ»∞Äƒ¿∞Ä‡§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡·ò’ò’ò‘∞Å…Ω’ù°πïÕÃËÄ¿∏–ÅÙ§§Ï4(ÄÄÄÅâΩ——Ω¥π¡ΩÕ•—•Ω∏π‰ÄÙÄ¥¿∏¿–Ï4(ÄÄÄÅúπÖëê°—Ω¿∞ÅâΩ——Ω¥§Ï4(ÄÄÄÅçΩπÕ–Å—Ö…ùï–ÄÙÅ—°•Ãπô•Õ°•πùÖÕ—AΩÃÄ¸¸ÅπΩëîπ¡ΩÃÏ4(ÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ—°•Ãπ›Ö—ï…1ïŸï±–°—Ö…ùï–π‡∞Å—Ö…ùï–πË§Ï4(ÄÄÄÅúπ¡ΩÕ•—•Ω∏πÕï–°—Ö…ùï–π‡∞Ä°±Ÿ∞Ä¸¸Å—Ö…ùï–π‰§Ä¨Ä¿∏¿‘∞Å—Ö…ùï–πË§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°ú§Ï4(ÄÄÄÅ—°•ÃπâΩââï»ÄÙÅúÏ4(ÄÄÄÅçΩπÕ–Å±•πïïºÄÙÅπï‹ÅQ!Iπ	’ôôï…ïΩµï—…‰†§πÕï—…ΩµAΩ•π—Ã°l4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏‹∞Ä¿§§∞Åúπ¡ΩÕ•—•Ω∏πç±Ωπî†§∞4(ÄÄÄÅt§Ï4(ÄÄÄÅ—°•ÃπâΩââï…1•πîÄÙÅπï‹ÅQ!Iπ1•πî°±•πïïº∞Åπï‹ÅQ!Iπ1•πï	ÖÕ•ç5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡·î·ò—ò‡∞Å—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏‹‘ÅÙ§§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°—°•ÃπâΩââï…1•πî§Ï4(ÄÄÄÅ—°•Ãπ…•πú°úπ¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¥¿∏ƒ‘∞Ä¿§§∞Äàçëôò—ôÑà∞Äƒ∏ƒ§Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°úπ¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¿∏»∞Ä¿§§∞Äàå‡≈ê—ôÑà∞Äƒ¿∞Äƒ∏‡§Ï4(ÄÅÙ4(4(ÄÄº®®Åi•ï°ï∏ËÅπ’»Åâï•¥Å	•ÕÃÄ°Mç°›•µµï»Å›ïú§Å°Ö≠–Åëï»Å•Õç†∏Ä®º4(ÄÅ¡…•ŸÖ—îÅô•Õ°•πùM—…•≠î†§ÅÏ4(ÄÄÄÅçΩπÕ–ÅòÄÙÅ—°•Ãπô•Õ°•πúÏ4(ÄÄÄÅ•òÄ†Öò§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄâ›Ö•–à§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπçÖπçï±•Õ°•πú†âi‘ÅôÀÒ†ÅùïÈΩùï∏ÉäLÅëï»ÅMç°›•µµï»Å›Ö»Åπ’»ÅÖπùï”ë’Õç°–∞Åëï»Å•Õç†ÅπΩç†Åπ•ç°–Åë…Ö∏∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄââ•—îà§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ïÖç—•Ω∏ÄÙÅ—°•ÃππΩ‹Ä¥Åòπâ•—ï–Ï4(ÄÄÄÄÄÅòπ¡°ÖÕîÄÙÄâ…ïï∞àÏ4(ÄÄÄÄÄÅòπ°ΩΩ≠ïë–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÅòπ¡ï…ôïç—!ΩΩ¨ÄÙÅ…ïÖç—•Ω∏ÄÄ¿∏‹Ï4(ÄÄÄÄÄÅòπ…ïï±A…Ωù…ïÕÃÄÙÄ¿∏¿‡Ï4(ÄÄÄÄÄÅòπ—ïπÕ•Ω∏ÄÙÄ¿∏Ã‘Ï4(ÄÄÄÄÄÅòπô•ù°—Uπ—•∞ÄÙÄ¿Ï4(ÄÄÄÄÄÅòππï·—•ù°—–ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ∏ÿÄ¨Å5Ö—†π…ÖπëΩ¥†§Ä®Äƒ∏–Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπâΩââï»§Å—°•ÃπâΩââï»πŸ•Õ•â±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°òπ¡ï…ôïç—!ΩΩ¨4(ÄÄÄÄÄÄÄÄ¸ÄãäjÑÅAï…ôï≠–ÅùïÈΩùï∏ÑÅ)ï—È–Å1•π≠Õ≠±•ç¨Å!1Q8Å’πêÅï•π°Ω±ï∏ÉäLÅØëµ¡ô–Åëï»Å•Õç†∞Å≠’…ËÅ±ΩÕ±ÖÕÕï∏Ñà4(ÄÄÄÄÄÄÄÄËÄã¬~:åÅ•Õç†Åë…Ö∏ÑÅ1•π≠Õ≠±•ç¨Å!1Q8Å’πêÅï•π°Ω±ï∏ÉäLÅØëµ¡ô–Åëï»Å•Õç†∞Å≠’…ËÅ±ΩÕ±ÖÕÕï∏Ñà∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ…ïï∞ËÅ!Ö±—ï∏ÅÕ—Ö—–ÅÀÒç≠ï∏ÉäLÅΩ1•π≠Õ≠±•ç¨Åùï°Ö±—ï∏Å°Ω±–Åï•∏∏4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ±Öπë•Õ†°òËÅ9Ωπ9’±±Öâ±îÒ—Â¡ïΩòÅ—°•Ãπô•Õ°•πú¯∞Å¡ï…ôïç–ËÅâΩΩ±ïÖ∏§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅçΩπÕ–Å—ΩΩ∞ÄÙÅÃπ—ΩΩ±ÃπÖπùï±∏Ä¸¸Ä¿Ï4(ÄÄÄÅçΩπÕ–Åô•Õ°1Ÿ∞ÄÙÅô•Õ°•πù1ïŸï±…Ωµa¿°Ãπô•Õ°•πùa¿§π±ïŸï∞Ï4(ÄÄÄÅçΩπÕ–Å°Ω’»ÄÙÅ—°•Ãπç±Ωç¨Ï4(ÄÄÄÅçΩπÕ–Å•Õ9•ù°–ÄÙÅ°Ω’»ÄÄ‘∏‘ÅÒÅ°Ω’»Ä¯Ä»¿∏‘Ï4(ÄÄÄÅçΩπÕ–Å•Õ’Õ¨ÄÙÄ°°Ω’»Ä¯ÙÄ‘∏‘ÄòòÅ°Ω’»ÄÄ‡§ÅÒÄ°°Ω’»Ä¯ÙÄƒ‡ÄòòÅ°Ω’»ÄÙÄ»¿∏‘§Ï4(ÄÄÄÅçΩπÕ–ÅâÖ•–ÄÙÅÃπô•Õ°•πù	Ö•–Ï4(ÄÄÄÄººÅM—’ôîÄƒÿËÅÒ—îÅëï»Åπùï±Õ—ï±±îÄ†«äL‘§ÉäLÅâïÕÕï…îÅM—ï±±îÄÙÅÕï±—ïπï…î4(ÄÄÄÄººÅ•Õç°î∞ÅÕç°›ï…ï…îÅëπùî∞Åµï°»Åπùï∞µa@Å’πêÅMç°Ö—Ëµ°Öπçï∏∏4(ÄÄÄÅçΩπÕ–ÅÕ¡Ω–ÄÙÅô•Õ°•πùM¡Ω—	Â%ê°òππΩëîπô•Õ°•πùM¡Ω—%ê§Ï4(ÄÄÄÅçΩπÕ–Å—•ï»ÄÙÅÕ¡Ω–¸π—•ï»Ä¸¸ÄƒÏ4(ÄÄÄÅçΩπÕ–Å¡ΩΩ∞ÄÙÅ%M!}MA%Lπô•±—ï»†°Õ¿§ÄÙ¯4(ÄÄÄÄÄÅÕ¿π…ïù•ΩπÃπ•πç±’ëïÃ°òπ…ïù•Ω∏§Äòò4(ÄÄÄÄÄÄººÅ1ïùïπìë…îÅ•Õç°îÄ°µ•π1ïŸï∞Ä»¿¿§Åπ’»Åâï§ÅµÖ·•µÖ±ï¥Åπùï∞µ1ïŸï∞4(ÄÄÄÄÄÄººÅ’πêÅπ’»ÅÖ∏Å5ï•Õ—ï…Õ—ï±±ï∏Ä°M—’ôîÄ”äL‘§∏4(ÄÄÄÄÄÄ°Õ¿πµ•π1ïŸï∞Ä¯ÙÅ%M!%9}5a}1Y04(ÄÄÄÄÄÄÄÄ¸Åô•Õ°1Ÿ∞Ä¯ÙÅ%M!%9}5a}1Y0ÄòòÅ—•ï»Ä¯ÙÄ–4(ÄÄÄÄÄÄÄÄËÅô•Õ°1Ÿ∞Ä¨Å—ΩΩ∞Ä®ÄÿÄ¨Å—•ï»Ä®Ä–Ä¯ÙÅÕ¿πµ•π1ïŸï∞Ä¥Äÿ§§Ï4(ÄÄÄÅçΩπÕ–Å›ï•ù°—ïêÄÙÅ¡ΩΩ∞πµÖ¿†°Õ¿§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ±ï–Å‹ÄÙÅÕ¿π›ï•ù°–Ï4(ÄÄÄÄÄÅ•òÄ°Õ¿πµ•π1ïŸï∞Ä¯ÙÅ%M!%9}5a}1Y0§Å‹Ä®ÙÅ—•ï»Ä¯ÙÄ‘Ä¸Ä»∏»ÄËÄƒ∏ƒÏ4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°Õ¿π…Ö…î§Å‹Ä®ÙÄ¿∏–‘Ä¨Å—•ï»Ä®Ä¿∏–»Ï4(ÄÄÄÄÄÅ•òÄ°ô•Õ°1Ÿ∞ÄÅÕ¿πµ•π1ïŸï∞ÄòòÅÕ¿πµ•π1ïŸï∞ÄÅ%M!%9}5a}1Y0§Å‹Ä®ÙÄ¿∏ƒ»Ï4(ÄÄÄÄÄÅ•òÄ°Õ¿π—•µîÄÙÙÙÄâπÖç°–à§Å‹Ä®ÙÅ•Õ9•ù°–Ä¸Ä»∏–ÄËÄ¿∏ƒ»Ï4(ÄÄÄÄÄÅ•òÄ°Õ¿π—•µîÄÙÙÙÄâ—Öúà§Å‹Ä®ÙÄÖ•Õ9•ù°–ÄòòÄÖ•Õ’Õ¨Ä¸Äƒ∏‹ÄËÄ¿∏Ã‘Ï4(ÄÄÄÄÄÅ•òÄ°Õ¿π—•µîÄÙÙÙÄâëÖïµµï…’πúà§Å‹Ä®ÙÅ•Õ’Õ¨Ä¸Ä»∏ÿÄËÄ¿∏‹Ï4(ÄÄÄÄÄÅ•òÄ°Õ¿π…Ö…î§Å‹Ä®ÙÄ¿∏‘‘Ä¨Å—ΩΩ∞Ä®Ä¿∏»»Ä¨Ä°òπçÖÕ—AΩ›ï»Ä¯Ä¿∏ÿ»ÄòòÅòπçÖÕ—AΩ›ï»ÄÄ¿∏‰»Ä¸Ä¿∏‰ÄËÄ¿§Ä¨Ä°âÖ•–ÄÙÙÙÄâ≠Ωïëï…}ù±•—Èï»àÄ¸Äƒ∏‘ÄËÄ¿§Ä¨Ä°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ9ïâï∞àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÄ¸Ä¿∏‹ÄËÄ¿§Ï4(ÄÄÄÄÄÅ•òÄ°âÖ•–ÄÙÙÙÄâ≠Ωïëï…}â…Ω–àÄòòÄ°Õ¿π•êÄÙÙÙÄâ≠Ö…¡ôï∏àÅÒÅÕ¿π•êÄÙÙÙÄââÖ…Õç†à§§Å‹Ä®ÙÄ»∏ƒÏ4(ÄÄÄÄÄÅ•òÄ°¡ï…ôïç–ÄòòÅÕ¿π…Ö…î§Å‹Ä®ÙÄƒ∏‘Ï4(ÄÄÄÄÄÅ…ï—’…∏ÅÏÅÕ¿∞Å‹ÅÙÏ4(ÄÄÄÅÙ§Ï4(ÄÄÄÅçΩπÕ–Å—Ω—Ö∞ÄÙÅ›ï•ù°—ïêπ…ïë’çî†°Ñ∞Åà§ÄÙ¯ÅÑÄ¨Åàπ‹∞Ä¿§ÅÒÄƒÏ4(ÄÄÄÅ±ï–Å…Ω±∞ÄÙÅ5Ö—†π…ÖπëΩ¥†§Ä®Å—Ω—Ö∞Ï4(ÄÄÄÅ±ï–ÅÕ¡ïç•ïÃÄÙÅ›ï•ù°—ïël¡t¸πÕ¿Ä¸¸Å%M!}MA%Ml¡tÑÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åïπ—…‰ÅΩòÅ›ï•ù°—ïê§ÅÏ4(ÄÄÄÄÄÅ…Ω±∞Ä¥ÙÅïπ—…‰π‹Ï4(ÄÄÄÄÄÅ•òÄ°…Ω±∞ÄÙÄ¿§ÅÏÅÕ¡ïç•ïÃÄÙÅïπ—…‰πÕ¿ÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å≠úÄÙÅ5Ö—†π…Ω’πê†°Õ¡ïç•ïÃπµ•π-úÄ¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä°Õ¡ïç•ïÃπµÖ·-úÄ¥ÅÕ¡ïç•ïÃπµ•π-ú§§Ä®Ä°¡ï…ôïç–Ä¸Äƒ∏»‘ÄËÄƒ§Ä®Ä†ƒÄ¨Ä°—•ï»Ä¥Äƒ§Ä®Ä¿∏¿‰§Ä®Äƒ¿§ÄºÄƒ¿Ï4(ÄÄÄÅçΩπÕ–Å•ÕIïçΩ…êÄÙÅ≠úÄ¯Ä°Ãπô•Õ°•πùIïçΩ…ëÕmÕ¡ïç•ïÃπ•ëtÄ¸¸Ä¿§Ï4(ÄÄÄÅçΩπÕ–Åô•…Õ—Ö—ç†ÄÙÄÑ°Õ¡ïç•ïÃπ•êÅ•∏ÅÃπô•Õ°•πùM¡ïç•ïÃ§Ï4(ÄÄÄÅÃπô•Õ°•πùIïçΩ…ëÕmÕ¡ïç•ïÃπ•ëtÄÙÅ5Ö—†πµÖ‡°Ãπô•Õ°•πùIïçΩ…ëÕmÕ¡ïç•ïÃπ•ëtÄ¸¸Ä¿∞Å≠ú§Ï4(ÄÄÄÅÃπô•Õ°•πùM¡ïç•ïÕmÕ¡ïç•ïÃπ•ëtÄÙÄ°Ãπô•Õ°•πùM¡ïç•ïÕmÕ¡ïç•ïÃπ•ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÅÃπô•Õ°•πùÖ—ç°ïÃ¨¨Ï4(ÄÄÄÅçΩπÕ–Å·¡Ö•∏ÄÙÅ5Ö—†π…Ω’πê°Õ¡ïç•ïÃπ·¿Ä®Ä°¡ï…ôïç–Ä¸Äƒ∏‘ÄËÄƒ§Ä®Ä†ƒÄ¨Ä°—•ï»Ä¥Äƒ§Ä®Ä¿∏Ã‘§Ä¨Å—ΩΩ∞Ä®Ä–§Ï4(ÄÄÄÅçΩπÕ–ÅâïôΩ…ï1Ÿ∞ÄÙÅô•Õ°•πù1ïŸï±…Ωµa¿°Ãπô•Õ°•πùa¿§π±ïŸï∞Ï4(ÄÄÄÅÃπô•Õ°•πùa¿Ä¨ÙÅ·¡Ö•∏Ï4(ÄÄÄÅçΩπÕ–ÅÖô—ï…1Ÿ∞ÄÙÅô•Õ°•πù1ïŸï±…Ωµa¿°Ãπô•Õ°•πùa¿§π±ïŸï∞Ï4(ÄÄÄÅ—°•ÃπÖëë%—ï¥°Õ¡ïç•ïÃπ•ê∞Äƒ§Ï4(ÄÄÄÅÃπùÖ—°ï…ïêÄ¨ÙÄƒÏ4(ÄÄÄÅ—°•ÃπùÖ•πA…ΩôïÕÕ•Ωπa¿†âÖπùï±∏à∞Äƒ‡Ä¨Å—ΩΩ∞Ä®ÄÃ§Ï4(ÄÄÄÅ—°•ÃπùÖ•πa¿†ƒ–§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÅÄëÌÕ¡ïç•ïÃπ•çΩπÙÄëÌÕ¡ïç•ïÃππÖµïÙÅùïôÖπùï∏ÑÄëÌ≠úπ—Ω•·ïê†ƒ•ÙÅ≠úÉ
‹Ä¨ëÌ·¡Ö•πÙÅπùï∞µa@ëÌô•…Õ—Ö—ç†Ä¸ÄàÉ
‹Å9ï’îÅ…–ÑÉ¬~NXàÄËÄàâÙëÌ•ÕIïçΩ…êÄ¸ÄàÉ
‹Å9ï’ï»ÅIï≠Ω…êÑÉ¬~>àÄËÄàâÙëÌÕ¡ïç•ïÃπ…Ö…îÄ¸ÄàÉ
‹ÅMï±—ïπï»ÅÖπúÑÉär†àÄËÄàâıÄ∞4(ÄÄÄÄÄÅÕ¡ïç•ïÃπ…Ö…îÄ¸Äàçôôî¿‡»àÄËÄàçÑ’êŸÑ‹à∞4(ÄÄÄÄ§Ï4(ÄÄÄÅ•òÄ°Öô—ï…1Ÿ∞Ä¯ÅâïôΩ…ï1Ÿ∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~:åÅπùï∞µ1ïŸï∞ÄëÌÖô—ï…1Ÿ±ÙÅï……ï•ç°–ÑÄ°ŸΩ∏Ä»¿¿•Ä∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπô±ΩÖ—–°òππΩëîπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏»∞Ä¿§§∞ÅÄëÌÕ¡ïç•ïÃπ•çΩπÙÄëÌ≠úπ—Ω•·ïê†ƒ•ÙÅ≠ùÄ∞ÄàçÑ’êŸÑ‹à∞ÅÕ¡ïç•ïÃπ…Ö…î§Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°òππΩëîπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∞Ä¿§§∞Äàå‡≈ê—ôÑà∞Äƒ‡∞Ä»∏‡§Ï4(ÄÄÄÄººÅM—’ôîÄƒÿËÅMç°Ö—ËµÖπúÅÖ∏Åù’—ï∏Åπùï±Õ—ï±±ï∏∏Å1ïùïπìë…îÅ’ÕÀÒÕ—’πú4(ÄÄÄÄººÅù•â–ÅïÃÅπ’»Åµ•–ÅµÖ·•µÖ±ï¥Åπùï∞µ1ïŸï∞Ä†»¿¿§ÅÖ∏ÅM—’ôî¥–º‘µM—ï±±ï∏∏4(ÄÄÄÅçΩπÕ–Å—…ïÖÕ’…ï°ÖπçîÄÙÅ—•ï»Ä¯ÙÄ‘Ä¸Ä¿∏ƒÿÄËÅ—•ï»ÄÙÙÙÄ–Ä¸Ä¿∏ƒÄËÅ—•ï»ÄÙÙÙÄÃÄ¸Ä¿∏¿‘ÄËÅ—•ï»ÄÙÙÙÄ»Ä¸Ä¿∏¿»ÄËÄ¿Ï4(ÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÅ—…ïÖÕ’…ï°Öπçî§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å±ïùïπëÖ…‰ÄÙÅô•Õ°1Ÿ∞Ä¯ÙÅ%M!%9}5a}1Y0ÄòòÅ—•ï»Ä¯ÙÄ–ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ°—•ï»Ä¯ÙÄ‘Ä¸Ä¿∏–‘ÄËÄ¿∏»‘§Ï4(ÄÄÄÄÄÅçΩπÕ–Å≈’Ö±•—‰ÄÙÅ±ïùïπëÖ…‰Ä¸Äƒ∏ƒ‘ÄËÅ—•ï»Ä¯ÙÄ–Ä¸Ä¿∏ÿ»ÄËÅ—•ï»ÄÙÙÙÄÃÄ¸Ä¿∏–»ÄËÄ¿∏»‘Ï4(ÄÄÄÄÄÅçΩπÕ–ÅùïÖ»ÄÙÅ…Ω±±ïÖ»°5Ö—†πµÖ‡°Ãπ±ïŸï∞∞Å±ïùïπëÖ…‰Ä¸Ä‘¿ÄËÄƒ§∞Å≈’Ö±•—‰§Ï4(ÄÄÄÄÄÅ•òÄ°±ïùïπëÖ…‰§ÅÏ4(ÄÄÄÄÄÄÄÅùïÖ»π…Ö…•—‰ÄÙÄ–Ï4(ÄÄÄÄÄÄÄÅùïÖ»πÕçΩ…îÄÙÅ5Ö—†πµÖ‡°ùïÖ»πÕçΩ…î∞Äƒ¿¿Ä¨Å5Ö—†πµÖ‡°Ãπ±ïŸï∞∞Ä‘¿§Ä®Äƒ–Ä¨Ä–Ä®Ä–‘§Ï4(ÄÄÄÄÄÄÄÅùïÖ»ππÖµîÄÙÅÅπùï∞µ1ïùïπëîËÄëÌùïÖ»ππÖµïıÄÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅπΩ—ï·¡ï…—•Õî°Ã∞ÅùïÖ»§Ï4(ÄÄÄÄÄÅÃπùïÖ»π¡’Õ†°ùïÖ»§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅùΩ±ë	Ωπ’ÃÄÙÅ5Ö—†π…Ω’πê††–¿Ä¨Å—•ï»Ä®Ä–‘§Ä®Ä†¿∏‡Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä¿∏ÿ§§Ï4(ÄÄÄÄÄÅÃπùΩ±êÄ¨ÙÅùΩ±ë	Ωπ’ÃÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠ÃπΩπ1ΩΩ–¸∏°±ïùïπëÖ…‰Ä¸Äã¬~2|Å1ïùïπìë…ï»Åπùï∞µMç°Ö—ËÑàÄËÅÉ¬~:åÅπùï∞µMç°Ö—ËÄ†ëÌÕ¡Ω–¸ππÖµîÄ¸¸Äâπùï±Õ—ï±±îâÙ•Ä∞Ål4(ÄÄÄÄÄÄÄÅÏÅ•çΩ∏ËÄãäjSæ‚<à∞ÅπÖµîËÅùïÖ»ππÖµî∞Åëï—Ö•∞ËÅÅ\ÄëÌùïÖ»πÕçΩ…ïÙÉ
‹ÄëÌlâïﬂŸ°π±•ç†à∞ÄâUπùïﬂŸ°π±•ç†à∞ÄâMï±—ï∏à∞Äâ¡•Õç†à∞Äâ1ïùïπìë»âumùïÖ»π…Ö…•—ÂuıÄ∞ÅçΩ±Ω»ËÅlàçà¡âïå‘à∞Äàå‡≈å‹‡–à∞Äàåÿ—à’òÿà∞ÄàçâÑÿ·å‡à∞Äàçôôà‹—êâumùïÖ»π…Ö…•—ÂtÄ¸¸Äàçî·ëçå¿à∞ÅçΩ’π–ËÄƒÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~™dà∞ÅπÖµîËÄâΩ±êà∞Åëï—Ö•∞ËÄâÖ’ÃÅëï»ÅŸï…Õ’π≠ïπï∏ÅQ…’°îà∞ÅçΩ±Ω»ËÄàçôôê‘—òà∞ÅçΩ’π–ËÅùΩ±ë	Ωπ’ÃÅÙ∞4(ÄÄÄÄÄÅt§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÄÄÅ±ïùïπëÖ…‰4(ÄÄÄÄÄÄÄÄÄÄ¸ÅÉ¬~2|Å19IHÅ1==PÑÅ5•–Åπùï∞µ1ïŸï∞Ä»¿¿Å°ÖÕ–Åë‘ÄëÌùïÖ»ππÖµïÙÄ°\ÄëÌùïÖ»πÕçΩ…ïÙ§ÅÖ’ÃÅëï»ÅQ•ïôîÅùï°Ω±–ÖÄ4(ÄÄÄÄÄÄÄÄÄÄËÅÉ¬~:åÅMç°Ö—ËÅÖ¥Å!Ö≠ï∏ËÄëÌùïÖ»ππÖµïÙÄ°\ÄëÌùïÖ»πÕçΩ…ïÙ§Ä¨ÄëÌùΩ±ë	Ωπ’ÕÙÅΩ±êÑÅ	ïÕÕï…îÅπùï±Õ—ï±±ï∏ÄÙÅâïÕÕï…ï»Å1ΩΩ–πÄ∞4(ÄÄÄÄÄÄÄÅ±ïùïπëÖ…‰Ä¸Äàçôôê‘—òàÄËÄàçôôî¿‡»à∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°òππΩëîπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ÿ∞Ä¿§§∞Å±ïùïπëÖ…‰Ä¸Äàçôôê‘—òàÄËÄàçôôî¿‡»à∞Ä––∞Ä‘§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âùÖ—°ï»à∞ÅÕ¡ïç•ïÃπ•ê∞Äƒ§Ï4(ÄÄÄÅ—°•ÃπΩπ•Õ°Ö’ù°–°Õ¡ïç•ïÃπ•ê∞Å≠ú∞ÄÑÖÕ¡ïç•ïÃπ…Ö…î∞Å¡ï…ôïç–§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â¡•ç≠’¿à§Ï4(ÄÄÄÅ—°•ÃπçÖπçï±•Õ°•πú†§Ï4(ÄÅÙ4(4(ÄÄº®®Å%¥ÅM¡•ï∞µ1ΩΩ¿ËÅπ”ë’Õç°ï∏∞Å	•ÕÃÄ°Mç°›•µµï»Å›ïú§∞Å•π°Ω±ï∏Åµ•–ÅM¡Öππ’πú∏Ä®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï•Õ°•πú°ë–ÄÙÄ¿∏¿ƒÿ§ÅÏ4(ÄÄÄÅçΩπÕ–ÅòÄÙÅ—°•Ãπô•Õ°•πúÏ4(ÄÄÄÅ•òÄ†Öò§ÅÏÅ—°•Ãπô•Õ°•πù!’êÄÙÅπ’±∞ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅçΩπÕ–Å—ΩΩ∞ÄÙÅ—°•ÃπÕ—Ö—îπ—ΩΩ±ÃπÖπùï±∏Ä¸¸Ä¿Ï4(ÄÄÄÅçΩπÕ–ÅÕ—ï¿ÄÙÅ5Ö—†πµ•∏°ë–∞Ä¿∏¿‘§ÏÄººÅ≠ï•∏ÅALµÖâ£ëπù•ùïÃÅQ•µ•πú4(ÄÄÄÄººÅπ”ë’Õç°ï∏ËÅ•Õç†Å≠πÖââï…–∞ÅMç°›•µµï»ÅÈ’ç≠–Ä¨Å≠±ï•πîÅI•πùî∏4(ÄÄÄÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄâ›Ö•–àÄòòÅòπ—ïÖÕïÕ1ïô–Ä¯Ä¿ÄòòÅ—°•ÃππΩ‹Ä¯ÙÅòπ—ïÖÕï–ÄòòÅ—°•ÃππΩ‹ÄÅòπâ•—ï–Ä¥Ä¿∏‹§ÅÏ4(ÄÄÄÄÄÅòπ—ïÖÕïÕ1ïô–¥¥Ï4(ÄÄÄÄÄÅòπ±ÖÕ—QïÖÕï–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÅòπ—ïÖÕï–ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏‰Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Äƒ∏‘Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â—Ö±¨à§Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπâΩââï»§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°—°•ÃπâΩââï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¥¿∏ƒ‘∞Ä¿§§∞ÄàçÑ·îŸôòà∞Ä¿∏‡§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•ÃπâΩââï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¿∏‹∞Ä¿§§∞Äãäòà∞ÄàçÑ·îŸôòà∞ÅôÖ±Õî§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄâ›Ö•–àÄòòÅ—°•ÃππΩ‹Ä¯ÙÅòπâ•—ï–§ÅÏ4(ÄÄÄÄÄÅòπ¡°ÖÕîÄÙÄââ•—îàÏ4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°òππΩëîπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏–∞Ä¿§§∞Äãäv\Å	%MLÑà∞Äàçôôî¿‡»à∞Å—…’î§Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπâΩââï»§ÅÏ4(ÄÄÄÄÄÄÄÄººÅMç°›•µµï»ÅŸï…Õç°›•πëï–Å’π—ï»Å]ÖÕÕï»ÉäLÅëÖÃÅ•Õ–ÅëÖÃÅiï•ç°ï∏∏4(ÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°—°•ÃπâΩââï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¥¿∏ƒ‘∞Ä¿§§∞Äàçôôî¿‡»à∞Äƒ∏‘§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°—°•ÃπâΩââï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¿∏»‘∞Ä¿§§∞Äàå‡≈ê—ôÑà∞Äƒÿ∞Ä»∏»§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπâΩââï»πŸ•Õ•â±îÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄââ•—îàÄòòÅ—°•ÃππΩ‹Ä¯Åòπâ•—ï–Ä¨Ä»∏ÿ§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπçÖπçï±•Õ°•πú†âï»Å•Õç†Å•Õ–Åïπ—›•Õç°–ÉäòÅ›ïπ∏Åëï»ÅMç°›•µµï»ÅŸï…Õç°›•πëï–∞ÅÈ•ï°ï∏Ä°1•π≠Õ≠±•ç¨ÅΩëï»Å§Ñà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ•π°Ω±ï∏ËÅ!Ö±—ï∏ÅõÒ±±–ÅΩ…—Õç°…•—–Ä¨ÅM¡Öππ’πú∞Å1ΩÕ±ÖÕÕï∏ÅÕïπ≠–ÅÕ•î∏4(ÄÄÄÅ±ï–Åô•ù°—•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄâ…ïï∞à§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å≠àÄÙÅ—°•ÃπÕ—Ö—îπÕï——•πùÃ¸π≠ïÂâ•πëÃÄ¸¸ÅU1Q}-e	%9LÏ4(ÄÄÄÄÄÅçΩπÕ–Å°ï±êÄÙÅ—°•Ãπ…ïï±!ï±êÅÒÅ—°•Ãπ≠ïÂÃπ°ÖÃ†âîà§ÅÒÅ—°•Ãπ≠ïÂÃπ°ÖÃ°≠àπ•π—ï…Öç–§Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅòππï·—•ù°—–§ÅÏ4(ÄÄÄÄÄÄÄÅòπô•ù°—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏‰Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä¿∏‡Ï4(ÄÄÄÄÄÄÄÅòππï·—•ù°—–ÄÙÅ—°•ÃππΩ‹Ä¨Ä»∏–Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Äƒ∏‡Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°òππΩëîπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏»∞Ä¿§§∞Äã¬~JàÅ•Õç†ÅØëµ¡ô–Ñà∞Äàçôôà‹—êà∞ÅôÖ±Õî§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅô•ù°—•πúÄÙÅ—°•ÃππΩ‹ÄÅòπô•ù°—Uπ—•∞Ï4(ÄÄÄÄÄÅòπ—ïπÕ•Ω∏ÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏†ƒ∏ƒ‘∞4(ÄÄÄÄÄÄÄÅòπ—ïπÕ•Ω∏Ä¨ÅÕ—ï¿Ä®Ä°°ï±êÄ¸Ä°ô•ù°—•πúÄ¸Ä¿∏‘ÄËÄ¿∏»ÿ§ÄËÄ¥¿∏‘§§§Ï4(ÄÄÄÄÄÅòπ…ïï±A…Ωù…ïÕÃÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏†ƒ∞4(ÄÄÄÄÄÄÄÅòπ…ïï±A…Ωù…ïÕÃÄ¨ÅÕ—ï¿Ä®Ä°°ï±êÄ¸Ä°ô•ù°—•πúÄ¸Ä¿∏¿–ÄËÄ¿∏ƒÃ‘§Ä®Ä†ƒÄ¨Å—ΩΩ∞Ä®Ä¿∏¿‰§ÄËÄ¥¿∏¿ƒ»§§§Ï4(ÄÄÄÄÄÅ•òÄ°òπ—ïπÕ•Ω∏Ä¯ÙÄƒ∏¿‘§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âëïÖ—†à§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπçÖπçï±•Õ°•πú†ã¬~JîÅ•îÅMç°π’»Å•Õ–Åùï…•ÕÕï∏ÑÅM¡Öππ’πúÅÈ‘Å°Ωç†ÉäLÅâï•¥Å-Öµ¡òÅëïÃÅ•Õç°ÃÅ≠’…ËÅ±ΩÕ±ÖÕÕï∏∏à§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°òπ…ïï±A…Ωù…ïÕÃÄ¯ÙÄƒ§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ±Öπë•Õ†°ò∞Åòπ¡ï…ôïç—!ΩΩ¨§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅMç°›•µµï»µπ•µÖ—•Ω∏Ä¨ÅMç°π’»4(ÄÄÄÅ•òÄ°—°•ÃπâΩââï»§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å—ïÖÕ•πúÄÙÅ—°•ÃππΩ‹Ä¥Åòπ±ÖÕ—QïÖÕï–ÄÄ¿∏Ã‡Ï4(ÄÄÄÄÄÅçΩπÕ–Åë•¿ÄÙÅòπ¡°ÖÕîÄÙÙÙÄââ•—îàÄ¸Ä¥¿∏‘‘4(ÄÄÄÄÄÄÄÄËÅòπ¡°ÖÕîÄÙÙÙÄâ…ïï∞àÄ¸Ä¥¿∏¿‡Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒƒ§Ä®Ä¿∏¿ÿ4(ÄÄÄÄÄÄÄÄËÅ—ïÖÕ•πúÄ¸Ä¥¿∏ƒ‹Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»ÿ§Ä®Ä¿∏¿–4(ÄÄÄÄÄÄÄÄËÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»∏»§Ä®Ä¿∏¿–Ï4(ÄÄÄÄÄÅçΩπÕ–ÅçÖÕ–ÄÙÅ—°•Ãπô•Õ°•πùÖÕ—AΩÃÄ¸¸ÅòππΩëîπ¡ΩÃÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡’±∞ÄÙÅòπ¡°ÖÕîÄÙÙÙÄâ…ïï∞àÄ¸Åòπ…ïï±A…Ωù…ïÕÃÄ®Ä¿∏‡‘ÄËÄ¿Ï4(ÄÄÄÄÄÅçΩπÕ–Åâ‡ÄÙÅçÖÕ–π‡Ä¨Ä°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥ÅçÖÕ–π‡§Ä®Å¡’±∞Ï4(ÄÄÄÄÄÅçΩπÕ–ÅâËÄÙÅçÖÕ–πËÄ¨Ä°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥ÅçÖÕ–πË§Ä®Å¡’±∞Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ—°•Ãπ›Ö—ï…1ïŸï±–°â‡∞ÅâË§Ä¸¸ÅçÖÕ–π‰Ï4(ÄÄÄÄÄÅ—°•ÃπâΩââï»π¡ΩÕ•—•Ω∏πÕï–°â‡∞Å±Ÿ∞Ä¨Ä¿∏¿‘Ä¨Åë•¿∞ÅâË§Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπâΩââï…1•πî§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅ—°•ÃπâΩââï…1•πîπùïΩµï—…‰πÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÏ4(ÄÄÄÄÄÄÄÅ¡ΩÃπÕï—aeh†¿∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¨Äƒ∏‹∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§Ï4(ÄÄÄÄÄÄÄÅ¡ΩÃπÕï—aeh†ƒ∞Åâ‡∞Å±Ÿ∞Ä¨Ä¿∏ƒ»Ä¨Å5Ö—†πµÖ‡°ë•¿∞Ä¥¿∏ƒ§∞ÅâË§Ï4(ÄÄÄÄÄÄÄÅ¡ΩÃππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄâ›Ö•–à§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å—ïÖÕ•πúÄÙÅ—°•ÃππΩ‹Ä¥Åòπ±ÖÕ—QïÖÕï–ÄÄ¿∏‰Ï4(ÄÄÄÄÄÅ—°•Ãπô•Õ°•πù!’êÄÙÅÏ4(ÄÄÄÄÄÄÄÅ¡°ÖÕîËÄâ›Ö•–à∞4(ÄÄÄÄÄÄÄÅ±Öâï∞ËÅ—ïÖÕ•πú4(ÄÄÄÄÄÄÄÄÄÄ¸Äã¬~:åÅï»ÅMç°›•µµï»ÅÈ’ç≠–ÉäLÅ•Õç†Å”ë’Õç°–ÅÖ∏ÉäòÅπΩç†Åπ•ç°–ÅÈ•ï°ï∏Ñà4(ÄÄÄÄÄÄÄÄÄÄËÄã¬~:åÅMç°›•µµï»ÅâïΩâÖç°—ï∏ÉäòÅŸï…Õç°›•πëï–Åï»∞ÅÕΩôΩ…–ÅÈ•ï°ï∏Ñà∞4(ÄÄÄÄÄÄÄÅµï—ï»ËÄ¿∞ÅÈΩπï1ºËÄ¿∞ÅÈΩπï!§ËÄ¿∞4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°òπ¡°ÖÕîÄÙÙÙÄââ•—îà§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπô•Õ°•πù!’êÄÙÅÏ4(ÄÄÄÄÄÄÄÅ¡°ÖÕîËÄââ•—îà∞Å±Öâï∞ËÄãäv\ÅMç°›•µµï»Å›ïúÉäLÅ	%MLÑÅ)ï—È–ÅÈ•ï°ï∏Ä°1•π≠Õ≠±•ç¨ÄºÅ§Ñà∞4(ÄÄÄÄÄÄÄÅµï—ï»ËÅ5Ö—†πµÖ‡†¿∞ÄƒÄ¥Ä°—°•ÃππΩ‹Ä¥Åòπâ•—ï–§ÄºÄ»∏ÿ§∞ÅÈΩπï1ºËÄ¿∞ÅÈΩπï!§ËÄƒ∞4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•Ãπô•Õ°•πù!’êÄÙÅÏ4(ÄÄÄÄÄÄÄÅ¡°ÖÕîËÄâ…ïï∞à∞4(ÄÄÄÄÄÄÄÅ±Öâï∞ËÅô•ù°—•πú4(ÄÄÄÄÄÄÄÄÄÄ¸Äã¬~JàÅ•Õç†ÅØëµ¡ô–ÉäLÅ≠’…ËÅ1=M1MM8∞ÅÕΩπÕ–Å…ïß}–Åë•îÅMç°π’»Ñà4(ÄÄÄÄÄÄÄÄÄÄËÄã¬~:åÅ1•π≠Õ≠±•ç¨Å!1Q8Å’πêÅï•π°Ω±ï∏Éäòà∞4(ÄÄÄÄÄÄÄÅµï—ï»ËÅòπ…ïï±A…Ωù…ïÕÃ∞ÅÈΩπï1ºËÄ¿∞ÅÈΩπï!§ËÄƒ∞4(ÄÄÄÄÄÄÄÅ—ïπÕ•Ω∏ËÅòπ—ïπÕ•Ω∏∞Å¡…Ωù…ïÕÃËÅòπ…ïï±A…Ωù…ïÕÃ∞Åô•ù°—•πú∞4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπô•Õ°•πúÄòòÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°òππΩëîπ¡ΩÃ§Ä¯Äƒ–§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπçÖπçï±•Õ°•πú†âi‘Å›ï•–ÅŸΩ¥Åπùï±¡±Ö—ËÅïπ—ôï…π–ÉäLÅπùï±∏ÅÖâùïâ…Ωç°ï∏∏à§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÕ—Ö…—°Öππï∞°ÕïçΩπëÃËÅπ’µâï»∞ÅëΩπîËÄ†§ÄÙ¯ÅŸΩ•ê∞Å—Ö…ùï–¸ËÅÏÅù…Ω’¿ËÅQ!Iπ…Ω’¿ÏÅ≠•πêËÅÕ—…•πúÅÙ§ÅÏ4(ÄÄÄÅ—°•Ãπç°Öππï±Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨ÅÕïçΩπëÃÏ4(ÄÄÄÅ—°•Ãπç°Öππï±QΩ—Ö∞ÄÙÅ5Ö—†πµÖ‡†¿∏ƒ∞ÅÕïçΩπëÃ§Ï4(ÄÄÄÅ—°•Ãπç°Öππï±ç—•Ω∏ÄÙÅëΩπîÏ4(ÄÄÄÅ—°•Ãπç°Öππï±QÖ…ùï–ÄÙÅ—Ö…ùï–Ä¸ÅÏÄ∏∏π—Ö…ùï–∞ÅâÖÕïdËÅ—Ö…ùï–πù…Ω’¿π¡ΩÕ•—•Ω∏π‰ÅÙÄËÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπç°Öππï±·–ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏ÃÏ4(ÄÄÄÅ—°•ÃπÕΩ’πê†âùÖ—°ï»à§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅùÖ—°ï»°πΩëîËÅ9ΩëîÕ§ÅÏ4(ÄÄÄÅ•òÄ†ÖπΩëîπÖŸÖ•±Öâ±î§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°πΩëîπ≠•πêÄÙÙÙÄâô•Õç†à§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ—Ö…—•Õ°•πú°πΩëî§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å±Öâï±ÃËÅIïçΩ…êÒ·ç±’ëîÒ9ΩëîÕlâ≠•πêât∞Äâô•Õç†à¯∞ÅmÕ—…•πú∞ÅÕ—…•πú∞Åπ’µâï…t¯ÄÙÅÏ4(ÄÄÄÄÄÅ°Ω±ËËÅlâ°Ω±Ëà∞Äâ°Ω±ÈôÖï±±ï∏à∞ÄƒŸt∞4(ÄÄÄÄÄÅï…ËËÅlâï…Ëà∞Äââï…ùâÖ‘à∞Ä»¡t∞4(ÄÄÄÄÄÅ≠…Ö’–ËÅlâ≠…Ö’–à∞Äâï…π—ï∏à∞ÄƒŸt∞4(ÄÄÄÄÄÅï•ÃËÅlâô…ΩÕ—≠…•Õ—Ö±∞à∞Äââï…ùâÖ‘à∞ÄÃ¡t∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–ÅmâÖÕï%—ï¥∞Å¡…ΩôïÕÕ•Ω∏∞Å·¡tÄÙÅ±Öâï±ÕmπΩëîπ≠•πëtÏ4(ÄÄÄÅçΩπÕ–Å•—ï¥ÄÙÅπΩëîπ•—ï¥Ä¸¸ÅâÖÕï%—ï¥Ï4(ÄÄÄÅçΩπÕ–Å—ΩΩ∞ÄÙÅ—°•ÃπÕ—Ö—îπ—ΩΩ±Õm¡…ΩôïÕÕ•ΩπtÄ¸¸Ä¿Ï4(ÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ—°•ÃπÕ—Ö—îπ¡…ΩôïÕÕ•ΩπÕm¡…ΩôïÕÕ•Ωπt¸π±ïŸï∞Ä¸¸ÄƒÏ4(ÄÄÄÅçΩπÕ–Åç°Öππï±Q•µîÄÙÅ5Ö—†πµÖ‡†¿∏‘∞Ä°πΩëîπ—•ï»ÄÙÙÙÄ»Ä¸Äƒ∏‹ÄËÄƒ∏»‘§Ä¥Å—ΩΩ∞Ä®Ä¿∏ƒ‡Ä¥Å5Ö—†πµ•∏†¿∏Ã∞Å±Ÿ∞Ä®Ä¿∏¿ƒ§§Ï4(ÄÄÄÅ—°•ÃπÕ—Ö…—°Öππï∞°ç°Öππï±Q•µî∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄººÅ…—…ÖúÅÕ—ï•ù–Åµ•–Å	ï…’ôÕ±ïŸï∞Å’πêÅ]ï…≠Èï’ùÕ—’ôî∏4(ÄÄÄÄÄÅ±ï–ÅÖµΩ’π–ÄÙÄ»Ä¨Å5Ö—†πô±ΩΩ»°±Ÿ∞ÄºÄ‘§Ä¨Å—ΩΩ∞Ä¨Ä°5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏Ã‘Ä¸ÄƒÄËÄ¿§Ï4(ÄÄÄÄÄÅ•òÄ°πΩëîπ—•ï»ÄÙÙÙÄ»§ÅÖµΩ’π–ÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê°ÖµΩ’π–Ä®Ä¿∏‹§§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ‡ËÅ]ï——ï»ÄòÅ)Ö°…ïÕÈï•–Åâïï•πô±’ÕÕï∏Åë•îÅ…π—î∏4(ÄÄÄÄÄÅçΩπÕ–ÅÕïÖÕΩπ9Ω‹ÄÙÅ—°•ÃπÖëµ•πMïÖÕΩ∏Ä¸¸Å—°•ÃπÕïÖÕΩ∏Ï4(ÄÄÄÄÄÅ±ï–Å›ïÖ—°ï…9Ω—îÄÙÄààÏ4(ÄÄÄÄÄÅ•òÄ°πΩëîπ≠•πêÄÙÙÙÄâ≠…Ö’–àÄòòÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»à§ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏ÿ§ÅÏ4(ÄÄÄÄÄÄÄÅÖµΩ’π–Ä¨ÙÄƒÏ4(ÄÄÄÄÄÄÄÅ›ïÖ—°ï…9Ω—îÄÙÄàÄ°Iïùï∏µ…π—îÄ¨ƒ§àÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°πΩëîπ≠•πêÄÙÙÙÄâ≠…Ö’–àÄòòÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâ°ï…âÕ–àÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏‘§ÅÏ4(ÄÄÄÄÄÄÄÅÖµΩ’π–Ä¨ÙÄƒÏ4(ÄÄÄÄÄÄÄÅ›ïÖ—°ï…9Ω—îÄÙÄàÄ°!ï…âÕ–µ…π—îÄ¨ƒ§àÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°πΩëîπ≠•πêÄÙÙÙÄâ≠…Ö’–àÄòòÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâ›•π—ï»àÄòòÅÖµΩ’π–Ä¯ÄƒÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏‘§ÅÏ4(ÄÄÄÄÄÄÄÅÖµΩ’π–Ä¥ÙÄƒÏ4(ÄÄÄÄÄÄÄÅ›ïÖ—°ï…9Ω—îÄÙÄàÄ°]•π—ï»ËÅ›ïπ•ùï»Å…—…Öú§àÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°πΩëîπ≠•πêÄÙÙÙÄâ≠…Ö’–àÄòòÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâô…’ï°±•πúàÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏–§ÅÏ4(ÄÄÄÄÄÄÄÅÖµΩ’π–Ä¨ÙÄƒÏ4(ÄÄÄÄÄÄÄÅ›ïÖ—°ï…9Ω—îÄÙÄàÄ°ÀÒ°±•πùÕâ≥Ò—îÄ¨ƒ§àÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπÖëë%—ï¥°•—ï¥∞ÅÖµΩ’π–§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ—Ö—îπùÖ—°ï…ïêÄ¨ÙÅÖµΩ’π–Ï4(ÄÄÄÄÄÄººÅMï±—ïπîÅi’ÕÖ—Èô’πëîÅ©îÅMÖµµï±âï…’ò∏4(ÄÄÄÄÄÅçΩπÕ–Å…Ö…ï°ÖπçîÄÙÄ¿∏¿‹Ä¨Å—ΩΩ∞Ä®Ä¿∏¿–‘Ä¨Å±Ÿ∞Ä®Ä¿∏¿¿–Ä¨Ä°πΩëîπ—•ï»ÄÙÙÙÄ»Ä¸Ä¿∏¿ÿÄËÄ¿§Ï4(ÄÄÄÄÄÅ±ï–Å…Ö…ïQï·–ÄÙÄààÏ4(ÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÅ…Ö…ï°Öπçî§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…Ö…ï	Â-•πêËÅIïçΩ…êÒÕ—…•πú∞ÅÕ—…•πú¯ÄÙÅÏ4(ÄÄÄÄÄÄÄÄÄÅ°Ω±ËËÄâ°Ö…—°Ω±Ëà∞Åï…ËËÄâïëï±Õ—ï•∏à∞Å≠…Ö’–ËÄâµΩπëâ±’µîà∞Åï•ÃËÄâô…ΩÕ—ïÕÕïπËà∞4(ÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…Ö…îÄÙÅπΩëîπ…Ö…ï%—ï¥Ä¸¸Å…Ö…ï	Â-•πëmπΩëîπ≠•πëtÄ¸¸Äâïëï±Õ—ï•∏àÏ4(ÄÄÄÄÄÄÄÅ•òÄ°…Ö…îÄÑÙÙÅ•—ï¥§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖëë%—ï¥°…Ö…î∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÅ…Ö…ïQï·–ÄÙÅÄÄ¨ƒÄëÌ%Q5Mm…Ö…ït¸ππÖµîÄ¸¸Å…Ö…ïÙÄ°Õï±—ï∏Ñ•ÄÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âùÖ—°ï»à∞Å…Ö…î∞Äƒ§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅ±Öç°ÕôÖÕï…∏ÅôÖ±±ï∏Åâï•¥Å…π—ï∏Åπïâïπâï§ÅÖ∏Ä°õÒ»Åë•îÅ]ïâï…ï§§∏4(ÄÄÄÄÄÅ•òÄ°πΩëîπ≠•πêÄÙÙÙÄâ≠…Ö’–àÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏‘‘§Å—°•ÃπÖëë%—ï¥†âôÖÕï»à∞Ä»§Ï4(ÄÄÄÄÄÅ—°•ÃπùÖ•πA…ΩôïÕÕ•Ωπa¿°¡…ΩôïÕÕ•Ω∏∞Å5Ö—†π…Ω’πê†°·¿Ä¨Å—ΩΩ∞Ä®ÄÃ§Ä®Ä°πΩëîπ—•ï»ÄÙÙÙÄ»Ä¸Äƒ∏‘ÄËÄƒ§§§Ï4(ÄÄÄÄÄÅ—°•ÃπùÖ•πa¿†ƒ–§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Ä¨ëÌÖµΩ’π—ÙÄëÌ%Q5Mm•—ïµt¸ππÖµîÄ¸¸Å•—ïµÙëÌ…Ö…ïQï·—ÙëÌ›ïÖ—°ï…9Ω—ïıÄ∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°πΩëîπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∞Ä¿§§∞ÅÄ¨ëÌÖµΩ’π—ÙÄëÌ%Q5Mm•—ïµt¸π•çΩ∏Ä¸¸ÄàâıÄ∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°πΩëîπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§∞ÄàçÑ’êŸÑ‹à∞Äƒ‡∞ÄÃ§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âùÖ—°ï»à∞Å•—ï¥∞ÅÖµΩ’π–§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â¡•ç≠’¿à§Ï4(ÄÄÄÄÄÅπΩëîπÖŸÖ•±Öâ±îÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ»‘ËÅââÖ‘µY•Õ’Ö∞ÅÕ—Ö—–ÅYï…Õç°›•πëï∏Ä°	Ö’¥Åõë±±–∞Åëï»Å±ïï»∞4(ÄÄÄÄÄÄººÅ-…Ö’–Ω•ÃÅÕç°…’µ¡ô–§ÉäLÅIïÕ¡Ö›∏ÅÕ—ï±±–ÅïÃÅ›•ïëï»Å°ï»∏4(ÄÄÄÄÄÅ•òÄ°πΩëîπ°Ö…ŸïÕ—‡§ÅπΩëîπ°Ö…ŸïÕ—‡†§Ï4(ÄÄÄÄÄÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅπΩëîπù…Ω’¿πÕçÖ±îπÕï—MçÖ±Ö»†¿∏Ã§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖπΩëîπ…ïÕ¡Ö›π‡§ÅπΩëîπ…ïÕ¡Ö›π‡ÄÙÄ†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅπΩëîπù…Ω’¿πÕçÖ±îπÕï—MçÖ±Ö»†¿∏Ã§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπù…Ω›•πù9ΩëïÃπ¡’Õ†°ÏÅù…Ω’¿ËÅπΩëîπù…Ω’¿∞Å–ËÄ¿ÅÙ§Ï4(ÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅπΩëîπ…ïÕ¡Ö›π–ÄÙÅ—°•ÃππΩ‹Ä¨Ä°πΩëîπ—•ï»ÄÙÙÙÄ»Ä¸Äƒƒ¿ÄËÄ‘‘§Ï4(ÄÄÄÅÙ∞ÅÏÅù…Ω’¿ËÅπΩëîπù…Ω’¿∞Å≠•πêËÅπΩëîπ≠•πêÅÙ§Ï4(ÄÅÙ4(4(ÄÄº®®ÅM—’ôîÄ»ƒËÅ	ïÕ•ç°—•ù’πùÃµi•ï∞Ä°5Ö≠±ï»§ÉäLÅùΩ±ëïπï»Å1•ç°—Õ—…Ö°∞∞ÅI•πú4(ÄÄÄ®ÄÅ’πêÅMç°•±êÅÖ¥Å!Ö’ÃΩ…’πëÕ”Òç¨∞Å¡±’ÃÅ5Ö…≠ï»ÅõÒ»Å5•π§¥Ω]ï±—≠Ö…—î∏Ä®º4(ÄÅŸ•ï›•πù5Ö…≠ï»ËÅÏÅ‡ËÅπ’µâï»ÏÅËËÅπ’µâï»ÏÅ±Öâï∞ËÅÕ—…•πúÅÙÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÅ¡…•ŸÖ—îÅŸ•ï›•πù5Ö…≠ï……Ω’¿ËÅQ!Iπ…Ω’¿ÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÅÕï—Y•ï›•πù5Ö…≠ï»°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»∞Å±Öâï∞ËÅÕ—…•πúÅÅπ’±∞§ÅÏ4(ÄÄÄÅ•òÄ°—°•ÃπŸ•ï›•πù5Ö…≠ï……Ω’¿§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°—°•ÃπŸ•ï›•πù5Ö…≠ï……Ω’¿§Ï4(ÄÄÄÄÄÅ—°•ÃπŸ•ï›•πù5Ö…≠ï……Ω’¿ÄÙÅπ’±∞Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö±Öâï∞§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπŸ•ï›•πù5Ö…≠ï»ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπŸ•ï›•πù5Ö…≠ï»ÄÙÅÏÅ‡∞ÅË∞Å±Öâï∞ÅÙÏ4(ÄÄÄÅçΩπÕ–Å‰ÄÙÅ—ï……Ö•π!ï•ù°–°‡∞ÅË§Ï4(ÄÄÄÅçΩπÕ–ÅúÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÅúπ¡ΩÕ•—•Ω∏πÕï–°‡∞Å‰∞ÅË§Ï4(ÄÄÄÅçΩπÕ–ÅâïÖ¥ÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÅπï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†ƒ∏ÿ∞Ä»∏–∞Ä»ÿ∞Äƒ–∞Äƒ∞Å—…’î§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅçΩ±Ω»ËÄ¡·ôôê‘—ò∞Å—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏»‡∞4(ÄÄÄÄÄÄÄÅÕ•ëîËÅQ!IπΩ’â±ïM•ëî∞Åëï¡—°]…•—îËÅôÖ±Õî∞4(ÄÄÄÄÄÅÙ§∞4(ÄÄÄÄ§Ï4(ÄÄÄÅâïÖ¥π¡ΩÕ•—•Ω∏π‰ÄÙÄƒÃÏ4(ÄÄÄÅúπÖëê°âïÖ¥§Ï4(ÄÄÄÅçΩπÕ–Å…•πúÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÅπï‹ÅQ!IπI•πùïΩµï—…‰†»∏ÿ∞ÄÃ∏Ã∞Ä»‡§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡·ôôê‘—ò∞Å—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏‡‘∞ÅÕ•ëîËÅQ!IπΩ’â±ïM•ëî∞Åëï¡—°]…•—îËÅôÖ±ÕîÅÙ§∞4(ÄÄÄÄ§Ï4(ÄÄÄÅ…•πúπ…Ω—Ö—•Ω∏π‡ÄÙÄµ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÅ…•πúπ¡ΩÕ•—•Ω∏π‰ÄÙÄ¿∏ƒÿÏ4(ÄÄÄÅúπÖëê°…•πú§Ï4(ÄÄÄÅçΩπÕ–ÅÕ¡»ÄÙÅπÖµïM¡…•—î°É¬~>ÄÅ	ïÕ•ç°—•ù’πúËÄëÌ±Öâï±ıÄ∞Äàçôôî¿‡»à∞Äƒ∏»‘§Ï4(ÄÄÄÅÕ¡»π¡ΩÕ•—•Ω∏π‰ÄÙÄ‡∏ÿÏ4(ÄÄÄÅúπÖëê°Õ¡»§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°ú§Ï4(ÄÄÄÅ—°•ÃπŸ•ï›•πù5Ö…≠ï……Ω’¿ÄÙÅúÏ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ–‹Ä°IÖ•πï»§ËÅ°Ö…Ö≠—ï»ÅÈ’ÀÒç≠Õï—Èï∏ÉäLÄƒ¿Å¥ÅÈ’ÀÒç¨ÅÖ’òÅëï∏4(ÄÄÄ®Å±ï—È—ï∏ÅÕ•ç°ï…ï∏Å	Ωëï∏∞ÅôÖ±±ÃÅµÖ∏Å•…ùïπë›ºÅôïÕ—Õ—ïç≠–Ä°Ë∏Å∏Å•¥4(ÄÄÄ®Å	Ωëï∏ÅùïÕ¡Ö›π–§∏Åï°–ÉÒâï…Ö±∞∞ÅÖ’ç†Å•∏Åëï»ÅIïπ∏µ%πÕ—ÖπË∏4(ÄÄÄ®º4(ÄÅ…ïÕï—°Ö…Öç—ï»†§ËÅâΩΩ±ïÖ∏ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ¡…ïŸ•ï›5Ωëî§Å…ï—’…∏ÅôÖ±ÕîÏ4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¥Å—°•Ãπ…ïÕï—–ÄÄ‘§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãäßæ‚<Åi’ÀÒç≠Õï—Èï∏Åùï°–ÅÖ±±îÄ‘ÅMï≠’πëï∏∏à∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ…ï—’…∏ÅôÖ±ÕîÏ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ…ïÕï—–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄººÅA’π≠–ÅÖ’òÅëï»Åï•ùïπï∏Å]ïúµ!•Õ—Ω…•î∞ÅçÑ∏Äƒ¿Å¥ÅÈ’ÀÒç¨4(ÄÄÄÅ±ï–Å—Ö…ùï–ËÅÏÅ‡ËÅπ’µâï»ÏÅ‰ËÅπ’µâï»ÏÅËËÅπ’µâï»ÏÅ…Ω–ËÅπ’µâï»ÅÙÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•ÃπÕÖôïQ…Ö•∞π±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡–ÄÙÅ—°•ÃπÕÖôïQ…Ö•±m•tÑÏ4(ÄÄÄÄÄÅ•òÄ°5Ö—†π°Â¡Ω–°¡–π‡Ä¥Å¿π‡∞Å¡–πËÄ¥Å¿πË§Ä¯ÙÄƒ¿§ÅÏÅ—Ö…ùï–ÄÙÅ¡–ÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÅ—Ö…ùï–ÄÙÅ¡–ÏÄººÅÕΩπÕ–Åëï»Éë±—ïÕ—îÅÕ•ç°ï…îÅA’π≠–4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö—Ö…ùï–§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…Ω–ÄÙÅ—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰Ï4(ÄÄÄÄÄÅ—Ö…ùï–ÄÙÅÏÅ‡ËÅ¿π‡Ä¥Å5Ö—†πÕ•∏°…Ω–§Ä®Äƒ¿∞Å‰ËÅ¿π‰∞ÅËËÅ¿πËÄ¥Å5Ö—†πçΩÃ°…Ω–§Ä®Äƒ¿∞Å…Ω–ÅÙÏ4(ÄÄÄÅÙ4(ÄÄÄÅ±ï–Å—‡ÄÙÅ—Ö…ùï–π‡Ï4(ÄÄÄÅ±ï–Å—ËÄÙÅ—Ö…ùï–πËÏ4(ÄÄÄÅ•òÄ°—°•Ãπ…Öçî§ÅÏ4(ÄÄÄÄÄÅ—‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—‡∞ÅI}%9MQ9π‡Ä¥Äƒ‡‘∞ÅI}%9MQ9π‡Ä¨Äƒ‡‘§Ï4(ÄÄÄÄÄÅ—ËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—Ë∞ÅI}%9MQ9πËÄ¥Äƒ‡‘∞ÅI}%9MQ9πËÄ¨Äƒ‡‘§Ï4(ÄÄÄÄÄÅ¿πÕï–°—‡∞Ä¿∏ƒƒ∞Å—Ë§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—‡Ä¯Å%9MQ9}`§ÅÏ4(ÄÄÄÄÄÄººÅ%πÕ—ÖπÈï∏Ä°!Ö’ÃΩ•±ëïπ°Ö±±îΩ’πùïΩ∏§ËÅ#Ÿ°îÅÖ’ÃÅ!•Õ—Ω…•îÉÒâï…πï°µï∏4(ÄÄÄÄÄÅ¿πÕï–°—‡∞Å5Ö—†πµÖ‡°—Ö…ùï–π‰∞Å—°•Ãπù…Ω’πë!ï•ù°—–°—‡∞Å—Ë§Ä¨Ä¿∏¿Ã§∞Å—Ë§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åmô‡∞ÅôÈtÄÙÅ—°•Ãπô…ïïM¡Ω—9ïÖ»°—‡∞Å—Ë§Ï4(ÄÄÄÄÄÅ¿πÕï–°ô‡∞Å—°•Ãπù…Ω’πë!ï•ù°—–°ô‡∞ÅôË§Ä¨Ä¿∏¿Ã∞ÅôË§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰ÄÙÅ—Ö…ùï–π…Ω–Ï4(ÄÄÄÅ—°•ÃπŸï∞πÕï–†¿∞Ä¿∞Ä¿§Ï4(ÄÄÄÅ—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅ—…’îÏ4(ÄÄÄÅ—°•ÃπÕ›•µµ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπë•Ÿ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•ÃπÕÖôïQ…Ö•∞ÄÙÅmtÏ4(ÄÄÄÅ—°•ÃπÕ—’ç≠°ïç¨ÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°¿πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§∞Äàå›ôî›ê»à∞Ä»ÿ∞ÄÃ§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãäßæ‚<Å°Ö…Ö≠—ï»ÅÈ’ÀÒç≠ùïÕï—È–ÉäLÅë‘ÅÕ—ï°Õ–Å›•ïëï»ÅÖ’òÅô…ï•ï¥Å	Ωëï∏Ä†ƒ¿Å¥ÅÈ’ÀÒç¨§∏à∞Äàå›ôî›ê»à§Ï4(ÄÄÄÅ…ï—’…∏Å—…’îÏ4(ÄÅÙ4(4(ÄÅ—ï±ï¡Ω…—Qº°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»∞Å±Öâï∞¸ËÅÕ—…•πú§ÅÏ4(ÄÄÄÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄÙ4(ÄÄÄÄÄÅ5Ö—†πÖâÃ°‡Ä¥Å!=UM}%9MQ9π‡§ÄÄ–¿ÄòòÅ5Ö—†πÖâÃ°ËÄ¥Å!=UM}%9MQ9πË§ÄÄ–¿Ï4(ÄÄÄÅçΩπÕ–Å›ÖÕ’•±ë!Ö±∞ÄÙÅ—°•Ãπ•π’•±ë!Ö±∞Ï4(ÄÄÄÅ—°•Ãπ•π’•±ë!Ö±∞ÄÙ4(ÄÄÄÄÄÅ5Ö—†πÖâÃ°‡Ä¥ÅU%1}!10π‡§ÄÄ–¿ÄòòÅ5Ö—†πÖâÃ°ËÄ¥ÅU%1}!10πË§ÄÄ–¿Ï4(ÄÄÄÅ•òÄ°—°•Ãπ•π’•±ë!Ö±∞ÄòòÄÖ›ÖÕ’•±ë!Ö±∞§Å—°•ÃπÕÂπç’•±ë!Ö±±Y•Õ’Ö±Ã†§Ï4(ÄÄÄÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰ÄÙÅ—°•Ãπ•Õ%πUπëï…ù…Ω’πë•—‰°‡∞ÅË§Ï4(ÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πÕï–°‡∞Å—°•Ãπù…Ω’πë!ï•ù°—–°‡∞ÅË§Ä¨Ä¿∏¿Ã∞ÅË§Ï4(ÄÄÄÅ—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅ—…’îÏ4(ÄÄÄÅ—°•ÃπŸï∞πÕï–†¿∞Ä¿∞Ä¿§Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏–∞Ä¿§§∞Äàå›ôî›ê»à∞ÄÃ¿∞ÄÃ∏–§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÅ•òÄ°±Öâï∞§Å—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅMç°πï±±…ï•ÕîËÄëÌ±Öâï±ıÄ∞Äàå›ôî›ê»à§Ï4(ÄÅÙ4(4(ÄÄººÉäRäR ÅM—’ôîÄÃËÅ’πùïΩπÃ∞Å	ΩÕÕî∞ÅAŸ@ÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÅ¡…•ŸÖ—îÅ•Õ	ΩÕÕ1•≠î°îËÅπïµ‰§ËÅâΩΩ±ïÖ∏ÅÏ4(ÄÄÄÅ…ï—’…∏ÄÑÖîπ›Ω…±ë	ΩÕÕ%êÅÒÅîπ—Â¡îÄÙÙÙÄââΩÕÃàÅÒÅîπ—Â¡îÄÙÙÙÄâù…Öâ›Öïç°—ï»àÅÒÅîπ…Ω±îÄÙÙÙÄâµ•ëâΩÕÃàÅÒÅîπ…Ω±îÄÙÙÙÄâïπëâΩÕÃàÅÒÄÑÖîπ…Ö•ë	ΩÕÃÏ4(ÄÅÙ4(4(ÄÄº®®Å	ΩÕÃµA°ÖÕï∏ËÅâï§ÄÿÿÄîÄºÄÃÃÄîÅëëÃÅâïÕç°ﬂŸ…ï∏∞Å’π—ï»Ä»¿ÄîÅ]’—¡°ÖÕî∏Ä®º4(ÄÅ¡…•ŸÖ—îÅç°ïç≠	ΩÕÕA°ÖÕî°îËÅπïµ‰§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•Ãπ•Õ	ΩÕÕ1•≠î°î§ÅÒÅîπÕ—Ö—îÄÙÙÙÄâëïÖêàÅÒÅîπ°¿ÄÙÄ¿§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Åô…ÖåÄÙÅîπ°¿ÄºÅîπµÖ·!¿Ï4(ÄÄÄÅçΩπÕ–Åπï›A°ÖÕîÄÙÅô…ÖåÄÙÄ¿∏ÃÃÄ¸ÄÃÄËÅô…ÖåÄÙÄ¿∏ÿÿÄ¸Ä»ÄËÄƒÏ4(ÄÄÄÅ•òÄ°πï›A°ÖÕîÄ¯Åîπ¡°ÖÕî§ÅÏ4(ÄÄÄÄÄÅîπ¡°ÖÕîÄÙÅπï›A°ÖÕîÏ4(ÄÄÄÄÄÅîπÕ¡ïïêÄ®ÙÄƒ∏ƒ»Ï4(ÄÄÄÄÄÅîπëµúÄÙÅ5Ö—†π…Ω’πê°îπëµúÄ®Äƒ∏ƒ»§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌîππÖµïÙÉäLÅA°ÖÕîÄëÌπï›A°ÖÕïÙÑÅYï…Õ”ë…≠’πúÅï…Õç°ï•π–ÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌîππÖµïÙÅùï°–Å•∏ÅA°ÖÕîÄëÌπï›A°ÖÕïÙÉÒâï»ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ—°•Ãπ…•πú°îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§∞Äàçôôà‹—êà∞Ä‹§Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏–∞Ä¿§§∞Äàçôôà‹—êà∞Ä–ÿ∞Äÿ§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âï·¡±ΩÕ•Ω∏à§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖëëQÂ¡îËÅπïµÂQÂ¡îÄÙÅîπë’πùïΩπ%êÄÙÙÙÄâô…ΩÕ—°Ωï°±îàÄ¸ÄâÕ≠ï±ï—–àÄËÅîπë’πùïΩπ%êÄÙÙÙÄâµΩΩ……’•πîàÄ¸ÄâÕ¡•ππîàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äâ›Ω±òàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸ÄââÖπë•–àÄËÅîπ…Ö•ë%êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÄ¸Äâï±•—îàÄËÄâŸï…ëΩ…âï∏àÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕçÖ±îÄÙÅ—°•Ãπë’πùïΩπI’∏¸πë•ôô•ç’±—‰ÄÙÙÙÄâµ’—•ï…–àÄ¸Äƒ∏‡ÄËÅ—°•Ãπë’πùïΩπI’∏¸πë•ôô•ç’±—‰ÄÙÙÙÄâÕç°›ï»àÄ¸Äƒ∏‘ÄËÄƒÏ4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÄ»ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÑÄÙÄ°§ÄºÄ»§Ä®Å5Ö—†πA$Ä®Ä»Ä¨Å5Ö—†π…ÖπëΩ¥†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖëêÄÙÅ—°•ÃπµÖ≠ïπïµ‰°ÖëëQÂ¡î∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¨Å5Ö—†πÕ•∏°Ñ§Ä®Ä‘∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¨Å5Ö—†πçΩÃ°Ñ§Ä®Ä‘∞ÅÏ4(ÄÄÄÄÄÄÄÄÄÅπÖµîËÅîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äâ±’—›Ω±òàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸Äâ-ï±±ï…ë•ïπï»àÄËÅîπ…Ö•ë%êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÄ¸ÄâM—’…µë•ïπï»àÄËÅÄëÌîππÖµîπÕ¡±•–†à∞à•l¡uÙµ•ïπï…Ä∞4(ÄÄÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†ÿ∞Åîπ±ïŸï∞Ä¥ÄÃ§∞4(ÄÄÄÄÄÄÄÄÄÅ°¡5’±–ËÄ¿∏‡Ä®ÅÕçÖ±î∞Åëµù5’±–ËÅÕçÖ±î∞Åë’πùïΩπ%êËÅîπë’πùïΩπ%ê∞Å…Ω±îËÄâÖëêà∞4(ÄÄÄÄÄÄÄÄÄÅ…Ö•ëQ…ÖÕ†ËÄÑÖîπ…Ö•ë	ΩÕÃ∞Å…Ö•ë%êËÅîπ…Ö•ë%ê∞4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅÖëêπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°ô…ÖåÄÙÄ¿∏»ÄòòÄÖîπïπ…Öùïê§ÅÏ4(ÄÄÄÄÄÅîπïπ…ÖùïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÅîπÕ¡ïïêÄ®ÙÄƒ∏»‘Ï4(ÄÄÄÄÄÅîπëµúÄÙÅ5Ö—†π…Ω’πê°îπëµúÄ®Äƒ∏Ã§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å]UQA!MËÄëÌîππÖµïÙÅ…ÖÕ–ÅŸΩ»ÅiΩ…∏ÉäLÅµï°»ÅMç°Öëï∏Å’πêÅQïµ¡ºÖÄ∞Äàçïò‘Ã‘¿à§Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏»∞Ä¿§§∞Äàçïò‘Ã‘¿à∞Ä‘¿∞Äÿ∏‘§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â—°’πëï»à§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®Å≥ëç°ïπÖπù…•ôòÅµ•–Å]Ö…πÈΩπîÄ°Qï±ïù…Ö¡†§ËÅ…Ö’Õ±Ö’ôï∏ÅΩëï»ÅÖ’Õ›ï•ç°ï∏Ωâ±Ωç≠ï∏∏Ä®º4(ÄÅ¡…•ŸÖ—îÅâΩÕÕQï±ïù…Ö¡†°îËÅπïµ‰∞Å…Öë•’ÃËÅπ’µâï»∞Åëµù5’±–ËÅπ’µâï»∞ÅçΩ±Ω»ËÅÕ—…•πú∞ÅπÖµîËÅÕ—…•πú§ÅÏ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÅπï‹ÅQ!Iπ•…ç±ïïΩµï—…‰°…Öë•’Ã∞ÄÃ¿§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÅπï‹ÅQ!IπΩ±Ω»°çΩ±Ω»§∞Å—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏Ã‡∞Åëï¡—°]…•—îËÅôÖ±ÕîÅÙ§∞4(ÄÄÄÄ§Ï4(ÄÄÄÅµïÕ†π…Ω—Ö—•Ω∏π‡ÄÙÄµ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÅµïÕ†π¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Ä°¿π‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—ï……Ö•π!ï•ù°–°¿π‡∞Å¿πË§§Ä¨Ä¿∏ƒ»∞Å¿πË§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°µïÕ†§Ï4(ÄÄÄÅ—°•Ãπ—ï±ïù…Ö¡°Ãπ¡’Õ†°ÏÅµïÕ†∞Å‡ËÅ¿π‡∞ÅËËÅ¿πË∞Å»ËÅ…Öë•’Ã∞ÅÖ–ËÅ—°•ÃππΩ‹Ä¨Äƒ∏‹∞ÅëµúËÅîπëµúÄ®Åëµù5’±–∞ÅçΩ±Ω»∞ÅπÖµîÅÙ§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÉäjÄÄëÌπÖµïÙÑÅYï…±ÖÕÕîÅë•îÅ]Ö…πÈΩπîÖÄ∞ÅçΩ±Ω»§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â—°’πëï»à§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïQï±ïù…Ö¡°Ã†§ÅÏ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•Ãπ—ï±ïù…Ö¡°Ãπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å–ÄÙÅ—°•Ãπ—ï±ïù…Ö¡°Õm•tÑÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ïµÖ•∏ÄÙÅ–πÖ–Ä¥Å—°•ÃππΩ‹Ï4(ÄÄÄÄÄÄ°–πµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÅ…ïµÖ•∏Ä¯Ä¿Ä¸Ä¿∏ÃÄ¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ–§Ä®Ä¿∏ƒ–ÄËÄ¿∏‡‘Ï4(ÄÄÄÄÄÅ•òÄ°…ïµÖ•∏Ä¯Ä¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°–πµïÕ†§Ï4(ÄÄÄÄÄÅ—°•Ãπ—ï±ïù…Ö¡°ÃπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°–π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰∞Å–πË§Ï4(ÄÄÄÄÄÅ—°•Ãπ…•πú°¡ΩÃπç±Ωπî†§∞Å–πçΩ±Ω»∞Å–π»Ä¨Äƒ∏‘§Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∞Ä¿§§∞Å–πçΩ±Ω»∞Ä–‡∞Ä‹§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âï·¡±ΩÕ•Ω∏à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ°Ö≠îÄÙÅ5Ö—†πµÖ‡°—°•ÃπÕ°Ö≠î∞Ä¿∏»–§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅµÖ—îÅΩòÅ—°•Ãπ¡Ö…—‰§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°µÖ—îπ°¿Ä¯Ä¿ÄòòÅ5Ö—†π°Â¡Ω–°µÖ—îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¥Å–π‡∞ÅµÖ—îπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¥Å–πË§ÄÅ–π»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπëÖµÖùïAÖ…—Â5ïµâï»°µÖ—î∞Å–πëµúÄ®Ä¿∏‘‘§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°5Ö—†π°Â¡Ω–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥Å–π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥Å–πË§ÄÅ–π»§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°’…—A±ÖÂï»°–πëµú∞Å¡ΩÃ§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏ÿ∞Ä¿§§∞Äâ]Ö…πÈΩπîÅïπ—≠Ωµµï∏Ñà∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®Å	ΩÕÃµ5ïç°Öπ•≠ï∏Å•¥Å-Öµ¡òËÅ≥ëç°ïπÖπù…•ôôîÄ¨Å’π—ï…â…ïç°âÖ…ï»ÅiÖ’âï»∏Ä®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï	ΩÕÕ5ïç°Öπ•çÃ°îËÅπïµ‰§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•Ãπ•Õ	ΩÕÕ1•≠î°î§ÅÒÅîπÕ—Ö—îÄÑÙÙÄâç°ÖÕîàÅÒÅ—°•Ãπµïπ’5Ωëî§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÅ•òÄ°ë•Õ–Ä¯Ä–ÿ§Å…ï—’…∏Ï4(ÄÄÄÄººÅiÖ’âï»ÅÖâÕç°±•ó}ï∏∞Å›ïπ∏Åπ•ç°–Å’π—ï…â…Ωç°ï∏4(ÄÄÄÅ•òÄ°îπçÖÕ—Uπ—•∞Ä¯Ä¿ÄòòÅ—°•ÃππΩ‹Ä¯ÙÅîπçÖÕ—Uπ—•∞§ÅÏ4(ÄÄÄÄÄÅîπçÖÕ—Uπ—•∞ÄÙÄ¿Ï4(ÄÄÄÄÄÅîπçÖÕ—!•—ÃÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌîππÖµïÙÅŸΩ±±ïπëï–ÄëÌîπçÖÕ—9ÖµïÙÖÄ∞Äàçïò‘Ã‘¿à§Ï4(ÄÄÄÄÄÅ—°•ÃπâΩÕÕQï±ïù…Ö¡†°î∞Ä‡∏‘∞Äƒ∏‹∞Åîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äàçôò‘‹»»àÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸ÄàçÖïê‘‡ƒàÄËÅîπ…Ö•ë%êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÄ¸Äàçôôê‘—òàÄËÄàçâÑÿ·å‡à∞ÅîπçÖÕ—9Öµî§Ï4(ÄÄÄÄÄÅîπµïç°Öπ•ç–ÄÙÅ—°•ÃππΩ‹Ä¨Ä‰Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°îπçÖÕ—Uπ—•∞Ä¯Å—°•ÃππΩ‹§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹ÄÅîπµïç°Öπ•ç–§Å…ï—’…∏Ï4(ÄÄÄÅîπµïç°Öπ•ç–ÄÙÅ—°•ÃππΩ‹Ä¨Ä°îπïπ…ÖùïêÄ¸Äÿ∏‘ÄËÄ‰§Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®ÄÃÏ4(ÄÄÄÅçΩπÕ–Å…Ω±∞ÄÙÅ5Ö—†π…ÖπëΩ¥†§Ï4(ÄÄÄÅ•òÄ°…Ω±∞ÄÄ¿∏–»§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅπÖµïÃÄÙÅîπ…Ö•ë%êÄÙÙÙÄâÕ—’…µ—°…Ω∏à4(ÄÄÄÄÄÄÄÄ¸Ålâ	±•—ÈÕç°±Öúà∞Äâ=…≠ÖπãŸîà∞Äâ!•µµï±ÕÕ—’…Ëât4(ÄÄÄÄÄÄÄÄËÅîπ…Ö•ë	ΩÕÃ4(ÄÄÄÄÄÄÄÄÄÄ¸Ålâ1ïï…ïπï·¡±ΩÕ•Ω∏à∞ÄâQ°…Ωπâïâï∏à∞Äâ1ïï…ïπÕ—…Ö°∞ât4(ÄÄÄÄÄÄÄÄÄÄËÅîπë’πùïΩπ%êÄÙÙÙÄâô…ΩÕ—°Ωï°±îà4(ÄÄÄÄÄÄÄÄÄÄÄÄ¸Ålâ…ΩÕ—πΩŸÑà∞Äâ•ÕÕ¡±•——ï»µIïùï∏ât4(ÄÄÄÄÄÄÄÄÄÄÄÄËÅîπë’πùïΩπ%êÄÙÙÙÄâµΩΩ……’•πîà4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄ¸Ålâ•ô—›Ω±≠îà∞Äâ5ΩΩ…ï·¡±ΩÕ•Ω∏ât4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄËÅîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»à4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄ¸Ålâ1ÖŸÖâΩµâîà∞Äâ±’—ï·¡±ΩÕ•Ω∏à∞ÄâÕç°ï…ïùï∏ât4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»à4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄ¸Ålâ•ô—…ïâï∏à∞ÄâÖÕÃµ·¡±ΩÕ•Ω∏à∞Äâ]ï•πô±’ç†ât4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄËÅlâMïï±ïπï·¡±ΩÕ•Ω∏à∞ÄâYï…ëΩ…âïπîÅMç°Ωç≠›ï±±îâtÏ4(ÄÄÄÄÄÅçΩπÕ–ÅçΩ±Ω»ÄÙÅîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äàçôò‘‹»»àÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸ÄàçÖïê‘‡ƒàÄËÅîπ…Ö•ë%êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÄ¸Äàçôôê‘—òàÄËÄàçôò‹¿–ÃàÏ4(ÄÄÄÄÄÅ—°•ÃπâΩÕÕQï±ïù…Ö¡†°î∞Äÿ∏‘∞Äƒ∏»‘∞ÅçΩ±Ω»∞ÅπÖµïÕm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÅπÖµïÃπ±ïπù—†•tÄ¸¸ÅπÖµïÕl¡tÑ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°…Ω±∞ÄÄ¿∏‹»§ÅÏ4(ÄÄÄÄÄÅîπçÖÕ—9ÖµîÄÙÅîπ…Ö•ë%êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÄ¸ÄâI’òÅëïÃÅ=…≠ÖπÃàÄËÅîπ…Ö•ë	ΩÕÃÄ¸ÄâI’òÅëï»Å1ïï…îàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâô…ΩÕ—°Ωï°±îàÄ¸Äâ	±•ÈÈÖ…êàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâµΩΩ……’•πîàÄ¸ÄâI’òÅëïÃÅ5ΩΩ…ïÃàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸ÄâI•—’Ö∞Åëï»Å±’–àÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸Äâ±’ç†Åëï»Å°πï∏àÄËÄâI•—’Ö∞Åëï»ÅYï…ëï…âπ•ÃàÏ4(ÄÄÄÄÄÅîπçÖÕ—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨ÄÃ∏»Ï4(ÄÄÄÄÄÅîπçÖÕ—!•—ÃÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÉäjÄÄëÌîππÖµïÙÅ›•…≠–ÄëÌîπçÖÕ—9ÖµïÙÉäLÅ—…•ôòÅ•°∏Äœ\∞Å’¥ÅÈ‘Å’π—ï…â…ïç°ï∏ÖÄ∞ÄàçâÑÿ·å‡à§Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏ÿ∞Ä¿§§∞ÄàçâÑÿ·å‡à∞ÄÃÿ∞Ä–§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âµÖù•åà§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ†°îπÕ’µµΩπÕUÕïêÄ¸¸Ä¿§Ä¯ÙÄÃ§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄƒÿËÅ	ïÕç°ﬂŸ…’πùÃµïç≠ï∞ÉäLÅ	ΩÕÕîÅ…’ôï∏Åπ•ç°–Åïπë±ΩÃÅ•ïπï»∏4(ÄÄÄÄÄÅ—°•ÃπâΩÕÕQï±ïù…Ö¡†°î∞Äÿ∏‘∞Äƒ∏»‘∞Äàçôò‹¿–Ãà∞ÄâMç°Ωç≠›ï±±îà§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄººÅ	ïÕç°ﬂŸ…’πúÅ≠±ï•πï…ï»Å•ïπï»Ä°µÖ‡∏ÄÃÅ¡…ºÅ	ΩÕÃµ-Öµ¡ò§∏ÅM—’ôîÄƒ‹Ë4(ÄÄÄÄÄÄººÅ%∏ÅÕ•ç°ï…ï∏ÅiΩπï∏Ä°M—Öë–§ÅâïÕç°ﬂŸ…–Å≠ï•∏Å	ΩÕÃÅ•ïπï»ÉäLÅÕ—Ö——ëïÕÕï∏4(ÄÄÄÄÄÄººÅï•πîÅMç°Ωç≠›ï±±î∞ÅëÖµ•–Å•∏Å…Ö’›Öç°–ÄòÅº∏Åπ•ç°—ÃÅÕ¡Ö›π–∏4(ÄÄÄÄÄÅ•òÄ†Öîπë’πùïΩπ%êÄòòÄÖîπ…Ö•ë%êÄòòÅÕÖôïiΩπï–°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πË§§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπâΩÕÕQï±ïù…Ö¡†°î∞Äÿ∏‘∞Äƒ∏»‘∞Äàçôò‹¿–Ãà∞ÄâMç°Ωç≠›ï±±îà§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅîπÕ’µµΩπÕUÕïêÄÙÄ°îπÕ’µµΩπÕUÕïêÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÖëëQÂ¡îËÅπïµÂQÂ¡îÄÙÅîπë’πùïΩπ%êÄÙÙÙÄâµΩΩ……’•πîàÄ¸ÄâÕ¡•ππîàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâô…ΩÕ—°Ωï°±îàÅÒÅîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äâ›Ω±òàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸ÄââÖπë•–àÄËÄâÕ≠ï±ï—–àÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÖëêÄÙÅ—°•ÃπµÖ≠ïπïµ‰°ÖëëQÂ¡î∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¨Ä–∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¨ÄÃ∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµîËÅîπ…Ö•ë%êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÄ¸ÄâM—’…µë•ïπï»àÄËÅîπ…Ö•ë	ΩÕÃÄ¸Äâ1ïï…ïπâ…’–àÄËÅîπë’πùïΩπ%êÄÙÙÙÄâô…ΩÕ—°Ωï°±îàÄ¸Äâ…ΩÕ—›Ω±òàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äâ±’—›Ω±òàÄËÅîπë’πùïΩπ%êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸Äâ-ï±±ï…ë•ïπï»àÄËÄâ	ïÕç°›Ω…ïπï»Å•ïπï»à∞4(ÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†ÿ∞Åîπ±ïŸï∞Ä¥Ä–§∞Å°¡5’±–ËÄ¿∏‹∞Åë’πùïΩπ%êËÅîπë’πùïΩπ%ê∞Å…Ω±îËÄâÖëêà∞4(ÄÄÄÄÄÄÄÅ…Ö•ëQ…ÖÕ†ËÄÑÖîπ…Ö•ë	ΩÕÃ∞Å…Ö•ë%êËÅîπ…Ö•ë%ê∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅÖëêπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌîππÖµïÙÅâïÕç°ﬂŸ…–Åï•πï∏Å•ïπï»ÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°Öëêπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏–∞Ä¿§§∞ÄàçâÑÿ·å‡à∞ÄÃ¿∞Ä–§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®ÅM•µ’±•ï…—îÅ…’¡¡îËÅQÖπ¨∞Å!ï•±ï…•∏∞ÅALÄ°ï°…±•ç†ÅÖ±ÃÅM•µ’±Ö—•Ω∏ÅµÖ…≠•ï…–§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅÕ¡Ö›πAÖ…—‰†§ÅÏ4(ÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÅçΩπÕ–Å…Ω±ï	Â9ÖµîËÅIïçΩ…êÒÕ—…•πú∞ÄâQÖπ¨àÅÄâ!ï•±ï»àÅÄâALà¯ÄÙÅÏ4(ÄÄÄÄÄÅ	…Öπ∏ËÄâQÖπ¨à∞ÅM—’…µâÖ…–ËÄâQÖπ¨à∞Å1•Ω…ÑËÄâ!ï•±ï»à∞Å5•…Öâï∞ËÄâ!ï•±ï»à∞4(ÄÄÄÄÄÅ-Öï±•—†ËÄâALà∞Å9Â·Ö…ÑËÄâALà∞Å±Ω›ï∏ËÄâALà∞ÅI’πÑËÄâALà∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–Å•πŸ•—ïêÄÙÅ—°•ÃπÕ—Ö—îπ¡Ö…—Â5ïµâï…ÃπÕ±•çî†¿∞ÄÃ§Ï4(ÄÄÄÅçΩπÕ–ÅâÖÕïïôÃËÅÏÅπÖµîËÅÕ—…•πúÏÅ…Ω±îËÄâQÖπ¨àÅÄâ!ï•±ï»àÅÄâALàÏÅç±Ω—†ËÅπ’µâï»ÏÅ—…•¥ËÅπ’µâï»ÏÅ›ïÖ¡Ω∏ËÅ]ïÖ¡Ωπ%êÏÅôïµÖ±îËÅâΩΩ±ïÖ∏ÅımtÄÙÅl4(ÄÄÄÄÄÅÏÅπÖµîËÄâ	…Öπ∏à∞Å…Ω±îËÄâQÖπ¨à∞Åç±Ω—†ËÄ¡‡ÕÑ—Ñ’Ñ∞Å—…•¥ËÄ¡·åÂÑ»—à∞Å›ïÖ¡Ω∏ËÄâÕç°›ï…–à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ1•Ω…Ñà∞Å…Ω±îËÄâ!ï•±ï»à∞Åç±Ω—†ËÄ¡‡…Ñ’ÑÕÑ∞Å—…•¥ËÄ¡·Ñ’êŸÑ‹∞Å›ïÖ¡Ω∏ËÄâ±ïâïπÕÕ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ-Öï±•—†à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡’ÑÕÑ…Ñ∞Å—…•¥ËÄ¡·ôôà‹—ê∞Å›ïÖ¡Ω∏ËÄââΩùï∏à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÅtÏ4(ÄÄÄÅçΩπÕ–ÅëïôÃÄÙÅ•πŸ•—ïêπ±ïπù—†Ä¯Ä¿4(ÄÄÄÄÄÄ¸Å•πŸ•—ïêπµÖ¿†°πÖµî∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å…Ω±îÄÙÅ…Ω±ï	Â9ÖµïmπÖµïtÄ¸¸Ä°§ÄÙÙÙÄ¿Ä¸ÄâQÖπ¨àÄËÅ§ÄÙÙÙÄƒÄ¸Äâ!ï•±ï»àÄËÄâALà§Ï4(ÄÄÄÄÄÄÄÄÄÅ…ï—’…∏ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅπÖµî∞4(ÄÄÄÄÄÄÄÄÄÄÄÅ…Ω±î∞4(ÄÄÄÄÄÄÄÄÄÄÄÅç±Ω—†ËÅ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä¡‡ÕÑ—Ñ’ÑÄËÅ…Ω±îÄÙÙÙÄâ!ï•±ï»àÄ¸Ä¡‡…Ñ’ÑÕÑÄËÄ¡‡’ÑÕÑ…Ñ∞4(ÄÄÄÄÄÄÄÄÄÄÄÅ—…•¥ËÅ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä¡·åÂÑ»—àÄËÅ…Ω±îÄÙÙÙÄâ!ï•±ï»àÄ¸Ä¡·Ñ’êŸÑ‹ÄËÄ¡·ôôà‹—ê∞4(ÄÄÄÄÄÄÄÄÄÄÄÅ›ïÖ¡Ω∏ËÄ°…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸ÄâÕç°›ï…–àÄËÅ…Ω±îÄÙÙÙÄâ!ï•±ï»àÄ¸Äâ±ïâïπÕÕ—ÖààÄËÄââΩùï∏à§ÅÖÃÅ]ïÖ¡Ωπ%ê∞4(ÄÄÄÄÄÄÄÄÄÄÄÅôïµÖ±îËÅlâ1•Ω…Ñà∞Äâ5•…Öâï∞à∞Äâ9Â·Ö…Ñà∞Äâ±Ω›ï∏à∞ÄâI’πÑâtπ•πç±’ëïÃ°πÖµî§∞4(ÄÄÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄÄÅÙ§4(ÄÄÄÄÄÄËÅâÖÕïïôÃÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅêÅΩòÅëïôÃ§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å°ÖÕ†ÄÙÅêππÖµîπÕ¡±•–†àà§π…ïë’çî†°Ñ∞Åå§ÄÙ¯Ä°ÑÄ®ÄÃƒÄ¨Ååπç°Ö…Ωëï–†¿§§Ä¯¯¯Ä¿∞Äƒ‹§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡Ö…—ÃÄÙÅ—°•Ãπ°’µÖπΩ•ê°Ï4(ÄÄÄÄÄÄÄÅÕ≠•∏ËÅM-%9}Q=9Mm°ÖÕ†ÄîÅM-%9}Q=9Lπ±ïπù—°tÄ¸¸ÅM-%9}Q=9Ml¡tÑ∞4(ÄÄÄÄÄÄÄÅç±Ω—†ËÅêπç±Ω—†∞Å—…•¥ËÅêπ—…•¥∞4(ÄÄÄÄÄÄÄÅ°Ö•…M—Â±îËÅêπôïµÖ±îÄ¸Ä»ÄËÅ°ÖÕ†ÄîÄ–∞4(ÄÄÄÄÄÄÄÅ°Ö•…Ω±Ω»ËÅ!%I}=1=IMl°°ÖÕ†Ä¯¯ÄÃ§ÄîÅ!%I}=1=ILπ±ïπù—°tÄ¸¸Ä¡‡…à≈êƒ»∞4(ÄÄÄÄÄÄÄÅôïµÖ±îËÅêπôïµÖ±î∞4(ÄÄÄÄÄÄÄÅôÖçïM°Ö¡îËÄ°°ÖÕ†Ä¯¯Ä‘§ÄîÄ–∞4(ÄÄÄÄÄÄÄÅïÂïΩ±Ω»ËÄ°°ÖÕ†Ä¯¯Ä‹§ÄîÅe}=1=ILπ±ïπù—†∞4(ÄÄÄÄÄÄÄÅâïÖ…êËÅêπôïµÖ±îÄ¸Ä¿ÄËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä»ÄËÄ°°ÖÕ†Ä¯¯Ä‰§ÄîÄ–∞4(ÄÄÄÄÄÄÄÅâ’•±êËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä»ÄËÄ°°ÖÕ†Ä¯¯Äƒƒ§ÄîÄÃ∞4(ÄÄÄÄÄÄÄÅçÖ¡îËÅêπç±Ω—†∞4(ÄÄÄÄÄÄÄÅ°ï±µï–ËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨à∞4(ÄÄÄÄÄÄÄÅ°ΩΩêËÅêπ…Ω±îÄÙÙÙÄâ!ï•±ï»à∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å°ÖπêÄÙÅ¡Ö…—ÃπÖ…µHπ’Õï…Ö—Ñπ°ÖπêÅÖÃÅQ!Iπ…Ω’¿Ï4(ÄÄÄÄÄÅçΩπÕ–Å‹ÄÙÅ—°•Ãπ›ïÖ¡Ωπ5ïÕ†°êπ›ïÖ¡Ω∏§Ï4(ÄÄÄÄÄÅ‹π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»∏ƒ‘Ï4(ÄÄÄÄÄÅ°ÖπêπÖëê°‹§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î°ÄëÌêππÖµïÙÉ
‹ÄëÌêπ…Ω±ïÙÄ°Õ•µ’±•ï…–•Ä∞ÄàçÑ·îŸôòà∞Ä¿∏‹‡§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄ»∏‹‘Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿πÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿π¡ΩÕ•—•Ω∏πçΩ¡‰°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°¡Ö…—Ãπù…Ω’¿§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ‡ÄÙÄ–»¿Ä¨Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä®Ä–‘Ï4(ÄÄÄÄÄÅ—°•Ãπ¡Ö…—‰π¡’Õ†°ÏÅπÖµîËÅêππÖµî∞Å…Ω±îËÅêπ…Ω±î∞Åù…Ω’¿ËÅ¡Ö…—Ãπù…Ω’¿∞Å°¿ËÅµÖ‡∞ÅµÖ·!¿ËÅµÖ‡∞ÅçêËÄƒÄ¨Å5Ö—†π…ÖπëΩ¥†§∞Å°ïÖ±êËÄ–∞Å±•µâÃËÅ¡Ö…—Ã∞Å›ïÖ¡Ω∏ËÅêπ›ïÖ¡Ω∏∞ÅÕ›•πùUπ—•∞ËÄ¿∞ÅùÖ•—A°ÖÕîËÅ5Ö—†π…ÖπëΩ¥†§Ä®ÄÿÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å—Öπ¨ÄÙÅëïôÃπô•πê†°ê§ÄÙ¯Åêπ…Ω±îÄÙÙÙÄâQÖπ¨à§Ä¸¸ÅëïôÕl¡tÑÏ4(ÄÄÄÅçΩπÕ–Å°ïÖ±ï»ÄÙÅëïôÃπô•πê†°ê§ÄÙ¯Åêπ…Ω±îÄÙÙÙÄâ!ï•±ï»à§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°ÄëÌ—Öπ¨ππÖµïÙÄ°QÖπ¨∞ÅÕ•µ’±•ï…–•Ä∞Äâ%ç†Å°Ö±—îÅë•îÅïùπï»ÅŸΩ∏Åë•»Åôï…∏∏Å1ΩÃÅùï°–ùÃÑà∞Äâ…’¡¡îà§Ï4(ÄÄÄÅ•òÄ°°ïÖ±ï»§Å—°•Ãπ°ΩΩ≠Ãπç°Ö–°ÄëÌ°ïÖ±ï»ππÖµïÙÄ°!ï•±ï»∞ÅÕ•µ’±•ï…–•Ä∞Äâ%ç†Å°ï•±îÅë•ç†∞Å›ïπ∏ÅïÃÅïπúÅ›•…ê∏Å	±ï•àÅ•∏Åµï•πï»Å;ë°îÑà∞Äâ…’¡¡îà§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅç±ïÖ…AÖ…—‰†§ÅÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅ—°•Ãπ¡Ö…—‰§Å—°•ÃπÕçïπîπ…ïµΩŸî°¥πù…Ω’¿§Ï4(ÄÄÄÅ—°•Ãπ¡Ö…—‰ÄÙÅmtÏ4(ÄÄÄÅ—°•Ãπ¡Ö…—Â!’êÄÙÅmtÏ4(ÄÅÙ4(4(ÄÄº®®Å	±•ç≠…•ç°—’πúÅëïÃÅï•ùïπï∏Å°Ö…Ö≠—ï…ÃÄ°õÒ»Åë•îÅMï…Ÿï»µπ›ïÕïπ°ï•–§∏Ä®º4(ÄÅ¡±ÖÂï…eÖ‹†§ËÅπ’µâï»ÅÏ4(ÄÄÄÅçΩπÕ–ÅòÄÙÅ—°•ÃπôÖç•πú†§Ï4(ÄÄÄÅ…ï—’…∏Å5Ö—†πÖ—Ö∏»°òπ‡∞ÅòπË§Ï4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄƒÿÅ5’±—•¡±ÖÂï»ËÅ1•Õ—îÅïç°—ï»ÅM¡•ï±ï»ÅŸΩ¥ÅMï…Ÿï»ÉÒâï…πï°µï∏∏4(ÄÄÄ®Å9ï’îÅM¡•ï±ï»Åâï≠Ωµµï∏Åï•∏Å5Ωëï±∞Åµ•–Å9ÖµîΩ1ïŸï∞ÉÒâï»Åëï¥Å-Ω¡ò∞Åâï≠Öππ—î4(ÄÄÄ®Åâï≠Ωµµï∏Åï•∏Åπï’ïÃÅ	ï›ïù’πùÕÈ•ï∞Ä°%π—ï…¡Ω±Ö—•Ω∏Å•¥Å1ΩΩ¿§∞ÅŸï…Õç°›’πëïπî4(ÄÄÄ®Å›ï…ëï∏Åïπ—ôï…π–∏Å°…±•ç†ËÅâ…’òÅÖ±±îÅ¡ÖÖ»ÅMï≠’πëï∏ÅÕ—Ö—–Åç°—Èï•–µMï…Ÿï»∞4(ÄÄÄ®Å-Öµ¡òΩïùπï»Åâ±ï•âï∏Å±Ω≠Ö∞ÅÕ•µ’±•ï…–∏4(ÄÄÄ®º4(ÄÅÕï—IïµΩ—ïA±ÖÂï…Ã°±•Õ–ËÅIïµΩ—ïA±ÖÂï…Y•ï›mt§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÕïï∏ÄÙÅπï‹ÅMï–ÒÕ—…•πú¯†§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å…¿ÅΩòÅ±•Õ–§ÅÏ4(ÄÄÄÄÄÅÕïï∏πÖëê°…¿πÖççΩ’π—%ê§Ï4(ÄÄÄÄÄÅçΩπÕ–Åï·•Õ—•πúÄÙÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…Ãπùï–°…¿πÖççΩ’π—%ê§Ï4(ÄÄÄÄÄÅ•òÄ°ï·•Õ—•πú§ÅÏ4(ÄÄÄÄÄÄÄÅï·•Õ—•πúπ—Ö…ùï—`ÄÙÅ…¿π‡Ï4(ÄÄÄÄÄÄÄÅï·•Õ—•πúπ—Ö…ùï—hÄÙÅ…¿πËÏ4(ÄÄÄÄÄÄÄÅï·•Õ—•πúπ—Ö…ùï—eÖ‹ÄÙÅ…¿πÂÖ‹Ï4(ÄÄÄÄÄÄÄÅï·•Õ—•πúπ±ïŸï∞ÄÙÅ…¿π±ïŸï∞Ï4(ÄÄÄÄÄÄÄÅï·•Õ—•πúπ±ÖÕ—Mïïπ–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÄÄÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ±ï–ÅÖ¡¿ËÅÏÅÕ≠•∏¸ËÅπ’µâï»ÏÅ°Ö•»¸ËÅπ’µâï»ÏÅ°Ö•…Ω±Ω»¸ËÅπ’µâï»ÏÅùïπëï»¸ËÅÕ—…•πúÏÅΩ’—ô•–¸ËÅπ’µâï»ÏÅ›ïÖ¡Ω∏¸ËÅÕ—…•πúÅÙÄÙÅÌÙÏ4(ÄÄÄÄÄÅ—…‰ÅÏÅÖ¡¿ÄÙÅ)M=8π¡Ö…Õî°…¿πÖ¡¡ïÖ…ÖπçîÅÒÄâÌÙà§ÅÖÃÅ—Â¡ïΩòÅÖ¡¿ÏÅÙÅçÖ—ç†ÅÏÅÖ¡¿ÄÙÅÌÙÏÅÙ4(ÄÄÄÄÄÅçΩπÕ–ÅôÖç—•ΩπΩ±Ω»ÄÙÅ…¿πôÖç—•Ω∏ÄÙÙÙÄâπÖç°—›Öç°–àÄ¸Ä¡‡’Ñ—Ñ·Ñ4(ÄÄÄÄÄÄÄÄËÅ…¿πôÖç—•Ω∏ÄÙÙÙÄâÕ—’…µâ’πêàÄ¸Ä¡·à‡—ÑÃ»ÄËÄ¡‡…ÑŸà’îÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡Ö…—ÃÄÙÅ—°•Ãπ°’µÖπΩ•ê°Ï4(ÄÄÄÄÄÄÄÅÕ≠•∏ËÅM-%9}Q=9Mm5Ö—†πÖâÃ°Ö¡¿πÕ≠•∏Ä¸¸Äƒ§ÄîÅM-%9}Q=9Lπ±ïπù—°tÄ¸¸ÅM-%9}Q=9Ml≈tÑ∞4(ÄÄÄÄÄÄÄÅç±Ω—†ËÅ=UQ%Q}=1=IMm5Ö—†πÖâÃ°Ö¡¿πΩ’—ô•–Ä¸¸Ä¿§ÄîÅ=UQ%Q}=1=ILπ±ïπù—°tÄ¸¸ÅôÖç—•ΩπΩ±Ω»∞4(ÄÄÄÄÄÄÄÅ—…•¥ËÅôÖç—•ΩπΩ±Ω»∞4(ÄÄÄÄÄÄÄÅ°Ö•…M—Â±îËÅ5Ö—†πÖâÃ°Ö¡¿π°Ö•»Ä¸¸Ä¿§ÄîÄ–∞4(ÄÄÄÄÄÄÄÅ°Ö•…Ω±Ω»ËÅ!%I}=1=IMm5Ö—†πÖâÃ°Ö¡¿π°Ö•…Ω±Ω»Ä¸¸Äƒ§ÄîÅ!%I}=1=ILπ±ïπù—°tÄ¸¸Ä¡‡Ÿà––»Ã∞4(ÄÄÄÄÄÄÄÅôïµÖ±îËÅÖ¡¿πùïπëï»ÄÙÙÙÄâ‹à∞4(ÄÄÄÄÄÄÄÅçÖ¡îËÅôÖç—•ΩπΩ±Ω»∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å›ïÖ¡Ωπ%êÄÙÄ°=â©ïç–π≠ïÂÃ°]A=9L§ÅÖÃÅ]ïÖ¡Ωπ%ëmt§π•πç±’ëïÃ°Ö¡¿π›ïÖ¡Ω∏ÅÖÃÅ]ïÖ¡Ωπ%ê§4(ÄÄÄÄÄÄÄÄ¸Ä°Ö¡¿π›ïÖ¡Ω∏ÅÖÃÅ]ïÖ¡Ωπ%ê§ÄËÄâÕç°›ï…–àÏ4(ÄÄÄÄÄÅçΩπÕ–Å°ÖπêÄÙÅ¡Ö…—ÃπÖ…µHπ’Õï…Ö—Ñπ°ÖπêÅÖÃÅQ!Iπ…Ω’¿Ï4(ÄÄÄÄÄÅçΩπÕ–Å›µïÕ†ÄÙÅ—°•Ãπ›ïÖ¡Ωπ5ïÕ†°›ïÖ¡Ωπ%ê§Ï4(ÄÄÄÄÄÅ›µïÕ†π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»∏ƒ‘Ï4(ÄÄÄÄÄÅ°ÖπêπÖëê°›µïÕ†§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î°ÄëÌ…¿πç°Ö…9ÖµïÙÉ
‹Å1ÿ∏ÄëÌ…¿π±ïŸï±ıÄ∞ÄàçÑ’êŸÑ‹à∞Ä¿∏‡‘§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄ»∏‡Ï4(ÄÄÄÄÄÅ±Öâï∞πŸ•Õ•â±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿πÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿π¡ΩÕ•—•Ω∏πÕï–°…¿π‡∞Å…¿π‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—ï……Ö•π!ï•ù°–°…¿π‡∞Å…¿πË§∞Å…¿πË§Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ…¿πÂÖ‹Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°¡Ö…—Ãπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…ÃπÕï–°…¿πÖççΩ’π—%ê∞ÅÏ4(ÄÄÄÄÄÄÄÅù…Ω’¿ËÅ¡Ö…—Ãπù…Ω’¿∞Å±•µâÃËÅ¡Ö…—Ã∞ÅπÖµîËÅ…¿πç°Ö…9Öµî∞Å±ïŸï∞ËÅ…¿π±ïŸï∞∞4(ÄÄÄÄÄÄÄÅ—Ö…ùï—`ËÅ…¿π‡∞Å—Ö…ùï—hËÅ…¿πË∞Å—Ö…ùï—eÖ‹ËÅ…¿πÂÖ‹∞4(ÄÄÄÄÄÄÄÅùÖ•—A°ÖÕîËÅ5Ö—†π…ÖπëΩ¥†§Ä®Äÿ∞Å±ÖÕ—Mïïπ–ËÅ—°•ÃππΩ‹∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅ•òÄ†Ö—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~2@ÄëÌ…¿πç°Ö…9ÖµïÙÄ°1ÿ∏ÄëÌ…¿π±ïŸï±Ù§Å•Õ–Å•∏Å’…Ö±•ÃÅΩπ±•πîëÌ…¿πÈΩπîÄ¸ÅÄÉäLÄëÌ…¿πÈΩπïıÄÄËÄàâÙπÄ∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åm•ê∞Å…¡tÅΩòÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…Ã§ÅÏ4(ÄÄÄÄÄÅ•òÄ†ÖÕïï∏π°ÖÃ°•ê§§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°…¿πù…Ω’¿§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…Ãπëï±ï—î°•ê§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…Ω’π–ÄÙÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…ÃπÕ•ÈîÏ4(ÄÄÄÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…9ÖµïÃÄÙÅl∏∏π—°•Ãπ…ïµΩ—ïA±ÖÂï…ÃπŸÖ±’ïÃ†•tπµÖ¿†°»§ÄÙ¯Å»ππÖµî§Ï4(ÄÅÙ4(4(ÄÄº®®ÅIïµΩ—îµM¡•ï±ï»Å›ï•ç†ÅÈ‘Å•°…ï∏ÅMï…Ÿï»µAΩÕ•—•Ωπï∏Åâï›ïùï∏Ä¨Å1Ö’òµπ•µÖ—•Ω∏∏Ä®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïIïµΩ—ïA±ÖÂï…Ã°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å…¿ÅΩòÅ—°•Ãπ…ïµΩ—ïA±ÖÂï…ÃπŸÖ±’ïÃ†§§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅ…¿πù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ…¿π—Ö…ùï—`Ä¥Å¡ΩÃπ‡Ï4(ÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ…¿π—Ö…ùï—hÄ¥Å¡ΩÃπËÏ4(ÄÄÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅ5Ö—†π°Â¡Ω–°ë‡∞ÅëË§Ï4(ÄÄÄÄÄÅ±ï–ÅÕ¡ïïêÄÙÄ¿Ï4(ÄÄÄÄÄÅ•òÄ°ë•Õ–Ä¯Ä–¿§ÅÏ4(ÄÄÄÄÄÄÄÅ¡ΩÃπ‡ÄÙÅ…¿π—Ö…ùï—`Ï4(ÄÄÄÄÄÄÄÅ¡ΩÃπËÄÙÅ…¿π—Ö…ùï—hÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ë•Õ–Ä¯Ä¿∏¿‡§ÅÏ4(ÄÄÄÄÄÄÄÄººÅi•ï∞Å•∏Å¯ƒ∞»ÅÃÅï……ï•ç°ï∏Ä°â…’òµQÖ≠–§∞ÅQïµ¡ºÅùïëïç≠ï±–4(ÄÄÄÄÄÄÄÅÕ¡ïïêÄÙÅ5Ö—†πµ•∏†‰∞Å5Ö—†πµÖ‡†ƒ∏»∞Åë•Õ–ÄºÄƒ∏»§§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ—ï¿ÄÙÅ5Ö—†πµ•∏°ë•Õ–∞ÅÕ¡ïïêÄ®Åë–§Ï4(ÄÄÄÄÄÄÄÅ¡ΩÃπ‡Ä¨ÙÄ°ë‡ÄºÅë•Õ–§Ä®ÅÕ—ï¿Ï4(ÄÄÄÄÄÄÄÅ¡ΩÃπËÄ¨ÙÄ°ëËÄºÅë•Õ–§Ä®ÅÕ—ï¿Ï4(ÄÄÄÄÄÄÄÅ…¿πù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°ë‡∞ÅëË§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄººÅ	±•ç≠…•ç°—’πúÅ›ï•ç†ÅÖπù±ï•ç°ï∏4(ÄÄÄÄÄÄÄÅ±ï–Åë•ôòÄÙÅ…¿π—Ö…ùï—eÖ‹Ä¥Å…¿πù…Ω’¿π…Ω—Ö—•Ω∏π‰Ï4(ÄÄÄÄÄÄÄÅ›°•±îÄ°ë•ôòÄ¯Å5Ö—†πA$§Åë•ôòÄ¥ÙÅ5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÄÄÅ›°•±îÄ°ë•ôòÄÄµ5Ö—†πA$§Åë•ôòÄ¨ÙÅ5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÄÄÅ…¿πù…Ω’¿π…Ω—Ö—•Ω∏π‰Ä¨ÙÅë•ôòÄ®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äÿ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ¡ΩÃπ‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—°•Ãπù…Ω’πë!ï•ù°—–°¡ΩÃπ‡∞Å¡ΩÃπË∞Å¡ΩÃπ‰Ä¨Äƒ§Ï4(ÄÄÄÄÄÅ…¿πùÖ•—A°ÖÕîÄ¨ÙÅë–Ä®Ä°Õ¡ïïêÄ¯Ä¿∏»Ä¸Ä–Ä¨ÅÕ¡ïïêÄ®Äƒ∏‘ÄËÄ¿§Ï4(ÄÄÄÄÄÅ—°•ÃπÖπ•µÖ—ïÖ•–°…¿π±•µâÃ∞Å…¿πùÖ•—A°ÖÕî∞ÅÕ¡ïïêÄ¯Ä¿∏»Ä¸Ä¿∏‰ÄËÄ¿∏¿‡∞ÅÕ¡ïïêÄ¯Ä‘∏‘Ä¸Ä¿∏‡ÄËÄ¿∏»§Ï4(ÄÄÄÄÄÅ…¿πù…Ω’¿πŸ•Õ•â±îÄÙÄÖ—°•Ãπµïπ’5ΩëîÄòòÄÖ—°•Ãπ¡…ïŸ•ï›5ΩëîÏ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®ÅM—’ôîÄƒ‹ËÅMç°Öëï∏ÅÖ∏Åï•πï¥Å…’¡¡ïπµ•—ù±•ïêÄ°Õ•ç°—âÖ»∞Åµ•–Å,∏µº∏§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅëÖµÖùïAÖ…—Â5ïµâï»†4(ÄÄÄÅµÖ—îËÅÏÅπÖµîËÅÕ—…•πúÏÅ…Ω±îËÅÕ—…•πúÏÅù…Ω’¿ËÅQ!Iπ…Ω’¿ÏÅ°¿ËÅπ’µâï»ÏÅµÖ·!¿ËÅπ’µâï»ÏÅëΩ›πïëUπ—•∞¸ËÅπ’µâï»ÅÙ∞4(ÄÄÄÅëµúËÅπ’µâï»∞4(ÄÄ§ÅÏ4(ÄÄÄÅ•òÄ°µÖ—îπ°¿ÄÙÄ¿ÅÒÅ—°•Ãπµïπ’5Ωëî§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅëïÖ±–ÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê°ëµúÄ®Ä°µÖ—îπ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä¿∏‘‘ÄËÄ¿∏‡§§§Ï4(ÄÄÄÅµÖ—îπ°¿ÄÙÅ5Ö—†πµÖ‡†¿∞ÅµÖ—îπ°¿Ä¥ÅëïÖ±–§Ï4(ÄÄÄÅ—°•Ãπô±ΩÖ—–°µÖ—îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏‘∞Ä¿§§∞ÅÄ¥ëÌëïÖ±—ıÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°µÖ—îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏Ã∞Ä¿§§∞Äàçê‡–ÃÕÑà∞Äƒ¿∞Ä»∏ÿ§Ï4(ÄÄÄÅ•òÄ°µÖ—îπ°¿ÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÅµÖ—îπëΩ›πïëUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä‰Ï4(ÄÄÄÄÄÅµÖ—îπù…Ω’¿π…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏Ã‘Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~J ÄëÌµÖ—îππÖµïÙÄ†ëÌµÖ—îπ…Ω±ïÙ∞ÅÕ•µ’±•ï…–§Å•Õ–ÅùïôÖ±±ï∏ÉäLÅÕ—ï°–Å•∏Ä‰ÅÃÅ›•ïëï»ÅÖ’òÖÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°µÖ—îππÖµî∞Äâ%ç†Åâ•∏ÅëΩ›∏ÉäòÅùïâ–Åµ•»Åï•πï∏Å5Ωµïπ–Ñà∞Äâ…’¡¡îà§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄƒ‹ËÅ…’¡¡ï∏µ-$ÉäLÅ5Ö—ïÃÅØëµ¡ôï∏ÅÖ≠—•ÿÅµ•–ÅÕ—Ö—–Å…’µÈ’Õ—ï°ï∏Ë4(ÄÄÄ®ÅQÖπ¨Å≥ë’ô–ÅÈ’¥ÅÕ”ë…≠Õ—ï∏Åïùπï»Å’πêÅ£ë±–Å¡ï»ÅM¡Ω—–Åë•îÅùù…º∞ÅAL4(ÄÄÄ®ÅôΩ≠’ÕÕ•ï…–ÅëëÃΩπ•ïë…•ùïÃÅ1ïâï∏∞Å!ï•±ï…•∏Å°ï•±–ÅM¡•ï±ï»Å’πêÅ5Ö—ïÃ∞4(ÄÄÄ®ÅÖ±±îÅ›ï•ç°ï∏Å]Ö…πÈΩπï∏ÅÖ’Ã∞Å°Ö±—ï∏ÅIΩ±±ï∏µâÕ—Öπê∞ÅÕ—…Öôï∏Å’¥Åëï∏4(ÄÄÄ®Åïùπï»Å’πêÅôΩ±ùï∏Åëï¥ÅM¡•ï±ï»ÅÈ›•Õç°ï∏Åëï∏Å/ëµ¡ôï∏∏Å•±–Å•∏Å’πùïΩ∏∞4(ÄÄÄ®ÅIÖ•ê∞Å…ïπÑ∞Å◊}ïπ¡ΩÕ—ï∏µI’Õ†Å’πêÅâï§Å]ï±—âΩÕÕï∏∏4(ÄÄÄ®º4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ»»ËÅç°—îÅ]ïùô•πë’πúÄ°®§ÅõÒ»Å…’¡¡ï∏µ5Ö—ïÃΩ9AÃ∏4(ÄÄÄ®ÅYΩ…°ï»ÅùÖàÅïÃÅπ’»Åï•πï∏Åï•πÈï±πï∏ÅUµ›ïúµ]ïù¡’π≠–Å’¥Åë•îÅªëç°Õ—î4(ÄÄÄ®Å]Öπëïç≠îÉäLÅ•¥ÅIÖ•êÄ°Kë’µî∞Å-Ω……•ëΩ…î∞ÅSÒ…ï∏§Å°•πùï∏Åë•îÅ5Ö—ïÃÅëÖµ•–4(ÄÄÄ®Å—…Ω—Èëï¥ÅÖ∏Åëï»Å]ÖπêÅ’πêÅ’µ±•ïôï∏ÅÕ•îÅπ•ç°–∏Å)ï—È–Å›•…êÅï•∏ÅIÖÕ—ï»4(ÄÄÄ®Ä†¿∞‡Å¥§ÉÒâï»ÅÖ±±îÅ-Ω±±•Õ•Ωπï∏Ωïãë’ëîµ…’πë…•ÕÕîÅùï±ïù–Å’πêÅëï»4(ÄÄÄ®ÅØÒ…ÈïÕ—îÅô…ï•îÅ]ïúÅùïÕ’ç°–ÉäLÅ’¥Å_ëπëîÅ°ï…’¥Å’πêÅë’…ç†ÅSÒ…ï∏º4(ÄÄÄ®ÉYôôπ’πùï∏Å°•πë’…ç†∏ÅKÒç≠ùÖâîËÅ]ïù¡’π≠—îÅΩëï»Åπ’±∞Ä°≠ï•∏Å]ïú§∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅπÖŸ•πëAÖ—†°ô…Ω¥ËÅQ!IπYïç—Ω»Ã∞ÅùΩÖ∞ËÅQ!IπYïç—Ω»Ã§ËÅÏÅ‡ËÅπ’µâï»ÏÅËËÅπ’µâï»ÅımtÅÅπ’±∞ÅÏ4(ÄÄÄÅçΩπÕ–Åçï±∞ÄÙÄ¿∏‡Ï4(ÄÄÄÅçΩπÕ–ÅµÖ…ù•∏ÄÙÄ¿∏Ã‡Ï4(ÄÄÄÅçΩπÕ–Å¡ÖêÄÙÄƒ‹Ï4(ÄÄÄÅçΩπÕ–Åµ•π`ÄÙÅ5Ö—†πµ•∏°ô…Ω¥π‡∞ÅùΩÖ∞π‡§Ä¥Å¡ÖêÏ4(ÄÄÄÅçΩπÕ–ÅµÖ·`ÄÙÅ5Ö—†πµÖ‡°ô…Ω¥π‡∞ÅùΩÖ∞π‡§Ä¨Å¡ÖêÏ4(ÄÄÄÅçΩπÕ–Åµ•πhÄÙÅ5Ö—†πµ•∏°ô…Ω¥πË∞ÅùΩÖ∞πË§Ä¥Å¡ÖêÏ4(ÄÄÄÅçΩπÕ–ÅµÖ·hÄÙÅ5Ö—†πµÖ‡°ô…Ω¥πË∞ÅùΩÖ∞πË§Ä¨Å¡ÖêÏ4(ÄÄÄÅçΩπÕ–Å\ÄÙÅ5Ö—†πçï•∞†°µÖ·`Ä¥Åµ•π`§ÄºÅçï±∞§Ï4(ÄÄÄÅçΩπÕ–Å ÄÙÅ5Ö—†πçï•∞†°µÖ·hÄ¥Åµ•πh§ÄºÅçï±∞§Ï4(ÄÄÄÅ•òÄ°\Ä¯Äƒ‘¿ÅÒÅ Ä¯Äƒ‘¿ÅÒÅ\ÄÄ»ÅÒÅ ÄÄ»§Å…ï—’…∏Åπ’±∞Ï4(ÄÄÄÅçΩπÕ–Åâ±Ωç≠ïêÄÙÅπï‹ÅU•π–·……Ö‰°\Ä®Å §Ï4(ÄÄÄÅçΩπÕ–Åçï±±ïπ—ï»ÄÙÄ°§ËÅπ’µâï»∞Å®ËÅπ’µâï»§ËÅmπ’µâï»∞Åπ’µâï…tÄÙ¯Ål4(ÄÄÄÄÄÅµ•π`Ä¨Ä°§Ä¨Ä¿∏‘§Ä®Åçï±∞∞4(ÄÄÄÄÄÅµ•πhÄ¨Ä°®Ä¨Ä¿∏‘§Ä®Åçï±∞∞4(ÄÄÄÅtÏ4(ÄÄÄÄººÅ!•πëï…π•ÕÕîÅ•πÃÅIÖÕ—ï»Å…ÖÕ—ï…∏Ä°π’»Åë•îÅ•¥ÅM’ç°âï…ï•ç†§4(ÄÄÄÅçΩπÕ–Å…ÖÕ—ï…	Ω‡ÄÙÄ°ç‡ËÅπ’µâï»∞ÅçËËÅπ’µâï»∞Å°‹ËÅπ’µâï»∞Å°êËÅπ’µâï»∞Å…Ω–ËÅπ’µâï»§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ïÖç†ÄÙÅ5Ö—†π°Â¡Ω–°°‹∞Å°ê§Ä¨ÅµÖ…ù•∏Ï4(ÄÄÄÄÄÅçΩπÕ–Å§¿ÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πô±ΩΩ»†°ç‡Ä¥Å…ïÖç†Ä¥Åµ•π`§ÄºÅçï±∞§§Ï4(ÄÄÄÄÄÅçΩπÕ–Å§ƒÄÙÅ5Ö—†πµ•∏°\Ä¥Äƒ∞Å5Ö—†πô±ΩΩ»†°ç‡Ä¨Å…ïÖç†Ä¥Åµ•π`§ÄºÅçï±∞§§Ï4(ÄÄÄÄÄÅçΩπÕ–Å®¿ÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πô±ΩΩ»†°çËÄ¥Å…ïÖç†Ä¥Åµ•πh§ÄºÅçï±∞§§Ï4(ÄÄÄÄÄÅçΩπÕ–Å®ƒÄÙÅ5Ö—†πµ•∏° Ä¥Äƒ∞Å5Ö—†πô±ΩΩ»†°çËÄ¨Å…ïÖç†Ä¥Åµ•πh§ÄºÅçï±∞§§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅçΩÃÄÙÅ5Ö—†πçΩÃ°…Ω–§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕ•∏ÄÙÅ5Ö—†πÕ•∏°…Ω–§Ï4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å®ÄÙÅ®¿ÏÅ®ÄÙÅ®ƒÏÅ®¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ§¿ÏÅ§ÄÙÅ§ƒÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°â±Ωç≠ïëm®Ä®Å\Ä¨Å•t§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åm›‡∞Å›ÈtÄÙÅçï±±ïπ—ï»°§∞Å®§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ›‡Ä¥Åç‡Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ›ËÄ¥ÅçËÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±‡ÄÙÅë‡Ä®ÅçΩÃÄ¥ÅëËÄ®ÅÕ•∏Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±ËÄÙÅë‡Ä®ÅÕ•∏Ä¨ÅëËÄ®ÅçΩÃÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°5Ö—†πÖâÃ°±‡§ÄÙÅ°‹Ä¨ÅµÖ…ù•∏ÄòòÅ5Ö—†πÖâÃ°±Ë§ÄÙÅ°êÄ¨ÅµÖ…ù•∏§Åâ±Ωç≠ïëm®Ä®Å\Ä¨Å•tÄÙÄƒÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•ÃπçΩ±±•ëï…Ã§ÅÏ4(ÄÄÄÄÄÅ•òÄ°åπÖç—•ŸîÄòòÄÖåπÖç—•Ÿî†§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ•òÄ†°åπ—Ω¿Ä¸¸Å%πô•π•—‰§ÄÅô…Ω¥π‰Ä¨Ä¿∏‰§ÅçΩπ—•π’îÏÄººÅπ•ïë…•úËÅëÀÒâï…Õ—ï•ùï∏4(ÄÄÄÄÄÅçΩπÕ–Å…ïÖç†ÄÙÄ°åπ≠•πêÄÙÙÙÄâç•…ç±îàÄ¸Ååπ»ÄËÅ5Ö—†π°Â¡Ω–°åπ°‹∞Ååπ°ê§§Ä¨ÅµÖ…ù•∏Ï4(ÄÄÄÄÄÅ•òÄ°åπ‡Ä¨Å…ïÖç†ÄÅµ•π`ÅÒÅåπ‡Ä¥Å…ïÖç†Ä¯ÅµÖ·`ÅÒÅåπËÄ¨Å…ïÖç†ÄÅµ•πhÅÒÅåπËÄ¥Å…ïÖç†Ä¯ÅµÖ·h§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ•òÄ°åπ≠•πêÄÙÙÙÄâç•…ç±îà§Å…ÖÕ—ï…	Ω‡°åπ‡∞ÅåπË∞Ååπ»∞Ååπ»∞Ä¿§Ï4(ÄÄÄÄÄÅï±ÕîÅ…ÖÕ—ï…	Ω‡°åπ‡∞ÅåπË∞Ååπ°‹∞Ååπ°ê∞Ååπ…Ω–§Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅàÅΩòÅ—°•Ãπâ’•±ë•πùΩΩ—¡…•π—Ã§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ïÖç†ÄÙÅ5Ö—†πµÖ‡°àπ°‹∞Åàπ°ê§Ä¨ÅµÖ…ù•∏Ä¨Ä»Ï4(ÄÄÄÄÄÅ•òÄ°àπ‡Ä¨Å…ïÖç†ÄÅµ•π`ÅÒÅàπ‡Ä¥Å…ïÖç†Ä¯ÅµÖ·`ÅÒÅàπËÄ¨Å…ïÖç†ÄÅµ•πhÅÒÅàπËÄ¥Å…ïÖç†Ä¯ÅµÖ·h§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄººÅ…’πë…•ÕÃÅπ’»ÅÖ±ÃÅ!•πëï…π•Ã∞Å›ïπ∏Åï»Åπ•ç°–Åëï»Åi•ï±…Ö’¥Å•Õ–Ë4(ÄÄÄÄÄÄººÅSÒ…ï∏ÅÕ•πêÅ•∏Åëï∏Å]Öπêµ-Ω±±•Õ•Ωπï∏ÅΩôôï∏∞Åëï»Å…’πë…•ÕÃÅﬂÒ…ëî4(ÄÄÄÄÄÄººÅÕ•îÅÕç°±•ó}ï∏ÉäLÅëïÕ°Ö±àÅπ’»ÅÖ◊}ï…°Ö±àÅŸΩ∏Å%πÕ—ÖπÈï∏ÅÖπ›ïπëï∏∏4(ÄÄÄÄÄÅ•òÄ°ô…Ω¥π‡ÄÙÅ%9MQ9}`§Å…ÖÕ—ï…	Ω‡°àπ‡∞ÅàπË∞Åàπ°‹∞Åàπ°ê∞Åàπ…Ω–§Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å—Ωï±∞ÄÙÄ°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»§ËÅmπ’µâï»∞Åπ’µâï…tÄÙ¯Ål4(ÄÄÄÄÄÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏°\Ä¥Äƒ∞Å5Ö—†πô±ΩΩ»†°‡Ä¥Åµ•π`§ÄºÅçï±∞§§§∞4(ÄÄÄÄÄÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏° Ä¥Äƒ∞Å5Ö—†πô±ΩΩ»†°ËÄ¥Åµ•πh§ÄºÅçï±∞§§§∞4(ÄÄÄÅtÏ4(ÄÄÄÅçΩπÕ–ÅπïÖ…ïÕ—…ïîÄÙÄ°ç§ËÅπ’µâï»∞Åç®ËÅπ’µâï»§ËÅmπ’µâï»∞Åπ’µâï…tÅÅπ’±∞ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ•òÄ†Öâ±Ωç≠ïëmç®Ä®Å\Ä¨Åç•t§Å…ï—’…∏Åmç§∞Åç©tÏ4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å»ÄÙÄƒÏÅ»ÄÙÄƒ–ÏÅ»¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Åë®ÄÙÄµ»ÏÅë®ÄÙÅ»ÏÅë®¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Åë§ÄÙÄµ»ÏÅë§ÄÙÅ»ÏÅë§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°5Ö—†πµÖ‡°5Ö—†πÖâÃ°ë§§∞Å5Ö—†πÖâÃ°ë®§§ÄÑÙÙÅ»§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å§ÄÙÅç§Ä¨Åë§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å®ÄÙÅç®Ä¨Åë®Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°§ÄÄ¿ÅÒÅ®ÄÄ¿ÅÒÅ§Ä¯ÙÅ\ÅÒÅ®Ä¯ÙÅ §ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†Öâ±Ωç≠ïëm®Ä®Å\Ä¨Å•t§Å…ï—’…∏Åm§∞Å©tÏ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ…ï—’…∏Åπ’±∞Ï4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–ÅÕ—Ö…—ï±∞ÄÙÅπïÖ…ïÕ—…ïî†∏∏π—Ωï±∞°ô…Ω¥π‡∞Åô…Ω¥πË§§Ï4(ÄÄÄÅçΩπÕ–ÅùΩÖ±ï±∞ÄÙÅπïÖ…ïÕ—…ïî†∏∏π—Ωï±∞°ùΩÖ∞π‡∞ÅùΩÖ∞πË§§Ï4(ÄÄÄÅ•òÄ†ÖÕ—Ö…—ï±∞ÅÒÄÖùΩÖ±ï±∞§Å…ï—’…∏Åπ’±∞Ï4(ÄÄÄÅçΩπÕ–ÅmÕ§∞ÅÕ©tÄÙÅÕ—Ö…—ï±∞Ï4(ÄÄÄÅçΩπÕ–Åmù§∞Åù©tÄÙÅùΩÖ±ï±∞Ï4(ÄÄÄÅçΩπÕ–ÅÕ—Ö…—%ë‡ÄÙÅÕ®Ä®Å\Ä¨ÅÕ§Ï4(ÄÄÄÅçΩπÕ–ÅùΩÖ±%ë‡ÄÙÅù®Ä®Å\Ä¨Åù§Ï4(ÄÄÄÄººÅ®Åµ•–Åâ•ªë…ï¥Å!ïÖ¿4(ÄÄÄÅçΩπÕ–ÅùMçΩ…îÄÙÅπï‹Å±ΩÖ–ÿ—……Ö‰°\Ä®Å §πô•±∞°%πô•π•—‰§Ï4(ÄÄÄÅçΩπÕ–ÅçÖµï…Ω¥ÄÙÅπï‹Å%π–Ã………Ö‰°\Ä®Å §πô•±∞†¥ƒ§Ï4(ÄÄÄÅçΩπÕ–Åç±ΩÕïêÄÙÅπï‹ÅU•π–·……Ö‰°\Ä®Å §Ï4(ÄÄÄÅçΩπÕ–Å°ïÖ¡%ë‡ËÅπ’µâï…mtÄÙÅmtÏ4(ÄÄÄÅçΩπÕ–Å°ïÖ¡ËÅπ’µâï…mtÄÙÅmtÏ4(ÄÄÄÅçΩπÕ–Å°ïÖ¡A’Õ†ÄÙÄ°•ë‡ËÅπ’µâï»∞ÅòËÅπ’µâï»§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ°ïÖ¡%ë‡π¡’Õ†°•ë‡§Ï4(ÄÄÄÄÄÅ°ïÖ¡π¡’Õ†°ò§Ï4(ÄÄÄÄÄÅ±ï–Å§ÄÙÅ°ïÖ¡%ë‡π±ïπù—†Ä¥ÄƒÏ4(ÄÄÄÄÄÅ›°•±îÄ°§Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡Ö…ïπ–ÄÙÄ°§Ä¥Äƒ§Ä¯¯ÄƒÏ4(ÄÄÄÄÄÄÄÅ•òÄ†°°ïÖ¡m¡Ö…ïπ—tÄ¸¸Å%πô•π•—‰§ÄÙÄ°°ïÖ¡m•tÄ¸¸Å%πô•π•—‰§§Åâ…ïÖ¨Ï4(ÄÄÄÄÄÄÄÅm°ïÖ¡%ë·m¡Ö…ïπ—t∞Å°ïÖ¡%ë·m•utÄÙÅm°ïÖ¡%ë·m•tÑ∞Å°ïÖ¡%ë·m¡Ö…ïπ—tÖtÏ4(ÄÄÄÄÄÄÄÅm°ïÖ¡m¡Ö…ïπ—t∞Å°ïÖ¡m•utÄÙÅm°ïÖ¡m•tÑ∞Å°ïÖ¡m¡Ö…ïπ—tÖtÏ4(ÄÄÄÄÄÄÄÅ§ÄÙÅ¡Ö…ïπ–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–Å°ïÖ¡AΩ¿ÄÙÄ†§ËÅπ’µâï»ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å—Ω¿ÄÙÅ°ïÖ¡%ë·l¡tÑÏ4(ÄÄÄÄÄÅçΩπÕ–Å±ÖÕ—%ë‡ÄÙÅ°ïÖ¡%ë‡π¡Ω¿†§ÑÏ4(ÄÄÄÄÄÅçΩπÕ–Å±ÖÕ—ÄÙÅ°ïÖ¡π¡Ω¿†§ÑÏ4(ÄÄÄÄÄÅ•òÄ°°ïÖ¡%ë‡π±ïπù—†Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅ°ïÖ¡%ë·l¡tÄÙÅ±ÖÕ—%ë‡Ï4(ÄÄÄÄÄÄÄÅ°ïÖ¡l¡tÄÙÅ±ÖÕ—Ï4(ÄÄÄÄÄÄÄÅ±ï–Å§ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä†ÏÏ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å∞ÄÙÅ§Ä®Ä»Ä¨ÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅ∞Ä¨ÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅ±ï–ÅÕµÖ±±ïÕ–ÄÙÅ§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°∞ÄÅ°ïÖ¡%ë‡π±ïπù—†ÄòòÄ°°ïÖ¡m±tÄ¸¸Å%πô•π•—‰§ÄÄ°°ïÖ¡mÕµÖ±±ïÕ—tÄ¸¸Å%πô•π•—‰§§ÅÕµÖ±±ïÕ–ÄÙÅ∞Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°»ÄÅ°ïÖ¡%ë‡π±ïπù—†ÄòòÄ°°ïÖ¡m…tÄ¸¸Å%πô•π•—‰§ÄÄ°°ïÖ¡mÕµÖ±±ïÕ—tÄ¸¸Å%πô•π•—‰§§ÅÕµÖ±±ïÕ–ÄÙÅ»Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ÕµÖ±±ïÕ–ÄÙÙÙÅ§§Åâ…ïÖ¨Ï4(ÄÄÄÄÄÄÄÄÄÅm°ïÖ¡%ë·mÕµÖ±±ïÕ—t∞Å°ïÖ¡%ë·m•utÄÙÅm°ïÖ¡%ë·m•tÑ∞Å°ïÖ¡%ë·mÕµÖ±±ïÕ—tÖtÏ4(ÄÄÄÄÄÄÄÄÄÅm°ïÖ¡mÕµÖ±±ïÕ—t∞Å°ïÖ¡m•utÄÙÅm°ïÖ¡m•tÑ∞Å°ïÖ¡mÕµÖ±±ïÕ—tÖtÏ4(ÄÄÄÄÄÄÄÄÄÅ§ÄÙÅÕµÖ±±ïÕ–Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ…ï—’…∏Å—Ω¿Ï4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–Å°ï’…•Õ—•åÄÙÄ°§ËÅπ’µâï»∞Å®ËÅπ’µâï»§ÄÙ¯Å5Ö—†π°Â¡Ω–°§Ä¥Åù§∞Å®Ä¥Åù®§Ï4(ÄÄÄÅùMçΩ…ïmÕ—Ö…—%ë·tÄÙÄ¿Ï4(ÄÄÄÅ°ïÖ¡A’Õ†°Õ—Ö…—%ë‡∞Å°ï’…•Õ—•å°Õ§∞ÅÕ®§§Ï4(ÄÄÄÅ±ï–ÅôΩ’πêÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ±ï–Åù’Ö…êÄÙÄ¿Ï4(ÄÄÄÅ›°•±îÄ°°ïÖ¡%ë‡π±ïπù—†Ä¯Ä¿ÄòòÅù’Ö…ê¨¨ÄÅ\Ä®Å Ä®Ä»§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åç’»ÄÙÅ°ïÖ¡AΩ¿†§Ï4(ÄÄÄÄÄÅ•òÄ°ç’»ÄÙÙÙÅùΩÖ±%ë‡§ÅÏÅôΩ’πêÄÙÅ—…’îÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÅ•òÄ°ç±ΩÕïëmç’…t§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅç±ΩÕïëmç’…tÄÙÄƒÏ4(ÄÄÄÄÄÅçΩπÕ–Åç§ÄÙÅç’»ÄîÅ\Ï4(ÄÄÄÄÄÅçΩπÕ–Åç®ÄÙÅ5Ö—†πô±ΩΩ»°ç’»ÄºÅ\§Ï4(ÄÄÄÄÄÅôΩ»Ä°±ï–Åë®ÄÙÄ¥ƒÏÅë®ÄÙÄƒÏÅë®¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Åë§ÄÙÄ¥ƒÏÅë§ÄÙÄƒÏÅë§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ë§ÄÙÙÙÄ¿ÄòòÅë®ÄÙÙÙÄ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åπ§ÄÙÅç§Ä¨Åë§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åπ®ÄÙÅç®Ä¨Åë®Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°π§ÄÄ¿ÅÒÅπ®ÄÄ¿ÅÒÅπ§Ä¯ÙÅ\ÅÒÅπ®Ä¯ÙÅ §ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åπ%ë‡ÄÙÅπ®Ä®Å\Ä¨Åπ§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°â±Ωç≠ïëmπ%ë·tÅÒÅç±ΩÕïëmπ%ë·t§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄººÅ•ÖùΩπÖ±îÅπ’»∞Å›ïπ∏Åâï•ëîÅ=…—°ΩùΩπÖ±ï∏Åô…ï§ÅÕ•πêÄ°≠ï•∏4(ÄÄÄÄÄÄÄÄÄÄººÅ’…ç°Õç°πï•ëï∏ÅŸΩ∏Å]Öπëïç≠ï∏§4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ë§ÄÑÙÙÄ¿ÄòòÅë®ÄÑÙÙÄ¿ÄòòÄ°â±Ωç≠ïëmç®Ä®Å\Ä¨Åπ•tÅÒÅâ±Ωç≠ïëmπ®Ä®Å\Ä¨Åç•t§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ—ï¿ÄÙÅë§ÄÑÙÙÄ¿ÄòòÅë®ÄÑÙÙÄ¿Ä¸Å5Ö—†πMEIP»ÄËÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å—ïπ—Ö—•ŸîÄÙÄ°ùMçΩ…ïmç’…tÄ¸¸Å%πô•π•—‰§Ä¨ÅÕ—ï¿Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—ïπ—Ö—•ŸîÄÄ°ùMçΩ…ïmπ%ë·tÄ¸¸Å%πô•π•—‰§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅùMçΩ…ïmπ%ë·tÄÙÅ—ïπ—Ö—•ŸîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçÖµï…Ωµmπ%ë·tÄÙÅç’»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ°ïÖ¡A’Õ†°π%ë‡∞Å—ïπ—Ö—•ŸîÄ¨Å°ï’…•Õ—•å°π§∞Åπ®§§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†ÖôΩ’πê§Å…ï—’…∏Åπ’±∞Ï4(ÄÄÄÄººÅ]ïúÅÈ’ÀÒç≠Ÿï…ôΩ±ùï∏Å’πêÅù≥ë——ï∏Ä°π’»ÅI•ç°—’πùÕ›ïç°Õï∞Åâï°Ö±—ï∏§4(ÄÄÄÅçΩπÕ–Åçï±±ÃËÅmπ’µâï»∞Åπ’µâï…umtÄÙÅmtÏ4(ÄÄÄÅ±ï–Åç’»ÄÙÅùΩÖ±%ë‡Ï4(ÄÄÄÅ›°•±îÄ°ç’»ÄÑÙÙÄ¥ƒ§ÅÏ4(ÄÄÄÄÄÅçï±±Ãπ¡’Õ†°mç’»ÄîÅ\∞Å5Ö—†πô±ΩΩ»°ç’»ÄºÅ\•t§Ï4(ÄÄÄÄÄÅ•òÄ°ç’»ÄÙÙÙÅÕ—Ö…—%ë‡§Åâ…ïÖ¨Ï4(ÄÄÄÄÄÅç’»ÄÙÅçÖµï…Ωµmç’…tÄ¸¸Ä¥ƒÏ4(ÄÄÄÅÙ4(ÄÄÄÅçï±±Ãπ…ïŸï…Õî†§Ï4(ÄÄÄÅçΩπÕ–Å¡Ω•π—ÃËÅÏÅ‡ËÅπ’µâï»ÏÅËËÅπ’µâï»ÅımtÄÙÅmtÏ4(ÄÄÄÅôΩ»Ä°±ï–Å¨ÄÙÄƒÏÅ¨ÄÅçï±±Ãπ±ïπù—†ÏÅ¨¨¨§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡…ïÿÄÙÅçï±±Õm¨Ä¥Ä≈tÑÏ4(ÄÄÄÄÄÅçΩπÕ–Å°ï…îÄÙÅçï±±Õm≠tÑÏ4(ÄÄÄÄÄÅçΩπÕ–Åπï·–ÄÙÅçï±±Õm¨Ä¨Ä≈tÏ4(ÄÄÄÄÄÅçΩπÕ–Åë•…°ÖπùïêÄÙÄÖπï·–ÅÒ4(ÄÄÄÄÄÄÄÅ5Ö—†πÕ•ù∏°°ï…ïl¡tÄ¥Å¡…ïŸl¡t§ÄÑÙÙÅ5Ö—†πÕ•ù∏°πï·—l¡tÄ¥Å°ï…ïl¡t§ÅÒ4(ÄÄÄÄÄÄÄÅ5Ö—†πÕ•ù∏°°ï…ïl≈tÄ¥Å¡…ïŸl≈t§ÄÑÙÙÅ5Ö—†πÕ•ù∏°πï·—l≈tÄ¥Å°ï…ïl≈t§Ï4(ÄÄÄÄÄÅ•òÄ°ë•…°ÖπùïêÅÒÅ¨ÄÙÙÙÅçï±±Ãπ±ïπù—†Ä¥Äƒ§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åm›‡∞Å›ÈtÄÙÅçï±±ïπ—ï»°°ï…ïl¡t∞Å°ï…ïl≈t§Ï4(ÄÄÄÄÄÄÄÅ¡Ω•π—Ãπ¡’Õ†°ÏÅ‡ËÅ›‡∞ÅËËÅ›ËÅÙ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ¡Ω•π—Ãπ¡’Õ†°ÏÅ‡ËÅùΩÖ∞π‡∞ÅËËÅùΩÖ∞πËÅÙ§Ï4(ÄÄÄÅ…ï—’…∏Å¡Ω•π—ÃÏ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïAÖ…—‰°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ¡Ö…—‰π±ïπù—†ÄÙÙÙÄ¿§ÅÏÅ—°•Ãπ¡Ö…—Â!’êÄÙÅmtÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅçΩπÕ–Å•π%πÕ—ÖπçîÄÙÅ—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÄÑÖ—°•ÃπΩ’—¡ΩÕ–ÅÒÄÑÖ—°•ÃπÖ…ïπÖM—Ö—îÅÒÅ—°•Ãπ›Ö…ç—•ŸîÏ4(ÄÄÄÄººÅ-Öµ¡ôõë°•ùîÅïùπï»ËÅÖ±±ïÃ∞Å›ÖÃÅëï∏ÅM¡•ï±ï»Ωë•îÅ…’¡¡îÅâïë…Ω°–ÅΩëï»4(ÄÄÄÄººÅ•∏Åï•πï»Å%πÕ—ÖπËÅ•∏Åëï»Å;ë°îÅÕ—ï°–Ä°π•ç°–Åπ’»ÅÕ—Ö—îÙâç°ÖÕîà§∏4(ÄÄÄÅçΩπÕ–ÅôΩïÃÄÙÅ—°•Ãπµïπ’5ΩëîÅÒÅ—°•ÃπÕ—Ö—îπ°¿ÄÙÄ¿Ä¸ÅmtÄËÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâëïÖêàÅÒÅîπë’ï∞§Å…ï—’…∏ÅôÖ±ÕîÏ4(ÄÄÄÄÄÅçΩπÕ–ÅëA±ÖÂï»ÄÙÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§Ï4(ÄÄÄÄÄÅ•òÄ°ëA±ÖÂï»Ä¯Ä–‡§Å…ï—’…∏ÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâç°ÖÕîàÅÒÅîπ°¿ÄÅîπµÖ·!¿§Å…ï—’…∏Å—…’îÏ4(ÄÄÄÄÄÅ•òÄ°•π%πÕ—ÖπçîÄòòÄ°îπë’πùïΩπ%êÅÒÅîπ…Ö•ë	ΩÕÃÅÒÅîπ…Ö•ëQ…ÖÕ†ÅÒÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ’—¡ΩÕ–àÅÒÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâÖ…ïπÑàÅÒÅîπ›Ö»§§Å…ï—’…∏ÅëA±ÖÂï»ÄÄ–¿Ï4(ÄÄÄÄÄÅ•òÄ°îπ›Ω…±ë	ΩÕÕ%ê§Å…ï—’…∏ÅëA±ÖÂï»ÄÄ–»Ï4(ÄÄÄÄÄÅ…ï—’…∏ÅôÖ±ÕîÏ4(ÄÄÄÅÙ§Ï4(ÄÄÄÅçΩπÕ–Å…Öπùïë=òÄÙÄ°¥ËÅÏÅ›ïÖ¡Ω∏¸ËÅ]ïÖ¡Ωπ%êÅÙ§ÄÙ¯4(ÄÄÄÄÄÅ¥π›ïÖ¡Ω∏ÄÙÙÙÄââΩùï∏àÅÒÅ¥π›ïÖ¡Ω∏ÄÙÙÙÄâôï’ï…Õ—ÖààÅÒÅ¥π›ïÖ¡Ω∏ÄÙÙÙÄâ±ïâïπÕÕ—ÖààÅÒ4(ÄÄÄÄÄÅ¥π›ïÖ¡Ω∏ÄÙÙÙÄâï•ÕÕ—’±¡ï∏àÅÒÅ¥π›ïÖ¡Ω∏ÄÙÙÙÄâ±ïï…ïπ°ÖπëÕç°’†àÅÒÅ¥π›ïÖ¡Ω∏ÄÙÙÙÄâµ’Õ≠ï—îàÏ4(ÄÄÄÅ—°•Ãπ¡Ö…—‰πôΩ…Öç††°¥∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅ¥πù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄººÅ,∏µº∏ËÅ±•ïùï∏Åâ±ï•âï∏∞ÅëÖπ∏Åµ•–Å°Ö±âï¥Å1ïâï∏ÅÖ’ôÕ—ï°ï∏4(ÄÄÄÄÄÅ•òÄ°¥π°¿ÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ†°¥πëΩ›πïëUπ—•∞Ä¸¸Ä¿§ÄÙÅ—°•ÃππΩ‹§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¥π°¿ÄÙÅ5Ö—†π…Ω’πê°¥πµÖ·!¿Ä®Ä¿∏‘‘§Ï4(ÄÄÄÄÄÄÄÄÄÅ¥πù…Ω’¿π…Ω—Ö—•Ω∏π‡ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπçΩ¡‰°¿§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†ƒ∏‘∞Ä¿∞Äƒ∏‘§§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§∞ÄàçÑ’êŸÑ‹à∞Ä»–∞ÄÃ§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°¥ππÖµî∞Äâ]•ïëï»ÅëÑÑÅ]ï•—ï»Åùï°–ùÃÑà∞Äâ…’¡¡îà§Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ¥πçêÄ¥ÙÅë–Ï4(ÄÄÄÄÄÅ¥π°ïÖ±êÄ¥ÙÅë–Ï4(ÄÄÄÄÄÅ¥π—Ö’π—êÄÙÄ°¥π—Ö’π—êÄ¸¸Ä¿§Ä¥Åë–Ï4(ÄÄÄÄÄÅ•òÄ°¥πÕ—…ÖôïMïïêÄÙÙÙÅ’πëïô•πïê§Å¥πÕ—…ÖôïMïïêÄÙÅ5Ö—†π…ÖπëΩ¥†§Ä®Å5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÄººÅi•ï∞Åﬂë°±ï∏ÄºÅ°Ö±—ï∏Ä°IΩ±±ï∏µ1Ωù•¨§4(ÄÄÄÄÄÅ•òÄ†Ö¥π—Ö…ùï–ÅÒÅ¥π—Ö…ùï–πÕ—Ö—îÄÙÙÙÄâëïÖêàÅÒÄÖôΩïÃπ•πç±’ëïÃ°¥π—Ö…ùï–§§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕΩ…—ïêÄÙÅl∏∏πôΩïÕtπÕΩ…–†°Ñ∞Åà§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°¥π…Ω±îÄÙÙÙÄâQÖπ¨à§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅâΩÕÕ•ôòÄÙÅ9’µâï»°—°•Ãπ•Õ	ΩÕÕ1•≠î°à§§Ä¥Å9’µâï»°—°•Ãπ•Õ	ΩÕÕ1•≠î°Ñ§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°âΩÕÕ•ôòÄÑÙÙÄ¿§Å…ï—’…∏ÅâΩÕÕ•ôòÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ…ï—’…∏ÅÑπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§Ä¥Åàπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°¥π…Ω±îÄÙÙÙÄâALà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖëë•ôòÄÙÅ9’µâï»°—°•Ãπ•Õ	ΩÕÕ1•≠î°Ñ§§Ä¥Å9’µâï»°—°•Ãπ•Õ	ΩÕÕ1•≠î°à§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°Öëë•ôòÄÑÙÙÄ¿§Å…ï—’…∏ÅÖëë•ôòÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ…ï—’…∏ÅÑπ°¿ÄºÅÑπµÖ·!¿Ä¥Åàπ°¿ÄºÅàπµÖ·!¿Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ…ï—’…∏ÅÑπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¡ΩÃ§Ä¥Åàπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¡ΩÃ§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅ¥π—Ö…ùï–ÄÙÅÕΩ…—ïël¡tÄ¸¸Åπ’±∞Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅi•ï∞Å°•π—ï»Åï•πï»Å]ÖπêÅ’πêÅï•∏ÅÕ•ç°—âÖ…ïÃÅi•ï∞ÅëÑ¸ÅM•ç°—âÖ…ïÃÅπï°µï∏∞4(ÄÄÄÄÄÄººÅÕ—Ö—–ÅÖ∏Åëï»Å]ÖπêÅÈ‘Å≠±ïâï∏Ä°πù…•ôòÅùï°–Åπ’»Åµ•–ÅM•ç°—±•π•î§∏4(ÄÄÄÄÄÅ•òÄ°¥π—Ö…ùï–ÄòòÅôΩïÃπ±ïπù—†Ä¯Äƒ§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅïÂîÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏–∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï—ÂîÄÙÅ¥π—Ö…ùï–πù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†Ö—°•Ãπ°ÖÕ1•πï=ôM•ù°–°ïÂî∞Å—Ö…ùï—Âî§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅŸ•Õ•â±îÄÙÅôΩïÃπô•πê†°î§ÄÙ¯ÅîÄÑÙÙÅ¥π—Ö…ùï–Äòò4(ÄÄÄÄÄÄÄÄÄÄÄÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¡ΩÃ§ÄÄÃ–Äòò4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ÖÕ1•πï=ôM•ù°–°ïÂî∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§§§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°Ÿ•Õ•â±î§Å¥π—Ö…ùï–ÄÙÅŸ•Õ•â±îÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–ÅôΩîÄÙÅ¥π—Ö…ùï–Ï4(ÄÄÄÄÄÅçΩπÕ–Å…ÖπùïêÄÙÅ…Öπùïë=ò°¥§Ï4(ÄÄÄÄÄÅ±ï–ÅµΩŸï•»ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ±ï–ÅµΩŸïM¡ïïêÄÙÄ¿Ï4(ÄÄÄÄÄÅ±ï–ÅôÖçïQÖ…ùï–ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ±ï–ÅùΩÖ±AΩ•π–ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄººÅ]Ö…πÈΩπîÅÖ’Õ›ï•ç°ï∏Ä°£Ÿç°Õ—îÅA…•Ω…•”ë–§4(ÄÄÄÄÄÅçΩπÕ–ÅëÖπùï»ÄÙÅ—°•Ãπ—ï±ïù…Ö¡°Ãπô•πê†°–§ÄÙ¯4(ÄÄÄÄÄÄÄÅ–πÖ–Ä¯Å—°•ÃππΩ‹ÄòòÅ5Ö—†π°Â¡Ω–°¡ΩÃπ‡Ä¥Å–π‡∞Å¡ΩÃπËÄ¥Å–πË§ÄÅ–π»Ä¨Ä¿∏‰§Ï4(ÄÄÄÄÄÅ•òÄ°ëÖπùï»§ÅÏ4(ÄÄÄÄÄÄÄÅµΩŸï•»ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°¡ΩÃπ‡Ä¥ÅëÖπùï»π‡∞Ä¿∞Å¡ΩÃπËÄ¥ÅëÖπùï»πË§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°µΩŸï•»π±ïπù—°Mƒ†§ÄÄ¿∏¿ƒ§ÅµΩŸï•»πÕï–†ƒ∞Ä¿∞Ä¿§Ï4(ÄÄÄÄÄÄÄÅµΩŸï•»ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÄ‡∏–Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ôΩî§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôΩïAΩÃÄÙÅôΩîπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—ΩΩîÄÙÅôΩïAΩÃπç±Ωπî†§πÕ’à°¡ΩÃ§πÕï—d†¿§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôΩï•Õ–ÄÙÅ—ΩΩîπ±ïπù—††§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅâΩÕÃÄÙÅ—°•Ãπ•Õ	ΩÕÕ1•≠î°ôΩî§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅëïÕ•…ïêÄÙÅ…Öπùïê4(ÄÄÄÄÄÄÄÄÄÄ¸Ä°¥π…Ω±îÄÙÙÙÄâ!ï•±ï»àÄ¸ÄƒÃ∏‘ÄËÄƒƒ∏‘§4(ÄÄÄÄÄÄÄÄÄÄËÅ¥π…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä°âΩÕÃÄ¸ÄÃ∏‡ÄËÄ»∏ÿ§ÄËÄ°âΩÕÃÄ¸ÄÃ∏–ÄËÄ»∏Ã§Ï4(ÄÄÄÄÄÄÄÅôÖçïQÖ…ùï–ÄÙÅôΩïAΩÃÏ4(ÄÄÄÄÄÄÄÅùΩÖ±AΩ•π–ÄÙÅôΩïAΩÃÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄ»»ËÅïùπï»Å°•π—ï»Åï•πï»Å]ÖπêÄ°≠ï•πîÅM•ç°—±•π•î§ÉäLÅ5Ö—î4(ÄÄÄÄÄÄÄÄººÅ≥ë’ô–Å±ΩÃÅ’πêÅÕ’ç°–Åëï∏Å]ïúÅ’¥Åë•îÅ]ÖπêΩë’…ç†Åë•îÅSÒ»∞ÅÕ—Ö—–4(ÄÄÄÄÄÄÄÄººÅ•∏Å]’πÕç†µπ—ôï…π’πúÅÖ∏Åëï»Å]ÖπêÅÈ‘ÅÕ—ï°ï∏Å’πêÅπ•ç°—ÃÅÈ‘Å—’∏∏4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôΩïY•Õ•â±îÄÙÅ—°•Ãπ°ÖÕ1•πï=ôM•ù°–†4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏–∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄÄÅôΩïAΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖôΩïY•Õ•â±îÄòòÅôΩï•Õ–Ä¯Äƒ∏ÿ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸï•»ÄÙÅ—ΩΩîππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÄ‹∏‡Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ôΩï•Õ–Ä¯ÅëïÕ•…ïêÄ¨Ä¿∏‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸï•»ÄÙÅ—ΩΩîππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÅôΩï•Õ–Ä¯ÄƒÿÄ¸Ä‡∏ÿÄËÄ‹∏»Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ôΩï•Õ–ÄÅëïÕ•…ïêÄ¥Äƒ∏ƒÄòòÅ…Öπùïê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸï•»ÄÙÅ—ΩΩîππΩ…µÖ±•Èî†§πµ’±—•¡±ÂMçÖ±Ö»†¥ƒ§Ï4(ÄÄÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÄ‘∏»Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅ¥Åïùπï»ÅÕ—…Öôï∏ÅÕ—Ö—–ÅÕ—ï°ï∏ËÅ±ÖπùÕÖ¥Å’µ≠…ï•Õï∏4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•…M•ù∏ÄÙÅ5Ö—†πÕ•∏°¥πÕ—…ÖôïMïïê§Ä¯ÙÄ¿Ä¸ÄƒÄËÄ¥ƒÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å—Öπùïπ–ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†µ—ΩΩîπË∞Ä¿∞Å—ΩΩîπ‡§ππΩ…µÖ±•Èî†§πµ’±—•¡±ÂMçÖ±Ö»°ë•…M•ù∏§Ï4(ÄÄÄÄÄÄÄÄÄÅµΩŸï•»ÄÙÅ—Öπùïπ–Ï4(ÄÄÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÅ…ÖπùïêÄ¸Äƒ∏‹ÄËÄƒ∏»‘Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄººÅQÖπ¨µM¡Ω—–ËÅùù…ºÅÖ≠—•ÿÅ°Ö±—ï∏4(ÄÄÄÄÄÄÄÅ•òÄ°¥π…Ω±îÄÙÙÙÄâQÖπ¨àÄòòÄ°¥π—Ö’π—êÄ¸¸Ä¿§ÄÙÄ¿ÄòòÅôΩï•Õ–ÄÄ»–Äòò4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ÖÕ1•πï=ôM•ù°–°¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏–∞Ä¿§§∞ÅôΩïAΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¥π—Ö’π—êÄÙÄ‹Ï4(ÄÄÄÄÄÄÄÄÄÅôΩîπÖùù…ΩAÖ…—Â9ÖµîÄÙÅ¥ππÖµîÏ4(ÄÄÄÄÄÄÄÄÄÅôΩîπÖùù…ΩAÖ…—ÂUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Äÿ∏‘Ï4(ÄÄÄÄÄÄÄÄÄÅôΩîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÄÄÄÄÅ¥πÕ›•πùUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏–‘Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°ôΩïAΩÃπç±Ωπî†§∞ÄàçÑ·îŸôòà∞ÄÃ∏»§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°ôΩïAΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞ÄÃ∏»∞Ä¿§§∞ÅÉ¬~náæ‚<ÄëÌ¥ππÖµïÙÅÕ¡Ω——ï–ÖÄ∞ÄàçÑ·îŸôòà∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°Ω…∏à§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄººÅ-ï•∏Å-Öµ¡òËÅΩ…µÖ—•Ω∏Å°•π—ï»Åëï¥ÅM¡•ï±ï»∞ÅQïµ¡ºÅπÖç†ÅâÕ—Öπê4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ¡…ïÖêÄÙÅ—°•Ãπ¡Ö…—‰π±ïπù—†Ä¯ÄÃÄ¸Ä°§Ä¥Ä°—°•Ãπ¡Ö…—‰π±ïπù—†Ä¥Äƒ§ÄºÄ»§Ä®Ä¿∏–»ÄËÄ°§Ä¥Äƒ§Ä®Ä¿∏‰Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…Öë•’ÃÄÙÅ—°•Ãπ¡Ö…—‰π±ïπù—†Ä¯ÄÃÄ¸ÄÃ∏–Ä¨Ä°§ÄîÄ»§Ä®Äƒ∏ÿÄËÄÃ∏»Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï–ÄÙÅ¿πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†4(ÄÄÄÄÄÄÄÄÄÅ5Ö—†πÕ•∏°—°•ÃπÂÖ‹Ä¨ÅÕ¡…ïÖê§Ä®Å…Öë•’Ã∞Ä¿∞Å5Ö—†πçΩÃ°—°•ÃπÂÖ‹Ä¨ÅÕ¡…ïÖê§Ä®Å…Öë•’Ã∞4(ÄÄÄÄÄÄÄÄ§§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅ¡ΩÃπë•Õ—ÖπçïQº°—Ö…ùï–§Ï4(ÄÄÄÄÄÄÄÅùΩÖ±AΩ•π–ÄÙÅ—Ö…ùï–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•Õ–Ä¯ÄÃ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄ»»ËÅ’ô°Ω±ï∏Å¡ï»ÅQï±ï¡Ω…–Åπ’»ÅÖ’òÅô…ï•ï∏ÅA±Ö—Ë4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åmô‡∞ÅôÈtÄÙÅ—°•Ãπô…ïïM¡Ω—9ïÖ»°—Ö…ùï–π‡∞Å—Ö…ùï–πË§Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπÕï–°ô‡∞Å¡ΩÃπ‰∞ÅôË§Ï4(ÄÄÄÄÄÄÄÄÄÅ¥ππÖŸAÖ—†ÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ë•Õ–Ä¯Ä¿∏‡§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸï•»ÄÙÅ—Ö…ùï–πç±Ωπî†§πÕ’à°¡ΩÃ§πÕï—d†¿§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÅ5Ö—†πµ•∏†‰∏»∞Ä–∏»Ä¨Åë•Õ–Ä®Ä¿∏–‘§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅâÕ—ÖπêÅÈ‘ÅÖπëï…ï∏Å5Ö—ïÃÅ°Ö±—ï∏Ä°≠ï•∏Å%πï•πÖπëï…Õ—ï°ï∏§4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅΩ—°ï»ÅΩòÅ—°•Ãπ¡Ö…—‰§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°Ω—°ï»ÄÙÙÙÅ¥ÅÒÅΩ—°ï»π°¿ÄÙÄ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ¡ΩÃπë•Õ—ÖπçïQº°Ω—°ï»πù…Ω’¿π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°êÄ¯Ä¿∏¿ƒÄòòÅêÄÄƒ∏ƒ‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡’Õ†ÄÙÅ¡ΩÃπç±Ωπî†§πÕ’à°Ω—°ï»πù…Ω’¿π¡ΩÕ•—•Ω∏§πÕï—d†¿§ππΩ…µÖ±•Èî†§πµ’±—•¡±ÂMçÖ±Ö»††ƒ∏ƒ‘Ä¥Åê§Ä®Ä»∏»Ä®Åë–§Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπÖëê°¡’Õ†§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅM—’ôîÄ»»ËÅ]ïùô•πë’πúÉäLÅi•ï∞Å°•π—ï»Å]ÖπêΩ!•πëï…π•ÃÉäHÅ®µ]ïúÅ’¥4(ÄÄÄÄÄÄººÅ_ëπëîÅ°ï…’¥Å’πêÅë’…ç†ÅSÒ…ï∏øYôôπ’πùï∏Ä°Öç°îÅ¡…ºÅ5Ö—î∞ÅIï¡Ö—†4(ÄÄÄÄÄÄººÅâï§Åi•ï±›ïç°Õï∞ÅΩëï»ÅÖ±±îÄƒ∞ÿÅÃ§∏Å-ï•∏Å]ïúÅùïô’πëï∏ÉäHÅ’Õ›ï•ç†¥4(ÄÄÄÄÄÄººÅM—ï’ï…’πú∞Å’πêÅë•îÅïÕ—Õ—ïç¨µ…≠ïππ’πúÅ—ï±ï¡Ω…—•ï…–ÅÈ’¥ÅM¡•ï±ï»∏4(ÄÄÄÄÄÅ•òÄ°µΩŸï•»ÄòòÅùΩÖ±AΩ•π–ÄòòÄÖëÖπùï»§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅùΩÖ±•Õ–ÄÙÅ5Ö—†π°Â¡Ω–°ùΩÖ±AΩ•π–π‡Ä¥Å¡ΩÃπ‡∞ÅùΩÖ±AΩ•π–πËÄ¥Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅïÂîÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅùΩÖ±ÂîÄÙÅùΩÖ±AΩ•π–πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ùΩÖ±•Õ–ÄÙÄƒ∏–ÅÒÅ—°•Ãπ°ÖÕ1•πï=ôM•ù°–°ïÂî∞ÅùΩÖ±Âî§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¥ππÖŸAÖ—†ÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÄÄÅ¥ππÖŸΩÖ±`ÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÄÄÅ¥ππÖŸΩÖ±hÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅùΩÖ±5ΩŸïêÄÙÅ¥ππÖŸΩÖ±`ÄÙÙÙÅ’πëïô•πïêÅÒÅ¥ππÖŸΩÖ±hÄÙÙÙÅ’πëïô•πïêÅÒ4(ÄÄÄÄÄÄÄÄÄÄÄÅ5Ö—†π°Â¡Ω–°¥ππÖŸΩÖ±`Ä¥ÅùΩÖ±AΩ•π–π‡∞Å¥ππÖŸΩÖ±hÄ¥ÅùΩÖ±AΩ•π–πË§Ä¯Ä–Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ùΩÖ±5ΩŸïêÅÒÄÖ¥ππÖŸAÖ—†ÅÒÅ¥ππÖŸAÖ—†π±ïπù—†ÄÙÙÙÄ¿ÅÒ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃππΩ‹Ä¯ÙÄ°¥ππÖŸIï¡Ö—°–Ä¸¸Ä¿§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸAÖ—†ÄÙÅ—°•ÃππÖŸ•πëAÖ—†°¡ΩÃ∞ÅùΩÖ±AΩ•π–§Ä¸¸Å’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸΩÖ±`ÄÙÅùΩÖ±AΩ•π–π‡Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸΩÖ±hÄÙÅùΩÖ±AΩ•π–πËÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸIï¡Ö—°–ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ∏ÿÏ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄººÅ……ï•ç°—îÅ]ïù¡’π≠—îÉÒâï…Õ¡…•πùï∏∞ÅM—…ïç≠îÅù≥ë——ï∏4(ÄÄÄÄÄÄÄÄÄÅ›°•±îÄ°¥ππÖŸAÖ—†ÄòòÅ¥ππÖŸAÖ—†π±ïπù—†Ä¯Äƒ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åô•…Õ–ÄÙÅ¥ππÖŸAÖ—°l¡tÑÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕïçΩπêÄÙÅ¥ππÖŸAÖ—°l≈tÑÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°5Ö—†π°Â¡Ω–°ô•…Õ–π‡Ä¥Å¡ΩÃπ‡∞Åô•…Õ–πËÄ¥Å¡ΩÃπË§ÄÄ¿∏‰ÅÒ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕïùµïπ—±ïÖ»°¡ΩÃπ‡∞Å¡ΩÃπË∞ÅÕïçΩπêπ‡∞ÅÕïçΩπêπË§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸAÖ—†πÕ°•ô–†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅâ…ïÖ¨Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å›¿ÄÙÅ¥ππÖŸAÖ—†¸πl¡tÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°›¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅµΩŸï•»ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°›¿π‡Ä¥Å¡ΩÃπ‡∞Ä¿∞Å›¿πËÄ¥Å¡ΩÃπË§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÅ5Ö—†πµÖ‡°µΩŸïM¡ïïê∞Äÿ∏‰§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅôÖçïQÖ…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅ-ï•∏Å]ïúÄ°Ë∏Å∏ÅùïÕç°±ΩÕÕïπîÅSÒ»§ËÅI•ç°—’πúÅë…ï°ï∏∞Åâ•Ã4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅëï»Å]ïúÅô…ï§Å•Õ–ÉäLÅÕΩπÕ–Åù…ï•ô–Åëï»ÅïÕ—Õ—ïç¨µQï±ï¡Ω…–∏4(ÄÄÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÖπúÅΩòÅl¿∏‘‘∞Ä¥¿∏‘‘∞Äƒ∏¿‘∞Ä¥ƒ∏¿‘∞Äƒ∏ÿ∞Ä¥ƒ∏Ÿt§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩÃÄÙÅ5Ö—†πçΩÃ°Öπú§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•∏ÄÙÅ5Ö—†πÕ•∏°Öπú§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅµΩŸï•»π‡Ä®ÅçΩÃÄ¥ÅµΩŸï•»πËÄ®ÅÕ•∏∞Ä¿∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅµΩŸï•»π‡Ä®ÅÕ•∏Ä¨ÅµΩŸï•»πËÄ®ÅçΩÃ∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡…ΩâîÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°ë•»πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»†»∏ÿ§§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ°ÖÕ1•πï=ôM•ù°–°ïÂî∞Å¡…Ωâî§§ÅÏÅµΩŸï•»ÄÙÅë•»ÏÅôÖçïQÖ…ùï–ÄÙÅπ’±∞ÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅµΩŸïM¡ïïêÄÙÅ5Ö—†πµÖ‡°µΩŸïM¡ïïê∞Ä‘∏ÿ§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ±ï–ÅµΩŸ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ•òÄ°µΩŸï•»ÄòòÅµΩŸïM¡ïïêÄ¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅ¡ΩÃπÖëê°µΩŸï•»πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»°µΩŸïM¡ïïêÄ®Åë–§§Ï4(ÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ†ÖôÖçïQÖ…ùï–§Å¥πù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°µΩŸï•»π‡∞ÅµΩŸï•»πË§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°ôÖçïQÖ…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅôÖçïQÖ…ùï–πç±Ωπî†§πÕ’à°¡ΩÃ§πÕï—d†¿§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°êπ±ïπù—°Mƒ†§Ä¯Ä¿∏¿ƒ§Å¥πù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°êπ‡∞ÅêπË§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ¡ΩÃπ‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—°•Ãπù…Ω’πë!ï•ù°—–°¡ΩÃπ‡∞Å¡ΩÃπË∞Å¡ΩÃπ‰Ä¨Äƒ§Ï4(ÄÄÄÄÄÅ—°•Ãπ…ïÕΩ±ŸïΩ±±•Õ•ΩπÃ°¡ΩÃ∞Ä¿∏–»§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ»»ËÅïÕ—Õ—ïç¨µ…≠ïππ’πúÉäLÅ›•±∞Å±Ö’ôï∏∞Å≠Ωµµ–ÅÖâï»Åπ•ç°–4(ÄÄÄÄÄÄººÅŸΩ…Ö∏Ä°]ÖπêΩç≠îΩùïÕç°±ΩÕÕïπîÅSÒ»§ÉäHÅπÖç†Äƒ∞»ÅÃÅÈ’¥ÅM¡•ï±ï»4(ÄÄÄÄÄÄººÅ—ï±ï¡Ω…—•ï…ï∏ÅÕ—Ö—–Åï›•úÅÖ∏Åëï»Å]ÖπêÅÈ‘Å£ëπùï∏∏4(ÄÄÄÄÄÅ•òÄ°µΩŸï•»ÄòòÅµΩŸïM¡ïïêÄ¯ÙÄ–∏‘ÄòòÅùΩÖ±AΩ•π–Äòò4(ÄÄÄÄÄÄÄÄÄÅ5Ö—†π°Â¡Ω–°ùΩÖ±AΩ•π–π‡Ä¥Å¡ΩÃπ‡∞ÅùΩÖ±AΩ•π–πËÄ¥Å¡ΩÃπË§Ä¯Ä»∏ÿ§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°¥πÕ—’ç≠`ÄÙÙÙÅ’πëïô•πïêÅÒÅ¥πÕ—’ç≠hÄÙÙÙÅ’πëïô•πïê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¥πÕ—’ç≠`ÄÙÅ¡ΩÃπ‡ÏÅ¥πÕ—’ç≠hÄÙÅ¡ΩÃπËÏÅ¥πÕ—’ç≠PÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ¥πÕ—’ç≠PÄÙÄ°¥πÕ—’ç≠PÄ¸¸Ä¿§Ä¨Åë–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°¥πÕ—’ç≠PÄ¯ÙÄƒ∏»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅµΩŸïë•Õ–ÄÙÅ5Ö—†π°Â¡Ω–°¡ΩÃπ‡Ä¥Å¥πÕ—’ç≠`∞Å¡ΩÃπËÄ¥Å¥πÕ—’ç≠h§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°µΩŸïë•Õ–ÄÄ¿∏‘‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ¡…ïÖêÄÙÅ—°•Ãπ¡Ö…—‰π±ïπù—†Ä¯ÄÃÄ¸Ä°§Ä¥Ä°—°•Ãπ¡Ö…—‰π±ïπù—†Ä¥Äƒ§ÄºÄ»§Ä®Ä¿∏–»ÄËÄ°§Ä¥Äƒ§Ä®Ä¿∏‰Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å—‡ÄÙÅ¿π‡Ä¨Å5Ö—†πÕ•∏°—°•ÃπÂÖ‹Ä¨ÅÕ¡…ïÖê§Ä®ÄÃ∏»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å—ËÄÙÅ¿πËÄ¨Å5Ö—†πçΩÃ°—°•ÃπÂÖ‹Ä¨ÅÕ¡…ïÖê§Ä®ÄÃ∏»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åmô‡∞ÅôÈtÄÙÅ—°•Ãπô…ïïM¡Ω—9ïÖ»°—‡∞Å—Ë§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπÕï–°ô‡∞Å¡ΩÃπ‰∞ÅôË§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ¡ΩÃπ‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—°•Ãπù…Ω’πë!ï•ù°—–°¡ΩÃπ‡∞Å¡ΩÃπË∞Å¡ΩÃπ‰Ä¨Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïÕΩ±ŸïΩ±±•Õ•ΩπÃ°¡ΩÃ∞Ä¿∏–»§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸAÖ—†ÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸΩÖ±`ÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸΩÖ±hÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¥ππÖŸIï¡Ö—°–ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§∞ÄàçÑ·îŸôòà∞Äƒ–∞Ä»∏–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°¥ππÖµî∞Äâ%ç†Å£ëπùîÅôïÕ–ÉäLÅ•ç†Å≠ΩµµîÅÈ‘Åë•»Ñà∞Äâ…’¡¡îà§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ¥πÕ—’ç≠`ÄÙÅ¡ΩÃπ‡ÏÅ¥πÕ—’ç≠hÄÙÅ¡ΩÃπËÏÅ¥πÕ—’ç≠PÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ¥πÕ—’ç≠`ÄÙÅ’πëïô•πïêÏÅ¥πÕ—’ç≠hÄÙÅ’πëïô•πïêÏÅ¥πÕ—’ç≠PÄÙÄ¿Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°¥π±•µâÃ§ÅÏ4(ÄÄÄÄÄÄÄÅ¥πùÖ•—A°ÖÕîÄÙÄ°¥πùÖ•—A°ÖÕîÄ¸¸Ä¿§Ä¨Ä°µΩŸ•πúÄ¸Åë–Ä®Ä†–∏‘Ä¨ÅµΩŸïM¡ïïêÄ®Ä¿∏‡‘§ÄËÄ¿§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖπ•µÖ—ïÖ•–°¥π±•µâÃ∞Å¥πùÖ•—A°ÖÕî∞ÅµΩŸ•πúÄ¸Ä¿∏‡‡ÄËÄ¿∏¿‡∞ÅµΩŸ•πúÄòòÅµΩŸïM¡ïïêÄ¯ÄÿÄ¸Ä¿∏‹‘ÄËÄ¿∏ƒ‡§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅ!ï•±ï…•∏ËÅπ•ïë…•ùÕ—ïÃÅ…’¡¡ïπµ•—ù±•ïêÄ°•π≠∞∏ÅM¡•ï±ï»§Å°ï•±ï∏4(ÄÄÄÄÄÅ±ï–Å°ïÖ±ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ•òÄ°¥π…Ω±îÄÙÙÙÄâ!ï•±ï»àÄòòÅ¥π°ïÖ±êÄÙÄ¿ÄòòÄÖ—°•Ãπµïπ’5ΩëîÄòòÅ—°•ÃπÕ—Ö—îπ°¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖ±±•ïÃÄÙÅl4(ÄÄÄÄÄÄÄÄÄÅÏÅô…ÖåËÅ—°•ÃπÕ—Ö—îπ°¿ÄºÅµÖ·!¿°—°•ÃπÕ—Ö—î§∞Å¡ΩÃËÅ¿∞ÅµÖ—îËÅπ’±∞ÅÖÃÅ—Â¡ïΩòÅ¥ÅÅπ’±∞ÅÙ∞4(ÄÄÄÄÄÄÄÄÄÄ∏∏π—°•Ãπ¡Ö…—‰πô•±—ï»†°º§ÄÙ¯Åºπ°¿Ä¯Ä¿§πµÖ¿†°º§ÄÙ¯Ä°ÏÅô…ÖåËÅºπ°¿ÄºÅºπµÖ·!¿∞Å¡ΩÃËÅºπù…Ω’¿π¡ΩÕ•—•Ω∏∞ÅµÖ—îËÅºÅÖÃÅ—Â¡ïΩòÅ¥ÅÅπ’±∞ÅÙ§§∞4(ÄÄÄÄÄÄÄÅtπÕΩ…–†°Ñ∞Åà§ÄÙ¯ÅÑπô…ÖåÄ¥Åàπô…Öå§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åπïïë‰ÄÙÅÖ±±•ïÕl¡tÏ4(ÄÄÄÄÄÄÄÅ•òÄ°πïïë‰ÄòòÅπïïë‰πô…ÖåÄÄ¿∏ÿ‘ÄòòÅπïïë‰π¡ΩÃπë•Õ—ÖπçïQº°¡ΩÃ§ÄÄÃ¿Äòò4(ÄÄÄÄÄÄÄÄÄÄÄÄ°πïïë‰π¡ΩÃπë•Õ—ÖπçïQº°¡ΩÃ§ÄÄÿÅÒ4(ÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ÖÕ1•πï=ôM•ù°–°¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏–∞Ä¿§§∞Åπïïë‰π¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§§§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¥π°ïÖ±êÄÙÄÿ∏‘Ï4(ÄÄÄÄÄÄÄÄÄÅ¥πÕ›•πùUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏‘Ï4(ÄÄÄÄÄÄÄÄÄÅ°ïÖ±ïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖµΩ’π–ÄÙÅ5Ö—†π…Ω’πê†°πïïë‰πµÖ—îÄ¸Åπïïë‰πµÖ—îπµÖ·!¿ÄËÅµÖ·!¿°—°•ÃπÕ—Ö—î§§Ä®Ä¿∏ƒƒ§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°πïïë‰πµÖ—î§Åπïïë‰πµÖ—îπ°¿ÄÙÅ5Ö—†πµ•∏°πïïë‰πµÖ—îπµÖ·!¿∞Åπïïë‰πµÖ—îπ°¿Ä¨ÅÖµΩ’π–§Ï4(ÄÄÄÄÄÄÄÄÄÅï±ÕîÅ—°•ÃπÕ—Ö—îπ°¿ÄÙÅ5Ö—†πµ•∏°µÖ·!¿°—°•ÃπÕ—Ö—î§∞Å—°•ÃπÕ—Ö—îπ°¿Ä¨ÅÖµΩ’π–§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°πïïë‰π¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏ÿ∞Ä¿§§∞ÅÄ¨ëÌÖµΩ’π—ÙÄ†ëÌ¥ππÖµïÙ•Ä∞Äàå‡≈å‹‡–à∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°πïïë‰π¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏Ã∞Ä¿§§∞Äàå‡≈å‹‡–à∞Ä»ÿ∞ÄÃ§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°πïïë‰π¡ΩÃπç±Ωπî†§∞Äàå‡≈å‹‡–à∞Äƒ∏‡§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°ïÖ∞à§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅπù…•ôòËÅÕ•ç°—âÖ»∞Åµ•–ÅA…Ω©ï≠—•∞ΩMç°±ÖúÄ¨ÅMç°ÖëïπÕÈÖ°∞∞Å≠ï•πîÅ]ÖπêµMç£ÒÕÕî4(ÄÄÄÄÄÅ•òÄ°ôΩîÄòòÄÖ°ïÖ±ïêÄòòÅ¥πçêÄÙÄ¿ÄòòÄÖ—°•Ãπµïπ’5ΩëîÄòòÅ—°•ÃπÕ—Ö—îπ°¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôΩïAΩÃÄÙÅôΩîπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôΩï•Õ–ÄÙÅôΩïAΩÃπë•Õ—ÖπçïQº°¡ΩÃ§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±ΩÃÄÙÅ—°•Ãπ°ÖÕ1•πï=ôM•ù°–†4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏‘∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄÄÅôΩïAΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å•πIÖπùîÄÙÅ…ÖπùïêÄ¸ÅôΩï•Õ–ÄÙÄ»‹ÄòòÅ±ΩÃÄËÅôΩï•Õ–ÄÙÄ°—°•Ãπ•Õ	ΩÕÕ1•≠î°ôΩî§Ä¸Ä‘∏»ÄËÄÃ∏‰§ÄòòÅ±ΩÃÏ4(ÄÄÄÄÄÄÄÅ•òÄ°•πIÖπùî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¥πçêÄÙÅ¥π…Ω±îÄÙÙÙÄâALàÄ¸Äƒ∏ƒÄËÅ¥π…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Äƒ∏Ã‘ÄËÄƒ∏‹Ï4(ÄÄÄÄÄÄÄÄÄÅ¥πÕ›•πùUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏Ã‡Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åù…Ω’¡MçÖ±îÄÙÅ—°•Ãπ¡Ö…—‰π±ïπù—†Ä¯ÄÃÄ¸Ä¿∏‹‡ÄËÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëµúÄÙÅ5Ö—†π…Ω’πê†°¥π…Ω±îÄÙÙÙÄâALàÄ¸ÄÃ¿ÄËÅ¥π…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Äƒ‡ÄËÄƒÃ§Ä®Åù…Ω’¡MçÖ±îÄ®Ä†ƒÄ¨Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä®Ä¿∏¿‹§Ä®Ä†¿∏‡‘Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä¿∏Ã§§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩ±Ω»ÄÙÅ¥π…Ω±îÄÙÙÙÄâ!ï•±ï»àÄ¸Äàå‡≈å‹‡–àÄËÅ¥π…Ω±îÄÙÙÙÄâALàÄ¸Äàçôôà‹—êàÄËÄàçÑ·îŸôòàÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°¥π…Ω±îÄÙÙÙÄâQÖπ¨à§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅôΩîπÖùù…ΩAÖ…—Â9ÖµîÄÙÅ¥ππÖµîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅôΩîπÖùù…ΩAÖ…—ÂUπ—•∞ÄÙÅ5Ö—†πµÖ‡°ôΩîπÖùù…ΩAÖ…—ÂUπ—•∞Ä¸¸Ä¿∞Å—°•ÃππΩ‹Ä¨Ä–∏‘§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅôΩîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°…Öπùïê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅΩ…•ù•∏ÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏‘‘∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëïÕ–ÄÙÅôΩïAΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅëïÕ–πÕ’à°Ω…•ù•∏§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅπï‹ÅQ!IπM¡°ï…ïïΩµï—…‰†¿∏ƒ‹∞Äƒ¿∞Ä‡§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÅπï‹ÅQ!IπΩ±Ω»°çΩ±Ω»§∞Åïµ•ÕÕ•ŸîËÅπï‹ÅQ!IπΩ±Ω»°çΩ±Ω»§∞Åïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ËÄ»ÅÙ§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†π¡ΩÕ•—•Ω∏πçΩ¡‰°Ω…•ù•∏§πÖëê°ë•»πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»†¿∏‹§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†πÕçÖ±îπÕï–†¿∏–‘∞Ä¿∏–‘∞Ä»∏‡§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†π±ΩΩ≠–°µïÕ†π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°ë•»§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°µïÕ†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ¡…Ω©ïç—•±ïÃπ¡’Õ†°Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†∞ÅŸï∞ËÅë•»πµ’±—•¡±ÂMçÖ±Ö»†Ã»§∞Åëµú∞Åô…ΩµA±ÖÂï»ËÅ—…’î∞Åô…ΩµAÖ…—‰ËÅ—…’î∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÖΩîËÄ¿∞ÅçΩ±Ω»∞Å±•ôîËÄƒ∏ÿ∞Åç…•–ËÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏ƒ»∞4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê°¥π›ïÖ¡Ω∏ÄÙÙÙÄââΩùï∏àÄ¸ÄâÕ°ΩΩ–àÄËÄâµÖù•åà§Ï4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âÕ›•πúà§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï—ΩîÄÙÅôΩîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†¿∏ƒÿ∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïêÅÒÅ—Ö…ùï—ΩîπÕ—Ö—îÄÙÙÙÄâëïÖêà§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—Ö…ùï—Ωîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¡ΩÃ§Ä¯Ä‘∏ÿ§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†Ö—°•Ãπ°ÖÕ1•πï=ôM•ù°–†4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏–∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—Ö…ùï—Ωîπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄ§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°—Ö…ùï—Ωîπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏Ã∞Ä¿§§∞ÅçΩ±Ω»∞Äƒÿ∞ÄÃ∏»§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°—Ö…ùï—Ωîπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§∞ÅçΩ±Ω»∞Äƒ∏ÿ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°•–à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂÖµÖùî°—Ö…ùï—Ωî∞Åëµú∞Å5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏ƒ»∞ÅôÖ±Õî∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ†Ö±ΩÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¥πçêÄÙÄ¿∏»‘ÏÄººÅï…Õ–ÅM•ç°—±•π•îÅ°ï…Õ—ï±±ï∏Ä°	ï›ïù’πúÅ≥ë’ô–Å›ï•—ï»§4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅMç°›’πúµπ•µÖ—•Ω∏ËÅ]ÖôôïπÖ…¥ÅÕç°≥ëù–ÅÕ•ç°—âÖ»ÅÈ‘4(ÄÄÄÄÄÅ•òÄ°¥π±•µâÃÄòòÄ°¥πÕ›•πùUπ—•∞Ä¸¸Ä¿§Ä¯Å—°•ÃππΩ‹§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å–ÄÙÄƒÄ¥Ä†°¥πÕ›•πùUπ—•∞Ä¸¸Ä¿§Ä¥Å—°•ÃππΩ‹§ÄºÄ¿∏Ã‡Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ›•πúÄÙÅ5Ö—†πÕ•∏°5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏†ƒ∞Å–§§Ä®Å5Ö—†πA$§Ï4(ÄÄÄÄÄÄÄÅ¥π±•µâÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏Ã‘Ä®ÅÕ›•πúÄ¨Ä¿∏‘‘Ä®Å–Ï4(ÄÄÄÄÄÄÄÅ¥π±•µâÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‰Ä®ÅÕ›•πúÏ4(ÄÄÄÄÄÄÄÅ¥π±•µâÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏‹Ä®ÅÕ›•πúÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅ1ÖπùÕÖµîÅIïùïπï…Ö—•Ω∏Åπ’»ÅÖ◊}ï…°Ö±àÅëïÃÅ-Öµ¡ôïÃ4(ÄÄÄÄÄÅ•òÄ†ÖôΩî§Å¥π°¿ÄÙÅ5Ö—†πµ•∏°¥πµÖ·!¿∞Å¥π°¿Ä¨Å¥πµÖ·!¿Ä®Ä¿∏¿ƒ»Ä®Åë–§Ï4(ÄÄÄÅÙ§Ï4(ÄÄÄÅ—°•Ãπ¡Ö…—Â!’êÄÙÅ—°•Ãπ¡Ö…—‰πµÖ¿†°¥§ÄÙ¯Ä°ÏÅπÖµîËÅ¥ππÖµî∞Å…Ω±îËÅ¥π…Ω±î∞Å°¡…ÖåËÅ¥π°¿ÄºÅ¥πµÖ·!¿ÅÙ§§Ï4(ÄÅÙ4(4(ÄÄº®®Å’πùïΩ∏Åâï—…ï—ï∏Ä°AΩ…—Ö∞ÅΩëï»Å’πùïΩπô•πëï»§Åµ•–Å1Öëî∑qâï…ùÖπú∏Ä®º4(ÄÅïπ—ï…’πùïΩ∏°•êËÅ’πùïΩπ%êÄÙÄâ≠Ö…Ö—†à∞Åë•ôô•ç’±—‰ËÅ’πùïΩπ•ôô•ç’±—‰ÄÙÄâπΩ…µÖ∞à§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•πIÖ•ê§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â‘Åâ•Õ–Å•¥ÅIÖ•êÉäLÅŸï…±ÖÕÕîÅ•°∏ÅÈ’ï…Õ–ÅÖ¥Å’ÕùÖπùÕ¡Ω…—Ö∞∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â‘Åâ•Õ–Åâï…ï•—ÃÅ•∏Åï•πï»Å·¡ïë•—•Ω∏ÉäLÅŸï…±ÖÕÕîÅÕ•îÅÈ’ï…Õ–ÅÖ¥Å’ÕùÖπùÕ¡Ω…—Ö∞∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπë’ï±M—Ö—îÅÒÅ—°•ÃπΩ’—¡ΩÕ–ÅÒÅ—°•Ãπ›Ö…ç—•ŸîÅÒÅ—°•ÃπÖ…ïπÖM—Ö—î§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â	ïïπëîÅÈ’ï…Õ–Åëï∏Å±Ö’ôïπëï∏ÅAŸ@µ5Ωë’Ã∞ÅâïŸΩ»Åë‘Åï•πîÅ·¡ïë•—•Ω∏Åâï—…•——Õ–∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âYï…±ÖÕÕîÅÈ’ï…Õ–Å!Ö’ÃÅâÈ‹∏Å•±ëïπ°Ö±±î∞ÅâïŸΩ»Åë‘Åï•πîÅ·¡ïë•—•Ω∏Åâï—…•——Õ–∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅëïòÄÙÅU9=9Lπô•πê†°ê§ÄÙ¯Åêπ•êÄÙÙÙÅ•ê§Ä¸¸ÅU9=9Ml¡tÑÏ4(ÄÄÄÅçΩπÕ–Åµ•π1ïŸï∞ÄÙÅë’πùïΩπ5•π1ïŸï∞°ëïò∞Åë•ôô•ç’±—‰§Ï4(ÄÄÄÅ•òÄ†Ö—°•ÃπÖëµ•πΩêÄòòÅ—°•ÃπÕ—Ö—îπ±ïŸï∞ÄÅµ•π1ïŸï∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÄÄÅÉ¬~RHÅ-ï•∏Åi’—…•—–ËÉäxëÌëïòππÖµï˜äpÄ†ëÌë•ôô•ç’±—ÂÙ§Åâ…Ö’ç°–Åµ•πëïÕ—ïπÃÅ1ïŸï∞ÄëÌµ•π1ïŸï±ÙÄ°ïµ¡ôΩ°±ï∏Å1ÿ∏ÄëÌëïòπ…ïçΩµµïπëïë1ïŸï±Ù∞Å…’¡¡îËÄ–ÅM¡•ï±ï»§∏Å‘Åâ•Õ–Å1ïŸï∞ÄëÌ—°•ÃπÕ—Ö—îπ±ïŸï±ÙÉäLÅ±ïŸï∞Åï…Õ–Å•∏Åëï»Å]ï±–Å›ï•—ï»ÖÄ∞4(ÄÄÄÄÄÄÄÄàçïòÂÑÂÑà∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å°Ö…êÄÙÅë•ôô•ç’±—‰ÄÙÙÙÄâÕç°›ï»àÏ4(ÄÄÄÅçΩπÕ–Åµ’—Ö—ïêÄÙÅë•ôô•ç’±—‰ÄÙÙÙÄâµ’—•ï…–àÏ4(ÄÄÄÅçΩπÕ–Åµ’—Ö—•Ω∏ÄÙÅµ’—Ö—ïêÄ¸Åç’……ïπ—5’—Ö—•Ω∏†§ÄËÅπ’±∞Ï4(ÄÄÄÄººÅM—’ôîÄƒÃËÅ5’—Ö—•ΩπÕÕ—’ôîÄ«äLÃÅµ•–Å]Ωç°ï∏µôô•·ï∏Ä°µï°»Åôô•·îÄÙÅ£ë…—ï»Ä¨Åµï°»Å	ï’—î§4(ÄÄÄÅçΩπÕ–Åµ’—Q•ï»ÄÙÅµ’—Ö—ïêÄ¸Å5Ö—†πµÖ‡†ƒ∞Å5Ö—†πµ•∏†Ã∞Å—°•ÃπÕ—Ö—îπµ’—Ö—•ΩπQ•ï»Ä¸¸Äƒ§§ÄËÄ¿Ï4(ÄÄÄÅçΩπÕ–ÅÖôô•·ïÃÄÙÅµ’—Ö—ïêÄ¸Åµ’—Ö—•Ωπôô•·ïÃ°µ’—Q•ï»§ÄËÅmtÏ4(ÄÄÄÅçΩπÕ–ÅÖôô•·%ëÃÄÙÅÖôô•·ïÃπµÖ¿†°Ñ§ÄÙ¯ÅÑπ•ê§Ï4(ÄÄÄÅçΩπÕ–Å°¡MçÖ±îÄÙÄ°µ’—Ö—ïêÄ¸Ä°µ’—Ö—•Ω∏¸π°¡5’±–Ä¸¸Äƒ∏‰§ÄËÅ°Ö…êÄ¸Äƒ∏ÿ‘ÄËÄƒ§4(ÄÄÄÄÄÄ®Ä†ƒÄ¨Å5Ö—†πµÖ‡†¿∞Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä¥Åëïòπ…ïçΩµµïπëïë1ïŸï∞§Ä®Ä¿∏¿‘§4(ÄÄÄÄÄÄ®Ä°µ’—Ö—ïêÄ¸Ä†ƒÄ¨Ä°µ’—Q•ï»Ä¥Äƒ§Ä®Ä¿∏Ã‘Ä¨Ä°Öôô•·%ëÃπ•πç±’ëïÃ†â¡ÖπÈï»à§Ä¸Ä¿∏–‘ÄËÄ¿§§ÄËÄƒ§Ï4(ÄÄÄÅçΩπÕ–ÅëµùMçÖ±îÄÙÄ°µ’—Ö—ïêÄ¸Ä°µ’—Ö—•Ω∏¸πëµù5’±–Ä¸¸Äƒ∏–‘§ÄËÅ°Ö…êÄ¸Äƒ∏–‘ÄËÄƒ§4(ÄÄÄÄÄÄ®Ä°µ’—Ö—ïêÄ¸Ä†ƒÄ¨Ä°µ’—Q•ï»Ä¥Äƒ§Ä®Ä¿∏»Ä¨Ä°Öôô•·%ëÃπ•πç±’ëïÃ†â›’–à§Ä¸Ä¿∏»‘ÄËÄ¿§§ÄËÄƒ§Ï4(ÄÄÄÄººÅ±—îÅ’πùïΩ∏µïùπï»ÅÖ±±ï»Å%πÕ—ÖπÈï∏Åïπ—ôï…πï∏4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¯Å%9MQ9}`§§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡ÄÙÅ%9MQ9}`§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å…’πîÅΩòÅ—°•Ãπë’πùïΩπI’πïÃ§ÅÏ4(ÄÄÄÄÄÅ…’πîπ±•–ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄ°…’πîπµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§πïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ÄÙÄ¿∏ƒ»Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπç°ïÕ—1ΩΩ—ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•ÃπÕïç…ï—1ΩΩ—ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÅçΩπÕ–Åç‡ÄÙÅëïòπçïπ—ï»π‡Ï4(ÄÄÄÅçΩπÕ–ÅçËÄÙÅëïòπçïπ—ï»πËÏ4(ÄÄÄÅçΩπÕ–ÅÕ¡Ö›∏ÄÙÄ°—Â¡îËÅπïµÂQÂ¡î∞Åë‡ËÅπ’µâï»∞ÅëËËÅπ’µâï»∞ÅΩ¡—ÃËÅAÖ…Öµï—ï…ÃÒπù•πïlâµÖ≠ïπïµ‰ât˘lÕtÄÙÅÌÙ§ÄÙ¯4(ÄÄÄÄÄÅ—°•ÃπµÖ≠ïπïµ‰°—Â¡î∞Åç‡Ä¨Åë‡∞ÅçËÄ¨ÅëË∞ÅÏÅë’πùïΩπ%êËÅëïòπ•ê∞Å°¡5’±–ËÅ°¡MçÖ±î∞Åëµù5’±–ËÅëµùMçÖ±î∞Ä∏∏πΩ¡—ÃÅÙ§Ï4(ÄÄÄÄººÅIÖ’¥ÄƒËÅïùπï…ù…’¡¡î4(ÄÄÄÅ•òÄ°ëïòπ•êÄÙÙÙÄâ≠Ö…Ö—†à§ÅÏ4(ÄÄÄÄÄÅÕ¡Ö›∏†âŸï…ëΩ…âï∏à∞Ä¥‡∞Ä»–∞ÅÏÅ…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âŸï…ëΩ…âï∏à∞Ä‡∞Ä»–∞ÅÏÅ…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†ââÖπë•–à∞Ä¿∞Ä»¿∞ÅÏÅπÖµîËÄâ…Öâ¡≥Òπëï…ï»à∞Å±ïŸï∞ËÄ‰∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ≠ï±ï—–à∞Ä¥–∞Ä»‡∞ÅÏÅ…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ëïòπ•êÄÙÙÙÄâô…ΩÕ—°Ωï°±îà§ÅÏ4(ÄÄÄÄÄÅÕ¡Ö›∏†â›Ω±òà∞Ä¥‡∞Ä»–∞ÅÏÅπÖµîËÄâ…ΩÕ—›Ω±òà∞Å±ïŸï∞ËÄƒÃ∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏ÿ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†â›Ω±òà∞Ä‡∞Ä»–∞ÅÏÅπÖµîËÄâ…ΩÕ—›Ω±òà∞Å±ïŸï∞ËÄƒÃ∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏ÿ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ≠ï±ï—–à∞Ä¿∞Ä»¿∞ÅÏÅπÖµîËÄâ…ΩÕ—Õ≠ï±ï—–à∞Å±ïŸï∞ËÄƒ–∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âŸï…ëΩ…âï∏à∞Ä¥–∞Ä»‡∞ÅÏÅπÖµîËÄâ•Õ≠’±—•Õ–à∞Å±ïŸï∞ËÄƒÃ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ëïòπ•êÄÙÙÙÄâµΩΩ……’•πîà§ÅÏ4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ¡•ππîà∞Ä¥‡∞Ä»–∞ÅÏÅπÖµîËÄâ5ΩΩ…Õ¡•ππîà∞Å±ïŸï∞ËÄƒ¿∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏–∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ¡•ππîà∞Ä‡∞Ä»–∞ÅÏÅπÖµîËÄâ5ΩΩ…Õ¡•ππîà∞Å±ïŸï∞ËÄƒ¿∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏–∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âŸï…ëΩ…âï∏à∞Ä¿∞Ä»¿∞ÅÏÅπÖµîËÄâ5ΩΩ…≠’±—•Õ–à∞Å±ïŸï∞ËÄƒƒ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ≠ï±ï—–à∞Ä¥–∞Ä»‡∞ÅÏÅπÖµîËÄâYï…Õ’π≠ïπï»Å_ëç°—ï»à∞Å±ïŸï∞ËÄƒƒ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»à§ÅÏ4(ÄÄÄÄÄÅÕ¡Ö›∏†ââÖπë•–à∞Ä¥‡∞Ä»–∞ÅÏÅπÖµîËÄâ-ï±±ï…¡≥Òπëï…ï»à∞Å±ïŸï∞ËÄƒ»∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏‘∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†ââÖπë•–à∞Ä‡∞Ä»–∞ÅÏÅπÖµîËÄâIïâïπÀë’âï»à∞Å±ïŸï∞ËÄƒ»∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏‘∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ¡•ππîà∞Ä¿∞Ä»¿∞ÅÏÅπÖµîËÄâ-ï±±ï…Õ¡•ππîà∞Å±ïŸï∞ËÄƒÃ∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏–∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ≠ï±ï—–à∞Ä¥–∞Ä»‡∞ÅÏÅπÖµîËÄâ°πïπﬂëç°—ï»à∞Å±ïŸï∞ËÄƒÃ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞à§ÅÏ4(ÄÄÄÄÄÅÕ¡Ö›∏†ââÖπë•–à∞Ä¥‡∞Ä»–∞ÅÏÅπÖµîËÄâQïµ¡ï±ﬂëç°—ï»à∞Å±ïŸï∞ËÄ»–∞Å≈’ïÕ—QÖúËÄâ—ïµ¡ï±›Öïç°—ï»à∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†ââÖπë•–à∞Ä‡∞Ä»–∞ÅÏÅπÖµîËÄâQïµ¡ï±ﬂëç°—ï»à∞Å±ïŸï∞ËÄ»–∞Å≈’ïÕ—QÖúËÄâ—ïµ¡ï±›Öïç°—ï»à∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†â›Ω±òà∞Ä¿∞Ä»¿∞ÅÏÅπÖµîËÄâQïµ¡ï±©Öù’Ö»à∞Å±ïŸï∞ËÄ»‘∞Å≈’ïÕ—QÖúËÄâ©Öù’Ö»à∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ¡•ππîà∞Ä¥–∞Ä»‡∞ÅÏÅπÖµîËÄâÕç°’πùï±Õ¡•ππîà∞Å±ïŸï∞ËÄ»–∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅÕ¡Ö›∏†â›Ω±òà∞Ä¥‡∞Ä»–∞ÅÏÅπÖµîËÄâ±’—›Ω±òà∞Å±ïŸï∞ËÄƒ‡∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Ä»∏–∞Åëµù5’±–ËÅëµùMçÖ±îÄ®Äƒ∏»‘∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†â›Ω±òà∞Ä‡∞Ä»–∞ÅÏÅπÖµîËÄâ±’—›Ω±òà∞Å±ïŸï∞ËÄƒ‡∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Ä»∏–∞Åëµù5’±–ËÅëµùMçÖ±îÄ®Äƒ∏»‘∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âŸï…ëΩ…âï∏à∞Ä¿∞Ä»¿∞ÅÏÅπÖµîËÄâ±’—≠’±—•Õ–à∞Å±ïŸï∞ËÄƒ‰∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏‡∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄÄÅÕ¡Ö›∏†âÕ≠ï±ï—–à∞Ä¥–∞Ä»‡∞ÅÏÅπÖµîËÄâÕç°ïπÕ≠ï±ï—–à∞Å±ïŸï∞ËÄƒ‡∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏ÿ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅIÖ’¥Ä»ËÅi›•Õç°ïπâΩÕÃÄ¨Å]Öç°ï∏4(ÄÄÄÅçΩπÕ–Åµ•ëQÂ¡îËÅπïµÂQÂ¡îÄÙÅëïòπ•êÄÙÙÙÄâô…ΩÕ—°Ωï°±îàÅÒÅëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»àÅÒÅëïòπ•êÄÙÙÙÄâù±’—≠Öµµï»àÅÒÅëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞àÄ¸ÄâÕç°ÖµÖπîàÄËÄâï±•—îàÏ4(ÄÄÄÅÕ¡Ö›∏°µ•ëQÂ¡î∞Ä¿∞Ä»∞ÅÏÅπÖµîËÅëïòπµ•ë	ΩÕÃ∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ä¨Ä»∞Å°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏‘∞Å…Ω±îËÄâµ•ëâΩÕÃà∞ÅÕçÖ±îËÄƒ∏–‘ÅÙ§Ï4(ÄÄÄÅçΩπÕ–Åù’Ö…ëQÂ¡îËÅπïµÂQÂ¡îÄÙÅëïòπ•êÄÙÙÙÄâµΩΩ……’•πîàÅÒÅëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸ÄâÕ¡•ππîàÄËÅëïòπ•êÄÙÙÙÄâù±’—≠Öµµï»àÅÒÅëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞àÄ¸Äâ›Ω±òàÄËÄâÕ≠ï±ï—–àÏ4(ÄÄÄÅçΩπÕ–Åù’Ö…ë9ÖµîÄÙÅëïòπ•êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äâ±’—›Ω±òàÄËÅëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸Äâ-ï±±ï…Õ¡•ππîàÄËÅëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞àÄ¸ÄâQïµ¡ï±©Öù’Ö»àÄËÅ’πëïô•πïêÏ4(ÄÄÄÅÕ¡Ö›∏°ù’Ö…ëQÂ¡î∞Ä¥‰∞Äÿ∞ÅÏÅπÖµîËÅù’Ö…ë9Öµî∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏°ù’Ö…ëQÂ¡î∞Ä‰∞Äÿ∞ÅÏÅπÖµîËÅù’Ö…ë9Öµî∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄººÅIÖ’¥ÄÃËÅI’πïπ›Öç°ï∏4(ÄÄÄÅÕ¡Ö›∏†âÕç°ÖµÖπîà∞Ä¥ÿ∞Ä¥ƒ‡∞ÅÏÅπÖµîËÅëïòπ•êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äâ±’—¡…•ïÕ—ï»àÄËÅëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸Äâ-ï±±ï…¡…•ïÕ—ï…•∏àÄËÅëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞àÄ¸ÄâMΩππïπ¡…•ïÕ—ï…•∏àÄËÄâI’πïπﬂëç°—ï»à∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ä¨Äƒ∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏°ëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»àÅÒÅëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞àÄ¸ÄââÖπë•–àÄËÄâŸï…ëΩ…âï∏à∞Äÿ∞Ä¥ƒ–∞ÅÏÅπÖµîËÅëïòπ•êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Äâ±’—≠’±—•Õ–àÄËÅëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸Äâ-ï±±ï…ë•ïπï»àÄËÅëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞àÄ¸ÄâQïµ¡ï±›Öç°îàÄËÅ’πëïô•πïê∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞∞Å≈’ïÕ—QÖúËÅëïòπ•êÄÙÙÙÄâÕΩππïπ—ïµ¡ï∞àÄ¸Äâ—ïµ¡ï±›Öïç°—ï»àÄËÅ’πëïô•πïê∞Å…Ω±îËÄâ—…ÖÕ†àÅÙ§Ï4(ÄÄÄÄººÅMï•—ïπ°Ö±±ï∏ËÅΩ¡—•ΩπÖ±îÅ_ëç°—ï»Ä¨Åï°ï•µ…Ö’¥Ä°ùÀ€}ï…ï»Å’πùïΩ∏§4(ÄÄÄÅÕ¡Ö›∏°ù’Ö…ëQÂ¡î∞Ä¥––∞Ä–∞ÅÏÅπÖµîËÅù’Ö…ë9Öµî∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ä¨Äƒ∞Å…Ω±îËÄâÖëêàÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏°ù’Ö…ëQÂ¡î∞Ä¥–¿∞Äƒ–∞ÅÏÅπÖµîËÅù’Ö…ë9Öµî∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ä¨Äƒ∞Å…Ω±îËÄâÖëêàÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏°ù’Ö…ëQÂ¡î∞Ä––∞Ä–∞ÅÏÅπÖµîËÅù’Ö…ë9Öµî∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ä¨Äƒ∞Å…Ω±îËÄâÖëêàÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏†âÕç°ÖµÖπîà∞Ä–ƒ∞Äƒ‘∞ÅÏÅπÖµîËÄâ!Ö±±ïπ¡…•ïÕ—ï»à∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ä¨Ä»∞Å…Ω±îËÄâÖëêàÅÙ§Ï4(ÄÄÄÄººÅ	ΩÕÕ…Ö’¥ËÅπëâΩÕÃ4(ÄÄÄÅÕ¡Ö›∏†âù…Öâ›Öïç°—ï»à∞Ä¿∞Ä¥Ã‡∞ÅÏ4(ÄÄÄÄÄÅπÖµîËÅëïòπïπë	ΩÕÃ∞Å±ïŸï∞ËÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ä¨Ä–∞4(ÄÄÄÄÄÅ°¡5’±–ËÅ°¡MçÖ±îÄ®Äƒ∏Ã‘∞Å…Ω±îËÄâïπëâΩÕÃà∞ÅÕçÖ±îËÄƒ∏‡‘∞4(ÄÄÄÅÙ§Ï4(ÄÄÄÅ—°•Ãπë’πùïΩπI’∏ÄÙÅÏ4(ÄÄÄÄÄÅëïò∞Åë•ôô•ç’±—‰∞ÅÕ—ÖùîËÄ¿∞Å…’πïÃËÄ¿∞4(ÄÄÄÄÄÅç°ïç≠¡Ω•π–ËÅÏÅ‡ËÅç‡∞ÅËËÅçËÄ¨ÄÃ‡ÅÙ∞4(ÄÄÄÄÄÅ…ï—’…πQºËÅ—°•Ãπ•πÕ—ÖπçïIï—’…πAΩ•π–°ëïòπïπ—…Öπçî§∞4(ÄÄÄÄÄÅ…ï›Ö…ëïêËÅôÖ±Õî∞ÅÕ—Ö…—ïë–ËÅ—°•ÃππΩ‹∞4(ÄÄÄÄÄÅµ’—Ö—•Ωπ%êËÅµ’—Ö—•Ω∏¸π•ê∞Åµ’—Ö—•Ωπ9ÖµîËÅµ’—Ö—•Ω∏¸ππÖµî∞4(ÄÄÄÄÄÅµ’—Ö—•ΩπQ•ï»ËÅµ’—Q•ï»∞ÅÖôô•·%ëÃ∞ÅÖôô•·9ÖµïÃËÅÖôô•·ïÃπµÖ¿†°Ñ§ÄÙ¯ÅÑππÖµî§∞4(ÄÄÄÅÙÏ4(ÄÄÄÅ•òÄ°µ’—Ö—•Ω∏¸π•êÄÙÙÙÄâÕ—’…µ›’–àÅÒÅÖôô•·%ëÃπ•πç±’ëïÃ†âÕ—’…µ—ïµ¡ºà§§ÅÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πë’πùïΩπ%êÄÙÙÙÅëïòπ•ê§§ÅîπÕ¡ïïêÄ®ÙÄƒ∏Ã‘Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅ—…’îÏ4(ÄÄÄÅ—°•Ãπ—…ÖπÕ•—•ΩπQï±ï¡Ω…–†4(ÄÄÄÄÄÅÅ·¡ïë•—•Ω∏ËÄëÌëïòππÖµïÙÄ†ëÌµ’—Ö—ïêÄ¸ÅÅ5’—•ï…–É
‹ÄëÌµ’—Ö—•Ω∏¸ππÖµïıÄÄËÅ°Ö…êÄ¸ÄâMç°›ï»àÄËÄâ9Ω…µÖ∞âÙ§ÉäôÄ∞4(ÄÄÄÄÄÅç‡∞ÅçËÄ¨ÄÃ‡∞Ä¿∞4(ÄÄÄÄÄÄ†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ¡Ö›πAÖ…—‰†§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å·¡ïë•—•Ω∏ÉäxëÌëïòππÖµï˜äpÄ†ëÌµ’—Ö—ïêÄ¸ÅÅ5’—•ï…–ÅM—’ôîÄëÌµ’—Q•ï…ÙÉ
‹ÄëÌµ’—Ö—•Ω∏¸ππÖµïÙÉ
‹Åôô•·îËÄëÌÖôô•·ïÃπµÖ¿†°Ñ§ÄÙ¯ÅÑππÖµî§π©Ω•∏†à∞Äà•ıÄÄËÅ°Ö…êÄ¸ÄâMç°›ï»àÄËÄâ9Ω…µÖ∞âÙ§ËÅ	ïÕ•ïùîÅë•îÅï…Õ—îÅïùπï…ù…’¡¡îÑÅ…’¡¡îÅ•Õ–ÅÕ•µ’±•ï…–πÄ∞Åµ’—Ö—•Ω∏¸πçΩ±Ω»Ä¸¸ÅëïòπÖççïπ–§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌ—°•ÃπÕ—Ö—îππÖµïÙÅâï—…•—–Åë•îÅ·¡ïë•—•Ω∏ÉäxëÌëïòππÖµï˜äpÄ†ëÌµ’—Ö—ïêÄ¸ÅÅ5’—•ï…–É
‹ÄëÌµ’—Ö—•Ω∏¸ππÖµïıÄÄËÅ°Ö…êÄ¸ÄâMç°›ï»àÄËÄâ9Ω…µÖ∞âÙ§Åµ•–ÅÕ•µ’±•ï…—ï»Å…’¡¡îπÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅÙ∞4(ÄÄÄÄ§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÖç—•ŸÖ—ïI’πî°•êËÅ’πùïΩπ%ê∞Å•πëï‡ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπë’πùïΩπI’∏Ï4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÅ…’∏πëïòπ•êÄÑÙÙÅ•ê§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°…’∏πÕ—ÖùîÄÄ»§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â•îÅI’πï∏ÅÕ•πêÅŸï…Õ•ïùï±–ÉäLÅâïÕ•ïùîÅÈ’ï…Õ–Åëï∏Åi›•Õç°ïπâΩÕÃÑà∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°…’∏πÕ—ÖùîÄ¯Ä»§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â	ï•ëîÅI’πï∏Å±ï’ç°—ï∏Åâï…ï•—ÃÉäLÅëÖÃÅQΩ»ÅÈ’¥ÅπëâΩÕÃÅ•Õ–ÅΩôôï∏∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å…’πîÄÙÅ—°•Ãπë’πùïΩπI’πïÃπô•πê†°»§ÄÙ¯Å»πë’πùïΩπ%êÄÙÙÙÅ•êÄòòÅ»π•πëï‡ÄÙÙÙÅ•πëï‡§Ï4(ÄÄÄÅ•òÄ†Ö…’πîÅÒÅ…’πîπ±•–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â•ïÕï»ÅI’πïπÕ—ï•∏Å±ï’ç°—ï–Åâï…ï•—Ã∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ…’πîπ±•–ÄÙÅ—…’îÏ4(ÄÄÄÄ°…’πîπµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§πïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ÄÙÄƒ∏‡Ï4(ÄÄÄÅ…’∏π…’πïÃ¨¨Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â…•ëë±îà∞Äâ…’πïπÕ—ï•∏à§ÏÄººÅM—’ôîÄ»‹4(ÄÄÄÅ—°•Ãπâ’…Õ–°…’πîπµïÕ†π¡ΩÕ•—•Ω∏πç±Ωπî†§∞Å…’∏πëïòπÖççïπ–∞ÄÃ–∞Ä–§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÅ•òÄ°…’∏π…’πïÃÄ¯ÙÄ»§ÅÏ4(ÄÄÄÄÄÅ…’∏πÕ—ÖùîÄÙÄÃÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅI’πïπÕ•ïùï∞Åùïâ…Ωç°ï∏ÑÅÖÃÅQΩ»ÅÈ‘ÄëÌ…’∏πëïòπïπë	ΩÕÕÙÉŸôôπï–ÅÕ•ç†πÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â-Öï±•—†Ä°AL∞ÅÕ•µ’±•ï…–§à∞ÄâQΩ»ÅΩôôï∏ÑÅπëâΩÕÃÅŸΩ…Ö’ÃÉäLÅ]Ö…πÈΩπï∏ÅâïÖç°—ï∏Ñà∞Äâ…’¡¡îà§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅI’πïπÕ—ï•∏ÅÖ≠—•Ÿ•ï…–Ä†ëÌ…’∏π…’πïÕÙº»§∏Å•πëîÅëï∏ÅÈ›ï•—ï∏ÅÖ’òÅëï»ÅÖπëï…ï∏ÅMï•—îÖÄ∞Å…’∏πëïòπÖççïπ–§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®Åç°—îÅ!Ω±È—…’°îËÅùïﬂŸ±â—ï»Åïç≠ï∞∞Å5ï—Ö±±âïÕç°≥ëùî∞ÅMç°±ΩÕÃ∞ÅMç°Ö…π•ï…î∏4(ÄÄÄ®Å—•ï»ËÄ¿ÅπΩ…µÖ∞∞ÄƒÅÕï±—ï∏Ä°Ω±ëâïÕç°≥ëùî§∞Ä»Å	ΩÕÃΩIÖ•êÄ°ù…ø|∞Åëï±Õ—ï•πî§∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅµÖ≠ï°ïÕ–°‡ËÅπ’µâï»∞Å‰ËÅπ’µâï»∞ÅËËÅπ’µâï»∞Å…Ω–ËÅπ’µâï»∞ÅÕçÖ±îËÅπ’µâï»∞Å—•ï»ËÄ¿ÅÄƒÅÄ»∞Å≠ï‰ËÅÕ—…•πú§ÅÏ4(ÄÄÄÅçΩπÕ–ÅúÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÅúπ¡ΩÕ•—•Ω∏πÕï–°‡∞Å‰∞ÅË§Ï4(ÄÄÄÅúπ…Ω—Ö—•Ω∏π‰ÄÙÅ…Ω–Ï4(ÄÄÄÅúπÕçÖ±îπÕï—MçÖ±Ö»°ÕçÖ±î§Ï4(ÄÄÄÅçΩπÕ–Å›ΩΩêÄÙÅ—°•ÃπµÖ—ï…•Ö±Ã†§π›ΩΩëA±Öπ≠ÃÑπç±Ωπî†§Ï4(ÄÄÄÅ›ΩΩêπçΩ±Ω»ÄÙÅπï‹ÅQ!IπΩ±Ω»°—•ï»ÄÙÙÙÄ»Ä¸Ä¡‡·ÑŸÑ—ÑÄËÄ¡‡ÂÑ›Ñ‘‡§Ï4(ÄÄÄÅçΩπÕ–Åµï—Ö∞ÄÙÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÅçΩ±Ω»ËÅ—•ï»ÄÙÙÙÄ¿Ä¸Ä¡‡’Ñÿ¿ÿ‡ÄËÄ¡·åÂÑ»—à∞Å…Ω’ù°πïÕÃËÄ¿∏Ã‘∞Åµï—Ö±πïÕÃËÄ¿∏‡‘∞4(ÄÄÄÅÙ§Ï4(ÄÄÄÅçΩπÕ–ÅâΩë‰ÄÙÅ—°•ÃπâΩ·5Ö–°ú∞Äƒ∏‘∞Ä¿∏‹‡∞Äƒ∏¿∞Ä¿∞Ä¿∏Ã‰∞Ä¿∞Å›ΩΩê§Ï4(ÄÄÄÅâΩë‰πçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÅâΩë‰π…ïçï•ŸïM°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÄººÅ	Ωëï∏¥Å’πêÅç≠âïÕç°≥ëùî4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ‡ÅΩòÅl¥¿∏‹»∞Ä¿∏‹…t§ÅôΩ»Ä°çΩπÕ–ÅÕËÅΩòÅl¥¿∏–‹∞Ä¿∏–›t§4(ÄÄÄÄÄÅ—°•ÃπâΩ·5Ö–°ú∞Ä¿∏ƒ»∞Ä¿∏‡»∞Ä¿∏ƒ»∞ÅÕ‡∞Ä¿∏–ƒ∞ÅÕË∞Åµï—Ö∞§Ï4(ÄÄÄÅ—°•ÃπâΩ·5Ö–°ú∞Äƒ∏‘–∞Ä¿∏ƒ∞Äƒ∏¿–∞Ä¿∞Ä¿∏¿ÿ∞Ä¿∞Åµï—Ö∞§Ï4(ÄÄÄÅ—°•ÃπâΩ·5Ö–°ú∞Äƒ∏‘–∞Ä¿∏¿‰∞Äƒ∏¿–∞Ä¿∞Ä¿∏‹ÿ∞Ä¿∞Åµï—Ö∞§Ï4(ÄÄÄÄººÅïﬂŸ±â—ï»Åïç≠ï∞ÅÖ±ÃÅ!Ö±âÈÂ±•πëï»∞Å≠±Ö¡¡–Å’¥Åë•îÅMç°Ö…π•ï»µç°ÕîÅ°•π—ï∏4(ÄÄÄÅçΩπÕ–Å±•ëA•ŸΩ–ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÅ±•ëA•ŸΩ–π¡ΩÕ•—•Ω∏πÕï–†¿∞Ä¿∏‡∞Ä¥¿∏‘§Ï4(ÄÄÄÅúπÖëê°±•ëA•ŸΩ–§Ï4(ÄÄÄÅçΩπÕ–Å±•êÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÅπï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†¿∏‘»∞Ä¿∏‘»∞Äƒ∏‘∞Äƒ–∞Äƒ∞ÅôÖ±Õî∞Ä¿∞Å5Ö—†πA$§∞4(ÄÄÄÄÄÅ›ΩΩê∞4(ÄÄÄÄ§Ï4(ÄÄÄÅ±•êπ…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÅ±•êπ…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÅ±•êπ¡ΩÕ•—•Ω∏πÕï–†¿∞Ä¿∞Ä¿∏‘§Ï4(ÄÄÄÅ±•êπçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÅ±•ëA•ŸΩ–πÖëê°±•ê§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ‡ÅΩòÅl¥¿∏‘‘∞Ä¿∞Ä¿∏‘’t§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâÖπêÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπQΩ…’ÕïΩµï—…‰†¿∏‘Ã∞Ä¿∏¿–‘∞Äÿ∞Äƒÿ∞Å5Ö—†πA$§∞Åµï—Ö∞§Ï4(ÄÄÄÄÄÅâÖπêπ¡ΩÕ•—•Ω∏πÕï–°Õ‡∞Ä¿∞Ä¿∏‘§Ï4(ÄÄÄÄÄÅâÖπêπ…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÅ±•ëA•ŸΩ–πÖëê°âÖπê§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅMç°±ΩÕÃÅŸΩ…∏Ä¨ÅMç°Ö…π•ï…îÅ°•π—ï∏4(ÄÄÄÅ—°•ÃπâΩ·5Ö–°ú∞Ä¿∏Ã∞Ä¿∏Ã‡∞Ä¿∏ƒ∞Ä¿∞Ä¿∏ÿ»∞Ä¿∏‘Ã∞Åµï—Ö∞§Ï4(ÄÄÄÅçΩπÕ–Å≠ïÂ°Ω±îÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπM¡°ï…ïïΩµï—…‰†¿∏¿‹∞Ä‡∞Ä‡§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡‡≈Ñƒ–¿‡∞Å…Ω’ù°πïÕÃËÄ¿∏–ÅÙ§§Ï4(ÄÄÄÅ≠ïÂ°Ω±îπ¡ΩÕ•—•Ω∏πÕï–†¿∞Ä¿∏ÿ–∞Ä¿∏‘‰§Ï4(ÄÄÄÅúπÖëê°≠ïÂ°Ω±î§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ‡ÅΩòÅl¥¿∏‘∞Ä¿∏’t§Å—°•ÃπâΩ·5Ö–°ú∞Ä¿∏»»∞Ä¿∏ƒ»∞Ä¿∏¿‡∞ÅÕ‡∞Ä¿∏‡»∞Ä¥¿∏‘»∞Åµï—Ö∞§Ï4(ÄÄÄÅ•òÄ°—•ï»ÄÙÙÙÄ»§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åùï¥ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!Iπ=ç—Ö°ïë…ΩπïΩµï—…‰†¿∏ƒÿ§∞4(ÄÄÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡·âÑÿ·å‡∞Åïµ•ÕÕ•ŸîËÄ¡‡›à≈ôÑ»∞Åïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ËÄƒ∏–∞Å…Ω’ù°πïÕÃËÄ¿∏»ÅÙ§§Ï4(ÄÄÄÄÄÅùï¥π¡ΩÕ•—•Ω∏πÕï–†¿∞Ä¿∏‰‘∞Ä¿∏‘»§Ï4(ÄÄÄÄÄÅúπÖëê°ùï¥§Ï4(ÄÄÄÄÄÅçΩπÕ–Åù±Ω‹ÄÙÅπï‹ÅQ!IπAΩ•π—1•ù°–†¡·ôôå‰·Ñ∞Äƒ–∞Ä‰∞Äƒ∏‡§Ï4(ÄÄÄÄÄÅù±Ω‹π¡ΩÕ•—•Ω∏πÕï–†¿∞Äƒ∏Ã∞Ä¿∏ÿ§Ï4(ÄÄÄÄÄÅúπÖëê°ù±Ω‹§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°ú§Ï4(ÄÄÄÄººÅM—’ôîÄ–¿ËÅQ•ï»¥»µ±Ω‹ÅÕΩôΩ…–ÅÖ±ÃÅAΩΩ∞µE’ï±±îÅï•πÕÖµµï±∏∞ÅÕΩπÕ–4(ÄÄÄÄººÉëπëï…–ÅëÖÃÅïç°—îÅAΩ•π—1•ù°–Åâ•ÃÅÈ’¥Åªëç°Õ—ï∏ÅIïÕçÖ∏Ä†»ÅÃ§Åë•î4(ÄÄÄÄººÅ1•ç°—ÖπÈÖ°∞ÄÙÅπï’îÅM°Öëï»µYÖ…•Öπ—îÄ¨ÅI’ç≠±ï»∏4(ÄÄÄÅ•òÄ°—°•Ãπ¡ï…ôIïÖë‰§Å—°•Ãπ¡ï…ôΩ±±ïç—1•ù°—Ã†§Ï4(ÄÄÄÅ—°•Ãπç°ïÕ—1•ëÃπÕï–°≠ï‰∞Å±•ëA•ŸΩ–§Ï4(ÄÄÄÅ…ï—’…∏Å±•ëA•ŸΩ–Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÖπ•µÖ—ï°ïÕ—=¡ï∏°≠ï‰ËÅÕ—…•πú§ÅÏ4(ÄÄÄÅçΩπÕ–Å±•êÄÙÅ—°•Ãπç°ïÕ—1•ëÃπùï–°≠ï‰§Ï4(ÄÄÄÅ•òÄ°±•êÄòòÄÖ—°•ÃπΩ¡ïπ•πù°ïÕ—ÃπÕΩµî†°å§ÄÙ¯Ååπ±•êÄÙÙÙÅ±•ê§§Å—°•ÃπΩ¡ïπ•πù°ïÕ—Ãπ¡’Õ†°ÏÅ±•ê∞Å–ËÄ¿ÅÙ§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅΩ¡ïπ’πùïΩπ°ïÕ–°ëïòËÅ’πùïΩπïò§ÅÏ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπë’πùïΩπI’∏Ï4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÅ…’∏πëïòπ•êÄÑÙÙÅëïòπ•ê§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°—°•Ãπç°ïÕ—1ΩΩ—ïê§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â•îÅQ…’°îÅ•Õ–Åâï…ï•—ÃÅ±ïï»∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°…’∏πÕ—ÖùîÄÄ–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å•πîÅ’…Ö±—îÅ5Öç°–ÅŸï…Õ•ïùï±–Åë•îÅQ…’°îÉäLÅâïÕ•ïùîÅÈ’ï…Õ–ÄëÌëïòπïπë	ΩÕÕÙÖÄ∞ÄàçâÑÿ·å‡à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπç°ïÕ—1ΩΩ—ïêÄÙÅ—…’îÏ4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â—…ïÖÕ’…îà∞ÄâÕç°Ö—Ëà§ÏÄººÅM—’ôîÄ»‹ËÅ’πùïΩ∏µQ…’°î4(ÄÄÄÅçΩπÕ–Å°Ö…êÄÙÅ…’∏πë•ôô•ç’±—‰ÄÙÙÙÄâÕç°›ï»àÏ4(ÄÄÄÅçΩπÕ–ÅùΩ±êÄÙÅ5Ö—†π…Ω’πê††ƒÿ¿Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Äƒÿ¿§Ä®Ä°°Ö…êÄ¸Äƒ∏‡ÄËÄƒ§§Ï4(ÄÄÄÅ—°•ÃπÕ—Ö—îπùΩ±êÄ¨ÙÅùΩ±êÏ4(ÄÄÄÅ—°•ÃπÖëë%—ï¥†âïëï±Õ—ï•∏à∞Å°Ö…êÄ¸Ä»ÄËÄƒ§Ï4(ÄÄÄÅ—°•ÃπÖëë%—ï¥°ëïòπ±ΩΩ—%—ï¥∞Äƒ§Ï4(ÄÄÄÅçΩπÕ–ÅùïÖ»ÄÙÅ…Ω±±ïÖ»°5Ö—†πµÖ‡°—°•ÃπÕ—Ö—îπ±ïŸï∞∞Åëïòπ…ïçΩµµïπëïë1ïŸï∞§∞Å—°•Ãπë’πùïΩπI’∏¸πë•ôô•ç’±—‰ÄÙÙÙÄâµ’—•ï…–àÄ¸Ä¿∏‡‘ÄËÅ°Ö…êÄ¸Ä¿∏ÿ»ÄËÄ¿∏–»∞ÅëïòπÕï—%ê§Ï4(ÄÄÄÅπΩ—ï·¡ï…—•Õî°—°•ÃπÕ—Ö—î∞ÅùïÖ»§Ï4(ÄÄÄÅ—°•ÃπÕ—Ö—îπùïÖ»π¡’Õ†°ùïÖ»§Ï4(ÄÄÄÅ—°•ÃπÖπ•µÖ—ï°ïÕ—=¡ï∏°Åë’πùïΩ∏ËëÌëïòπ•ëıÄ§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠ÃπΩπ1ΩΩ–¸∏°ÅQ…’°îÅŸΩ∏ÄëÌëïòππÖµïıÄ∞Ål4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~™dà∞ÅπÖµîËÄâΩ±êà∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçôôê‘—òà∞ÅçΩ’π–ËÅùΩ±êÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÅ%Q5Mmëïòπ±ΩΩ—%—ïµt¸π•çΩ∏Ä¸¸Äã¬~:Hà∞ÅπÖµîËÅ%Q5Mmëïòπ±ΩΩ—%—ïµt¸ππÖµîÄ¸¸Åëïòπ±ΩΩ—%—ï¥∞Åëï—Ö•∞ËÄâ·¡ïë•—•ΩπÃµ	ï’—îà∞ÅçΩ±Ω»ËÄàçôôà‹—êà∞ÅçΩ’π–ËÄƒÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~J8à∞ÅπÖµîËÄâëï±Õ—ï•∏à∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàå‡≈ê—ôÑà∞ÅçΩ’π–ËÅ°Ö…êÄ¸Ä»ÄËÄƒÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄãäjSæ‚<à∞ÅπÖµîËÅùïÖ»ππÖµî∞Åëï—Ö•∞ËÅÅ\ÄëÌùïÖ»πÕçΩ…ïÙÉ
‹ÄëÌlâïﬂŸ°π±•ç†à∞âUπùïﬂŸ°π±•ç†à∞âMï±—ï∏à∞â¡•Õç†à∞â1ïùïπìë»âumùïÖ»π…Ö…•—ÂuıÄ∞ÅçΩ±Ω»ËÅlàçà¡âïå‘à∞àå‡≈å‹‡–à∞àåÿ—à’òÿà∞àçâÑÿ·å‡à∞àçôôà‹—êâumùïÖ»π…Ö…•—ÂtÄ¸¸Äàçî·ëçå¿à∞ÅçΩ’π–ËÄƒÅÙ∞4(ÄÄÄÅt§Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°πï‹ÅQ!IπYïç—Ω»Ã°ëïòπçïπ—ï»π‡Ä¨Ä‡∞Äƒ∏ÿ∞Åëïòπçïπ—ï»πËÄ¥Ä–»§∞Äàçôôà‹—êà∞Ä––§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â±ΩΩ–à§Ï4(ÄÅÙ4(4(ÄÄº®®ÅπëâΩÕÃÅùïôÖ±±ï∏ËÅâÕç°±’ÕÃµ	ï±Ω°π’πúÄ°ï•πµÖ∞Å¡…ºÅ1Ö’ò∞Å›•ïëï…°Ω±âÖ»§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅçΩµ¡±ï—ï’πùïΩ∏°îËÅπïµ‰§ÅÏ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπë’πùïΩπI’∏Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÅ…’∏π…ï›Ö…ëïê§Å…ï—’…∏Ï4(ÄÄÄÅ…’∏π…ï›Ö…ëïêÄÙÅ—…’îÏ4(ÄÄÄÅ…’∏πÕ—ÖùîÄÙÄ–Ï4(ÄÄÄÅçΩπÕ–Å°Ö…êÄÙÅ…’∏πë•ôô•ç’±—‰ÄÙÙÙÄâÕç°›ï»àÏ4(ÄÄÄÅçΩπÕ–Åµ’—Ö—ïêÄÙÅ…’∏πë•ôô•ç’±—‰ÄÙÙÙÄâµ’—•ï…–àÏ4(ÄÄÄÅçΩπÕ–Åµ•π’—ïÃÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê†°—°•ÃππΩ‹Ä¥Å…’∏πÕ—Ö…—ïë–§ÄºÄÿ¿§§Ï4(ÄÄÄÅÃπë’πùïΩπ±ïÖ…Ã¨¨Ï4(ÄÄÄÅÃπë’πùïΩπ±ïÖ…Õ	Â%ëm…’∏πëïòπ•ëtÄÙÄ°Ãπë’πùïΩπ±ïÖ…Õ	Â%ëm…’∏πëïòπ•ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÅçΩπÕ–Åµ’—Q•ï»ÄÙÅ…’∏πµ’—Ö—•ΩπQ•ï»Ä¸¸ÄƒÏ4(ÄÄÄÅçΩπÕ–Å—•ï…Öç—Ω»ÄÙÅµ’—Ö—ïêÄ¸Åµ’—Ö—•ΩπQ•ï…Öç—Ω»°µ’—Q•ï»§ÄËÄƒÏ4(ÄÄÄÅ•òÄ°µ’—Ö—ïê§ÅÏ4(ÄÄÄÄÄÅÃπµ’—Ö—ïë±ïÖ…Ã¨¨Ï4(ÄÄÄÄÄÅÃπµ’—Ö—ïë±ïÖ…Õ	Â%ëm…’∏πëïòπ•ëtÄÙÄ°Ãπµ’—Ö—ïë±ïÖ…Õ	Â%ëm…’∏πëïòπ•ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÄÄÅÃπµ’—Ö—•Ωπ±ïÖ…]ïï¨ÄÙÅ›ïï≠-ï‰†§Ï4(ÄÄÄÄÄÅÃπ°•ù°ïÕ—5’—Ö—•ΩπQ•ï»ÄÙÅ5Ö—†πµÖ‡°Ãπ°•ù°ïÕ—5’—Ö—•ΩπQ•ï»Ä¸¸Ä¿∞Åµ’—Q•ï»§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÖôô•·%êÅΩòÅ…’∏πÖôô•·%ëÃÄ¸¸Åmt§ÅÏ4(ÄÄÄÄÄÄÄÅÃπµ’—Ö—•Ωπôô•·±ïÖ…ÕmÖôô•·%ëtÄÙÄ°Ãπµ’—Ö—•Ωπôô•·±ïÖ…ÕmÖôô•·%ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÃπŸΩ•ëÕÕïπçîÄ¨ÙÅµ’—Q•ï»Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅùΩ±êÄÙÅ5Ö—†π…Ω’πê†»»¿Ä®Ä°µ’—Ö—ïêÄ¸Ä»∏ÿÄ®Å—•ï…Öç—Ω»ÄËÅ°Ö…êÄ¸Äƒ∏‡ÄËÄƒ§§Ï4(ÄÄÄÅçΩπÕ–Å—Ω≠ïπÃÄÙÅ5Ö—†π…Ω’πê†‹¿Ä®Ä°µ’—Ö—ïêÄ¸Ä»∏ÿÄ®Å—•ï…Öç—Ω»ÄËÅ°Ö…êÄ¸Äƒ∏‡ÄËÄƒ§§Ï4(ÄÄÄÅçΩπÕ–ÅÕ°Ö…ëÃÄÙÅµ’—Ö—ïêÄ¸Å5Ö—†π…Ω’πê†Ã‘Ä®Å—•ï…Öç—Ω»§ÄËÅ°Ö…êÄ¸Äƒ‡ÄËÄ‡Ï4(ÄÄÄÅÃπùΩ±êÄ¨ÙÅùΩ±êÏ4(ÄÄÄÅÃπôÖç—•ΩπQΩ≠ïπÃÄ¨ÙÅ—Ω≠ïπÃÏ4(ÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÅµ’—Ö—ïêÄ¸Äƒ–¿ÄËÅ°Ö…êÄ¸Ä‰¿ÄËÄ‘¿Ï4(ÄÄÄÅ—°•ÃπÖëë%—ï¥†â’µâ…Ö±Õ¡±•——ï»à∞ÅÕ°Ö…ëÃ§Ï4(ÄÄÄÅ—°•ÃπùÖ•πa¿°5Ö—†π…Ω’πê†–»¿Ä®Ä°µ’—Ö—ïêÄ¸Ä»∏–Ä®Å—•ï…Öç—Ω»ÄËÅ°Ö…êÄ¸Äƒ∏‹ÄËÄƒ§§§Ï4(ÄÄÄÅçΩπÕ–ÅùïÖ»ÄÙÅ…Ω±±ïÖ»°5Ö—†πµÖ‡°Ãπ±ïŸï∞∞Å…’∏πëïòπ…ïçΩµµïπëïë1ïŸï∞§∞Åµ’—Ö—ïêÄ¸Ä¿∏‡‘ÄËÅ°Ö…êÄ¸Ä¿∏‘‡ÄËÄ¿∏–∞Å…’∏πëïòπÕï—%ê§Ï4(ÄÄÄÅÃπùïÖ»π¡’Õ†°ùïÖ»§Ï4(ÄÄÄÅçΩπÕ–Åπï›·¡ï…—•ÕîÄÙÅπΩ—ï·¡ï…—•Õî°Ã∞ÅùïÖ»§Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â≠•±∞à∞Å…’∏πëïòπ•ê§Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âë’πùïΩ∏à∞Å…’∏πëïòπ•ê∞Äƒ∞Åµ’—Ö—ïêÄ¸ÅlâÖπ‰à∞Äâµ’—•ï…–âtÄËÅlâÖπ‰ât§Ï4(ÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î°µ’—Ö—ïêÄ¸Äƒ–ÄËÄ‡§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>Å·¡ïë•—•Ω∏ÅÖâùïÕç°±ΩÕÕï∏ËÄëÌ…’∏πëïòππÖµïÙÄ†ëÌµ’—Ö—ïêÄ¸ÅÅ5’—•ï…–ÅM—’ôîÄëÌµ’—Q•ï…ÙÉ
‹ÄëÌ…’∏πµ’—Ö—•Ωπ9ÖµïÙëÌ…’∏πÖôô•·9ÖµïÃ¸π±ïπù—†Ä¸ÅÄÉ
‹Åôô•·îËÄëÌ…’∏πÖôô•·9ÖµïÃπ©Ω•∏†à∞Äà•ıÄÄËÄàâıÄÄËÅ°Ö…êÄ¸ÄâMç°›ï»àÄËÄâ9Ω…µÖ∞âÙ∞ÄëÌµ•π’—ïÕÙÅ5•∏∏§ÑÄ¨ëÌùΩ±ëÙÅΩ±ê∞Ä¨ëÌ—Ω≠ïπÕÙÅ5Ö…≠ï∏∞Ä¨ëÌÕ°Ö…ëÕÙÅUµâ…Ö∞µM¡±•——ï»ëÌµ’—Ö—ïêÄ¸ÅÄ∞Ä¨ëÌµ’—Q•ï…ÙÅ1ïï…ïπïÕÕïπÈÄÄËÄàâÙ∞ÄëÌùïÖ»ππÖµïÙÄ°\ÄëÌùïÖ»πÕçΩ…ïÙ§ëÌπï›·¡ï…—•ÕîÄ¸ÅÄÉ
‹Å9ï’îÅ·¡ï…—•ÕîÄëÌÃπï·¡ï…—•ÕïÙÖÄÄËÄàâÙ∏ÉYôôπîÅë•îÅQ…’°îÉäLÅëï»É¬~2 ÅQï±ï¡Ω…—ï»ÅëÖ°•π—ï»Åâ…•πù–Åë•ç†ÅÈ’ÀÒç¨ÅπÖç†ÄëÌ…’∏π…ï—’…πQºπ±Öâï±ÙÖÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ°Ö–Åë•îÅ·¡ïë•—•Ω∏ÉäxëÌ…’∏πëïòππÖµï˜äpÅÖâùïÕç°±ΩÕÕï∏ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â	…Öπ∏Ä°QÖπ¨∞ÅÕ•µ’±•ï…–§à∞ÄâM—Ö…≠ï»Å1Ö’òÑÅQ…’°îÅπ•ç°–ÅŸï…ùïÕÕï∏∏à∞Äâ…’¡¡îà§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅŸΩ•êÅîÏ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ–‰Ä°IÖ•πï»§ËÅ•πÕ—•ïùÕ¡’π≠–Åµï…≠ï∏∞ÅëÖµ•–Åëï»ÅQï±ï¡Ω…—ï»ÅÖ¥4(ÄÄÄ®Å’πùïΩ∏¥ΩIÖ•êµπëîÅùïπÖ‘ÅëΩ…—°•∏ÅÈ’ÀÒç≠â…•πù–∞Å›ºÅµÖ∏Å…ï•πùïùÖπùï∏4(ÄÄÄ®Å•Õ–Ä°AΩ…—Ö∞Å•∏Åëï»Å]ï±–ÅΩëï»Å’πùïΩπô•πëï»Å•∏Å…Ö’›Öç°–§ÉäLÅ›•îÅÖ¥4(ÄÄÄ®ÅπôÖπú∏Å=°πîÅüÒ±—•ùï∏Å•πÕ—•ïùÕ¡’π≠–ËÅ…Ö’›Öç°–∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅ•πÕ—ÖπçïIï—’…πAΩ•π–°ïπ—…ÖπçîËÅÏÅ‡ËÅπ’µâï»ÏÅËËÅπ’µâï»ÏÅ±Öâï∞ËÅÕ—…•πúÅÙ§ËÅÏÅ‡ËÅπ’µâï»ÏÅËËÅπ’µâï»ÏÅ±Öâï∞ËÅÕ—…•πúÅÙÅÏ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅ•òÄ†°¿π‡Ä¯Å%9MQ9}`ÄòòÄÖ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÒÅ—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÅ…ï—’…∏ÅÏÅ‡ËÄ¿∞ÅËËÅ\†‹‰§∞Å±Öâï∞ËÄâ…Ö’›Öç°–àÅÙÏ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅπïÖ…π—…ÖπçîÄÙÅ5Ö—†π°Â¡Ω–°¿π‡Ä¥Åïπ—…Öπçîπ‡∞Å¿πËÄ¥Åïπ—…ÖπçîπË§ÄÄƒ–Ï4(ÄÄÄÅ…ï—’…∏ÅÏ4(ÄÄÄÄÄÅ‡ËÅ5Ö—†π…Ω’πê°¿π‡Ä®Äƒ¿§ÄºÄƒ¿∞4(ÄÄÄÄÄÅËËÅ5Ö—†π…Ω’πê°¿πËÄ®Äƒ¿§ÄºÄƒ¿∞4(ÄÄÄÄÄÅ±Öâï∞ËÅπïÖ…π—…ÖπçîÄ¸Åïπ—…Öπçîπ±Öâï∞ÄËÅ—°•ÃπÈΩπï9Öµî∞4(ÄÄÄÅÙÏ4(ÄÅÙ4(4(ÄÄº®®Åi•ï±âïÕç°…•ô—’πúÅëïÃÅπêµQï±ï¡Ω…—ï…ÃÄ°•πÕ—•ïùÕ¡’π≠–ÅΩëï»Å…Ö’›Öç°–§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅïπëAΩ…—Ö±1Öâï∞†§ËÅÕ—…•πúÅÏ4(ÄÄÄÅçΩπÕ–ÅâÖç¨ÄÙÅ—°•Ãπë’πùïΩπI’∏¸π…ï—’…πQºÄ¸¸Å—°•Ãπ…Ö•ëI’∏¸π…ï—’…πQºÏ4(ÄÄÄÅ…ï—’…∏ÅâÖç¨Ä¸ÅÉ¬~2 ÅQï±ï¡Ω…—ï»ËÅÈ’ÀÒç¨ÅπÖç†ÄëÌâÖç¨π±Öâï±ÙÄ°›ºÅë‘Å…ï•πùïùÖπùï∏Åâ•Õ–•ÄÄËÄã¬~2 ÅQï±ï¡Ω…—ï»ËÅÈ’ÀÒç¨ÅπÖç†Å…Ö’›Öç°–àÏ4(ÄÅÙ4(4(ÄÄº®®Å1ï’ç°—ïπëï»ÅQï±ï¡Ω…—ï»ÅÖ¥ÅπëîÅŸΩ∏Å’πùïΩ∏ΩIÖ•êÄ°È’ÀÒç¨ÅÈ’¥Å•πÕ—•ïú§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅâ’•±ë•—ÂAΩ…—Ö∞°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»∞ÅÖç—•Ω∏ËÄ†§ÄÙ¯ÅŸΩ•ê§ÅÏ4(ÄÄÄÅçΩπÕ–Å…•πúÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÅπï‹ÅQ!IπQΩ…’ÕïΩµï—…‰†»∏‘∞Ä¿∏Ã»∞Äƒ¿∞ÄÃ¿§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡‡…ÑŸà’î∞Åïµ•ÕÕ•ŸîËÄ¡‡≈ôâôÑ‘∞Åïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ËÄƒ∏ÿ∞Å…Ω’ù°πïÕÃËÄ¿∏ÃÅÙ§∞4(ÄÄÄÄ§Ï4(ÄÄÄÅ…•πúπ¡ΩÕ•—•Ω∏πÕï–°‡∞ÄÃ∞ÅË§Ï4(ÄÄÄÅ…•πúππÖµîÄÙÄâ¡Ω…—Ö∞àÏ4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°…•πú§Ï4(ÄÄÄÅ—°•ÃπÖπ•µÖ—ïêπ¡’Õ†°…•πú§Ï4(ÄÄÄÅçΩπÕ–Åë•ÕåÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÅπï‹ÅQ!Iπ•…ç±ïïΩµï—…‰†»∏Ã∞ÄÃ¿§∞4(ÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡‡¡î—Ñ’Ñ∞Åïµ•ÕÕ•ŸîËÄ¡‡»ŸåŸëÑ∞Åïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ËÄƒ∏ƒ∞Å—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏‡»∞ÅÕ•ëîËÅQ!IπΩ’â±ïM•ëîÅÙ§∞4(ÄÄÄÄ§Ï4(ÄÄÄÅë•Õåπ¡ΩÕ•—•Ω∏πçΩ¡‰°…•πúπ¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°ë•Õå§Ï4(ÄÄÄÅçΩπÕ–Å±•ù°–ÄÙÅπï‹ÅQ!IπAΩ•π—1•ù°–†¡‡—ëê¡îƒ∞Ä–¿∞Ä»¿∞Äƒ∏‹§Ï4(ÄÄÄÅ±•ù°–π¡ΩÕ•—•Ω∏πÕï–°‡∞ÄÃ∞ÅËÄ¨Ä»§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°±•ù°–§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ¡ï…ôIïÖë‰§Å—°•Ãπ¡ï…ôΩ±±ïç—1•ù°—Ã†§ÏÄººÅM—’ôîÄ–¿ËÅÃ∏ÅQ…’°ï∏µ±Ω‹4(ÄÄÄÅçΩπÕ–ÅÕ•ù∏ÄÙÅπÖµïM¡…•—î†ã¬~2 ÅQï±ï¡Ω…—ï»ÅÈ’ÀÒç¨à∞Äàå›ôî›ê»à∞Äƒ∏ƒ‘§Ï4(ÄÄÄÅÕ•ù∏π¡ΩÕ•—•Ω∏πÕï–°‡∞Äÿ∏ÿ∞ÅË§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°Õ•ù∏§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ•ëîÅΩòÅl¥Ã∏ƒ∞ÄÃ∏≈t§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡•±±Ö»ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†¿∏–»∞Ä¿∏‘‘∞Ä‘∏ÿ∞Ä‰§∞ÅµÖ–†¡‡ŸÑÿ–’Ñ∞Ä¿∏‰»§§Ï4(ÄÄÄÄÄÅ¡•±±Ö»π¡ΩÕ•—•Ω∏πÕï–°‡Ä¨ÅÕ•ëî∞Ä»∏‡∞ÅË§Ï4(ÄÄÄÄÄÅ¡•±±Ö»πçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°¡•±±Ö»§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅΩ…àÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπM¡°ï…ïïΩµï—…‰†¿∏Ã–∞Äƒ¿∞Ä‡§∞4(ÄÄÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡‡›ôî›ê»∞Åïµ•ÕÕ•ŸîËÄ¡‡≈ôâôÑ‘∞Åïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ËÄ»∏»ÅÙ§§Ï4(ÄÄÄÄÄÅΩ…àπ¡ΩÕ•—•Ω∏πÕï–°‡Ä¨ÅÕ•ëî∞Ä‘∏‰∞ÅË§Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°Ω…à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ•π—ï…Öç—Öâ±ïÃπ¡’Õ†°Ï4(ÄÄÄÄÄÅ¡ΩÃËÅπï‹ÅQ!IπYïç—Ω»Ã°‡∞Ä¿∞ÅË§∞4(ÄÄÄÄÄÅ±Öâï∞ËÄ†§ÄÙ¯Å—°•ÃπïπëAΩ…—Ö±1Öâï∞†§∞4(ÄÄÄÄÄÅ…Öë•’ÃËÄ–∏ÿ∞4(ÄÄÄÄÄÅÖç—•Ω∏∞4(ÄÄÄÅÙ§Ï4(ÄÅÙ4(4(ÄÄº®®Å’…ç†Åëï∏ÅπêµQï±ï¡Ω…—ï»ÅÈ’ÀÒç¨ÅÈ’¥Å•πÕ—•ïùÕ¡’π≠–Ä°…’¡¡îÅÕ•µ’±•ï…–Åµ•—ùïπΩµµï∏§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅ¡Ω…—Ö±QΩ…Ö’›Öç°–†§ÅÏ4(ÄÄÄÅçΩπÕ–Åë’πùïΩ∏ÄÙÅ—°•Ãπë’πùïΩπI’∏Ï4(ÄÄÄÅçΩπÕ–Å…Ö•êÄÙÅ—°•Ãπ…Ö•ëI’∏Ï4(ÄÄÄÅ•òÄ°ë’πùïΩ∏ÄòòÅë’πùïΩ∏πÕ—ÖùîÄÄ–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅÖÃÅAΩ…—Ö∞Å•Õ–ÅπΩç†ÅŸï…Õ•ïùï±–ÉäLÅâïÕ•ïùîÅÈ’ï…Õ–ÄëÌë’πùïΩ∏πëïòπïπë	ΩÕÕÙÅ’πêÉŸôôπîÅë•îÅQ…’°îÖÄ∞ÄàçâÑÿ·å‡à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†ââ±Ωç¨à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°…Ö•êÄòòÅ…Ö•êπÕ—ÖùîÄÄ‘§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅÖÃÅAΩ…—Ö∞Å•Õ–ÅπΩç†ÅŸï…Õ•ïùï±–ÉäLÅâïÕ•ïùîÅÈ’ï…Õ–ÄëÌ…Ö•êπëïòπâΩÕÕïÕl…tÑππÖµïÙÅ’πêÉŸôôπîÅë•îÅIÖ•êµQ…’°îÖÄ∞Å…Ö•êπëïòπÖççïπ–§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†ââ±Ωç¨à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Åô…Ω¥ÄÙÅë’πùïΩ∏¸πëïòππÖµîÄ¸¸Å…Ö•ê¸πëïòππÖµîÄ¸¸Äâëï»Å·¡ïë•—•Ω∏àÏ4(ÄÄÄÅçΩπÕ–ÅâÖç¨ÄÙÅë’πùïΩ∏¸π…ï—’…πQºÄ¸¸Å…Ö•ê¸π…ï—’…πQºÄ¸¸ÅÏÅ‡ËÄ¿∞ÅËËÅ\†‹‰§∞Å±Öâï∞ËÄâ…Ö’›Öç°–àÅÙÏ4(ÄÄÄÅ—°•Ãπ—…ÖπÕ•—•ΩπQï±ï¡Ω…–°Å’…ç†Åëï∏ÅQï±ï¡Ω…—ï»ÅÈ’ÀÒç¨ÅπÖç†ÄëÌâÖç¨π±Öâï±ÙÉäôÄ∞ÅâÖç¨π‡∞ÅâÖç¨πË∞Å5Ö—†πA$∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπ•πIÖ•êÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπë’πùïΩπI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•Ãπ…Ö•ëI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•Ãπë’πùïΩπ!’êÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¯Å%9MQ9}`§§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡ÄÙÅ%9MQ9}`§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~2 Å]•±±≠Ωµµï∏ÅÈ’ÀÒç¨Å•∏ÄëÌâÖç¨π±Öâï±ÙÉäLÅùïπÖ‘ÅëΩ…–∞Å›ºÅë‘Å…ï•πùïùÖπùï∏Åâ•Õ–ÑÅï•πîÅ…’¡¡îÄ°Õ•µ’±•ï…–§Å•Õ–ÅÖ’ÃÄëÌô…ΩµÙÅµ•—ùï≠Ωµµï∏πÄ∞Äàå›ôî›ê»à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â	…Öπ∏Ä°QÖπ¨∞ÅÕ•µ’±•ï…–§à∞Äâ’–ÅùïØëµ¡ô–ÑÅ]•»ÅÕï°ï∏Å’πÃÅ•∏Åëï»ÅQÖŸï…πî∏à∞Äâ…’¡¡îà§Ï4(ÄÄÄÅÙ§Ï4(ÄÅÙ4(4(ÄÅ±ïÖŸï’πùïΩ∏†§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ…Ö•ëI’∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ±ïÖŸïIÖ•ê†§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπë’πùïΩπI’∏Ï4(ÄÄÄÅ•òÄ†Ö…’∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°\†¥‡–§∞Å\†¥‹»§∞ÄâI’•πï∏ÅŸΩ∏Å-Ö…Ö—†à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅëïòÄÙÅ…’∏πëïòÏ4(ÄÄÄÅ—°•Ãπ—…ÖπÕ•—•ΩπQï±ï¡Ω…–°Åi’ÀÒç¨ÅπÖç†ÄëÌëïòπïπ—…Öπçîπ±Öâï±ÙÉäôÄ∞Åëïòπïπ—…Öπçîπ‡∞Åëïòπïπ—…ÖπçîπË∞Å5Ö—†πA$∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπë’πùïΩπI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•Ãπë’πùïΩπ!’êÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¯Å%9MQ9}`§§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡ÄÙÅ%9MQ9}`§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å·¡ïë•—•Ω∏ÅŸï…±ÖÕÕï∏∏Å‘ÅÕ—ï°Õ–Å›•ïëï»Å•∏ÄëÌëïòπïπ—…Öπçîπ±Öâï±ÙπÄ∞Äàå›ôî›ê»à§Ï4(ÄÄÄÅÙ§Ï4(ÄÅÙ4(4(ÄÄººÉäRäR ÅM—’ôîÄ‹ËÅIÖ•êÉäyQ°…Ω∏Åëï»Å1ïï…óäpÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(4(ÄÄº®®ÅM•µ’±•ï…—îÅIÖ•ëù…’¡¡îËÄ»ÅQÖπ≠Ã∞Ä»Å!ï•±ï»∞Ä‘ÅALÄ°ï°…±•ç†Åùï≠ïππÈï•ç°πï–§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅÕ¡Ö›πIÖ•ëAÖ…—‰°ëïòËÅIÖ•ëïòÄÙÅI%§ÅÏ4(ÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÅçΩπÕ–ÅëïôÃËÅÏÅπÖµîËÅÕ—…•πúÏÅ…Ω±îËÄâQÖπ¨àÅÄâ!ï•±ï»àÅÄâALàÏÅç±Ω—†ËÅπ’µâï»ÏÅ—…•¥ËÅπ’µâï»ÏÅ›ïÖ¡Ω∏ËÅ]ïÖ¡Ωπ%êÏÅôïµÖ±îËÅâΩΩ±ïÖ∏ÅımtÄÙÅl4(ÄÄÄÄÄÅÏÅπÖµîËÄâ	…Öπ∏à∞Å…Ω±îËÄâQÖπ¨à∞Åç±Ω—†ËÄ¡‡ÕÑ—Ñ’Ñ∞Å—…•¥ËÄ¡·åÂÑ»—à∞Å›ïÖ¡Ω∏ËÄâÕç°›ï…–à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâM—’…µâÖ…–à∞Å…Ω±îËÄâQÖπ¨à∞Åç±Ω—†ËÄ¡‡’ÑÕÑ…Ñ∞Å—…•¥ËÄ¡·à‡—ÑÃ»∞Å›ïÖ¡Ω∏ËÄâ°Öµµï»à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ1•Ω…Ñà∞Å…Ω±îËÄâ!ï•±ï»à∞Åç±Ω—†ËÄ¡‡…Ñ’ÑÕÑ∞Å—…•¥ËÄ¡·Ñ’êŸÑ‹∞Å›ïÖ¡Ω∏ËÄâ±ïâïπÕÕ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ5•…Öâï∞à∞Å…Ω±îËÄâ!ï•±ï»à∞Åç±Ω—†ËÄ¡‡ÕÑ…Ñ’Ñ∞Å—…•¥ËÄ¡·âÑÿ·å‡∞Å›ïÖ¡Ω∏ËÄâ±ïâïπÕÕ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ-Öï±•—†à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡’ÑÕÑ…Ñ∞Å—…•¥ËÄ¡·ôôà‹—ê∞Å›ïÖ¡Ω∏ËÄââΩùï∏à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ9Â·Ö…Ñà∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡…î»–Ã‡∞Å—…•¥ËÄ¡‡›Ñ’ôê¿∞Å›ïÖ¡Ω∏ËÄâ±ïï…ïπ°ÖπëÕç°’†à∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ±Ω›ï∏à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡…î—ÑÕÑ∞Å—…•¥ËÄ¡·Ñ’êŸÑ‹∞Å›ïÖ¡Ω∏ËÄâ…Ö¡•ï»à∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâI’πÑà∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡—Ñ…Ñ…Ñ∞Å—…•¥ËÄ¡·ôôÖà‰ƒ∞Å›ïÖ¡Ω∏ËÄâôï’ï…Õ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâΩ…πôï±Ãà∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡ÕÑÃÿÃ¿∞Å—…•¥ËÄ¡·åÂÑ»—à∞Å›ïÖ¡Ω∏ËÄâÈ›ï•°ÖπëÖ·–à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÅtÏ4(ÄÄÄÄººÅM—’ôîÄ‘ƒËÄ»¡ï»µIÖ•êÄ°Q•ïôïπ°ï…Ë§ÄÙÄƒ‰ÅÕ•µ’±•ï…—îÅ5•—Õ¡•ï±ï»4(ÄÄÄÄººÄ†ÃÅQÖπ≠Ã∞Ä–Å!ï•±ï»∞Äƒ»ÅALÄ¨Åë‘§∞Äƒ¡ï»µIÖ•êÅâ±ï•â–Ä‰Ä†»º»º‘§∏4(ÄÄÄÅ•òÄ°ëïòπù…Ω’¡M•ÈîÄ¯ÙÄ»¿§ÅÏ4(ÄÄÄÄÄÅëïôÃπ¡’Õ††4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâ-…•Õ—Ö±±›Öç°îÅ=…•∏à∞Å…Ω±îËÄâQÖπ¨à∞Åç±Ω—†ËÄ¡‡…Ñ—Ñ—Ñ∞Å—…•¥ËÄ¡‡›ôî›ê»∞Å›ïÖ¡Ω∏ËÄâ°Öµµï»à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâMï±ïπîà∞Å…Ω±îËÄâ!ï•±ï»à∞Åç±Ω—†ËÄ¡‡—Ñ’Ñ…Ñ∞Å—…•¥ËÄ¡·ôôî¿‡»∞Å›ïÖ¡Ω∏ËÄâ±ïâïπÕÕ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâQ•ïôïπ…’ôï…•∏Å±âÑà∞Å…Ω±îËÄâ!ï•±ï»à∞Åç±Ω—†ËÄ¡‡…ÑÕÑ’Ñ∞Å—…•¥ËÄ¡‡›ôî›ê»∞Å›ïÖ¡Ω∏ËÄâ±ïâïπÕÕ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâïπ∏à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡ÕÑ—Ñ…Ñ∞Å—…•¥ËÄ¡·Ñ’êŸÑ‹∞Å›ïÖ¡Ω∏ËÄââΩùï∏à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâ1•…Ñà∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡’Ñ…î—Ñ∞Å—…•¥ËÄ¡·ò…Ñ›åÃ∞Å›ïÖ¡Ω∏ËÄâôï’ï…Õ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâÖ……•ç¨à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡—ÑÕÑ…Ñ∞Å—…•¥ËÄ¡·ôôà‹—ê∞Å›ïÖ¡Ω∏ËÄâÕç°›ï…–à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâMÂ±ŸÖ…Ñà∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡…î—ÑÕÑ∞Å—…•¥ËÄ¡‡›ôî›ê»∞Å›ïÖ¡Ω∏ËÄâ…Ö¡•ï»à∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâQ°Ω≠¨à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡ÕÑ…Ñ≈î∞Å—…•¥ËÄ¡·à‡—ÑÃ»∞Å›ïÖ¡Ω∏ËÄâÈ›ï•°ÖπëÖ·–à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâ5•…ï±Ñà∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡ÕÑ…Ñ’Ñ∞Å—…•¥ËÄ¡·âÑÿ·å‡∞Å›ïÖ¡Ω∏ËÄâ±ïï…ïπ°ÖπëÕç°’†à∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÄÄÅÏÅπÖµîËÄâ)Ω…ï∏à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡…Ñ—Ñ’Ñ∞Å—…•¥ËÄ¡·Ñ·îŸôò∞Å›ïÖ¡Ω∏ËÄââΩùï∏à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅêÅΩòÅëïôÃ§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å°ÖÕ†ÄÙÅêππÖµîπÕ¡±•–†àà§π…ïë’çî†°Ñ∞Åå§ÄÙ¯Ä°ÑÄ®ÄÃƒÄ¨Ååπç°Ö…Ωëï–†¿§§Ä¯¯¯Ä¿∞Äƒ‰§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡Ö…—ÃÄÙÅ—°•Ãπ°’µÖπΩ•ê°Ï4(ÄÄÄÄÄÄÄÅÕ≠•∏ËÅM-%9}Q=9Mm°ÖÕ†ÄîÅM-%9}Q=9Lπ±ïπù—°tÄ¸¸ÅM-%9}Q=9Ml¡tÑ∞4(ÄÄÄÄÄÄÄÅç±Ω—†ËÅêπç±Ω—†∞Å—…•¥ËÅêπ—…•¥∞4(ÄÄÄÄÄÄÄÅ°Ö•…M—Â±îËÅêπôïµÖ±îÄ¸Ä»ÄËÅ°ÖÕ†ÄîÄ–∞4(ÄÄÄÄÄÄÄÅ°Ö•…Ω±Ω»ËÅ!%I}=1=IMl°°ÖÕ†Ä¯¯ÄÃ§ÄîÅ!%I}=1=ILπ±ïπù—°tÄ¸¸Ä¡‡…à≈êƒ»∞4(ÄÄÄÄÄÄÄÅôïµÖ±îËÅêπôïµÖ±î∞4(ÄÄÄÄÄÄÄÅôÖçïM°Ö¡îËÄ°°ÖÕ†Ä¯¯Ä‘§ÄîÄ–∞4(ÄÄÄÄÄÄÄÅïÂïΩ±Ω»ËÄ°°ÖÕ†Ä¯¯Ä‹§ÄîÅe}=1=ILπ±ïπù—†∞4(ÄÄÄÄÄÄÄÅâïÖ…êËÅêπôïµÖ±îÄ¸Ä¿ÄËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä»ÄËÄ°°ÖÕ†Ä¯¯Ä‰§ÄîÄ–∞4(ÄÄÄÄÄÄÄÅâ’•±êËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä»ÄËÄ°°ÖÕ†Ä¯¯Äƒƒ§ÄîÄÃ∞4(ÄÄÄÄÄÄÄÅçÖ¡îËÅêπç±Ω—†∞4(ÄÄÄÄÄÄÄÅ°ï±µï–ËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨à∞4(ÄÄÄÄÄÄÄÅ°ΩΩêËÅêπ…Ω±îÄÙÙÙÄâ!ï•±ï»à∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å°ÖπêÄÙÅ¡Ö…—ÃπÖ…µHπ’Õï…Ö—Ñπ°ÖπêÅÖÃÅQ!Iπ…Ω’¿Ï4(ÄÄÄÄÄÅçΩπÕ–Å‹ÄÙÅ—°•Ãπ›ïÖ¡Ωπ5ïÕ†°êπ›ïÖ¡Ω∏§Ï4(ÄÄÄÄÄÅ‹π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»∏ƒ‘Ï4(ÄÄÄÄÄÅ°ÖπêπÖëê°‹§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î°ÄëÌêππÖµïÙÉ
‹ÄëÌêπ…Ω±ïÙÄ°Õ•µ’±•ï…–•Ä∞ÄàçÑ·îŸôòà∞Ä¿∏‹‡§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄ»∏‹‘Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿πÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿π¡ΩÕ•—•Ω∏πçΩ¡‰°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°¡Ö…—Ãπù…Ω’¿§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ‡ÄÙÄ‘»¿Ä¨Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä®Ä‘‘Ï4(ÄÄÄÄÄÅ—°•Ãπ¡Ö…—‰π¡’Õ†°ÏÅπÖµîËÅêππÖµî∞Å…Ω±îËÅêπ…Ω±î∞Åù…Ω’¿ËÅ¡Ö…—Ãπù…Ω’¿∞Å°¿ËÅµÖ‡∞ÅµÖ·!¿ËÅµÖ‡∞ÅçêËÄƒÄ¨Å5Ö—†π…ÖπëΩ¥†§∞Å°ïÖ±êËÄ–∞Å±•µâÃËÅ¡Ö…—Ã∞Å›ïÖ¡Ω∏ËÅêπ›ïÖ¡Ω∏∞ÅÕ›•πùUπ—•∞ËÄ¿∞ÅùÖ•—A°ÖÕîËÅ5Ö—†π…ÖπëΩ¥†§Ä®ÄÿÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å—Öπ≠ÃÄÙÅëïôÃπô•±—ï»†°ê§ÄÙ¯Åêπ…Ω±îÄÙÙÙÄâQÖπ¨à§π±ïπù—†Ï4(ÄÄÄÅçΩπÕ–Å°ïÖ±ï…ÃÄÙÅëïôÃπô•±—ï»†°ê§ÄÙ¯Åêπ…Ω±îÄÙÙÙÄâ!ï•±ï»à§π±ïπù—†Ï4(ÄÄÄÅçΩπÕ–Åë¡ÃÄÙÅëïôÃπô•±—ï»†°ê§ÄÙ¯Åêπ…Ω±îÄÙÙÙÄâALà§π±ïπù—†Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â	…Öπ∏Ä°QÖπ¨∞ÅÕ•µ’±•ï…–§à∞ÅÅIÖ•ëù…’¡¡îÅÕ—ï°–ËÄëÌ—Öπ≠ÕÙÅQÖπ≠Ã∞ÄëÌ°ïÖ±ï…ÕÙÅ!ï•±ï»∞ÄëÌë¡ÕÙÅALÄ†ëÌëïòπù…Ω’¡M•ÈïÙÅM¡•ï±ï»∞Å5•—Õ¡•ï±ï»ÅÕ•µ’±•ï…–§∏ÄëÌëïòπâΩÕÕïÕl¡tÑππÖµïÙÅÈ’ï…Õ–ÉäLÅëëÃÅ›ïú∞ÅiÖ’âï»Å’π—ï…â…ïç°ï∏ÖÄ∞Äâ…’¡¡îà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â1•Ω…ÑÄ°!ï•±ï…•∏∞ÅÕ•µ’±•ï…–§à∞Äâ%ç†Å’πêÅ5•…Öâï∞Å°ï•±ï∏∏Å	±ï•â–Å•∏ÅIï•ç°›ï•—îÅ’πêÅ…Ö’ÃÅÖ’ÃÅëï∏Å]Ö…πÈΩπï∏Ñà∞Äâ…’¡¡îà§Ï4(ÄÅÙ4(4(ÄÄº®®ÅIÖ•êÅâï—…ï—ï∏Ä°AΩ…—Ö∞ÅΩëï»ÅIÖ•ëô•πëï»§Åµ•–Å1Öëî∑qâï…ùÖπú∏Ä®º4(ÄÅïπ—ï…IÖ•ê°•êÄÙÄâ—°…Ω∏à§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π’πùïΩ∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â‘Åâ•Õ–Åâï…ï•—ÃÅ•∏Åï•πï»Å%πÕ—ÖπËÉäLÅŸï…±ÖÕÕîÅÕ•îÅÈ’ï…Õ–ÅÖ¥Å’ÕùÖπùÕ¡Ω…—Ö∞∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπë’ï±M—Ö—îÅÒÅ—°•ÃπΩ’—¡ΩÕ–ÅÒÅ—°•Ãπ›Ö…ç—•ŸîÅÒÅ—°•ÃπÖ…ïπÖM—Ö—î§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â	ïïπëîÅÈ’ï…Õ–Åëï∏Å±Ö’ôïπëï∏ÅAŸ@µ5Ωë’Ã∞ÅâïŸΩ»Åë‘Åëï∏ÅIÖ•êÅâï—…•——Õ–∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âYï…±ÖÕÕîÅÈ’ï…Õ–Å!Ö’ÃÅâÈ‹∏Å•±ëïπ°Ö±±î∞ÅâïŸΩ»Åë‘Åëï∏ÅIÖ•êÅâï—…•——Õ–∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅëïòÄÙÅI%Lπô•πê†°»§ÄÙ¯Å»π•êÄÙÙÙÅ•ê§Ä¸¸ÅI%Ï4(ÄÄÄÅçΩπÕ–Åµ•π1ïŸï∞ÄÙÅ…Ö•ë5•π1ïŸï∞°ëïò§Ï4(ÄÄÄÅ•òÄ†Ö—°•ÃπÖëµ•πΩêÄòòÅ—°•ÃπÕ—Ö—îπ±ïŸï∞ÄÅµ•π1ïŸï∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÄÄÅÉ¬~RHÅ-ï•∏Åi’—…•—–ËÅIÖ•êÉäxëÌëïòππÖµï˜äpÅâ…Ö’ç°–Åµ•πëïÕ—ïπÃÅ1ïŸï∞ÄëÌµ•π1ïŸï±ÙÄ°ïµ¡ôΩ°±ï∏Å1ÿ∏ÄëÌëïòπ…ïçΩµµïπëïë1ïŸï±Ù∞Å…’¡¡îËÄëÌëïòπù…Ω’¡M•ÈïÙÅM¡•ï±ï»§∏Å‘Åâ•Õ–Å1ïŸï∞ÄëÌ—°•ÃπÕ—Ö—îπ±ïŸï±ÙÉäLÅ±ïŸï∞Åï…Õ–Å•∏Åëï»Å]ï±–Å›ï•—ï»ÖÄ∞4(ÄÄÄÄÄÄÄÄàçïòÂÑÂÑà∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Åç‡ÄÙÅëïòπçïπ—ï»π‡Ï4(ÄÄÄÅçΩπÕ–ÅçËÄÙÅëïòπçïπ—ï»πËÏ4(ÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ—°•ÃπÕ—Ö—îπ±ïŸï∞Ï4(ÄÄÄÄººÅM≠Ö±•ï…’πúËÅ≠ï•∏ÅMÖπô–µ5Ωë’ÃÅµï°»ÉäLÅëï»ÅIÖ•êÅ•Õ–ÅõÒ»ÅÕï•∏Å1ïŸï∞ÅùïâÖ’–∞4(ÄÄÄÄººÅëÖÀÒâï»Åﬂëç°Õ–Åï»Åµ•–∏4(ÄÄÄÅçΩπÕ–ÅÕçÖ±îÄÙÄƒ∏¿‘Ä¨Å5Ö—†πµÖ‡†¿∞Å±Ÿ∞Ä¥Åëïòπ…ïçΩµµïπëïë1ïŸï∞§Ä®Ä¿∏¿‘Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¯Å%9MQ9}`§§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡ÄÙÅ%9MQ9}`§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å…’πîÅΩòÅ—°•Ãπ…Ö•ëI’πïÃπô•±—ï»†°»§ÄÙ¯Å»π…Ö•ë%êÄÙÙÙÅëïòπ•ê§§ÅÏ4(ÄÄÄÄÄÅ…’πîπ±•–ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄ°…’πîπµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§πïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ÄÙÄ¿∏ƒ‘Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπç°ïÕ—1ΩΩ—ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄººÄ»¡ï»µIÖ•êËÅëΩ¡¡ï±—îÅ…’¡¡ï∏µALÄÙÅëΩ¡¡ï±—îÅïùπï»µ!@Ä°Ö’ï»Åâ±ï•â–ÅôÖ•»§4(ÄÄÄÅçΩπÕ–Å°¡MçÖ±îÄÙÅëïòπù…Ω’¡M•ÈîÄºÄƒ¿Ï4(ÄÄÄÅçΩπÕ–ÅÕ¡Ö›∏ÄÙÄ°—Â¡îËÅπïµÂQÂ¡î∞Åë‡ËÅπ’µâï»∞ÅëËËÅπ’µâï»∞ÅΩ¡—ÃËÅAÖ…Öµï—ï…ÃÒπù•πïlâµÖ≠ïπïµ‰ât˘lÕtÄÙÅÌÙ§ÄÙ¯4(ÄÄÄÄÄÅ—°•ÃπµÖ≠ïπïµ‰°—Â¡î∞Åç‡Ä¨Åë‡∞ÅçËÄ¨ÅëË∞ÅÏ4(ÄÄÄÄÄÄÄÅëµù5’±–ËÅÕçÖ±î∞Å…Ö•ë%êËÅëïòπ•ê∞Ä∏∏πΩ¡—Ã∞4(ÄÄÄÄÄÄÄÅ°¡5’±–ËÄ°Ω¡—Ãπ°¡5’±–Ä¸¸ÅÕçÖ±î§Ä®Å°¡MçÖ±î∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÅçΩπÕ–ÅâÖÕîÄÙÅëïòπ…ïçΩµµïπëïë1ïŸï∞Ï4(ÄÄÄÅçΩπÕ–ÅÕ—Ω…¥ÄÙÅëïòπ•êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÏ4(ÄÄÄÅçΩπÕ–Åëïï¿ÄÙÅëïòπ•êÄÙÙÙÄâ—•ïôïπ°ï…ËàÏ4(ÄÄÄÄººÅIÖ’¥ÄƒËÅIÖ•êµQ…ÖÕ†4(ÄÄÄÅÕ¡Ö›∏°Õ—Ω…¥ÅÒÅëïï¿Ä¸Äâï±•—îàÄËÄâŸï…ëΩ…âï∏à∞Ä¥ƒ¿∞Ä–ÿ∞ÅÏÅπÖµîËÅëïï¿Ä¸Äâ-…•Õ—Ö±±â…’–àÄËÅÕ—Ω…¥Ä¸ÄâM—’…µﬂëç°—ï»àÄËÄâ1ïï…ïπ≠’±—•Õ–à∞Å±ïŸï∞ËÅâÖÕî∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏»∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏°Õ—Ω…¥ÅÒÅëïï¿Ä¸Äâï±•—îàÄËÄâŸï…ëΩ…âï∏à∞Äƒ¿∞Ä–ÿ∞ÅÏÅπÖµîËÅëïï¿Ä¸Äâ-…•Õ—Ö±±â…’–àÄËÅÕ—Ω…¥Ä¸ÄâM—’…µﬂëç°—ï»àÄËÄâ1ïï…ïπ≠’±—•Õ–à∞Å±ïŸï∞ËÅâÖÕî∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏»∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏†âÕ≠ï±ï—–à∞Ä¥‘∞Ä–»∞ÅÏÅπÖµîËÅëïï¿Ä¸Äâ!ï…Èﬂëç°—ï»µM≠ï±ï—–àÄËÅÕ—Ω…¥Ä¸ÄâM•ïùï∞µM≠ï±ï—–àÄËÄâQ°…Ωπﬂëç°—ï»µM≠ï±ï—–à∞Å±ïŸï∞ËÅâÖÕî∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏»∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏†âÕ≠ï±ï—–à∞Ä‘∞Ä–»∞ÅÏÅπÖµîËÅëïï¿Ä¸Äâ!ï…Èﬂëç°—ï»µM≠ï±ï—–àÄËÅÕ—Ω…¥Ä¸ÄâM•ïùï∞µM≠ï±ï—–àÄËÄâQ°…Ωπﬂëç°—ï»µM≠ï±ï—–à∞Å±ïŸï∞ËÅâÖÕî∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏»∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏†âÕç°ÖµÖπîà∞Ä¿∞Ä‘¿∞ÅÏÅπÖµîËÅëïï¿Ä¸ÄâQ•ïôïπ…’ôï»àÄËÅÕ—Ω…¥Ä¸ÄâM—’…µ…’ôï»àÄËÄâ1ïï…ïπ…’ôï»à∞Å±ïŸï∞ËÅâÖÕîÄ¨Äƒ∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏–∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÄººÅ	ΩÕÃÄƒ4(ÄÄÄÅÕ¡Ö›∏†âï±•—îà∞Ä¿∞Äƒ‡∞ÅÏÅπÖµîËÅëïòπâΩÕÕïÕl¡tÑππÖµî∞Å±ïŸï∞ËÅâÖÕîÄ¨Ä»∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä‰∞Åëµù5’±–ËÅÕçÖ±îÄ®Äƒ∏ÿ∞Å…Ö•ë	ΩÕÃËÄƒ∞ÅÕçÖ±îËÄƒ∏‹ÅÙ§Ï4(ÄÄÄÄººÅIÖ’¥ÄÃËÅŸï…Õ”ë…≠—îÅ]Öç°ï∏4(ÄÄÄÅÕ¡Ö›∏°Õ—Ω…¥ÅÒÅëïï¿Ä¸Äâï±•—îàÄËÄâŸï…ëΩ…âï∏à∞Ä¥ƒ»∞Ä¥–∞ÅÏÅπÖµîËÅëïòπù’Ö…ë1Öâï∞∞Å±ïŸï∞ËÅâÖÕîÄ¨Äƒ∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏ÿ∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏°Õ—Ω…¥ÅÒÅëïï¿Ä¸Äâï±•—îàÄËÄâŸï…ëΩ…âï∏à∞Äƒ»∞Ä¥–∞ÅÏÅπÖµîËÅëïòπù’Ö…ë1Öâï∞∞Å±ïŸï∞ËÅâÖÕîÄ¨Äƒ∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏ÿ∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏†âÕç°ÖµÖπîà∞Ä¥ÿ∞Ä¥ƒ¿∞ÅÏÅπÖµîËÅëïï¿Ä¸Äâ-…•Õ—Ö±±¡…•ïÕ—ï»àÄËÅÕ—Ω…¥Ä¸ÄâM—’…µ¡…•ïÕ—ï»àÄËÄâ1ïï…ïπ¡…•ïÕ—ï»à∞Å±ïŸï∞ËÅâÖÕîÄ¨Ä»∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏‡∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÅÕ¡Ö›∏†âÕç°ÖµÖπîà∞Äÿ∞Ä¥ƒ¿∞ÅÏÅπÖµîËÅëïï¿Ä¸Äâ-…•Õ—Ö±±¡…•ïÕ—ï»àÄËÅÕ—Ω…¥Ä¸ÄâM—’…µ¡…•ïÕ—ï»àÄËÄâ1ïï…ïπ¡…•ïÕ—ï»à∞Å±ïŸï∞ËÅâÖÕîÄ¨Ä»∞Å°¡5’±–ËÅÕçÖ±îÄ®Ä»∏‡∞Å…Ö•ëQ…ÖÕ†ËÅ—…’îÅÙ§Ï4(ÄÄÄÄººÅ	ΩÕÃÄ»Ä°Mç°•±êµ5ïç°Öπ•¨§4(ÄÄÄÅÕ¡Ö›∏†âÕç°ÖµÖπîà∞Ä¿∞Ä¥Ã»∞ÅÏÅπÖµîËÅëïòπâΩÕÕïÕl≈tÑππÖµî∞Å±ïŸï∞ËÅâÖÕîÄ¨ÄÃ∞Å°¡5’±–ËÅÕçÖ±îÄ®Äƒ–∞Åëµù5’±–ËÅÕçÖ±îÄ®Äƒ∏‹∞Å…Ö•ë	ΩÕÃËÄ»∞ÅÕçÖ±îËÄƒ∏‡ÅÙ§Ï4(ÄÄÄÄººÅ	ΩÕÃÄÃÄ°πëâΩÕÃ§4(ÄÄÄÅÕ¡Ö›∏†ââΩÕÃà∞Ä¿∞Ä¥ÿ¿∞ÅÏÅπÖµîËÅëïòπâΩÕÕïÕl…tÑππÖµî∞Å±ïŸï∞ËÅâÖÕîÄ¨Ä‘∞Å°¡5’±–ËÅÕçÖ±îÄ®ÄÃ∏–∞Åëµù5’±–ËÅÕçÖ±îÄ®Äƒ∏‘∞Å…Ö•ë	ΩÕÃËÄÃ∞ÅÕçÖ±îËÄ»∏ÃÅÙ§Ï4(ÄÄÄÅ—°•Ãπ…Ö•ëI’∏ÄÙÅÏ4(ÄÄÄÄÄÅëïò∞ÅÕ—ÖùîËÄ¿∞Å…’πïÃËÄ¿∞4(ÄÄÄÄÄÅç°ïç≠¡Ω•π–ËÅÏÅ‡ËÅç‡∞ÅËËÅçËÄ¨Äÿ»ÅÙ∞4(ÄÄÄÄÄÅ…ï—’…πQºËÅ—°•Ãπ•πÕ—ÖπçïIï—’…πAΩ•π–°ëïòπïπ—…Öπçî§∞4(ÄÄÄÄÄÅ…ï›Ö…ëïêËÅôÖ±Õî∞ÅÕ—Ö…—ïë–ËÅ—°•ÃππΩ‹∞4(ÄÄÄÅÙÏ4(ÄÄÄÅ—°•Ãπ•πIÖ•êÄÙÅ—…’îÏ4(ÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅ—…’îÏ4(ÄÄÄÅ—°•Ãπ—…ÖπÕ•—•ΩπQï±ï¡Ω…–†4(ÄÄÄÄÄÅÅIÖ•êËÄëÌëïòππÖµïÙÄ†ëÌëïòπù…Ω’¡M•ÈïÙÅM¡•ï±ï»∞Å…’¡¡îÅÕ•µ’±•ï…–§ÉäôÄ∞4(ÄÄÄÄÄÅç‡∞ÅçËÄ¨Äÿ»∞Ä¿∞4(ÄÄÄÄÄÄ†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ¡Ö›πIÖ•ëAÖ…—‰°ëïò§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩµ¿ÄÙÅëïòπù…Ω’¡M•ÈîÄ¯ÙÄ»¿Ä¸ÄàÃÅQÖπ≠Ã∞Ä–Å!ï•±ï»∞Äƒ»ÅALàÄËÄà»ÅQÖπ≠Ã∞Ä»Å!ï•±ï»∞Ä‘ÅALàÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~FDÅIÖ•êÉäxëÌëïòππÖµï˜äpÄ†ëÌëïòπù…Ω’¡M•ÈïÙÅM¡•ï±ï»§ËÅKë’µîÅë•îÄëÌëïòπ—…ÖÕ°1Öâï±ÙÅ›ïúÑÅï•πîÄëÌëïòπù…Ω’¡M•ÈîÄ¥Ä≈ÙÅ5•—Õ¡•ï±ï»ÅÕ•πêÅÕ•µ’±•ï…–Ä†ëÌçΩµ¡Ù§πÄ∞ÅëïòπÖççïπ–§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌ—°•ÃπÕ—Ö—îππÖµïÙÅâï—…•—–Åëï∏ÅIÖ•êÉäxëÌëïòππÖµï˜äpÅµ•–ÅÕ•µ’±•ï…—ï»ÄëÌëïòπù…Ω’¡M•Èïıï»µ…’¡¡îπÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅÙ∞4(ÄÄÄÄ§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÖç—•ŸÖ—ïIÖ•ëI’πî°…Ö•ë%êËÅÕ—…•πú∞Å•πëï‡ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπ…Ö•ëI’∏Ï4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÅ…’∏πëïòπ•êÄÑÙÙÅ…Ö•ë%êÅÒÅ…’∏πÕ—ÖùîÄÑÙÙÄÃ§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å•îÄëÌ…’∏¸πëïòπ…’πï9ÖµîÄ¸¸ÄâM•ïùï∞âÙÅÕç°±Öôï∏ÉäLÅï…Õ–Å	ΩÕÃÄƒÅ’πêÅë•îÅ_ëç°—ï»ÅâïÕ•ïùï∏ÖÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å…’πîÄÙÅ—°•Ãπ…Ö•ëI’πïÃπô•πê†°»§ÄÙ¯Å»π…Ö•ë%êÄÙÙÙÅ…Ö•ë%êÄòòÅ»π•πëï‡ÄÙÙÙÅ•πëï‡§Ï4(ÄÄÄÅ•òÄ†Ö…’πîÅÒÅ…’πîπ±•–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å•ïÕïÃÄëÌ…’∏πëïòπ…’πï9ÖµïÙÅ±ï’ç°—ï–Åâï…ï•—ÃπÄ§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ…’πîπ±•–ÄÙÅ—…’îÏ4(ÄÄÄÄ°…’πîπµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§πïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ÄÙÄ»Ï4(ÄÄÄÅ…’∏π…’πïÃ¨¨Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â…•ëë±îà∞Äâ…’πïπÕ—ï•∏à§ÏÄººÅM—’ôîÄ»‹ËÅIÖ•êµM•ïùï∞4(ÄÄÄÅ—°•Ãπâ’…Õ–°…’πîπµïÕ†π¡ΩÕ•—•Ω∏πç±Ωπî†§∞Å…’∏πëïòπÖççïπ–∞Ä–¿∞Ä–∏‘§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÅ•òÄ°…’∏π…’πïÃÄ¯ÙÄ»§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å	ï•ëîÄëÌ…’∏πëïòπ…’πï9ÖµïÙÅÖ≠—•ÿÉäLÅëï»ÅMç°•±êÅŸΩ∏ÄëÌ…’∏πëïòπâΩÕÕïÕl≈tÑππÖµïÙÅ•Õ–Åùïâ…Ωç°ï∏ÑÅ)ï—È–ÅÖ±±ïÃÅÖ’òÅ	ΩÕÃÄ»ÖÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â9Â·Ö…ÑÄ°AL∞ÅÕ•µ’±•ï…–§à∞ÄâMç°•±êÅ’π—ï∏ÑÅ	’…Õ–ÅÖ’òÅ	ΩÕÃÄ»Ñà∞Äâ…’¡¡îà§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌ…’∏πëïòπ…’πï9ÖµïÙÅÖ≠—•Ÿ•ï…–Ä†ëÌ…’∏π…’πïÕÙº»§∏ÅÖÃÅÈ›ï•—îÅÕ—ï°–ÅÖ’òÅëï»ÅÖπëï…ï∏ÅMï•—îÖÄ∞Å…’∏πëïòπÖççïπ–§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅΩ¡ïπIÖ•ë°ïÕ–°…Ö•ë%êËÅÕ—…•πú§ÅÏ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπ…Ö•ëI’∏Ï4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÅ…’∏πëïòπ•êÄÑÙÙÅ…Ö•ë%ê§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°—°•Ãπç°ïÕ—1ΩΩ—ïê§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â•îÅIÖ•êµQ…’°îÅ•Õ–Åâï…ï•—ÃÅ±ïï»∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°…’∏πÕ—ÖùîÄÄ‘§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å•∏ÅM•ïùï∞ÅŸï…Õ¡ï……–Åë•îÅQ…’°îÉäLÅâïÕ•ïùîÅÈ’ï…Õ–ÄëÌ…’∏πëïòπâΩÕÕïÕl…tÑππÖµïÙÖÄ∞Å…’∏πëïòπÖççïπ–§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπç°ïÕ—1ΩΩ—ïêÄÙÅ—…’îÏ4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â—…ïÖÕ’…îà∞ÄâÕç°Ö—Ëà§ÏÄººÅM—’ôîÄ»‹ËÅIÖ•êµQ…’°î4(ÄÄÄÅçΩπÕ–Åâ•úÄÙÅ…’∏πëïòπù…Ω’¡M•ÈîÄ¯ÙÄ»¿Ï4(ÄÄÄÅçΩπÕ–ÅùΩ±êÄÙÄ°â•úÄ¸Äƒ‘¿¿ÄËÄ‘¿¿§Ä¨Å5Ö—†π…Ω’πê°5Ö—†π…ÖπëΩ¥†§Ä®Ä°â•úÄ¸Äƒ¿¿¿ÄËÄ–¿¿§§Ï4(ÄÄÄÅ—°•ÃπÕ—Ö—îπùΩ±êÄ¨ÙÅùΩ±êÏ4(ÄÄÄÅ—°•ÃπÖëë%—ï¥†âïëï±Õ—ï•∏à∞Åâ•úÄ¸Ä‡ÄËÄÃ§Ï4(ÄÄÄÅ—°•ÃπÖëë%—ï¥†â’µâ…Ö±Õ¡±•——ï»à∞Åâ•úÄ¸Ä‡¿ÄËÄÃ¿§Ï4(ÄÄÄÅ•òÄ°…’∏πëïòπ±ΩΩ—%—ï¥ÄÑÙÙÄâ’µâ…Ö±Õ¡±•——ï»à§Å—°•ÃπÖëë%—ï¥°…’∏πëïòπ±ΩΩ—%—ï¥∞Äƒ§Ï4(ÄÄÄÅçΩπÕ–ÅùïÖ»ÄÙÅ…Ω±±ïÖ»°5Ö—†πµÖ‡°—°•ÃπÕ—Ö—îπ±ïŸï∞∞Å…’∏πëïòπ…ïçΩµµïπëïë1ïŸï∞§∞Ä¿∏‰∞Å…’∏πëïòπÕï—%ê§Ï4(ÄÄÄÅπΩ—ï·¡ï…—•Õî°—°•ÃπÕ—Ö—î∞ÅùïÖ»§Ï4(ÄÄÄÅ—°•ÃπÕ—Ö—îπùïÖ»π¡’Õ†°ùïÖ»§Ï4(ÄÄÄÅ—°•ÃπÖπ•µÖ—ï°ïÕ—=¡ï∏°Å…Ö•êËëÌ…Ö•ë%ëıÄ§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠ÃπΩπ1ΩΩ–¸∏°ÅIÖ•êµQ…’°îËÄëÌ…’∏πëïòππÖµïıÄ∞Ål4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~™dà∞ÅπÖµîËÄâΩ±êà∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçôôê‘—òà∞ÅçΩ’π–ËÅùΩ±êÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~J8à∞ÅπÖµîËÄâëï±Õ—ï•∏à∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàå‡≈ê—ôÑà∞ÅçΩ’π–ËÅâ•úÄ¸Ä‡ÄËÄÃÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~R∏à∞ÅπÖµîËÄâUµâ…Ö∞µM¡±•——ï»à∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçâÑÿ·å‡à∞ÅçΩ’π–ËÅâ•úÄ¸Ä‡¿ÄËÄÃ¿ÅÙ∞4(ÄÄÄÄÄÄ∏∏∏°…’∏πëïòπ±ΩΩ—%—ï¥ÄÑÙÙÄâ’µâ…Ö±Õ¡±•——ï»à4(ÄÄÄÄÄÄÄÄ¸ÅmÏÅ•çΩ∏ËÅ%Q5Mm…’∏πëïòπ±ΩΩ—%—ïµt¸π•çΩ∏Ä¸¸Äã¬~:Hà∞ÅπÖµîËÅ%Q5Mm…’∏πëïòπ±ΩΩ—%—ïµt¸ππÖµîÄ¸¸Å…’∏πëïòπ±ΩΩ—%—ï¥∞Åëï—Ö•∞ËÄâIÖ•êµ	ï’—îà∞ÅçΩ±Ω»ËÄàçôôà‹—êà∞ÅçΩ’π–ËÄƒÅıt4(ÄÄÄÄÄÄÄÄËÅmt§∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄãäjSæ‚<à∞ÅπÖµîËÅùïÖ»ππÖµî∞Åëï—Ö•∞ËÅÅ\ÄëÌùïÖ»πÕçΩ…ïÙÉ
‹ÄëÌlâïﬂŸ°π±•ç†à∞âUπùïﬂŸ°π±•ç†à∞âMï±—ï∏à∞â¡•Õç†à∞â1ïùïπìë»âumùïÖ»π…Ö…•—ÂuıÄ∞ÅçΩ±Ω»ËÅlàçà¡âïå‘à∞àå‡≈å‹‡–à∞àåÿ—à’òÿà∞àçâÑÿ·å‡à∞àçôôà‹—êâumùïÖ»π…Ö…•—ÂtÄ¸¸Äàçî·ëçå¿à∞ÅçΩ’π–ËÄƒÅÙ∞4(ÄÄÄÅt§Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°πï‹ÅQ!IπYïç—Ω»Ã°…’∏πëïòπçïπ—ï»π‡Ä¨Äƒƒ∞Äƒ∏‡∞Å…’∏πëïòπçïπ—ï»πËÄ¥Äÿÿ§∞Äàçôôà‹—êà∞Ä‘»§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â±ΩΩ–à§Ï4(ÄÅÙ4(4(ÄÄº®®ÅπëâΩÕÃÅùïôÖ±±ï∏ËÅIÖ•êµ	ï±Ω°π’πúÄ¨Åï•πµÖ∞Å¡…ºÅ]Ωç°îÅë•îÅù…ø}îÅ]Ωç°ïπâï±Ω°π’πú∏Ä®º4(ÄÅ¡…•ŸÖ—îÅçΩµ¡±ï—ïIÖ•ê†§ÅÏ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπ…Ö•ëI’∏Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÅ…’∏π…ï›Ö…ëïê§Å…ï—’…∏Ï4(ÄÄÄÅ…’∏π…ï›Ö…ëïêÄÙÅ—…’îÏ4(ÄÄÄÅ…’∏πÕ—ÖùîÄÙÄ‘Ï4(ÄÄÄÅçΩπÕ–Åµ•π’—ïÃÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê†°—°•ÃππΩ‹Ä¥Å…’∏πÕ—Ö…—ïë–§ÄºÄÿ¿§§Ï4(ÄÄÄÅÃπ…Ö•ë±ïÖ…Ã¨¨Ï4(ÄÄÄÅÃπ…Ö•ë±ïÖ…Õ	Â%ëm…’∏πëïòπ•ëtÄÙÄ°Ãπ…Ö•ë±ïÖ…Õ	Â%ëm…’∏πëïòπ•ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÅ•òÄ°Ãπ…Ö•ë	ïÕ—5•π’—ïÃÄÙÙÙÄ¿ÅÒÅµ•π’—ïÃÄÅÃπ…Ö•ë	ïÕ—5•π’—ïÃ§ÅÃπ…Ö•ë	ïÕ—5•π’—ïÃÄÙÅµ•π’—ïÃÏ4(ÄÄÄÅçΩπÕ–ÅâïÕ—Ω…IÖ•êÄÙÅÃπ…Ö•ë	ïÕ—5•π’—ïÕ	Â%ëm…’∏πëïòπ•ëtÄ¸¸Ä¿Ï4(ÄÄÄÅ•òÄ°âïÕ—Ω…IÖ•êÄÙÙÙÄ¿ÅÒÅµ•π’—ïÃÄÅâïÕ—Ω…IÖ•ê§ÅÃπ…Ö•ë	ïÕ—5•π’—ïÕ	Â%ëm…’∏πëïòπ•ëtÄÙÅµ•π’—ïÃÏ4(ÄÄÄÅçΩπÕ–Åâ•úÄÙÅ…’∏πëïòπù…Ω’¡M•ÈîÄ¯ÙÄ»¿Ï4(ÄÄÄÅçΩπÕ–ÅùΩ±êÄÙÅâ•úÄ¸Ä»–¿¿ÄËÄ‰¿¿Ï4(ÄÄÄÅçΩπÕ–Å—Ω≠ïπÃÄÙÅâ•úÄ¸Ä–»¿ÄËÄƒÿ¿Ï4(ÄÄÄÅçΩπÕ–ÅÕ°Ö…ëÃÄÙÅâ•úÄ¸Äƒƒ¿ÄËÄ–‘Ï4(ÄÄÄÅÃπùΩ±êÄ¨ÙÅùΩ±êÏ4(ÄÄÄÅÃπôÖç—•ΩπQΩ≠ïπÃÄ¨ÙÅ—Ω≠ïπÃÏ4(ÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄ»¿¿Ï4(ÄÄÄÅ—°•ÃπÖëë%—ï¥†â’µâ…Ö±Õ¡±•——ï»à∞ÅÕ°Ö…ëÃ§Ï4(ÄÄÄÅ—°•ÃπùÖ•πa¿°â•úÄ¸Ä»–¿¿ÄËÄƒ‘¿¿§Ï4(ÄÄÄÅçΩπÕ–ÅùïÖ»ÄÙÅ…Ω±±ïÖ»°5Ö—†πµÖ‡°Ãπ±ïŸï∞∞Å…’∏πëïòπ…ïçΩµµïπëïë1ïŸï∞§∞Ä¿∏‡‘∞Å…’∏πëïòπÕï—%ê§Ï4(ÄÄÄÅÃπùïÖ»π¡’Õ†°ùïÖ»§Ï4(ÄÄÄÅçΩπÕ–Åπï›·¡ï…—•ÕîÄÙÅπΩ—ï·¡ï…—•Õî°Ã∞ÅùïÖ»§Ï4(ÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†»¿§Ï4(ÄÄÄÅÃπŸΩ•ëÕÕïπçîÄ¨ÙÅâ•úÄ¸Ä‡ÄËÄÃÏ4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âë’πùïΩ∏à∞Å…’∏πëïòπ•ê∞Äƒ∞ÅlâÖπ‰ât§Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â…Ö•êà∞Å…’∏πëïòπ•ê∞Äƒ∞ÅlâÖπ‰ât§Ï4(ÄÄÄÄººÅM—’ôîÄƒÃËÅﬂŸç°ïπ—±•ç°îÅIÖ•êµ!ï…Ö’ÕôΩ…ëï…’πúÅï…õÒ±±–¸4(ÄÄÄÅçΩπÕ–Åç°Ö±±ïπùîÄÙÅ›ïï≠±ÂIÖ•ë°Ö±±ïπùî†§Ï4(ÄÄÄÅ•òÄ°ç°Ö±±ïπùîπ—Ö…ùï–ÄÙÙÙÄâÖπ‰àÅÒÅç°Ö±±ïπùîπ—Ö…ùï–ÄÙÙÙÅ…’∏πëïòπ•ê§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕ–ÄÙÅ¡ï…•ΩëA…Ωù…ïÕÃ°Ãπ›ïï≠±Â°Ö±±ïπùïA…Ωù…ïÕÃ∞Åç°Ö±±ïπùîπ•ê∞Å›ïï≠-ï‰†§§Ï4(ÄÄÄÄÄÅ•òÄ†ÖÕ–πç±Ö•µïêÄòòÅÕ–π¡…Ωù…ïÕÃÄÅç°Ö±±ïπùîπçΩ’π–§ÅÏ4(ÄÄÄÄÄÄÄÅÕ–π¡…Ωù…ïÕÃÄÙÅ5Ö—†πµ•∏°ç°Ö±±ïπùîπçΩ’π–∞ÅÕ–π¡…Ωù…ïÕÃÄ¨Äƒ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°Õ–π¡…Ωù…ïÕÃÄ¯ÙÅç°Ö±±ïπùîπçΩ’π–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅÃπ…Ö•ë°Ö±±ïπùï]ïï¨ÄÙÅ›ïï≠-ï‰†§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~FDÅ_Ÿç°ïπ—±•ç°îÅIÖ•êµ!ï…Ö’ÕôΩ…ëï…’πúÅùïÕç°Öôô–ËÉäxëÌç°Ö±±ïπùîπ—•—±ï˜äpÉäLÅ	ï±Ω°π’πúÅ•¥ÅπëùÖµîµïπÕ—ï»Ä°8§ÅÖâ°Ω±ï∏ÖÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~FDÅI%Å	M!1=MM8ËÄëÌ…’∏πëïòππÖµïÙÄ†ëÌµ•π’—ïÕÙÅ5•∏∏§ÑÄ¨ëÌùΩ±ëÙÅΩ±ê∞Ä¨ëÌ—Ω≠ïπÕÙÅ5Ö…≠ï∏∞Ä¨ëÌÕ°Ö…ëÕÙÅUµâ…Ö∞µM¡±•——ï»∞Ä¨ëÌâ•úÄ¸Ä‡ÄËÄÕÙÅ1ïï…ïπïÕÕïπË∞ÄëÌùïÖ»ππÖµïÙÄ°\ÄëÌùïÖ»πÕçΩ…ïÙ§ëÌπï›·¡ï…—•ÕîÄ¸ÅÄÉ
‹Å9ï’îÅ·¡ï…—•ÕîÄëÌÃπï·¡ï…—•ÕïÙÖÄÄËÄàâÙ∏ÉYôôπîÅë•îÅIÖ•êµQ…’°îÉäLÅëï»É¬~2 ÅQï±ï¡Ω…—ï»ÅëÖ°•π—ï»Åâ…•πù–Åë•ç†ÅÈ’ÀÒç¨ÅπÖç†ÄëÌ…’∏π…ï—’…πQºπ±Öâï±ÙÖÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ°Ö–Åëï∏ÅIÖ•êÉäxëÌ…’∏πëïòππÖµï˜äpÅÖâùïÕç°±ΩÕÕï∏ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âM—’…µâÖ…–Ä°QÖπ¨∞ÅÕ•µ’±•ï…–§à∞ÄâπëâΩÕÃÅ±•ïù–ÑÅM—Ö…≠ï»ÅIÖ•ê∞ÅÖ±±î∏ÅQ…’°îÅπ•ç°–ÅŸï…ùïÕÕï∏Ñà∞Äâ…’¡¡îà§Ï4(ÄÄÄÄººÅ_Ÿç°ïπ—±•ç°îÅIÖ•êµ	ï±Ω°π’πúÄ°ï•πµÖ∞Å¡…ºÅ-Ö±ïπëï…›Ωç°î§4(ÄÄÄÅçΩπÕ–Å›ïï¨ÄÙÅ›ïï≠-ï‰†§Ï4(ÄÄÄÅ•òÄ†°Ãπ…Ö•ë]ïï≠±Â]ïï≠Õm…’∏πëïòπ•ëtÄ¸¸Äàà§ÄÑÙÙÅ›ïï¨§ÅÏ4(ÄÄÄÄÄÅÃπ…Ö•ë]ïï≠±Â]ïï≠Õm…’∏πëïòπ•ëtÄÙÅ›ïï¨Ï4(ÄÄÄÄÄÅ•òÄ°…’∏πëïòπ•êÄÙÙÙÄâ—°…Ω∏à§ÅÃπ…Ö•ë]ïï≠±Â]ïï¨ÄÙÅ›ïï¨Ï4(ÄÄÄÄÄÅçΩπÕ–Å›ïï≠±ÂïÖ»ÄÙÅ…Ω±±ïÖ»°5Ö—†πµÖ‡°Ãπ±ïŸï∞∞Å…’∏πëïòπ…ïçΩµµïπëïë1ïŸï∞§∞Ä¿∏‰‹∞Å…’∏πëïòπÕï—%ê§Ï4(ÄÄÄÄÄÅÃπùïÖ»π¡’Õ†°›ïï≠±ÂïÖ»§Ï4(ÄÄÄÄÄÅπΩ—ï·¡ï…—•Õî°Ã∞Å›ïï≠±ÂïÖ»§Ï4(ÄÄÄÄÄÅÃπùΩ±êÄ¨ÙÅâ•úÄ¸Ä–¿¿¿ÄËÄƒ‘¿¿Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë%—ï¥†â’µâ…Ö±Õ¡±•——ï»à∞Åâ•úÄ¸Äƒ‘¿ÄËÄÿ¿§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~:Å_Ÿç°ïπ—±•ç°îÅIÖ•êµ	ï±Ω°π’πúÄ†ëÌ…’∏πëïòππÖµïÙ§ËÄ¨ëÌâ•úÄ¸Ä–¿¿¿ÄËÄƒ‘¿¡ÙÅΩ±ê∞Ä¨ëÌâ•úÄ¸Äƒ‘¿ÄËÄÿ¡ÙÅUµâ…Ö∞µM¡±•——ï»Å’πêÄëÌ›ïï≠±ÂïÖ»ππÖµïÙÄ°\ÄëÌ›ïï≠±ÂïÖ»πÕçΩ…ïÙëÌ›ïï≠±ÂïÖ»π…Ö…•—‰Ä¯ÙÄ–Ä¸Äà∞Å19HÑàÄËÄàâÙ§ÑÅ;ëç°Õ—îÅ]Ωç°îÅ›•ïëï»ÅŸï…õÒùâÖ»πÄ∞ÄàçâÑÿ·å‡à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅï…£ë±–Åë•îÅﬂŸç°ïπ—±•ç°îÅIÖ•êµ	ï±Ω°π’πúÅõÒ»ÉäxëÌ…’∏πëïòππÖµï˜äpπÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å_Ÿç°ïπ—±•ç°îÅ	ï±Ω°π’πúÅõÒ»ÉäxëÌ…’∏πëïòππÖµï˜äpÅ°ÖÕ–Åë‘Åë•ïÕîÅ]Ωç°îÅÕç°Ω∏Åï…°Ö±—ï∏ÉäLÅëï»ÅÖπëï…îÅIÖ•êÅ°Ö–Åï•πîÅï•ùïπîÅ]Ωç°ïπâï±Ω°π’πúπÄ∞ÄàåÂëàÕÑ‡à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÅÙ4(4(ÄÅ±ïÖŸïIÖ•ê†§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•Ãπ…Ö•ëI’∏ÄòòÄÖ—°•Ãπ•πIÖ•ê§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅëïòÄÙÅ—°•Ãπ…Ö•ëI’∏¸πëïòÄ¸¸ÅI%Ï4(ÄÄÄÅ—°•Ãπ—…ÖπÕ•—•ΩπQï±ï¡Ω…–°Åi’ÀÒç¨ÅπÖç†ÄëÌëïòπïπ—…Öπçîπ±Öâï±ÙÉäôÄ∞Åëïòπïπ—…Öπçîπ‡∞Åëïòπïπ—…ÖπçîπËÄ¨Ä‹∞Å5Ö—†πA$∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ•πIÖ•êÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπ…Ö•ëI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•Ãπë’πùïΩπ!’êÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¯Å%9MQ9}`§§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡ÄÙÅ%9MQ9}`§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅIÖ•êÅŸï…±ÖÕÕï∏∏Å‘ÅÕ—ï°Õ–Å›•ïëï»Å•∏ÄëÌëïòπïπ—…Öπçîπ±Öâï±ÙπÄ∞Äàå›ôî›ê»à§Ï4(ÄÄÄÅÙ§Ï4(ÄÅÙ4(4(ÄÄº®®ÅIÖ•êµâ±Ö’òÅ¡ÀÒôï∏ËÅQΩ…î∞Åi•ï±î∞Å°ïç≠¡Ω•π—Ã∏Ä®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïIÖ•ê†§ÅÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅùÖ—îÅΩòÅ—°•Ãπ…Ö•ëÖ—ïÃ§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅΩ¡ï∏ÄÙÄÑÖ—°•Ãπ…Ö•ëI’∏ÄòòÅ—°•Ãπ…Ö•ëI’∏πëïòπ•êÄÙÙÙÅùÖ—îπ…Ö•ë%êÄòòÅ—°•Ãπ…Ö•ëI’∏πÕ—ÖùîÄ¯ÅùÖ—îπÕ—ÖùîÏ4(ÄÄÄÄÄÅùÖ—îπµïÕ†πŸ•Õ•â±îÄÙÄÖΩ¡ï∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπ…Ö•ëI’∏Ï4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÄÖ—°•Ãπ•πIÖ•ê§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅëïòÄÙÅ…’∏πëïòÏ4(ÄÄÄÅçΩπÕ–ÅÖ±•ŸïQ…ÖÕ†ÄÙÄ°µ•πhËÅπ’µâï»∞ÅµÖ·hËÅπ’µâï»§ÄÙ¯4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπ…Ö•ëQ…ÖÕ†ÄòòÅîπ…Ö•ë%êÄÙÙÙÅëïòπ•êÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêàÄòò4(ÄÄÄÄÄÄÄÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¯Åëïòπçïπ—ï»πËÄ¨Åµ•πhÄòòÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄÅëïòπçïπ—ï»πËÄ¨ÅµÖ·h§π±ïπù—†Ï4(ÄÄÄÅçΩπÕ–ÅâΩÕÕ±•ŸîÄÙÄ°∏ËÅπ’µâï»§ÄÙ¯4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃπÕΩµî†°î§ÄÙ¯Åîπ…Ö•ë	ΩÕÃÄÙÙÙÅ∏ÄòòÅîπ…Ö•ë%êÄÙÙÙÅëïòπ•êÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§Ï4(ÄÄÄÅ•òÄ°…’∏πÕ—ÖùîÄÙÙÙÄ¿ÄòòÅÖ±•ŸïQ…ÖÕ††Ã–∞Ä‹‘§ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÅ…’∏πÕ—ÖùîÄÙÄƒÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅQΩ»ÅΩôôï∏ÑÅ	ΩÕÃÄƒËÄëÌëïòπâΩÕÕïÕl¡tÑππÖµïÙ∏ÄëÌëïòπâΩÕÕïÕl¡tÑπµïç°Öπ•çıÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°…’∏πÕ—ÖùîÄÙÙÙÄƒÄòòÄÖâΩÕÕ±•Ÿî†ƒ§§ÅÏ4(ÄÄÄÄÄÅ…’∏πÕ—ÖùîÄÙÄ»Ï4(ÄÄÄÄÄÅ…’∏πç°ïç≠¡Ω•π–ÄÙÅÏÅ‡ËÅëïòπçïπ—ï»π‡Ä¥Ä‘∞ÅËËÅëïòπçïπ—ï»πËÅÙÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å	ΩÕÃÄƒÅùïôÖ±±ï∏ÑÅ°ïç≠¡Ω•π–ÅùïÕï—È–ÉäLÅë•îÄëÌëïòπù’Ö…ë1Öâï±ÙÅ›Ö…—ï∏πÄ∞Äàå›ôî›ê»à§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°…’∏πÕ—ÖùîÄÙÙÙÄ»ÄòòÅÖ±•ŸïQ…ÖÕ††¥ƒÿ∞Äÿ§ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÅ…’∏πÕ—ÖùîÄÙÄÃÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å	ΩÕÃÄ»ËÄëÌëïòπâΩÕÕïÕl≈tÑππÖµïÙ∏ÄëÌëïòπâΩÕÕïÕl≈tÑπµïç°Öπ•çıÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°…’∏πÕ—ÖùîÄÙÙÙÄÃÄòòÄÖâΩÕÕ±•Ÿî†»§§ÅÏ4(ÄÄÄÄÄÅ…’∏πÕ—ÖùîÄÙÄ–Ï4(ÄÄÄÄÄÅ…’∏πç°ïç≠¡Ω•π–ÄÙÅÏÅ‡ËÅëïòπçïπ—ï»π‡Ä¥Ä‘∞ÅËËÅëïòπçïπ—ï»πËÄ¥Ä–¿ÅÙÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å	ΩÕÃÄ»ÅùïôÖ±±ï∏ÑÅ°ïç≠¡Ω•π–ÅùïÕï—È–ÉäLÅπëâΩÕÃËÄëÌëïòπâΩÕÕïÕl…tÑππÖµïÙ∏ÄëÌëïòπâΩÕÕïÕl…tÑπµïç°Öπ•çıÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅΩâ©ïç—•ŸïÃÄÙÅl4(ÄÄÄÄÄÅÅKë’µîÅë•îÄëÌëïòπ—…ÖÕ°1Öâï±ÙÅ›ïúÄ†ëÌÖ±•ŸïQ…ÖÕ††Ã–∞Ä‹‘•ÙÉÒâ…•ú•Ä∞4(ÄÄÄÄÄÅÅ	ΩÕÃÄƒºÃËÄëÌëïòπâΩÕÕïÕl¡tÑππÖµïÙÉäLÅëëÃÅ›ïú∞ÅiÖ’âï»Å’π—ï…â…ïç°ï∏ÖÄ∞4(ÄÄÄÄÄÅÅ	ïÕ•ïùîÅë•îÄëÌëïòπù’Ö…ë1Öâï±ÙÄ†ëÌÖ±•ŸïQ…ÖÕ††¥ƒÿ∞Äÿ•ÙÉÒâ…•ú•Ä∞4(ÄÄÄÄÄÅ…’∏π…’πïÃÄ¯ÙÄ»4(ÄÄÄÄÄÄÄÄ¸ÅÅ	ΩÕÃÄ»ºÃËÄëÌëïòπâΩÕÕïÕl≈tÑππÖµïÙÉäLÅMç°•±êÅùïâ…Ωç°ï∏∞Å	’…Õ–ÖÄ4(ÄÄÄÄÄÄÄÄËÅÅ	ΩÕÃÄ»ºÃËÄëÌëïòπâΩÕÕïÕl≈tÑππÖµïÙÉäLÄëÌëïòπ…’πï9ÖµïÙÅÖ≠—•Ÿ•ï…ï∏Ä†ëÌ…’∏π…’πïÕÙº»∞ÅQÖÕ—îÅ§ÖÄ∞4(ÄÄÄÄÄÅÅπëâΩÕÃÄÃºÃËÄëÌëïòπâΩÕÕïÕl…tÑππÖµïÙÉäLÅ]Ö…πÈΩπï∏ÄòÅ]’—¡°ÖÕîÅâïÖç°—ï∏ÖÄ∞4(ÄÄÄÄÄÄâIÖ•êÅÖâùïÕç°±ΩÕÕï∏ÑÅIÖ•êµQ…’°îÉŸôôπï∏ÄòÅÖ¥ÅAΩ…—Ö∞ÅŸï…±ÖÕÕï∏∏à∞4(ÄÄÄÅtÏ4(ÄÄÄÅ—°•Ãπë’πùïΩπ!’êÄÙÅÏ4(ÄÄÄÄÄÅπÖµîËÅÉ¬~FDÅIÖ•êËÄëÌëïòππÖµïıÄ∞4(ÄÄÄÄÄÅΩâ©ïç—•ŸîËÅΩâ©ïç—•ŸïÕm…’∏πÕ—ÖùïtÄ¸¸ÅΩâ©ïç—•ŸïÕl’tÑ∞4(ÄÄÄÄÄÅë•ôô•ç’±—‰ËÅÄëÌëïòπù…Ω’¡M•ÈïÙÅM¡•ï±ï»É
‹Å…’¡¡îÅÕ•µ’±•ï…—Ä∞4(ÄÄÄÅÙÏ4(ÄÅÙ4(4(ÄÄº®®Å’πùïΩ∏µâ±Ö’òÅ¡ÀÒôï∏ËÅQΩ…îÉŸôôπï∏∞Åi•ï±îÅÖπÈï•ùï∏∞ÅÖ±±ï∏ÅÖ’Õ≥ŸÕï∏∏Ä®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï’πùïΩ∏°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–Å…’∏ÄÙÅ—°•Ãπë’πùïΩπI’∏Ï4(ÄÄÄÄººÅQΩ…îÅÕ•ç°—âÖ»Ω’πÕ•ç°—âÖ»Å©îÅπÖç†ÅΩ…—Õç°…•—–4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅùÖ—îÅΩòÅ—°•Ãπë’πùïΩπÖ—ïÃ§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅΩ¡ï∏ÄÙÄÑÖ…’∏ÄòòÅ…’∏πëïòπ•êÄÙÙÙÅùÖ—îπë’πùïΩπ%êÄòòÅ…’∏πÕ—ÖùîÄ¯ÅùÖ—îπÕ—ÖùîÏ4(ÄÄÄÄÄÅùÖ—îπµïÕ†πŸ•Õ•â±îÄÙÄÖΩ¡ï∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö…’∏ÅÒÄÖ—°•Ãπ•π’πùïΩ∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπë’πùïΩπ!’êÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ#Ÿ°±ï∏µ—µΩÕ¡£ë…îËÅùï±ïùïπ—±•ç°ïÃÅQ…Ω¡ôï∏Ωç°º4(ÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÅë–Ä®Ä¿∏»»§Å—°•ÃπÕΩ’πê†âùÖ—°ï»à§Ï4(ÄÄÄÅçΩπÕ–ÅÖ±•ŸîÄÙÄ°…Ω±îËÅπïµÂlâ…Ω±îât∞ÅÕ—ÖùïIΩΩ¥¸ËÅπ’µâï»§ÄÙ¯4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπë’πùïΩπ%êÄÙÙÙÅ…’∏πëïòπ•êÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêàÄòòÅîπ…Ω±îÄÙÙÙÅ…Ω±îÄòò4(ÄÄÄÄÄÄÄÄ°Õ—ÖùïIΩΩ¥ÄÙÙÙÅ’πëïô•πïêÅÒÄ°Õ—ÖùïIΩΩ¥ÄÙÙÙÄ¿Ä¸Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¯Å…’∏πëïòπçïπ—ï»πËÄ¨ÄƒÿÄËÅ—…’î§§§π±ïπù—†Ï4(ÄÄÄÅ•òÄ°…’∏πÕ—ÖùîÄÙÙÙÄ¿ÄòòÅÖ±•Ÿî†â—…ÖÕ†à∞Ä¿§ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÅ…’∏πÕ—ÖùîÄÙÄƒÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅIÖ’¥Åùïœë’âï…–ÑÅÖÃÅQΩ»ÉŸôôπï–ÅÕ•ç†ÉäLÅi›•Õç°ïπâΩÕÃÄëÌ…’∏πëïòπµ•ë	ΩÕÕÙÅ›Ö…—ï–πÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°…’∏πÕ—ÖùîÄÙÙÙÄƒÄòòÅÖ±•Ÿî†âµ•ëâΩÕÃà§ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÅ…’∏πÕ—ÖùîÄÙÄ»Ï4(ÄÄÄÄÄÅ…’∏πç°ïç≠¡Ω•π–ÄÙÅÏÅ‡ËÅ…’∏πëïòπçïπ—ï»π‡Ä¥Ä–∏‘∞ÅËËÅ…’∏πëïòπçïπ—ï»πËÄ¥Äƒ»ÅÙÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â°ïç≠¡Ω•π–Åï……ï•ç°–ÑÅ≠—•Ÿ•ï…îÅâï•ëîÅI’πïπÕ—ï•πîÉäLÅYΩ…Õ•ç°–ÅŸΩ»Åëï∏ÅÖ±±ï∏Ñà∞Äàå›ôî›ê»à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅΩâ©ïç—•ŸïÃÄÙÅl4(ÄÄÄÄÄÅÅ	ïÕ•ïùîÅë•îÅïùπï…ù…’¡¡îÄ†ëÌÖ±•Ÿî†â—…ÖÕ†à∞Ä¿•ÙÉÒâ…•ú•Ä∞4(ÄÄÄÄÄÅÅ	ïÕ•ïùîÅëï∏Åi›•Õç°ïπâΩÕÃËÄëÌ…’∏πëïòπµ•ë	ΩÕÕıÄ∞4(ÄÄÄÄÄÅÅ≠—•Ÿ•ï…îÅâï•ëîÅI’πïπÕ—ï•πîÄ†ëÌ…’∏π…’πïÕÙº»§ÉäLÅÖ±±ï∏ÅâïÖç°—ï∏ÖÄ∞4(ÄÄÄÄÄÅÅπëâΩÕÃËÄëÌ…’∏πëïòπïπë	ΩÕÕÙÉäLÅ]Ö…πÈΩπï∏ÄòÅiÖ’âï»Å’π—ï…â…ïç°ï∏ÖÄ∞4(ÄÄÄÄÄÄâ·¡ïë•—•Ω∏ÅÖâùïÕç°±ΩÕÕï∏ÑÅQ…’°îÉŸôôπï∏ÄòÅÖ¥ÅAΩ…—Ö∞ÅŸï…±ÖÕÕï∏∏à∞4(ÄÄÄÅtÏ4(ÄÄÄÅ—°•Ãπë’πùïΩπ!’êÄÙÅÏ4(ÄÄÄÄÄÅπÖµîËÅ…’∏πëïòππÖµî∞4(ÄÄÄÄÄÅΩâ©ïç—•ŸîËÅΩâ©ïç—•ŸïÕm…’∏πÕ—ÖùïtÄ¸¸ÅΩâ©ïç—•ŸïÕl—tÑ∞4(ÄÄÄÄÄÅë•ôô•ç’±—‰ËÅ…’∏πë•ôô•ç’±—‰ÄÙÙÙÄâµ’—•ï…–àÄ¸ÅÅ5’—•ï…–ÅM—’ôîÄëÌ…’∏πµ’—Ö—•ΩπQ•ï»Ä¸¸Ä≈ÙÉ
‹ÄëÌ…’∏πµ’—Ö—•Ωπ9ÖµîÄ¸¸Äâ5’—Ö—•Ω∏âÙëÌ…’∏πÖôô•·9ÖµïÃ¸π±ïπù—†Ä¸ÅÄÉ
‹Åôô•·îËÄëÌ…’∏πÖôô•·9ÖµïÃπ©Ω•∏†à∞Äà•ıÄÄËÄàâıÄÄËÅ…’∏πë•ôô•ç’±—‰ÄÙÙÙÄâÕç°›ï»àÄ¸ÄâMç°›ï»àÄËÄâ9Ω…µÖ∞à∞4(ÄÄÄÅÙÏ4(ÄÄÄÄººÅÖ±±ï∏ËÅ¡ï…•Ωë•Õç°ï»ÅMç°Öëï∏Å•∏Åëï»ÅiΩπîÄ°’Õ›ï•ç°ï∏Å°•±ô–§4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å—…Ö¿ÅΩòÅ—°•Ãπë’πùïΩπQ…Ö¡Ã§ÅÏ4(ÄÄÄÄÄÅ•òÄ°—…Ö¿πë’πùïΩπ%êÄÑÙÙÅ…’∏πëïòπ•ê§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–Å•πÕ•ëîÄÙÅ5Ö—†π°Â¡Ω–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥Å—…Ö¿π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥Å—…Ö¿πË§ÄÅ—…Ö¿π»Ï4(ÄÄÄÄÄÅ•òÄ°•πÕ•ëîÄòòÅ—°•ÃππΩ‹Ä¯ÙÅ—…Ö¿ππï·—–ÄòòÅ—°•ÃπÕ—Ö—îπ°¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—…Ö¿ππï·—–ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ∏ƒÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÉäjÄÄëÌ—…Ö¿π≠•πëÙÑÅIÖ’ÃÅÖ’ÃÅëï»ÅiΩπîÖÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°πï‹ÅQ!IπYïç—Ω»Ã°—…Ö¿π‡∞Ä¿∏‡∞Å—…Ö¿πË§∞Äàçïò‘Ã‘¿à∞Ä»»∞Ä–§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°’…—A±ÖÂï»°…’∏πë•ôô•ç’±—‰ÄÙÙÙÄâµ’—•ï…–àÄ¸Ä»ÿÄËÅ…’∏πë•ôô•ç’±—‰ÄÙÙÙÄâÕç°›ï»àÄ¸Ä»¿ÄËÄƒÃ∞Åπï‹ÅQ!IπYïç—Ω»Ã°—…Ö¿π‡∞Ä¿∞Å—…Ö¿πË§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—…Ö¿π≠•πêÄÙÙÙÄâ•ÕôÖ±±îà§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†âÕ±Ω‹à∞Ä¿§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—…Ö¿π≠•πêÄÙÙÙÄâ•ô—ôÖ±±îà§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†â¡Ω•ÕΩ∏à∞Ä–§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—…Ö¿π≠•πêÄÙÙÙÄâ1ÖŸÖôÖ±±îà§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†ââ’…∏à∞Ä‡§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—…Ö¿π≠•πêÄÙÙÙÄâIïâïπôÖ±±îà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†â¡Ω•ÕΩ∏à∞Ä‘§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†âÕ±Ω‹à∞Ä¿§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅŸΩ•êÅë–Ï4(ÄÅÙ4(4(ÄÄº®®Å1Ö’ôïπëîÅ5Ωë§ÅÈ’ÀÒç≠Õï—Èï∏Ä°°Ö…Ö≠—ï…›ïç°Õï∞ÄºÅ!Ö’¡—µïª§∏Ä®º4(ÄÅç±ïÖ…5ΩëïÃ†§ÅÏ4(ÄÄÄÅ—°•ÃπµΩ’π—ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπ•π’•±ë!Ö±∞ÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπç±ïÖπ’¡]Ω…±ëŸïπ–†§Ï4(ÄÄÄÅ—°•Ãπ•π’πùïΩ∏ÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπ•πIÖ•êÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπ…Ö•ëI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπë’πùïΩπI’∏ÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπë’πùïΩπ!’êÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÅ—°•Ãπë’ï±M—Ö—îÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπë’ï±!’êÄÙÄààÏ4(ÄÄÄÅ—°•ÃπÖ…ïπÖM—Ö—îÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•ÃπÖ…ïπÖ!’êÄÙÄààÏ4(ÄÄÄÅ—°•Ãπç±ïÖ…M•ïùïA…Ω¡Ã†§Ï4(ÄÄÄÅ•òÄ°—°•ÃπΩ’—¡ΩÕ–§ÅÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¡Ω•π–ÅΩòÅ—°•ÃπΩ’—¡ΩÕ–π¡Ω•π—Ã§Å—°•ÃπÕçïπîπ…ïµΩŸî°¡Ω•π–πµïÕ†§Ï4(ÄÄÄÄÄÅ—°•ÃπΩ’—¡ΩÕ–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ—°•ÃπΩ’—¡ΩÕ—!’êÄÙÅπ’±∞Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ›Ö…ç—•ŸîÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπ›Ö…A…Ωù…ïÕÃÄÙÄ¿Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å–ÅΩòÅ—°•Ãπ—ï±ïù…Ö¡°Ã§Å—°•ÃπÕçïπîπ…ïµΩŸî°–πµïÕ†§Ï4(ÄÄÄÅ—°•Ãπ—ï±ïù…Ö¡°ÃÄÙÅmtÏ4(ÄÅÙ4(4(ÄÄº®®Å]ï±—âΩÕÃµM—Ö—’ÃÅõÒ»Åëï∏Å’πùïΩπô•πëï»Ä°±ïâïπë•úÄºÅIïÕ¡Ö›∏µQ•µï»§∏Ä®º4(ÄÅùï—]Ω…±ë	ΩÕÕM—Ö—’Ã†§ËÅÏÅ•êËÅÕ—…•πúÏÅπÖµîËÅÕ—…•πúÏÅ…ïù•Ω∏ËÅÕ—…•πúÏÅÖ±•ŸîËÅâΩΩ±ïÖ∏ÏÅ…ïÕ¡Ö›π%∏ËÅπ’µâï»ÅımtÅÏ4(ÄÄÄÅ…ï—’…∏Å]=I1}	=MMLπµÖ¿†°à§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•Ãπïπïµ•ïÃπô•πê†°ï∏§ÄÙ¯Åï∏π›Ω…±ë	ΩÕÕ%êÄÙÙÙÅàπ•ê§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ±•ŸîÄÙÄÑÖîÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêàÏ4(ÄÄÄÄÄÅ…ï—’…∏ÅÏ4(ÄÄÄÄÄÄÄÅ•êËÅàπ•ê∞ÅπÖµîËÅàππÖµî∞Å…ïù•Ω∏ËÅàπ…ïù•Ω∏∞ÅÖ±•Ÿî∞4(ÄÄÄÄÄÄÄÅ…ïÕ¡Ö›π%∏ËÅîÄòòÄÖÖ±•ŸîÄ¸Å5Ö—†πµÖ‡†¿∞Å5Ö—†πçï•∞°îπ…ïÕ¡Ö›π–Ä¥Å—°•ÃππΩ‹§§ÄËÄ¿∞4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÅÙ§Ï4(ÄÅÙ4(4(ÄÄººÉäRäR ÅAŸ@Ä°Õ•µ’±•ï…—îÅïùπï»∞Åï°…±•ç†Åùï≠ïππÈï•ç°πï–§ÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÅ¡…•ŸÖ—îÅ…•ŸÖ±Öç—•Ω∏†§ËÅÏÅ•êËÅ≠ïÂΩòÅ—Â¡ïΩòÅQ%=9LÏÅπÖµîËÅÕ—…•πúÅÙÅÏ4(ÄÄÄÅçΩπÕ–ÅΩ—°ï…ÃÄÙÄ°=â©ïç–π≠ïÂÃ°Q%=9L§ÅÖÃÄ°≠ïÂΩòÅ—Â¡ïΩòÅQ%=9L•mt§πô•±—ï»†°ò§ÄÙ¯ÅòÄÑÙÙÅ—°•ÃπÕ—Ö—îπôÖç—•Ω∏§Ï4(ÄÄÄÅçΩπÕ–Å•êÄÙÅΩ—°ï…Õm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÅΩ—°ï…Ãπ±ïπù—†•tÄ¸¸ÄâπÖç°—›Öç°–àÏ4(ÄÄÄÅ…ï—’…∏ÅÏÅ•ê∞ÅπÖµîËÅQ%=9Mm•ëtππÖµîÅÙÏ4(ÄÅÙ4(4(ÄÄº®®Å=ôôïπïÃÅAŸ@ÅÖ∏ΩÖ’ÃËÅI•ŸÖ±ï∏Åëï»ÅÖπëï…ï∏Å…Ö≠—•Ωπï∏ÅÕ—…ï•ôï∏Åë’…ç†Åë•îÅ]ï±–∏Ä®º4(ÄÅÕï—AŸ¡πÖâ±ïê°ïπÖâ±ïêËÅâΩΩ±ïÖ∏§ÅÏ4(ÄÄÄÅ•òÄ°ïπÖâ±ïêÄòòÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~V+æ‚<Å%∏Åëï»Åπï’—…Ö±ï∏ÅQ•ïôïπÕ—Öë–Åù•â–ÅïÃÅ≠ï•∏ÅAŸ@ÉäLÅÖ±±îÅ…Ö≠—•Ωπï∏ÅÕ•πêÅ°•ï»Åô…•ïë±•ç†∏à∞Äàå›ôî›ê»à§ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅ•òÄ°ïπÖâ±ïêÄòòÅ—°•Ãπ•π’πùïΩ∏§ÅÏÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â=ôôïπïÃÅAŸ@Åùï°–Åπ’»ÅÖ◊}ï…°Ö±àÅŸΩ∏Å·¡ïë•—•Ωπï∏∏à∞ÄàçïòÂÑÂÑà§ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅ•òÄ†ÖïπÖâ±ïêÄòòÄ°—°•ÃπÖ…ïπÖM—Ö—îÅÒÅ—°•Ãπë’ï±M—Ö—îÅÒÅ—°•ÃπΩ’—¡ΩÕ–ÅÒÅ—°•Ãπ›Ö…ç—•Ÿî§§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âAŸ@Å≥ëÕÕ–ÅÕ•ç†Åﬂë°…ïπêÅ…ïπÑ∞Å’ï±∞∞Å◊}ïπ¡ΩÕ—ï∏µI’Õ†ÅΩëï»Åïâ•ï—Õ≠…•ïúÅπ•ç°–ÅëïÖ≠—•Ÿ•ï…ï∏ÉäLÅâïïπëîÅÈ’ï…Õ–Åëï∏Å-Öµ¡òÄ°’ôùïâï∏Åùï°–Å•¥ÅAŸ@µ5ïª§∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕ—Ö—îπ¡Ÿ¿ÄÙÅïπÖâ±ïêÏ4(ÄÄÄÅ•òÄ†ÖïπÖâ±ïê§ÅÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏π¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏à§§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏π¡Ÿ¡5ΩëîÄÑÙÙÄâΩ¡ï∏à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âAŸ@ÅëïÖ≠—•Ÿ•ï…–∏ÅI•ŸÖ±ï∏Å±ÖÕÕï∏Åë•ç†Å•∏ÅI’°î∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãäjPÅAŸ@ÅÖ≠—•ÿÑÅM•µ’±•ï…—îÅM¡•ï±ï»Åëï»ÅÖπëï…ï∏Å…Ö≠—•Ωπï∏ÅØŸππï∏Åë•ç†ÅÖπù…ï•ôï∏∏ÅM•ïùîÅùïâï∏Å]ï…—’πúÄòÅ5Ö…≠ï∏∏à∞Äàçôôà‹—êà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌ—°•ÃπÕ—Ö—îππÖµïÙÅ°Ö–ÅAŸ@ÅÖ≠—•Ÿ•ï…–Å’πêÅ•Õ–Åπ’∏ÅÖπù…ï•ôâÖ»Ä°Õ•µ’±•ï…—îÅïùπï»§πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•ÃπÕ¡Ö›π=¡ïπAŸ¡I•ŸÖ±Ã†§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÕ¡Ö›π=¡ïπAŸ¡I•ŸÖ±Ã†§ÅÏ4(ÄÄÄÄººÅM—’ôîÄƒÃËÅ_ë°…ïπêÅ…ïπÑΩ’ï±∞ΩI’Õ†Ω-…•ïúÅ≠ï•πîÅΩôôïπï∏ÅI•ŸÖ±ï∏ÅπÖç°Õ¡Ö›πï∏∏4(ÄÄÄÅ•òÄ†Ö—°•ÃπÕ—Ö—îπ¡Ÿ¿ÅÒÅ—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°—°•ÃπÖ…ïπÖM—Ö—îÅÒÅ—°•Ãπë’ï±M—Ö—îÅÒÅ—°•ÃπΩ’—¡ΩÕ–ÅÒÅ—°•Ãπ›Ö…ç—•Ÿî§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Åï·•Õ—•πúÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§π±ïπù—†Ï4(ÄÄÄÅ•òÄ°ï·•Õ—•πúÄ¯ÙÄÃ§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅπÖµïÃÄÙÅlâ-Öï±•—†à∞Äâ9Â·Ö…Ñà∞ÄâM—’…µâÖ…–à∞Äâ±Ω›ï∏à∞ÄâΩ…πôï±Ãà∞Äâ5•…Öâï∞âtÏ4(ÄÄÄÅçΩπÕ–ÅÕ¡Ω—ÃËÅmπ’µâï»∞Åπ’µâï…umtÄÙÅml¥Ã¿∞ÄÃ¡t∞Ål–¿∞Ä»¡t∞Ål¥ÿ¿∞Ä¥–¡t∞Ålÿ¿∞Ä¥Ã¡t∞Ål¿∞Ä¥»¡t∞Ål¥‰¿∞Ä–¡utπµÖ¿†°m‡∞ÅÈt§ÄÙ¯Åm‡ÑÄ®Å]=I1}M1∞ÅËÑÄ®Å]=I1}M1tÅÖÃÅmπ’µâï»∞Åπ’µâï…t§Ï4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅï·•Õ—•πúÏÅ§ÄÄÃÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅôÖç—•Ω∏ÄÙÅ—°•Ãπ…•ŸÖ±Öç—•Ω∏†§Ï4(ÄÄÄÄÄÅçΩπÕ–Åm‡∞ÅÈtÄÙÅÕ¡Ω—Õm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÅÕ¡Ω—Ãπ±ïπù—†•tÄ¸¸Ål¿∞Ä¡tÏ4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•ÃπµÖ≠ïπïµ‰†â…•ŸÖ±îà∞Å‡∞ÅË∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµîËÅÄëÌπÖµïÕm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÅπÖµïÃπ±ïπù—†•uÙÅlëÌôÖç—•Ω∏ππÖµïıuÄ∞4(ÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†–∞Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä¨Å5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÄÃ§Ä¥Äƒ§∞4(ÄÄÄÄÄÄÄÅ°¡5’±–ËÄƒÄ¨Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä®Ä¿∏¿‹∞4(ÄÄÄÄÄÄÄÅ¡Ÿ¡5ΩëîËÄâΩ¡ï∏à∞ÅôÖç—•Ωπ9ÖµîËÅôÖç—•Ω∏ππÖµî∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅîπ…ÖπùïêÄÙÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏‘Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®Å’ï±∞ËÅ!ï…Ö’ÕôΩ…ëï…’πúÅÕïπëï∏∞ÅI•ŸÖ±îÅπ•µµ–ÅÖ∏∞ÅΩ’π—ëΩ›∏∞Å…ïπÑ∏Ä®º4(ÄÅÕ—Ö…—’ï∞†§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ä¸Äã¬~V+æ‚<Å%∏Åëï»Åπï’—…Ö±ï∏ÅQ•ïôïπÕ—Öë–Åù•â–ÅïÃÅ≠ï•πîÅ’ï±±î∏àÄËÄâYï…±ÖÕÕîÅÈ’ï…Õ–Åë•îÅ%πÕ—ÖπË∞Å’¥Åë•ç†ÅÈ‘Åë’ï±±•ï…ï∏∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπë’ï±M—Ö—îÅÒÅ—°•Ãπïπïµ•ïÃπÕΩµî†°î§ÄÙ¯Åîπë’ï∞ÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â•∏Å’ï±∞Å≥ë’ô–Åâï…ï•—ÃÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö—°•ÃπÕ—Ö—îπ¡Ÿ¿§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â≠—•Ÿ•ï…îÅÈ’ï…Õ–ÅAŸ@∞Å’¥Åë•ç†ÅÈ‘Åë’ï±±•ï…ï∏∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅôÖç—•Ω∏ÄÙÅ—°•Ãπ…•ŸÖ±Öç—•Ω∏†§Ï4(ÄÄÄÅçΩπÕ–ÅπÖµïÃÄÙÅlâ-Öï±•—†à∞Äâ9Â·Ö…Ñà∞ÄâM—’…µâÖ…–à∞ÄâΩ…πôï±ÃâtÏ4(ÄÄÄÅçΩπÕ–Å…•ŸÖ±9ÖµîÄÙÅπÖµïÕm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÅπÖµïÃπ±ïπù—†•tÄ¸¸Äâ-Öï±•—†àÏ4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å’ï±∞µ!ï…Ö’ÕôΩ…ëï…’πúÅÖ∏ÄëÌ…•ŸÖ±9ÖµïÙÅlëÌôÖç—•Ω∏ππÖµïıtÅùïÕïπëï–ÉäôÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌ—°•ÃπÕ—Ö—îππÖµïÙÅôΩ…ëï…–ÄëÌ…•ŸÖ±9ÖµïÙÅlëÌôÖç—•Ω∏ππÖµïıtÅÈ’¥Å’ï±∞ÑÄ°Õ•µ’±•ï…—ï»Åïùπï»•Ä∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•ÃπÕç°ïë’±î†ƒ∏ÿ∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïêÅÒÅ—°•Ãπë’ï±M—Ö—î§Å…ï—’…∏Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°…•ŸÖ±9Öµî∞Äâ!ï…Ö’ÕôΩ…ëï…’πúÅÖπùïπΩµµï∏ÑÅ…ïπÑÅŸΩ∏Å…Ö’›Öç°–∞Å©ï—È–Ñà∞Äâ9Aà§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•ÃπµÖ≠ïπïµ‰†â…•ŸÖ±îà∞Å\†ƒ»§∞Å\†‡–§∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµîËÅÄëÌ…•ŸÖ±9ÖµïÙÅlëÌôÖç—•Ω∏ππÖµïıuÄ∞4(ÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†–∞Å—°•ÃπÕ—Ö—îπ±ïŸï∞§∞4(ÄÄÄÄÄÄÄÅ°¡5’±–ËÄƒ∏ƒ‘Ä¨Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä®Ä¿∏¿‹∞4(ÄÄÄÄÄÄÄÅë’ï∞ËÅ—…’î∞Å¡Ÿ¡5ΩëîËÄâë’ï∞à∞ÅôÖç—•Ωπ9ÖµîËÅôÖç—•Ω∏ππÖµî∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅîπ…ÖπùïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÅ—°•Ãπë’ï±M—Ö—îÄÙÅÏÅïπïµ‰ËÅî∞ÅÕ—Ö…—Õ–ËÅ—°•ÃππΩ‹Ä¨ÄÃÅÙÏ4(ÄÄÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°\†–§∞Å\†‡–§∞Äâ…ïπÑÅŸΩ∏Å…Ö’›Öç°–à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â’ï±∞Åâïù•ππ–Å•∏ÄÃÅMï≠’πëï∏ÑÅ	…•πúÅëï•πï∏ÅI•ŸÖ±ï∏Å’π—ï»Ä»¿ÄîÅ1ïâï∏ÉäLÅÖâï»ÅYΩ…Õ•ç°–∞Å’µùï≠ï°…–Åù•±–ÅëÖÕÕï±âî∏à∞Äàçôôà‹—êà§Ï4(ÄÄÄÅÙ§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ›•π’ï∞°îËÅπïµ‰§ÅÏ4(ÄÄÄÅîπÕ—Ö—îÄÙÄâ…ï—’…∏àÏ4(ÄÄÄÅîπë’ï∞ÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπë’ï±M—Ö—îÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπë’ï±!’êÄÙÄààÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅÃπë’ï±]•πÃ¨¨Ï4(ÄÄÄÅÃπ¡Ÿ¡-•±±Ã¨¨Ï4(ÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÄ»–∞Å°ΩπΩ»ËÄƒ¿∞ÅùΩ±êËÄ‡¿∞Å—Ω≠ïπÃËÄ‘¿∞ÅÕïÖÕΩ∏ËÄ»‘ÅÙ§Ï4(ÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄ–¿Ï4(ÄÄÄÅ—°•ÃπùÖ•πa¿†»¿¿§Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â¡Ÿ¿à∞ÄâÖπ‰à§Ï4(ÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî†âù…Ö’›Öç°–à∞Ä‡§Ï4(ÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†‡§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~>Å’ï±∞Åùï›Ωππï∏ÑÄ¨»–Å]ï…—’πú∞Ä¨‘¿Å…Ö≠—•ΩπÕµÖ…≠ï∏∞Ä¨‡¿ÅΩ±ê∞Ä¨ƒ¿Å°…ïπµÖ…≠ï∏∏à∞Äàçôôî¿‡»à§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°îππÖµî∞Äâ’–ÅùïØëµ¡ô–ÉäòÅëÖÃÅªëç°Õ—îÅ5Ö∞Åùï›•ππîÅ•ç†Ñà∞Äâ9Aà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅùï›•ππ–ÅëÖÃÅ’ï±∞Åùïùï∏ÄëÌîππÖµïÙÑÅ]ï…—’πúËÄëÌÃπ¡Ÿ¡IÖ—•πùÙπÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅ—°•ÃπÕç°ïë’±î†–∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏ÄÑÙÙÅî§Ï4(ÄÄÄÅÙ§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ±ΩÕï’ï∞†§ÅÏ4(ÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•Ãπë’ï±M—Ö—î¸πïπïµ‰Ï4(ÄÄÄÅ—°•Ãπë’ï±M—Ö—îÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπë’ï±!’êÄÙÄààÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅÃπë’ï±1ΩÕÕïÃ¨¨Ï4(ÄÄÄÅÃπ¡Ÿ¡ïÖ—°Ã¨¨Ï4(ÄÄÄÅÃπ¡Ÿ¡IÖ—•πúÄÙÅ5Ö—†πµÖ‡†ÿ¿¿∞ÅÃπ¡Ÿ¡IÖ—•πúÄ¥Äƒÿ§Ï4(ÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†¿∞Äÿ§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â’ï±∞ÅŸï…±Ω…ï∏ÑÅï•∏ÅI•ŸÖ±îÅ›Ö»ÅÕç°πï±±ï»∏Éä"HƒÿÅ]ï…—’πú∏Å!ï•±îÅë•ç†Å’πêÅŸï…Õ’ç†ÅïÃÅï…πï’–∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÅ•òÄ°î§ÅÏ4(ÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâ…ï—’…∏àÏ4(ÄÄÄÄÄÅîπë’ï∞ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°îππÖµî∞Äâ-πÖ¡¿ÑÅQ…Ö•π•ï»Å›ï•—ï»∞ÅëÖπ∏Å≠±Ö¡¡–ÅïÃ∏à∞Äâ9Aà§Ï4(ÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†–∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏ÄÑÙÙÅî§Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕΩ’πê†âëïÖ—†à§Ï4(ÄÅÙ4(4(ÄÅôΩ…ôï•—’ï∞†§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•Ãπë’ï±M—Ö—î§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âÃÅ≥ë’ô–Å≠ï•∏Å’ï±∞∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ±ΩÕï’ï∞†§Ï4(ÄÅÙ4(4(4(ÄÄººÉäRäR ÅM—’ôîÄƒÃËÅ…ïπÑ∞ÅQ’…π•ï»∞Å-Ω¡ôùï±ê∞Å	ï±Öùï…’πúÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(4(ÄÄº®®ÅAŸ@µ	ï±Ω°π’πùï∏ÅÈïπ—…Ö∞ËÅ]ï…—’πú∞Å°…ïπµÖ…≠ï∏∞ÅΩ±ê∞Å5Ö…≠ï∏Ä°µ•–ÅïÕ—’πùÕâΩπ’Ã§∞ÅMÖ•ÕΩπ¡’π≠—î∏Ä®º4(ÄÅù…Öπ—AŸ¡Iï›Ö…ëÃ°»ËÅÏÅ…Ö—•πúËÅπ’µâï»ÏÅ°ΩπΩ»ËÅπ’µâï»ÏÅùΩ±êËÅπ’µâï»ÏÅ—Ω≠ïπÃËÅπ’µâï»ÏÅÕïÖÕΩ∏ËÅπ’µâï»ÅÙ§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ°»π…Ö—•πúÄ¯Ä¿§ÅÃπ¡Ÿ¡IÖ—•πúÄ¨ÙÅ»π…Ö—•πúÏ4(ÄÄÄÅï±ÕîÅ•òÄ°»π…Ö—•πúÄÄ¿§ÅÃπ¡Ÿ¡IÖ—•πúÄÙÅ5Ö—†πµÖ‡†ÿ¿¿∞ÅÃπ¡Ÿ¡IÖ—•πúÄ¨Å»π…Ö—•πú§Ï4(ÄÄÄÅÃπ°ΩπΩ…5Ö…≠ÃÄÙÄ°Ãπ°ΩπΩ…5Ö…≠ÃÄ¸¸Ä¿§Ä¨Å»π°ΩπΩ»Ï4(ÄÄÄÅ•òÄ°»π°ΩπΩ»Ä¯Ä¿§Å—°•ÃπÖëë%—ï¥†âï°…ïπµÖ…≠îà∞Å»π°ΩπΩ»§Ï4(ÄÄÄÅ•òÄ°»πùΩ±êÄ¯Ä¿§ÅÏÅÃπùΩ±êÄ¨ÙÅ»πùΩ±êÏÅÃπùΩ±ëÖ…πïêÄ¨ÙÅ»πùΩ±êÏÅÙ4(ÄÄÄÅ•òÄ°»π—Ω≠ïπÃÄ¯Ä¿§ÅÃπôÖç—•ΩπQΩ≠ïπÃÄ¨ÙÅ5Ö—†π…Ω’πê°»π—Ω≠ïπÃÄ®Ä†ƒÄ¨ÅôΩ…—…ïÕÕQΩ≠ïπ	Ωπ’Ã°Ã§§§Ï4(ÄÄÄÅçΩπÕ–ÅÕïÖÕΩ∏ÄÙÅ¡Ÿ¡MïÖÕΩπ-ï‰†§Ï4(ÄÄÄÅ•òÄ°Ãπ¡Ÿ¡MïÖÕΩπ-ï‰ÄÑÙÙÅÕïÖÕΩ∏§ÅÏÅÃπ¡Ÿ¡MïÖÕΩπ-ï‰ÄÙÅÕïÖÕΩ∏ÏÅÃπÖ…ïπÖMïÖÕΩπAΩ•π—ÃÄÙÄ¿ÏÅÙ4(ÄÄÄÅÃπÖ…ïπÖMïÖÕΩπAΩ•π—ÃÄÙÄ°ÃπÖ…ïπÖMïÖÕΩπAΩ•π—ÃÄ¸¸Ä¿§Ä¨Å»πÕïÖÕΩ∏Ï4(ÄÅÙ4(4(ÄÄº®®ÅM•µ’±•ï…—îÅ…ïπÑµ5•—Õ¡•ï±ï»Ä°QÖπ¨Ω!ï•±ï…•∏ΩAL§ÅÖ∏Åëï•πï»ÅMï•—î∏Ä®º4(ÄÅ¡…•ŸÖ—îÅÕ¡Ö›π…ïπÖAÖ…—‰°çΩ’π–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÅçΩπÕ–ÅëïôÃËÅÏÅπÖµîËÅÕ—…•πúÏÅ…Ω±îËÄâQÖπ¨àÅÄâ!ï•±ï»àÅÄâALàÏÅç±Ω—†ËÅπ’µâï»ÏÅ—…•¥ËÅπ’µâï»ÏÅ›ïÖ¡Ω∏ËÅ]ïÖ¡Ωπ%êÏÅôïµÖ±îËÅâΩΩ±ïÖ∏ÅımtÄÙÅl4(ÄÄÄÄÄÅÏÅπÖµîËÄâ	…Öπ∏à∞Å…Ω±îËÄâQÖπ¨à∞Åç±Ω—†ËÄ¡‡ÕÑ—Ñ’Ñ∞Å—…•¥ËÄ¡·åÂÑ»—à∞Å›ïÖ¡Ω∏ËÄâÕç°›ï…–à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ1•Ω…Ñà∞Å…Ω±îËÄâ!ï•±ï»à∞Åç±Ω—†ËÄ¡‡…Ñ’ÑÕÑ∞Å—…•¥ËÄ¡·Ñ’êŸÑ‹∞Å›ïÖ¡Ω∏ËÄâ±ïâïπÕÕ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ-Öï±•—†à∞Å…Ω±îËÄâALà∞Åç±Ω—†ËÄ¡‡’ÑÕÑ…Ñ∞Å—…•¥ËÄ¡·ôôà‹—ê∞Å›ïÖ¡Ω∏ËÄââΩùï∏à∞ÅôïµÖ±îËÅôÖ±ÕîÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ5•…Öâï∞à∞Å…Ω±îËÄâ!ï•±ï»à∞Åç±Ω—†ËÄ¡‡…Ñ—Ñ’Ñ∞Å—…•¥ËÄ¡‡‡≈ê—ôÑ∞Å›ïÖ¡Ω∏ËÄâ±ïâïπÕÕ—Öàà∞ÅôïµÖ±îËÅ—…’îÅÙ∞4(ÄÄÄÅtÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅêÅΩòÅëïôÃπÕ±•çî†¿∞ÅçΩ’π–§§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å°ÖÕ†ÄÙÅêππÖµîπÕ¡±•–†àà§π…ïë’çî†°Ñ∞Åå§ÄÙ¯Ä°ÑÄ®ÄÃƒÄ¨Ååπç°Ö…Ωëï–†¿§§Ä¯¯¯Ä¿∞Äƒ‹§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡Ö…—ÃÄÙÅ—°•Ãπ°’µÖπΩ•ê°Ï4(ÄÄÄÄÄÄÄÅÕ≠•∏ËÅM-%9}Q=9Mm°ÖÕ†ÄîÅM-%9}Q=9Lπ±ïπù—°tÄ¸¸ÅM-%9}Q=9Ml¡tÑ∞4(ÄÄÄÄÄÄÄÅç±Ω—†ËÅêπç±Ω—†∞Å—…•¥ËÅêπ—…•¥∞4(ÄÄÄÄÄÄÄÅ°Ö•…M—Â±îËÅêπôïµÖ±îÄ¸Ä»ÄËÅ°ÖÕ†ÄîÄ–∞4(ÄÄÄÄÄÄÄÅ°Ö•…Ω±Ω»ËÅ!%I}=1=IMl°°ÖÕ†Ä¯¯ÄÃ§ÄîÅ!%I}=1=ILπ±ïπù—°tÄ¸¸Ä¡‡…à≈êƒ»∞4(ÄÄÄÄÄÄÄÅôïµÖ±îËÅêπôïµÖ±î∞4(ÄÄÄÄÄÄÄÅôÖçïM°Ö¡îËÄ°°ÖÕ†Ä¯¯Ä‘§ÄîÄ–∞4(ÄÄÄÄÄÄÄÅïÂïΩ±Ω»ËÄ°°ÖÕ†Ä¯¯Ä‹§ÄîÅe}=1=ILπ±ïπù—†∞4(ÄÄÄÄÄÄÄÅâïÖ…êËÅêπôïµÖ±îÄ¸Ä¿ÄËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä»ÄËÄ°°ÖÕ†Ä¯¯Ä‰§ÄîÄ–∞4(ÄÄÄÄÄÄÄÅâ’•±êËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨àÄ¸Ä»ÄËÄ°°ÖÕ†Ä¯¯Äƒƒ§ÄîÄÃ∞4(ÄÄÄÄÄÄÄÅçÖ¡îËÅêπç±Ω—†∞4(ÄÄÄÄÄÄÄÅ°ï±µï–ËÅêπ…Ω±îÄÙÙÙÄâQÖπ¨à∞4(ÄÄÄÄÄÄÄÅ°ΩΩêËÅêπ…Ω±îÄÙÙÙÄâ!ï•±ï»à∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å°ÖπêÄÙÅ¡Ö…—ÃπÖ…µHπ’Õï…Ö—Ñπ°ÖπêÅÖÃÅQ!Iπ…Ω’¿Ï4(ÄÄÄÄÄÅçΩπÕ–Å‹ÄÙÅ—°•Ãπ›ïÖ¡Ωπ5ïÕ†°êπ›ïÖ¡Ω∏§Ï4(ÄÄÄÄÄÅ‹π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»∏ƒ‘Ï4(ÄÄÄÄÄÅ°ÖπêπÖëê°‹§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î°ÄëÌêππÖµïÙÉ
‹ÄëÌêπ…Ω±ïÙÄ°Õ•µ’±•ï…–•Ä∞ÄàçÑ·îŸôòà∞Ä¿∏‹‡§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄ»∏‹‘Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿πÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡Ö…—Ãπù…Ω’¿π¡ΩÕ•—•Ω∏πçΩ¡‰°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°¡Ö…—Ãπù…Ω’¿§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ‡ÄÙÄ–»¿Ä¨Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä®Ä–‘Ï4(ÄÄÄÄÄÅ—°•Ãπ¡Ö…—‰π¡’Õ†°ÏÅπÖµîËÅêππÖµî∞Å…Ω±îËÅêπ…Ω±î∞Åù…Ω’¿ËÅ¡Ö…—Ãπù…Ω’¿∞Å°¿ËÅµÖ‡∞ÅµÖ·!¿ËÅµÖ‡∞ÅçêËÄƒÄ¨Å5Ö—†π…ÖπëΩ¥†§∞Å°ïÖ±êËÄ–∞Å±•µâÃËÅ¡Ö…—Ã∞Å›ïÖ¡Ω∏ËÅêπ›ïÖ¡Ω∏∞ÅÕ›•πùUπ—•∞ËÄ¿∞ÅùÖ•—A°ÖÕîËÅ5Ö—†π…ÖπëΩ¥†§Ä®ÄÿÅÙ§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®Å…ïπÑÄ≈ÿƒºÕÿÃº’ÿ‘Ä°M—’ôîÄƒÃ§ËÅQïÖµ≠Öµ¡òÅ•∏Åëï»Å…ïπÑÅŸΩ∏Å…Ö’›Öç°–∏4(ÄÄÄ®Å5•—Õ¡•ï±ï»Å’πêÅïùπï»ÅÕ•πêÅÕ•µ’±•ï…–∏ÅM•ïúÄÙÅÖ±±îÅI•ŸÖ±ï∏ÅâïÕ•ïù–∞4(ÄÄÄ®Å9•ïëï…±ÖùîÄÙÅë‘Åõë±±Õ–Å’π—ï»Ä»¿ÄîÅ1ïâï∏∏4(ÄÄÄ®º4(ÄÅÕ—Ö…—…ïπÑ°µΩëï%êËÅÕ—…•πú∞Å—Ω’…πÖµïπ–ÄÙÅôÖ±Õî§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ä¸Äã¬~V+æ‚<Å%∏Åëï»Åπï’—…Ö±ï∏ÅQ•ïôïπÕ—Öë–Åù•â–ÅïÃÅ≠ï•πï∏Å-Öµ¡ò∏àÄËÄâYï…±ÖÕÕîÅÈ’ï…Õ–Åë•îÅ%πÕ—ÖπËÅõÒ»Åë•îÅ…ïπÑ∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπÖ…ïπÖM—Ö—îÅÒÅ—°•Ãπë’ï±M—Ö—îÅÒÅ—°•ÃπΩ’—¡ΩÕ–ÅÒÅ—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â•∏ÅAŸ@µ-Öµ¡òÅ≥ë’ô–Åâï…ï•—ÃÑà∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö—°•ÃπÕ—Ö—îπ¡Ÿ¿§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â≠—•Ÿ•ï…îÅÈ’ï…Õ–ÅAŸ@ÅõÒ»Åë•îÅ…ïπÑ∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅµΩëîÄÙÅÖ…ïπÖ5Ωëïïò°µΩëï%ê§Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅçΩπÕ–ÅôÖç—•Ω∏ÄÙÅ—°•Ãπ…•ŸÖ±Öç—•Ω∏†§Ï4(ÄÄÄÅçΩπÕ–ÅπÖµïÃÄÙÅlâ-Öï±•—†à∞Äâ9Â·Ö…Ñà∞ÄâM—’…µâÖ…–à∞ÄâΩ…πôï±Ãà∞Äâ±Ω›ï∏à∞ÄâI’πÑâtÏ4(ÄÄÄÅçΩπÕ–Å…Ω’πêÄÙÅ—Ω’…πÖµïπ–Ä¸Å5Ö—†πµÖ‡†ƒ∞Å5Ö—†πµ•∏†Ã∞ÅÃπ—Ω’…πÖµïπ—IΩ’πêÅÒÄƒ§§ÄËÄ¿Ï4(ÄÄÄÅçΩπÕ–Åïπïµ•ïÃËÅπïµÂmtÄÙÅmtÏ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅµΩëîπ—ïÖµM•ÈîÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•ÃπµÖ≠ïπïµ‰†â…•ŸÖ±îà∞Å\†ƒ»§Ä¨Ä°§Ä¥Ä°µΩëîπ—ïÖµM•ÈîÄ¥Äƒ§ÄºÄ»§Ä®Ä–∞Å\†‰»§Ä¨Ä°§ÄîÄ»§Ä®ÄÃ∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµîËÅÄëÌπÖµïÕl°§Ä¨Å…Ω’πê§ÄîÅπÖµïÃπ±ïπù—°uÙÅlëÌôÖç—•Ω∏ππÖµïıuÄ∞4(ÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†–∞ÅÃπ±ïŸï∞Ä¨Å…Ω’πê§∞4(ÄÄÄÄÄÄÄÅ°¡5’±–ËÄ†ƒ∏¿‘Ä¨ÅÃπ±ïŸï∞Ä®Ä¿∏¿ÿ§Ä®Ä°—Ω’…πÖµïπ–Ä¸ÄƒÄ¨Å…Ω’πêÄ®Ä¿∏»»ÄËÄƒ§Ä®Ä°µΩëîπ—ïÖµM•ÈîÄ¯ÄƒÄ¸Ä¿∏‡»ÄËÄƒ§∞4(ÄÄÄÄÄÄÄÅëµù5’±–ËÅ—Ω’…πÖµïπ–Ä¸ÄƒÄ¨Å…Ω’πêÄ®Ä¿∏ƒ»ÄËÄƒ∞4(ÄÄÄÄÄÄÄÅ¡Ÿ¡5ΩëîËÄâÖ…ïπÑà∞ÅôÖç—•Ωπ9ÖµîËÅôÖç—•Ω∏ππÖµî∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅîπ…ÖπùïêÄÙÅ§ÄîÄ»ÄÙÙÙÄƒÏ4(ÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÅïπïµ•ïÃπ¡’Õ†°î§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÖ…ïπÖM—Ö—îÄÙÅÏÅµΩëï%êËÅµΩëîπ•ê∞Å—ïÖµM•ÈîËÅµΩëîπ—ïÖµM•Èî∞Åïπïµ•ïÃ∞ÅÕ—Ö…—Õ–ËÅ—°•ÃππΩ‹Ä¨ÄÃ∞Å—Ω’…πÖµïπ–ÅÙÏ4(ÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°\†–§∞Å\†‡–§∞Å—Ω’…πÖµïπ–Ä¸ÅÅ’ï±∞µQ’…π•ï»É
‹ÅI’πëîÄëÌ…Ω’πëıÄÄËÅÅ…ïπÑÅŸΩ∏Å…Ö’›Öç°–É
‹ÄëÌµΩëîπ•ëıÄ§Ï4(ÄÄÄÅ•òÄ°µΩëîπ—ïÖµM•ÈîÄ¯Äƒ§Å—°•ÃπÕ¡Ö›π…ïπÖAÖ…—‰°µΩëîπ—ïÖµM•ÈîÄ¥Äƒ§Ï4(ÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅ—Ω’…πÖµïπ–Ä¸ÅÉ¬~>Å’ï±∞µQ’…π•ï»∞ÅI’πëîÄëÌ…Ω’πëÙºÕÄÄËÅÉäjPÅ…ïπÑÄëÌµΩëîπ•ëıÄÏ4(ÄÄÄÅ—°•ÃπÖ…ïπÖ!’êÄÙÅÄëÌ±Öâï±ÙÅâïù•ππ–Å•∏ÄÃÉäôÄÏ4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌ±Öâï±ÙÅùïùï∏ÄëÌôÖç—•Ω∏ππÖµïÙÄ°Õ•µ’±•ï…–§Åâïù•ππ–Å•∏ÄÃÅMï≠’πëï∏ÑÅ	ïÕ•ïùîÅÖ±±îÅI•ŸÖ±ï∏ÉäLÅõë±±Õ–Åë‘Å’π—ï»Ä»¿ÄîÅ1ïâï∏∞ÅŸï…±•ï…Õ–Åë‘πÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅâï—…•—–ÄëÌ—Ω’…πÖµïπ–Ä¸ÄâëÖÃÅ’ï±∞µQ’…π•ï»àÄËÅÅë•îÅ…ïπÑÄ†ëÌµΩëîπ•ëÙ•ÅÙÅùïùï∏ÄëÌôÖç—•Ω∏ππÖµïÙÄ°Õ•µ’±•ï…—îÅïùπï»§πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅô•π•Õ°…ïπÑ°›Ω∏ËÅâΩΩ±ïÖ∏§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÖ…ïπÑÄÙÅ—°•ÃπÖ…ïπÖM—Ö—îÏ4(ÄÄÄÅ•òÄ†ÖÖ…ïπÑ§Å…ï—’…∏Ï4(ÄÄÄÅ—°•ÃπÖ…ïπÖM—Ö—îÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•ÃπÖ…ïπÖ!’êÄÙÄààÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅçΩπÕ–ÅµΩëîÄÙÅÖ…ïπÖ5Ωëïïò°Ö…ïπÑπµΩëï%ê§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅÖ…ïπÑπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÑÙÙÄâëïÖêà§ÅÏÅîπÕ—Ö—îÄÙÄâ…ï—’…∏àÏÅÙ4(ÄÄÄÄÄÅ—°•ÃπÕç°ïë’±î†–∞Ä†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏ÄÑÙÙÅî§Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÅçΩπÕ–ÅÕ—Ö—ÃÄÙÅÃπÖ…ïπÖM—Ö—ÕmµΩëîπ•ëtÄ¸¸ÅÏÅ›•πÃËÄ¿∞Å±ΩÕÕïÃËÄ¿ÅÙÏ4(ÄÄÄÅÃπÖ…ïπÖM—Ö—ÕmµΩëîπ•ëtÄÙÅÕ—Ö—ÃÏ4(ÄÄÄÅ•òÄ°›Ω∏§ÅÏ4(ÄÄÄÄÄÅÕ—Ö—Ãπ›•πÃ¨¨Ï4(ÄÄÄÄÄÅÃπ¡Ÿ¡-•±±ÃÄ¨ÙÅÖ…ïπÑπ—ïÖµM•ÈîÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâΩπ’ÃÄÙÅÖ…ïπÑπ—Ω’…πÖµïπ–Ä¸Äƒ∏ÿÄËÄƒÏ4(ÄÄÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°Ï4(ÄÄÄÄÄÄÄÅ…Ö—•πúËÅ5Ö—†π…Ω’πê°µΩëîπ…Ö—•πúÄ®ÅâΩπ’Ã§∞4(ÄÄÄÄÄÄÄÅ°ΩπΩ»ËÅ5Ö—†π…Ω’πê°µΩëîπ°ΩπΩ»Ä®ÅâΩπ’Ã§∞4(ÄÄÄÄÄÄÄÅùΩ±êËÅ5Ö—†π…Ω’πê°µΩëîπùΩ±êÄ®ÅâΩπ’Ã§∞4(ÄÄÄÄÄÄÄÅ—Ω≠ïπÃËÅ5Ö—†π…Ω’πê°µΩëîπ—Ω≠ïπÃÄ®ÅâΩπ’Ã§∞4(ÄÄÄÄÄÄÄÅÕïÖÕΩ∏ËÅ5Ö—†π…Ω’πê°µΩëîπÕïÖÕΩπAΩ•π—ÃÄ®ÅâΩπ’Ã§∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄ‘¿Ï4(ÄÄÄÄÄÅ—°•ÃπùÖ•πa¿†»ÿ¿Ä®ÅÖ…ïπÑπ—ïÖµM•Èî§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â¡Ÿ¿à∞ÄâÖπ‰à§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âëïôïπêà∞Äâù…Ö’›Öç°–à§ÏÄººÅM—’ôîÄ»‹ËÅ…ïπÑµM•ïúÅÎë°±–ÅÖ±ÃÅYï…—ï•ë•ù’πú4(ÄÄÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî†âù…Ö’›Öç°–à∞Äƒ¿§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†ƒ»§Ï4(ÄÄÄÄÄÅ•òÄ°Ö…ïπÑπ—Ω’…πÖµïπ–§ÅÏ4(ÄÄÄÄÄÄÄÅÃπ—Ω’…πÖµïπ—]•πÃ¨¨Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…Ω’πêÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†πµ•∏†Ã∞ÅÃπ—Ω’…πÖµïπ—IΩ’πêÅÒÄƒ§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°…Ω’πêÄ¯ÙÄÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅÃπ—Ω’…πÖµïπ—Q•—±ïÃ¨¨Ï4(ÄÄÄÄÄÄÄÄÄÅÃπ—Ω’…πÖµïπ—IΩ’πêÄÙÄ–Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†ÖÃπ—•—±ïÃπ•πç±’ëïÃ†âQ’…π•ï»µ°Öµ¡•Ω∏à§§ÅÃπ—•—±ïÃπ¡’Õ††âQ’…π•ï»µ°Öµ¡•Ω∏à§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†ÖÃπ—•—±î§ÅÃπ—•—±îÄÙÄâQ’…π•ï»µ°Öµ¡•Ω∏àÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>ÅQUI9%HÅ]=998ÑÅ‘Åâ•Õ–Å’ï±∞µ°Öµ¡•Ω∏Åëï»Å]Ωç°îÑÄ¨ëÌ5Ö—†π…Ω’πê°µΩëîπ°ΩπΩ»Ä®ÅâΩπ’Ã•ÙÅ°…ïπµÖ…≠ï∏∞ÅQ•—ï∞ÉäyQ’…π•ï»µ°Öµ¡•ΩªäpπÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅùï›•ππ–ÅëÖÃÅ’ï±∞µQ’…π•ï»ÅŸΩ∏Å’…Ö±•ÃÄ°Õ•µ’±•ï…—îÅïùπï»§ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÅÃπ—Ω’…πÖµïπ—IΩ’πêÄÙÅ…Ω’πêÄ¨ÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>ÅQ’…π•ï»µI’πëîÄëÌ…Ω’πëÙºÃÅùï›Ωππï∏ÑÅ]ï•—ï»Åùï°–ÅïÃÅ•¥Å…Ö≠—•ΩπÃµ5ïªÉäHÅAŸ@ÄòÅ-…•ïúÄ°I’πëîÄëÌ…Ω’πêÄ¨Ä≈Ù§∏Ä¨ëÌ5Ö—†π…Ω’πê°µΩëîπ°ΩπΩ»Ä®ÅâΩπ’Ã•ÙÅ°…ïπµÖ…≠ï∏πÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>Å…ïπÑÄëÌµΩëîπ•ëÙÅùï›Ωππï∏ÑÄ¨ëÌµΩëîπ…Ö—•πùÙÅ]ï…—’πú∞Ä¨ëÌµΩëîπ°ΩπΩ…ÙÅ°…ïπµÖ…≠ï∏∞Ä¨ëÌµΩëîπùΩ±ëÙÅΩ±ê∞Ä¨ëÌµΩëîπÕïÖÕΩπAΩ•π—ÕÙÅMÖ•ÕΩπ¡’π≠—îπÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅùï›•ππ–Åë•îÅ…ïπÑÄ†ëÌµΩëîπ•ëÙ§ÑÅ]ï…—’πúËÄëÌÃπ¡Ÿ¡IÖ—•πùÙπÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅÕ—Ö—Ãπ±ΩÕÕïÃ¨¨Ï4(ÄÄÄÄÄÅÃπ¡Ÿ¡ïÖ—°Ã¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÄ¥ƒ–∞Å°ΩπΩ»ËÄÃ∞ÅùΩ±êËÄ¿∞Å—Ω≠ïπÃËÄƒ»∞ÅÕïÖÕΩ∏ËÄÿÅÙ§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†¿∞Ä‡§Ï4(ÄÄÄÄÄÅ•òÄ°Ö…ïπÑπ—Ω’…πÖµïπ–§ÅÏ4(ÄÄÄÄÄÄÄÅÃπ—Ω’…πÖµïπ—IΩ’πêÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~>ÅQ’…π•ï»ÅŸï…±Ω…ï∏ÉäLÅë‘Åâ•Õ–ÅÖ’ÕùïÕç°•ïëï∏∏Å5ï±ëîÅë•ç†Å•¥Å…Ö≠—•ΩπÃµ5ïªÅï…πï’–ÅÖ∏Ä†ƒ¿¿ÅΩ±ê§∏Éä"Hƒ–Å]ï…—’πú∞Ä¨ÃÅ°…ïπµÖ…≠ï∏ÅQ…ΩÕ–∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å…ïπÑÄëÌµΩëîπ•ëÙÅŸï…±Ω…ï∏∏Éä"Hƒ–Å]ï…—’πú∞Ä¨ÃÅ°…ïπµÖ…≠ï∏Å’πêÄ¨ƒ»Å5Ö…≠ï∏ÅÖ±ÃÅQ…ΩÕ–∏Å!ï•±îÅë•ç†Å’πêÅŸï…Õ’ç†ÅïÃÅï…πï’–ÖÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âëïÖ—†à§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅôΩ…ôï•—…ïπÑ†§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•ÃπÖ…ïπÖM—Ö—î§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âÃÅ≥ë’ô–Å≠ï•∏Å…ïπÑµ-Öµ¡ò∏à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπô•π•Õ°…ïπÑ°ôÖ±Õî§Ï4(ÄÅÙ4(4(ÄÄº®®Å-Ω¡ôùï±êµ)ÖùêËÅùïô±Öùù—ï∏ÅI•ŸÖ±ï∏Å•∏ÅÕï•πï»ÅIïù•Ω∏ÅÕ—ï±±ï∏Ä°Õ•µ’±•ï…–§∏Ä®º4(ÄÅÕ—Ö…—	Ω’π—Â!’π–†§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ†ÖÃπâΩ’π—‰§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â-ï•∏ÅÖ≠—•ŸïÃÅ-Ω¡ôùï±êÉäLÅπ•µ¥Åï•πÃÅ•¥Å…Ö≠—•ΩπÃµ5ïªÉäHÅAŸ@ÄòÅ-…•ïúÅÖ∏∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ä¸Äã¬~V+æ‚<Å%∏Åëï»Åπï’—…Ö±ï∏ÅQ•ïôïπÕ—Öë–Åù•â–ÅïÃÅ≠ï•πï∏Å-Öµ¡ò∏àÄËÄâYï…±ÖÕÕîÅÈ’ï…Õ–Åë•îÅ%πÕ—ÖπËÅõÒ»Åë•îÅ-Ω¡ôùï±êµ)Öùê∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπïπïµ•ïÃπÕΩµî†°î§ÄÙ¯Åîπ¡Ÿ¡5ΩëîÄÙÙÙÄââΩ’π—‰àÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âï•∏Å-Ω¡ôùï±êµi•ï∞Å•Õ–Åâï…ï•—ÃÅ•∏Åëï»Å;ë°îÉäLÅâïÕ•ïùîÅïÃÑà∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†ÖÃπ¡Ÿ¿§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â≠—•Ÿ•ï…îÅÈ’ï…Õ–ÅAŸ@ÉäLÅ-Ω¡ôùï±êµi•ï±îÅÕ•πêÅùïô±Öùù—îÅM¡•ï±ï»∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å…ïù•Ω∏ÄÙÅI%=9Lπô•πê†°»§ÄÙ¯Å»π•êÄÙÙÙÅÃπâΩ’π—‰Ñπ…ïù•Ωπ%ê§Ä¸¸ÅI%=9Ml¡tÑÏ4(ÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•ÃπµÖ≠ïπïµ‰†â…•ŸÖ±îà∞Å…ïù•Ω∏π‡Ä¨Ä‡∞Å…ïù•Ω∏πËÄ¨Äÿ∞ÅÏ4(ÄÄÄÄÄÅπÖµîËÅÄëÌÃπâΩ’π—‰π—Ö…ùï—ÙÅlëÌÃπâΩ’π—‰πôÖç—•ΩπıtÉ¬~J¡Ä∞4(ÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†‡∞ÅÃπ±ïŸï∞Ä¨Ä»§∞4(ÄÄÄÄÄÅ°¡5’±–ËÄƒ∏‘Ä¨ÅÃπ±ïŸï∞Ä®Ä¿∏¿‹∞4(ÄÄÄÄÄÅëµù5’±–ËÄƒ∏»∞4(ÄÄÄÄÄÅ¡Ÿ¡5ΩëîËÄââΩ’π—‰à∞ÅôÖç—•Ωπ9ÖµîËÅÃπâΩ’π—‰πôÖç—•Ω∏∞4(ÄÄÄÅÙ§Ï4(ÄÄÄÅîπ…ÖπùïêÄÙÅ—…’îÏ4(ÄÄÄÅîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°…ïù•Ω∏π‡∞Å…ïù•Ω∏πË∞ÅÅ-Ω¡ôùï±êµ)ÖùêËÄëÌ…ïù•Ω∏ππÖµïıÄ§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~J¿Å-Ω¡ôùï±êµi•ï∞ÄëÌÃπâΩ’π—‰π—Ö…ùï—ÙÅlëÌÃπâΩ’π—‰πôÖç—•ΩπıtÅ•∏ÄëÌ…ïù•Ω∏ππÖµïÙÅùïÕ—ï±±–ÑÅ	ïÕ•ïùîÅ•°∏ÅõÒ»ÄëÌÃπâΩ’π—‰πÖµΩ’π—ÙÅΩ±êÄ°Õ•µ’±•ï…—ï»ÅI•ŸÖ±î§πÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ©Öù–ÅëÖÃÅ-Ω¡ôùï±êÅÖ’òÄëÌÃπâΩ’π—‰π—Ö…ùï—ÙÅ•∏ÄëÌ…ïù•Ω∏ππÖµïÙÄ°Õ•µ’±•ï…–§πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÅÙ4(4(ÄÄº®®Å	ï±Öùï…’πùÕùïÀë—îÅÖ±ÃÄÕµ5Ωëï±±îÅÖ∏Åëï»ÅïÕ—’πúÅÖ’ôÕ—ï±±ï∏∏Ä®º4(ÄÅ¡…•ŸÖ—îÅâ’•±ëM•ïùïA…Ω¡Ã†§ÅÏ4(ÄÄÄÅ—°•Ãπç±ïÖ…M•ïùïA…Ω¡Ã†§Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅçΩπÕ–ÅΩ›πïêÄÙÄ°•êËÅÕ—…•πú§ÄÙ¯Ä°ÃπÕ•ïùïπù•πïÕm•ëtÄ¸¸Ä¿§Ä¯Ä¿Ï4(ÄÄÄÅ•òÄ†ÖΩ›πïê†â≠Ö—Ö¡’±–à§ÄòòÄÖΩ›πïê†â…ÖµµâΩç¨à§ÄòòÄÖΩ›πïê†ââÖ±±•Õ—îà§ÄòòÄÖΩ›πïê†â¡Ö±•ÕÖëîà§§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅúÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÅçΩπÕ–Å›ΩΩêÄÙÅµÖ–†¡‡Ÿà—Ñ…Ñ∞Ä¿∏‰§Ï4(ÄÄÄÅçΩπÕ–ÅëÖ…≠]ΩΩêÄÙÅµÖ–†¡‡—ÑÃ»»¿∞Ä¿∏‰»§Ï4(ÄÄÄÅçΩπÕ–Å•…Ω∏ÄÙÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡‡’Ñÿ¿ÿ‡∞Å…Ω’ù°πïÕÃËÄ¿∏–∞Åµï—Ö±πïÕÃËÄ¿∏‡ÅÙ§Ï4(ÄÄÄÅçΩπÕ–Å¡±ÖçîÄÙÄ°Ωâ®ËÅQ!Iπ…Ω’¿∞Å‡ËÅπ’µâï»∞ÅËËÅπ’µâï»∞Å…Ω—dËÅπ’µâï»§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅΩâ®π¡ΩÕ•—•Ω∏πÕï–°‡∞Å—ï……Ö•π!ï•ù°–°‡∞ÅË§∞ÅË§Ï4(ÄÄÄÄÄÅΩâ®π…Ω—Ö—•Ω∏π‰ÄÙÅ…Ω—dÏ4(ÄÄÄÄÄÅúπÖëê°Ωâ®§Ï4(ÄÄÄÅÙÏ4(ÄÄÄÅ•òÄ°Ω›πïê†â≠Ö—Ö¡’±–à§§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¨ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÄÄÅ—°•ÃπâΩ·5Ö–°¨∞ÄÃ∏»∞Ä¿∏‘∞Ä»∏»∞Ä¿∞Ä¿∏‹∞Ä¿∞ÅëÖ…≠]ΩΩê§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ‡ÅΩòÅl¥ƒ∏»∞Äƒ∏…t§ÅôΩ»Ä°çΩπÕ–ÅÕËÅΩòÅl¥¿∏‡∞Ä¿∏·t§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å›°ïï∞ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†¿∏‘‘∞Ä¿∏‘‘∞Ä¿∏Ã∞Äƒ»§∞Å›ΩΩê§Ï4(ÄÄÄÄÄÄÄÅ›°ïï∞π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÄÄÅ›°ïï∞π¡ΩÕ•—•Ω∏πÕï–°Õ‡∞Ä¿∏‘‘∞ÅÕË§Ï4(ÄÄÄÄÄÄÄÅ›°ïï∞πçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ¨πÖëê°›°ïï∞§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ‡ÅΩòÅl¥¿∏‰∞Ä¿∏Ât§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ΩÕ–ÄÙÅ—°•ÃπâΩ·5Ö–°¨∞Ä¿∏Ã‘∞Ä»∏ÿ∞Ä¿∏Ã‘∞ÅÕ‡∞Äƒ∏‰∞Ä¿∞Å›ΩΩê§Ï4(ÄÄÄÄÄÄÄÅ¡ΩÕ–π…Ω—Ö—•Ω∏πËÄÙÅÕ‡Ä¯Ä¿Ä¸Ä¥¿∏ƒ‡ÄËÄ¿∏ƒ‡Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–ÅÖ…¥ÄÙÅ—°•ÃπâΩ·5Ö–°¨∞Ä¿∏Ã»∞Ä–∏»∞Ä¿∏Ã»∞Ä¿∞Ä»∏ÿ∞Ä¿∞Å›ΩΩê§Ï4(ÄÄÄÄÄÅÖ…¥π…Ω—Ö—•Ω∏πËÄÙÄ¿∏‹Ï4(ÄÄÄÄÄÅçΩπÕ–Åâ’ç≠ï–ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπM¡°ï…ïïΩµï—…‰†¿∏‘‘∞Äƒ¿∞Ä‡§∞Å•…Ω∏§Ï4(ÄÄÄÄÄÅâ’ç≠ï–π¡ΩÕ•—•Ω∏πÕï–†ƒ∏–‘∞Ä–∏»∞Ä¿§Ï4(ÄÄÄÄÄÅ¨πÖëê°â’ç≠ï–§Ï4(ÄÄÄÄÄÅçΩπÕ–Å…Ωç¨ÄÙÅ…Ωç≠5ïÕ††¿∏‘∞Å—°•ÃπµÖ—ï…•Ö±Ã†§π…Ωç¨Ñ§Ï4(ÄÄÄÄÄÅ…Ωç¨π¡ΩÕ•—•Ω∏πÕï–†ƒ∏–‘∞Ä–∏–‘∞Ä¿§Ï4(ÄÄÄÄÄÅ…Ωç¨πçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ¨πÖëê°…Ωç¨§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î†ã¬~™†Å-Ö—Ö¡’±–à∞Äàçôôî¿‡»à∞Ä¿∏‡‘§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄ‘∏–Ï4(ÄÄÄÄÄÅ¨πÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡±Öçî°¨∞Å\†ÿÿ§∞Å\†¥–‡§∞Å5Ö—†πA$ÄºÄ»§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°Ω›πïê†â…ÖµµâΩç¨à§§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ‡ÅΩòÅl¥ƒ∏–∞Äƒ∏—t§ÅôΩ»Ä°çΩπÕ–ÅÕËÅΩòÅl¥ƒ∏ÿ∞Äƒ∏Ÿt§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπâΩ·5Ö–°»∞Ä¿∏Ã‘∞Ä»∏ÿ∞Ä¿∏Ã‘∞ÅÕ‡∞Äƒ∏Ã∞ÅÕË∞ÅëÖ…≠]ΩΩê§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å›°ïï∞ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†¿∏‘∞Ä¿∏‘∞Ä¿∏Ã∞Äƒ»§∞Å›ΩΩê§Ï4(ÄÄÄÄÄÄÄÅ›°ïï∞π…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÄÄÅ›°ïï∞π¡ΩÕ•—•Ω∏πÕï–°Õ‡∞Ä¿∏‘∞ÅÕË§Ï4(ÄÄÄÄÄÄÄÅ»πÖëê°›°ïï∞§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπâΩ·5Ö–°»∞ÄÃ∏–∞Ä¿∏–∞Ä–∏»∞Ä¿∞Ä»∏‡∞Ä¿∞Å›ΩΩê§Ï4(ÄÄÄÄÄÅçΩπÕ–Å…ΩΩòÄÙÅ—°•ÃπâΩ·5Ö–°»∞ÄÃ∏‡∞Ä¿∏»‘∞Ä–∏ÿ∞Ä¿∞ÄÃ∏Ã‘∞Ä¿∞ÅµÖ–†¡‡·ÑÕÑ…Ñ∞Ä¿∏‡‘§§Ï4(ÄÄÄÄÄÅ…ΩΩòπ…Ω—Ö—•Ω∏πËÄÙÄ¿∏ƒ»Ï4(ÄÄÄÄÄÅçΩπÕ–Å±ΩúÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†¿∏–»∞Ä¿∏–»∞Ä–∏ÿ∞Äƒ¿§∞Å›ΩΩê§Ï4(ÄÄÄÄÄÅ±Ωúπ…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÅ±Ωúπ¡ΩÕ•—•Ω∏πÕï–†¿∞Äƒ∏‘∞Ä¿∏–§Ï4(ÄÄÄÄÄÅ±ΩúπçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ»πÖëê°±Ωú§Ï4(ÄÄÄÄÄÅçΩπÕ–Å°ïÖêÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπΩπïïΩµï—…‰†¿∏‘∞Äƒ∏ƒ∞Äƒ¿§∞Å•…Ω∏§Ï4(ÄÄÄÄÄÅ°ïÖêπ…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÅ°ïÖêπ¡ΩÕ•—•Ω∏πÕï–†¿∞Äƒ∏‘∞ÄÃ∏ƒ§Ï4(ÄÄÄÄÄÅ»πÖëê°°ïÖê§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î†ã¬~B<ÅIÖµµâΩç¨à∞Äàçôôî¿‡»à∞Ä¿∏‡‘§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄ–∏–Ï4(ÄÄÄÄÄÅ»πÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡±Öçî°»∞Å\†ÿ‡§∞Å\†¥Ã‡§∞Å5Ö—†πA$ÄºÄ»§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°Ω›πïê†ââÖ±±•Õ—îà§§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅàÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÄÄÅ—°•ÃπâΩ·5Ö–°à∞Äƒ∏ÿ∞Ä¿∏‡∞Ä»∏ÿ∞Ä¿∞Ä¿∏ÿ∞Ä¿∞ÅëÖ…≠]ΩΩê§Ï4(ÄÄÄÄÄÅ—°•ÃπâΩ·5Ö–°à∞Ä¿∏–∞Äƒ∏–∞Ä¿∏–∞Ä¿∞Äƒ∏–∞Ä¿∞Å›ΩΩê§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅâïÖ¥ÄÙÅ—°•ÃπâΩ·5Ö–°à∞Ä¿∏Ã‘∞Ä¿∏Ã‘∞ÄÃ∏–∞Ä¿∞Ä»∏ƒ∞Ä¿∏–∞Å›ΩΩê§Ï4(ÄÄÄÄÄÅâïÖ¥π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏ƒ‘Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ‡ÅΩòÅl¥ƒ∏‘∞Äƒ∏’t§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖ…µÄÙÅ—°•ÃπâΩ·5Ö–°à∞Äƒ∏‡∞Ä¿∏»‡∞Ä¿∏»‡∞ÅÕ‡∞Ä»∏ƒ‘∞Äƒ∏»∞Å›ΩΩê§Ï4(ÄÄÄÄÄÄÄÅÖ…µπ…Ω—Ö—•Ω∏π‰ÄÙÅÕ‡Ä¯Ä¿Ä¸Ä¿∏‘ÄËÄ¥¿∏‘Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–ÅâΩ±–ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†¿∏¿‹∞Ä¿∏¿‹∞Ä»∏ÿ∞Ä‡§∞Å•…Ω∏§Ï4(ÄÄÄÄÄÅâΩ±–π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»Ä¥Ä¿∏ƒ‘Ï4(ÄÄÄÄÄÅâΩ±–π¡ΩÕ•—•Ω∏πÕï–†¿∞Ä»∏Ã∞Ä¿∏ÿ§Ï4(ÄÄÄÄÄÅàπÖëê°âΩ±–§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î†ã¬~>‰Å	Ö±±•Õ—îà∞Äàçôôî¿‡»à∞Ä¿∏‡‘§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄÃ∏ÿÏ4(ÄÄÄÄÄÅàπÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡±Öçî°à∞Å\†ÿÿ§∞Å\†¥»‡§∞Å5Ö—†πA$ÄºÄ»§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°Ω›πïê†â¡Ö±•ÕÖëîà§§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡Ö∞ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÄ‰ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ—Ö≠îÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†¿∏»»∞Ä¿∏Ã∞ÄÃ∏–∞Ä‡§∞Å›ΩΩê§Ï4(ÄÄÄÄÄÄÄÅÕ—Ö≠îπ¡ΩÕ•—•Ω∏πÕï–†¿∞Äƒ∏‹∞Ä¥ÿÄ¨Å§Ä®Äƒ∏‘§Ï4(ÄÄÄÄÄÄÄÅÕ—Ö≠îπ…Ω—Ö—•Ω∏πËÄÙÄ¿∏»‡Ï4(ÄÄÄÄÄÄÄÅÕ—Ö≠îπçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ¡Ö∞πÖëê°Õ—Ö≠î§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—•¿ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπΩπïïΩµï—…‰†¿∏»–∞Ä¿∏‡∞Ä‡§∞ÅëÖ…≠]ΩΩê§Ï4(ÄÄÄÄÄÄÄÅ—•¿π¡ΩÕ•—•Ω∏πÕï–†¥¿∏–‡∞ÄÃ∏ÿ∞Ä¥ÿÄ¨Å§Ä®Äƒ∏‘§Ï4(ÄÄÄÄÄÄÄÅ—•¿π…Ω—Ö—•Ω∏πËÄÙÄ¿∏»‡Ï4(ÄÄÄÄÄÄÄÅ¡Ö∞πÖëê°—•¿§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπâΩ·5Ö–°¡Ö∞∞Ä¿∏»‘∞Ä¿∏Ã∞ÄƒÃ∞Ä¿∏Ã‘∞Äƒ∏ÿ∞Ä¿∞ÅëÖ…≠]ΩΩê§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅπÖµïM¡…•—î†ã¬~náæ‚<ÅAÖ±•ÕÖëîà∞ÄàçÑ’êŸÑ‹à∞Ä¿∏‡‘§Ï4(ÄÄÄÄÄÅ±Öâï∞π¡ΩÕ•—•Ω∏π‰ÄÙÄ–∏ÿÏ4(ÄÄÄÄÄÅ¡Ö∞πÖëê°±Öâï∞§Ï4(ÄÄÄÄÄÅ¡±Öçî°¡Ö∞∞Å\†‹¿§∞Å\†¥Ã‡§∞Ä¿§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°ú§Ï4(ÄÄÄÅ—°•ÃπÕ•ïùï…Ω’¿ÄÙÅúÏ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅç±ïÖ…M•ïùïA…Ω¡Ã†§ÅÏ4(ÄÄÄÅ•òÄ°—°•ÃπÕ•ïùï…Ω’¿§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°—°•ÃπÕ•ïùï…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ•ïùï…Ω’¿ÄÙÅπ’±∞Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®Å◊}ïπ¡ΩÕ—ï∏µI’Õ†ËÅA’π≠—îÅï•ππï°µï∏Å’πêÅ°Ö±—ï∏∞ÅA’π≠—îÅÕÖµµï±∏∏Ä®º4(ÄÅÕ—Ö…—=’—¡ΩÕ—I’Õ††§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ä¸Äã¬~V+æ‚<Å%∏Åëï»Åπï’—…Ö±ï∏ÅQ•ïôïπÕ—Öë–Åù•â–ÅïÃÅ≠ï•πï∏Å-Öµ¡ò∏àÄËÄâYï…±ÖÕÕîÅÈ’ï…Õ–Åë•îÅ%πÕ—ÖπËÅõÒ»Åëï∏Å◊}ïπ¡ΩÕ—ï∏µI’Õ†∏à∞ÄàçïòÂÑÂÑà§ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπΩ’—¡ΩÕ–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âï»Å◊}ïπ¡ΩÕ—ï∏µI’Õ†Å≥ë’ô–Åâï…ï•—ÃÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö—°•ÃπÕ—Ö—îπ¡Ÿ¿§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â≠—•Ÿ•ï…îÅÈ’ï…Õ–ÅAŸ@ÅõÒ»Åëï∏Å◊}ïπ¡ΩÕ—ï∏µI’Õ†∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅôÖç—•Ω∏ÄÙÅ—°•Ãπ…•ŸÖ±Öç—•Ω∏†§Ï4(ÄÄÄÅçΩπÕ–Å¡Ω•π—ïôÃÄÙÅl4(ÄÄÄÄÄÅÏÅπÖµîËÄâ]ïÕ——Ω»à∞Å‡ËÅ\†‹»§∞ÅËËÅ\†¥Ã‡§ÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ	ï…ùô…•ïêà∞Å‡ËÅ\†‰–§∞ÅËËÅ\†¥Ã‡§ÅÙ∞4(ÄÄÄÄÄÅÏÅπÖµîËÄâ=Õ——’…¥à∞Å‡ËÅ\†ƒ¿ÿ§∞ÅËËÅ\†¥Ã‡§ÅÙ∞4(ÄÄÄÄÄÄººÅM—’ôîÄƒÃËÅYï…ÕΩ…ù’πùÕ±Öùï»ÉäLÅ·—…ÑµA’π≠—îÅ’πêÅ!ï•±’πúÅâï•¥Å!Ö±—ï∏4(ÄÄÄÄÄÅÏÅπÖµîËÄâYï…ÕΩ…ù’πùÕ±Öùï»à∞Å‡ËÅ\†‡‡§∞ÅËËÅ\†¥»–§ÅÙ∞4(ÄÄÄÅtÏ4(ÄÄÄÅ—°•ÃπΩ’—¡ΩÕ–ÄÙÅÏ4(ÄÄÄÄÄÅÕçΩ…îËÄ¿∞ÅïπïµÂMçΩ…îËÄ¿∞Å›ÖŸîËÄ¿∞4(ÄÄÄÄÄÅ¡Ω•π—ÃËÅ¡Ω•π—ïôÃπµÖ¿†°¡ê§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÄÄÄÄÅπï‹ÅQ!Iπ•…ç±ïïΩµï—…‰†‘∞Ä»ÿ§∞4(ÄÄÄÄÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡‡ÂëàÕÑ‡∞Å—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏–∞Åëï¡—°]…•—îËÅôÖ±ÕîÅÙ§∞4(ÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÅµïÕ†π…Ω—Ö—•Ω∏π‡ÄÙÄµ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÄÄÅµïÕ†π¡ΩÕ•—•Ω∏πÕï–°¡êπ‡∞Å—ï……Ö•π!ï•ù°–°¡êπ‡∞Å¡êπË§Ä¨Ä¿∏ƒ‘∞Å¡êπË§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°µïÕ†§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏ÅÏÄ∏∏π¡ê∞ÅΩ›πï»ËÄâπï’—…Ö∞àÅÖÃÅçΩπÕ–∞Å¡…Ωù…ïÕÃËÄ¿∞ÅµïÕ†ÅÙÏ4(ÄÄÄÄÄÅÙ§∞4(ÄÄÄÅÙÏ4(ÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°\†ÿ»§∞Å\†¥Ã‡§∞Äâ◊}ïπ¡ΩÕ—ï∏µI’Õ†ËÅïÕ—’πúÅM—’…µ›Öç°–à§Ï4(ÄÄÄÅ—°•ÃπÕ¡Ö›πAÖ…—‰†§ÏÄººÅM—’ôîÄƒ‹ËÅ…’¡¡îÅØëµ¡ô–Å•¥Å◊}ïπ¡ΩÕ—ï∏µI’Õ†Åµ•–4(ÄÄÄÅ—°•ÃπÕ¡Ö›π=’—¡ΩÕ—]ÖŸî°ôÖç—•Ω∏ππÖµî§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãäjPÅ◊}ïπ¡ΩÕ—ï∏µI’Õ†ÑÅ9•µ¥Å]ïÕ——Ω»∞Å	ï…ùô…•ïê∞Å=Õ——’…¥Å’πêÅëÖÃÅYï…ÕΩ…ù’πùÕ±Öùï»Åï•∏Ä°•¥Å-…ï•ÃÅÕ—ï°ï∏§∞ÅÕÖµµ±îÄƒ¿¿ÅA’π≠—îÅŸΩ»Åëï¥Åïùπï»ÑÅÖÃÅ1Öùï»Åù•â–Å·—…ÑµA’π≠—îÅ’πêÅ!ï•±’πú∏à∞Äàçôôà‹—êà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÅ◊}ïπ¡ΩÕ—ï∏µI’Õ†Å’¥ÅïÕ—’πúÅM—’…µ›Öç°–ÑÄëÌQ%=9Mm—°•ÃπÕ—Ö—îπôÖç—•ΩπtππÖµïÙÅùïùï∏ÄëÌôÖç—•Ω∏ππÖµïÙÄ°Õ•µ’±•ï…–§πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÕ¡Ö›π=’—¡ΩÕ—]ÖŸî°ôÖç—•Ωπ9ÖµîËÅÕ—…•πú§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•ÃπΩ’—¡ΩÕ–§Å…ï—’…∏Ï4(ÄÄÄÅ—°•ÃπΩ’—¡ΩÕ–π›ÖŸî¨¨Ï4(ÄÄÄÅçΩπÕ–ÅçΩ’π–ÄÙÄ»Ä¨Å—°•ÃπΩ’—¡ΩÕ–π›ÖŸîÏ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅçΩ’π–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•ÃπµÖ≠ïπïµ‰†â…•ŸÖ±îà∞Å\†‡–§Ä¨Ä°§ÄîÄÃ§Ä®Ä‡∞Å\†¥–‡§Ä¨Å§Ä®Ä–∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµîËÅÅM—’…µ›Öç°–µ/ëµ¡ôï»ÅlëÌôÖç—•Ωπ9ÖµïıuÄ∞4(ÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†ÿ∞Å—°•ÃπÕ—Ö—îπ±ïŸï∞§∞4(ÄÄÄÄÄÄÄÅ°¡5’±–ËÄ¿∏‰‘∞Å¡Ÿ¡5ΩëîËÄâΩ’—¡ΩÕ–à∞ÅôÖç—•Ωπ9Öµî∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÅîπ…ÖπùïêÄÙÅ§ÄîÄ»ÄÙÙÙÄ¿Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å]ï±±îÄëÌ—°•ÃπΩ’—¡ΩÕ–π›ÖŸïÙËÄëÌçΩ’π—ÙÅYï…—ï•ë•ùï»ÅÀÒç≠ï∏ÅŸΩ»ÖÄ∞Äàçôôà‹—êà§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï=’—¡ΩÕ–°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–ÅΩ¿ÄÙÅ—°•ÃπΩ’—¡ΩÕ–Ï4(ÄÄÄÅ•òÄ†ÖΩ¿§ÅÏÅ—°•ÃπΩ’—¡ΩÕ—!’êÄÙÅπ’±∞ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅ±ï–ÅΩ›πïêÄÙÄ¿Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å¡Ω•π–ÅΩòÅΩ¿π¡Ω•π—Ã§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å•πÕ•ëîÄÙÅ5Ö—†π°Â¡Ω–°¿π‡Ä¥Å¡Ω•π–π‡∞Å¿πËÄ¥Å¡Ω•π–πË§ÄÄ‘ÅÒ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡Ö…—‰πÕΩµî†°¥§ÄÙ¯Å¥π°¿Ä¯Ä¿ÄòòÅ5Ö—†π°Â¡Ω–°¥πù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¥Å¡Ω•π–π‡∞Å¥πù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¥Å¡Ω•π–πË§ÄÄ‘§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅôΩïÕ9ïÖ»ÄÙÅ—°•Ãπïπïµ•ïÃπÕΩµî†°î§ÄÙ¯Åîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ’—¡ΩÕ–àÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêàÄòò4(ÄÄÄÄÄÄÄÅ5Ö—†π°Â¡Ω–°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¥Å¡Ω•π–π‡∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¥Å¡Ω•π–πË§ÄÄ‹§Ï4(ÄÄÄÄÄÅ•òÄ°•πÕ•ëîÄòòÄÖôΩïÕ9ïÖ»ÄòòÅ¡Ω•π–πΩ›πï»ÄÑÙÙÄâ¡±ÖÂï»à§ÅÏ4(ÄÄÄÄÄÄÄÅ¡Ω•π–π¡…Ωù…ïÕÃÄ¨ÙÅë–ÄºÄÿÏ4(ÄÄÄÄÄÄÄÅ•òÄ°¡Ω•π–π¡…Ωù…ïÕÃÄ¯ÙÄƒ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¡Ω•π–πΩ›πï»ÄÙÄâ¡±ÖÂï»àÏ4(ÄÄÄÄÄÄÄÄÄÅ¡Ω•π–π¡…Ωù…ïÕÃÄÙÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅA’π≠–Åï•πùïπΩµµï∏ËÄëÌ¡Ω•π–ππÖµïÙÑÅ»Åâ…•πù–Å±Ö’ôïπêÅA’π≠—îπÄ∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°¡Ω•π–πΩ›πï»ÄÑÙÙÄâ¡±ÖÂï»à§ÅÏ4(ÄÄÄÄÄÄÄÅ¡Ω•π–π¡…Ωù…ïÕÃÄÙÅ5Ö—†πµÖ‡†¿∞Å¡Ω•π–π¡…Ωù…ïÕÃÄ¥Åë–ÄºÄƒ»§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°¡Ω•π–πΩ›πï»ÄÙÙÙÄâ¡±ÖÂï»à§ÅΩ›πïê¨¨Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ–ÄÙÅ¡Ω•π–πµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÅµÖ–πçΩ±Ω»πÕï–°¡Ω•π–πΩ›πï»ÄÙÙÙÄâ¡±ÖÂï»àÄ¸ÄàåÿŸâàŸÑàÄËÅ•πÕ•ëîÄ¸Äàçôôî¿‡»àÄËÄàåÂëàÕÑ‡à§Ï4(ÄÄÄÄÄÅµÖ–πΩ¡Öç•—‰ÄÙÅ¡Ω•π–πΩ›πï»ÄÙÙÙÄâ¡±ÖÂï»àÄ¸Ä¿∏‘ÄËÄ¿∏Ã»Ä¨Å¡Ω•π–π¡…Ωù…ïÕÃÄ®Ä¿∏ÃÏ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅÕ’¡¡±Â=›πïêÄÙÅΩ¿π¡Ω•π—ÃπÕΩµî†°¡–§ÄÙ¯Å¡–ππÖµîÄÙÙÙÄâYï…ÕΩ…ù’πùÕ±Öùï»àÄòòÅ¡–πΩ›πï»ÄÙÙÙÄâ¡±ÖÂï»à§Ï4(ÄÄÄÅΩ¿πÕçΩ…îÄ¨ÙÅΩ›πïêÄ®Åë–Ä®Äƒ∏ÿÄ¨Ä°Õ’¡¡±Â=›πïêÄ¸Åë–Ä®Ä¿∏‰ÄËÄ¿§Ï4(ÄÄÄÅ•òÄ°Õ’¡¡±Â=›πïêÄòòÅ—°•ÃπÕ—Ö—îπ°¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ—Ö—îπ°¿ÄÙÅ5Ö—†πµ•∏°µÖ·!¿°—°•ÃπÕ—Ö—î§∞Å—°•ÃπÕ—Ö—îπ°¿Ä¨ÅµÖ·!¿°—°•ÃπÕ—Ö—î§Ä®Ä¿∏¿ƒ»Ä®Åë–§Ï4(ÄÄÄÅÙ4(ÄÄÄÅΩ¿πïπïµÂMçΩ…îÄ¨ÙÅ5Ö—†πµÖ‡†¿∞Ä–Ä¥ÅΩ›πïê§Ä®Åë–Ä®Ä¿∏–»Ä¨Åë–Ä®Ä¿∏Ã‘Ï4(ÄÄÄÅçΩπÕ–Åëïôïπëï…Õ1ïô–ÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ’—¡ΩÕ–àÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§π±ïπù—†Ï4(ÄÄÄÅ•òÄ°ëïôïπëï…Õ1ïô–ÄÙÙÙÄ¿ÄòòÅΩ¿πÕçΩ…îÄÄƒ¿¿§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ¡Ö›π=’—¡ΩÕ—]ÖŸî°—°•Ãπ…•ŸÖ±Öç—•Ω∏†§ππÖµî§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπΩ’—¡ΩÕ—!’êÄÙÅÏ4(ÄÄÄÄÄÅÕçΩ…îËÅ5Ö—†πô±ΩΩ»°Ω¿πÕçΩ…î§∞4(ÄÄÄÄÄÅïπïµÂMçΩ…îËÅ5Ö—†πô±ΩΩ»°Ω¿πïπïµÂMçΩ…î§∞4(ÄÄÄÄÄÅ¡Ω•π—ÃËÅΩ¿π¡Ω•π—ÃπµÖ¿†°¡–§ÄÙ¯ÅÄëÌ¡–ππÖµïÙËÄëÌ¡–πΩ›πï»ÄÙÙÙÄâ¡±ÖÂï»àÄ¸Äâëï•πÃàÄËÅÄëÌ5Ö—†πô±ΩΩ»°¡–π¡…Ωù…ïÕÃÄ®Äƒ¿¿•ÙÄïÅıÄ§π©Ω•∏†àÉ
‹Äà§∞4(ÄÄÄÅÙÏ4(ÄÄÄÅ•òÄ°Ω¿πÕçΩ…îÄ¯ÙÄƒ¿¿§Å—°•Ãπô•π•Õ°=’—¡ΩÕ–°—…’î§Ï4(ÄÄÄÅï±ÕîÅ•òÄ°Ω¿πïπïµÂMçΩ…îÄ¯ÙÄƒ¿¿§Å—°•Ãπô•π•Õ°=’—¡ΩÕ–°ôÖ±Õî∞Äâï»Åïùπï»Å°Ö–ÅÈ’ï…Õ–Äƒ¿¿ÅA’π≠—îÅï……ï•ç°–∏à§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅô•π•Õ°=’—¡ΩÕ–°›Ω∏ËÅâΩΩ±ïÖ∏∞Å…ïÖÕΩ∏ÄÙÄàà§ÅÏ4(ÄÄÄÅçΩπÕ–ÅΩ¿ÄÙÅ—°•ÃπΩ’—¡ΩÕ–Ï4(ÄÄÄÅ•òÄ†ÖΩ¿§Å…ï—’…∏Ï4(ÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å¡Ω•π–ÅΩòÅΩ¿π¡Ω•π—Ã§Å—°•ÃπÕçïπîπ…ïµΩŸî°¡Ω•π–πµïÕ†§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏π¡Ÿ¡5ΩëîÄÙÙÙÄâΩ’—¡ΩÕ–à§§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏π¡Ÿ¡5ΩëîÄÑÙÙÄâΩ’—¡ΩÕ–à§Ï4(ÄÄÄÅ—°•ÃπΩ’—¡ΩÕ–ÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•ÃπΩ’—¡ΩÕ—!’êÄÙÅπ’±∞Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ°›Ω∏§ÅÏ4(ÄÄÄÄÄÅÃπΩ’—¡ΩÕ—]•πÃ¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÄÃ¿∞Å°ΩπΩ»ËÄ»»∞ÅùΩ±êËÄ»¿¿∞Å—Ω≠ïπÃËÄƒ»¿∞ÅÕïÖÕΩ∏ËÄ‘‘ÅÙ§Ï4(ÄÄÄÄÄÅÃπ›Ö…MïÖ±ÃÄ¨ÙÄƒÏ4(ÄÄÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄ‰¿Ï4(ÄÄÄÄÄÅÃπ—ï……•—Ω…‰ÄÙÅÃπôÖç—•Ω∏Ï4(ÄÄÄÄÄÅÃπ…ïù•ΩπΩπ—…Ω∞πÕ—’…µ›Öç°–ÄÙÅÃπôÖç—•Ω∏Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî†âÕ—’…µ›Öç°–à∞ÄÃ¿§Ï4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â¡Ÿ¿à∞ÄâÖπ‰à§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†ƒ–§Ï4(ÄÄÄÄÄÅ—°•ÃπùÖ•πa¿†–‘¿§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~>Å◊}ïπ¡ΩÕ—ï∏µI’Õ†Åùï›Ωππï∏ÑÅïÕ—’πúÅM—’…µ›Öç°–Åùï£Ÿ…–Åëï•πï»Å…Ö≠—•Ω∏∏Ä¨Ã¿Å]ï…—’πú∞Ä¨ƒ»¿Å5Ö…≠ï∏∞Ä¨»¿¿ÅΩ±ê∞Ä¨»»Å°…ïπµÖ…≠ï∏∞Ä¨ƒÅ-…•ïùÕÕ•ïùï∞∏à∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅùï›•ππ–Åëï∏Å◊}ïπ¡ΩÕ—ï∏µI’Õ†ÅõÒ»ÄëÌQ%=9MmÃπôÖç—•ΩπtππÖµïÙÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅÃπΩ’—¡ΩÕ—1ΩÕÕïÃ¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÄ¥ƒ»∞Å°ΩπΩ»ËÄ‘∞ÅùΩ±êËÄ¿∞Å—Ω≠ïπÃËÄ»‘∞ÅÕïÖÕΩ∏ËÄƒ¿ÅÙ§Ï4(ÄÄÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†¿∞Ä‡§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å◊}ïπ¡ΩÕ—ï∏µI’Õ†ÅŸï…±Ω…ï∏∏ÄëÌ…ïÖÕΩπÙÄ¨»‘Å5Ö…≠ï∏ÅÖ±ÃÅQ…ΩÕ–πÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âëïÖ—†à§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅÕ—Ö…—]Ö»†§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ä¸Äã¬~V+æ‚<Å%∏Åëï»Åπï’—…Ö±ï∏ÅQ•ïôïπÕ—Öë–Åù•â–ÅïÃÅ≠ï•πï∏Å-Öµ¡ò∏àÄËÄâYï…±ÖÕÕîÅÈ’ï…Õ–Åë•îÅ%πÕ—ÖπËÅõÒ»Åëï∏Åïâ•ï—Õ≠…•ïú∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†âï»Åïâ•ï—Õ≠…•ïúÅ≥ë’ô–Åâï…ï•—ÃÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ›Ö…ç—•ŸîÄÙÅ—…’îÏ4(ÄÄÄÅ—°•Ãπ›Ö…A…Ωù…ïÕÃÄÙÄ¿Ï4(ÄÄÄÅ—°•ÃπÕ•ïùïM°Ω—–ÄÙÅ—°•ÃππΩ‹Ä¨Ä‘Ï4(ÄÄÄÅ—°•Ãπâ’•±ëM•ïùïA…Ω¡Ã†§Ï4(ÄÄÄÅ—°•Ãπ—ï±ï¡Ω…—Qº°\†ÿ»§∞Å\†¥Ã‡§∞ÄâïÕ—’πúÅM—’…µ›Öç°–à§Ï4(ÄÄÄÅçΩπÕ–ÅôÖç—•Ω∏ÄÙÅ—°•Ãπ…•ŸÖ±Öç—•Ω∏†§Ï4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÄ‘ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•ÃπµÖ≠ïπïµ‰†â…•ŸÖ±îà∞Å\†‡–§Ä¨Ä°§ÄîÄÃ§Ä®Äÿ∞Å\†¥–ÿ§Ä¨Å§Ä®Ä–∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµîËÅÅYï…—ï•ë•ùï»ÅlëÌôÖç—•Ω∏ππÖµïıuÄ∞4(ÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†ÿ∞Å—°•ÃπÕ—Ö—îπ±ïŸï∞§∞4(ÄÄÄÄÄÄÄÅ°¡5’±–ËÄƒ∏ƒ‘∞4(ÄÄÄÄÄÄÄÅ›Ö»ËÅ—…’î∞Å¡Ÿ¡5ΩëîËÄâ›Ö»à∞ÅôÖç—•Ωπ9ÖµîËÅôÖç—•Ω∏ππÖµî∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÅîπ…ÖπùïêÄÙÅ§ÄîÄ»ÄÙÙÙÄ¿Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅçÖ¡—Ö•∏ÄÙÅ—°•ÃπµÖ≠ïπïµ‰†âï±•—îà∞Å\†‰–§∞Å\†¥Ã‡§∞ÅÏ4(ÄÄÄÄÄÅπÖµîËÅÅïÕ—’πùÕ°Ö’¡—µÖπ∏ÅlëÌôÖç—•Ω∏ππÖµïıuÄ∞4(ÄÄÄÄÄÅ±ïŸï∞ËÅ5Ö—†πµÖ‡†‰∞Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä¨Ä»§∞4(ÄÄÄÄÄÅ›Ö»ËÅ—…’î∞Å¡Ÿ¡5ΩëîËÄâ›Ö»à∞ÅôÖç—•Ωπ9ÖµîËÅôÖç—•Ω∏ππÖµî∞4(ÄÄÄÅÙ§Ï4(ÄÄÄÅçÖ¡—Ö•∏πÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄººÅM—’ôîÄƒÃËÅ	ï±Öùï…’πùÕùïÀë—îÄ¨ÅïÕ—’πùÕÖ’ÕâÖ‘ÅÕç°ﬂëç°ï∏Åë•îÅYï…—ï•ë•ùï»4(ÄÄÄÅçΩπÕ–Åïπù•πïÃÄÙÅ—°•ÃπÕ—Ö—îπÕ•ïùïπù•πïÃÏ4(ÄÄÄÅçΩπÕ–Åëïôïπëï…Öç—Ω»ÄÙÄ†°ïπù•πïÃπ≠Ö—Ö¡’±–Ä¸¸Ä¿§Ä¯Ä¿Ä¸Ä¿∏‹‘ÄËÄƒ§Ä®Ä†°—°•ÃπÕ—Ö—îπôΩ…—…ïÕÕ1ïŸï∞Ä¸¸Ä¿§Ä¯ÙÄ»Ä¸Ä¿∏‰ÄËÄƒ§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏π›Ö»ÄòòÅï∏ÄÑÙÙÅçÖ¡—Ö•∏§§Åîπ°¿ÄÙÅ5Ö—†π…Ω’πê°îπ°¿Ä®Åëïôïπëï…Öç—Ω»§Ï4(ÄÄÄÅ•òÄ†°ïπù•πïÃπâÖ±±•Õ—îÄ¸¸Ä¿§Ä¯Ä¿§ÅçÖ¡—Ö•∏π°¿ÄÙÅ5Ö—†π…Ω’πê°çÖ¡—Ö•∏π°¿Ä®Ä¿∏ÿ‘§Ï4(ÄÄÄÅçΩπÕ–Åïπù•πï9ÖµïÃÄÙÅl4(ÄÄÄÄÄÄ°ïπù•πïÃπ≠Ö—Ö¡’±–Ä¸¸Ä¿§Ä¯Ä¿Ä¸Äâ-Ö—Ö¡’±–àÄËÄàà∞4(ÄÄÄÄÄÄ°ïπù•πïÃπ…ÖµµâΩç¨Ä¸¸Ä¿§Ä¯Ä¿Ä¸ÄâIÖµµâΩç¨àÄËÄàà∞4(ÄÄÄÄÄÄ°ïπù•πïÃπâÖ±±•Õ—îÄ¸¸Ä¿§Ä¯Ä¿Ä¸Äâ	Ö±±•Õ—îàÄËÄàà∞4(ÄÄÄÄÄÄ°ïπù•πïÃπ¡Ö±•ÕÖëîÄ¸¸Ä¿§Ä¯Ä¿Ä¸ÄâAÖ±•ÕÖëîàÄËÄàà∞4(ÄÄÄÅtπô•±—ï»°	ΩΩ±ïÖ∏§π©Ω•∏†à∞Äà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Åïâ•ï—Õ≠…•ïúÑÅ	ïÕ•ïùîÅYï…—ï•ë•ùï»Å’πêÅ!Ö’¡—µÖπ∏∞ÅëÖπ∏Å°Ö±—îÅë•îÅïÕ—’πú∞Å’¥ÅÕ•îÅÈ‘Åï…Ωâï…∏∏ëÌïπù•πï9ÖµïÃÄ¸ÅÄÅ	ï±Öùï…’πùÕùïÀë—îÅ•¥Å•πÕÖ—ËËÄëÌïπù•πï9ÖµïÕÙπÄÄËÄàÅQ•¡¿ËÅ	ï±Öùï…’πùÕùïÀë—îÅù•â–ÅïÃÅ•¥Å…Ö≠—•ΩπÃµ5ïªÉäHÅAŸ@ÄòÅ-…•ïú∏âıÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÅïâ•ï—Õ≠…•ïúÅ’¥ÅïÕ—’πúÅM—’…µ›Öç°–ÑÄëÌQ%=9Mm—°•ÃπÕ—Ö—îπôÖç—•ΩπtππÖµïÙÅù…ï•ô–ÅÖ∏Ä°Õ•µ’±•ï…—îÅYï…—ï•ë•ùï»§ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅô•π•Õ°]Ö»†§ÅÏ4(ÄÄÄÅ—°•Ãπ›Ö…ç—•ŸîÄÙÅôÖ±ÕîÏ4(ÄÄÄÅ—°•Ãπç±ïÖ…M•ïùïA…Ω¡Ã†§Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅÃπ—ï……•—Ω…‰ÄÙÅÃπôÖç—•Ω∏Ï4(ÄÄÄÅÃπ…ïù•ΩπΩπ—…Ω∞πÕ—’…µ›Öç°–ÄÙÅÃπôÖç—•Ω∏Ï4(ÄÄÄÅÃπ›Ö…]•πÃ¨¨Ï4(ÄÄÄÅÃπÕ•ïùï]•πÃÄÙÄ°ÃπÕ•ïùï]•πÃÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÅ—°•Ãπù…Öπ—AŸ¡Iï›Ö…ëÃ°ÏÅ…Ö—•πúËÄ»ÿ∞Å°ΩπΩ»ËÄ»‡∞ÅùΩ±êËÄ»‘¿∞Å—Ω≠ïπÃËÄƒ‘¿∞ÅÕïÖÕΩ∏ËÄ‹¿ÅÙ§Ï4(ÄÄÄÅÃπ›Ö…MïÖ±ÃÄ¨ÙÄ»Ï4(ÄÄÄÅ•òÄ°Ãπ›Ö…ïç±Ö…Ö—•Ω∏¸π…ïù•Ωπ%êÄÙÙÙÄâÕ—’…µ›Öç°–à§ÅÃπ›Ö…ïç±Ö…Ö—•Ω∏ÄÙÅπ’±∞Ï4(ÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄƒ»¿Ï4(ÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî†âÕ—’…µ›Öç°–à∞ÄÃ‘§Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â¡Ÿ¿à∞ÄâÖπ‰à§Ï4(ÄÄÄÅ—°•ÃπÖëë’•±ë]Ö…MçΩ…î†ƒÿ§Ï4(ÄÄÄÅ—°•ÃπùÖ•πa¿†‘¿¿§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>ÅïÕ—’πúÅM—’…µ›Öç°–Åï…Ωâï…–ÅõÒ»ÄëÌQ%=9MmÃπôÖç—•ΩπtππÖµïÙÑÄ¨»ÿÅ]ï…—’πú∞Ä¨ƒ‘¿Å5Ö…≠ï∏∞Ä¨»‘¿ÅΩ±ê∞Ä¨»‡Å°…ïπµÖ…≠ï∏∞Ä¨»Å-…•ïùÕÕ•ïùï∞πÄ∞Äàçôôî¿‡»à§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÅïÕ—’πúÅM—’…µ›Öç°–Åùï£Ÿ…–Å©ï—È–ÄëÌQ%=9MmÃπôÖç—•ΩπtππÖµïÙÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÅÙ4(4(ÄÄººÉäRäR Å	ï›ïù’πúÄòÅ!Ö’¡–µ1ΩΩ¿ÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÅ¡…•ŸÖ—îÅµΩŸïYïç—Ω»†§ËÅQ!IπYïç—Ω»ÃÅÏ4(ÄÄÄÅ±ï–Å•‡ÄÙÄ¿Ï4(ÄÄÄÅ±ï–Å•ËÄÙÄ¿Ï4(ÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†â‹à§ÅÒÅ—°•Ãπ≠ïÂÃπ°ÖÃ†âÖ……Ω›’¿à§§Å•ËÄ¨ÙÄƒÏ4(ÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âÃà§ÅÒÅ—°•Ãπ≠ïÂÃπ°ÖÃ†âÖ……Ω›ëΩ›∏à§§Å•ËÄ¥ÙÄƒÏ4(ÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âÑà§ÅÒÅ—°•Ãπ≠ïÂÃπ°ÖÃ†âÖ……Ω›±ïô–à§§Å•‡Ä¥ÙÄƒÏ4(ÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âêà§ÅÒÅ—°•Ãπ≠ïÂÃπ°ÖÃ†âÖ……Ω›…•ù°–à§§Å•‡Ä¨ÙÄƒÏ4(ÄÄÄÅ•‡Ä¨ÙÅ—°•Ãπ©ΩÂÕ—•ç¨π‡Ï4(ÄÄÄÅ•ËÄ¨ÙÄµ—°•Ãπ©ΩÂÕ—•ç¨π‰Ï4(ÄÄÄÅçΩπÕ–Å±ï∏ÄÙÅ5Ö—†π°Â¡Ω–°•‡∞Å•Ë§Ï4(ÄÄÄÅ•òÄ°±ï∏ÄÄ¿∏¿‡§Å…ï—’…∏Åπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÅ•‡ÄºÙÅ5Ö—†πµÖ‡†ƒ∞Å±ï∏§Ï4(ÄÄÄÅ•ËÄºÙÅ5Ö—†πµÖ‡†ƒ∞Å±ï∏§Ï4(ÄÄÄÅçΩπÕ–ÅôÖçîÄÙÅ—°•ÃπôÖç•πú†§Ï4(ÄÄÄÅçΩπÕ–Å…•ù°–ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†µôÖçîπË∞Ä¿∞ÅôÖçîπ‡§Ï4(ÄÄÄÅ…ï—’…∏ÅôÖçîπµ’±—•¡±ÂMçÖ±Ö»°•Ë§πÖëê°…•ù°–πµ’±—•¡±ÂMçÖ±Ö»°•‡§§ππΩ…µÖ±•Èî†§Ï4(ÄÅÙ4(4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ»‘ÅAï…ôΩ…µÖπçîÄ°Ö’ÃÅ—ΩΩ±ÃΩ¡ï…òµ¡Ö—ç†πµ©ÃÅI’πëï∏Ä»ºÃÅ•∏Åë•îÅE’ï±±î4(ÄÄÄ®Å¡Ω…—•ï…–ÉäLÅë•îÅ	’πë±îµAÖ—ç°ïÃÅëÖõÒ»Å9%!PÅï…πï’–ÅÖπ›ïπëï∏§Ë4(ÄÄÄ®Å¯ƒ¿¿Åïç°—îÅAΩ•π—1•ù°—ÃÅ›ï…ëï∏ÅÈ‘ÅŸ•…—’ï±±ï∏ÅE’ï±±ï∏∞Åπ’»Åë•îÄƒ–Åªëç°Õ—ï∏4(ÄÄÄ®Å±ï’ç°—ï∏Åïç°–Ä°≠ΩπÕ—Öπ—îÅ1•ç°—ÖπÈÖ°∞ÄÙÅ≠ï•πîÅM°Öëï»µ9ï’≠Ωµ¡•±•ï…’πú§∏4(ÄÄÄ®ÅM—Ö—•Õç°îÅQΩ¿µ1ïŸï∞µ=â©ï≠—îÅ©ïπÕï•—ÃÅëï»ÅM•ç°—›ï•—îÅ›ï…ëï∏ÅÖ’Õùïâ±ïπëï–∞4(ÄÄÄ®ÅMç°Ö——ï∏Åπ’»Å©ïëï∏Ä»ªäL–∏Å…ÖµîÅπï‘Åùï…ïπëï…–∞Å-±ï•π—ï•±îÅ›ï…ôï∏Å≠ï•πî∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅ¡ï…ôΩ±±ïç—1•ù°—Ã†§ÅÏ4(ÄÄÄÅçΩπÕ–ÅôΩ’πêËÅQ!IπAΩ•π—1•ù°—mtÄÙÅmtÏ4(ÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ•òÄ°ºÅ•πÕ—ÖπçïΩòÅQ!IπAΩ•π—1•ù°–ÄòòÄÖºπ’Õï…Ö—Ñπ¡ï…ôAΩΩ∞§ÅôΩ’πêπ¡’Õ†°º§Ï4(ÄÄÄÅÙ§Ï4(ÄÄÄÅçΩπÕ–Å—µ¿ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅºÅΩòÅôΩ’πê§ÅÏ4(ÄÄÄÄÄÅºπùï—]Ω…±ëAΩÕ•—•Ω∏°—µ¿§Ï4(ÄÄÄÄÄÅçΩπÕ–Åï‡ÄÙÅ—°•Ãπ±•ù°—M…åπô•πê†°Õ…å§ÄÙ¯4(ÄÄÄÄÄÄÄÅ5Ö—†πÖâÃ°Õ…åπ‡Ä¥Å—µ¿π‡§ÄÄ¿∏ÿÄòòÅ5Ö—†πÖâÃ°Õ…åπ‰Ä¥Å—µ¿π‰§ÄÄ¿∏ÿÄòò4(ÄÄÄÄÄÄÄÅ5Ö—†πÖâÃ°Õ…åπËÄ¥Å—µ¿πË§ÄÄ¿∏ÿÄòòÅÕ…åπçΩ±Ω»ÄÙÙÙÅºπçΩ±Ω»πùï—!ï‡†§§Ï4(ÄÄÄÄÄÅ•òÄ°ï‡§ÅÏ4(ÄÄÄÄÄÄÄÅï‡π±•ù°–ÄÙÅºÏ4(ÄÄÄÄÄÄÄÅï‡π—Ω…ç†ÄÙÅ—°•Ãπ—Ω…ç°1•ù°—Ãπ•πç±’ëïÃ°º§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ±•ù°—M…åπ¡’Õ†°Ï4(ÄÄÄÄÄÄÄÄÄÅ‡ËÅ—µ¿π‡∞Å‰ËÅ—µ¿π‰∞ÅËËÅ—µ¿πË∞ÅçΩ±Ω»ËÅºπçΩ±Ω»πùï—!ï‡†§∞4(ÄÄÄÄÄÄÄÄÄÅë•Õ—ÖπçîËÅºπë•Õ—ÖπçîÅÒÄ»¿∞ÅëïçÖ‰ËÅºπëïçÖ‰∞Å±•ù°–ËÅº∞4(ÄÄÄÄÄÄÄÄÄÅ—Ω…ç†ËÅ—°•Ãπ—Ω…ç°1•ù°—Ãπ•πç±’ëïÃ°º§∞4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅºπ¡Ö…ïπ–¸π…ïµΩŸî°º§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ»‰ÉäLÅM—Ö—•Õç°ïÃÅ	Ö—ç°•πúÄ°…Ö‹µÖ±∞µ…ç°•—ï≠—’»§∏4(ÄÄÄ®Å1Ωúµ	ïô’πêÅIQ`ÄÃ¿ÿ¿ËÄ‘∏¿¿√äLƒ¿∏‘¿¿Å…Ö‹ÅÖ±±Ã∞Äƒ∞◊äL»∞ÃÅ5•º∏4(ÄÄÄ®Å…ï•ïç≠î∞Å…ïπëï…5ÃÄ–◊äL‘‘Åâï§Å’¡ëÖ—ï5ÃÅ¯Ã∏Å•îÅ]ï±–ÅâïÕ—ÖπêÅÖ’Ã4(ÄÄÄ®Å¯»–∏¿¿¿Å•πÈï±Ωâ©ï≠—ï∏Ä°!Ö’ÃÄÙÅë’—ÈïπëîÅ5ïÕ°ïÃ§∏Å)ï—È–Å›ï…ëï∏4(ÄÄÄ®ÅÕ—Ö—•Õç°î∞ÅΩ¡Ö≠îÅ5ïÕ°ïÃÅ©îÄ‘‘µ¥µ°’π¨Ä¨Å5Ö—ï…•Ö∞Ä¨ÅMç°Ö——ï∏µ±ÖùÃ4(ÄÄÄ®ÅÈ‘Å%9HÅïΩµï—…•îÅùïµï…ùïêÄ°]ï±–µQ…ÖπÕôΩ…¥Åï•πùïâÖç≠ï∏∞ÅUXº4(ÄÄÄ®Å9Ω…µÖ±ï∏ΩYï…—ï·ôÖ…âï∏Åï…°Ö±—ï∏§∏ÅÂπÖµ•Õç°ïÃÅâ±ï•â–Åï•πÈï±∏Ë4(ÄÄÄ®ÅM¡•ï±ï»Ω9AÃΩïùπï»Ω]•±ë—•ï…îΩMÖµµï±≠πΩ—ï∏Ä°ôÖ±±ïπëîÅë’µî§∞4(ÄÄÄ®ÅMç°•ôôîΩ[Ÿùï∞Ω	ïù±ï•—ï»ΩIï•——•ï»∞ÅÖπ•µ•ï…—îÅ=â©ï≠—î∞Åâï—…ï—âÖ…î4(ÄÄÄ®Åëç°ï»Ä°›ï…ëï∏Å•ππï∏ÅÖ’Õùïâ±ïπëï–§∞ÅQ…’°ïπëïç≠ï∞∞Å!Ö’ÃµSÒ»ºµ%ππï∏¥4(ÄÄÄ®Å…Ö’¥∞Å•±ëï∏µï≠º∞Å	ï±Öùï…’πú∞Åï≥ëπëîΩ]ÖÕÕï»Ω!•µµï∞Ω]Ω±≠ï∏∞4(ÄÄÄ®Å—…ÖπÕ¡Ö…ïπ—îΩM°Öëï»µ5Ö—ï…•Ö±•ï∏∞ÅM¡…•—ïÃΩ9Öµï¡±Ö—ïÃ∞Å%πÕ—ÖπÈï∏∏4(ÄÄÄ®Å-Ω±±•Õ•Ω∏Å•Õ–ÅÕï¡Ö…Ö—îÅÖ—ïπ°Ö±—’πúÅ’πêÅâ±ï•â–Å’πŸïÀëπëï…–∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅµï…ùïM—Ö—•ç5ïÕ°ïÃ†§ÅÏ4(ÄÄÄÅ—°•ÃπÕçïπîπ’¡ëÖ—ï5Ö—…•·]Ω…±ê°—…’î§Ï4(ÄÄÄÅçΩπÕ–Åï·ç±’ëïIΩΩ—ÃÄÙÅπï‹ÅMï–ÒQ!Iπ=â©ïç–Õ¯†§Ï4(ÄÄÄÅçΩπÕ–ÅÖëëIΩΩ–ÄÙÄ°ºËÅQ!Iπ=â©ïç–ÕÅÅπ’±∞ÅÅ’πëïô•πïê§ÄÙ¯ÅÏÅ•òÄ°º§Åï·ç±’ëïIΩΩ—ÃπÖëê°º§ÏÅÙÏ4(ÄÄÄÅÖëëIΩΩ–°—°•Ãπ¡±ÖÂï»§ÏÅÖëëIΩΩ–°—°•ÃπÕ’∏§ÏÅÖëëIΩΩ–°—°•Ãπ°ïµ§§ÏÅÖëëIΩΩ–°—°•ÃπÕ≠ÂΩµî§Ï4(ÄÄÄÅÖëëIΩΩ–°—°•ÃπÕ—Ö…Ã§ÏÅÖëëIΩΩ–°—°•Ãπ›Ö—ï»§ÏÅÖëëIΩΩ–°—°•Ãπ±Ö≠î§ÏÅÖëëIΩΩ–°—°•Ãπ—ï……Ö•π5ïÕ†§Ï4(ÄÄÄÅÖëëIΩΩ–°—°•Ãπë•Õ—Öπ—AïÖ≠Ã§ÏÄººÅM—’ôîÄ‘ÿËÅ!Ω…•ÈΩπ–µI•πú∞Åπ•îÅµï…ùï∏Ωç’±±ï∏Ωï•πô…•ï…ï∏4(ÄÄÄÅÖëëIΩΩ–°—°•Ãπï·—…ÖYïú§ÏÅÖëëIΩΩ–°—°•Ãπ±ÖπëÕçÖ¡ïï—Ö•∞§ÏÅÖëëIΩΩ–°—°•Ãπ±•ù°—M°Öô—Ã§ÏÅÖëëIΩΩ–°—°•Ãπ±ïÖôÖ±∞§ÏÅÖëëIΩΩ–°—°•Ãπ¡Ω±±ï∏§Ï4(ÄÄÄÅÖëëIΩΩ–°—°•Ãπ…Ö•∏§ÏÅÖëëIΩΩ–°—°•ÃπµΩ’π—…Ω’¿§ÏÅÖëëIΩΩ–°—°•ÃπçΩµ¡Öπ•Ωπ…Ω’¿§Ï4(ÄÄÄÅÖëëIΩΩ–°—°•Ãπ°Ω’ÕïΩΩ»§ÏÅÖëëIΩΩ–°—°•Ãπ°Ω’Õï%π—ï…•Ω»§ÏÅÖëëIΩΩ–°—°•Ãπù’•±ë!Ö±±ÂπÖµ•å§Ï4(ÄÄÄÅÖëëIΩΩ–°—°•ÃπÕ•ïùï…Ω’¿§ÏÅÖëëIΩΩ–°—°•ÃπâΩââï»§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•Ãπç±Ω’ëÃ§ÅÖëëIΩΩ–°å§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÑÅΩòÅ—°•ÃπÖπ•µÖ—ïê§ÅÖëëIΩΩ–°Ñ§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å±•Õ–ÅΩòÅm—°•Ãππ¡çÃ∞Å—°•Ãπïπïµ•ïÃ∞Å—°•Ãπ›•±ë±•ôî∞Å—°•ÃππΩëïÕt§4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ±•Õ–§ÅÖëëIΩΩ–°îπù…Ω’¿§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ†ÅΩòÅ—°•ÃπÕ°•¡Ã§ÅÖëëIΩΩ–°Õ†πù…Ω’¿§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅàÅΩòÅ—°•Ãπâ•…ëÃ§ÅÖëëIΩΩ–°àπù…Ω’¿§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅòÅΩòÅ—°•Ãπô•Õ°Mç°ΩΩ±Ã§ÅÖëëIΩΩ–°òπù…Ω’¿§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å†ÅΩòÅ—°•Ãπïπ—ï…Öâ±ï!Ω’ÕïÃ§ÅÖëëIΩΩ–°†π…ΩΩò§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å±•êÅΩòÅ—°•Ãπç°ïÕ—1•ëÃπŸÖ±’ïÃ†§§ÅÖëëIΩΩ–°±•ê§Ï4(ÄÄÄÅçΩπÕ–Å•Õ·ç±’ëïêÄÙÄ°ºËÅQ!Iπ=â©ïç–Õ§ËÅâΩΩ±ïÖ∏ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ±ï–Åç’»ËÅQ!Iπ=â©ïç–ÕÅÅπ’±∞ÄÙÅºÏ4(ÄÄÄÄÄÅ›°•±îÄ°ç’»§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°ï·ç±’ëïIΩΩ—Ãπ°ÖÃ°ç’»§§Å…ï—’…∏Å—…’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅïºÄÙÅç’»π’Õï…Ö—Ñπïë•—Ω…=â©ïç–ÅÖÃÅë•—Ω…=â©ïç–ÅÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅ•òÄ°ïºÄòòÄÖïºπçΩπŸï…—•â±î§Å…ï—’…∏Å—…’îÏÄººÅM—’ôîÄÃ–ËÅçΩπŸï…—•â±îÅ›•…êÅùïâÖ—ç°–Ä¨Å•¥Åë•—Ω»ÉÒâï…õÒ°…–4(ÄÄÄÄÄÄÄÅç’»ÄÙÅç’»π¡Ö…ïπ–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ…ï—’…∏ÅôÖ±ÕîÏ4(ÄÄÄÅÙÏ4(ÄÄÄÄººÅM—’ôîÄÃ–ËÅ±±ïÃÉqâ…•ùî∞Å›ÖÃÅù…ï•ôâÖ»Å•Õ–∞ÅÖ’—ΩµÖ—•Õç†ÅÖ±Ã4(ÄÄÄÄººÅçΩπŸï…—•â±îÅë•—Ω»µ=â©ï≠–Å…ïù•Õ—…•ï…ï∏Ä°ï•πÈï±πîÅëÕÕï»∞Åiï±—î∞4(ÄÄÄÄººÅOë’±ï∏∞ÅM—ïùîÉäò§∏ÅïâÖ—ç°–Å›•…êÅ—…Ω—Èëï¥ÉäLÅAï…òÅ’πŸïÀëπëï…–∏4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÖπ•µÖ—ïëMï–ÄÙÅπï‹ÅMï–ÒQ!Iπ=â©ïç–Õ¯°—°•ÃπÖπ•µÖ—ïê§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ’—Ω	Ω‡ÄÙÅπï‹ÅQ!Iπ	Ω‡Ã†§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ’—ΩM•ÈîÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ’—Ωïπ—ï»ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÄÄÅ±ï–ÅÖ’—ΩΩ’π–ÄÙÄ¿Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å…ΩΩ–ÅΩòÅl∏∏π—°•ÃπÕçïπîπç°•±ë…ïπt§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°…ΩΩ–Å•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ†Ö…ΩΩ–πŸ•Õ•â±îÅÒÅ•Õ·ç±’ëïê°…ΩΩ–§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°5Ö—†πÖâÃ°…ΩΩ–π¡ΩÕ•—•Ω∏π‡§Ä¯Å%9MQ9}`§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ±ï–ÅÕ≠•¿ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÅ…ΩΩ–π—…ÖŸï…Õî†°å§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°Õ≠•¿§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°åπ’Õï…Ö—Ñπïë•—Ω…=â©ïç–ÅÒÅåÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†§ÅÕ≠•¿ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ°Öπ•µÖ—ïëMï–π°ÖÃ°å§ÅÒÅåππÖµîÄÙÙÙÄâ¡Ω…—Ö∞àÅÒÅåππÖµîÄÙÙÙÄâ›°ïï∞àÅÒÅåππÖµîÄÙÙÙÄâ±•ù°—°Ω’Õîà§ÅÕ≠•¿ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°Õ≠•¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅÖ’—Ω	Ω‡πÕï—…Ωµ=â©ïç–°…ΩΩ–§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°Ö’—Ω	Ω‡π•Õµ¡—‰†§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅÖ’—Ω	Ω‡πùï—M•Èî°Ö’—ΩM•Èî§Ï4(ÄÄÄÄÄÄÄÅÖ’—Ω	Ω‡πùï—ïπ—ï»°Ö’—Ωïπ—ï»§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµÖ·•¥ÄÙÅ5Ö—†πµÖ‡°Ö’—ΩM•Èîπ‡∞ÅÖ’—ΩM•ÈîπË§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°µÖ·•¥ÄÄ¿∏»‘ÅÒÅµÖ·•¥Ä¯Ä‰¿ÅÒÅÖ’—ΩM•Èîπ‰Ä¯Äÿ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°Ö’—Ωïπ—ï»π‡Ä¯Äƒ‹‘¿ÅÒÅÖ’—Ωïπ—ï»π‡ÄÄ¥‹‘¿ÅÒÅÖ’—Ωïπ—ï»πËÄ¯Ä‹‘¿ÅÒÅÖ’—Ωïπ—ï»πËÄÄ¥ƒ–‘¿§ÅçΩπ—•π’îÏÄººÅM—’ôîÄ‘‘ËÅπï’îÅ3ëπëï»∞Å%πÕ—ÖπÈï∏Å…Ö’Ã4(ÄÄÄÄÄÄÄÅ±ï–Å—Ö…ùï–ËÅQ!Iπ=â©ïç–ÕÄÙÅ…ΩΩ–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°5Ö—†πÖâÃ°…ΩΩ–π¡ΩÕ•—•Ω∏π‡§ÄÄ¿∏¿ƒÄòòÅ5Ö—†πÖâÃ°…ΩΩ–π¡ΩÕ•—•Ω∏πË§ÄÄ¿∏¿ƒÄòò4(ÄÄÄÄÄÄÄÄÄÄÄÄ°5Ö—†πÖâÃ°Ö’—Ωïπ—ï»π‡§Ä¯ÄƒÅÒÅ5Ö—†πÖâÃ°Ö’—Ωïπ—ï»πË§Ä¯Äƒ§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å›…Ö¡¡ï»ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÄÄÄÄÄÄÅ›…Ö¡¡ï»π¡ΩÕ•—•Ω∏πÕï–°Ö’—Ωïπ—ï»π‡∞Ä¿∞ÅÖ’—Ωïπ—ï»πË§Ï4(ÄÄÄÄÄÄÄÄÄÅ›…Ö¡¡ï»π’Õï…Ö—ÑππΩ]Ω…±ëMçÖ±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°›…Ö¡¡ï»§Ï4(ÄÄÄÄÄÄÄÄÄÅ›…Ö¡¡ï»πÖëê°…ΩΩ–§Ï4(ÄÄÄÄÄÄÄÄÄÅ…ΩΩ–π¡ΩÕ•—•Ω∏πÕï–†µÖ’—Ωïπ—ï»π‡∞Å…ΩΩ–π¡ΩÕ•—•Ω∏π‰∞ÄµÖ’—Ωïπ—ï»πË§Ï4(ÄÄÄÄÄÄÄÄÄÅ—Ö…ùï–ÄÙÅ›…Ö¡¡ï»Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅ…ΩΩ–ππÖµîÄòòÅ…ΩΩ–ππÖµîπ±ïπù—†Ä¯Ä»ÄòòÄÖ…ΩΩ–ππÖµîπÕ—Ö…—Õ]•—††âÕ—’ôîà§4(ÄÄÄÄÄÄÄÄÄÄ¸Å…ΩΩ–ππÖµîÄËÄâï≠ºµ=â©ï≠–àÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ…ïù•Õ—ï…ë•—Öâ±î°—Ö…ùï–∞Äâëï≠ºà∞Å±Öâï∞∞ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπŸï…—•â±îËÅ—…’î∞4(ÄÄÄÄÄÄÄÄÄÅ¡•ç≠HËÅ5Ö—†πµÖ‡†¿∏‡∞Å5Ö—†πµ•∏†Ã¿∞ÅµÖ·•¥ÄºÄ»§§∞4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅÖ’—ΩΩ’π–¨¨Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅëïâ’ù1Ωú†â%Q=Hà∞ÅÅ’—ºµ…ïù•Õ—…•ï…—îÅï≠ºµ=â©ï≠—îËÄëÌÖ’—ΩΩ’π—ıÄ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—Â¡îÅ	’ç≠ï–ÄÙÅÏÅµÖ–ËÅQ!Iπ5Ö—ï…•Ö∞ÏÅçÖÕ–ËÅâΩΩ±ïÖ∏ÏÅ…ïçï•ŸîËÅâΩΩ±ïÖ∏ÏÅΩ…ëï»ËÅπ’µâï»ÏÅµïÕ°ïÃËÅQ!Iπ5ïÕ°mtÏÅ¡±Ö•∏¸ËÅâΩΩ±ïÖ∏ÅÙÏ4(ÄÄÄÅçΩπÕ–Åâ’ç≠ï—ÃÄÙÅπï‹Å5Ö¿ÒÕ—…•πú∞Å	’ç≠ï–¯†§Ï4(ÄÄÄÅçΩπÕ–Å10ÄÙÄƒÿ¿ÏÄººÅÿ‘∏Ã∏»Å	’ç≠ï–µ-Ω±±Ö¡ÃÅï…±Ö’â–Å≠±ï•πï…îÅiï±±ï∏Ä°…ï•ïç≠îΩMç°Ö——ï∏Å…’π—ï»§ÄººÅÿ‘∏Ã∏ƒËÅù…ΩïÕÕï…îÅ5ï…ùîµiï±±ï∏ÄÙÅë…ÖÕ—•Õç†Å›ïπ•ùï»Å…Ö‹ÅÖ±±ÃÄ°ATµπù¡ÖÕÃ∞Å1ΩúÅ…ïπëï…5ÃÅ’πÖâ°Öïπù•úÅŸΩ∏ÅA•·ï±IÖ—•º§4(ÄÄÄÅçΩπÕ–Åçïπ—ï»ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ñ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ5ïÕ†§ÅÒÅºÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†§Å…ï—’…∏Ï4(ÄÄÄÄÄÅ•òÄ†ÖºπŸ•Õ•â±îÅÒÅ•Õ·ç±’ëïê°º§§Å…ï—’…∏Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ–ÄÙÅºπµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÅ•òÄ°……Ö‰π•Õ……Ö‰°ºπµÖ—ï…•Ö∞§ÅÒÄÖµÖ–§Å…ï—’…∏Ï4(ÄÄÄÄÄÄººÅÿ‘∏»∏»Ä°M—Öë–µAL§ËÅQ…ÖπÕ¡Ö…ïπ—îÅM—ÖπëÖ…êµ5Ö—ï…•Ö±•ï∏ÅΩ°πîÅ5Ö¡Ã4(ÄÄÄÄÄÄººÄ°ïπÕ—ï»Ω±ÖÃ§Å›ï…ëï∏Å©ï—È–Åµ•—ùïµï…ùïêÉäLÅŸΩ…°ï»Åâ±•ïàÅ©ïëïÃ4(ÄÄÄÄÄÄººÅïπÕ—ï»Åï•∏Åï•ùïπï»Å…Ö‹ÅÖ±∞∏ÅM•ùπÖ—’»Å’π—ï∏Å—…ïππ–ÅπÖç†4(ÄÄÄÄÄÄººÅ—…ÖπÕ¡Ö…ïπ–ΩΩ¡Öç•—‰Ωëï¡—°]…•—î∞Å…ïπëï…=…ëï»Åâ±ï•â–Å	’ç≠ï–µ-ï‰∏4(ÄÄÄÄÄÅ•òÄ°µÖ–π—…ÖπÕ¡Ö…ïπ–ÄòòÄÑ°µÖ–ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§π•Õ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§Å…ï—’…∏Ï4(ÄÄÄÄÄÅ•òÄ†°µÖ–ÅÖÃÅQ!IπM°Öëï…5Ö—ï…•Ö∞§π•ÕM°Öëï…5Ö—ï…•Ö∞§Å…ï—’…∏Ï4(ÄÄÄÄÄÅ•òÄ°µÖ–π’Õï…Ö—ÑπÖ’…Ö±•Õ9Ω5ï…ùî§Å…ï—’…∏ÏÄººÅM—’ôîÄÃ‡ËÅQï……Ö•∏Åπ•îÅµï…ùï∏Ä°ÖM°Ω…îΩÖ…Ω’πêµ——…•â’—î§4(ÄÄÄÄÄÅçΩπÕ–ÅùïºÄÙÅºπùïΩµï—…‰ÅÖÃÅQ!Iπ	’ôôï…ïΩµï—…‰Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅùïºπÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÅÅ’πëïô•πïêÏ4(ÄÄÄÄÄÅ•òÄ†Ö¡ΩÃÅÒÅ¡ΩÃπçΩ’π–Ä¯ÄÃ¿¿¿¿§Å…ï—’…∏Ï4(ÄÄÄÄÄÅ•òÄ°ùïºπµΩ…¡°——…•â’—ïÃÄòòÅ=â©ïç–π≠ïÂÃ°ùïºπµΩ…¡°——…•â’—ïÃ§π±ïπù—†§Å…ï—’…∏Ï4(ÄÄÄÄÄÅºπùï—]Ω…±ëAΩÕ•—•Ω∏°çïπ—ï»§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄÃ‡ËÅ%ëïπ—•Õç°îÅ¡±Ö•∏Å5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞Ä°µÖ–†§µAÖ±ï——îË4(ÄÄÄÄÄÄººÅ≠ï•πîÅ5Ö¡Ã∞Å≠ï•∏Åµ•ÕÕ•Ÿî§Å¡ï»ÅM•ùπÖ—’»Å•∏Åï•πï∏Å	’ç≠ï–Å—ï•±ï∏4(ÄÄÄÄÄÄººÅÕ—Ö—–Å©îÅ%πÕ—ÖπËÄ°’’•ê§ÉäLÅ›ïπ•ùï»Å°’π¨µ5ïÕ°ïÃΩ…Ö‹ÅÖ±±ÃÅ’πê4(ÄÄÄÄÄÄººÅ›ïπ•ùï»Å5Ö—ï…•Ö∞µ]ïç°Õï∞∏Å	ï›’ÕÕ–Å9%!PÅù±ΩâÖ∞Å•∏ÅµÖ–†§ÅçÖç°ï∏Ë4(ÄÄÄÄÄÄººÅïùπï»µ±ÖÕ†Åµ’—•ï…–Åïµ•ÕÕ•ŸîÅÖ¥Å5Ö—ï…•Ö∞∞ÅëÖÃÅﬂÒ…ëîÅÕΩπÕ–ÅÖ’ò4(ÄÄÄÄÄÄººÅÖ±±îÅ±ï•ç°ôÖ…â•ùï∏Åë’…ç°Õç°±Öùï∏∏Å!•ï»ÅÕ•πêÅë•îÅ=…•ù•πÖ±î4(ÄÄÄÄÄÄººÅÕ—Ö—•Õç†Å’πêÅ›ï…ëï∏Åïπ—ôï…π–∞Åëï»Å°’π¨Åπ’—È–ÅëÖÃÅï…Õ—î4(ÄÄÄÄÄÄººÅ5Ö—ï…•Ö∞ÅëïÃÅ	’ç≠ï—ÃÏÅÖ±±îÅŸ•Õ’ï±±ï∏ÅA…Ω¡ÃÅÕ—ï°ï∏Å•∏Åëï»4(ÄÄÄÄÄÄººÅM•ùπÖ—’»∏Å5Ö—ï…•Ö±•ï∏Åµ•–Å5Ö¡ÃΩµ•ÕÕ•ŸîÄ°AÖ±ï——î∞Å1ÖŸÑ∞Å1Öµ¡î§4(ÄÄÄÄÄÄººÅâ±ï•âï∏Å’’•êµ	’ç≠ï—ÃÅ›•îÅâ•Õ°ï»∏4(ÄÄÄÄÄÅçΩπÕ–ÅÕ—êÄÙÅµÖ–ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÄººÅÿ‘∏»∏»ËÅµ•ÕÕ•ŸîÅ•Õ–ÅQï•∞Åëï»ÅM•ùπÖ—’»ÅÕ—Ö—–Å’ÕÕç°±’ÕÃÉäL4(ÄÄÄÄÄÄººÅ1Öµ¡ï∏¥ΩïπÕ—ï»µ5Ö—ï…•Ö±•ï∏Ä°©îÅ!Ö’ÃÅπï‘Åï…Èï’ù–∞Åù±ï•ç°î4(ÄÄÄÄÄÄººÅ]ï…—î§Å—ï•±ï∏ÅÕ•ç†Å©ï—È–Åï•πï∏Å	’ç≠ï–ÅÕ—Ö—–Å’’•êµ•πÈï±çÖ±±Ã∏4(ÄÄÄÄÄÅçΩπÕ–Å¡±Ö•∏ÄÙÄÑÖÕ—êπ•Õ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞ÄòòÄÑ°Õ—êÅÖÃÅQ!Iπ5ïÕ°A°ÂÕ•çÖ±5Ö—ï…•Ö∞§π•Õ5ïÕ°A°ÂÕ•çÖ±5Ö—ï…•Ö∞ÄòòÄÖÕ—êπµÖ¿ÄòòÄÖÕ—êππΩ…µÖ±5Ö¿4(ÄÄÄÄÄÄÄÄòòÄÖÕ—êπ…Ω’ù°πïÕÕ5Ö¿ÄòòÄÖÕ—êπµï—Ö±πïÕÕ5Ö¿ÄòòÄÖÕ—êπïµ•ÕÕ•Ÿï5Ö¿4(ÄÄÄÄÄÄÄÄòòÄÖÕ—êπÖΩ5Ö¿ÄòòÄÖÕ—êπÖ±¡°Ö5Ö¿ÄòòÄÖÕ—êπâ’µ¡5Ö¿ÄòòÄÖÕ—êπ±•ù°—5Ö¿4(ÄÄÄÄÄÄÄÄòòÄÖÕ—êπïπŸ5Ö¿ÄòòÄÖÕ—êπë•Õ¡±Öçïµïπ—5Ö¿Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ—-ï‰ÄÙÅ¡±Ö•∏4(ÄÄÄÄÄÄÄÄ¸ÅÅÕ—ëÒŸçëÌÕ—êπ…Ω’ù°πïÕÕıëÌÕ—êπµï—Ö±πïÕÕıëÌÕ—êπïµ•ÕÕ•Ÿîπùï—!ï‡†•ıëÌÕ—êπïµ•ÕÕ•Ÿï%π—ïπÕ•—ÂıëÌÕ—êπ—…ÖπÕ¡Ö…ïπ–Ä¸ÄƒÄËÄ¡ıëÌÕ—êπΩ¡Öç•—ÂıëÌÕ—êπŸï…—ï·Ω±Ω…ÃÄ¸ÄƒÄËÄ¡ıëÌÕ—êπô±Ö—M°Öë•πúÄ¸ÄƒÄËÄ¡ıëÌÕ—êπÕ•ëïıëÌÕ—êπïπŸ5Ö¡%π—ïπÕ•—ÂıëÌÕ—êπÖ±¡°ÖQïÕ—ıëÌÕ—êπëï¡—°]…•—îÄ¸ÄƒÄËÄ¡ıëÌÕ—êπëï¡—°QïÕ–Ä¸ÄƒÄËÄ¡ıëÌÕ—êπçΩ±Ω…]…•—îÄ¸ÄƒÄËÄ¡ıëÌÕ—êπ—Ωπï5Ö¡¡ïêÄ¸ÄƒÄËÄ¡ıëÌÕ—êπ›•…ïô…ÖµîÄ¸ÄƒÄËÄ¡ıëÌÕ—êπôΩúÄ¸ÄƒÄËÄ¡ıëÌÕ—êπâ±ïπë•πùıëÌÕ—êπ¡Ω±ÂùΩπ=ôôÕï–Ä¸ÅÄëÌÕ—êπ¡Ω±ÂùΩπ=ôôÕï—Öç—Ω…ÙºëÌÕ—êπ¡Ω±ÂùΩπ=ôôÕï—Uπ•—ÕıÄÄËÄ¡ıëÌÕ—êπÕ°ÖëΩ›M•ëîÄ¸¸ÄàâıëÌÕ—êπë•—°ï…•πúÄ¸ÄƒÄËÄ¡ıÄ4(ÄÄÄÄÄÄÄÄËÅµÖ–π’’•êÏ4(ÄÄÄÄÄÅçΩπÕ–Å≠ï‰ÄÙÅÄëÌ5Ö—†πô±ΩΩ»°çïπ—ï»π‡ÄºÅ10•Ù∞ëÌ5Ö—†πô±ΩΩ»°çïπ—ï»πËÄºÅ10•ıëÌµÖ—-ïÂıëÌºπçÖÕ—M°ÖëΩ‹Ä¸ÄƒÄËÄ¡ÙëÌºπ…ïçï•ŸïM°ÖëΩ‹Ä¸ÄƒÄËÄ¡ıëÌºπ…ïπëï…=…ëï…ıÄÏ4(ÄÄÄÄÄÅ±ï–ÅàÄÙÅâ’ç≠ï—Ãπùï–°≠ï‰§Ï4(ÄÄÄÄÄÅ•òÄ†Öà§ÅÏ4(ÄÄÄÄÄÄÄÅ±ï–Åâ’ç≠ï—5Ö–ÄÙÅµÖ–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°¡±Ö•∏§ÅÏÅçΩπÕ–ÅåÄÙÄ°µÖ–ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§πç±Ωπî†§ÏÅåπçΩ±Ω»πÕï–†¡·ôôôôôò§ÏÅåπŸï…—ï·Ω±Ω…ÃÄÙÅ—…’îÏÅâ’ç≠ï—5Ö–ÄÙÅåÏÅÙ4(ÄÄÄÄÄÄÄÅàÄÙÅÏÅµÖ–ËÅâ’ç≠ï—5Ö–∞ÅçÖÕ–ËÅºπçÖÕ—M°ÖëΩ‹∞Å…ïçï•ŸîËÅºπ…ïçï•ŸïM°ÖëΩ‹∞ÅΩ…ëï»ËÅºπ…ïπëï…=…ëï»∞ÅµïÕ°ïÃËÅmt∞Å¡±Ö•∏ÅÙÏ4(ÄÄÄÄÄÄÄÅâ’ç≠ï—ÃπÕï–°≠ï‰∞Åà§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅàÑπµïÕ°ïÃπ¡’Õ†°º§Ï4(ÄÄÄÅÙ§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅàÅΩòÅâ’ç≠ï—ÃπŸÖ±’ïÃ†§§ÅÏ4(ÄÄÄÄÄÅ•òÄ°àπµïÕ°ïÃπ±ïπù—†ÄÄ»§ÅçΩπ—•π’îÏÄººÅÿ‘∏»∏»ËÅÖ’ç†Ä…ï»ºÕï»µ	’ç≠ï—ÃÅµï…ùï∏Ä°M—Öë–ËÅŸ•ï±îÅ≠±ï•πîÅ5Ö—ï…•Ö∞µ…’¡¡ï∏Åâ±•ïâï∏Å•πÈï±çÖ±±Ã§4(ÄÄÄÄÄÅçΩπÕ–Å¡Ö…—ÃËÅQ!Iπ	’ôôï…ïΩµï—…ÂmtÄÙÅmtÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕΩ’…çïÃËÅÏÅµïÕ†ËÅQ!Iπ5ïÕ†ÏÅ¡Ö…ïπ–ËÅQ!Iπ=â©ïç–ÕÅÅπ’±∞ÏÅïºËÅë•—Ω…=â©ïç–ÅÅπ’±∞ÏÅÕ—Ö…–ËÅπ’µâï»ÏÅçΩ’π–ËÅπ’µâï»ÅımtÄÙÅmtÏ4(ÄÄÄÄÄÅ±ï–ÅŸï…—’…ÕΩ»ÄÙÄ¿Ï4(ÄÄÄÄÄÅ±ï–Å—…•ÃÄÙÄ¿Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅàπµïÕ°ïÃ§ÅÏ4(ÄÄÄÄÄÄÄÅ±ï–ÅúÄÙÄ°¥πùïΩµï—…‰ÅÖÃÅQ!Iπ	’ôôï…ïΩµï—…‰§πç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°úπ•πëï‡§ÅúÄÙÅúπ—Ω9Ωπ%πëï·ïê†§Ï4(ÄÄÄÄÄÄÄÄººÅ——…•â’—îÅπΩ…µÖ±•Õ•ï…ï∏ËÅ¡ΩÕ•—•Ω∏ΩπΩ…µÖ∞Ω’ÿΩçΩ±Ω»Å•µµï»ÅëÑ∞4(ÄÄÄÄÄÄÄÄººÅÕΩπÕ–ÅŸï…›ï•ùï…–Åµï…ùïïΩµï—…•ïÃÄ°’π—ï…Õç°•ïë±•ç°îÅMï—Ã§∏4(ÄÄÄÄÄÄÄÅçΩπÕ–Å∏ÄÙÄ°úπÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—î§πçΩ’π–Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖúπÖ——…•â’—ïÃππΩ…µÖ∞§ÅúπçΩµ¡’—ïYï…—ï·9Ω…µÖ±Ã†§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖúπÖ——…•â’—ïÃπ’ÿ§ÅúπÕï———…•â’—î†â’ÿà∞Åπï‹ÅQ!Iπ	’ôôï…——…•â’—î°πï‹Å±ΩÖ–Ã………Ö‰°∏Ä®Ä»§∞Ä»§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖúπÖ——…•â’—ïÃπçΩ±Ω»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩ∞ÄÙÅπï‹Å±ΩÖ–Ã………Ö‰°∏Ä®ÄÃ§πô•±∞†ƒ§Ï4(ÄÄÄÄÄÄÄÄÄÅúπÕï———…•â’—î†âçΩ±Ω»à∞Åπï‹ÅQ!Iπ	’ôôï…——…•â’—î°çΩ∞∞ÄÃ§§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°àπ¡±Ö•∏§ÅÏÄººÅÿ‘∏Ã∏»Å5Ö—ï…•Ö±ôÖ…âîÅ•∏ÅYï…—ï‡µΩ±Ω…ÃÅâÖç≠ï∏4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅµåÄÙÄ°¥πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§πçΩ±Ω»Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçÑÄÙÅúπÖ——…•â’—ïÃπçΩ±Ω»ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÏ4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°±ï–ÅŸ§ÄÙÄ¿ÏÅŸ§ÄÅ∏ÏÅŸ§¨¨§ÅçÑπÕï—aeh°Ÿ§∞ÅçÑπùï—`°Ÿ§§Ä®Åµåπ»∞ÅçÑπùï—d°Ÿ§§Ä®Åµåπú∞ÅçÑπùï—h°Ÿ§§Ä®Åµåπà§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅπÖµîÅΩòÅ=â©ïç–π≠ïÂÃ°úπÖ——…•â’—ïÃ§§4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†Ölâ¡ΩÕ•—•Ω∏à∞ÄâπΩ…µÖ∞à∞Äâ’ÿà∞ÄâçΩ±Ω»âtπ•πç±’ëïÃ°πÖµî§§Åúπëï±ï—ï——…•â’—î°πÖµî§Ï4(ÄÄÄÄÄÄÄÅúπÖ¡¡±Â5Ö—…•‡–°¥πµÖ—…•·]Ω…±ê§Ï4(ÄÄÄÄÄÄÄÅ¡Ö…—Ãπ¡’Õ†°ú§Ï4(ÄÄÄÄÄÄÄÅ—…•ÃÄ¨ÙÅ∏ÄºÄÃÏ4(ÄÄÄÄÄÄÄÅ±ï–ÅïΩ’»ËÅQ!Iπ=â©ïç–ÕÅÅπ’±∞ÄÙÅ¥Ï4(ÄÄÄÄÄÄÄÅ›°•±îÄ°ïΩ’»ÄòòÄÖïΩ’»π’Õï…Ö—Ñπïë•—Ω…=â©ïç–§ÅïΩ’»ÄÙÅïΩ’»π¡Ö…ïπ–Ï4(ÄÄÄÄÄÄÄÅÕΩ’…çïÃπ¡’Õ†°Ï4(ÄÄÄÄÄÄÄÄÄÅµïÕ†ËÅ¥∞Å¡Ö…ïπ–ËÅ¥π¡Ö…ïπ–∞4(ÄÄÄÄÄÄÄÄÄÅïºËÄ°ïΩ’»¸π’Õï…Ö—Ñπïë•—Ω…=â©ïç–ÅÖÃÅë•—Ω…=â©ïç–ÅÅ’πëïô•πïê§Ä¸¸Åπ’±∞∞4(ÄÄÄÄÄÄÄÄÄÅÕ—Ö…–ËÅŸï…—’…ÕΩ»∞ÅçΩ’π–ËÅ∏∞4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅŸï…—’…ÕΩ»Ä¨ÙÅ∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Åµï…ùïêÄÙÅµï…ùïïΩµï—…•ïÃ°¡Ö…—Ã∞ÅôÖ±Õî§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅúÅΩòÅ¡Ö…—Ã§Åúπë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÅ•òÄ†Öµï…ùïê§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅπï‹ÅQ!Iπ5ïÕ†°µï…ùïê∞ÅàπµÖ–§Ï4(ÄÄÄÄÄÅµïÕ†πçÖÕ—M°ÖëΩ‹ÄÙÅàπçÖÕ–Ï4(ÄÄÄÄÄÅµïÕ†π…ïçï•ŸïM°ÖëΩ‹ÄÙÅàπ…ïçï•ŸîÏ4(ÄÄÄÄÄÅµïÕ†π…ïπëï…=…ëï»ÄÙÅàπΩ…ëï»Ï4(ÄÄÄÄÄÅµïÕ†πô…’Õ—’µ’±±ïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÅµïÕ†πµÖ—…•·’—ΩU¡ëÖ—îÄÙÅôÖ±ÕîÏÅµïÕ†π’¡ëÖ—ï5Ö—…•‡†§Ï4(ÄÄÄÄÄÅµïÕ†ππÖµîÄÙÄâÕ—’ôî»‰µµï…ùïêàÏ4(ÄÄÄÄÄÅµïÕ†π’Õï…Ö—Ñπ¡ï…ô5ï…ùïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°µïÕ†§Ï4(ÄÄÄÄÄÅ•òÄ°ÕΩ’…çïÃπÕΩµî†°Õ…å§ÄÙ¯ÅÕ…åπïº§§4(ÄÄÄÄÄÄÄÅ—°•Ãπïë•—Ω…°’π≠Ãπ¡’Õ†°ÏÅç°’π¨ËÅµïÕ†∞ÅΩ…•ùïºËÅµï…ùïê∞Å…ïâ’•±—ïºËÅπ’±∞∞ÅÕΩ’…çïÃÅÙ§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅàπµïÕ°ïÃ§Å¥π¡Ö…ïπ–¸π…ïµΩŸî°¥§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—Ãπµï…ùïë5ïÕ°ïÃÄ¨ÙÅàπµïÕ°ïÃπ±ïπù—†Ï4(ÄÄÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—Ãπµï…ùïë°’π≠Ã¨¨Ï4(ÄÄÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—Ãπµï…ùïëQ…•Öπù±ïÃÄ¨ÙÅ5Ö—†π…Ω’πê°—…•Ã§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ¡ï…ô%π•–†§ÅÏ4(ÄÄÄÅ—°•Ãπ¡ï…ôIïÖë‰ÄÙÅ—…’îÏ4(ÄÄÄÅ—°•Ãπ¡ï…ôΩ±±ïç—1•ù°—Ã†§Ï4(ÄÄÄÅ—°•Ãπµï…ùïM—Ö—•ç5ïÕ°ïÃ†§ÏÄººÅM—’ôîÄ»‰ËÅ…Ö‹µÖ±∞µ…ç°•—ï≠—’»4(ÄÄÄÄººÅ•îÅAΩ•π—1•ù°–µπÈÖ°∞Å±Öπëï–Å•∏Å©ïëï¥Å5ïÕ†µM°Öëï»∞ÅÖ’ç†Åâï§Å•π—ïπÕ•—‰Ù¿∏4(ÄÄÄÄººÅ•∏Å≠±ï•πï»Åô•·ï»ÅAΩΩ∞ÅÕïπ≠–ÅëïÕ°Ö±àÅë•îÅ…Öùµïπ–µ…âï•–Å•∏Åë•ç°—ï∏ÅM”ëë—ï∏∏4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÄ–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å±•ù°–ÄÙÅπï‹ÅQ!IπAΩ•π—1•ù°–†¡·ôôôôôò∞Ä¿∞Ä»¿∞Äƒ∏ÿ§Ï4(ÄÄÄÄÄÅ±•ù°–π’Õï…Ö—Ñπ¡ï…ôAΩΩ∞ÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ±•ù°–π¡ΩÕ•—•Ω∏πÕï–†¿∞Ä¥»¿¿∞Ä¿§Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°±•ù°–§Ï4(ÄÄÄÄÄÅ—°•Ãπ±•ù°—AΩΩ∞π¡’Õ†°ÏÅ±•ù°–∞ÅÕ…åËÅπ’±∞ÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÉäRäR ÅM—’ôîÄ»‡∏»ËÅ%πÕ—Öπçïë5ïÕ†Å•∏Å=…—Ãµ°’π≠ÃÅÕ¡±•——ï∏ÉäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÄÄÄººÅë’µîΩ…ÖÃΩëÕÕï»Ω1Ö—ï…πï∏Å±Öùï∏ÅÖ±ÃÅ%8Å%πÕ—Öπçïë5ïÕ†ÉÒâï»Åë•î4(ÄÄÄÄººÅùÖπÈîÅ5Ö¿ËÅë•îÅ	Ω’πë•πúµM¡°ï…îÅÕ¡Öππ–Åë•îÅ]ï±–∞Å…’Õ—’¥µ’±±•πú4(ÄÄÄÄººÅù…ï•ô–Åπ•î∞Å©ïëîÅ%πÕ—ÖπËÅ›•…êÅ©ïëï∏Å…ÖµîÄ°’πêÅ•¥ÅMç°Ö——ï∏µAÖÕÃ§4(ÄÄÄÄººÅŸï…—ï‡µùïÕ°Öëï–ÉäLÅÖ’ç†ÄÃ¿¿Å¥Å°•π—ï»Åëï¥ÅM¡•ï±ï»∏Å)ï—È–Äƒƒ¿µ¥¥4(ÄÄÄÄººÅiï±±ï∏ÅÖ±ÃÅï•ùïπîÅ%πÕ—Öπçïë5ïÕ°ïÃÄ°ù±ï•ç°îÅïΩµï—…•îΩ5Ö—ï…•Ö∞º4(ÄÄÄÄººÅÖ…âï∏ΩMç°Ö——ï∏µ±ÖùÃ§∞Åôï…πîÅiï±±ï∏Åç’±±–Åë•îÅ-Öµï…ÑΩMç°Ö——ï∏¥4(ÄÄÄÄººÅ-Öµï…ÑÅ›ïú∏Å-ï•∏ÅΩ¡—•Õç°ï»ÅUπ—ï…Õç°•ïê∞Åπ’»Å›ïπ•ùï»Å…âï•–∏4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å•πÕ—ÖπçïêËÅQ!Iπ%πÕ—Öπçïë5ïÕ°mtÄÙÅmtÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†ÄòòÄÖºπ’Õï…Ö—Ñπ¡ï…ô°’π¨§Å•πÕ—Öπçïêπ¡’Õ†°º§Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å—µ¡4ÄÙÅπï‹ÅQ!Iπ5Ö—…•‡–†§Ï4(ÄÄÄÄÄÅçΩπÕ–Å—µ¡ÄÙÅπï‹ÅQ!IπΩ±Ω»†§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅµïÕ†ÅΩòÅ•πÕ—Öπçïê§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—Ãπ•πÕ—Öπçïë5ïÕ°ïÃ¨¨Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩ’π–ÄÙÅµïÕ†πçΩ’π–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡Ö…ïπ–ÄÙÅµïÕ†π¡Ö…ïπ–Ï4(ÄÄÄÄÄÄÄÅ•òÄ†Ö¡Ö…ïπ–ÅÒÅçΩ’π–ÄÄ‡¿ÅÒÅµïÕ†π’Õï…Ö—Ñπïë•—Ω…9Ω°’π¨§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖ…»ÄÙÅµïÕ†π•πÕ—Öπçï5Ö—…•‡πÖ……Ö‰ÅÖÃÅ±ΩÖ–Ã………Ö‰Ï4(ÄÄÄÄÄÄÄÅ±ï–Åµ•π`ÄÙÅ%πô•π•—‰∞ÅµÖ·`ÄÙÄµ%πô•π•—‰∞Åµ•πhÄÙÅ%πô•π•—‰∞ÅµÖ·hÄÙÄµ%πô•π•—‰Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅçΩ’π–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å‡ÄÙÅÖ……m§Ä®ÄƒÿÄ¨Äƒ…tÑ∞ÅËÄÙÅÖ……m§Ä®ÄƒÿÄ¨Äƒ—tÑÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°‡ÄÅµ•π`§Åµ•π`ÄÙÅ‡ÏÅ•òÄ°‡Ä¯ÅµÖ·`§ÅµÖ·`ÄÙÅ‡Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ËÄÅµ•πh§Åµ•πhÄÙÅËÏÅ•òÄ°ËÄ¯ÅµÖ·h§ÅµÖ·hÄÙÅËÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°5Ö—†πµÖ‡°µÖ·`Ä¥Åµ•π`∞ÅµÖ·hÄ¥Åµ•πh§ÄÄƒÃ¿§ÅçΩπ—•π’îÏÄººÅÕç°Ω∏Å±Ω≠Ö∞4(ÄÄÄÄÄÄÄÅçΩπÕ–Å10ÄÙÄ»»¿ÏÄººÅÿ‘∏Ã∏ƒËÅù…ΩïÕÕï…îÅ%πÕ—ÖπËµiï±±ï∏∞Å›ïπ•ùï»ÅÖ±±ÃÏÅATÅÕç°Öôô–Å%πÕ—ÖπÈï∏Å±Ωç≠ï»4(ÄÄÄÄÄÄÄÅçΩπÕ–Åçï±±ÃÄÙÅπï‹Å5Ö¿ÒÕ—…•πú∞Åπ’µâï…mt¯†§Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅçΩ’π–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å≠ï‰ÄÙÅÄëÌ5Ö—†πô±ΩΩ»°Ö……m§Ä®ÄƒÿÄ¨Äƒ…tÑÄºÅ10•Ù∞ëÌ5Ö—†πô±ΩΩ»°Ö……m§Ä®ÄƒÿÄ¨Äƒ—tÑÄºÅ10•ıÄÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±•Õ–ÄÙÅçï±±Ãπùï–°≠ï‰§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°±•Õ–§Å±•Õ–π¡’Õ†°§§ÏÅï±ÕîÅçï±±ÃπÕï–°≠ï‰∞Åm•t§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°çï±±ÃπÕ•ÈîÄÄ»§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å•πë•çïÃÅΩòÅçï±±ÃπŸÖ±’ïÃ†§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åç°’π¨ÄÙÅπï‹ÅQ!Iπ%πÕ—Öπçïë5ïÕ†°µïÕ†πùïΩµï—…‰∞ÅµïÕ†πµÖ—ï…•Ö∞∞Å•πë•çïÃπ±ïπù—†§Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨π¡ΩÕ•—•Ω∏πçΩ¡‰°µïÕ†π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨π≈’Ö—ï…π•Ω∏πçΩ¡‰°µïÕ†π≈’Ö—ï…π•Ω∏§Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨πÕçÖ±îπçΩ¡‰°µïÕ†πÕçÖ±î§Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨πçÖÕ—M°ÖëΩ‹ÄÙÅµïÕ†πçÖÕ—M°ÖëΩ‹Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨π…ïçï•ŸïM°ÖëΩ‹ÄÙÅµïÕ†π…ïçï•ŸïM°ÖëΩ‹Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨πô…’Õ—’µ’±±ïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅç°’π¨πµÖ—…•·’—ΩU¡ëÖ—îÄÙÅôÖ±ÕîÏÅç°’π¨π’¡ëÖ—ï5Ö—…•‡†§Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨π…ïπëï…=…ëï»ÄÙÅµïÕ†π…ïπëï…=…ëï»Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨πŸ•Õ•â±îÄÙÅµïÕ†πŸ•Õ•â±îÏ4(ÄÄÄÄÄÄÄÄÄÅç°’π¨ππÖµîÄÙÅµïÕ†ππÖµîÏ4(ÄÄÄÄÄÄÄÄÄÅç°’π¨π’Õï…Ö—ÑÄÙÅÏÄ∏∏πµïÕ†π’Õï…Ö—Ñ∞Å¡ï…ô°’π¨ËÅ—…’îÅÙÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°……Ö‰π•Õ……Ö‰°µïÕ†π’Õï…Ö—Ñπïë•—Ω…%πÕ—%ëÃ§§4(ÄÄÄÄÄÄÄÄÄÄÄÅç°’π¨π’Õï…Ö—Ñπïë•—Ω…%πÕ—%ëÃÄÙÅ•πë•çïÃπµÖ¿†°§§ÄÙ¯Ä°µïÕ†π’Õï…Ö—Ñπïë•—Ω…%πÕ—%ëÃÅÖÃÅπ’µâï…mt•m•t§Ï4(ÄÄÄÄÄÄÄÄÄÅ•πë•çïÃπôΩ…Öç††°Õ…ç%ë‡∞ÅëÕ—%ë‡§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†πùï—5Ö—…•·–°Õ…ç%ë‡∞Å—µ¡4§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅç°’π¨πÕï—5Ö—…•·–°ëÕ—%ë‡∞Å—µ¡4§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°µïÕ†π•πÕ—ÖπçïΩ±Ω»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†πùï—Ω±Ω…–°Õ…ç%ë‡∞Å—µ¡§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅç°’π¨πÕï—Ω±Ω…–°ëÕ—%ë‡∞Å—µ¡§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÄÄÅç°’π¨π•πÕ—Öπçï5Ö—…•‡ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ç°’π¨π•πÕ—ÖπçïΩ±Ω»§Åç°’π¨π•πÕ—ÖπçïΩ±Ω»ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅç°’π¨πçΩµ¡’—ï	Ω’πë•πùM¡°ï…î†§Ï4(ÄÄÄÄÄÄÄÄÄÅ¡Ö…ïπ–πÖëê°ç°’π¨§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—Ãπ•πÕ—Öπçïë°’π≠Ã¨¨Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—Ãπç°’π≠ïë%πÕ—ÖπçïÃÄ¨ÙÅçΩ’π–Ï4(ÄÄÄÄÄÄÄÅ¡Ö…ïπ–π…ïµΩŸî°µïÕ†§Ï4(ÄÄÄÄÄÄÄÅµïÕ†πë•Õ¡ΩÕî†§ÏÄººÅπ’»Å%πÕ—ÖπËµA’ôôï»∞ÅïΩµï—…•îΩ5Ö—ï…•Ö∞Åâ±ï•âï∏4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÉäRäR ÅM—Ö—•Õç°ïÃÅ•Õ—ÖπËµ’±±•πúÄ°M—’ôîÄ»‘∞ÅM—’ôîÄ»‡∏»ÅùïπÖ’ï»§ÉäRäRäRäRäRäR 4(ÄÄÄÄººÅYΩ…°ï»ËÅIÖë•’ÃÅπ’»ÅÖ’ÃÅë•…ï≠—ï∏Å-•πêµ5ïÕ°ïÃÅ’πêÅâïπÖππ—îÅ=â©ï≠—î4(ÄÄÄÄººÅ›’…ëï∏ÉÒâï…Õ¡…’πùï∏ÉäLÅŸ•ï±îÅ!Ö’Ã¥Ωï≠ºµ…’¡¡ï∏Å›’…ëï∏Åπ•îÅùïç’±±–∏4(ÄÄÄÄººÅ)ï—È–Åïç°—îÅ	Ω’πë•πúµ	Ω‡Å¡…ºÅQΩ¿µ1ïŸï∞µ=â©ï≠–Ä°ï•πµÖ±•úÅâï•¥ÅM—Ö…–§∏4(ÄÄÄÅçΩπÕ–Åï·ç±’ëîÄÙÅπï‹ÅMï–ÒQ!Iπ=â©ïç–ÕÅÅπ’±∞¯°l4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»∞Å—°•ÃπÕ’∏∞Å—°•Ãπ°ïµ§∞Å—°•ÃπÕ’∏π—Ö…ùï–∞Å—°•ÃπÕ≠ÂΩµî∞Å—°•ÃπÕ—Ö…Ã∞4(ÄÄÄÄÄÅ—°•Ãπë•Õ—Öπ—AïÖ≠Ã∞ÄººÅM—’ôîÄ‘ÿËÅ!Ω…•ÈΩπ–µI•πú∞Åπ•îÅ…Öë•’Ãµç’±±ï∏4(ÄÄÄÄÄÅ—°•Ãπ›Ö—ï»∞Å—°•Ãπ±Ö≠î∞Å—°•Ãπï·—…ÖYïú∞Å—°•Ãπ±ÖπëÕçÖ¡ïï—Ö•∞∞Å—°•Ãπ±•ù°—M°Öô—Ã∞Å—°•Ãπ±ïÖôÖ±∞∞4(ÄÄÄÄÄÅ—°•Ãπ¡Ω±±ï∏∞Å—°•Ãπ…Ö•∏∞Å—°•Ãπ—ï……Ö•π5ïÕ†∞Ä∏∏π—°•Ãπç±Ω’ëÃ∞Ä∏∏π—°•ÃπÖπ•µÖ—ïê∞4(ÄÄÄÅt§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å±•Õ–ÅΩòÅm—°•Ãππ¡çÃ∞Å—°•Ãπïπïµ•ïÃ∞Å—°•Ãπ›•±ë±•ôî∞Å—°•ÃππΩëïÕt§4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ±•Õ–§Åï·ç±’ëîπÖëê°îπù…Ω’¿§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ†ÅΩòÅ—°•ÃπÕ°•¡Ã§Åï·ç±’ëîπÖëê°Õ†πù…Ω’¿§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅàÅΩòÅ—°•Ãπâ•…ëÃ§Åï·ç±’ëîπÖëê°àπù…Ω’¿§Ï4(ÄÄÄÅçΩπÕ–ÅâΩ‡ÄÙÅπï‹ÅQ!Iπ	Ω‡Ã†§Ï4(ÄÄÄÅçΩπÕ–ÅÕ•ÈîÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÅçΩπÕ–Åçïπ—ï»ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅºÅΩòÅl∏∏π—°•ÃπÕçïπîπç°•±ë…ïπt§ÅÏ4(ÄÄÄÄÄÅ•òÄ°ï·ç±’ëîπ°ÖÃ°º§ÅÒÅºÅ•πÕ—ÖπçïΩòÅQ!Iπ1•ù°–ÅÒÅºÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†4(ÄÄÄÄÄÄÄÅÒÅºÅ•πÕ—ÖπçïΩòÅQ!IπM¡…•—îÅÒÅºÅ•πÕ—ÖπçïΩòÅQ!IπAΩ•π—ÃÅÒÅºÄÙÙÙÅ—°•ÃπçÖµï…Ñ§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄººÅ…’¡¡ï∏Åµ•–Å%πÕ—ÖπÈï∏Ωπ•µÖ—•Ωπï∏Åπ•ç°–ÅÖ±ÃÅÖπÈïÃÅç’±±ï∏ÉäL4(ÄÄÄÄÄÄººÅëï…ï∏Å°’π≠ÃÅâÈ‹∏Å	ï›ïù’πúÅ…ïùï±∏ÅëÖÃÅÕï±âÕ–∏4(ÄÄÄÄÄÅ±ï–Å°ÖÕ%πÕ—Öπçïë=…π•µÖ—ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅºπ—…ÖŸï…Õî†°å§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°åÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†ÅÒÅ—°•ÃπÖπ•µÖ—ïêπ•πç±’ëïÃ°å§§Å°ÖÕ%πÕ—Öπçïë=…π•µÖ—ïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅ•òÄ°°ÖÕ%πÕ—Öπçïë=…π•µÖ—ïê§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ•òÄ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ5ïÕ†§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ΩÕΩ’π–ÄÙÄ°ºπùïΩµï—…‰πÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÅÅ’πëïô•πïê§¸πçΩ’π–Ä¸¸Ä¿Ï4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÕΩ’π–Ä¯ÄÃ¿¿¿¿§ÅçΩπ—•π’îÏÄººÅï≥ëπëîÄòÅº∏Åπ•îÅ°•ï»Åç’±±ï∏4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅâΩ‡πÕï—…Ωµ=â©ïç–°º§Ï4(ÄÄÄÄÄÅ•òÄ°âΩ‡π•Õµ¡—‰†§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅâΩ‡πùï—M•Èî°Õ•Èî§Ï4(ÄÄÄÄÄÅâΩ‡πùï—ïπ—ï»°çïπ—ï»§Ï4(ÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅ5Ö—†πµÖ‡°Õ•Èîπ‡∞ÅÕ•ÈîπË§ÄºÄ»Ï4(ÄÄÄÄÄÅ•òÄ°»Ä¯Ä¿ÄòòÅ»ÄÄƒ‹¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ—Ö—•ç’±∞π¡’Õ†°ÏÅΩâ®ËÅº∞Å‡ËÅçïπ—ï»π‡∞ÅËËÅçïπ—ï»πË∞Å»∞Åç’±±ïêËÄÖºπŸ•Õ•â±îÅÙ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖºπŸ•Õ•â±î§Åºπ’Õï…Ö—Ñπ¡ï…ô]ÖÕ!•ëëï∏ÄÙÅ—…’îÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—ÃπÕ—Ö—•ç’±±=â©ïç—ÃÄÙÅ—°•ÃπÕ—Ö—•ç’±∞π±ïπù—†Ï4(ÄÄÄÄººÅÿ‘∏»∏ƒÄ°IΩππ‰∞Å1ΩúÄÃ‡ÅAL§ËÅï—Ö•∞µYïùï—Ö—•Ω∏Ä°…ÖÃΩ	±’µï∏ΩÖ…πî∞4(ÄÄÄÄººÅM—’ôîÄ‘»§Å•Õ–Å©ïπÕï•—ÃÅ¯ƒ–¿Å¥ÅÕ’â¡•·ï∞µ≠±ï•∏∞Å›’…ëîÅÖâï»ÉÒâï»Åë•î4(ÄÄÄÄººÅùÖπÈîÅM•ç°—›ï•—îÅùïÈï•ç°πï–∏ÅM—’ôîÄ‘ÃËÅ•îÅ…ïπÈîÅ•Õ–Å©ï—È–Åëï»4(ÄÄÄÄººÅï•πùïÕ—ï±±—îÅ1ÖëîµIÖë•’ÃÄ°ï—Ö•∞ÄÙÄ‘‘ÄîÅëÖŸΩ∏∞ÅM—ÖπëÖ…êÄÃ¿¿Å¥4(ÄÄÄÄººÉäHÄƒÿ‘Å¥§∞Å¡ï…ôQ•ç¨Å≥ëë–Å¡Ω…—•ΩπÕ›ï•ÕîÅπÖç†∏4(ÄÄÄÅ—°•Ãπëï—Ö•±’±∞ÄÙÅmtÏ4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åëç	Ω‡ÄÙÅπï‹ÅQ!Iπ	Ω‡Ã†§ÏÅçΩπÕ–ÅëçÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ‘‘ËÅ…ÖÃΩ	±’µï∏Åëï»Å9Ω…ê¥Ω=Õ—±ÖπëîÅÕ•πêÅï—Ö•∞Ä†‘‘ÄîÅIÖë•’Ã§4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ†Ñ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†§ÅÒÄÖºπ’Õï…Ö—Ñπ…Öë•’Õï—Ö•∞§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅëç	Ω‡πÕï—…Ωµ=â©ïç–°º§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ëç	Ω‡π•Õµ¡—‰†§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅëç	Ω‡πùï—ïπ—ï»°ëç§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅ5Ö—†πµÖ‡°ëç	Ω‡πµÖ‡π‡Ä¥Åëç	Ω‡πµ•∏π‡∞Åëç	Ω‡πµÖ‡πËÄ¥Åëç	Ω‡πµ•∏πË§ÄºÄ»Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπëï—Ö•±’±∞π¡’Õ†°ÏÅΩâ®ËÅº∞Å‡ËÅëçπ‡∞ÅËËÅëçπË∞Å»∞Åç’±±ïêËÅôÖ±ÕîÅÙ§Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åù…Ω’¿ÅΩòÅm—°•Ãπ±ÖπëÕçÖ¡ïï—Ö•∞∞Å—°•Ãπï·—…ÖYïùt§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ†Öù…Ω’¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅù…Ω’¿π—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†Ñ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅëç	Ω‡πÕï—…Ωµ=â©ïç–°º§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ëç	Ω‡π•Õµ¡—‰†§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅëç	Ω‡πùï—ïπ—ï»°ëç§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅ5Ö—†πµÖ‡°ëç	Ω‡πµÖ‡π‡Ä¥Åëç	Ω‡πµ•∏π‡∞Åëç	Ω‡πµÖ‡πËÄ¥Åëç	Ω‡πµ•∏πË§ÄºÄ»Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπëï—Ö•±’±∞π¡’Õ†°ÏÅΩâ®ËÅº∞Å‡ËÅëçπ‡∞ÅËËÅëçπË∞Å»∞Åç’±±ïêËÅôÖ±ÕîÅÙ§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‘ÃËÅIÖë•’Ãµ1Öëï∏ÉäLÅï•πîÅ1•Õ—îÅÖ’ÃÅÕ—Ö—•Õç°ï∏Å=â©ï≠—ï∏∞4(ÄÄÄÄººÅï—Ö•∞µYïùï—Ö—•Ω∏Å’πêÅÖ±±ï∏ÉÒâ…•ùï∏Å%πÕ—ÖπËµ°’π≠ÃÄ°ë’µî∞ÅÒÕç°î∞4(ÄÄÄÄººÅï±Õï∏∞Åï≠º§∏Å9’»Å=âï…›ï±–ÏÅ%πÕ—ÖπÈï∏Åâ±ï•âï∏Å•µµï»ÅÖ∏∏4(ÄÄÄÅ—°•Ãπ…Öë•’Õ’±∞ÄÙÅmtÏ4(ÄÄÄÅçΩπÕ–Åëï—Ö•±=â©ÃÄÙÅπï‹ÅMï–°—°•Ãπëï—Ö•±’±∞πµÖ¿†°å§ÄÙ¯ÅåπΩâ®§§Ï4(ÄÄÄÄººÅM—’ôîÄ‘‘ËÅ=âï…›ï±–Å•π≠∞∏Å9Ω…ê¥Ω=Õ—±ÖπëîÄ°1Ö’ôÈï•–Å‡Éä"H‹‘√äòƒ‹‘¿∞4(ÄÄÄÄººÅËÉä"Hƒ–‘√äò‹‘¿§ÏÅ%πÕ—ÖπÈï∏Å·¯–¿¿¿ÄºÅQ•ïôïπÕ—Öë–ÅËÙ»ƒ‘¿Åâ±ï•âï∏ÅÖ∏∏4(ÄÄÄÅçΩπÕ–Å•π=Ÿï…›Ω…±êÄÙÄ°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»§ÄÙ¯Å‡Ä¯Ä¥‹‘¿ÄòòÅ‡ÄÄƒ‹‘¿ÄòòÅËÄ¯Ä¥ƒ–‘¿ÄòòÅËÄÄ‹‘¿Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•ÃπÕ—Ö—•ç’±∞§ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ö•π=Ÿï…›Ω…±ê°åπ‡∞ÅåπË§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ—°•Ãπ…Öë•’Õ’±∞π¡’Õ†°ÏÄ∏∏πå∞Åëï—Ö•∞ËÅôÖ±Õî∞Å›ÖÕ!•ëëï∏ËÄÑÖåπΩâ®π’Õï…Ö—Ñπ¡ï…ô]ÖÕ!•ëëï∏ÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•Ãπëï—Ö•±’±∞§ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ö•π=Ÿï…›Ω…±ê°åπ‡∞ÅåπË§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ—°•Ãπ…Öë•’Õ’±∞π¡’Õ†°ÏÄ∏∏πå∞Åëï—Ö•∞ËÅ—…’î∞Å›ÖÕ!•ëëï∏ËÅôÖ±ÕîÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ç	Ω‡ÄÙÅπï‹ÅQ!Iπ	Ω‡Ã†§ÏÅçΩπÕ–Å…çÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†§Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ†Ñ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†§ÅÒÄÖºπ’Õï…Ö—Ñπ¡ï…ô°’π¨§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ëï—Ö•±=â©Ãπ°ÖÃ°º§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅ…ç	Ω‡πÕï—…Ωµ=â©ïç–°º§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°…ç	Ω‡π•Õµ¡—‰†§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅ…ç	Ω‡πùï—ïπ—ï»°…ç§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†Ö•π=Ÿï…›Ω…±ê°…çπ‡∞Å…çπË§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅ5Ö—†πµÖ‡°…ç	Ω‡πµÖ‡π‡Ä¥Å…ç	Ω‡πµ•∏π‡∞Å…ç	Ω‡πµÖ‡πËÄ¥Å…ç	Ω‡πµ•∏πË§ÄºÄ»Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ…Öë•’Õ’±∞π¡’Õ†°ÏÅΩâ®ËÅº∞Å‡ËÅ…çπ‡∞ÅËËÅ…çπË∞Å»∞Åëï—Ö•∞ËÅôÖ±Õî∞Åç’±±ïêËÅôÖ±Õî∞Å›ÖÕ!•ëëï∏ËÄÖºπŸ•Õ•â±îÅÙ§Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅëïâ’ù1Ωú†âAIà∞ÅÅIÖë•’Ãµ1Öëï∏ËÄëÌ—°•Ãπ…Öë•’Õ’±∞π±ïπù—°ÙÅUµùïâ’πùÃµ=â©ï≠—îΩ°’π≠Ã∞Åï—Ö•∞µ°’π≠ÃÄëÌ—°•Ãπëï—Ö•±’±∞π±ïπù—°Ù∞ÅIÖë•’ÃÅï•πÕ—ï±±âÖ»Äƒ»¿¥–‡¡µÄ§Ï4(ÄÄÄÄººÅ-±ï•π—ï•±îÄ°IÖë•’ÃÄÄ¿∞ÃÅ¥§Å›ï…ôï∏Å≠ï•πîÅMç°Ö——ï∏ÉäLÅMç°Ö——ï∏µAÖÕÃÅâ•±±•ùï»∏4(ÄÄÄÅ±ï–ÅΩâ©ïç—ÃÄÙÄ¿Ï4(ÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅΩâ©ïç—Ã¨¨Ï4(ÄÄÄÄÄÅ•òÄ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ5ïÕ†ÄòòÅºπçÖÕ—M°ÖëΩ‹ÄòòÄÑ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ%πÕ—Öπçïë5ïÕ†§§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ†ÖºπùïΩµï—…‰πâΩ’πë•πùM¡°ï…î§ÅºπùïΩµï—…‰πçΩµ¡’—ï	Ω’πë•πùM¡°ï…î†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅàÄÙÅºπùïΩµï—…‰πâΩ’πë•πùM¡°ï…îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°àÄòòÅàπ…Öë•’ÃÄ®Å5Ö—†πµÖ‡°ºπÕçÖ±îπ‡∞ÅºπÕçÖ±îπ‰∞ÅºπÕçÖ±îπË§ÄÄ¿∏Ã§ÅºπçÖÕ—M°ÖëΩ‹ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ§Ï4(ÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—ÃπÕçïπï=â©ïç—ÃÄÙÅΩâ©ïç—ÃÏ4(ÄÄÄÄººÅÿ‘∏Ã∏»ËÅM—Ö—•¨Åï•πô…•ï…ï∏Ä¨Å±ïï…îÅ…’¡¡ï∏Å¡…’πï∏∏Ä»—¨Å=â©ï≠—î4(ÄÄÄÄººÅ›’…ëï∏Å©ïëï∏Å…ÖµîÅµÖ—…•‡µ≠Ωµ¡Ωπ•ï…–Ω—…ÖŸï…Õ•ï…–∞ÅΩâ›Ω°∞ÅôÖÕ–4(ÄÄÄÄººÅÖ±±ïÃÅÕ—Ö—•Õç†Å•Õ–∏ÅÂπÖµ•Õç°îÅ]’…Èï±∏Åâ±ï•âï∏Åâï›ïù±•ç†∞4(ÄÄÄÄººÅë•—Ω»Å—Ö’–ÅÕï•πîÅ=â©ï≠—îÅ•∏ÅÕ—Ö…—ë•—Ω»†§Å›•ïëï»ÅÖ’ò∏4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅëÂ∏ÄÙÅπï‹ÅMï–ÒQ!Iπ=â©ïç–Õ¯†§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖëëÂ∏ÄÙÄ°ºËÅQ!Iπ=â©ïç–ÕÅÅπ’±∞ÅÅ’πëïô•πïê§ÄÙ¯ÅÏÅ•òÄ°º§ÅëÂ∏πÖëê°º§ÏÅÙÏ4(ÄÄÄÄÄÅÖëëÂ∏°—°•Ãπ¡±ÖÂï»§ÏÅÖëëÂ∏°—°•ÃπÕ’∏§ÏÅÖëëÂ∏°—°•Ãπ°ïµ§§ÏÅÖëëÂ∏°—°•ÃπÕ≠ÂΩµî§Ï4(ÄÄÄÄÄÅÖëëÂ∏°—°•ÃπÕ—Ö…Ã§ÏÅÖëëÂ∏°—°•Ãπ›Ö—ï»§ÏÅÖëëÂ∏°—°•Ãπ±Ö≠î§ÏÅÖëëÂ∏°—°•Ãπ—ï……Ö•π5ïÕ†§Ï4(ÄÄÄÄÄÅÖëëÂ∏°—°•Ãπë•Õ—Öπ—AïÖ≠Ã§ÏÄººÅM—’ôîÄ‘ÿËÅôΩ±ù–Åëï¥ÅM¡•ï±ï»∞Åπ•îÅï•πô…•ï…ï∏4(ÄÄÄÄÄÅÖëëÂ∏°—°•Ãπï·—…ÖYïú§ÏÅÖëëÂ∏°—°•Ãπ±ÖπëÕçÖ¡ïï—Ö•∞§ÏÅÖëëÂ∏°—°•Ãπ±•ù°—M°Öô—Ã§Ï4(ÄÄÄÄÄÅÖëëÂ∏°—°•Ãπ±ïÖôÖ±∞§ÏÅÖëëÂ∏°—°•Ãπ¡Ω±±ï∏§ÏÅÖëëÂ∏°—°•Ãπ…Ö•∏§Ï4(ÄÄÄÄÄÅÖëëÂ∏°—°•ÃπµΩ’π—…Ω’¿§ÏÅÖëëÂ∏°—°•ÃπçΩµ¡Öπ•Ωπ…Ω’¿§ÏÅÖëëÂ∏°—°•Ãπ°Ω’ÕïΩΩ»§Ï4(ÄÄÄÄÄÅÖëëÂ∏°—°•Ãπ°Ω’Õï%π—ï…•Ω»§ÏÅÖëëÂ∏°—°•Ãπù’•±ë!Ö±±ÂπÖµ•å§ÏÅÖëëÂ∏°—°•ÃπÕ•ïùï…Ω’¿§ÏÅÖëëÂ∏°—°•ÃπâΩââï»§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•Ãπç±Ω’ëÃ§ÅÖëëÂ∏°å§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÑÅΩòÅ—°•ÃπÖπ•µÖ—ïê§ÅÖëëÂ∏°Ñ§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å±•Õ–ÅΩòÅm—°•Ãππ¡çÃ∞Å—°•Ãπïπïµ•ïÃ∞Å—°•Ãπ›•±ë±•ôî∞Å—°•ÃππΩëïÕt§4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ±•Õ–§ÅÖëëÂ∏°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ†ÅΩòÅ—°•ÃπÕ°•¡Ã§ÅÖëëÂ∏°Õ†πù…Ω’¿§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅàÅΩòÅ—°•Ãπâ•…ëÃ§ÅÖëëÂ∏°àπù…Ω’¿§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅòÅΩòÅ—°•Ãπô•Õ°Mç°ΩΩ±Ã§ÅÖëëÂ∏°òπù…Ω’¿§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å†ÅΩòÅ—°•Ãπïπ—ï…Öâ±ï!Ω’ÕïÃ§ÅÖëëÂ∏°†π…ΩΩò§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å±•êÅΩòÅ—°•Ãπç°ïÕ—1•ëÃπŸÖ±’ïÃ†§§ÅÖëëÂ∏°±•ê§Ï4(ÄÄÄÄÄÅçΩπÕ–Å•ÕÂ∏ÄÙÄ°ºËÅQ!Iπ=â©ïç–Õ§ÄÙ¯ÅÏÅ±ï–ÅåËÅQ!Iπ=â©ïç–ÕÅÅπ’±∞ÄÙÅºÏÅ›°•±îÄ°å§ÅÏÅ•òÄ°ëÂ∏π°ÖÃ°å§§Å…ï—’…∏Å—…’îÏÅåÄÙÅåπ¡Ö…ïπ–ÏÅÙÅ…ï—’…∏ÅôÖ±ÕîÏÅÙÏ4(ÄÄÄÄÄÅ±ï–Åô…ΩÈï∏ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ’¡ëÖ—ï5Ö—…•·]Ω…±ê°—…’î§Ï4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°ºÄÙÙÙÅ—°•ÃπÕçïπîÅÒÅ•ÕÂ∏°º§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ºπµÖ—…•·’—ΩU¡ëÖ—î§ÅÏÅºπµÖ—…•·’—ΩU¡ëÖ—îÄÙÅôÖ±ÕîÏÅºπ’¡ëÖ—ï5Ö—…•‡†§ÏÅô…ΩÈï∏¨¨ÏÅÙ4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄººÅ1ïï…îÅ…’¡¡ï∏Ä°5ï…ùîÅ°Ö–Å5ïÕ°ïÃÅïπ—ôï…π–§ÅÖ’ÃÅëï¥Å…Ö¡°ï∏Ë4(ÄÄÄÄÄÄººÅ›ïπ•ùï»ÅQ…ÖŸï…ÕîΩ5Ö—…•‡ΩMΩ…—•ï…Ö…âï•–Å¡…ºÅ…Öµî∏Åë•—Ω»µ=â©ï≠—î4(ÄÄÄÄÄÄººÅâ±ï•âï∏Ä°çΩπŸï…—•â±îÅâ…Ö’ç°–Åë•îÅ]’…Èï∞§∏4(ÄÄÄÄÄÅ±ï–Å¡…’πïêÄÙÄ¿Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡…’πîÄÙÄ°ºËÅQ!Iπ=â©ïç–Õ§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅl∏∏πºπç°•±ë…ïπt§Å¡…’πî°å§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ºÄÙÙÙÅ—°•ÃπÕçïπîÅÒÅ•ÕÂ∏°º§ÅÒÅºπ’Õï…Ö—Ñπïë•—Ω…=â©ïç–§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅºÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•Õ5ïÕ†¸ËÅâΩΩ±ïÖ∏ÏÅ•ÕM¡…•—î¸ËÅâΩΩ±ïÖ∏ÏÅ•ÕAΩ•π—Ã¸ËÅâΩΩ±ïÖ∏ÏÅ•Õ1•πî¸ËÅâΩΩ±ïÖ∏ÏÅ•Õ1•ù°–¸ËÅâΩΩ±ïÖ∏ÏÅ•ÕÖµï…Ñ¸ËÅâΩΩ±ïÖ∏ÅÙÏ4(ÄÄÄÄÄÄÄÅ•òÄ°»π•Õ5ïÕ†ÅÒÅ»π•ÕM¡…•—îÅÒÅ»π•ÕAΩ•π—ÃÅÒÅ»π•Õ1•πîÅÒÅ»π•Õ1•ù°–ÅÒÅ»π•ÕÖµï…Ñ§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ºπç°•±ë…ï∏π±ïπù—†ÄÙÙÙÄ¿ÄòòÅºπ¡Ö…ïπ–§ÅÏÅºπ¡Ö…ïπ–π…ïµΩŸî°º§ÏÅ¡…’πïê¨¨ÏÅÙ4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅ¡…’πî°—°•ÃπÕçïπî§Ï4(ÄÄÄÄÄÅ±ï–ÅÖô—ï»ÄÙÄ¿ÏÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî††§ÄÙ¯ÅÖô—ï»¨¨§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡ï…ôM—Ö—ÃπÕçïπï=â©ïç—ÃÄÙÅÖô—ï»Ï4(ÄÄÄÄÄÅëïâ’ù1Ωú†âAIà∞ÅÅÿ‘∏Ã∏»ÅM—Ö—•¨Åï•πùïô…Ω…ï∏ÙëÌô…ΩÈïπÙÅ±ïï…ï…’¡¡ïππ—ôï…π–ÙëÌ¡…’πïëÙÅMÈïπïπ=â©ï≠—ï)ï—È–ÙëÌÖô—ï…ıÄ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅëïâ’ù1Ωú†âAIà∞ÅÅ]ï±–ÙƒÃ»Ÿ¥°‡ëÌ]=I1}M1Ù§Åïµï…ùïêÙëÌ—°•Ãπ¡ï…ôM—Ö—Ãπµï…ùïë5ïÕ°ïÕı5ïÕ°ïÃ¥¯ëÌ—°•Ãπ¡ï…ôM—Ö—Ãπµï…ùïë°’π≠Õı°’π≠ÃÅ…ï•ïç≠ïïµï…ùïêÙëÌ—°•Ãπ¡ï…ôM—Ö—Ãπµï…ùïëQ…•Öπù±ïÕÙÅ%πÕ—Öπçïë5ïÕ°ïÃÙëÌ—°•Ãπ¡ï…ôM—Ö—Ãπ•πÕ—Öπçïë5ïÕ°ïÕÙÅ°’π≠ÃÙëÌ—°•Ãπ¡ï…ôM—Ö—Ãπ•πÕ—Öπçïë°’π≠ÕÙÅ%πÕ—ÖπÈïπïç°’π≠ïêÙëÌ—°•Ãπ¡ï…ôM—Ö—Ãπç°’π≠ïë%πÕ—ÖπçïÕÙÅM—Ö—•Õç°’±±âÖ»ÙëÌ—°•Ãπ¡ï…ôM—Ö—ÃπÕ—Ö—•ç’±±=â©ïç—ÕÙÅMÈïπïπ=â©ï≠—îÙëÌΩâ©ïç—ÕıÄ§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ¡ï…ôQ•ç¨°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•Ãπ¡ï…ôIïÖë‰§Å—°•Ãπ¡ï…ô%π•–†§Ï4(ÄÄÄÅ—°•Ãπ¡ï…ô…Öµî¨¨Ï4(ÄÄÄÄººÅM—’ôîÄ»‡∏»ËÅMç°Ö——ï∏µAÖÕÃÅâï§Åπ•ïë…•ùï∏ÅALÅÕï±—ïπï»Ä°ï»ÅÈï•ç°πï–4(ÄÄÄÄººÅÖ±±îÅ]ï…ôï»Å•¥Äÿ√äL‹»µ¥µIÖë•’ÃÅï…πï’–ÉäLÅ•¥ÅΩ…òÅëï»Å—ï’ï…Õ—îÅAÖÕÃ§∏4(ÄÄÄÅçΩπÕ–ÅÕ°ÖëΩ›Ÿï…‰ÄÙÅ—°•Ãπô¡ÃÄÄ»‘Ä¸Äƒ»ÄËÅ—°•Ãπô¡ÃÄÄÃ‘Ä¸Ä‡ÄËÅ—°•Ãπô¡ÃÄÄ‘¿Ä¸Ä–ÄËÄ»ÏÄººÅÿ‘∏Ã∏ƒÅMç°Ö——ï∏µAÖÕÃÅÕï±—ïπï»Åâï§Åπ•ïë…•ùï∏ÅAL4(ÄÄÄÅ•òÄ°—°•Ãπ…ïπëï…ï»πÕ°ÖëΩ›5Ö¿πïπÖâ±ïêÄòòÅ—°•Ãπ¡ï…ô…ÖµîÄîÅÕ°ÖëΩ›Ÿï…‰ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄÃ‡ËÅâï•ëîÅ±ÖùÃÉäLÅIïπëï…ï»Ä°Ö’—ΩU¡ëÖ—îıôÖ±Õî§Ä¨Å1•ç°–∏4(ÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»πÕ°ÖëΩ›5Ö¿ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ—°•ÃπÕ’∏πÕ°ÖëΩ‹ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å¡‡ÄÙÅ—°•Ãπïë•—Ω…ç—•ŸîÄ¸Å—°•Ãπïë•—Ω…ÖµAΩÃπ‡ÄËÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ï4(ÄÄÄÅçΩπÕ–Å¡ËÄÙÅ—°•Ãπïë•—Ω…ç—•ŸîÄ¸Å—°•Ãπïë•—Ω…ÖµAΩÃπËÄËÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÏ4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπ±•ù°—IïÕçÖπ–§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ»‡∏»ËÅMÈïπï∏µQ…ÖŸï…ÕîÅπ’»ÅÖ±±îÄ»ÅÃÅÕ—Ö—–Å©ïëîÅMï≠’πëî4(ÄÄÄÄÄÄººÄ°—Ö’ÕïπëîÅ=â©ï≠—îÏÅπï’îÅ1•ç°—ï»Å≠Ωµµï∏Å¡…Ö≠—•Õç†Åπ’»Åâï•¥Å	Ö’ï∏§∏4(ÄÄÄÄÄÅ—°•Ãπ±•ù°—IïÕçÖπ–ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ‘ÏÄººÅÿ‘∏Ã∏»ÅQ…ÖŸï…ÕîÄ»—¨Å=â©ï≠—îÅπ•ç°–ÅÖ±±îÄ…Ã4(ÄÄÄÄÄÅ—°•Ãπ¡ï…ôΩ±±ïç—1•ù°—Ã†§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπ±•ù°—AΩΩ±–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ±•ù°—AΩΩ±–ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏ƒ»Ï4(ÄÄÄÄÄÅçΩπÕ–ÅçÖπêËÅmπ’µâï»∞Ä°—Â¡ïΩòÅ—°•Ãπ±•ù°—M…å•mπ’µâï…uumtÄÙÅmtÏÄººÅΩ¨4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ…åÅΩòÅ—°•Ãπ±•ù°—M…å§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅÕ…åπ‡Ä¥Å¡‡Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅÕ…åπËÄ¥Å¡ËÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅë‡Ä®Åë‡Ä¨ÅëËÄ®ÅëËÏ4(ÄÄÄÄÄÄÄÅ•òÄ°êÄÄ–‰¿¿§ÅçÖπêπ¡’Õ†°mê∞ÅÕ…çt§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçÖπêπÕΩ…–†°Ñ∞Åà§ÄÙ¯ÅÖl¡tÄ¥Åâl¡t§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ»‡∏»ËÅπ’»Å¡ΩΩ±1•µ•–†§Åïç°—îÅ1•ç°—ï»Ä°E’Ö±•”ë–Ω’—ºµM—’ôî§Ï4(ÄÄÄÄÄÄººÉÒâ…•ùîÅM±Ω—ÃÅ’πÕ•ç°—âÖ»ÄÙÅπ•ç°–Å•¥ÅM°Öëï»Ä°…Öùµïπ–µ-ΩÕ—ï∏§∏4(ÄÄÄÄÄÅçΩπÕ–Å±•µ•–ÄÙÅ—°•Ãπ¡ΩΩ±1•µ•–†§Ï4(ÄÄÄÄÄÅçΩπÕ–Å›Öπ–ÄÙÅπï‹ÅMï–°çÖπêπÕ±•çî†¿∞Å±•µ•–§πµÖ¿†°å§ÄÙ¯Åçl≈t§§Ï4(ÄÄÄÄÄÅ—°•Ãπ±•ù°—AΩΩ∞πôΩ…Öç††°Õ±Ω–∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄ–¿ËÅAΩΩ∞µ1•ç°—ï»Åâ±ï•âï∏Å%55HÅÕ•ç°—âÖ»Ä°•πÖ≠—•ÿÄÙ4(ÄÄÄÄÄÄÄÄººÅ%π—ïπÕ•”ë–Ä¿§∏ÅM•ç°—âÖ…≠ï•–ÅﬂÒ…ëîÅë•îÅ1•ç°—ÖπÈÖ°∞Å’πêÅëÖµ•–4(ÄÄÄÄÄÄÄÄººÅ©ïëîÅA…Ωù…Öµ¥µYÖ…•Öπ—îÉëπëï…∏Ä°çΩµ¡•±î†§ÅÎë°±–Åπ’»ÅÕ•ç°—âÖ…î4(ÄÄÄÄÄÄÄÄººÅ1•ç°—ï»§ÉäLÅE’Ö±•”ë—Õ›ïç°Õï∞ΩAΩΩ∞µQÖ≠–Å£ë——ï∏Åπï‘Å≠Ωµ¡•±•ï…–∏4(ÄÄÄÄÄÄÄÄººÅ¡ΩΩ±1•µ•–ÅÕ—ï’ï…–Åπ’»ÅπΩç†∞Å›•îÅŸ•ï±îÅE’ï±±ï∏Å±ï’ç°—ï∏∏4(ÄÄÄÄÄÄÄÅ•òÄ†ÖÕ±Ω–π±•ù°–πŸ•Õ•â±î§ÅÕ±Ω–π±•ù°–πŸ•Õ•â±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°§Ä¯ÙÅ±•µ•–§ÅÏÅÕ±Ω–πÕ…åÄÙÅπ’±∞ÏÅÕ±Ω–π±•ù°–π•π—ïπÕ•—‰ÄÙÄ¿ÏÅÙ4(ÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ°Õ±Ω–πÕ…åÄòòÄÖ›Öπ–π°ÖÃ°Õ±Ω–πÕ…å§§ÅÕ±Ω–πÕ…åÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ…åÅΩòÅ›Öπ–§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ±•ù°—AΩΩ∞πÕΩµî†°Õ±Ω–§ÄÙ¯ÅÕ±Ω–πÕ…åÄÙÙÙÅÕ…å§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ±Ω–ÄÙÅ—°•Ãπ±•ù°—AΩΩ∞πÕ±•çî†¿∞Å±•µ•–§πô•πê†°Õ∞§ÄÙ¯ÄÖÕ∞πÕ…å§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖÕ±Ω–§Åâ…ïÖ¨Ï4(ÄÄÄÄÄÄÄÅÕ±Ω–πÕ…åÄÙÅÕ…åÏ4(ÄÄÄÄÄÄÄÅÕ±Ω–π±•ù°–π¡ΩÕ•—•Ω∏πÕï–°Õ…åπ‡∞ÅÕ…åπ‰∞ÅÕ…åπË§Ï4(ÄÄÄÄÄÄÄÅÕ±Ω–π±•ù°–πçΩ±Ω»πÕï—!ï‡°Õ…åπçΩ±Ω»§Ï4(ÄÄÄÄÄÄÄÅÕ±Ω–π±•ù°–πë•Õ—ÖπçîÄÙÅÕ…åπë•Õ—ÖπçîÏ4(ÄÄÄÄÄÄÄÅÕ±Ω–π±•ù°–πëïçÖ‰ÄÙÅÕ…åπëïçÖ‰Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å¨ÄÙÅ5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä‰§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ±Ω–ÅΩòÅ—°•Ãπ±•ù°—AΩΩ∞§ÅÏ4(ÄÄÄÄÄÅ±ï–Å—Ö…ùï–ÄÙÄ¿Ï4(ÄÄÄÄÄÅ•òÄ°Õ±Ω–πÕ…å§ÅÏ4(ÄÄÄÄÄÄÄÅ—Ö…ùï–ÄÙÅÕ±Ω–πÕ…åπ±•ù°–π•π—ïπÕ•—‰Ï4(ÄÄÄÄÄÄÄÅ•òÄ°Õ±Ω–πÕ…åπ—Ω…ç†§4(ÄÄÄÄÄÄÄÄÄÅ—Ö…ùï–Ä®ÙÄ¿∏‰»Ä¨Ä¿∏¿‘Ä®Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®ÄƒÃÄ¨ÅÕ±Ω–πÕ…åπ‡Ä®ÄÃ∏ƒ§Ä¨Ä¿∏¿ÃÄ®Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»‰Ä¨ÅÕ±Ω–πÕ…åπËÄ®Ä‘∏‹§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÕ±Ω–π±•ù°–π•π—ïπÕ•—‰Ä¨ÙÄ°—Ö…ùï–Ä¥ÅÕ±Ω–π±•ù°–π•π—ïπÕ•—‰§Ä®Å¨Ï4(ÄÄÄÄÄÅ•òÄ†ÖÕ±Ω–πÕ…åÄòòÅÕ±Ω–π±•ù°–π•π—ïπÕ•—‰ÄÄ¿∏¿»§ÅÕ±Ω–π±•ù°–π•π—ïπÕ•—‰ÄÙÄ¿Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‘ÃËÅIÖë•’Ãµ1Öëï∏Å’¥Åëï∏ÅM¡•ï±ï»∏Å=â©ï≠—îÅÖ◊}ï…°Ö±àÅëïÃ4(ÄÄÄÄººÅï•πùïÕ—ï±±—ï∏ÅIÖë•’ÃÅ›ï…ëï∏ÅÖâùïÕç°Ö±—ï–Ä°≠ï•∏Åiï•ç°πï∏∞Å≠ï•∏4(ÄÄÄÄººÅMç°Ö——ï∏µAÖÕÃ§∞Å=â©ï≠—îÅ•¥ÅIÖë•’ÃÅ±Öëï∏Åâï•¥Å1Ö’ôï∏Å•∏Å≠±ï•πï∏4(ÄÄÄÄººÅAΩ…—•Ωπï∏ÅπÖç†ÉäLÅªëç°Õ—îÅÈ’ï…Õ–∞Å£Ÿç°Õ—ïπÃÄ»–Å¡…ºÅQÖ≠–Ä°Ö±±î4(ÄÄÄÄººÄ¿∞ƒ»ÅÃ§∞ÅëÖµ•–Å≠ï•∏Åï•πÈï±πï»Å…ÖµîÅÖ±±ïÃÅÖ’òÅï•πµÖ∞Å°Ωç°±Öëï∏4(ÄÄÄÄººÅµ’ÕÃÄ°ALµ•πâÀÒç°î§∏Å9Öç†ÅQï±ï¡Ω…–ΩM—Ö…–Å›•…êÅëï»ÅUµ≠…ï•Ã4(ÄÄÄÄººÅÕΩôΩ…–Å≠Ωµ¡±ï—–Åùï±Öëï∏∏Åë•—Ω»Å’πêÅ%πÕ—ÖπÈï∏ËÅÖ±±ïÃÅÖ∏∏4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ—°•ÃπÕ—Ö—•ç’±±–ÄòòÅ—°•Ãπ…Öë•’Õ’±∞π±ïπù—†Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ—Ö—•ç’±±–ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏ƒ»Ï4(ÄÄÄÄÄÅçΩπÕ–Å•π%πÕ—ÖπçîÄÙÅ¡‡Ä¯Å%9MQ9}`ÅÒÅ¡ËÄ¯Äƒ¿¿¿ÏÄººÅM—’ôîÄ‘‘ËÅ9Ω…êΩ=Õ–ÅÕ•πêÅ=âï…›ï±–∞Å%πÕ—ÖπÈï∏Å·¯–¿¿¿4(ÄÄÄÄÄÅ•òÄ°—°•Ãπïë•—Ω…ç—•ŸîÅÒÅ•π%πÕ—Öπçî§ÅÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•Ãπ…Öë•’Õ’±∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°åπëï—Öç°ïêÄòòÅåπ¡Ö…ïπ–§ÅÏÅåπ¡Ö…ïπ–πÖëê°åπΩâ®§ÏÅåπëï—Öç°ïêÄÙÅôÖ±ÕîÏÅÙ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°åπç’±±ïêÄòòÄÖåπ›ÖÕ!•ëëï∏ÄòòÄÖåπΩâ®π’Õï…Ö—Ñπïë•—Ω…ï±ï—ïê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅåπΩâ®πŸ•Õ•â±îÄÙÅ—…’îÏÅåπç’±±ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ—°•Ãπ…Öë•’Õ1ÖÕ—`ÄÙÅ¡‡ÏÅ—°•Ãπ…Öë•’Õ1ÖÕ—hÄÙÅ¡ËÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…Öë•’ÃÄÙÅ—°•ÃπŸ•ï›Ö»ÅÒÅ5Ö—†πµÖ‡†ƒ»¿∞Å5Ö—†πµ•∏†–‡¿∞Å—°•ÃπÕ—Ö—îπÕï——•πùÃ¸π±ΩÖëIÖë•’ÃÄ¸¸ÄÃ¿¿§§Ï4(ÄÄÄÄÄÄÄÄººÅÿ‘∏Ã∏»ËÅMç°Ö——ï∏µ]ï…ôï»Åπ’»Å•¥ÅMç°Ö——ïπ…Öë•’ÃÄ°ÕΩπÕ–ÅQ…ÖŸï…ÕîÅ•¥Åï¡—†µAÖÕÃ§4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•Ãπ…Öë•’Õ’±∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¥ÄÙÅåπΩâ®ÅÖÃÅQ!Iπ5ïÕ†Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°¥π•Õ5ïÕ†ÄòòÅåπΩâ®π’Õï…Ö—Ñπ¡ï…ô5ï…ùïê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëêÄÙÅ5Ö—†π°Â¡Ω–°åπ‡Ä¥Å¡‡∞ÅåπËÄ¥Å¡Ë§Ä¥Ååπ»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å›Öπ–ÄÙÅëêÄÄ‰‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¥πçÖÕ—M°ÖëΩ‹ÄÑÙÙÅ›Öπ–ÄòòÅåπΩâ®π’Õï…Ö—Ñπ¡ï…ôÖÕ–ÄÑÙÙÅôÖ±Õî§Å¥πçÖÕ—M°ÖëΩ‹ÄÙÅ›Öπ–Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åëï—Ö•±IÖë•’ÃÄÙÅ5Ö—†πµÖ‡†‹¿∞Å…Öë•’ÃÄ®Ä¿∏‘‘§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å©’µ¡ïêÄÙÄÖ9’µâï»π•Õ•π•—î°—°•Ãπ…Öë•’Õ1ÖÕ—`§4(ÄÄÄÄÄÄÄÄÄÅÒÅ5Ö—†π°Â¡Ω–°¡‡Ä¥Å—°•Ãπ…Öë•’Õ1ÖÕ—`∞Å¡ËÄ¥Å—°•Ãπ…Öë•’Õ1ÖÕ—h§Ä¯Ä‰¿Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ…Öë•’Õ1ÖÕ—`ÄÙÅ¡‡ÏÅ—°•Ãπ…Öë•’Õ1ÖÕ—hÄÙÅ¡ËÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—Ω1ΩÖêËÅÏÅåËÅÏÅΩâ®ËÅQ!Iπ=â©ïç–ÕÏÅç’±±ïêËÅâΩΩ±ïÖ∏ÅÙÏÅêËÅπ’µâï»ÅımtÄÙÅmtÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅ—°•Ãπ…Öë•’Õ’±∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°åπ›ÖÕ!•ëëï∏ÅÒÅåπΩâ®π’Õï…Ö—Ñπïë•—Ω…ï±ï—ïê§ÅçΩπ—•π’îÏÄººÅ›Ö»ÅÖâÕ•ç°—±•ç†ÅÖ’ÃÄºÅ•¥Åë•—Ω»Åùï≥ŸÕç°–4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±•µ•–ÄÙÅåπëï—Ö•∞Ä¸Åëï—Ö•±IÖë•’ÃÄËÅ…Öë•’ÃÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ5Ö—†π°Â¡Ω–°åπ‡Ä¥Å¡‡∞ÅåπËÄ¥Å¡Ë§Ä¥Ååπ»Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°êÄ¯Å±•µ•–Ä¨Äƒ‡¿ÄòòÄÖåπëï—Öç°ïêÄòòÅåπΩâ®π¡Ö…ïπ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅÿ‘∏Ã∏ƒÅ°’π¨Åïπ—±Öëï∏ËÅÖ’ÃÅMÈïπïπù…Ö¡†Å±ΩïÕï∏∞ÅïΩµï—…•îÅâ±ï•â–4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅ•¥ÅI4µÖç°îÅô’ï»ÅÕç°πï±±ïÃÅ]•ïëï…ï•π°Öïπùï∏∞ÅQ…ÖŸï…ÕîΩ5Ö—…•‡Åïπ—ôÖï±±–∏4(ÄÄÄÄÄÄÄÄÄÄÄÅåπ¡Ö…ïπ–ÄÙÅåπΩâ®π¡Ö…ïπ–ÏÅåπΩâ®π¡Ö…ïπ–π…ïµΩŸî°åπΩâ®§ÏÅåπëï—Öç°ïêÄÙÅ—…’îÏÅåπç’±±ïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ†Öåπç’±±ïêÄòòÅêÄ¯Å±•µ•–Ä¨ÄÃ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅåπΩâ®πŸ•Õ•â±îÄÙÅôÖ±ÕîÏÅåπç’±±ïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°åπç’±±ïêÄòòÅêÄÅ±•µ•–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—Ω1ΩÖêπ¡’Õ†°ÏÅå∞ÅêÅÙ§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄººÅ;ëç°Õ—îÅÈ’ï…Õ–∞Å•∏ÅAΩ…—•Ωπï∏ÅπÖç°±Öëï∏Ä°Qï±ï¡Ω…–ËÅÖ±±ïÃÅÕΩôΩ…–§∏4(ÄÄÄÄÄÄÄÅ—Ω1ΩÖêπÕΩ…–†°Ñ∞Åà§ÄÙ¯ÅÑπêÄ¥Åàπê§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åâ’ëùï–ÄÙÅ©’µ¡ïêÄ¸Å—Ω1ΩÖêπ±ïπù—†ÄËÄ»–Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅ5Ö—†πµ•∏°â’ëùï–∞Å—Ω1ΩÖêπ±ïπù—†§ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅåÄÙÅ—Ω1ΩÖëm•tÑπåÅÖÃÅ—Â¡ïΩòÅ—°•Ãπ…Öë•’Õ’±±mπ’µâï…tÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°åπëï—Öç°ïêÄòòÅåπ¡Ö…ïπ–§ÅÏÅåπ¡Ö…ïπ–πÖëê°åπΩâ®§ÏÅåπëï—Öç°ïêÄÙÅôÖ±ÕîÏÅÙ4(ÄÄÄÄÄÄÄÄÄÅåπΩâ®πŸ•Õ•â±îÄÙÅ—…’îÏÅåπç’±±ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅÕ—Ö…–†§ÅÏ4(ÄÄÄÅ—°•Ãπç±Ωç≠PπÕ—Ö…–†§Ï4(ÄÄÄÅëïâ’ù1Ωú†âMQIPà∞ÅÅπù•πîÅùïÕ—Ö…—ï–∞ÅE’Ö±•”ë–ÙëÌ—°•ÃπÕ—Ö—îπÕï——•πùÃ¸π≈’Ö±•—‰Ä¸¸Äà¸âÙ∞ÅIïπëï…ï»µ•πÕ—ï±±’πúÙëÌ—°•Ãπ…ïπëï…ï…Mï——•πùıÄ§Ï4(ÄÄÄÄººÅM—’ôîÄ–¿ËÅM°Öëï»µ]Ö…µ’¿Å≠Ωµ¡±ï—–Å•∏Åëï»Å1Öëï¡°ÖÕîÄ°M—’ôîÄÃ‡4(ÄÄÄÄººÅﬂë…µ—îÅπ’»ÅπÖ°îÅ=â©ï≠—îÅ•¥Å!•π—ï…ù…’πê∞Åëï»ÅIïÕ–Å…’ç≠ï±—îÅâï•¥4(ÄÄÄÄººÅM•ç°—âÖ…›ï…ëï∏ÏÅM—’ôîÄÃ‹Å9ΩëîµIïπëï…ï»ÄÙÄÃ‡ÅÃÅΩµ¡•±î§∏4(ÄÄÄÅ•òÄ†Ö—°•Ãπïë•—Ω…¡¡5Ωëî§ÅÏ4(ÄÄÄÄÄÄººÅÿ–∏‡∏»ËÅ5ïªµ1ΩΩ¿ÅÕΩôΩ…–Ä°Ò°πîÅ…ïπëï…∏§∞Å]ï±—âÖ‘Å≥ë’ô–ÅÕ√ë—ï»4(ÄÄÄÄÄÄººÅ¡°ÖÕïπ›ï•ÕîÅëÖ°•π—ï»∞Å1Öëïâ•±ëÕç°•…¥ÅÈï•ù–Åïç°—îÅA°ÖÕï∏∏4(ÄÄÄÄÄÅ—°•Ãπ•π•—Iïπëï…ï»†§Ï4(ÄÄÄÄÄÅ•òÄ†Ö—°•Ãπë•Õ¡ΩÕïê§Å—°•Ãπ…’π1ΩΩ¿†§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅŸΩ•êÄ°ÖÕÂπåÄ†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å–ÄÙÅ¡ï…ôΩ…µÖπçîππΩ‹†§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄÃ‰ËÅ]ï±—âÖ‘µï°±ï»Åπ•ç°–ÅÖ±ÃÅ’π°Öπë±ïêÅ…ï©ïç—•Ω∏ÅÕç°±’ç≠ï∏ÉäL4(ÄÄÄÄÄÄººÅ1ΩΩ¿Å—…Ω—Èëï¥ÅÕ—Ö…—ï∏Ä°ï°±ï…â•±êÄ¨ÅIï—…‰Å•∏Åëï»Å¡¿§∞ÅÕ—Ö—–4(ÄÄÄÄÄÄººÅÕç°›Ö…Èï¥ÅM—Öπëâ•±êÅΩ°πîÅ©ïëîÅKÒç≠µï±ë’πú∏4(ÄÄÄÄÄÅ•òÄ°—°•Ãπâ’•±ëA…Ωµ•Õî§ÅÏ4(ÄÄÄÄÄÄÄÅ—…‰ÅÏÅÖ›Ö•–Å—°•Ãπâ’•±ëA…Ωµ•ÕîÏÅÙ4(ÄÄÄÄÄÄÄÅçÖ—ç†Ä°ï…»§ÅÏÅ—°•Ãπ›Ω…±ë1ΩÖë……Ω»ÄÙÅï…»Å•πÕ—ÖπçïΩòÅ……Ω»Ä¸Åï…»πµïÕÕÖùîÄËÅM—…•πú°ï…»§ÏÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅëïâ’ù1Ωú†â18à∞ÅÅ]ï±—âÖ‘µ]Ö…—ïÈï•–Å•∏ÅÕ—Ö…–†§ËÄëÌ5Ö—†π…Ω’πê°¡ï…ôΩ…µÖπçîππΩ‹†§Ä¥Å–•ıµÕÄ§Ï4(ÄÄÄÄÄÅ—°•Ãπ•π•—Iïπëï…ï»†§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ–¿ËÅ]Ö…µ’¿Å±•ïòÅÕç°Ω∏Å•∏Åëï»Å1Öëï¡°ÖÕîÄ°â’•±ë]Ω…±ëÕÂπå§∏4(ÄÄÄÄÄÄººÅ9’»ÅôÖ±±ÃÅëï»Å]ï±—âÖ‘ÅŸΩ…°ï»ÅÖâùïâ…Ωç°ï∏Å•Õ–∞Å°•ï»ÅπÖç°°Ω±ï∏ÉäL4(ÄÄÄÄÄÄººÅŸΩ»Åëï¥Åï…Õ—ï∏Å…Öµî∞Åπ•ç°–Åµï°»Å•¥Å!•π—ï…ù…’πê∏4(ÄÄÄÄÄÅ•òÄ†Ö—°•ÃπÕ°Öëï…]Ö…µ’¡ΩπîÄòòÄÖ—°•Ãπë•Õ¡ΩÕïê§ÅÖ›Ö•–Å—°•Ãπ›Ö…µ’¡M°Öëï…ÕΩµ¡±ï—î†§Ï4(ÄÄÄÄÄÅ•òÄ†Ö—°•Ãπë•Õ¡ΩÕïê§Å—°•Ãπ…’π1ΩΩ¿†§Ï4(ÄÄÄÅÙ§†§Ï4(ÄÅÙ4(4(ÄÄº®®ÅM—’ôîÄÃ‡ËÅIïπëï…ï»Å•Õ–ÅÕÂπç°…Ω∏Åâï…ï•–Ä°≠ï•∏Å•π•–†§Åµï°»§∏Ä®º4(ÄÅ¡…•ŸÖ—îÅ•π•—Iïπëï…ï»†§ËÅŸΩ•êÅÏ4(ÄÄÄÅ—°•Ãπ…ïπëï…ï…	Öç≠ïπêÄÙÄâ]ïâ0àÏ4(ÄÄÄÅ—°•Ãπ…ïπëï…ï…IïÖë‰ÄÙÅ—…’îÏ4(ÄÄÄÅ•òÄ†Ö—°•Ãπù¡’Iïπëï…ï…9Öµî§ÅÏ4(ÄÄÄÄÄÅ—…‰ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åù∞ÄÙÅ—°•Ãπ…ïπëï…ï»πùï—Ωπ—ï·–†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åï·–ÄÙÅù∞πùï—·—ïπÕ•Ω∏†â]	1}ëïâ’ù}…ïπëï…ï…}•πôºà§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπù¡’Iïπëï…ï…9ÖµîÄÙÅï·–Ä¸ÅM—…•πú°ù∞πùï—AÖ…Öµï—ï»°ï·–πU95M-}I9II}]	0§§ÄËÄààÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩô—›Ö…ïIïπëï…ï»ÄÙÄΩÕ›•ô—Õ°Öëï…ÒÕΩô—›Ö…ïÒ±±Ÿµ¡•¡îΩ§π—ïÕ–°—°•Ãπù¡’Iïπëï…ï…9Öµî§Ï4(ÄÄÄÄÄÅÙÅçÖ—ç†ÅÏÄº®Å9ÖµîÅΩ¡—•ΩπÖ∞Ä®ºÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅëïâ’ù1Ωú†âATà∞ÅÅ	Öç≠ïπêÅÖ≠—•ÿËÅ]ïâ0∞ÅATËÄëÌ—°•Ãπù¡’Iïπëï…ï…9ÖµîÅÒÄâ’πâï≠Öππ–âÙëÌ—°•ÃπÕΩô—›Ö…ïIïπëï…ï»Ä¸ÄàÉäLÅ]I9U9ËÅMΩô—›Ö…îµIïπëï…ï»ÑàÄËÄàâıÄ§Ï4(ÄÄÄÄººÅπ•ÕΩ—…Ω¡•îÄ¨ÅÕ—Ö…≠îµATµ…≠ïππ’πúÅµ•–Åïç°—ï¥Å	Öç≠ïπêΩ9Öµî∏4(ÄÄÄÅ—°•ÃπÖ¡¡±•ïëπ•ÕºÄÙÄ¥ƒÏ4(ÄÄÄÅ—°•ÃπÖ¡¡±ÂMï——•πùÃ†§Ï4(ÄÄÄÅ—°•Ãπ…ïÕ•Èî†§Ï4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ–¿ËÅM°Öëï»µ]Ö…µ’¿Å-=5A1QPÅ•∏Åëï»Å1Öëï¡°ÖÕî∏4(ÄÄÄ®ÅM—’ôîÄÃ‡Åﬂë…µ—îÅπ’»ÅIï¡ÀëÕïπ—Öπ—ï∏ÅπÖ°ï»Å=â©ï≠—îÄ†Ù»»¿Å¥∞ÅµÖ‡∏Äƒÿ¿§4(ÄÄÄ®Å•¥Å!•π—ï…ù…’πêÉäLÅÖ±±ïÃÅÖπëï…îÅ≠Ωµ¡•±•ï…—îÅâï•¥ÅM•ç°—âÖ…›ï…ëï∏4(ÄÄÄ®Ä°I’ç≠±ï»Åµ•——ï∏Å•¥ÅM¡•ï∞§∏Å)ï—È–Ë4(ÄÄÄ®Ä¥Å11ÅIïπëï…Öâ±ïÃÅëï»ÅMÈïπîÅï•πÕÖµµï±∏∞ÅÖ’ç†Å’πÕ•ç°—âÖ…îΩùïç’±±—îº4(ÄÄÄ®ÄÄÅôï…πîΩ%πÕ—ÖπÈï∏Ä°’πùïΩ∏∞ÅYΩ…Õç°Ö‘µÒ°πî∞Åë•—Ω»µ5Ö…≠ï»Éäò§∞4(ÄÄÄ®Ä¥ÅπÖç†ÅA…Ωù…Öµ¥µM•ùπÖ—’»Åëïë’¡±•È•ï…–Ä°ëï—ï…µ•π•Õ—•Õç†ÅÕΩ…—•ï…–§∞4(ÄÄÄ®Ä¥Å¡±’ÃÅÕÂπ—°ï—•Õç°îÅIï¡ÀëÕïπ—Öπ—ï∏ÅõÒ»Å1Ö’ôÈï•–µôôï≠—îΩë•—Ω»º4(ÄÄÄ®ÄÄÅAÖ±ï——î∞ÅëÖµ•–ÅÖ’ç†Åë•îÅ≠ï•πîÅπï’îÅYÖ…•Öπ—îÅÈ’»Å1Ö’ôÈï•–ÅÕ•πê∞4(ÄÄÄ®Ä¥Åç°’π≠›ï•ÕîÅçΩµ¡•±ïÕÂπåÄ°-!I}¡Ö…Ö±±ï±}Õ°Öëï…}çΩµ¡•±î§Åµ•–4(ÄÄÄ®ÄÄÅΩ…—Õç°…•—–ÅÖ’òÅëï¥Å1Öëïâ•±ëÕç°•…¥Ä¨Å1ΩúÅ©îÅ°’π¨∞4(ÄÄÄ®Ä¥ÅëÖπÖç†Åï•∏Äƒµ¡‡µMç•ÕÕΩ»µIïπëï»Åµ•–ÅMç°Ö——ïπ›ï…ôï»µ’µµ•ïÃ∞ÅëÖµ•–4(ÄÄÄ®ÄÄÅÖ’ç†Åë•îÅï¡—†¥ΩMç°Ö——ï∏µA…Ωù…ÖµµîÅÕç°Ω∏Å≠Ωµ¡•±•ï…–ÅÕ•πê4(ÄÄÄ®ÄÄÄ°çΩµ¡•±î†§ÅÖ±±ï•∏Å—’–ÅëÖÃÅπ•ç°–§∞4(ÄÄÄ®Ä¥Å1•ç°—ÖπÈÖ°∞Å≠ΩπÕ—Öπ–ËÅAΩΩ∞µ1•ç°—ï»Å•µµï»ÅÕ•ç°—âÖ»Ä°%π—ïπÕ•”ë–Ä¿4(ÄÄÄ®ÄÄÅÕ—Ö—–ÅŸ•Õ•â±îıôÖ±Õî§∞Å1Ö’ôÈï•–µ1•ç°—ï»ÅÕΩôΩ…–Å•∏Åëï∏ÅAΩΩ∞∏4(ÄÄÄ®ÄÄÉqâ…•ùîÅYÖ…•Öπ—ï∏µ]ïç°Õï∞Åπ’»Åâï§Åï·¡±•È•—ï¥ÅE’Ö±•”ë—Õ›ïç°Õï∞4(ÄÄÄ®ÄÄÄ°Mç°Ö——ï∏ÅÖ∏ΩÖ’Ã∞ÅAµQÂ¿§ÉäLÅëï»Å≠Ωµ¡•±•ï…–ÅëÖπ∏Åâï›’ÕÕ–Åπï‘∞4(ÄÄÄ®ÄÄÅÕ—Ö—–ÅÖ±±îÅE’Ö±•”ë—ÃµYÖ…•Öπ—ï∏ÅŸΩ…È’ﬂë…µï∏Ä£\–ÅA…Ωù…Öµµî§∏4(ÄÄÄ®Å±ΩçÖ±M—Ω…Öùîµ5Ö…≠ï»Ä°Yï…Õ•Ω∏≠E’Ö±•”ë–≠Mç°Ö——ï∏≠AΩΩ∞§ËÅù±ï•ç°î4(ÄÄÄ®ÅYï…Õ•Ω∏ÅÕç°Ω∏Å›Ö…¥ÄÙÅQ…ï•âï»µA…Ωù…ÖµµçÖç°îµYï…ëÖç°–∞ÅëÖπ∏ÅùÀ€}ï…î4(ÄÄÄ®Å°’π≠ÃÅ’πêÅ1ΩúÅÕÖù–ÅïÃÏÅ≠Ωµ¡•±•ï…–Å›•…êÅ—…Ω—Èëï¥Ä°]ïâ0µA…Ωù…Öµµî4(ÄÄÄ®ÉÒâï…±ïâï∏Å≠ï•πï∏ÅMï•—ï∏µ9ï’Õ—Ö…–∞Åπ’»Åëï»ÅQ…ï•âï»µÖç°îÅ°•±ô–§∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅÖÕÂπåÅ›Ö…µ’¡M°Öëï…ÕΩµ¡±ï—î†§ËÅA…Ωµ•ÕîÒŸΩ•ê¯ÅÏ4(ÄÄÄÅ•òÄ°—°•ÃπÕ°Öëï…]Ö…µ’¡ΩπîÅÒÅ—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Å–¿ÄÙÅ¡ï…ôΩ…µÖπçîππΩ‹†§Ï4(ÄÄÄÅçΩπÕ–Å≈’Ö±•—‰ÄÙÅ—°•ÃπÕ—Ö—îπÕï——•πùÃ¸π≈’Ö±•—‰Ä¸¸Äâ°Ωç†àÏ4(ÄÄÄÅçΩπÕ–ÅÕ°ÖëΩ›ÃÄÙÅ—°•Ãπ…ïπëï…ï»πÕ°ÖëΩ›5Ö¿πïπÖâ±ïêÄòòÅ—°•ÃπÕ’∏πçÖÕ—M°ÖëΩ‹Ï4(ÄÄÄÅçΩπÕ–ÅµÖ…≠ï…YÖ±’îÄÙÅÄëÌM!I}]I5UA}YIM%=9ıëÌ≈’Ö±•—ÂıëÌÕ°ÖëΩ›ÃÄ¸ÄƒÄËÄ¡ıëÌ—°•Ãπ±•ù°—AΩΩ∞π±ïπù—°ıÄÏ4(ÄÄÄÅ±ï–ÅµÖ…≠ï…	ïôΩ…îËÅÕ—…•πúÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÅ—…‰ÅÏÅµÖ…≠ï…	ïôΩ…îÄÙÅ›•πëΩ‹π±ΩçÖ±M—Ω…Öùîπùï—%—ï¥°M!I}]I5UA}5I-I}-d§ÏÅÙÅçÖ—ç†ÅÏÄº®ÅïùÖ∞Ä®ºÅÙ4(ÄÄÄÅçΩπÕ–ÅçÖç°ïYï…ëÖç°–ÄÙÅµÖ…≠ï…	ïôΩ…îÄÙÙÙÅµÖ…≠ï…YÖ±’îÏ4(ÄÄÄÅ—…‰ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ö—°•Ãπ¡ï…ôIïÖë‰§Å—°•Ãπ¡ï…ô%π•–†§ÏÄººÅAΩΩ∞µ1•ç°—ï»Å∑ÒÕÕï∏ÅÕ—ï°ï∏4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ±Ω–ÅΩòÅ—°•Ãπ±•ù°—AΩΩ∞§ÅÕ±Ω–π±•ù°–πŸ•Õ•â±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ—Â¡îÅIï¿ÄÙÅÏ4(ÄÄÄÄÄÄÄÅΩâ®ËÅQ!Iπ=â©ïç–ÕÏÅµÖ–ËÅQ!Iπ5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÄÄÅçÖÕ–ËÅâΩΩ±ïÖ∏ÏÅ…ïçï•ŸîËÅâΩΩ±ïÖ∏ÏÅÕ•úËÅÕ—…•πúÏ4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅçΩπÕ–Å°ÖÕ†ÄÙÄ°—ï·–ËÅÕ—…•πú§ËÅÕ—…•πúÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ±ï–Å†ÄÙÄ‘Ã‡ƒÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅ—ï·–π±ïπù—†ÏÅ§¨¨§Å†ÄÙÄ†°†ÄÄ‘§Ä¨Å†Ä¨Å—ï·–πç°Ö…Ωëï–°§§§ÅÄ¿Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ä°†Ä¯¯¯Ä¿§π—ΩM—…•πú†Ãÿ§Ï4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕ•ùπÖ—’…îÄÙÄ°Ωâ®ËÅQ!Iπ=â©ïç–Õ∞ÅµÖ–ËÅQ!Iπ5Ö—ï…•Ö∞∞Å…ïçï•ŸîËÅâΩΩ±ïÖ∏§ËÅÕ—…•πúÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅΩâ®ÅÖÃÅQ!Iπ5ïÕ†Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅùïºÄÙÅµïÕ†πùïΩµï—…‰ÅÖÃÅQ!Iπ	’ôôï…ïΩµï—…‰ÅÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖ——…ÃÄÙÅùïºÄ¸Å=â©ïç–π≠ïÂÃ°ùïºπÖ——…•â’—ïÃ§πÕΩ…–†§π©Ω•∏†à∞à§ÄËÄààÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµΩ…¡°ÃÄÙÅùïº¸πµΩ…¡°——…•â’—ïÃÄ¸Å=â©ïç–π≠ïÂÃ°ùïºπµΩ…¡°——…•â’—ïÃ§πÕΩ…–†§π©Ω•∏†à∞à§ÄËÄààÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¥ÄÙÅµÖ–ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞ÄòÅIïçΩ…êÒÕ—…•πú∞Å’π≠πΩ›∏¯Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ±Ω—ÃÄÙÅl4(ÄÄÄÄÄÄÄÄÄÄâµÖ¿à∞ÄâπΩ…µÖ±5Ö¿à∞Äâ…Ω’ù°πïÕÕ5Ö¿à∞Äâµï—Ö±πïÕÕ5Ö¿à∞Äâïµ•ÕÕ•Ÿï5Ö¿à∞4(ÄÄÄÄÄÄÄÄÄÄâÖΩ5Ö¿à∞ÄâÖ±¡°Ö5Ö¿à∞Äââ’µ¡5Ö¿à∞Äâ±•ù°—5Ö¿à∞ÄâïπŸ5Ö¿à∞4(ÄÄÄÄÄÄÄÄÄÄâë•Õ¡±Öçïµïπ—5Ö¿à∞Äâç±ïÖ…çΩÖ—5Ö¿à∞Äâç±ïÖ…çΩÖ—9Ω…µÖ±5Ö¿à∞4(ÄÄÄÄÄÄÄÄÄÄâÕ°ïïπΩ±Ω…5Ö¿à∞ÄâÕ°ïïπIΩ’ù°πïÕÕ5Ö¿à∞Äâ—…ÖπÕµ•ÕÕ•Ωπ5Ö¿à∞4(ÄÄÄÄÄÄÄÄÄÄâ—°•ç≠πïÕÕ5Ö¿à∞ÄâÕ¡ïç’±Ö…5Ö¿à∞ÄâÕ¡ïç’±Ö…Ω±Ω…5Ö¿à∞Äâ•…•ëïÕçïπçï5Ö¿à∞4(ÄÄÄÄÄÄÄÅtπô•±—ï»†°Õ±Ω–§ÄÙ¯ÄÑÖµmÕ±Ω—t§π©Ω•∏†à∞à§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åëïô•πïÃÄÙÄ°µÖ–ÅÖÃÅÖπ‰§πëïô•πïÃ4(ÄÄÄÄÄÄÄÄÄÄ¸Å=â©ïç–πïπ—…•ïÃ†°µÖ–ÅÖÃÅÖπ‰§πëïô•πïÃ§πÕΩ…–†°mÖt∞Åmât§ÄÙ¯Ä°ÑÄÅàÄ¸Ä¥ƒÄËÄƒ§§4(ÄÄÄÄÄÄÄÄÄÄÄÄπµÖ¿†°m¨∞ÅŸt§ÄÙ¯ÅÄëÌ≠ÙÙëÌM—…•πú°ÿ•ıÄ§π©Ω•∏†à∞à§4(ÄÄÄÄÄÄÄÄÄÄËÄààÏ4(ÄÄÄÄÄÄÄÅ±ï–ÅçÖç°ï-ï‰ÄÙÄààÏ4(ÄÄÄÄÄÄÄÅ—…‰ÅÏÅçÖç°ï-ï‰ÄÙÅµÖ–πç’Õ—ΩµA…Ωù…ÖµÖç°ï-ï‰†§ÏÅÙÅçÖ—ç†ÅÏÅçÖç°ï-ï‰ÄÙÄà¸àÏÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ°Öëï»ÄÙÅµÖ–ÅÖÃÅQ!IπM°Öëï…5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ°Öëï…!ÖÕ†ÄÙÅÕ°Öëï»π•ÕM°Öëï…5Ö—ï…•Ö∞4(ÄÄÄÄÄÄÄÄÄÄ¸Å°ÖÕ†°ÄëÌÕ°Öëï»πŸï…—ï·M°Öëï…ıq∏ëÌÕ°Öëï»πô…Öùµïπ—M°Öëï…ıÄ§4(ÄÄÄÄÄÄÄÄÄÄËÄààÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡°ÂÃÄÙÅµÖ–ÅÖÃÅQ!Iπ5ïÕ°A°ÂÕ•çÖ±5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ål4(ÄÄÄÄÄÄÄÄÄÅµÖ–π—Â¡î∞4(ÄÄÄÄÄÄÄÄÄÄ°Ωâ®ÅÖÃÅQ!Iπ%πÕ—Öπçïë5ïÕ†§π•Õ%πÕ—Öπçïë5ïÕ†Ä¸Äâ•πÕ–àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÄ°Ωâ®ÅÖÃÅQ!Iπ%πÕ—Öπçïë5ïÕ†§π•Õ%πÕ—Öπçïë5ïÕ†ÄòòÄ°Ωâ®ÅÖÃÅQ!Iπ%πÕ—Öπçïë5ïÕ†§π•πÕ—ÖπçïΩ±Ω»Ä¸Äâ•πÕ—Ω∞àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÄ°Ωâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•ÕM≠•ππïë5ïÕ†¸ËÅâΩΩ±ïÖ∏ÅÙ§π•ÕM≠•ππïë5ïÕ†Ä¸ÄâÕ≠•∏àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÄ°Ωâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•ÕAΩ•π—Ã¸ËÅâΩΩ±ïÖ∏ÅÙ§π•ÕAΩ•π—ÃÄ¸Äâ¡—ÃàÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÄ°Ωâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•ÕM¡…•—î¸ËÅâΩΩ±ïÖ∏ÅÙ§π•ÕM¡…•—îÄ¸ÄâÕ¡»àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÄ°Ωâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•Õ1•πî¸ËÅâΩΩ±ïÖ∏ÅÙ§π•Õ1•πîÄ¸Äâ±•πîàÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅÖ——…Ã∞ÅµΩ…¡°Ã∞ÅÕ±Ω—Ã∞Åëïô•πïÃ∞Å°ÖÕ†°çÖç°ï-ï‰§∞ÅÕ°Öëï…!ÖÕ†∞4(ÄÄÄÄÄÄÄÄÄÅ¥πŸï…—ï·Ω±Ω…ÃÄ¸ÄâŸåàÄËÄàà∞Å¥πô±Ö—M°Öë•πúÄ¸Äâô±Ö–àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅµÖ–πÕ•ëî∞Ä°¥πÖ±¡°ÖQïÕ–Ä¸¸Ä¿§Ä¯Ä¿Ä¸ÄâÖQïÕ–àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅ¥πôΩúÄ¸ÄâôΩúàÄËÄàà∞ÅµÖ–π—Ωπï5Ö¡¡ïêÄ¸Äâ—ΩπîàÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅ¥πë•—°ï…•πúÄ¸Äâë•—†àÄËÄàà∞Å¥π›•…ïô…ÖµîÄ¸Äâ›•…îàÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅM—…•πú°¥πÕ°ÖëΩ›M•ëîÄ¸¸Äàà§∞Å…ïçï•ŸîÄ¸Äâ…ïçÿàÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅÕ°Öëï»π•ÕM°Öëï…5Ö—ï…•Ö∞ÄòòÅÕ°Öëï»π±•ù°—ÃÄ¸Äâ±•ù°—ÃàÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅ¡°ÂÃπ•Õ5ïÕ°A°ÂÕ•çÖ±5Ö—ï…•Ö∞ÄòòÅ¡°ÂÃπç±ïÖ…çΩÖ–Ä¯Ä¿Ä¸ÄâçΩÖ–àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅ¡°ÂÃπ•Õ5ïÕ°A°ÂÕ•çÖ±5Ö—ï…•Ö∞ÄòòÅ¡°ÂÃπ—…ÖπÕµ•ÕÕ•Ω∏Ä¯Ä¿Ä¸Äâ—…ÖπÃàÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅ¡°ÂÃπ•Õ5ïÕ°A°ÂÕ•çÖ±5Ö—ï…•Ö∞ÄòòÅ¡°ÂÃπÕ°ïï∏Ä¯Ä¿Ä¸ÄâÕ°ïï∏àÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÄ°µÖ–ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞§π•ÕAΩ•π—Õ5Ö—ï…•Ö∞4(ÄÄÄÄÄÄÄÄÄÄÄÄòòÄ°µÖ–ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞§πÕ•Èï——ïπ’Ö—•Ω∏Ä¸ÄâÕ•Èï—–àÄËÄàà∞4(ÄÄÄÄÄÄÄÅtπ©Ω•∏†âà§Ï4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâÂM•úÄÙÅπï‹Å5Ö¿ÒÕ—…•πú∞ÅIï¿¯†§Ï4(ÄÄÄÄÄÅ±ï–ÅµÖ—ï…•Ö±Ω’π–ÄÙÄ¿Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖëëIï¿ÄÙÄ°Ωâ®ËÅQ!Iπ=â©ïç–Õ∞ÅµÖ–ËÅQ!Iπ5Ö—ï…•Ö∞∞ÅçÖÕ–ËÅâΩΩ±ïÖ∏∞Å…ïçï•ŸîËÅâΩΩ±ïÖ∏§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅµÖ—ï…•Ö±Ω’π–¨¨Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•úÄÙÅÕ•ùπÖ—’…î°Ωâ®∞ÅµÖ–∞Å…ïçï•Ÿî§Ï4(ÄÄÄÄÄÄÄÅ•òÄ†ÖâÂM•úπ°ÖÃ°Õ•ú§§ÅâÂM•úπÕï–°Õ•ú∞ÅÏÅΩâ®∞ÅµÖ–∞ÅçÖÕ–∞Å…ïçï•Ÿî∞ÅÕ•úÅÙ§Ï4(ÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ°çÖÕ–§ÅâÂM•úπùï–°Õ•ú§ÑπçÖÕ–ÄÙÅ—…’îÏÄººÅï¡—†µYÖ…•Öπ—îÅµ•—πï°µï∏4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄººÄƒ§Å-Ωµ¡±ï——îÅMÈïπî∞ÅΩ°πîÅM•ç°—âÖ…≠ï•—Ã¥Ω•Õ—ÖπÈô•±—ï»∏4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅºÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•Õ5ïÕ†¸ËÅâΩΩ±ïÖ∏ÏÅ•ÕM¡…•—î¸ËÅâΩΩ±ïÖ∏ÏÅ•ÕAΩ•π—Ã¸ËÅâΩΩ±ïÖ∏ÏÅ•Õ1•πî¸ËÅâΩΩ±ïÖ∏Ï4(ÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄÄÅ•òÄ†Ñ°»π•Õ5ïÕ†ÅÒÅ»π•ÕM¡…•—îÅÒÅ»π•ÕAΩ•π—ÃÅÒÅ»π•Õ1•πî§§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅºÅÖÃÅQ!Iπ5ïÕ†Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµÖ—ÃÄÙÅ……Ö‰π•Õ……Ö‰°µïÕ†πµÖ—ï…•Ö∞§Ä¸ÅµïÕ†πµÖ—ï…•Ö∞ÄËÅµïÕ†πµÖ—ï…•Ö∞Ä¸ÅmµïÕ†πµÖ—ï…•Ö±tÄËÅmtÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅµÖ–ÅΩòÅµÖ—Ã§Å•òÄ°µÖ–§ÅÖëëIï¿°º∞ÅµÖ–∞ÄÑÖµïÕ†πçÖÕ—M°ÖëΩ‹∞ÄÑÖµïÕ†π…ïçï•ŸïM°ÖëΩ‹§Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄººÄ»§Å1Ö’ôÈï•–µôôï≠—îΩë•—Ω»ΩAÖ±ï——îËÅù±ï•ç°îÅ5Ö—ï…•Ö∞µ	Ö’Ö…—ï∏4(ÄÄÄÄÄÄººÄÄÄÅ›•îÅâ’…Õ–†§Ω…•πú†§Ω1ΩΩ–Ωë•—Ω»µY•ËΩI•πùîΩAÖ±ï——î∞ÅëÖµ•–Å•°»4(ÄÄÄÄÄÄººÄÄÄÅï…Õ—ïÃÅ’ô—…ï—ï∏Å•¥ÅM¡•ï∞Å≠ï•πîÅπï’îÅYÖ…•Öπ—îÅ≠Ωµ¡•±•ï…–∏4(ÄÄÄÄÄÄººÄÄÄÄ°9ÖµïπÕÕç°•±ëï»∞Å]ïúµ-±Ωπî∞Åïùπï»µ±ÖÕ†Å—ï•±ï∏ÅÕ•ç†Åë•î4(ÄÄÄÄÄÄººÄÄÄÅA…Ωù…ÖµµîÅŸΩ…°Öπëïπï»Å5Ö—ï…•Ö±•ï∏ÉäLÅπ’»ÅUπ•ôΩ…µÃÉëπëï…∏ÅÕ•ç†∏§4(ÄÄÄÄÄÅçΩπÕ–Å’π•—	Ω‡ÄÙÅπï‹ÅQ!Iπ	Ω·ïΩµï—…‰†ƒ∞Äƒ∞Äƒ§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕÂπ—†ÄÙÄ°Ωâ®ËÅQ!Iπ=â©ïç–Õ∞ÅçÖÕ–ÄÙÅôÖ±Õî∞Å…ïçï•ŸîÄÙÅôÖ±Õî§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅΩâ®ÅÖÃÅQ!Iπ5ïÕ†Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµÖ—ÃÄÙÅ……Ö‰π•Õ……Ö‰°µïÕ†πµÖ—ï…•Ö∞§Ä¸ÅµïÕ†πµÖ—ï…•Ö∞ÄËÅmµïÕ†πµÖ—ï…•Ö±tÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅµÖ–ÅΩòÅµÖ—Ã§Å•òÄ°µÖ–§ÅÖëëIï¿°Ωâ®∞ÅµÖ–∞ÅçÖÕ–∞Å…ïçï•Ÿî§Ï4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅÕÂπ—†°πï‹ÅQ!IπAΩ•π—Ã°’π•—	Ω‡∞Åπï‹ÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅÕ•ÈîËÄ¿∏»»∞ÅµÖ¿ËÅ—°•ÃπÕΩô—M¡…•—î†§∞Å—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞Åëï¡—°]…•—îËÅôÖ±Õî∞4(ÄÄÄÄÄÅÙ§§§ÏÄººÅâ’…Õ–†§4(ÄÄÄÄÄÅÕÂπ—†°πï‹ÅQ!Iπ5ïÕ†°’π•—	Ω‡∞Åπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅ—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏‡‘∞ÅÕ•ëîËÅQ!IπΩ’â±ïM•ëî∞Åëï¡—°]…•—îËÅôÖ±Õî∞4(ÄÄÄÄÄÅÙ§§§ÏÄººÅ…•πú†§4(ÄÄÄÄÄÅÕÂπ—†°πï‹ÅQ!Iπ5ïÕ†°’π•—	Ω‡∞Åπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅ—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏Ã–∞Åâ±ïπë•πúËÅQ!Iπëë•—•Ÿï	±ïπë•πú∞4(ÄÄÄÄÄÄÄÅëï¡—°]…•—îËÅôÖ±Õî∞ÅÕ•ëîËÅQ!IπΩ’â±ïM•ëî∞4(ÄÄÄÄÄÅÙ§§§ÏÄººÅ1ΩΩ–µM—…Ö°∞4(ÄÄÄÄÄÅÕÂπ—†°πï‹ÅQ!Iπ5ïÕ†°’π•—	Ω‡∞Åπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅïµ•ÕÕ•ŸîËÄ¡·ôôà‹—ê∞Åïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ËÄƒ∏Ã‘∞Å…Ω’ù°πïÕÃËÄ¿∏»‘∞4(ÄÄÄÄÄÅÙ§§∞ÅôÖ±Õî∞Å—…’î§ÏÄººÅ1ΩΩ–µ%çΩ∏ÄºÅMç°…ï•∏µ-…•Õ—Ö±∞ÄºÅAÖ±ï——îµµ•ÕÕ•Ÿî4(ÄÄÄÄÄÅÕÂπ—†°πï‹ÅQ!Iπ5ïÕ†°’π•—	Ω‡∞Åπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅ—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏‡»∞Å…Ω’ù°πïÕÃËÄ¿∏ƒ‘∞4(ÄÄÄÄÄÅÙ§§∞ÅôÖ±Õî∞Å—…’î§ÏÄººÅAÖ±ï——îµQï•ç†4(ÄÄÄÄÄÅÕÂπ—†°πï‹ÅQ!Iπ5ïÕ†°’π•—	Ω‡∞Åπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅ—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏‰∞ÅÕ•ëîËÅQ!IπΩ’â±ïM•ëî∞Åëï¡—°QïÕ–ËÅôÖ±Õî∞4(ÄÄÄÄÄÅÙ§§§ÏÄººÅë•—Ω»µI•πùîΩ5Ö…≠ï»4(ÄÄÄÄÄÅÕÂπ—†°πï‹ÅQ!Iπ1•πî°’π•—	Ω‡∞Åπï‹ÅQ!Iπ1•πï	ÖÕ•ç5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÅ—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏‰∞Åëï¡—°QïÕ–ËÅôÖ±Õî∞4(ÄÄÄÄÄÅÙ§§§ÏÄººÅë•—Ω»µ]ïúµ1•π•ï∏4(ÄÄÄÄÄÅÏÄººÅë•—Ω»µΩ±±•ëï»µY•ËËÅ%πÕ—Öπçïë5ïÕ†Ä¨Å%πÕ—ÖπÈôÖ…âï∏4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅŸ•ËÄÙÅπï‹ÅQ!Iπ%πÕ—Öπçïë5ïÕ†°’π•—	Ω‡∞Åπï‹ÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞°Ï4(ÄÄÄÄÄÄÄÄÄÅ—…ÖπÕ¡Ö…ïπ–ËÅ—…’î∞ÅΩ¡Öç•—‰ËÄ¿∏»ÿ∞Åëï¡—°]…•—îËÅôÖ±Õî∞Åëï¡—°QïÕ–ËÅôÖ±Õî∞4(ÄÄÄÄÄÄÄÅÙ§∞Äƒ§Ï4(ÄÄÄÄÄÄÄÅŸ•ËπÕï—Ω±Ω…–†¿∞Åπï‹ÅQ!IπΩ±Ω»†¡·î‘Ã‰Ã‘§§Ï4(ÄÄÄÄÄÄÄÅÕÂπ—†°Ÿ•Ë§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Å…ï¡ÃÄÙÅl∏∏πâÂM•úπŸÖ±’ïÃ†•tπÕΩ…–†°Ñ∞Åà§ÄÙ¯Ä°ÑπÕ•úÄÅàπÕ•úÄ¸Ä¥ƒÄËÅÑπÕ•úÄ¯ÅàπÕ•úÄ¸ÄƒÄËÄ¿§§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡…Ωù…Öµµï	ïôΩ…îÄÙÅ—°•Ãπ…ïπëï…ï»π•πôºπ¡…Ωù…ÖµÃ¸π±ïπù—†Ä¸¸Ä¿Ï4(ÄÄÄÄÄÅëïâ’ù1Ωú†â18à∞4(ÄÄÄÄÄÄÄÅÅM°Öëï»µ]Ö…µ’¿Å≠Ωµ¡±ï—–ËÄëÌµÖ—ï…•Ö±Ω’π—ÙÅ5Ö—ï…•Ö±•ï∏Ä¥¯ÄëÌ…ï¡Ãπ±ïπù—°ÙÅA…Ωù…Öµ¥µIï¡ÀëÕïπ—Öπ—ï∏∞ÅÄ4(ÄÄÄÄÄÄÄÄ¨ÅÅE’Ö±•”ë–ÙëÌ≈’Ö±•—ÂÙÅMç°Ö——ï∏ÙëÌÕ°ÖëΩ›ÃÄ¸ÄâÖ∏àÄËÄâÖ’ÃâÙÅAΩΩ±1•ç°—ï»ÙëÌ—°•Ãπ±•ù°—AΩΩ∞π±ïπù—°ÙÅÄ4(ÄÄÄÄÄÄÄÄ¨ÅÅYï…Õ•Ω∏ÙëÌM!I}]I5UA}YIM%=9ÙÅÖç°îµYï…ëÖç°–ÙëÌçÖç°ïYï…ëÖç°–Ä¸Äâ)Ä°5Ö…≠ï»Åù±ï•ç†∞ÅQ…ï•âï»µÖç°îÅï…›Ö…—ï–∞Åù…ø}îÅ°’π≠Ã§àÄËÄâπï•∏Ä°≠Ö±–§âıÄ§Ï4(ÄÄÄÄÄÅçΩπÕ–Åë’µµÂ=òÄÙÄ°…ï¿ËÅIï¿§ËÅQ!Iπ=â©ïç–ÕÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ…åÄÙÅ…ï¿πΩâ®ÅÖÃÅQ!Iπ5ïÕ†Ï4(ÄÄÄÄÄÄÄÅ±ï–Åë’µµ‰ËÅQ!Iπ=â©ïç–ÕÏ4(ÄÄÄÄÄÄÄÅ•òÄ†°…ï¿πΩâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•ÕM¡…•—î¸ËÅâΩΩ±ïÖ∏ÅÙ§π•ÕM¡…•—î§4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰ÄÙÅπï‹ÅQ!IπM¡…•—î°…ï¿πµÖ–ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§Ï4(ÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ†°…ï¿πΩâ®ÅÖÃÅQ!Iπ%πÕ—Öπçïë5ïÕ†§π•Õ%πÕ—Öπçïë5ïÕ†§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å•πÕ–ÄÙÅπï‹ÅQ!Iπ%πÕ—Öπçïë5ïÕ†°Õ…åπùïΩµï—…‰∞Å…ï¿πµÖ–∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†°…ï¿πΩâ®ÅÖÃÅQ!Iπ%πÕ—Öπçïë5ïÕ†§π•πÕ—ÖπçïΩ±Ω»§4(ÄÄÄÄÄÄÄÄÄÄÄÅ•πÕ–πÕï—Ω±Ω…–†¿∞Åπï‹ÅQ!IπΩ±Ω»†¡·ôôôôôò§§Ï4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰ÄÙÅ•πÕ–Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ†°…ï¿πΩâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•ÕM≠•ππïë5ïÕ†¸ËÅâΩΩ±ïÖ∏ÅÙ§π•ÕM≠•ππïë5ïÕ†§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ≠•ππïêÄÙÅπï‹ÅQ!IπM≠•ππïë5ïÕ†°Õ…åπùïΩµï—…‰∞Å…ï¿πµÖ–§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ≠ï±ï—Ω∏ÄÙÄ°…ï¿πΩâ®ÅÖÃÅQ!IπM≠•ππïë5ïÕ†§πÕ≠ï±ï—Ω∏Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°Õ≠ï±ï—Ω∏§ÅÕ≠•ππïêπâ•πê°Õ≠ï±ï—Ω∏§Ï4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰ÄÙÅÕ≠•ππïêÏ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ†°…ï¿πΩâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•ÕAΩ•π—Ã¸ËÅâΩΩ±ïÖ∏ÅÙ§π•ÕAΩ•π—Ã§4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰ÄÙÅπï‹ÅQ!IπAΩ•π—Ã°Õ…åπùïΩµï—…‰∞Å…ï¿πµÖ–ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞§Ï4(ÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ†°…ï¿πΩâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•Õ1•πî¸ËÅâΩΩ±ïÖ∏ÅÙ§π•Õ1•πî§4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰ÄÙÅπï‹ÅQ!Iπ1•πî°Õ…åπùïΩµï—…‰∞Å…ï¿πµÖ–ÅÖÃÅQ!Iπ1•πï	ÖÕ•ç5Ö—ï…•Ö∞§Ï4(ÄÄÄÄÄÄÄÅï±Õî4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰ÄÙÅπï‹ÅQ!Iπ5ïÕ†°Õ…åπùïΩµï—…‰∞Å…ï¿πµÖ–§Ï4(ÄÄÄÄÄÄÄÅë’µµ‰πçÖÕ—M°ÖëΩ‹ÄÙÅ…ï¿πçÖÕ–Ï4(ÄÄÄÄÄÄÄÅë’µµ‰π…ïçï•ŸïM°ÖëΩ‹ÄÙÅ…ï¿π…ïçï•ŸîÏ4(ÄÄÄÄÄÄÄÅë’µµ‰πô…’Õ—’µ’±±ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÅ…ï—’…∏Åë’µµ‰Ï4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄººÄÃ§Å°’π≠›ï•ÕîÅ≠Ωµ¡•±•ï…ï∏∞ÅΩ…—Õç°…•—–ÅÖ’òÅëï¥Å1Öëïâ•±ëÕç°•…¥∏4(ÄÄÄÄÄÅçΩπÕ–Å!U9,ÄÙÅçÖç°ïYï…ëÖç°–Ä¸Ä–‡ÄËÄƒÿÏ4(ÄÄÄÄÄÅ±ï–ÅëΩπîÄÙÄ¿Ï4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅ…ï¡Ãπ±ïπù—†ÏÅ§Ä¨ÙÅ!U9,§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åç°’π≠P¿ÄÙÅ¡ï…ôΩ…µÖπçîππΩ‹†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å›Ö…¥ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å…ï¿ÅΩòÅ…ï¡ÃπÕ±•çî°§∞Å§Ä¨Å!U9,§§Å›Ö…¥πÖëê°ë’µµÂ=ò°…ï¿§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—Â¡ïΩòÅ—°•Ãπ…ïπëï…ï»πçΩµ¡•±ïÕÂπåÄÙÙÙÄâô’πç—•Ω∏à§4(ÄÄÄÄÄÄÄÄÄÅÖ›Ö•–Å—°•Ãπ…ïπëï…ï»πçΩµ¡•±ïÕÂπå°›Ö…¥∞Å—°•ÃπçÖµï…Ñ∞Å—°•ÃπÕçïπî§Ï4(ÄÄÄÄÄÄÄÅï±Õî4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»πçΩµ¡•±î°›Ö…¥∞Å—°•ÃπçÖµï…Ñ∞Å—°•ÃπÕçïπî§Ï4(ÄÄÄÄÄÄÄÅëΩπîÄÙÅ5Ö—†πµ•∏°…ï¡Ãπ±ïπù—†∞Å§Ä¨Å!U9,§Ï4(ÄÄÄÄÄÄÄÅ±ΩÖëA…Ωù…ïÕÃ†‰‰∞ÅÅM°Öëï»Å›ï…ëï∏Åï•πµÖ±•úÅŸΩ…âï…ï•—ï–Ä†ëÌëΩπïÙºëÌ…ï¡Ãπ±ïπù—°Ù•Ä§Ï4(ÄÄÄÄÄÄÄÅëïâ’ù1Ωú†â18à∞4(ÄÄÄÄÄÄÄÄÄÅÅM°Öëï»µ]Ö…µ’¿ÄëÌëΩπïÙºëÌ…ï¡Ãπ±ïπù—°ÙÄ†ëÌ5Ö—†π…Ω’πê°ëΩπîÄºÅ…ï¡Ãπ±ïπù—†Ä®Äƒ¿¿•Ùî§ÅÄ4(ÄÄÄÄÄÄÄÄÄÄ¨ÅÅ°’π¨ÙëÌ5Ö—†π…Ω’πê°¡ï…ôΩ…µÖπçîππΩ‹†§Ä¥Åç°’π≠P¿•ıµÃÅA…Ωù…ÖµµîÙëÌ—°•Ãπ…ïπëï…ï»π•πôºπ¡…Ωù…ÖµÃ¸π±ïπù—†Ä¸¸Ä¡ıÄ§Ï4(ÄÄÄÄÄÄÄÄººÅ1ÖëïâÖ±≠ï∏ÅµÖ±ï∏Å±ÖÕÕï∏∞Å≠ï•∏ÅÖ’ï»µ	±Ωç¨Ä°ÿ–∏‡∏ÃËÅÕï—Q•µïΩ’–4(ÄÄÄÄÄÄÄÄººÅÕ—Ö—–Å…∞ÄÕµIïπëï»Å•Õ–Åﬂë°…ïπêÅëïÃÅ1ÖëïπÃÅ¡Ö’Õ•ï…–§∏4(ÄÄÄÄÄÄÄÅÖ›Ö•–Åπï‹ÅA…Ωµ•ÕîÒŸΩ•ê¯†°»§ÄÙ¯ÅÕï—Q•µïΩ’–°»∞Ä¿§§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÄ–§Åï¡—†¥ΩMç°Ö——ï∏µA…Ωù…ÖµµîËÅçΩµ¡•±î†§Åï…Èï’ù–ÅÕ•îÅπ•ç°–∏4(ÄÄÄÄÄÄººÄÄÄÅ•∏ÅIïπëï»Åµ•–Äƒµ¡‡µMç•ÕÕΩ»Å’πêÅÖ±±ï∏Å]ï…ôï»µ’µµ•ïÃÅÖ∏Åëï»4(ÄÄÄÄÄÄººÄÄÄÅM¡•ï±ï…¡ΩÕ•—•Ω∏Ä°•¥ÅMç°Ö——ï∏µ…’Õ—’¥§Å≠Ωµ¡•±•ï…–ÅÕ•îÅï•πµÖ±•ú∏4(ÄÄÄÄÄÅ•òÄ°Õ°ÖëΩ›Ã§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åëï¡—°P¿ÄÙÅ¡ï…ôΩ…µÖπçîππΩ‹†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åëï¡—°…Ω’¿ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å…ï¿ÅΩòÅ…ï¡Ã§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†Ö…ï¿πçÖÕ–§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†Ñ°…ï¿πΩâ®ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•Õ5ïÕ†¸ËÅâΩΩ±ïÖ∏ÅÙ§π•Õ5ïÕ†§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë’µµ‰ÄÙÅë’µµÂ=ò°…ï¿§Ï4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰π¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Å¿π‰Ä¨Äƒ∞Å¿πË§Ï4(ÄÄÄÄÄÄÄÄÄÅë’µµ‰πÕçÖ±îπÕï—MçÖ±Ö»†¿∏¿»§Ï4(ÄÄÄÄÄÄÄÄÄÅëï¡—°…Ω’¿πÖëê°ë’µµ‰§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ’πAΩÃÄÙÅ—°•ÃπÕ’∏π¡ΩÕ•—•Ω∏πç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ’πQÖ…ùï–ÄÙÅ—°•ÃπÕ’∏π—Ö…ùï–π¡ΩÕ•—•Ω∏πç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°ëï¡—°…Ω’¿§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏π¡ΩÕ•—•Ω∏πÕï–°¿π‡Ä¨Ä‡¿∞Å¿π‰Ä¨Äƒ»¿∞Å¿πËÄ¨Ä–¿§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏π—Ö…ùï–π¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Å¿π‰∞Å¿πË§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏π—Ö…ùï–π’¡ëÖ—ï5Ö—…•·]Ω…±ê†§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»πÕ°ÖëΩ›5Ö¿ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏πÕ°ÖëΩ‹ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕç•ÕÕΩ…]ÖÃÄÙÅ—°•Ãπ…ïπëï…ï»πùï—Mç•ÕÕΩ…QïÕ–†§Ï4(ÄÄÄÄÄÄÄÅ—…‰ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»πÕï—Mç•ÕÕΩ…QïÕ–°—…’î§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»πÕï—Mç•ÕÕΩ»†¿∞Ä¿∞Äƒ∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»π…ïπëï»°—°•ÃπÕçïπî∞Å—°•ÃπçÖµï…Ñ§Ï4(ÄÄÄÄÄÄÄÅÙÅô•πÖ±±‰ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»πÕï—Mç•ÕÕΩ…QïÕ–°Õç•ÕÕΩ…]ÖÃ§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°ëï¡—°…Ω’¿§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏π¡ΩÕ•—•Ω∏πçΩ¡‰°Õ’πAΩÃ§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏π—Ö…ùï–π¡ΩÕ•—•Ω∏πçΩ¡‰°Õ’πQÖ…ùï–§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏π—Ö…ùï–π’¡ëÖ—ï5Ö—…•·]Ω…±ê†§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»πÕ°ÖëΩ›5Ö¿ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ’∏πÕ°ÖëΩ‹ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅëïâ’ù1Ωú†â18à∞4(ÄÄÄÄÄÄÄÄÄÅÅM°Öëï»µ]Ö…µ’¿ÅMç°Ö——ï∏µï¡—†ËÄëÌëï¡—°…Ω’¿πç°•±ë…ï∏π±ïπù—°ÙÅ]ï…ôï»µIï¡ÀëÕïπ—Öπ—ï∏ÅÄ4(ÄÄÄÄÄÄÄÄÄÄ¨ÅÅ•∏ÄëÌ5Ö—†π…Ω’πê°¡ï…ôΩ…µÖπçîππΩ‹†§Ä¥Åëï¡—°P¿•ıµÃ∞ÅA…Ωù…ÖµµîÙëÌ—°•Ãπ…ïπëï…ï»π•πôºπ¡…Ωù…ÖµÃ¸π±ïπù—†Ä¸¸Ä¡ıÄ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–ÅëÖ’ï…5ÃÄÙÅ5Ö—†π…Ω’πê°¡ï…ôΩ…µÖπçîππΩ‹†§Ä¥Å–¿§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡…Ωù…ÖµµîÄÙÅ—°•Ãπ…ïπëï…ï»π•πôºπ¡…Ωù…ÖµÃ¸π±ïπù—†Ä¸¸Ä¿Ï4(ÄÄÄÄÄÅ—°•ÃπÕ°Öëï…]Ö…µ’¡M—ÖπêÄÙÅÏ4(ÄÄÄÄÄÄÄÅ¡…Ωù…Öµµî∞Å…ï¡…ÖïÕïπ—Öπ—ï∏ËÅ…ï¡Ãπ±ïπù—†∞ÅµÖ—ï…•Ö±•ï∏ËÅµÖ—ï…•Ö±Ω’π–∞4(ÄÄÄÄÄÄÄÅëÖ’ï…5Ã∞ÅçÖç°ïYï…ëÖç°–∞ÅŸï…Õ•Ω∏ËÅM!I}]I5UA}YIM%=8∞4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅ—°•ÃπÕ°Öëï…]Ö…µ’¡ΩπîÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ—…‰ÅÏÅ›•πëΩ‹π±ΩçÖ±M—Ω…ÖùîπÕï—%—ï¥°M!I}]I5UA}5I-I}-d∞ÅµÖ…≠ï…YÖ±’î§ÏÅÙÅçÖ—ç†ÅÏÄº®ÅïùÖ∞Ä®ºÅÙ4(ÄÄÄÄÄÅëïâ’ù1Ωú†â18à∞4(ÄÄÄÄÄÄÄÅÉärPÅM°Öëï»µ]Ö…µ’¿Å≠Ωµ¡±ï—–Åôï…—•úÅ•∏ÄëÌëÖ’ï…5ÕıµÃËÄëÌ…ï¡Ãπ±ïπù—°ÙÅIï¡ÀëÕïπ—Öπ—ï∏∞ÅÄ4(ÄÄÄÄÄÄÄÄ¨ÅÅA…Ωù…ÖµµîÄëÌ¡…Ωù…Öµµï	ïôΩ…ïÙÄ¥¯ÄëÌ¡…Ωù…ÖµµïÙ∞ÅÄ4(ÄÄÄÄÄÄÄÄ¨ÅÅÖç°îµYï…ëÖç°–ÙëÌçÖç°ïYï…ëÖç°–Ä¸ÅÅ)Ä†ëÏ°ëÖ’ï…5ÃÄºÅ5Ö—†πµÖ‡†ƒ∞Å…ï¡Ãπ±ïπù—†§§π—Ω•·ïê†ƒ•ıµÃΩA…Ωù…Öµ¥•ÄÄËÄâπï•∏âıÄ§Ï4(ÄÄÄÅÙÅçÖ—ç†Ä°ï…»§ÅÏ4(ÄÄÄÄÄÄººÅ]Ö…µ’¿ÅëÖ…òÅëï∏ÅM¡•ï±Õ—Ö…–Åπ•îÅ≠•±±ï∏ËÅA…Ωù…ÖµµîÅ≠Ωµ¡•±•ï…ï∏4(ÄÄÄÄÄÄººÅëÖπ∏Å›•îÅôÀÒ°ï»Åâï•¥ÅM•ç°—âÖ…›ï…ëï∏∏4(ÄÄÄÄÄÅëïâ’ù1Ωú†â18à∞ÅÅM°Öëï»µ]Ö…µ’¿Åôï°±ùïÕç°±Öùï∏Ä°M¡•ï∞ÅÕ—Ö…—ï–Å—…Ω—Èëï¥§ËÄëÌï…»Å•πÕ—ÖπçïΩòÅ……Ω»Ä¸Åï…»πµïÕÕÖùîÄËÅM—…•πú°ï…»•ıÄ§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ±Ωùπù•πï……Ω»°›°ï…îËÅÕ—…•πú∞Åï…»ËÅ’π≠πΩ›∏§ÅÏ4(ÄÄÄÅçΩπÕ–ÅµÕúÄÙÅï…»Å•πÕ—ÖπçïΩòÅ……Ω»Ä¸ÅÄëÌï…»πµïÕÕÖùïıq∏ëÌï…»πÕ—Öç¨Ä¸¸ÄàâıÄÄËÅM—…•πú°ï…»§Ï4(ÄÄÄÅçΩπÕΩ±îπï……Ω»°Åπù•πîµï°±ï»Ä†ëÌ›°ï…ïÙ•Ä∞Åï…»§Ï4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπ…ïπëï………Ω…1Ωù–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ…ïπëï………Ω…1Ωù–ÄÙÅ—°•ÃππΩ‹Ä¨Ä‘Ï4(ÄÄÄÄÄÅëïâ’ù1Ωú†â!1Hà∞ÅÄëÌ›°ï…ïÙËÄëÌµÕúπÕ±•çî†¿∞Ä‰¿¿•ıÄ§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®ÅM—’ôîÄÃÿËÅ=â©ï≠—îÅΩ°πîÅù’ï±—•ùïÃÅ5Ö—ï…•Ö∞ΩïΩµï—…•îÅÖ’Õâ±ïπëï∏∏Ä®º4(ÄÅ¡…•ŸÖ—îÅÕÖπ•—•ÈïMçïπïΩ…Iïπëï»†§ÅÏ4(ÄÄÄÅ±ï–Å°•ëëï∏ÄÙÄ¿Ï4(ÄÄÄÅ—°•ÃπÕçïπîπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅºÅÖÃÅQ!Iπ5ïÕ†Ï4(ÄÄÄÄÄÅçΩπÕ–Å•ÕIïπëï…Öâ±îÄÙÄ°ºÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅ•Õ5ïÕ†¸ËÅâΩΩ±ïÖ∏ÏÅ•ÕM¡…•—î¸ËÅâΩΩ±ïÖ∏ÏÅ•ÕAΩ•π—Ã¸ËÅâΩΩ±ïÖ∏ÏÅ•Õ1•πî¸ËÅâΩΩ±ïÖ∏ÅÙ§Ï4(ÄÄÄÄÄÅ•òÄ†Ñ°•ÕIïπëï…Öâ±îπ•Õ5ïÕ†ÅÒÅ•ÕIïπëï…Öâ±îπ•ÕM¡…•—îÅÒÅ•ÕIïπëï…Öâ±îπ•ÕAΩ•π—ÃÅÒÅ•ÕIïπëï…Öâ±îπ•Õ1•πî§§Å…ï—’…∏Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ–ÄÙÄ°µïÕ†ÅÖÃÅ’π≠πΩ›∏ÅÖÃÅÏÅµÖ—ï…•Ö∞¸ËÅ’π≠πΩ›∏ÅÙ§πµÖ—ï…•Ö∞Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ—ÃÄÙÅ……Ö‰π•Õ……Ö‰°µÖ–§Ä¸ÅµÖ–ÄËÅµÖ–Ä¸ÅmµÖ—tÄËÅmtÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâÖë5Ö–ÄÙÅµÖ—Ãπ±ïπù—†ÄÙÙÙÄ¿ÅÒÅµÖ—ÃπÕΩµî†°¥§ÄÙ¯ÄÖ¥ÅÒÅ—Â¡ïΩòÅ¥ÄÑÙÙÄâΩâ©ïç–à§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅâÖëïºÄÙÅ•ÕIïπëï…Öâ±îπ•Õ5ïÕ†ÄòòÄÑ°µïÕ†πùïΩµï—…‰ÄòòÅ—Â¡ïΩòÅµïÕ†πùïΩµï—…‰ÄÙÙÙÄâΩâ©ïç–à§Ï4(ÄÄÄÄÄÅ•òÄ†°âÖë5Ö–ÅÒÅâÖëïº§ÄòòÅºπŸ•Õ•â±î§ÅÏÅºπŸ•Õ•â±îÄÙÅôÖ±ÕîÏÅ°•ëëï∏¨¨ÏÅÙ4(ÄÄÄÅÙ§Ï4(ÄÄÄÄººÅ1ΩΩ–µ…Ω¡ÃΩôôï≠—îÅÕ•πêÅëï»Åùïµï±ëï—îÅ…ïïÈîµ’Õ±ΩïÕï»ËÅ•¥Åi›ï•ôï∞Å›ïú∏4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åë…Ω¿ÅΩòÅl∏∏π—°•Ãπ±ΩΩ—…Ω¡Õt§Å—°•Ãπ…ïµΩŸï1ΩΩ—…Ω¿°ë…Ω¿§Ï4(ÄÄÄÅ•òÄ°°•ëëï∏Ä¯Ä¿§Åëïâ’ù1Ωú†â!1Hà∞ÅÅIïπëï»µIïçΩŸï…‰ËÄëÌ°•ëëïπÙÅ≠Ö¡’——îÅ=â©ï≠—îÅÖ’Õùïâ±ïπëï–∞Å1ΩΩ–µ…Ω¡ÃÅïπ—ôï…π—Ä§Ï4(ÄÄÄÅ—°•Ãπ…ïπëï………Ω…Ω’π–ÄÙÄ¿Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ…’π1ΩΩ¿†§ÅÏ4(ÄÄÄÅçΩπÕ–Å±ΩΩ¿ÄÙÄ†§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπë•Õ¡ΩÕïê§Å…ï—’…∏Ï4(ÄÄÄÄÄÅ—°•Ãπ…ÖòÄÙÅ…ï≈’ïÕ—π•µÖ—•Ωπ…Öµî°±ΩΩ¿§Ï4(ÄÄÄÄÄÄººÅÿ–∏‡∏ÃÄ°IΩππ‰§ËÅ1Öëïâ•±ëÕç°•…¥ÄÙÄÕÅÖ’Ã∏Å-ï•∏ÅU¡ëÖ—î∞Å≠ï•∏4(ÄÄÄÄÄÄººÅAï…òµQ•ç¨∞Å≠ï•∏ÅIïπëï»∞ÅÕΩ±ÖπùîÅë•îÅ]ï±–ÅùïâÖ’–Å›•…êÉäLÅπ’»4(ÄÄÄÄÄÄººÅë•îÅ1ÖëîµU$Å≥ë’ô–∏Å…Õ–Å›ïπ∏Å›Ω…±ëIïÖë‰∞Åï•πâ±ïπëï∏≠-Öµï…Ñ∏4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ›ï±—1Öïë–§ÅÏÅ—°•Ãπç±Ωç≠Pπùï—ï±—Ñ†§ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÄÄÅ—…‰ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…Ö›–ÄÙÅ—°•Ãπç±Ωç≠Pπùï—ï±—Ñ†§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë–ÄÙÅ5Ö—†πµ•∏°…Ö›–∞Ä¿∏¿‘§Ï4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄ»‡∏»ËÅ…Öµîµiï•–ÅµïÕÕï∏Ä°•ÖùπΩÕîËÅATµU¡ëÖ—îÅŸÃ∏4(ÄÄÄÄÄÄÄÄººÅIïπëï»µâÕïπëï∏ÅŸÃ∏Åïç°—îÅ…ÖµîµÖ’ï»ÄÙÅATΩYÕÂπåµ]Ö…—ï∏§∏4(ÄÄÄÄÄÄÄÅçΩπÕ–Åô…Öµï5ÃÄÙÅ…Ö›–Ä®Äƒ¿¿¿Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ô…Öµï5ÃÄ¯Ä¿ÄòòÅô…Öµï5ÃÄÄ‘¿¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπô…Öµï5ÕµÑÄ¨ÙÄ°ô…Öµï5ÃÄ¥Å—°•Ãπô…Öµï5ÕµÑ§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ô…Öµï5ÃÄ¯Ä‘¿ÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπ±Ωπù…Öµï1Ωù–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å•πôºÄÙÅ—°•Ãπ…ïπëï…ï»π•πôºπ…ïπëï»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅëïâ’ù1Ωú†â19HµI5à∞ÅÄëÌ5Ö—†π…Ω’πê°ô…Öµï5Ã•ıµÃÅYï…ëÖç°–ÙëÌ—°•Ãπ’¡ëÖ—ï5ÕµÑÄ¯Å—°•Ãπ…ïπëï…5ÕµÑÄ¸ÄâATΩU¡ëÖ—îàÄËÄâATΩIïπëï»ΩM°Öëï»âÙÄÅ¡ΩÃÙëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡•Ù∞ëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË•ÙÅÈΩπîÙëÌ—°•ÃπÈΩπï9ÖµïÙÅ…ïπëï…ï»ÙëÌ—°•Ãπ…ïπëï…ï…	Öç≠ïπëÙÅçÖ±±ÃÙëÌ—°•Ãπ±ÖÕ—…Ö›Ö±±ÃÅÒÅ•πôºπçÖ±±ÕÙÅë…ï•ïç≠îÙëÌ—°•Ãπ±ÖÕ—Q…•Öπù±ïÃÅÒÅ5Ö—†π…Ω’πê°•πôºπ—…•Öπù±ïÃ•ÙÅΩâ©ï≠—îÙëÌ—°•Ãπ¡ï…ôM—Ö—ÃπÕçïπï=â©ïç—ÕÙÅ’¡ëÖ—ï5ÃÙëÌ—°•Ãπ’¡ëÖ—ï5ÕµÑπ—Ω•·ïê†ƒ•ÙÅ…ïπëï…5ÃÙëÌ—°•Ãπ…ïπëï…5ÕµÑπ—Ω•·ïê†ƒ•ÙëÌ—°•Ãπ±Ωπù…ÖµïÕM’¡¡…ïÕÕïêÄ¸ÅÄÄ†¨ëÌ—°•Ãπ±Ωπù…ÖµïÕM’¡¡…ïÕÕïëÙÅ›ï•—ï…î•ÄÄËÄàâıÄ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ±Ωπù…ÖµïÕM’¡¡…ïÕÕïêÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ±Ωπù…Öµï1Ωù–ÄÙÅ—°•ÃππΩ‹Ä¨Ä»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ—°•Ãπ±Ωπù…ÖµïÕM’¡¡…ïÕÕïê¨¨Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄººÅALÅµïÕÕï∏Ä°•ÖùπΩÕîΩ1Ωú§∏Å-ï•πîÅ’—ºµE’Ö±•”ë–Ä°M—’ôîÄ»‰∞ÅIΩππ‰§∏4(ÄÄÄÄÄÄÄÅ•òÄ°…Ö›–Ä¯Ä¿ÄòòÅ…Ö›–ÄÄ¿∏‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ…ÖµïÃ¨¨Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡ÕQ•µîÄ¨ÙÅ…Ö›–Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπô¡ÕQ•µîÄ¯ÙÄ¿∏‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡ÃÄÙÅ5Ö—†π…Ω’πê°—°•Ãπô¡Õ…ÖµïÃÄºÅ—°•Ãπô¡ÕQ•µî§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ…ÖµïÃÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡ÕQ•µîÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†Ö—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ]•πëΩ›5•∏ÄÙÅ5Ö—†πµ•∏°—°•Ãπô¡Õ]•πëΩ›5•∏∞Å—°•Ãπô¡Ã§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ]•πëΩ›M’¥Ä¨ÙÅ—°•Ãπô¡ÃÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ]•πëΩ›8¨¨Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπô¡Õ1Ωù–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ1Ωù–ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å•πôºÄÙÅ—°•Ãπ…ïπëï…ï»π•πôºπ…ïπëï»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖŸúÄÙÅ—°•Ãπô¡Õ]•πëΩ›8Ä¸Å5Ö—†π…Ω’πê°—°•Ãπô¡Õ]•πëΩ›M’¥ÄºÅ—°•Ãπô¡Õ]•πëΩ›8§ÄËÅ—°•Ãπô¡ÃÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅëïâ’ù1Ωú†âALà∞ÅÅÖŸúÙëÌÖŸùÙÅµ•∏ÙëÌ—°•Ãπô¡Õ]•πëΩ›5•∏ÄÙÙÙÄ‰‰‰Ä¸Å—°•Ãπô¡ÃÄËÅ—°•Ãπô¡Õ]•πëΩ›5•πÙÅ…ïπëï…ï»ÙëÌ—°•Ãπ…ïπëï…ï…	Öç≠ïπëÙÅçÖ±±ÃÙëÌ—°•Ãπ±ÖÕ—…Ö›Ö±±ÃÅÒÅ•πôºπçÖ±±ÕÙÅë…ï•ïç≠îÙëÌ—°•Ãπ±ÖÕ—Q…•Öπù±ïÃÅÒÅ5Ö—†π…Ω’πê°•πôºπ—…•Öπù±ïÃ•ÙÅ¡•·ï±IÖ—•ºÙëÌ—°•Ãπ…ïπëï…ï»πùï—A•·ï±IÖ—•º†§π—Ω•·ïê†»•ÙÅ≈’Ö±•—Öï–ÙëÌ—°•ÃπÕ—Ö—îπÕï——•πùÃ¸π≈’Ö±•—‰Ä¸¸Äà¸âÙÅô…Öµï5ÃÙëÌ—°•Ãπô…Öµï5ÕµÑπ—Ω•·ïê†ƒ•ÙÅ’¡ëÖ—ï5ÃÙëÌ—°•Ãπ’¡ëÖ—ï5ÕµÑπ—Ω•·ïê†ƒ•ÙÅ…ïπëï…5ÃÙëÌ—°•Ãπ…ïπëï…5ÕµÑπ—Ω•·ïê†ƒ•ÙÅ¡…ΩôlëÌ—°•Ãπ¡…ΩôM’µµÖ…‰†•ıtÅ¡ΩÃÙëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡•Ù∞ëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË•ÙÅÈΩπîÙëÌ—°•ÃπÈΩπï9ÖµïıÄ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ]•πëΩ›5•∏ÄÙÄ‰‰‰Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ]•πëΩ›M’¥ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπô¡Õ]•πëΩ›8ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ†Ö—°•Ãπµïπ’5ΩëîÄòòÅ—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπ¡ΩÕ1Ωù–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ¡ΩÕ1Ωù–ÄÙÅ—°•ÃππΩ‹Ä¨Ä‘Ï4(ÄÄÄÄÄÄÄÄÄÅëïâ’ù1Ωú†âA=M%Q%=8à∞ÅÅ¡ΩÃÙëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡•Ù∞ëÌ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË•ÙÅÈΩπîÙëÌ—°•ÃπÈΩπï9ÖµïÙÅ°¿ÙëÌ5Ö—†π…Ω’πê°—°•ÃπÕ—Ö—îπ°¿•ÙÅùΩ±êÙëÌ—°•ÃπÕ—Ö—îπùΩ±ëÙÅ±ïŸï∞ÙëÌ—°•ÃπÕ—Ö—îπ±ïŸï±ÙÅô¡ÃÙëÌ—°•Ãπô¡ÕÙÅçÖ±±ÃÙëÌ—°•Ãπ±ÖÕ—…Ö›Ö±±ÕÙÅΩâ©ï≠—îÙëÌ—°•Ãπ¡ï…ôM—Ö—ÃπÕçïπï=â©ïç—ÕÙëÌµïµ%πôº†•ıÄ§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å–¿ÄÙÅ¡ï…ôΩ…µÖπçîππΩ‹†§Ï4(ÄÄÄÄÄÄÄÅ—…‰ÅÏÅ—°•Ãπ’¡ëÖ—î°ë–§ÏÅÙÅçÖ—ç†Ä°ï…»§ÅÏÅ—°•Ãπ±Ωùπù•πï……Ω»†âU¡ëÖ—îà∞Åï…»§ÏÅÙ4(ÄÄÄÄÄÄÄÅ—…‰ÅÏÅ—°•Ãπ¡ï…ôQ•ç¨°ë–§ÏÅÙÅçÖ—ç†Ä°ï…»§ÅÏÅ—°•Ãπ±Ωùπù•πï……Ω»†âAï…òà∞Åï…»§ÏÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å–ƒÄÙÅ¡ï…ôΩ…µÖπçîππΩ‹†§Ï4(ÄÄÄÄÄÄÄÅ—…‰ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…ï»π…ïπëï»°—°•ÃπÕçïπî∞Å—°•ÃπçÖµï…Ñ§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï………Ω…Ω’π–ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å…§ÄÙÅ—°•Ãπ…ïπëï…ï»π•πôºπ…ïπëï»Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°…§πçÖ±±ÃÄ¯Ä¿§Å—°•Ãπ±ÖÕ—…Ö›Ö±±ÃÄÙÅ…§πçÖ±±ÃÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°…§π—…•Öπù±ïÃÄ¯Ä¿§Å—°•Ãπ±ÖÕ—Q…•Öπù±ïÃÄÙÅ5Ö—†π…Ω’πê°…§π—…•Öπù±ïÃ§Ï4(ÄÄÄÄÄÄÄÅÙÅçÖ—ç†Ä°ï…»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï………Ω…Ω’π–¨¨Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ±Ωùπù•πï……Ω»†âIïπëï»à∞Åï…»§Ï4(ÄÄÄÄÄÄÄÄÄÄººÅ…ïïÈîµMç°’—ËËÅ≠Ö¡’——îÅ=â©ï≠—îÄ°5Ö—ï…•Ö∞ΩïΩµï—…•îÅôï°±–Ä¥¯4(ÄÄÄÄÄÄÄÄÄÄººÄâ%πŸÖ±•êÅŸÖ±’îÅ’ÕïêÅÖÃÅ›ïÖ¨ÅµÖ¿Å≠ï‰à§ÅÖ’Õâ±ïπëï∏∞4(ÄÄÄÄÄÄÄÄÄÄººÅëÖµ•–ÅëÖÃÅ	•±êÅπ•ç°–ÅÕ—ï°ï∏Åâ±ï•â–∏ÅU$Ω1ΩΩ¿Å±Ö’ôï∏Å›ï•—ï»∏4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ…ïπëï………Ω…Ω’π–Ä¯ÙÄ»§Å—°•ÃπÕÖπ•—•ÈïMçïπïΩ…Iïπëï»†§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å–»ÄÙÅ¡ï…ôΩ…µÖπçîππΩ‹†§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ’¡ëÖ—ï5ÕµÑÄ¨ÙÄ°–ƒÄ¥Å–¿Ä¥Å—°•Ãπ’¡ëÖ—ï5ÕµÑ§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ…ïπëï…5ÕµÑÄ¨ÙÄ°–»Ä¥Å–ƒÄ¥Å—°•Ãπ…ïπëï…5ÕµÑ§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÅÙÅçÖ—ç†Ä°ï…»§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ±Ωùπù•πï……Ω»†â1ΩΩ¿à∞Åï…»§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÏ4(ÄÄÄÅ±ΩΩ¿†§Ï4(ÄÅÙ4(4(ÄÄº®®ÅM—’ôîÄ»‡∏»ËÅ‰µ•ÖùπΩÕï›ï…—îÄ°¡¿π—Õ‡ÅÈï•ù–ÅÕ•îÅÖ∏§∏Ä®º4(ÄÅùï—•ÖùπΩÕ—•çÃ†§ÅÏ4(ÄÄÄÅçΩπÕ–Å•πôºÄÙÅ—°•Ãπ…ïπëï…ï»π•πôºÏ4(ÄÄÄÅ…ï—’…∏ÅÏ4(ÄÄÄÄÄÅô¡ÃËÅ—°•Ãπô¡Ã∞4(ÄÄÄÄÄÅô…Öµï5ÃËÅ—°•Ãπô…Öµï5ÕµÑ∞4(ÄÄÄÄÄÅ’¡ëÖ—ï5ÃËÅ—°•Ãπ’¡ëÖ—ï5ÕµÑ∞4(ÄÄÄÄÄÅ…ïπëï…5ÃËÅ—°•Ãπ…ïπëï…5ÕµÑ∞4(ÄÄÄÄÄÅù¡‘ËÅ—°•Ãπù¡’Iïπëï…ï…9ÖµîÅÒÄâ’πâï≠Öππ–à∞4(ÄÄÄÄÄÅ…ïπëï…ï»ËÅ—°•Ãπ…ïπëï…ï…	Öç≠ïπê∞4(ÄÄÄÄÄÅ…ïπëï…ï…Mï——•πúËÅ—°•Ãπ…ïπëï…ï…Mï——•πú∞4(ÄÄÄÄÄÅ…ïπëï…ï…IïÖë‰ËÅ—°•Ãπ…ïπëï…ï…IïÖë‰∞4(ÄÄÄÄÄÅÕΩô—›Ö…ïIïπëï…ï»ËÅ—°•ÃπÕΩô—›Ö…ïIïπëï…ï»∞4(ÄÄÄÄÄÅë…Ö›Ö±±ÃËÅ—°•Ãπ±ÖÕ—…Ö›Ö±±ÃÅÒÅ•πôºπ…ïπëï»πçÖ±±Ã∞4(ÄÄÄÄÄÅ—…•Öπù±ïÃËÅ—°•Ãπ±ÖÕ—Q…•Öπù±ïÃÅÒÅ5Ö—†π…Ω’πê°•πôºπ…ïπëï»π—…•Öπù±ïÃ§∞4(ÄÄÄÄÄÅ¡Ω•π—ÃËÅ•πôºπ…ïπëï»π¡Ω•π—Ã∞4(ÄÄÄÄÄÅùïΩµï—…•ïÃËÅ•πôºπµïµΩ…‰πùïΩµï—…•ïÃ∞4(ÄÄÄÄÄÅ—ï·—’…ïÃËÅ•πôºπµïµΩ…‰π—ï·—’…ïÃ∞4(ÄÄÄÄÄÅ¡…Ωù…ÖµÃËÅ•πôºπ¡…Ωù…ÖµÃ¸π±ïπù—†Ä¸¸Ä¿∞4(ÄÄÄÄÄÅ¡•·ï±IÖ—•ºËÅ—°•Ãπ…ïπëï…ï»πùï—A•·ï±IÖ—•º†§∞4(ÄÄÄÄÄÅçÖπŸÖÕ]•ë—†ËÅ—°•Ãπ…ïπëï…ï»πëΩµ±ïµïπ–π›•ë—†∞4(ÄÄÄÄÄÅçÖπŸÖÕ!ï•ù°–ËÅ—°•Ãπ…ïπëï…ï»πëΩµ±ïµïπ–π°ï•ù°–∞4(ÄÄÄÄÄÅ≈’Ö±•—‰ËÅ—°•ÃπÕ—Ö—îπÕï——•πùÃ¸π≈’Ö±•—‰Ä¸¸Äà¸à∞4(ÄÄÄÄÄÅŸ•ï›Ö»ËÅ5Ö—†π…Ω’πê°—°•ÃπŸ•ï›Ö»§∞4(ÄÄÄÄÄÅÕ°ÖëΩ›M•ÈîËÅ—°•Ãπ…ïπëï…ï»πÕ°ÖëΩ›5Ö¿πïπÖâ±ïêÄ¸Å—°•ÃπÕ’∏πÕ°ÖëΩ‹πµÖ¡M•Èîπ‡ÄËÄ¿∞4(ÄÄÄÄÄÅ¡ΩΩ±1•ù°—ÃËÅ—°•Ãπ¡ΩΩ±1•µ•–†§∞4(ÄÄÄÄÄÅÈΩπîËÅ—°•ÃπÈΩπï9Öµî∞4(ÄÄÄÄÄÅ¡ΩÕ`ËÅ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡§∞4(ÄÄÄÄÄÅ¡ΩÕhËÅ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§∞4(ÄÄÄÄÄÅÕçïπï=â©ïç—ÃËÅ—°•Ãπ¡ï…ôM—Ö—ÃπÕçïπï=â©ïç—Ã∞4(ÄÄÄÄÄÅ•πÕ—Öπçïë°’π≠ÃËÅ—°•Ãπ¡ï…ôM—Ö—Ãπ•πÕ—Öπçïë°’π≠Ã∞4(ÄÄÄÄÄÅπÖµï¡±Ö—ïÃËÅπÖµï¡±Ö—ïIïù•Õ—…‰π±ïπù—†∞4(ÄÄÄÅÙÏ4(ÄÅÙ4(4(ÄÅë•Õ¡ΩÕî†§ÅÏ4(ÄÄÄÅ—°•Ãπë•Õ¡ΩÕïêÄÙÅ—…’îÏ4(ÄÄÄÅçÖπçï±π•µÖ—•Ωπ…Öµî°—°•Ãπ…Öò§Ï4(ÄÄÄÅ›•πëΩ‹π…ïµΩŸïŸïπ—1•Õ—ïπï»†â≠ïÂëΩ›∏à∞Å—°•ÃπΩπ-ïÂΩ›∏§Ï4(ÄÄÄÅ›•πëΩ‹π…ïµΩŸïŸïπ—1•Õ—ïπï»†â≠ïÂ’¿à∞Å—°•ÃπΩπ-ïÂU¿§Ï4(ÄÄÄÅ›•πëΩ‹π…ïµΩŸïŸïπ—1•Õ—ïπï»†â…ïÕ•Èîà∞Å—°•Ãπ…ïÕ•Èî§Ï4(ÄÄÄÅëΩç’µïπ–π…ïµΩŸïŸïπ—1•Õ—ïπï»†â¡Ω•π—ï…±Ωç≠ç°Öπùîà∞Å—°•ÃπΩπAΩ•π—ï…1Ωç≠°Öπùî§Ï4(ÄÄÄÅëΩç’µïπ–π…ïµΩŸïŸïπ—1•Õ—ïπï»†âµΩ’ÕïµΩŸîà∞Å—°•ÃπΩπ5Ω’Õï5ΩŸî§Ï4(ÄÄÄÅ›•πëΩ‹π…ïµΩŸïŸïπ—1•Õ—ïπï»†ââ±’»à∞Å—°•ÃπΩπ]•πëΩ›	±’»§Ï4(ÄÄÄÅ›•πëΩ‹π…ïµΩŸïŸïπ—1•Õ—ïπï»†âôΩç’Ãà∞Å—°•ÃπΩπ]•πëΩ›Ωç’Ã§Ï4(ÄÄÄÅ—°•Ãπï·•—5Ω’Õï5Ωëî†§Ï4(ÄÄÄÅ—°•Ãπ…ïπëï…ï»πë•Õ¡ΩÕî†§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅµÖ¡5Ö…≠ï…ÕÖç°îËÅÏÅÖ–ËÅπ’µâï»ÏÅµÖ…≠ï…ÃËÅIï—’…πQÂ¡îÒ—Â¡ïΩòÅ≈’ïÕ—5Ö…≠ï…ÕΩ»¯ÅÙÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÅ¡…•ŸÖ—îÅµÖ¡E’ïÕ—5Ö…≠ï…Ã†§ÅÏ4(ÄÄÄÅ•òÄ†Ö—°•ÃπµÖ¡5Ö…≠ï…ÕÖç°îÅÒÅ—°•ÃππΩ‹Ä¥Å—°•ÃπµÖ¡5Ö…≠ï…ÕÖç°îπÖ–Ä¯Ä¿∏‘§4(ÄÄÄÄÄÅ—°•ÃπµÖ¡5Ö…≠ï…ÕÖç°îÄÙÅÏÅÖ–ËÅ—°•ÃππΩ‹∞ÅµÖ…≠ï…ÃËÅ≈’ïÕ—5Ö…≠ï…ÕΩ»°—°•ÃπÕ—Ö—î§ÅÙÏ4(ÄÄÄÅ…ï—’…∏Å—°•ÃπµÖ¡5Ö…≠ï…ÕÖç°îπµÖ…≠ï…ÃÏ4(ÄÅÙ4(4(ÄÅùï—5Ö¡Ö—Ñ°…Öë•’Ã¸ËÅπ’µâï»§ÅÏ4(ÄÄÄÄººÅM—’ôîÄ»‡∏»ËÅ5•π•µÖ¿Åô…Öù–Åπ’»Åë•îÅUµùïâ’πúÅÖàÄ°›ïπ•ùï»Å±±Ω≠Ö—•Ω∏4(ÄÄÄÄººÅÖ±±îÄ»¿¿ÅµÃ§ÏÅ]ï±—≠Ö…—îÅΩ°πîÅIÖë•’ÃÅâï≠Ωµµ–Å›•îÅâ•Õ°ï»ÅÖ±±ïÃ∏4(ÄÄÄÅçΩπÕ–Å¡‡ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ï4(ÄÄÄÅçΩπÕ–Å¡ËÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÏ4(ÄÄÄÅçΩπÕ–ÅπïÖ»ÄÙÄ°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»§ÄÙ¯4(ÄÄÄÄÄÅ…Öë•’ÃÄÙÙÙÅ’πëïô•πïêÅÒÄ°‡Ä¥Å¡‡§Ä®®Ä»Ä¨Ä°ËÄ¥Å¡Ë§Ä®®Ä»ÄÙÅ…Öë•’ÃÄ®Å…Öë•’ÃÏ4(ÄÄÄÅ…ï—’…∏ÅÏ4(ÄÄÄÄÄÅ‡ËÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞4(ÄÄÄÄÄÅËËÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞4(ÄÄÄÄÄÅÂÖ‹ËÅ—°•ÃπÂÖ‹∞4(ÄÄÄÄÄÅïπïµ•ïÃËÅ—°•Ãπïπïµ•ïÃ4(ÄÄÄÄÄÄÄÄπô•±—ï»†°î§ÄÙ¯ÅîπÕ—Ö—îÄÑÙÙÄâëïÖêàÄòòÅîπù…Ω’¿π¡ΩÕ•—•Ω∏π‡ÄÅ%9MQ9}`ÄòòÅπïÖ»°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πË§§4(ÄÄÄÄÄÄÄÄπµÖ¿†°î§ÄÙ¯Ä°ÏÅ‡ËÅîπù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞ÅËËÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πË∞ÅâΩÕÃËÅîπ—Â¡îÄÙÙÙÄââΩÕÃàÅÒÅîπ—Â¡îÄÙÙÙÄâï±•—îàÅÙ§§∞4(ÄÄÄÄÄÅπ¡çÃËÅ—°•Ãππ¡çÃπô•±—ï»†°∏§ÄÙ¯ÅπïÖ»°∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞Å∏πù…Ω’¿π¡ΩÕ•—•Ω∏πË§§πµÖ¿†°∏§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å≈¥ÄÙÅ∏πÕ•µ’±Ö—ïëA±ÖÂï»Ä¸Å’πëïô•πïêÄËÅ—°•ÃπµÖ¡E’ïÕ—5Ö…≠ï…Ã†§πùï–°∏ππÖµî§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ‡ËÅ∏πù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞ÅËËÅ∏πù…Ω’¿π¡ΩÕ•—•Ω∏πË∞ÅÕ•¥ËÄÑÖ∏πÕ•µ’±Ö—ïëA±ÖÂï»∞4(ÄÄÄÄÄÄÄÄÄÅπÖµîËÅ∏ππÖµî∞Å…Ω±îËÅ∏π…Ω±î∞Å¡Öπï∞ËÅ∏π¡Öπï∞Ä¸¸Äàà∞4(ÄÄÄÄÄÄÄÄÄÅµÖ…≠ï…M—Ö—îËÅ≈¥¸πÕ—Ö—îÄ¸¸Åπ’±∞∞ÅµÖ…≠ï…Q•—±îËÅ≈¥¸π—•—±îÄ¸¸Äàà∞4(ÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅÙ§∞4(ÄÄÄÄÄÅ…ïµΩ—ïA±ÖÂï…ÃËÅl∏∏π—°•Ãπ…ïµΩ—ïA±ÖÂï…ÃπŸÖ±’ïÃ†•tπô•±—ï»†°»§ÄÙ¯ÅπïÖ»°»πù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞Å»πù…Ω’¿π¡ΩÕ•—•Ω∏πË§§πµÖ¿†°»§ÄÙ¯Ä°Ï4(ÄÄÄÄÄÄÄÅ‡ËÅ»πù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞ÅËËÅ»πù…Ω’¿π¡ΩÕ•—•Ω∏πË∞ÅπÖµîËÅ»ππÖµî∞Å±ïŸï∞ËÅ»π±ïŸï∞∞4(ÄÄÄÄÄÅÙ§§∞4(ÄÄÄÄÄÅ¡Ö…—Â5ïµâï…ÃËÅ—°•Ãπ¡Ö…—‰πµÖ¿†°¥§ÄÙ¯Ä°Ï4(ÄÄÄÄÄÄÄÅ‡ËÅ¥πù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞ÅËËÅ¥πù…Ω’¿π¡ΩÕ•—•Ω∏πË∞ÅπÖµîËÅ¥ππÖµî∞Å…Ω±îËÅ¥π…Ω±î∞4(ÄÄÄÄÄÄÄÅ°¡…ÖåËÅ¥πµÖ·!¿Ä¯Ä¿Ä¸Å¥π°¿ÄºÅ¥πµÖ·!¿ÄËÄƒ∞4(ÄÄÄÄÄÅÙ§§∞4(ÄÄÄÄÄÅπΩëïÃËÅ—°•ÃππΩëïÃπô•±—ï»†°∏§ÄÙ¯Å∏πÖŸÖ•±Öâ±îÄòòÅπïÖ»°∏π¡ΩÃπ‡∞Å∏π¡ΩÃπË§§πµÖ¿†°∏§ÄÙ¯Ä°ÏÅ‡ËÅ∏π¡ΩÃπ‡∞ÅËËÅ∏π¡ΩÃπË∞Å≠•πêËÅ∏π≠•πêÅÙ§§∞4(ÄÄÄÄÄÅŸ•ï›•πù5Ö…≠ï»ËÅ—°•ÃπŸ•ï›•πù5Ö…≠ï»∞4(ÄÄÄÄÄÅ°Ω’ÕîËÅÏ4(ÄÄÄÄÄÄÄÅ‡ËÅA1eI}!=UMπ‡∞4(ÄÄÄÄÄÄÄÅËËÅA1eI}!=UMπË∞4(ÄÄÄÄÄÄÄÅΩ›πïêËÅ—°•ÃπÕ—Ö—îπ°Ω’Õî∞4(ÄÄÄÄÄÄÄÅΩ¡ï∏ËÅ—°•ÃπÕ—Ö—îπ°Ω’Õï=¡ï∏∞4(ÄÄÄÄÄÄÄÅµÖ…≠ïêËÅ—°•ÃπÕ—Ö—îπ°Ω’Õï5Ö…≠ïê∞4(ÄÄÄÄÄÅÙ∞4(ÄÄÄÄÄÅ›Ω…±ëŸïπ–ËÅ—°•Ãπ›Ω…±ëŸïπ–Ä¸ÅÏÅ‡ËÅ—°•Ãπ›Ω…±ëŸïπ–π‡∞ÅËËÅ—°•Ãπ›Ω…±ëŸïπ–πË∞Å—•—±îËÅ—°•Ãπ›Ω…±ëŸïπ–π—•—±îÅÙÄËÅπ’±∞∞4(ÄÄÄÄÄÅ•π!Ω’Õï%πÕ—ÖπçîËÅ—°•Ãπ•π!Ω’Õï%πÕ—Öπçî∞4(ÄÄÄÄÄÅ•π’•±ë!Ö±∞ËÅ—°•Ãπ•π’•±ë!Ö±∞∞4(ÄÄÄÄÄÅù’•±ë!Ö±±ïπ—ï»ËÅÏÅ‡ËÅU%1}!10π‡∞ÅËËÅU%1}!10πËÅÙ∞4(ÄÄÄÄÄÅ•πIÖ•êËÅ—°•Ãπ•πIÖ•ê∞4(ÄÄÄÄÄÅ…Ö•ëïπ—ï»ËÅ—°•Ãπ…Ö•ëI’∏Ä¸Å—°•Ãπ…Ö•ëI’∏πëïòπçïπ—ï»ÄËÅπ’±∞∞4(ÄÄÄÄÄÅ•π’πùïΩ∏ËÅ—°•Ãπ•π’πùïΩ∏∞4(ÄÄÄÄÄÅë’πùïΩπïπ—ï»ËÅ—°•Ãπë’πùïΩπI’∏Ä¸Å—°•Ãπë’πùïΩπI’∏πëïòπçïπ—ï»ÄËÅπ’±∞∞4(ÄÄÄÄÄÅë’πùïΩππïµ•ïÃËÅ—°•Ãπïπïµ•ïÃ4(ÄÄÄÄÄÄÄÄπô•±—ï»†°î§ÄÙ¯ÅîπÕ—Ö—îÄÑÙÙÄâëïÖêàÄòòÅîπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¯Å%9MQ9}`§4(ÄÄÄÄÄÄÄÄπµÖ¿†°î§ÄÙ¯Ä°ÏÅ‡ËÅîπù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞ÅËËÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πË∞ÅâΩÕÃËÅ—°•Ãπ•Õ	ΩÕÕ1•≠î°î§ÅÙ§§∞4(ÄÄÄÅÙÏ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—î°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ—°•ÃππΩ‹Ä¨ÙÅë–Ï4(ÄÄÄÄººÅM—’ôîÄÃÃËÅ%¥Åë•—Ω»ÅÕ—ï°–Åë•îÅM¡•ï±›ï±–ÅÕ—•±∞Ä°≠ï•∏Å-Öµ¡ò∞Å≠ï•πî4(ÄÄÄÄººÅ9Aµ]Öπëï…’πú∞Å≠ï•∏ÅM¡•ï±Õ—Öπêµ•πô±’ÕÃ§ÉäLÅπ’»Å±’ù≠Öµï…ÑÄ¨ÅM≠‰∏4(ÄÄÄÅ•òÄ°—°•Ãπïë•—Ω…ç—•Ÿî§ÅÏÅ—°•Ãπ’¡ëÖ—ïë•—Ω»°ë–§ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•ÃπÕç°ïë’±ïêπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å•—ï¥ÄÙÅ—°•ÃπÕç°ïë’±ïëm•tÑÏ4(ÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ•—ï¥πÖ–§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕç°ïë’±ïêπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÄÄÄÄÅ•—ï¥πô∏†§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïQ…ÖπÕ•—•Ω∏†§Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅÃπ¡±ÖÂMïçΩπëÃÄ¨ÙÅ—°•Ãπµïπ’5ΩëîÄ¸Ä¿ÄËÅë–Ï4(ÄÄÄÅ•òÄ°Ãπâ’ôôMïçΩπëÃÄ¯Ä¿§ÅÃπâ’ôôMïçΩπëÃÄÙÅ5Ö—†πµÖ‡†¿∞ÅÃπâ’ôôMïçΩπëÃÄ¥Åë–§Ï4(ÄÄÄÅ•òÄ°Ãπô•…ï¡±Öçï	’ôôMïçΩπëÃÄ¯Ä¿§ÅÃπô•…ï¡±Öçï	’ôôMïçΩπëÃÄÙÅ5Ö—†πµÖ‡†¿∞ÅÃπô•…ï¡±Öçï	’ôôMïçΩπëÃÄ¥Åë–§ÏÄººÅM—’ôîÄ»‹4(ÄÄÄÅ—°•Ãπ¡…Ωò†ùÕ≠‰ú∞Ä†§ÄÙ¯Å—°•Ãπ’¡ëÖ—ïM≠‰°ë–§§Ï4(ÄÄÄÅ—°•Ãπ¡…Ωò†ù¡±ÖÂï»ú∞Ä†§ÄÙ¯Å—°•Ãπ’¡ëÖ—ïA±ÖÂï»°ë–§§Ï4(ÄÄÄÅ—°•Ãπ¡…Ωò†ùïπïµ•ïÃú∞Ä†§ÄÙ¯Å—°•Ãπ’¡ëÖ—ïπïµ•ïÃ°ë–§§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïAÖ…—‰°ë–§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ›Ω…±ë	ΩÕÕAÖ…—‰ÄòòÄÖ—°•Ãπïπïµ•ïÃπÕΩµî†°î§ÄÙ¯Åîπ›Ω…±ë	ΩÕÕ%êÄòòÅîπÕ—Ö—îÄÙÙÙÄâç°ÖÕîàÄòòÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§ÄÄÿ¿§§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ›Ω…±ë	ΩÕÕAÖ…—‰ÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπç±ïÖ…AÖ…—‰†§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†â…’¡¡îà∞ÄâM—Ö…≠ï»Å-Öµ¡òÑÅ]•»ÅÈ•ï°ï∏Å›ï•—ï»ÉäLÅ…’òÅ’πÃÉÒâï»Åëï∏Å…’¡¡ïπô•πëï»∞Å›ïπ∏Åë‘Å’πÃÅâ…Ö’ç°Õ–∏à∞Äâ…’¡¡îà§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïIïµΩ—ïA±ÖÂï…Ã°ë–§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï’πùïΩ∏°ë–§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïIÖ•ê†§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïQï±ïù…Ö¡°Ã†§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï=’—¡ΩÕ–°ë–§Ï4(ÄÄÄÄººÅ’ï±∞µΩ’π—ëΩ›∏4(ÄÄÄÅ•òÄ°—°•Ãπë’ï±M—Ö—î§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ïµÖ•∏ÄÙÅ—°•Ãπë’ï±M—Ö—îπÕ—Ö…—Õ–Ä¥Å—°•ÃππΩ‹Ï4(ÄÄÄÄÄÅ•òÄ°…ïµÖ•∏Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπë’ï±!’êÄÙÅÅ’ï±∞Åâïù•ππ–Å•∏ÄëÌ5Ö—†πçï•∞°…ïµÖ•∏•ÙÉäôÄÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπë’ï±M—Ö—îπïπïµ‰πÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπë’ï±!’êÄÑÙÙÄâ’ï±∞Å≥ë’ô–Ñà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπë’ï±!’êÄÙÄâ’ï±∞Å≥ë’ô–ÑàÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãäjPÅ’ï±∞Å≥ë’ô–ÑÅ	…•πúÅëï•πï∏ÅI•ŸÖ±ï∏Å’π—ï»Ä»¿ÄîÅ1ïâï∏Ñà∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â—°’πëï»à§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ—°•Ãπë’ï±M—Ö—îπïπïµ‰πÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅ…ïπÑµΩ’π—ëΩ›∏Ä°M—’ôîÄƒÃ§4(ÄÄÄÅ•òÄ°—°•ÃπÖ…ïπÖM—Ö—î§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ïµÖ•∏ÄÙÅ—°•ÃπÖ…ïπÖM—Ö—îπÕ—Ö…—Õ–Ä¥Å—°•ÃππΩ‹Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµΩëîÄÙÅÖ…ïπÖ5Ωëïïò°—°•ÃπÖ…ïπÖM—Ö—îπµΩëï%ê§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±Öâï∞ÄÙÅ—°•ÃπÖ…ïπÖM—Ö—îπ—Ω’…πÖµïπ–Ä¸Äã¬~>ÅQ’…π•ï»àÄËÅÉäjPÅ…ïπÑÄëÌµΩëîπ•ëıÄÏ4(ÄÄÄÄÄÅ•òÄ°…ïµÖ•∏Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…ïπÖ!’êÄÙÅÄëÌ±Öâï±ÙÅâïù•ππ–Å•∏ÄëÌ5Ö—†πçï•∞°…ïµÖ•∏•ÙÉäôÄÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•ÃπÖ…ïπÖM—Ö—îπïπïµ•ïÃ§Å•òÄ°îπÕ—Ö—îÄÑÙÙÄâëïÖêà§ÅîπÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±ïô–ÄÙÅ—°•ÃπÖ…ïπÖM—Ö—îπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯ÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§π±ïπù—†Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åπï·—!’êÄÙÅÄëÌ±Öâï±ÙÅ≥ë’ô–ÑÅI•ŸÖ±ï∏ÉÒâ…•úËÄëÌ±ïô—ıÄÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃπÖ…ïπÖ!’êÄÑÙÙÅπï·—!’ê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†Ö—°•ÃπÖ…ïπÖ!’êπ•πç±’ëïÃ†â≥ë’ô–à§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌ±Öâï±ÙÅ≥ë’ô–ÑÅ	ïÕ•ïùîÅÖ±±îÅI•ŸÖ±ï∏Ä°Õ•µ’±•ï…–§ÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â—°’πëï»à§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ…ïπÖ!’êÄÙÅπï·—!’êÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•ÃπÖ…ïπÖM—Ö—îπïπïµ•ïÃ§Å•òÄ°îπÕ—Ö—îÄÙÙÙÄâ•ë±îà§ÅîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅ	ï±Öùï…’πùÕùïÀë—îÅôï’ï…∏Å•¥Åïâ•ï—Õ≠…•ïúÄ°M—’ôîÄƒÃ§4(ÄÄÄÅ•òÄ°—°•Ãπ›Ö…ç—•ŸîÄòòÅ—°•ÃππΩ‹Ä¯ÙÅ—°•ÃπÕ•ïùïM°Ω—–§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ•ïùïM°Ω—–ÄÙÅ—°•ÃππΩ‹Ä¨ÄÿÏ4(ÄÄÄÄÄÅçΩπÕ–Åëïôïπëï…ÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπ›Ö»ÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§Ï4(ÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï–ÄÙÅëïôïπëï…Õm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®Åëïôïπëï…Ãπ±ïπù—†•tÏ4(ÄÄÄÄÄÅ•òÄ°—Ö…ùï–ÄòòÄ†°ÃπÕ•ïùïπù•πïÃπ≠Ö—Ö¡’±–Ä¸¸Ä¿§Ä¯Ä¿ÅÒÄ°ÃπÕ•ïùïπù•πïÃπâÖ±±•Õ—îÄ¸¸Ä¿§Ä¯Ä¿§§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅëµúÄÙÅ5Ö—†π…Ω’πê†ÿ¿Ä¨ÅÃπ±ïŸï∞Ä®Äÿ§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°—Ö…ùï–πù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏»∞Ä¿§§∞Äàçôôà‹—êà∞ÄÃ¿∞Ä‘§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°—Ö…ùï–πù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞ÄÃ∞Ä¿§§∞ÅÅ	ï±Öùï…’πùÕ—…ïôôï»ÑÄ¥ëÌëµùıÄ∞Äàçôôà‹—êà∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â—°’πëï»à§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂÖµÖùî°—Ö…ùï–∞Åëµú∞ÅôÖ±Õî∞ÅôÖ±Õî∞Å—…’î§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅ=ôôïπïÃÅAŸ@ËÅI•ŸÖ±ï∏ÅπÖç°Õ¡Ö›πï∏∞Å›ïπ∏ÅAŸ@ÅÖ≠—•ÿÅ•Õ–4(ÄÄÄÅ—°•Ãπ¡Ÿ¡M¡Ö›πQ•µï»Ä¥ÙÅë–Ï4(ÄÄÄÅ•òÄ°—°•Ãπ¡Ÿ¡M¡Ö›πQ•µï»ÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ¡Ÿ¡M¡Ö›πQ•µï»ÄÙÄ»¿Ï4(ÄÄÄÄÄÅ—°•ÃπÕ¡Ö›π=¡ïπAŸ¡I•ŸÖ±Ã†§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ¡…Ωò†ùπ¡çÃú∞Ä†§ÄÙ¯Å—°•Ãπ’¡ëÖ—ï9¡çÃ°ë–§§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïΩµ¡Öπ•Ω∏°ë–§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï]Ω…±ëŸïπ—Ã°ë–§Ï4(ÄÄÄÅ—°•Ãπ¡…Ωò†ù›•±ë±•ôîú∞Ä†§ÄÙ¯Å—°•Ãπ’¡ëÖ—ï]•±ë±•ôî°ë–§§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïA…Ω©ïç—•±ïÃ°ë–§Ï4(ÄÄÄÅ—°•Ãπ¡…Ωò†ùïôôïç—Ãú∞Ä†§ÄÙ¯Å—°•Ãπ’¡ëÖ—ïôôïç—Ã°ë–§§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï1ΩΩ—…Ω¡Ã°ë–§ÏÄººÅM—’ôîÄ»‹ËÅ	Ωëï∏µ1ΩΩ–Ä°•Õ—ÖπËµÖ—î§4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïµâ•ïπ–°ë–§Ï4(ÄÄÄÄººÅMÖµµï∞µ-ÖπÖ∞4(ÄÄÄÅ•òÄ°—°•Ãπç°Öππï±ç—•Ω∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπç°Öππï∞ÄÙÅ5Ö—†πµÖ‡†¿∞ÄƒÄ¥Ä°—°•Ãπç°Öππï±Uπ—•∞Ä¥Å—°•ÃππΩ‹§ÄºÅ—°•Ãπç°Öππï±QΩ—Ö∞§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ»‘ËÅââÖ‘µïïëâÖç¨ÉäLÅ-πΩ—ï∏Å›Öç≠ï±–∞ÅAÖ…—•≠ï∞Ä¨ÅQΩ∏Å©îÅMç°±Öú∏4(ÄÄÄÄÄÅ•òÄ°—°•Ãπç°Öππï±QÖ…ùï–ÄòòÅ—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπç°Öππï±·–§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπç°Öππï±·–ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏Ã‡Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åç–ÄÙÅ—°•Ãπç°Öππï±QÖ…ùï–Ï4(ÄÄÄÄÄÄÄÅç–πù…Ω’¿π¡ΩÕ•—•Ω∏π‰ÄÙÅç–πâÖÕïdÄ¨Ä¿∏¿ÃÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°ç–πù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄÄÅç–π≠•πêÄÙÙÙÄâï…ËàÅÒÅç–π≠•πêÄÙÙÙÄâï•ÃàÄ¸Äàçôôà‹—êàÄËÅç–π≠•πêÄÙÙÙÄâ°Ω±ËàÄ¸ÄàçÑ’êŸÑ‹àÄËÄàçå’î≈Ñ‘à∞Ä‹∞Ä»∏»§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âùÖ—°ï»à§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπç°Öππï±QÖ…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπç°Öππï±QÖ…ùï–πù…Ω’¿π¡ΩÕ•—•Ω∏π‰Ä¨ÙÄ°—°•Ãπç°Öππï±QÖ…ùï–πâÖÕïdÄ¥Å—°•Ãπç°Öππï±QÖ…ùï–πù…Ω’¿π¡ΩÕ•—•Ω∏π‰§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äƒ–§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅ—°•Ãπç°Öππï±Uπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖç—•Ω∏ÄÙÅ—°•Ãπç°Öππï±ç—•Ω∏Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπç°Öππï±ç—•Ω∏ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπç°Öππï∞ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπç°Öππï±QÖ…ùï–§Å—°•Ãπç°Öππï±QÖ…ùï–πù…Ω’¿π¡ΩÕ•—•Ω∏π‰ÄÙÅ—°•Ãπç°Öππï±QÖ…ùï–πâÖÕïdÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπç°Öππï±QÖ…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅÖç—•Ω∏†§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•Ãπç°Öππï∞ÄÙÄ¿Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ-πΩ—ï∏µIïÕ¡Ö›∏Ä°ÿ‘∏Ã∏»ÅQÖ≠–§4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅπΩëîÅΩòÅ—°•Ãπô…ÖµîÄîÄƒ»ÄÙÙÙÄ¿Ä¸Å—°•ÃππΩëïÃÄËÅmt§ÅÏ4(ÄÄÄÄÄÅ•òÄ†ÖπΩëîπÖŸÖ•±Öâ±îÄòòÅ—°•ÃππΩ‹Ä¯ÅπΩëîπ…ïÕ¡Ö›π–§ÅÏ4(ÄÄÄÄÄÄÄÅπΩëîπÖŸÖ•±Öâ±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅπΩëîπù…Ω’¿πŸ•Õ•â±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅπΩëîπ…ïÕ¡Ö›π‡¸∏†§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ»‘ËÅôÖ±±ïπëîÅë’µîÄ°Uµ≠•¡¡ï∏Åµ•–Å’ô¡…Ö±∞§Ä¨ÅπÖç°›Öç°ÕïπëîÅ-πΩ—ï∏4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•ÃπôÖ±±•πùQ…ïïÃπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅòÄÙÅ—°•ÃπôÖ±±•πùQ…ïïÕm•tÑÏ4(ÄÄÄÄÄÅòπ–Ä¨ÙÅë–ÄºÄƒ∏‹Ï4(ÄÄÄÄÄÅçΩπÕ–Å–ÄÙÅ5Ö—†πµ•∏†ƒ∞Åòπ–§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅïÖÕîÄÙÅ–Ä®Å–Ä®Ä†¿∏ÿÄ¨Ä¿∏–Ä®Å–§ÏÄººÅï…Õ–Å±ÖπùÕÖ¥∞ÅëÖπ∏Åõë±±–Åï»4(ÄÄÄÄÄÅòπ¡•ŸΩ–π…Ω—Ö—•Ω∏π‡ÄÙÅïÖÕîÄ®Äƒ∏–‡Ï4(ÄÄÄÄÄÅ•òÄ°òπ–Ä¯ÙÄƒÄòòÅòπÕ—’µ¿§ÅÏ4(ÄÄÄÄÄÄÄÅòπÕ—’µ¿πŸ•Õ•â±îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°òπ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¿∏‹∞Ä¿§§∞Äàå·ÑŸÑ—Ñà∞Äƒÿ∞ÄÃ§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°•–à§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπôÖ±±•πùQ…ïïÃπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°òπ–Ä¯ÙÄƒ§Å—°•ÃπôÖ±±•πùQ…ïïÃπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•Ãπù…Ω›•πù9ΩëïÃπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åù∏ÄÙÅ—°•Ãπù…Ω›•πù9ΩëïÕm•tÑÏ4(ÄÄÄÄÄÅù∏π–Ä¨ÙÅë–ÄºÄ¿∏‰Ï4(ÄÄÄÄÄÅçΩπÕ–Å–ÄÙÅ5Ö—†πµ•∏†ƒ∞Åù∏π–§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕåÄÙÄ¿∏»‘Ä¨Ä¿∏‹‘Ä®Ä†ƒÄ¥Ä†ƒÄ¥Å–§Ä®Ä†ƒÄ¥Å–§§Ï4(ÄÄÄÄÄÅù∏πù…Ω’¿πÕçÖ±îπÕï—MçÖ±Ö»°Õå§Ï4(ÄÄÄÄÄÅ•òÄ°ù∏π–Ä¯ÙÄƒ§ÅÏÅù∏πù…Ω’¿πÕçÖ±îπÕï—MçÖ±Ö»†ƒ§ÏÅ—°•Ãπù…Ω›•πù9ΩëïÃπÕ¡±•çî°§∞Äƒ§ÏÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅ%π—ï…Ö≠—•ΩπÃµ!•π›ï•Ã4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï•Õ°•πú°ë–§Ï4(ÄÄÄÅ—°•Ãπ•π—ï…Öç—1Öâï∞ÄÙÅ—°•Ãπµïπ’5Ωëî4(ÄÄÄÄÄÄ¸Äàà4(ÄÄÄÄÄÄËÅ—°•Ãπô•Õ°•πú4(ÄÄÄÄÄÄÄÄ¸Å—°•Ãπô•Õ°•πúπ¡°ÖÕîÄÙÙÙÄââ•—îà4(ÄÄÄÄÄÄÄÄÄÄ¸Äãäv\ÅMç°›•µµï»Å›ïúÉäLÅ	%MLÑÅi•ï°ï∏Ä°1•π≠Õ≠±•ç¨ÄºÅ§Ñà4(ÄÄÄÄÄÄÄÄÄÄËÅ—°•Ãπô•Õ°•πúπ¡°ÖÕîÄÙÙÙÄâ…ïï∞à4(ÄÄÄÄÄÄÄÄÄÄÄÄ¸Äã¬~:åÅ1•π≠Õ≠±•ç¨Å°Ö±—ï∏ÄÙÅï•π°Ω±ï∏É
‹Å-Öµ¡òÄÙÅ±ΩÕ±ÖÕÕï∏à4(ÄÄÄÄÄÄÄÄÄÄÄÄËÄã¬~:åÅMç°›•µµï»ÅâïΩâÖç°—ï∏ÉäòÄ°ÄÙÅÖââ…ïç°ï∏§à4(ÄÄÄÄÄÄÄÄËÄ°—°•Ãπô…ÖµîÄîÄÿÄÙÙÙÄ¿Ä¸Ä°—°•Ãπ•π—ï…Öç—1Öâï±Öç°îÄÙÅ—°•ÃππïÖ…ïÕ—%π—ï…Öç—Öâ±î†§¸π±Öâï∞Ä¸¸Äàà§ÄËÅ—°•Ãπ•π—ï…Öç—1Öâï±Öç°î§Ï4(ÄÄÄÄººÅiΩπîÅï…≠ïππï∏4(ÄÄÄÅ•òÄ†Ö—°•Ãπµïπ’5ΩëîÄòòÅ—°•Ãπô…ÖµîÄîÄÿÄÙÙÙÄ¿§Å—°•Ãπ’¡ëÖ—ïiΩπî†§ÏÄººÅÿ‘∏Ã∏»4(ÄÄÄÄººÅ	ΩÕÃµ	Ö±≠ï∏Ä°]ï±—âΩÕÕî∞Åi›•Õç°ï∏¥Å’πêÅπëâΩÕÕî§Å•π≠∞∏ÅA°ÖÕîÄòÅiÖ’âï»4(ÄÄÄÅ±ï–ÅâΩÕÃËÅπïµ‰ÅÅ’πëïô•πïêÏ4(ÄÄÄÅ±ï–ÅâΩÕÕ•Õ–»ÄÙÅ%πô•π•—‰Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ö—°•Ãπ•Õ	ΩÕÕ1•≠î°î§ÅÒÅîπÕ—Ö—îÄÑÙÙÄâç°ÖÕîàÅÒÅîπ°¿ÄÙÄ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–Åê»ÄÙÄ°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¥Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡§Ä®®Ä»Ä¨Ä°îπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¥Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§Ä®®Ä»Ï4(ÄÄÄÄÄÅ•òÄ°ê»ÄÅâΩÕÕ•Õ–»§ÅÏÅâΩÕÕ•Õ–»ÄÙÅê»ÏÅâΩÕÃÄÙÅîÏÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπâΩÕÕ	Ö»ÄÙÅâΩÕÃ4(ÄÄÄÄÄÄ¸ÅÏ4(ÄÄÄÄÄÄÄÄÄÅπÖµîËÅâΩÕÃππÖµî∞Å°¿ËÅ5Ö—†πµÖ‡†¿∞ÅâΩÕÃπ°¿§∞ÅµÖ·!¿ËÅâΩÕÃπµÖ·!¿∞4(ÄÄÄÄÄÄÄÄÄÅ¡°ÖÕîËÅâΩÕÃπ¡°ÖÕî∞Åïπ…ÖùïêËÅâΩÕÃπïπ…Öùïê∞4(ÄÄÄÄÄÄÄÄÄÅçÖÕ–ËÅâΩÕÃπçÖÕ—Uπ—•∞Ä¯Å—°•ÃππΩ‹Ä¸ÅâΩÕÃπçÖÕ—9ÖµîÄËÄàà∞4(ÄÄÄÄÄÄÄÄÄÅçÖÕ—…ÖåËÅâΩÕÃπçÖÕ—Uπ—•∞Ä¯Å—°•ÃππΩ‹Ä¸Å5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏†ƒ∞ÄƒÄ¥Ä°âΩÕÃπçÖÕ—Uπ—•∞Ä¥Å—°•ÃππΩ‹§ÄºÄÃ∏»§§ÄËÄ¿∞4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄËÅπ’±∞Ï4(ÄÄÄÄººÅ-…•ïúµΩ…—Õç°…•—–4(ÄÄÄÅ•òÄ°—°•Ãπ›Ö…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åëïôïπëï…ÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπ›Ö»ÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§Ï4(ÄÄÄÄÄÅçΩπÕ–Å•πΩ…–ÄÙÅ5Ö—†π°Â¡Ω–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥Å\†‡‡§∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥Å\†ƒ–§§ÄÄ»–Ä®Å]=I1}M1Ï4(ÄÄÄÄÄÅ•òÄ°ëïôïπëï…Ãπ±ïπù—†ÄÙÙÙÄ¿ÄòòÅ•πΩ…–§ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄƒÃËÅIÖµµâΩç¨ÅâïÕç°±ï’π•ù–Åë•îÅ…Ωâï…’πúÅ’¥Äÿ¿Äî4(ÄÄÄÄÄÄÄÅ—°•Ãπ›Ö…A…Ωù…ïÕÃÄ¨ÙÄ°ë–ÄºÄƒ»§Ä®Ä†°ÃπÕ•ïùïπù•πïÃπ…ÖµµâΩç¨Ä¸¸Ä¿§Ä¯Ä¿Ä¸Äƒ∏ÿÄËÄƒ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ›Ö…A…Ωù…ïÕÃÄ¯ÙÄƒ§Å—°•Ãπô•π•Õ°]Ö»†§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ëïôïπëï…Ãπ±ïπù—†Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ›Ö…A…Ωù…ïÕÃÄÙÅ5Ö—†πµÖ‡†¿∞Å—°•Ãπ›Ö…A…Ωù…ïÕÃÄ¥Åë–ÄºÄÃ¿§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅ5’Õ•¨4(ÄÄÄÅ—°•Ãπµ’Õ•çQ•µï»Ä¥ÙÅë–Ï4(ÄÄÄÅ•òÄ°—°•Ãπµ’Õ•çQ•µï»ÄÙÄ¿ÄòòÅ—°•ÃπÖ’ë•ºÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπµ’Õ•çQ•µï»ÄÙÄƒ–Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂ5’Õ•ç°Ω…ê†§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ!Ö’Õ”Ò»ÅÕç°›•πù–ÅÖ’òΩÈ‘ÏÅÖç†ÅŸï…Õç°›•πëï–∞Å›ïπ∏ÅµÖ∏Åë…•ππï∏Å•Õ–∞4(ÄÄÄÄººÅëÖµ•–Åë•îÅ-Öµï…ÑÅëï∏Å%ππïπ…Ö’¥ÅÕ•ï°–∏4(ÄÄÄÅçΩπÕ–ÅëΩΩ…QÖ…ùï–ÄÙÅÃπ°Ω’Õï=¡ï∏Ä¸Ä¥ƒ∏‡‘ÄËÄ¿Ï4(ÄÄÄÅ—°•Ãπ°Ω’ÕïΩΩ…πù±îÄ¨ÙÄ°ëΩΩ…QÖ…ùï–Ä¥Å—°•Ãπ°Ω’ÕïΩΩ…πù±î§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä‹§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ°Ω’ÕïΩΩ»§Å—°•Ãπ°Ω’ÕïΩΩ»π…Ω—Ö—•Ω∏π‰ÄÙÅ—°•Ãπ°Ω’ÕïΩΩ…πù±îÏ4(ÄÄÄÄººÅëç°ï»Åë•…ï≠–Åâïùï°âÖ…ï»Å9Aµ#ë’Õï»ÅŸï…Õç°›•πëï∏∞Å›ïπ∏ÅµÖ∏Åë…•ππï∏Å•Õ–4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å†ÅΩòÅ—°•Ãπïπ—ï…Öâ±ï!Ω’ÕïÃ§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥Å†π‡Ï4(ÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥Å†πËÏ4(ÄÄÄÄÄÅçΩπÕ–ÅçΩÃÄÙÅ5Ö—†πçΩÃ°†π…Ω–§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕ•∏ÄÙÅ5Ö—†πÕ•∏°†π…Ω–§Ï4(ÄÄÄÄÄÅçΩπÕ–Å±‡ÄÙÅë‡Ä®ÅçΩÃÄ¥ÅëËÄ®ÅÕ•∏Ï4(ÄÄÄÄÄÅçΩπÕ–Å±ËÄÙÅë‡Ä®ÅÕ•∏Ä¨ÅëËÄ®ÅçΩÃÏ4(ÄÄÄÄÄÅ†π…ΩΩòπŸ•Õ•â±îÄÙÄÑ°5Ö—†πÖâÃ°±‡§ÄÅ†π‹ÄºÄ»ÄòòÅ5Ö—†πÖâÃ°±Ë§ÄÅ†πêÄºÄ»§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ-Öµï…ÑÄ°•π≠∞∏ÅIÖπëë…ï°ï∏Å•¥Å5Ö’ÃµÖ±±âÖç¨§4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï5Ω’ÕïëùïQ’…∏°ë–§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïÖµï…Ñ°ë–§Ï4(ÄÄÄÄººÅM—’ôîÄ»ÿËÅ%∏Åëï»ÅYΩ…Õç°Ö‘Ä°	Ö…â•ï»Ω5ïª§ÅÕ—ï°–Åë•îÅ•ù’»ÅÖ’òÅëï»ÅÒ°πîÅ›ï•–4(ÄÄÄÄººÅÖ◊}ï…°Ö±àÅëï»Å]ï±–ÉäLÅë•ïÕîÅAΩÕ•—•Ω∏ÅëÖ…òÅ9%Å•∏Åëï∏ÅM¡•ï±Õ—ÖπêÅ›Öπëï…∏∞4(ÄÄÄÄººÅÕΩπÕ–Å±Öπëï–Åëï»ÅM¡•ï±ï»Åâï•¥ÅMç°±•ó}ï∏Å•¥Å]ÖÕÕï»Ä°IΩππÂÃÅ	’ú§∏4(ÄÄÄÅ•òÄ†Ö—°•Ãπ¡…ïŸ•ï›5Ωëî§ÅÃπ¡ΩÃÄÙÅÏÅ‡ËÅ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä®Äƒ¿§ÄºÄƒ¿∞ÅËËÅ5Ö—†π…Ω’πê°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ®Äƒ¿§ÄºÄƒ¿ÅÙÏ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄÃ¿ËÅ	•Ω¥µï›•ç°—îÄ¿∏∏ƒÅµ•–Å›ï•ç°ï¥Éqâï…ùÖπùÕÕ—…ï•ôï∏4(ÄÄÄ®Ä°¯Ã‡Å¥ÅÖ±—îÅ]ï±–ÄÙÅ¯ÿ‘Å¥Åπï’îÅ]ï±–Å’¥Å©ïëîÅ	•Ω¥µ…ïπÈî§∞ÅëÖµ•–4(ÄÄÄ®Å1•ç°–Ω9ïâï∞ΩAÖ…—•≠ï∞ÅÕÖπô–ÉÒâï…â±ïπëï∏ÅÕ—Ö—–Å°Ö…–ÅÈ‘Å›ïç°Õï±∏∏4(ÄÄÄ®Åiïπ—…ï∏ΩIÖë•ï∏Å›•îÅQï……Ö•∏µë…â’πúÄ°Ö±—îÅ-ΩΩ…ë•πÖ—ï∏§∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅâ•Ωµï]ï•ù°—Ã°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–ÅΩ‡ÄÙÅ‡ÄºÅ]=I1}M1Ï4(ÄÄÄÅçΩπÕ–ÅΩËÄÙÅËÄºÅ]=I1}M1Ï4(ÄÄÄÅçΩπÕ–Å‹ÄÙÄ°ç‡ËÅπ’µâï»∞ÅçËËÅπ’µâï»∞Å»ËÅπ’µâï»§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ5Ö—†π°Â¡Ω–°Ω‡Ä¥Åç‡∞ÅΩËÄ¥ÅçË§Ï4(ÄÄÄÄÄÅ…ï—’…∏ÅÕµΩΩ—†¿ƒ†°»Ä¨ÄÃ‡Ä¥Åê§ÄºÄ‹ÿ§Ï4(ÄÄÄÅÙÏ4(ÄÄÄÅ…ï—’…∏ÅÏ4(ÄÄÄÄÄÅô…ΩÕ–ËÅ‹†¥ƒÿ¿∞Ä¥»¿‘∞Ä‰‘§∞4(ÄÄÄÄÄÅëïÕï…–ËÅ‹†»Ã‘∞Ä¥‘‡∞Ä‡‡§∞4(ÄÄÄÄÄÅµΩΩ»ËÅ‹†ƒ‹‘∞Ä‹¿∞Äÿ»§∞4(ÄÄÄÄÄÅÖÕ†ËÅ‹†»Ã‡∞Ä¥»ƒ‡∞Äƒ¿‘§∞4(ÄÄÄÄÄÅù…ïï∏ËÅ5Ö—†πµÖ‡°‹†¥‹¿∞Äƒ¿∞Ä‹¿§∞Å‹†¥‰‡∞Ä–‡∞ÄÃ–§§∞4(ÄÄÄÄÄÅ°•±±ÃËÅ‹†¥»‘‡∞Ä‘»∞Ä‰‘§∞4(ÄÄÄÄÄÅ°Ö…âΩ»ËÅ‹†¥ƒÿ‘∞Ä‡‡∞Ä–¿§∞4(ÄÄÄÅÙÏ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ–ƒËÅ-Ö…—îÅÖ’ôëïç≠ï∏∏Å	ï•¥Å1Ö’ôï∏Å•∏Åëï»ÅΩôôïπï∏Å]ï±–Å›•…êÅï•∏4(ÄÄÄ®ÅIÖë•’ÃÅ’¥Åëï∏ÅM¡•ï±ï»ÅëÖ’ï…°Öô–Å¡…ºÅ°Ö…Ö≠—ï»ÅÖ’ôùïëïç≠–ÏÅ=…—î4(ÄÄÄ®Ä°M”ëë—îΩ’πùïΩπÃΩMï°ïπÕﬂÒ…ë•ù≠ï•—ï∏§Å›ï…ëï∏Åâï§Åπªë°ï…’πúÅïπ—ëïç≠–4(ÄÄÄ®Å’πêÅùïâï∏Åï•πµÖ±•úÅa@∏Å%∏Å%πÕ—ÖπÈï∏Ωë•—Ω»ΩYΩ…Õç°Ö‘Å¡ÖÕÕ•ï…–Åπ•ç°—Ã∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï•ÕçΩŸï…‰†§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ¡…ïŸ•ï›5ΩëîÅÒÅ—°•Ãπïë•—Ω…ç—•Ÿî§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅ•òÄ°¿π‡Ä¯Å%9MQ9}`§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Åçï±±-ï‰ÄÙÅÄëÌ5Ö—†πô±ΩΩ»°¿π‡ÄºÄƒ‹•ÙËëÌ5Ö—†πô±ΩΩ»°¿πËÄºÄƒ‹•ıÄÏ4(ÄÄÄÅ•òÄ°çï±±-ï‰ÄÙÙÙÅ—°•Ãπ±ÖÕ—•ÕçΩŸï…Â-ï‰§Å…ï—’…∏Ï4(ÄÄÄÅ—°•Ãπ±ÖÕ—•ÕçΩŸï…Â-ï‰ÄÙÅçï±±-ï‰Ï4(ÄÄÄÅçΩπÕ–ÅÕ–ÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅÕ–πë•ÕçΩŸï…ïëï±±ÃÄ¸¸ÙÅmtÏ4(ÄÄÄÅÕ–πë•ÕçΩŸï…ïëAΩ•ÃÄ¸¸ÙÅlâÕ—Öë–âtÏ4(ÄÄÄÅçΩπÕ–Å≠πΩ›∏ÄÙÅπï‹ÅMï–°Õ–πë•ÕçΩŸï…ïëï±±Ã§Ï4(ÄÄÄÅ±ï–Åç°ÖπùïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å≠ï‰ÅΩòÅë•ÕçΩŸï…Âï±±Õ…Ω’πê°¿π‡∞Å¿πË∞Å%M=YIe}I%UL§§ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ö≠πΩ›∏π°ÖÃ°≠ï‰§§ÅÏÅ≠πΩ›∏πÖëê°≠ï‰§ÏÅç°ÖπùïêÄÙÅ—…’îÏÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°ç°Öπùïê§ÅÕ–πë•ÕçΩŸï…ïëï±±ÃÄÙÅl∏∏π≠πΩ›πtÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å¡Ω§ÅΩòÅA=%L§ÅÏ4(ÄÄÄÄÄÅ•òÄ°Õ–πë•ÕçΩŸï…ïëAΩ•Ãπ•πç±’ëïÃ°¡Ω§π•ê§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ•òÄ°5Ö—†π°Â¡Ω–°¿π‡Ä¥Å¡Ω§π‡∞Å¿πËÄ¥Å¡Ω§πË§ÄÙÅA=%}%M=YIe}I%UL§ÅÏ4(ÄÄÄÄÄÄÄÅÕ–πë•ÕçΩŸï…ïëAΩ•Ãπ¡’Õ†°¡Ω§π•ê§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å·¿ÄÙÅ%M=YIe}a@ÏÄººÅM—’ôîÄ–Ãº–ÿËÅ›ïπ•ùï»Åa@∞Å≥ëπùï…ï»Å’ôïπ—°Ö±–Å©îÅïâ•ï–4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~^Îæ‚<Å=…–Åïπ—ëïç≠–ËÄëÌ¡Ω§ππÖµïÙÄ†¨ëÌ·¡ÙÅa@•Ä∞Äàçôôî¿‡»à§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπùÖ•πa¿°·¿§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âç°•µîà§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄ‘ƒÄ°IÖ•πï»§ËÅ9’»Åï•ùïπîÅ…Ö≠—•Ω∏Ä¨Åπï’—…Ö±îÅQ•ïôïπÕ—Öë–ÅÕ•πê4(ÄÄÄ®ÅÕ•ç°ï»∏Å%∏Åï•πï»Åô…ïµëï∏Å…Ö≠—•ΩπÃµ!Ö’¡—Õ—Öë–ÅâïÕç°•ó}ï∏Åë•ç†4(ÄÄÄ®ÅM—Öë—›Öç°ï∏Å’πêÅYï…—ï•ë•ùï»Ä°Õ•µ’±•ï…—îÅM¡•ï±ï»§∏Å]Ö…π’πúÅÖ∏Åëï»4(ÄÄÄ®Å…ïπÈîÄ¨Å≠’…ÈîÅπÖëïπô…•Õ–Ä°Ö’ç†ÅõÒ»ÅÖ±—îÅ°Ö…Ö≠—ï…î∞Åë•îÅëΩ…–4(ÄÄÄ®ÅÖ’Õ±Ωùù—ï∏§∞ÅëÖπÖç†ÅYï…—ï•ë•ùï»µ]ï±±ï∏∞Åâ•ÃÅë‘ÅëÖÃÅïâ•ï–ÅŸï…≥ëÕÕ–∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïÖç—•ΩπQï……•—Ω…‰†§ÅÏ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅçΩπÕ–Åëïôïπëï…ÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπ¡Ÿ¡5ΩëîÄÙÙÙÄâ—ï……•—Ω…‰à§Ï4(ÄÄÄÅçΩπÕ–Åç±ïÖ…ïôïπëï…ÃÄÙÄ°µïÕÕÖùî¸ËÅÕ—…•πú§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅ•òÄ°ëïôïπëï…Ãπ±ïπù—†ÄÙÙÙÄ¿§Å…ï—’…∏Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅëïôïπëï…Ã§Å—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯Åîπ¡Ÿ¡5ΩëîÄÑÙÙÄâ—ï……•—Ω…‰à§Ï4(ÄÄÄÄÄÅ•òÄ°µïÕÕÖùî§Å—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°µïÕÕÖùî∞ÄàçÑ’êŸÑ‹à§Ï4(ÄÄÄÅÙÏ4(ÄÄÄÅ•òÄ†4(ÄÄÄÄÄÅ—°•Ãπ¡…ïŸ•ï›5ΩëîÅÒÅ—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰ÅÒÅ—°•Ãπ•π’πùïΩ∏ÅÒ4(ÄÄÄÄÄÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•ÃπÕ—Ö—îπ°¿ÄÙÄ¿ÅÒÅ¿π‡Ä¯Å%9MQ9}`4(ÄÄÄÄ§ÅÏ4(ÄÄÄÄÄÅç±ïÖ…ïôïπëï…Ã†§Ï4(ÄÄÄÄÄÅ—°•Ãπ—ï……•—Ω…Â•—‰ÄÙÄààÏ4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å–ÅΩòÅQ%=9}QII%Q=I%L§ÅÏ4(ÄÄÄÄÄÅ•òÄ°–πôÖç—•Ω∏ÄÙÙÙÅ—°•ÃπÕ—Ö—îπôÖç—•Ω∏§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ5Ö—†π°Â¡Ω–°¿π‡Ä¥Å–π‡∞Å¿πËÄ¥Å–πË§Ï4(ÄÄÄÄÄÅ•òÄ°êÄ¯Å–π»ÄòòÅêÄÅ–π»Ä¨Ä»¿ÄòòÅ—°•ÃππΩ‹Ä¥Å—°•Ãπ—ï……•—Ω…Â]Ö…πïë–Ä¯Ä»‘§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ—ï……•—Ω…Â]Ö…πïë–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÄÄÄÄÅÉäjÄÅ…ïµëïÃÅ…Ö≠—•ΩπÕùïâ•ï–ËÄëÌ–πç•—ÂÙÅùï£Ÿ…–ÄëÌQ%=9Mm–πôÖç—•ΩπtππÖµïÙ∏Å	ï—…•——Õ–Åë‘Åë•îÅM—Öë–∞ÅâïÕç°•ó}ï∏Åë•ç†ÅM—Öë—›Öç°ï∏Å’πêÅM¡•ï±ï»µYï…—ï•ë•ùï»ÑÅM•ç°ï»ÅÕ•πêÅπ’»Åëï•πîÅï•ùïπîÅ!Ö’¡—Õ—Öë–Å’πêÅë•îÅπï’—…Ö±îÅQ•ïôïπÕ—Öë–πÄ∞4(ÄÄÄÄÄÄÄÄÄÄàçôôà‹—êà∞4(ÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å—ï……•—Ω…‰ÄÙÅôÖç—•ΩπQï……•—Ω…Â–°¿π‡∞Å¿πË§Ï4(ÄÄÄÅçΩπÕ–Å°ΩÕ—•±îÄÙÅ—ï……•—Ω…‰ÄòòÅ—ï……•—Ω…‰πôÖç—•Ω∏ÄÑÙÙÅ—°•ÃπÕ—Ö—îπôÖç—•Ω∏Ä¸Å—ï……•—Ω…‰ÄËÅπ’±∞Ï4(ÄÄÄÅ•òÄ†Ö°ΩÕ—•±î§ÅÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ—ï……•—Ω…Â•—‰§ÅÏ4(ÄÄÄÄÄÄÄÅç±ïÖ…ïôïπëï…Ã°Å‘Å°ÖÕ–ÄëÌ—°•Ãπ—ï……•—Ω…Â•—ÂÙÅŸï…±ÖÕÕï∏ÉäLÅë•îÅYï…—ï•ë•ùï»Å±ÖÕÕï∏ÅŸΩ∏Åë•»ÅÖàπÄ§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ—ï……•—Ω…Â•—‰ÄÙÄààÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ—ï……•—Ω…Â•—‰ÄÑÙÙÅ°ΩÕ—•±îπç•—‰§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ—ï……•—Ω…Â•—‰ÄÙÅ°ΩÕ—•±îπç•—‰Ï4(ÄÄÄÄÄÅ—°•Ãπ—ï……•—Ω…Â…ÖçïUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨ÄÿÏ4(ÄÄÄÄÄÅ—°•Ãπ—ï……•—Ω…Â]ÖŸï–ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†4(ÄÄÄÄÄÄÄÅÉ¬~j†ÄëÌ°ΩÕ—•±îπç•—ÂÙÅ•Õ–Åôï•πë±•ç°ïÃÅïâ•ï–Ä†ëÌQ%=9Mm°ΩÕ—•±îπôÖç—•ΩπtππÖµïÙ§ÑÅ‘Å°ÖÕ–ÄÿÅMï≠’πëï∏∞Å’¥ÅÈ‘Åô±•ï°ï∏ÉäLÅëÖπ∏ÅâïÕç°•ó}ï∏Åë•ç†ÅM—Öë—›Öç°ï∏Å’πêÅYï…—ï•ë•ùï»ÖÄ∞4(ÄÄÄÄÄÄÄÄàçïòÂÑÂÑà∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌ—°•ÃπÕ—Ö—îππÖµïÙÅâï—…•—–Åôï•πë±•ç°ïÃÅïâ•ï–ËÄëÌ°ΩÕ—•±îπç•—ÂÙÄ†ëÌQ%=9Mm°ΩÕ—•±îπôÖç—•ΩπtππÖµïÙ§πÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†ââ±Ωç¨à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹ÄÅ—°•Ãπ—ï……•—Ω…Â…ÖçïUπ—•∞§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅÖ±•ŸîÄÙÅëïôïπëï…Ãπô•±—ï»†°î§ÄÙ¯ÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§π±ïπù—†Ï4(ÄÄÄÅ•òÄ°Ö±•ŸîÄ¯ÙÄ–ÅÒÅ—°•ÃππΩ‹ÄÅ—°•Ãπ—ï……•—Ω…Â]ÖŸï–§Å…ï—’…∏Ï4(ÄÄÄÅ—°•Ãπ—ï……•—Ω…Â]ÖŸï–ÄÙÅ—°•ÃππΩ‹Ä¨Ä»‘Ï4(ÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ5Ö—†πµÖ‡†ƒ»∞Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä¨Ä»§Ï4(ÄÄÄÅçΩπÕ–ÅôÖç—•Ωπ9ÖµîÄÙÅQ%=9Mm°ΩÕ—•±îπôÖç—•ΩπtππÖµîÏ4(ÄÄÄÅçΩπÕ–ÅÕ¡Ö›πÃËÅmπïµÂQÂ¡î∞ÅÕ—…•πùumtÄÙÅl4(ÄÄÄÄÄÅlââÖπë•–à∞ÅÅM—Öë—›Öç°îÄëÌ°ΩÕ—•±îπç•—ÂÙÅlëÌôÖç—•Ωπ9ÖµïıuÅt∞4(ÄÄÄÄÄÅlââÖπë•–à∞ÅÅM—Öë—›Öç°îÄëÌ°ΩÕ—•±îπç•—ÂÙÅlëÌôÖç—•Ωπ9ÖµïıuÅt∞4(ÄÄÄÄÄÅlâÕç°ÖµÖπîà∞ÅÅYï…—ï•ë•ùï»ÅlëÌôÖç—•Ωπ9ÖµïıtÄ°Õ•µ’±•ï…–•Åt∞4(ÄÄÄÄÄÅlââÖπë•–à∞ÅÅYï…—ï•ë•ùï»ÅlëÌôÖç—•Ωπ9ÖµïıtÄ°Õ•µ’±•ï…–•Åt∞4(ÄÄÄÅtÏ4(ÄÄÄÅÕ¡Ö›πÃπÕ±•çî°Ö±•Ÿî§πôΩ…Öç††°m—Â¡î∞ÅπÖµït∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÑÄÙÄ°§ÄºÄ–§Ä®Å5Ö—†πA$Ä®Ä»Ä¨Å—°•ÃππΩ‹ÄîÄÃÏ4(ÄÄÄÄÄÅçΩπÕ–Åï‡ÄÙÅ¿π‡Ä¨Å5Ö—†πÕ•∏°Ñ§Ä®Äƒ‹Ï4(ÄÄÄÄÄÅçΩπÕ–ÅïËÄÙÅ¿πËÄ¨Å5Ö—†πçΩÃ°Ñ§Ä®Äƒ‹Ï4(ÄÄÄÄÄÅçΩπÕ–ÅôΩîÄÙÅ—°•ÃπµÖ≠ïπïµ‰°—Â¡î∞Åï‡∞ÅïË∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµî∞Å±ïŸï∞ËÅ±Ÿ∞∞Å°¡5’±–ËÄ»∏–∞Åëµù5’±–ËÄƒÄ¨Å—°•ÃπÕ—Ö—îπ±ïŸï∞Ä®Ä¿∏¿‹∞4(ÄÄÄÄÄÄÄÅ·¡5’±–ËÄ¿∏»‘∞Å¡Ÿ¡5ΩëîËÄâ—ï……•—Ω…‰à∞ÅôÖç—•Ωπ9Öµî∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅôΩîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÅôΩîπÕ°ΩΩ—êÄÙÄ¿∏‡Ä¨Å§Ä®Ä¿∏‘Ï4(ÄÄÄÅÙ§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>‰ÄëÌ°ΩÕ—•±îπç•—ÂÙÅŸï…—ï•ë•ù–ÅÕ•ç†ËÅM—Öë—›Öç°ï∏Å’πêÅM¡•ï±ï»µYï…—ï•ë•ùï»Ä°Õ•µ’±•ï…–§ÅâïÕç°•ó}ï∏Åë•ç†ÑÅ±•ï°îÅÖ’ÃÅëï»ÅM—Öë–ÅΩëï»ÅØëµ¡ôîÅë•ç†Å…Ö’ÃÖÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†âù’πÕ°Ω–à§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïiΩπî†§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ¡…ïŸ•ï›5Ωëî§Å…ï—’…∏Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï•ÕçΩŸï…‰†§Ï4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅ±ï–ÅÈΩπîÄÙÄâ]•±ëπ•ÃÅŸΩ∏Å’…Ö±•ÃàÏ4(ÄÄÄÅ•òÄ°—°•Ãπ•πIÖ•ê§ÅÈΩπîÄÙÅÄëÌ—°•Ãπ…Ö•ëI’∏¸πëïòππÖµîÄ¸¸ÅI%ππÖµïÙÄ°IÖ•ê•ÄÏ4(ÄÄÄÅï±ÕîÅ•òÄ°—°•Ãπ•π’πùïΩ∏§ÅÈΩπîÄÙÅ—°•Ãπë’πùïΩπI’∏Ä¸ÅÄëÌ—°•Ãπë’πùïΩπI’∏πëïòππÖµïÙÄ°·¡ïë•—•Ω∏•ÄÄËÄâ·¡ïë•—•Ω∏àÏ4(ÄÄÄÅï±ÕîÅ•òÄ°—°•Ãπ•π’•±ë!Ö±∞§ÅÈΩπîÄÙÅ—°•ÃπÕ—Ö—îπù’•±êÄ¸ÅÅ•±ëïπ°Ö±±îÅŸΩ∏ÄëÌ—°•ÃπÕ—Ö—îπù’•±ëıÄÄËÄâ•±ëïπ°Ö±±îàÏ4(ÄÄÄÅï±ÕîÅ•òÄ°—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ¿π‡Ä¥ÅU9II=U9}%Qdπ‡Ï4(ÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ¿πËÄ¥ÅU9II=U9}%QdπËÏ4(ÄÄÄÄÄÅÈΩπîÄÙÅëËÄÄ¥ƒÃ‘Ä¸ÄâQ•ïôïπÕ—Öë–É
‹Å5ï•Õ—ï…°Ö±±ï∏Ä°Ö±±îÅ	ï…’ôî§à4(ÄÄÄÄÄÄÄÄËÅëËÄ¯Äƒ–‘Ä¸ÄâQ•ïôïπÕ—Öë–É
‹Å!Ö’¡—âÖ°π°Ωòà4(ÄÄÄÄÄÄÄÄËÅë‡Ä¯Äƒƒ¿Ä¸ÄâQ•ïôïπÕ—Öë–É
‹Å5Ö…≠–Åëï»ÅŸ•ï»Å	Öππï»à4(ÄÄÄÄÄÄÄÄËÅë‡ÄÄ¥ƒƒ¿Ä¸ÄâQ•ïôïπÕ—Öë–É
‹Å]Ω°πŸ•ï…—ï∞à4(ÄÄÄÄÄÄÄÄËÄâQ•ïôïπÕ—Öë–É
‹Å…•ïëïπÕ¡±Ö—ËÄ°πï’—…Ö∞§àÏ4(ÄÄÄÅÙ4(ÄÄÄÅï±ÕîÅ•òÄ°—°•Ãπ•π!Ω’Õï%πÕ—Öπçî§ÅÈΩπîÄÙÅÅï•∏Å!Ö’ÃÄ°%ππïπ…Ö’¥§É
‹ÅM—’ôîÄëÌ°Ω’ÕïM—Öùï=ò°—°•ÃπÕ—Ö—î•Ùº—ÄÏ4(ÄÄÄÅï±ÕîÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ‘ÃËÅ…ø}îÅïâ•ï—îÉäLÅëï»Å=…–Åµ•–Åëï¥Å≠±ï•πÕ—ï∏ÅπΩ…µ•ï…—ï∏4(ÄÄÄÄÄÄººÅâÕ—ÖπêÄ°π—ôï…π’πúÉ‹Åïâ•ï—Õ…Öë•’Ã§Åùï›•ππ–∞ÅÕΩ±ÖπùîÅµÖ∏Å•∏4(ÄÄÄÄÄÄººÅÕï•πï¥ÅIÖë•’ÃÅ•Õ–∏ÅMºÅëïç≠ï∏Åë•îÅQï……•—Ω…•ï∏Åë•îÅùÖπÈîÅ-Ö…—î4(ÄÄÄÄÄÄººÅÖàÅ’πêÅÕ•πêÅ≠±Ö»ÅŸΩπï•πÖπëï»ÅÖâùïù…ïπÈ–∏4(ÄÄÄÄÄÅ±ï–ÅâïÕ–ÄÙÄƒÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¡Ω§ÅΩòÅA=%L§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…Öë•’ÃÄÙÅi=9}I%UMm¡Ω§π•ëtÄ¸¸Äÿ»Ä®Å]=I1}M1Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕçΩ…îÄÙÅ5Ö—†π°Â¡Ω–°¿π‡Ä¥Å¡Ω§π‡∞Å¿πËÄ¥Å¡Ω§πË§ÄºÅ…Öë•’ÃÏ4(ÄÄÄÄÄÄÄÅ•òÄ°ÕçΩ…îÄÅâïÕ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅâïÕ–ÄÙÅÕçΩ…îÏ4(ÄÄÄÄÄÄÄÄÄÅÈΩπîÄÙÅ¡Ω§ππÖµîÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ†4(ÄÄÄÄÄÄÄÅ¿πËÄ¯Äƒ¿‡Ä®Å]=I1}M1Äòò4(ÄÄÄÄÄÄÄÅ5Ö—†π°Â¡Ω–°¿π‡Ä¨Å\†»‡‘§∞Å¿πËÄ¥Å\†»Ã‘§§Ä¯Ä‡»Ä®Å]=I1}M1Äòò4(ÄÄÄÄÄÄÄÅ5Ö—†π°Â¡Ω–°¿π‡Ä¥Å\†»Ã‘§∞Å¿πËÄ¥Å\†»Ã‡§§Ä¯Ä‡»Ä®Å]=I1}M14(ÄÄÄÄÄÄ§ÅÈΩπîÄÙÄâOÒëµïï»àÏ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‘ƒËÅ	ïÕ’ç°ÃµE’ïÕ—ÃÅëï»ÅQ•ïôïπÕ—Öë–Ä°Y•ï…—ï∞Ω	Öπ¨Ω	Ω—Õç°Öô—ï∏§4(ÄÄÄÅ•òÄ°—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ¿π‡Ä¥ÅU9II=U9}%Qdπ‡Ï4(ÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ¿πËÄ¥ÅU9II=U9}%QdπËÏ4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Äâ—•ïôïπÕ—Öë–à§Ï4(ÄÄÄÄÄÅ•òÄ°5Ö—†π°Â¡Ω–°ë‡∞ÅëË§ÄÄ––§Å—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Äâ—•ïôïπÕ—Öë–µô…•ïëïπÕ¡±Ö—Ëà§Ï4(ÄÄÄÄÄÅ•òÄ°ëËÄÄ¥ƒÃ‘§Å—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Äâ—•ïôïπÕ—Öë–µµï•Õ—ï…°Ö±±ï∏à§Ï4(ÄÄÄÄÄÅ•òÄ°ë‡Ä¯Äƒƒ¿§Å—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Äâ—•ïôïπÕ—Öë–µµÖ…≠–à§Ï4(ÄÄÄÄÄÅ•òÄ°ë‡ÄÄ¥ƒƒ¿§Å—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Äâ—•ïôïπÕ—Öë–µ›Ω°πŸ•ï…—ï∞à§Ï4(ÄÄÄÄÄÅ•òÄ°5Ö—†π°Â¡Ω–°¿π‡Ä¥Ä–ƒ‘¿∞Å¿πËÄ¥Ä»»ƒ‘§ÄÄÃ¿§Å—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Äâ—•ïôïπÕ—Öë–µâÖπ¨à§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åmï‡∞ÅïÈtÅΩòÅml¥–‹∞Ä¥–›t∞Ål–‹∞Ä¥–›t∞Ål¥–‹∞Ä–›t∞Ål–‹∞Ä–›utÅÖÃÅçΩπÕ–§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°5Ö—†π°Â¡Ω–°ë‡Ä¥Åï‡∞ÅëËÄ¥ÅïË§ÄÄ»¿§Å—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Äâ—•ïôïπÕ—Öë–µâΩ—Õç°Öô—ï∏à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïÖç—•ΩπQï……•—Ω…‰†§Ï4(ÄÄÄÅ—°•Ãπ•πMÖôïiΩπîÄÙÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰ÅÒÄ†Ö—°•Ãπ•π’πùïΩ∏ÄòòÄÖ—°•Ãπ•πIÖ•êÄòòÄÑÖÕÖôïiΩπï–°¿π‡∞Å¿πË§§Ï4(ÄÄÄÅ•òÄ°ÈΩπîÄÑÙÙÅ—°•ÃπÈΩπï9Öµî§ÅÏ4(ÄÄÄÄÄÅëïâ’ù1Ωú†âA=M%Q%=8à∞ÅÅiΩπïπ›ïç°Õï∞ÄëÌ—°•ÃπÈΩπï9ÖµïÙÉäHÄëÌÈΩπïÙÅâï§ÄëÌ5Ö—†π…Ω’πê°¿π‡•Ù∞ëÌ5Ö—†π…Ω’πê°¿πË•ÙëÌ—°•Ãπ•πMÖôïiΩπîÄ¸ÄàÄ°Õ•ç°ï…îÅiΩπî§àÄËÄàâıÄ§Ï4(ÄÄÄÄÄÅ—°•ÃπÈΩπï9ÖµîÄÙÅÈΩπîÏ4(ÄÄÄÄÄÅ•òÄ†Ö—°•ÃπŸ•Õ•—ïëiΩπïÃπ°ÖÃ°ÈΩπî§§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπŸ•Õ•—ïëiΩπïÃπÖëê°ÈΩπî§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Åïâ•ï–Åïπ—ëïç≠–ËÄëÌÈΩπïıÄ∞ÄàçåÂîŸê»à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅM—’ôîÄ»‹ËÅŸ•Õ•–¥ÅU9Åï·¡±Ω…îµi•ï±îÅâï§Å©ïëï¥Å	ï—…ï—ï∏ÅÎë°±ï∏4(ÄÄÄÄÄÄººÄ°≈’ïÕ—Ÿïπ–ÅÎë°±–Åπ’»ÅÖπùïπΩµµïπîÅE’ïÕ—Ã∞ÅΩ…—Õç°…•—–Åùïëïç≠ï±–§4(ÄÄÄÄÄÅ•òÄ°ÈΩπîπ•πç±’ëïÃ†â…Ö’›Öç°–à§§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞ÄâÕ—Öë–à§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âï·¡±Ω…îà∞ÄâÕ—Öë–à§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Å¡Ω§ÄÙÅA=%Lπô•πê†°¡Ω•ïò§ÄÙ¯Å¡Ω•ïòππÖµîÄÙÙÙÅÈΩπî§Ï4(ÄÄÄÄÄÅ•òÄ°¡Ω§§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âŸ•Õ•–à∞Å¡Ω§π•ê§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âï·¡±Ω…îà∞Å¡Ω§π•ê§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïM≠‰°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÄººÅÿƒ∏‰∏ÃÄ°IΩππ‰§ËÅ%¥Åë•—Ω»Å11Å]ï——ï…ïôôï≠—îÅÖ’ÃÉäLÅôïÕ—ïÃ4(ÄÄÄÄººÅ≠±Ö…ïÃÅQÖùïÕ±•ç°–∞Å≠ï•∏ÅIïùï∏ΩMç°πïîΩ9ïâï∞Ω]Ω±≠ï∏Ω	±•—Ë∞4(ÄÄÄÄººÅ≠ï•πîÅQÖúµ9Öç°–µ’π≠ï±°ï•–∏ÅM¡•ï∞µ]ï——ï»Åâ±ï•â–Å’πŸïÀëπëï…–∏4(ÄÄÄÅ•òÄ°—°•Ãπïë•—Ω…ç—•Ÿî§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ›ïÖ—°ï»ÄÙÄâ-±Ö»àÏ4(ÄÄÄÄÄÅ—°•Ãπç±Ωç¨ÄÙÄƒƒ∏‘Ï4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ…Ö•∏§Å—°•Ãπ…Ö•∏πŸ•Õ•â±îÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ¡Ω±±ï∏§Å—°•Ãπ¡Ω±±ï∏πŸ•Õ•â±îÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ±ïÖôÖ±∞§Å—°•Ãπ±ïÖôÖ±∞πŸ•Õ•â±îÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åç±Ω’êÅΩòÅ—°•Ãπç±Ω’ëÃ§Åç±Ω’êπŸ•Õ•â±îÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ•òÄ°—°•ÃπÕçïπîπôΩúÅ•πÕ—ÖπçïΩòÅQ!IπΩú§ÅÏÅ—°•ÃπÕçïπîπôΩúππïÖ»ÄÙÄ–¿¿ÏÅ—°•ÃπÕçïπîπôΩúπôÖ»ÄÙÄ»–¿¿ÏÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅI’°•ùï»ÅQÖúµ9Öç°–µiÂ≠±’ÃËÅM—ÖπëÖ…êÄ‹‘Åïç°—îÅ5•π’—ï∏Å¡…ºÅQÖúÄ°•πÕ—ï±±’πú§∞4(ÄÄÄÄººÅëµ•∏Å≠Öπ∏Åë•îÅiï•—ùïÕç°›•πë•ù≠ï•–ÅÈ’œë—È±•ç†ÅÕ—ï’ï…∏Ä†¿ÄÙÅAÖ’Õî§∏4(ÄÄÄÅçΩπÕ–ÅëÖÂ5•π’—ïÃÄÙÅ5Ö—†πµÖ‡†–‘∞Å5Ö—†πµ•∏†ƒ»¿∞Å—°•ÃπÕ—Ö—îπÕï——•πùÃπëÖÂ1ïπù—°5•∏Ä¸¸Ä‹‘§§Ï4(ÄÄÄÅ•òÄ†Ö—°•Ãπïë•—Ω…ç—•Ÿî§Å—°•Ãπç±Ωç¨ÄÙÄ°—°•Ãπç±Ωç¨Ä¨Ä°ë–Ä®Ä»–Ä®Å—°•ÃπÖëµ•πQ•µïM¡ïïê§ÄºÄ°ëÖÂ5•π’—ïÃÄ®Äÿ¿§§ÄîÄ»–Ï4(ÄÄÄÅçΩπÕ–ÅëÖÂPÄÙÄ°—°•Ãπç±Ωç¨Ä¥Äÿ§ÄºÄƒ»ÏÄººÄ¿ÅMΩππïπÖ’ôùÖπú∞ÄƒÅMΩππïπ’π—ï…ùÖπú4(ÄÄÄÅçΩπÕ–ÅÕ’ππù±îÄÙÅëÖÂPÄ®Å5Ö—†πA$Ï4(ÄÄÄÅçΩπÕ–ÅÕ’π!ï•ù°–ÄÙÅ5Ö—†πÕ•∏°Õ’ππù±î§Ï4(ÄÄÄÅçΩπÕ–Å•ÕÖ‰ÄÙÅ—°•Ãπç±Ωç¨Ä¯Ä‘∏ÿÄòòÅ—°•Ãπç±Ωç¨ÄÄƒ‰∏–Ï4(ÄÄÄÅ’¡ëÖ—ï!Ω’Õï]•πëΩ›‡°—°•Ãπç±Ωç¨§ÏÄººÅM—’ôîÄ»ÿËÅ±ÖÃΩ%ππïπ…Ö’¥ÅQÖúΩ9Öç°–4(ÄÄÄÅçΩπÕ–Åë’Õ¨ÄÙÅ5Ö—†πµÖ‡†¿∞ÄƒÄ¥Å5Ö—†πÖâÃ°Õ’π!ï•ù°–§Ä®Ä»∏ÿ§Ä®Ä°•ÕÖ‰Ä¸ÄƒÄËÄ¿∏»‘§Ï4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπïë•—Ω…ç—•ŸîÄ¸Å—°•Ãπïë•—Ω…ÖµAΩÃÄËÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÅçΩπÕ–ÅÕπÖ¡`ÄÙÅ5Ö—†π…Ω’πê°¿π‡ÄºÄ»§Ä®Ä»Ï4(ÄÄÄÅçΩπÕ–ÅÕπÖ¡hÄÙÅ5Ö—†π…Ω’πê°¿πËÄºÄ»§Ä®Ä»Ï4(ÄÄÄÅ—°•ÃπÕ’∏π¡ΩÕ•—•Ω∏πÕï–°ÕπÖ¡`Ä¨Å5Ö—†πçΩÃ°Õ’ππù±î§Ä®Äƒÿ¿∞Å5Ö—†πµÖ‡†ƒ–∞ÅÕ’π!ï•ù°–Ä®Äƒ‹¿§∞ÅÕπÖ¡hÄ¨Ä‹¿§Ï4(ÄÄÄÅ—°•ÃπÕ’∏π—Ö…ùï–π¡ΩÕ•—•Ω∏πÕï–°ÕπÖ¡`∞Å¿π‰∞ÅÕπÖ¡h§Ï4(ÄÄÄÅçΩπÕ–Å›ïÖ—°ï…•¥ÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ-±Ö»àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ!•—ÈîàÄ¸Äƒ4(ÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ	ïﬂŸ±≠–àÄ¸Ä¿∏‹»4(ÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÄ¸Ä¿∏–»4(ÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥àÄ¸Ä¿∏‘ÄËÄ¿∏‘»Ï4(ÄÄÄÅ—°•ÃπÕ’∏π•π—ïπÕ•—‰ÄÙÄ°•ÕÖ‰Ä¸Ä¿∏‘Ä¨Å5Ö—†πµÖ‡†¿∞ÅÕ’π!ï•ù°–§Ä®Ä»∏ÃÄËÄ¿∏Ã‡§Ä®Å›ïÖ—°ï…•¥Ï4(ÄÄÄÄººÅM—’ôîÄ»‡ËÅ%∏Å’πùïΩ∏ΩIÖ•êΩ!Ö’ÃÅÕç°ï•π–Å≠ï•πîÅMΩππîÅë’…ç†Åë•îÅïç≠îÉäL4(ÄÄÄÄººÅë’π≠±îÅ#Ÿ°±ï∏µM—•µµ’πú∞Å1ï’ç°—µ•——ï∞ΩÖç≠ï±∏Å›•…≠ï∏∏Ä°•πëΩΩ…ÃÅ’π—ï∏4(ÄÄÄÄººÅëïô•π•ï…–∞ÅëïÕ°Ö±àÅ°•ï»Åë•…ï≠–Åùï¡ÀÒô–∏§4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰§4(ÄÄÄÄÄÅ—°•ÃπÕ’∏π•π—ïπÕ•—‰Ä®ÙÄ¿∏ƒÏ4(ÄÄÄÅ•òÄ°•ÕÖ‰§Å—°•ÃπÕ’∏πçΩ±Ω»πÕï—!M0†¿∏ƒ∞Ä¿∏‘‘Ä®Åë’Õ¨Ä¨Ä¿∏ƒ»∞Ä¿∏‹»Ä¥Åë’Õ¨Ä®Ä¿∏ƒ»§Ï4(ÄÄÄÅï±ÕîÅ—°•ÃπÕ’∏πçΩ±Ω»πÕï–†¡‡Âëà·ëê§ÏÄººÅØÒ°±ïÃÅ5Ωπë±•ç°–ÅÕ—Ö—–Å’π≠ï±°ï•–4(ÄÄÄÅçΩπÕ–Å•πëΩΩ…ÃÄÙÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ï4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å›Ω…±ëY•Õ•â±îÄÙÄÖ•πëΩΩ…ÃÄòòÄÖ—°•Ãπ¡…ïŸ•ï›5ΩëîÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ—ï……Ö•π5ïÕ†§Å—°•Ãπ—ï……Ö•π5ïÕ†πŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ›Ö—ï»§Å—°•Ãπ›Ö—ï»πŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπï·—…ÖYïú§Å—°•Ãπï·—…ÖYïúπŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÄòòÅ—°•ÃπŸïù±±Ω›ïêÄòòÄÖ—°•Ãπïë•—Ω…ç—•ŸîÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ±ÖπëÕçÖ¡ïï—Ö•∞§Å—°•Ãπ±ÖπëÕçÖ¡ïï—Ö•∞πŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÄòòÅ—°•ÃπŸïù±±Ω›ïêÄòòÄÖ—°•Ãπïë•—Ω…ç—•ŸîÏÄººÅM—’ôîÄ‘»4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ±•ù°—M°Öô—Ã§Å—°•Ãπ±•ù°—M°Öô—ÃπŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÄòòÅ—°•ÃπÕ°Öô—Õ±±Ω›ïêÄòòÄÖ—°•Ãπïë•—Ω…ç—•ŸîÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ±ïÖôÖ±∞§Å—°•Ãπ±ïÖôÖ±∞πŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÄòòÅ—°•ÃπŸïù±±Ω›ïêÄòòÄÖ—°•Ãπïë•—Ω…ç—•ŸîÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ¡Ω±±ï∏§Å—°•Ãπ¡Ω±±ï∏πŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÄòòÅ—°•ÃπŸïù±±Ω›ïêÄòòÄÖ—°•Ãπïë•—Ω…ç—•ŸîÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åç±Ω’êÅΩòÅ—°•Ãπç±Ω’ëÃ§Åç±Ω’êπŸ•Õ•â±îÄÙÅ›Ω…±ëY•Õ•â±îÄòòÄÖ—°•Ãπïë•—Ω…ç—•ŸîÏÄººÅÿƒ∏‰∏Ã4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ°ïµ§π•π—ïπÕ•—‰ÄÙÄ†°•ÕÖ‰Ä¸Ä¿∏‘‘Ä¨Å5Ö—†πµÖ‡†¿∞ÅÕ’π!ï•ù°–§Ä®Ä¿∏‘ÄËÄ¿∏Ã–§Ä¨Ä°—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄ¸Äƒ∏ƒ‘ÄËÅ•πëΩΩ…ÃÄ¸Ä¿∏‘‘ÄËÄ¿§§Ä®Å›ïÖ—°ï…•¥ÏÄººÅM—’ôîÄ–‡ËÅ!Ö’ÃÅ°ï±∞∞Å≠ï•πîÅ’πÕ•ç°—âÖ…ï∏Å_ëπëî4(ÄÄÄÅ—°•Ãπ°ïµ§πçΩ±Ω»πÕï–°•ÕÖ‰Ä¸Ä¡·âôêÂî‡ÄËÄ¡‡·ôÑ·å‡§Ï4(ÄÄÄÅçΩπÕ–ÅÕ≠‰ÄÙÅ—°•ÃπÕ≠ÂQµ¿Ï4(ÄÄÄÅ•òÄ°•ÕÖ‰§ÅÕ≠‰πÕï–†¡‡ÂôåŸê‡§π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·î·Ñ¿ŸÑ§∞Åë’Õ¨Ä®Ä¿∏‹‘§Ï4(ÄÄÄÅï±ÕîÅÕ≠‰πÕï–†¡‡ƒ¿≈Ñ…Ñ§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»à§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡’ÑŸÑ‹»§∞Ä¿∏‘‘§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâÕç°ï…ïùï∏à§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡ŸÑ’Ñ—î§∞Ä¿∏ÿ§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥à§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·êÂÑ‡ŸÑ§∞Ä¿∏ÿ‡§ÏÄººÅM—’ôîÄ»‹ËÅMÖπëµïï»µM—’…¥4(ÄÄÄÅ•òÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïôÖ±∞à§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·å·ê—ëå§∞Ä¿∏–‘§Ï4(ÄÄÄÄººÅ)Ö°…ïÕÈï•—ï∏µ1•ç°—Õ—•µµ’πú4(ÄÄÄÅçΩπÕ–ÅÕïÖÕΩπ9Ω‹ÄÙÅ—°•ÃπÖëµ•πMïÖÕΩ∏Ä¸¸Å—°•ÃπÕïÖÕΩ∏Ï4(ÄÄÄÅ•òÄ°•ÕÖ‰ÄòòÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâ°ï…âÕ–à§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·î·à‡‹‡§∞Ä¿∏»»§Ï4(ÄÄÄÅï±ÕîÅ•òÄ°•ÕÖ‰ÄòòÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâ›•π—ï»à§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·å—ëçïî§∞Ä¿∏»‘§Ï4(ÄÄÄÅï±ÕîÅ•òÄ°•ÕÖ‰ÄòòÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâô…’ï°±•πúà§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·à·î¡å‡§∞Ä¿∏ƒ‡§Ï4(ÄÄÄÄººÅM—’ôîÄÿºÃ¿ËÅ1•ç°—Õ—•µµ’πúÅ©îÅ	•Ω¥∞Å›ï•ç†ÉÒâï…â±ïπëï–4(ÄÄÄÄººÄ£qâï…ùÖπùÕÕ—…ï•ôï∏ÅÕ—Ö—–Å°Ö…—ï¥Å]ïç°Õï∞ÅÖ∏Åëï»ÅiΩπïπù…ïπÈî§4(ÄÄÄÅçΩπÕ–Åâ‹ÄÙÅ•πëΩΩ…ÃÅÒÅ—°•Ãπïë•—Ω…ç—•ŸîÄ¸Åπ’±∞ÄËÅ—°•Ãπâ•Ωµï]ï•ù°—Ã°¿π‡∞Å¿πË§ÏÄººÅÿƒ∏‰∏ÃÅë•—Ω»Å≠±Ö»4(ÄÄÄÅ•òÄ°â‹§ÅÏ4(ÄÄÄÄÄÅ•òÄ°•ÕÖ‰§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°â‹π°Ö…âΩ»Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡·ôê¡ëê§∞Ä¿∏Ã‘Ä®Åâ‹π°Ö…âΩ»§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πô…ΩÕ–Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·å—ëçïî§∞Ä¿∏Ã–Ä®Åâ‹πô…ΩÕ–§Ï4(ÄÄÄÄÄÄÄÄÄÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡ÂÑ›ôê–§∞Ä¿∏Ã–Ä®Åâ‹πô…ΩÕ–§ÏÄººÅ-…•Õ—Ö±∞µÖ±Ö·‰4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πëïÕï…–Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·ò¡êÂÑ‡§∞Ä°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥àÄ¸Ä¿∏ÿ»ÄËÄ¿∏–‘§Ä®Åâ‹πëïÕï…–§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πµΩΩ»Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡Ÿò·òÿ»§∞Ä¿∏‘‘Ä®Åâ‹πµΩΩ»§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πù…ïï∏Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·Ñ·çôÑ¿§∞Ä¿∏»‘Ä®Åâ‹πù…ïï∏§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πÖÕ†Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·å–›Ñ‘»§∞Ä¿∏–‡Ä®Åâ‹πÖÕ†§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°â‹π°•±±ÃÄ¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡·Ñ·ê‡‰‡§∞Ä¿∏ÃÄ®Åâ‹π°•±±Ã§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πô…ΩÕ–Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡ŸÑ‘—Ñ‡§∞Ä¿∏Ã‡Ä®Åâ‹πô…ΩÕ–§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πµΩΩ»Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡…î—ÑÃ–§∞Ä¿∏–Ä®Åâ‹πµΩΩ»§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πÖÕ†Ä¯Ä¿§ÅÕ≠‰π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–†¡‡›ÑÕÑ»»§∞Ä¿∏Ã–Ä®Åâ‹πÖÕ†§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§πçΩ¡‰°Õ≠‰§Ï4(ÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πçΩ±Ω»πçΩ¡‰°Õ≠‰§Ï4(ÄÄÄÅ•òÄ°—°•ÃπÕ≠ÂΩµî§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ»‡ËÅ-ï•∏Å!•µµï∞Å•∏Å’πùïΩ∏ΩIÖ•êΩ%ππïπÀë’µï∏4(ÄÄÄÄÄÅ—°•ÃπÕ≠ÂΩµîπŸ•Õ•â±îÄÙÄÖ•πëΩΩ…ÃÏ4(ÄÄÄÄÄÅ•òÄ°—°•ÃπÕ—Ö…Ã§Å—°•ÃπÕ—Ö…ÃπŸ•Õ•â±îÄÙÄÖ•πëΩΩ…ÃÏ4(ÄÄÄÄÄÅ—°•ÃπÕ≠ÂΩµîπ¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Ä¿∞Å¿πË§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ≠ÂΩµîπÕçÖ±îπÕï—MçÖ±Ö»†°—°•ÃπçÖµï…ÑπôÖ»Ä®Ä¿∏‰»§ÄºÄ‡»¿§Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπÕ≠ÂUπ•ôΩ…µÃ§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ≠ÂUπ•ôΩ…µÃπ°Ω…•ÈΩ∏πŸÖ±’îπçΩ¡‰°Õ≠‰§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ≠ÂUπ•ôΩ…µÃπ—Ω¿πŸÖ±’îπçΩ¡‰°Õ≠‰§πµ’±—•¡±ÂMçÖ±Ö»°•ÕÖ‰Ä¸Ä¿∏ÿ»ÄËÄ¿∏–§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπÕ’πM¡…•—î§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅ—°•ÃπŸïçQµ¿πçΩ¡‰°—°•ÃπÕ’∏π¡ΩÕ•—•Ω∏§πÕ’à°¿§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕ’π•Õ–ÄÙÅ5Ö—†πµ•∏†‹»¿∞Å—°•ÃπçÖµï…ÑπôÖ»Ä®Ä¿∏‹‡§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ’πM¡…•—îπ¡ΩÕ•—•Ω∏πçΩ¡‰°¿§πÖëê°ë•»πµ’±—•¡±ÂMçÖ±Ö»°Õ’π•Õ–§§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ’πM¡…•—îπÕçÖ±îπÕï–††»ƒ¿Ä®ÅÕ’π•Õ–§ÄºÄ‹»¿∞Ä†»ƒ¿Ä®ÅÕ’π•Õ–§ÄºÄ‹»¿∞Äƒ§Ï4(ÄÄÄÄÄÄ°—°•ÃπÕ’πM¡…•—îπµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÅ•πëΩΩ…ÃÄ¸Ä¿ÄËÅ•ÕÖ‰Ä¸Ä¿∏‹‘Ä¨Åë’Õ¨Ä®Ä¿∏»‘ÄËÄ¿Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπµΩΩπM¡…•—î§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅµΩΩππù±îÄÙÄ†°—°•Ãπç±Ωç¨Ä¥Äƒ‡§ÄºÄƒ»§Ä®Å5Ö—†πA$Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµΩΩπ•»ÄÙÅ—°•ÃπŸïçQµ¿πÕï–°5Ö—†πçΩÃ°µΩΩππù±î§Ä®Ä¿∏‡∞Å5Ö—†πµÖ‡†¿∏ƒ‡∞Å5Ö—†πÕ•∏°µΩΩππù±î§§∞Ä¥¿∏–‘§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµΩΩπ•Õ–ÄÙÅ5Ö—†πµ•∏†‹»¿∞Å—°•ÃπçÖµï…ÑπôÖ»Ä®Ä¿∏‹‡§Ï4(ÄÄÄÄÄÅ—°•ÃπµΩΩπM¡…•—îπ¡ΩÕ•—•Ω∏πçΩ¡‰°¿§πÖëê°µΩΩπ•»πµ’±—•¡±ÂMçÖ±Ö»°µΩΩπ•Õ–§§Ï4(ÄÄÄÄÄÅ—°•ÃπµΩΩπM¡…•—îπÕçÖ±îπÕï–††ƒ»¿Ä®ÅµΩΩπ•Õ–§ÄºÄ‹»¿∞Ä†ƒ»¿Ä®ÅµΩΩπ•Õ–§ÄºÄ‹»¿∞Äƒ§Ï4(ÄÄÄÄÄÄ°—°•ÃπµΩΩπM¡…•—îπµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÅ•πëΩΩ…ÃÄ¸Ä¿ÄËÅ•ÕÖ‰Ä¸Ä¿ÄËÄ¿∏‰‘Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ±•ù°—M°Öô—Ã§ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ö—°•ÃπÕ°Öô—5Ö—Ã§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ°Öô—5Ö—ÃÄÙÅmtÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ±•ù°—M°Öô—Ãπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ5ïÕ†§Å—°•ÃπÕ°Öô—5Ö—ÃÑπ¡’Õ†°ºπµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅ—°•ÃπÕ°Öô—5Ö—Ã§Å¥πΩ¡Öç•—‰ÄÙÅ•ÕÖ‰Ä¸Ä¿∏¿‘Ä¨Åë’Õ¨Ä®Ä¿∏¿‘ÄËÄ¿Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‘»ËÅôï…πîÅ	ï…ùîÅQÖúΩ9Öç°–Å¡ÖÕÕïπêÅ”Ÿπï∏Ä°π•ç°–Å±ï’ç°—ï∏Å±ÖÕÕï∏§4(ÄÄÄÄººÅM—’ôîÄ‘ÿËÅ!Ω…•ÈΩπ–µI•πúÅôΩ±ù–Åëï¥ÅM¡•ï±ï»Å›•îÅë•îÅ!•µµï±Õ≠’¡¡ï∞ÉäL4(ÄÄÄÄººÅë•îÅù…Ö’ï∏Å	ï…ù≠ïùï∞ÅØŸππï∏Åπ•îÅ›•ïëï»Å•¥ÅâïÕ¡•ï±âÖ…ï∏Å1ÖπêÅÕ—ï°ï∏4(ÄÄÄÄººÄ°Mç…ïïπÕ°Ω–µï°±ï»§∏Å%∏Å%πÕ—ÖπÈï∏Åâ±ï•â–Åë•îÅ-ï——îÅÖ’Ã∏4(ÄÄÄÅ•òÄ°—°•Ãπë•Õ—Öπ—AïÖ≠Ã§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπë•Õ—Öπ—AïÖ≠Ãπ¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Ä¿∞Å¿πË§Ï4(ÄÄÄÄÄÅ—°•Ãπë•Õ—Öπ—AïÖ≠ÃπŸ•Õ•â±îÄÙÄÖ•πëΩΩ…ÃÄòòÄÖ—°•Ãπ¡…ïŸ•ï›5ΩëîÏ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπë•Õ—Öπ—AïÖ≠Õ5Ö–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπë•Õ—Öπ—AïÖ≠Õ5Ö–πçΩ±Ω»πÕï–°•ÕÖ‰Ä¸Ä¡·ôôôôôòÄËÄ¡‡…åÕÑ‘»§Ï4(ÄÄÄÄÄÅ•òÄ°ë’Õ¨Ä¯Ä¿§Å—°•Ãπë•Õ—Öπ—AïÖ≠Õ5Ö–πçΩ±Ω»π±ï…¿°πï‹ÅQ!IπΩ±Ω»†¡·ò¡å·Ñ‡§∞Åë’Õ¨Ä®Ä¿∏–‘§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπç°•µπïÂMµΩ≠î§ÅÏ4(ÄÄÄÄÄÄ°—°•Ãπç°•µπïÂMµΩ≠îπµÖ—ï…•Ö∞ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÅ•ÕÖ‰Ä¸Ä¿∏ÃÄËÄ¿∏ƒÿÏ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ¡Ω±±ï∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ¡Ω±±ï∏π¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Å¿π‰∞Å¿πË§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡Ω±±ï∏π…Ω—Ö—•Ω∏π‰ÄÙÅ—°•ÃππΩ‹Ä®Ä¿∏¿ƒÿÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡Ω±±ïπ5Ö–ÄÙÅ—°•Ãπ¡Ω±±ï∏πµÖ—ï…•Ö∞ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ»‹ºÃ¿ËÅÕç°›ïâïπëîÅAÖ…—•≠ï∞Å©îÅ	•Ω¥∞Å›ï•ç†ÉÒâï…â±ïπëï–4(ÄÄÄÄÄÅ¡Ω±±ïπ5Ö–πΩ¡Öç•—‰ÄÙÅ•ÕÖ‰ÄòòÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ-±Ö»àÄ¸Ä¿∏ÿÄËÄ¿∏ƒ»Ï4(ÄÄÄÄÄÅ¡Ω±±ïπ5Ö–πçΩ±Ω»πÕï–†4(ÄÄÄÄÄÄÄÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâô…’ï°±•πúàÄ¸Ä¡·ò…Ñ›åÃÄËÅÕïÖÕΩπ9Ω‹ÄÙÙÙÄâ°ï…âÕ–àÄ¸Ä¡·ê‡·Ñ—ÑÄËÄ¡·ôôîÂà¿∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ•òÄ°â‹§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åµ•·@ÄÙÄ°çΩ±Ω»ËÅπ’µâï»∞ÅΩ¡Öç•—‰ËÅπ’µâï»∞Å›ï•ù°–ËÅπ’µâï»§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°›ï•ù°–ÄÙÄ¿§Å…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅ¡Ω±±ïπ5Ö–πçΩ±Ω»π±ï…¿°—°•ÃπÕ≠ÂQµ¿»πÕï–°çΩ±Ω»§∞Å›ï•ù°–§Ï4(ÄÄÄÄÄÄÄÄÄÅ¡Ω±±ïπ5Ö–πΩ¡Öç•—‰Ä¨ÙÄ°Ω¡Öç•—‰Ä¥Å¡Ω±±ïπ5Ö–πΩ¡Öç•—‰§Ä®Å›ï•ù°–Ï4(ÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄÄÅµ•·@†¡·ôôîÂà¿∞Å•ÕÖ‰Ä¸Ä¿∏‡ÄËÄ¿∏Ã∞Åâ‹πù…ïï∏§Ï4(ÄÄÄÄÄÄÄÅµ•·@†¡·Ñ’êŸÑ‹∞Ä¿∏‘‘∞Åâ‹πµΩΩ»§ÏÄººÅM¡Ω…ï∏Å•¥Å5ΩΩ»4(ÄÄÄÄÄÄÄÅµ•·@†¡·åÃÂÖôò∞Ä¿∏‡‘∞Åâ‹πô…ΩÕ–§ÏÄººÅ-…•Õ—Ö±∞µÖ±Ö·‰ËÅ±•±ÑÅMç°•µµï»4(ÄÄÄÄÄÄÄÅµ•·@†¡·ôò·Ñ—Ñ∞Ä¿∏‰∞Åâ‹πÖÕ†§ÏÄººÅ±’–µAÖ…—•≠ï∞4(ÄÄÄÄÄÄÄÅ•òÄ°â‹πëïÕï…–Ä¯Ä¿§Å¡Ω±±ïπ5Ö–πΩ¡Öç•—‰Ä¨ÙÄ†¿∏¿‡Ä¥Å¡Ω±±ïπ5Ö–πΩ¡Öç•—‰§Ä®Åâ‹πëïÕï…–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ›Ö—ï…Qï‡§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ›Ö—ï…Qï‡πΩôôÕï–π‡ÄÙÄ°—°•ÃππΩ‹Ä®Ä¿∏¿¿‡§ÄîÄƒÏ4(ÄÄÄÄÄÅ—°•Ãπ›Ö—ï…Qï‡πΩôôÕï–π‰ÄÙÄ°—°•ÃππΩ‹Ä®Ä¿∏¿¿‘§ÄîÄƒÏ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπïë•—Ω…ç—•Ÿî§ÅÏÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÄ–¿¿ÏÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÄ»–¿¿ÏÅÙ4(ÄÄÄÅï±ÕîÅÏ4(ÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÄ¸ÄÃ¿4(ÄÄÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÄ¸Ä–ÿÄËÅ5Ö—†πµÖ‡†‘‘∞Å—°•ÃπŸ•ï›Ö»Ä®Ä¿∏‘‘§Ï4(ÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÄ¸Äƒÿ¿4(ÄÄÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÄ¸Ä»Ã¿ÄËÅ—°•ÃπŸ•ï›Ö»Ä¨Äƒ»¿Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπÕ—Ö…Ã§ÅÏ4(ÄÄÄÄÄÄ°—°•ÃπÕ—Ö…ÃπµÖ—ï…•Ö∞ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÅ•ÕÖ‰Ä¸Ä¿ÄËÄ¿∏‰Ï4(ÄÄÄÄÄÅ—°•ÃπÕ—Ö…Ãπ¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Ä¿∞Å¿πË§Ï4(ÄÄÄÄÄÅ—°•ÃπÕ—Ö…ÃπÕçÖ±îπÕï—MçÖ±Ö»†°—°•ÃπçÖµï…ÑπôÖ»Ä®Ä¿∏‰§ÄºÄ‹‡¿§Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å∞ÅΩòÅ—°•Ãπ—Ω…ç°1•ù°—Ã§Å∞π•π—ïπÕ•—‰ÄÙÅ•ÕÖ‰Ä¸ÄÃ∏‘ÄËÄ»»Ï4(ÄÄÄÄººÅ]Ω±≠ï∏ÅÈ•ï°ï∏Ä°5Ö—ï…•Ö±•ï∏ÅùïçÖç°–∞Å≠ï•∏Å—…ÖŸï…ÕîÅ¡…ºÅ…Öµî§4(ÄÄÄÅ•òÄ†Ö—°•Ãπç±Ω’ë5Ö—Ã§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπç±Ω’ë5Ö—ÃÄÙÅmtÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åç±Ω’êÅΩòÅ—°•Ãπç±Ω’ëÃ§4(ÄÄÄÄÄÄÄÅç±Ω’êπ—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ5ïÕ†§Å—°•Ãπç±Ω’ë5Ö—ÃÑπ¡’Õ†°ºπµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åç±Ω’êÅΩòÅ—°•Ãπç±Ω’ëÃ§ÅÏ4(ÄÄÄÄÄÅç±Ω’êπ¡ΩÕ•—•Ω∏π‡Ä¨ÙÅë–Ä®Ä°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥àÄ¸Ä‹ÄËÄ»∏»§Ï4(ÄÄÄÄÄÅ•òÄ°ç±Ω’êπ¡ΩÕ•—•Ω∏π‡Ä¯Äƒ¿–¿Ä®Å]=I1}M1§Åç±Ω’êπ¡ΩÕ•—•Ω∏π‡ÄÙÄ¥––¿Ä®Å]=I1}M1ÏÄººÅM—’ôîÄ‘ÿËÅùÖπÈîÅ]ï±–Å•π≠∞∏Å=Õ—±Öπëî4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅ—°•Ãπç±Ω’ë5Ö—Ã§ÅÏ4(ÄÄÄÄÄÅ¥πΩ¡Öç•—‰ÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ-±Ö»àÄ¸Ä¿∏–»ÄËÄ¿∏‡Ï4(ÄÄÄÄÄÅ¥πçΩ±Ω»πÕï–°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ-±Ö»àÄ¸Ä¡·ôôôôôòÄËÄ¡‡·Ñ‰‹Âî§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ]ÖÕÕï»µM°Öëï»ËÅiï•–∞Å!•µµï±ÃµIïô±ï·•Ω∏∞ÅMΩππïπ…•ç°—’πúÄ°M—’ôîÄ‹§4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕ’π•»ÄÙÅ—°•ÃπŸïçQµ¿πçΩ¡‰°—°•ÃπÕ’∏π¡ΩÕ•—•Ω∏§πÕ’à°¿§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅ—°•Ãπ›Ö—ï…5Ö—Ã§ÅÏ4(ÄÄÄÄÄÄÄÅ¥π’π•ôΩ…µÃπ’Q•µîπŸÖ±’îÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÄÄÄ°¥π’π•ôΩ…µÃπ’M≠‰πŸÖ±’îÅÖÃÅQ!IπΩ±Ω»§πçΩ¡‰°Õ≠‰§Ï4(ÄÄÄÄÄÄÄÄ°¥π’π•ôΩ…µÃπ’M’π•»πŸÖ±’îÅÖÃÅQ!IπYïç—Ω»Ã§πçΩ¡‰°Õ’π•»§Ï4(ÄÄÄÄÄÄÄÄ°¥π’π•ôΩ…µÃπ’M’πΩ±Ω»πŸÖ±’îÅÖÃÅQ!IπΩ±Ω»§πÕï–°•ÕÖ‰Ä¸Ä¡·ôôò…ê‡ÄËÄ¡‡·ôÑ·å‡§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅ	…’ππï∏ËÅM—…Ö°∞Å¡’±Õ•ï…–∞ÅI•πùîÅâ…ï•—ï∏ÅÕ•ç†ÅÖ’Ã∞ÅQ…Ω¡ôï∏ÅôÖ±±ï∏4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åô‡ÅΩòÅ—°•ÃπôΩ’π—Ö•π‡§ÅÏ4(ÄÄÄÄÄÄÄÅô‡πÕ—…ïÖµÃπôΩ…Öç††°Ã∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¥ÄÙÅÃπµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÄÄÄÄÅ¥πΩ¡Öç•—‰ÄÙÄ°§ÄÄ»Ä¸Ä¿∏‹»ÄËÄ¿∏‘‡§Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®ÄÿÄ¨Å§Ä®Äƒ∏Ã§Ä®Ä¿∏ƒÏ4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅô‡π…•πùÃπôΩ…Öç††°…•πú∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡†ÄÙÄ°—°•ÃππΩ‹Ä®Ä¿∏Ã»Ä¨Å§ÄºÅô‡π…•πùÃπ±ïπù—†§ÄîÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å…»ÄÙÄ¿∏Ã‘Ä¨Å¡†Ä®Ä°ô‡π…Öë•’ÃÄ¥Ä¿∏‘‘§Ï4(ÄÄÄÄÄÄÄÄÄÅ…•πúπÕçÖ±îπÕï–°…»∞Å…»∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄ°…•πúπµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÄ¿∏–»Ä®Ä†ƒÄ¥Å¡†§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅô‡πë…Ω¡ÃπùïΩµï—…‰πùï———…•â’—î†â¡ΩÕ•—•Ω∏à§ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÏ4(ÄÄÄÄÄÄÄÅô‡πë…Ω¡Ö—ÑπôΩ…Öç††°ê∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡†ÄÙÄ°—°•ÃππΩ‹Ä®Ä¿∏‘‘Ä¨Åêπ¡†§ÄîÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å…»ÄÙÅêπ»Ä®Ä†¿∏Ã‘Ä¨Å¡†Ä®Ä¿∏‡‘§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÂ‰ÄÙÅô‡π—Ω¡dÄ¥Ä°ô‡π—Ω¡dÄ¥Åô‡π›Ö—ï…d§Ä®Å¡†Ä®Å¡†Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπÕï—aeh°§∞Å5Ö—†πÕ•∏°êπÑ§Ä®Å…»∞ÅÂ‰∞Å5Ö—†πçΩÃ°êπÑ§Ä®Å…»§Ï4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÅ¡ΩÃππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅ•Õç°Õç°ﬂë…µîÅ≠…ï•Õï∏Å’π—ï»Åëï»Å=âï…ô≥ëç°î4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕç°ΩΩ∞ÅΩòÅ—°•Ãπô•Õ°Mç°ΩΩ±Ã§ÅÏ4(ÄÄÄÄÄÄÄÅÕç°ΩΩ∞πù…Ω’¿πç°•±ë…ï∏πôΩ…Öç††°ô•Õ†∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°§Ä¯ÙÄÿ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡’±ÕîÄÙÄƒÄ¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ÿÄ¨ÅÕç°ΩΩ∞π¡°ÖÕî§Ä®Ä¿∏»»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅô•Õ†πÕçÖ±îπÕï–°¡’±Õî∞Å¡’±Õî∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄ°ô•Õ†ÅÖÃÅQ!Iπ5ïÕ†§πµÖ—ï…•Ö∞ÄòòÄ††°ô•Õ†ÅÖÃÅQ!Iπ5ïÕ†§πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄ¿∏ÃÄ¨Ä¿∏»‘Ä®Ä†¿∏‘Ä¨Ä¿∏‘Ä®Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ÿÄ¨ÅÕç°ΩΩ∞π¡°ÖÕî§§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÑÄÙÅ—°•ÃππΩ‹Ä®Ä¿∏‘‘Ä¨ÅÕç°ΩΩ∞π¡°ÖÕîÄ¨Å§Ä®Äƒ∏¿‘Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å»ÄÙÄ¿∏‰Ä¨Ä°§ÄîÄÃ§Ä®Ä¿∏‘‘Ï4(ÄÄÄÄÄÄÄÄÄÅô•Õ†π¡ΩÕ•—•Ω∏πÕï–°5Ö—†πçΩÃ°Ñ§Ä®Å»∞Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»Ä¨Å§§Ä®Ä¿∏¿‡∞Å5Ö—†πÕ•∏°Ñ§Ä®Å»§Ï4(ÄÄÄÄÄÄÄÄÄÅô•Õ†π…Ω—Ö—•Ω∏π‰ÄÙÄµÑÏ4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅIïùï∏µI•πùîÅÖ’òÅ]ÖÕÕï»Å’πêÅ	Ωëï∏4(ÄÄÄÄÄÅ•òÄ†°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»à§ÄòòÅ—°•ÃππΩ‹Ä¯Å—°•Ãπ…Ö•πI•πù–ÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ…Ö•πI•πù–ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏ƒ–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…‡ÄÙÅ¿π‡Ä¨Ä°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Ä»ÿÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…ËÄÙÅ¿πËÄ¨Ä°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Ä»ÿÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ—°•Ãπ›Ö—ï…1ïŸï±–°…‡∞Å…Ë§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…‰ÄÙÅ±Ÿ∞ÄÑÙÙÅπ’±∞ÄòòÅ±Ÿ∞Ä¯Å—ï……Ö•π!ï•ù°–°…‡∞Å…Ë§Ä¸Å±Ÿ∞Ä¥Ä¿∏ƒ‡ÄËÅ—ï……Ö•π!ï•ù°–°…‡∞Å…Ë§Ä¨Ä¿∏¿»Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°πï‹ÅQ!IπYïç—Ω»Ã°…‡∞Å…‰∞Å…Ë§∞Äàççôî·ò»à∞Ä¿∏‘‘§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅ’πùïΩ∏µ#Ÿ°±ï∏ËÅQ°ïµï∏µ9ïâï∞ÅÕ—Ö—–Å!•µµï∞4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÄòòÅ—°•Ãπë’πùïΩπI’∏§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôΩùΩ±Ω»ÄÙÅ—°•Ãπë’πùïΩπI’∏πëïòπ•êÄÙÙÙÄâô…ΩÕ—°Ωï°±îàÄ¸Ä¡‡Ã‰‘ÿŸà4(ÄÄÄÄÄÄÄÄÄÄËÅ—°•Ãπë’πùïΩπI’∏πëïòπ•êÄÙÙÙÄâµΩΩ……’•πîàÄ¸Ä¡‡…î–»Ã¿4(ÄÄÄÄÄÄÄÄÄÄËÅ—°•Ãπë’πùïΩπI’∏πëïòπ•êÄÙÙÙÄâù±’—≠Öµµï»àÄ¸Ä¡‡ÕÑ»¿ƒ‡4(ÄÄÄÄÄÄÄÄÄÄËÅ—°•Ãπë’πùïΩπI’∏πëïòπ•êÄÙÙÙÄâ›ï•π≠ï±±ï»àÄ¸Ä¡‡ÃÃ»‰≈îÄËÄ¡‡…å»‹ÃÃÏ4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πçΩ±Ω»πÕï–°ôΩùΩ±Ω»§Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÄƒ–Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÄ‹‡Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§πÕï–°ôΩùΩ±Ω»§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•πIÖ•ê§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ—Ω…¥ÄÙÅ—°•Ãπ…Ö•ëI’∏¸πëïòπ•êÄÙÙÙÄâÕ—’…µ—°…Ω∏àÏ4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πçΩ±Ω»πÕï–°Õ—Ω…¥Ä¸Ä¡‡…åÃ–––ÄËÄ¡‡»–≈ÑÃ‡§Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÄƒ‡Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÄƒƒ¿Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§πÕï–°Õ—Ω…¥Ä¸Ä¡‡≈å»–Ã»ÄËÄ¡‡≈Ñƒ»»‡§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ¡…ïŸ•ï›5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πçΩ±Ω»πÕï–†¡‡ÂôåŸê‡§Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÄ»ÿÏ4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÄ‰¿Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§πÕï–†¡‡ÂôåŸê‡§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄ‘ƒËÅ-…•Õ—Ö±∞µ1•ç°–Åëï»ÅQ•ïôïπÕ—Öë–ÅÕ—Ö—–Å!•µµï∞Ω]ï——ï»4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πçΩ±Ω»πÕï–†¡‡≈ê…àÃÃ§Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÄ‘‘Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÄÃÃ¿Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§πÕï–†¡‡ƒ¿≈å»»§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—Öπçî§ÅÏ4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πçΩ±Ω»πÕï–†¡‡…Ñ»–≈å§Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÄ–‘Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÄƒÿ¿Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§πÕï–†¡‡≈åƒ‹ƒ»§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅUπ—ï…›ÖÕÕï»ËÅ”Ò…≠•ÃµùÀÒπï»Å9ïâï∞∞Å≠’…ÈîÅM•ç°–4(ÄÄÄÄÄÅ•òÄ°—°•Ãπë•Ÿ•πú§ÅÏ4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πçΩ±Ω»πÕï–†¡‡¡î—Ñ’Ñ§Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÄƒÏ4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÄÃ–Ï4(ÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§πÕï–†¡‡¡î—Ñ’Ñ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅQ…’°ï∏µïç≠ï∞ÉŸôôπï∏ÅÕ•ç†Åµ•–ÅMç°›’πúÅ’πêÅ±•—Èï…∏4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•ÃπΩ¡ïπ•πù°ïÕ—Ãπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅåÄÙÅ—°•ÃπΩ¡ïπ•πù°ïÕ—Õm•tÑÏ4(ÄÄÄÄÄÅåπ–ÄÙÅ5Ö—†πµ•∏†ƒ∞Ååπ–Ä¨Åë–Ä®Äƒ∏ÿ§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÄƒÄ¥Å5Ö—†π¡Ω‹†ƒÄ¥Ååπ–∞ÄÃ§Ï4(ÄÄÄÄÄÅåπ±•êπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏‡‘Ä®ÅîÏ4(ÄÄÄÄÄÅ•òÄ°åπ–Ä¯ÙÄƒ§Å—°•ÃπΩ¡ïπ•πù°ïÕ—ÃπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅAΩ…—Ö∞ÄòÅMç°…ï•∏µ-…•Õ—Ö±±îÅë…ï°ï∏4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅºÅΩòÅ—°•ÃπÖπ•µÖ—ïê§ÅÏ4(ÄÄÄÄÄÅ•òÄ°ºππÖµîÄÙÙÙÄâ¡Ω…—Ö∞à§Åºπ…Ω—Ö—•Ω∏πËÄ¨ÙÅë–Ä®Ä¿∏‹Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°ºππÖµîÄÙÙÙÄâ›°ïï∞à§Åºπ…Ω—Ö—•Ω∏πËÄ¨ÙÅë–Ä®Ä¿∏–‘Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°ºππÖµîÄÙÙÙÄâ±•ù°—°Ω’Õîà§Åºπ…Ω—Ö—•Ω∏π‰Ä¨ÙÅë–Ä®Ä¿∏–‘Ï4(ÄÄÄÄÄÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅºπ…Ω—Ö—•Ω∏π‰Ä¨ÙÅë–Ä®Äƒ∏–Ï4(ÄÄÄÄÄÄÄÅºπ¡ΩÕ•—•Ω∏π‰ÄÙÄ†°ºπ’Õï…Ö—ÑπâÖÕïdÅÖÃÅπ’µâï»ÅÅ’πëïô•πïê§Ä¸¸Ä–∏ƒ‘§Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‡§Ä®Ä¿∏ƒ–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅ9ÖµïπÕÕç°•±ëï»Åπ’»Å•¥ÅM¡•ï∞Å’πêÅ•∏Åëï»Å;ë°îÅÈï•ùï∏4(ÄÄÄÅ—°•Ãπô…Öµî¨¨Ï4(ÄÄÄÄººÅM—’ôîÄ‡ÅAï…ôΩ…µÖπçîËÅ›ï•–Åïπ—ôï…π—îÅ-πΩ—ï∏Ω9AÃΩQ•ï…îÅπ•ç°–ÅÈï•ç°πï∏∏4(ÄÄÄÅ•òÄ°—°•Ãπô…ÖµîÄîÄ»–ÄÙÙÙÄ¿ÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄººÅÿ‘∏»∏»Ä°M—Öë–µAL§ËÅ•ù’…ï∏Ω-πΩ—ï∏Åπ’»Åâ•ÃÄ»¿¿Å¥ÅÈï•ç°πï∏ÉäL4(ÄÄÄÄÄÄººÅŸΩ…°ï»ÅŸ•ï›Ö»¨–‘Ä°U±—…ÑÄÿ¿‘Å¥§∞ÅÖ±ÕºÅ¡…Ö≠—•Õç†ÅÖ±±îÅ9AÃÅëï»4(ÄÄÄÄÄÄººÅ]ï±–Å•∏Åëï»ÅIïπëï»µ1•Õ—îÄ°©îÅ•ù’»Åë’—ÈïπëîÅ5ïÕ°ïÃ§∞ÅΩâ›Ω°∞4(ÄÄÄÄÄÄººÅ9ÖµïπÕÕç°•±ëï»ÅÖàÄ‘»Å¥ÅÖ’ÃÅÕ•πêÅ’πêÅ•ù’…ï∏Å©ïπÕï•—ÃÄ»¿¿Å¥4(ÄÄÄÄÄÄººÅÕ’â¡•·ï∞µ≠±ï•∏Åﬂë…ï∏∏Å/ëµ¡ôïπëîΩi•ï∞µïùπï»Åâ±ï•âï∏ÅÕ•ç°—âÖ»∏4(ÄÄÄÄÄÅçΩπÕ–Åç’±±•Õ–ÄÙÅ5Ö—†πµ•∏°—°•ÃπŸ•ï›Ö»Ä¨Ä–‘∞Äƒƒ¿§ÏÄººÅÿ‘∏Ã∏ƒÅ•ù’…ï∏µ1=4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅπΩëîÅΩòÅ—°•ÃππΩëïÃ§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°πΩëîπÖŸÖ•±Öâ±î§ÅπΩëîπù…Ω’¿πŸ•Õ•â±îÄÙÅπΩëîπ¡ΩÃπë•Õ—ÖπçïQº°¿§ÄÅç’±±•Õ–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åπ¡åÅΩòÅ—°•Ãππ¡çÃ§ÅÏ4(ÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿πŸ•Õ•â±îÄÙÅπ¡åπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§ÄÅç’±±•Õ–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÖπ•µÖ∞ÅΩòÅ—°•Ãπ›•±ë±•ôî§ÅÏ4(ÄÄÄÄÄÄÄÅÖπ•µÖ∞πù…Ω’¿πŸ•Õ•â±îÄÙÅÖπ•µÖ∞πù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§ÄÅç’±±•Õ–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅM—’ôîÄ»¿ËÅïùπï»Å›ï•–Å›ïúÅπ•ç°–ÅÈï•ç°πï∏Ä°Aï…ôΩ…µÖπçî§ÏÅÖ≠—•Ÿîº4(ÄÄÄÄÄÄººÅŸï…ôΩ±ùïπëîÅïùπï»Åâ±ï•âï∏ÅÕ•ç°—âÖ»∞ÅëÖµ•–Åπ•îÅï•∏Å’πÕ•ç°—âÖ…ï»4(ÄÄÄÄÄÄººÅïùπï»ÅØëµ¡ô–ÅΩëï»Åï•πï∏Å	Ö±≠ï∏ÅÈï•ù–∏4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÄÄÅîπù…Ω’¿πŸ•Õ•â±îÄÙÅîπÕ—Ö—îÄÙÙÙÄâç°ÖÕîàÅÒÅîÄÙÙÙÅ—°•Ãπ—Ö…ùï—πïµ‰4(ÄÄÄÄÄÄÄÄÄÅÒÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§ÄÅç’±±•Õ–Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ»‡ËÅ9ÖµïπÕÕç°•±ëï»Å›ï•ç†ÅôÖëï∏ÅÕ—Ö—–Å°Ö…–ÅÖ∏ΩÖ’Ã∏4(ÄÄÄÄººÅ-Öµï…ÑÅÈ‘ÅπÖ†Ä†»∞»Å¥§ÄÙÅÖ’Õùïâ±ïπëï–∞Åâ•ÃÄ‘∞‘Å¥Åï•πùïâ±ïπëï–Ï4(ÄÄÄÄººÅ›ï•–Å›ïúÅÖàÄÃ‡Å¥Å±ÖπùÕÖ¥Å›ïú∞ÅÖàÄ‘»Å¥ÅùÖπËÅÖ’Ã∏Å•±–Åô’ï»4(ÄÄÄÄººÅM¡•ï±ï»Ω9AÃΩïùπï»ÅU9ÅÕ—Ö—•Õç°îÅMç°•±ëï»Ä°πùï±Õ—ï±±ï∏∞Å!Öï’Õï»∞4(ÄÄÄÄººÅ1ΩΩ–µ1Öâï±ÃÉäò§∞Åë•îÅ©îÅÕ•ç°—âÖ»Å›Ö…ï∏ÉäLÅâ•Õ°ï»Åπ•îÅùïÈï•ù—î4(ÄÄÄÄººÅMç°•±ëï»Åâ±ï•âï∏ÅÖ’ÃÄ°≠ï•∏Å¡±Ωï—È±•ç°ïÃÅ’ô—Ö’ç°ï∏ÅÖ±±ï»Å]ïù›ï•Õï»§∏4(ÄÄÄÅ•òÄ°—°•Ãπô…ÖµîÄîÄÿÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ…≠Ω’π–ÄÙÅ—°•Ãππ¡çÃπ±ïπù—†Ä¨Å—°•Ãπïπïµ•ïÃπ±ïπù—†Ï4(ÄÄÄÄÄÅ•òÄ°µÖ…≠Ω’π–ÄÑÙÙÅ—°•Ãπ¡±Ö—ï5Ö…≠Ω’π–ÅÒÅ—°•Ãπô…ÖµîÄîÄÃ¿ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±Ö—ï5Ö…≠Ω’π–ÄÙÅµÖ…≠Ω’π–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµÖ…¨ÄÙÄ°ù…Ω’¿ËÅQ!Iπ=â©ïç–Õ∞Åπ¡åÄÙÅôÖ±Õî∞Å¡±ÖÂï»ÄÙÅôÖ±Õî§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åç°•±êÅΩòÅù…Ω’¿πç°•±ë…ï∏§4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ç°•±êππÖµîÄÙÙÙÄâπÖµï¡±Ö—îà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅç°•±êπ’Õï…Ö—Ñπ¡±Ö—ï5ÖπÖùïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°π¡å§Åç°•±êπ’Õï…Ö—Ñπ¡±Ö—ï9¡åÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¡±ÖÂï»§Åç°•±êπ’Õï…Ö—Ñπ¡±Ö—ïA±ÖÂï»ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÄÄÅµÖ…¨°—°•Ãπ¡±ÖÂï»∞ÅôÖ±Õî∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å∏ÅΩòÅ—°•Ãππ¡çÃ§ÅµÖ…¨°∏πù…Ω’¿∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅµÖ…¨°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Å—µ¡XÄÙÅ—°•Ãπ¡±Ö—ïQµ¡XÏ4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅπÖµï¡±Ö—ïIïù•Õ—…‰π±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ¡»ÄÙÅπÖµï¡±Ö—ïIïù•Õ—…Âm•tÑÏ4(ÄÄÄÄÄÄÄÅ•òÄ†ÖÕ¡»π¡Ö…ïπ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅπ—ôï…π—ïÃÅMç°•±êÄ°1ΩΩ–ÅëïÕ¡Ö›π–∞Å…’¡¡îÅπï‘ÅùïâÖ’–§ËÅÖ’ÃÅëï¥4(ÄÄÄÄÄÄÄÄÄÄººÅIïù•Õ—ï»∞ÅÖâï»Åï…Õ–Å›ïπ∏ÅïÃÅÕç°Ω∏ÅµÖ∞Åï•πùï°Öïπù–Å›Ö»∏4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°Õ¡»π’Õï…Ö—Ñπ¡±Ö—ïMïï∏§ÅπÖµï¡±Ö—ïIïù•Õ—…‰πÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÕ¡»π’Õï…Ö—Ñπ¡±Ö—ïMïï∏ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ†ÖÕ¡»π’Õï…Ö—Ñπ¡±Ö—ï5ÖπÖùïêÄòòÄÖÕ¡»π’Õï…Ö—Ñπ¡±Ö—ïM°Ω›∏§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†ÖÕ¡»πŸ•Õ•â±î§ÅçΩπ—•π’îÏÄººÅπ•îÅùïÈï•ù–Ä¥¯Åâ±ï•â–ÅÖ’Ã4(ÄÄÄÄÄÄÄÄÄÅÕ¡»π’Õï…Ö—Ñπ¡±Ö—ïM°Ω›∏ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡¿ÄÙÅÕ¡»π¡Ö…ïπ–π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÅ•òÄ†°¡¿π‡µ—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‡§®®»Ä¨Ä°¡¿πËµ—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏πË§®®»Ä¯Ä‰‘®‰‘ÄòòÄÖÕ¡»πŸ•Õ•â±î§ÅçΩπ—•π’îÏÄººÅÿ‘∏Ã∏»Åôï…∏ËÅ≠ï•∏Åùï—]Ω…±ëAΩÕ•—•Ω∏4(ÄÄÄÄÄÄÄÅÕ¡»πùï—]Ω…±ëAΩÕ•—•Ω∏°—µ¡X§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅ—µ¡Xπë•Õ—ÖπçïQº°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄ–‹ËÅ9AµMç°•±ëï»Åâ•ÃÄ‡‘Å¥Ä°ŸΩ…°ï»Ä‘»Å¥ÉäLÅ9AÃÅ›Ö…ï∏4(ÄÄÄÄÄÄÄÄººÅ≠Ö’¥ÅÈ‘Åô•πëï∏§∞Åïùπï»ΩM¡•ï±ï»Åâ±ï•âï∏Åâï§Ä‘»Å¥∏4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôÖëîÄÙÅ—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ¡…ïŸ•ï›5Ωëî4(ÄÄÄÄÄÄÄÄÄÅÒÄ°Õ¡»π’Õï…Ö—Ñπ¡±Ö—ïA±ÖÂï»ÄòòÅ—°•ÃπÕ—Ö—îπÕï——•πùÃ¸πÕ°Ω›=›π9ÖµîÄÙÙÙÅôÖ±Õî§4(ÄÄÄÄÄÄÄÄÄÄ¸Ä¿ÄººÅM—’ôîÄ–‡ËÅï•ùïπï»Å9ÖµîÅ•∏Å•πÕ—ï±±’πùï∏ÅÖâÕç°Ö±—âÖ»4(ÄÄÄÄÄÄÄÄÄÄËÅÕ¡»π’Õï…Ö—Ñπ¡±Ö—ï9¡å4(ÄÄÄÄÄÄÄÄÄÄÄÄ¸Å¡±Ö—ïÖëï=¡Öç•—‰°ë•Õ–∞Ä»∏»∞Ä‘∏‘∞Äÿ‡∞Ä‡‘§4(ÄÄÄÄÄÄÄÄÄÄÄÄËÅ¡±Ö—ïÖëï=¡Öç•—‰°ë•Õ–∞Ä»∏»∞Ä‘∏‘∞ÄÃ‡∞Ä‘»§Ï4(ÄÄÄÄÄÄÄÄ°Õ¡»πµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙ4(ÄÄÄÄÄÄÄÄÄÅôÖëîÄ®Ä†°Õ¡»π’Õï…Ö—Ñπ¡±Ö—ï	ÖÕï=¡Öç•—‰ÅÖÃÅπ’µâï»ÅÅ’πëïô•πïê§Ä¸¸Äƒ§Ï4(ÄÄÄÄÄÄÄÅÕ¡»πŸ•Õ•â±îÄÙÅôÖëîÄ¯Ä¿∏¿»Ï4(ÄÄÄÄÄÄÄÄººÅ!Ω—ô•‡Ä»–∏ƒËÅMç°•±êÅâï§Å9Öï°îÅπ•ç°–Åâ•±ëô’ï±±ïπêÅù…ΩÕÃ∏4(ÄÄÄÄÄÄÄÅçΩπÕ–Åâ‡ÄÙÅÕ¡»π’Õï…Ö—ÑπâÖÕïMçÖ±ï`ÅÖÃÅπ’µâï»ÅÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åâ‰ÄÙÅÕ¡»π’Õï…Ö—ÑπâÖÕïMçÖ±ïdÅÖÃÅπ’µâï»ÅÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅ•òÄ°â‡ÄÑÙÙÅ’πëïô•πïêÄòòÅâ‰ÄÑÙÙÅ’πëïô•πïê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅòÄÙÅ5Ö—†πµ•∏†ƒ∞Å5Ö—†πµÖ‡†¿∏Ã»∞Åë•Õ–ÄºÄ‰§§Ï4(ÄÄÄÄÄÄÄÄÄÅÕ¡»πÕçÖ±îπÕï–°â‡Ä®Åò∞Åâ‰Ä®Åò∞Äƒ§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÉäRäR ÅM—’ôîÄ‡ËÅ]ï——ï»ÄòÅ)Ö°…ïÕÈï•—ï∏ÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÄÄÅ•òÄ°—°•Ãπïë•—Ω…ç—•Ÿî§ÅÏÅ—°•Ãπ›ïÖ—°ï»ÄÙÄâ-±Ö»àÏÅ•òÄ°—°•Ãπ…Ö•∏§Å—°•Ãπ…Ö•∏πŸ•Õ•â±îÄÙÅôÖ±ÕîÏÅ…ï—’…∏ÏÅÙÄººÅÿƒ∏‰∏Ã4(ÄÄÄÄººÅ)Ö°…ïÕÈï•–ÅôΩ±ù–Åëï¥Åïç°—ï∏Å-Ö±ïπëï»Ä°ëµ•∏Å≠Öπ∏ÅÕ•îÅôïÕ—±ïùï∏§∏4(ÄÄÄÅ•òÄ†Ö—°•ÃπÖëµ•πMïÖÕΩ∏§Å—°•ÃπÕïÖÕΩ∏ÄÙÅç’……ïπ—MïÖÕΩ∏†§Ï4(ÄÄÄÅçΩπÕ–ÅÕïÖÕΩ∏ÄÙÅ—°•ÃπÖëµ•πMïÖÕΩ∏Ä¸¸Å—°•ÃπÕïÖÕΩ∏Ï4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯Å—°•Ãπ›ïÖ—°ï…Uπ—•∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ›ïÖ—°ï…Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨ÄÃ¿¿Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä»–¿ÏÄººÅ…’°•ùï»Å]ï——ï…›ïç°Õï∞Ä†◊äL‰Å5•∏∏§4(ÄÄÄÄÄÅçΩπÕ–Å…Ω±∞ÄÙÅ5Ö—†π…ÖπëΩ¥†§Ï4(ÄÄÄÄÄÄººÅ)Ö°…ïÕÈï•–Åùï›•ç°—ï–ÅëÖÃÅ]ï——ï»ËÅMΩµµï»Å≠±Ö…ï»∞Å!ï…âÕ–ÅπÖÕÃΩπïâ±•ú∞4(ÄÄÄÄÄÄººÅ]•π—ï»ÅMç°πïîÅÕ—Ö—–ÅIïùï∏∞ÅÀÒ°±•πúÅ›ïç°Õï±°Öô–Åµ•–Åï›•——ï…∏∏4(ÄÄÄÄÄÅ•òÄ°ÕïÖÕΩ∏ÄÙÙÙÄâÕΩµµï»à§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπâÖÕï]ïÖ—°ï»ÄÙÅ…Ω±∞ÄÄ¿∏ÿ»Ä¸Äâ-±Ö»àÄËÅ…Ω±∞ÄÄ¿∏‡Ä¸Äâ	ïﬂŸ±≠–àÄËÅ…Ω±∞ÄÄ¿∏‰»Ä¸ÄâIïùï∏àÄËÄâï›•——ï»àÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ÕïÖÕΩ∏ÄÙÙÙÄâ°ï…âÕ–à§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπâÖÕï]ïÖ—°ï»ÄÙÅ…Ω±∞ÄÄ¿∏Ã–Ä¸Äâ-±Ö»àÄËÅ…Ω±∞ÄÄ¿∏‘ÿÄ¸Äâ	ïﬂŸ±≠–àÄËÅ…Ω±∞ÄÄ¿∏‡Ä¸ÄâIïùï∏àÄËÅ…Ω±∞ÄÄ¿∏‰»Ä¸Äâ9ïâï∞àÄËÄâM—’…¥àÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ÕïÖÕΩ∏ÄÙÙÙÄâ›•π—ï»à§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπâÖÕï]ïÖ—°ï»ÄÙÅ…Ω±∞ÄÄ¿∏–Ä¸Äâ-±Ö»àÄËÅ…Ω±∞ÄÄ¿∏ÿÄ¸Äâ	ïﬂŸ±≠–àÄËÅ…Ω±∞ÄÄ¿∏‡‡Ä¸ÄâMç°πïïôÖ±∞àÄËÄâMç°πïïÕ—’…¥àÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπâÖÕï]ïÖ—°ï»ÄÙÅ…Ω±∞ÄÄ¿∏–ÿÄ¸Äâ-±Ö»àÄËÅ…Ω±∞ÄÄ¿∏ÿ‡Ä¸Äâ	ïﬂŸ±≠–àÄËÅ…Ω±∞ÄÄ¿∏‡‡Ä¸ÄâIïùï∏àÄËÄâï›•——ï»àÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–ÅÖππΩ’πçîËÅIïçΩ…êÒÕ—…•πú∞ÅÕ—…•πú¯ÄÙÅÏ4(ÄÄÄÄÄÄÄÅIïùï∏ËÄã¬~2üæ‚<ÅÃÅâïù•ππ–ÅÈ‘Å…ïùπï∏ÉäLÅ•Õç°îÅâïß}ï∏Å©ï—È–ÅÕç°πï±±ï»∞Å-Àë’—ï»Å›Öç°Õï∏ÅâïÕÕï»∏à∞4(ÄÄÄÄÄÄÄÅï›•——ï»ËÄãän#æ‚<Å•∏Åï›•——ï»ÅÈ•ï°–ÉÒâï»Å’…Ö±•ÃÅÖ’òÑÅ	±•—ËÅ’πêÅΩππï»Ñà∞4(ÄÄÄÄÄÄÄÅM—’…¥ËÄã¬~2´æ‚<Å•∏ÅM—’…¥ÅÈ•ï°–ÉÒâï»Å’…Ö±•ÃÅÖ’òÑà∞4(ÄÄÄÄÄÄÄÅ9ïâï∞ËÄã¬~2Øæ‚<Å9ïâï∞ÅÈ•ï°–ÅÖ’òÉäLÅÕï±—ïπîÅ•Õç°îÅâïß}ï∏Å•¥Å9ïâï∞ÉŸô—ï»∏à∞4(ÄÄÄÄÄÄÄÅMç°πïïôÖ±∞ËÄãävæ‚<ÅÃÅâïù•ππ–ÅÈ‘ÅÕç°πï•ï∏∏à∞4(ÄÄÄÄÄÄÄÅMç°πïïÕ—’…¥ËÄã¬~2£æ‚<Å•∏ÅMç°πïïÕ—’…¥Åôïù–ÉÒâï»Å’…Ö±•ÃÑà∞4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅçΩπÕ–ÅµÕúÄÙÅÖππΩ’πçïm—°•ÃπâÖÕï]ïÖ—°ï…tÏ4(ÄÄÄÄÄÅ•òÄ°µÕúÄòòÄÖ—°•Ãπµïπ’5Ωëî§Å—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°µÕú∞ÄàçÑ·å·ëêà§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅiΩπïπ›ï——ï»Å°Ö–ÅYΩ……ÖπúÄ°…ΩÕ—µÖ…¨∞Å5ΩΩ»∞Å_ÒÕ—î∞ÅY’±≠Öπ±Öπê§4(ÄÄÄÅçΩπÕ–ÅÈΩπï]ïÖ—°ï»ÄÙÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†â…ΩÕ—µÖ…¨à§4(ÄÄÄÄÄÄ¸Ä°5Ö—†πô±ΩΩ»°—°•ÃππΩ‹ÄºÄ–»¿§ÄîÄÃÄÙÙÙÄ»Ä¸ÄâMç°πïïÕ—’…¥àÄËÄâMç°πïïôÖ±∞à§4(ÄÄÄÄÄÄËÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†â9ïâï±µΩΩ»à§4(ÄÄÄÄÄÄÄÄ¸Äâ9ïâï∞à4(ÄÄÄÄÄÄÄÄËÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âMÖπëµïï»à§4(ÄÄÄÄÄÄÄÄÄÄ¸Ä°—°•ÃππΩ‹ÄîÄ–»¿Ä¯ÙÄÃÃ¿Ä¸ÄâMÖπëÕ—’…¥àÄËÄâ!•—Èîà§ÄººÅM—’ôîÄ»‹ËÅÖ±±îÅ¯‹Å5•∏∏Å¯‰¿ÅÃÅMÖπëÕ—’…¥∞ÅÕΩπÕ–Å!•—Èî4(ÄÄÄÄÄÄÄÄÄÄËÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âÕç°ï∏à§ÅÒÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âY’±≠Ö∏à§4(ÄÄÄÄÄÄÄÄÄÄÄÄ¸Ä°5Ö—†πô±ΩΩ»°—°•ÃππΩ‹ÄºÄÃÿ¿§ÄîÄÃÄÙÙÙÄ¿Ä¸Äâ-±Ö»àÄËÄâÕç°ï…ïùï∏à§4(ÄÄÄÄÄÄÄÄÄÄÄÄËÅ—°•ÃπâÖÕï]ïÖ—°ï»Ï4(ÄÄÄÅ—°•Ãπ›ïÖ—°ï»ÄÙÅ—°•ÃπÖëµ•π]ïÖ—°ï»Ä¸¸ÅÈΩπï]ïÖ—°ï»Ï4(ÄÄÄÄººÅM—’ôîÄ»‹ËÅMÖπëÕ—’…¥Åï•πµÖ∞Åâï•¥Å•πÕï—Èï∏ÅÖπØÒπë•ùï∏4(ÄÄÄÅ•òÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥àÄòòÄÖ—°•ÃπÕÖπëÕ—Ω…µ]ÖÃÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~>sæ‚<Å•∏ÅMÖπëÕ—’…¥Åôïù–ÉÒâï»ÅëÖÃÅMÖπëµïï»ÑÅM•ç°—›ï•—îÅÕ—Ö…¨Åï•πùïÕç°Àëπ≠–∏à∞Äàçî·å‡·Ñà§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°Ω…∏à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕÖπëÕ—Ω…µ]ÖÃÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥àÏ4(ÄÄÄÄººÅM•ç°—›ï•—îÅ©îÅ]ï——ï…±Öùî4(ÄÄÄÅçΩπÕ–ÅôΩù	Â]ïÖ—°ï»ËÅIïçΩ…êÒÕ—…•πú∞Åmπ’µâï»∞Åπ’µâï…t¯ÄÙÅÏ4(ÄÄÄÄÄÅMÖπëÕ—’…¥ËÅlƒ»∞Ä‡’t∞ÄººÅM—’ôîÄ»‹ËÅë•ç°—ï»∞ÅÕÖπëôÖ…âïπï»Å9ïâï∞4(ÄÄÄÄÄÅ9ïâï∞ËÅlƒ–∞Ä‰’t∞4(ÄÄÄÄÄÅMç°πïïÕ—’…¥ËÅlƒ‡∞Äƒƒ¡t∞4(ÄÄÄÄÄÅMç°πïïôÖ±∞ËÅlÃ¿∞Äƒ‡’t∞4(ÄÄÄÄÄÅÕç°ï…ïùï∏ËÅl»ÿ∞Äƒ‘¡t∞4(ÄÄÄÄÄÅ!•—ÈîËÅlÿ¿∞ÄÃ¿¡t∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–ÅôΩùIÖπùîÄÙÅôΩù	Â]ïÖ—°ï…m—°•Ãπ›ïÖ—°ï…tÏ4(ÄÄÄÅ•òÄ°ôΩùIÖπùîÄòòÄÖ—°•Ãπ•π’πùïΩ∏ÄòòÄÖ—°•Ãπ•πIÖ•êÄòòÄÖ—°•Ãπ•π’•±ë!Ö±∞ÄòòÄÖ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄòòÄÖ—°•Ãπ•πUπëï…ù…Ω’πë•—‰ÄòòÄÖ—°•Ãπë•Ÿ•πú§ÅÏ4(ÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§ππïÖ»ÄÙÅôΩùIÖπùïl¡tÏ4(ÄÄÄÄÄÄ°—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩú§πôÖ»ÄÙÅôΩùIÖπùïl≈tÏ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ»‹ËÅ	•Ω¥µ9ïâï∞µSŸπ’πúÄ°›ï•ç†ÉÒâï»ÅM≠‰µÖ…âî∞Å≠ï•∏ÅM¡…’πú§4(ÄÄÄÅ•òÄ†Ö—°•Ãπ•π’πùïΩ∏ÄòòÄÖ—°•Ãπ•πIÖ•êÄòòÄÖ—°•Ãπ•π’•±ë!Ö±∞ÄòòÄÖ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄòòÄÖ—°•Ãπ•πUπëï…ù…Ω’πë•—‰ÄòòÄÖ—°•Ãπë•Ÿ•πú§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅôΩúÄÙÅ—°•ÃπÕçïπîπôΩúÅÖÃÅQ!IπΩúÏ4(ÄÄÄÄÄÅçΩπÕ–Åâ›ΩúÄÙÅ—°•Ãπâ•Ωµï]ï•ù°—Ã°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§Ï4(ÄÄÄÄÄÅ•òÄ°â›ΩúπµΩΩ»Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅôΩúπçΩ±Ω»π±ï…¿°πï‹ÅQ!IπΩ±Ω»†¡‡’ò›Ñ‘»§∞Ä¿∏‘‘Ä®Åâ›ΩúπµΩΩ»§Ï4(ÄÄÄÄÄÄÄÅôΩúππïÖ»ÄÙÅ5Ö—†πµ•∏°ôΩúππïÖ»∞Äƒ¿Ä¨Ä†ƒÄ¥Åâ›ΩúπµΩΩ»§Ä®Äÿ¿§Ï4(ÄÄÄÄÄÄÄÅôΩúπôÖ»ÄÙÅ5Ö—†πµ•∏°ôΩúπôÖ»∞Ä‹–Ä¨Ä†ƒÄ¥Åâ›ΩúπµΩΩ»§Ä®Ä°—°•ÃπŸ•ï›Ö»Ä¥Ä‹–§§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°â›Ωúπô…ΩÕ–Ä¯Ä¿§ÅôΩúπçΩ±Ω»π±ï…¿°πï‹ÅQ!IπΩ±Ω»†¡‡·ÑŸôå‰§∞Ä¿∏ÃÿÄ®Åâ›Ωúπô…ΩÕ–§Ï4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥à§ÅôΩúπçΩ±Ω»π±ï…¿°πï‹ÅQ!IπΩ±Ω»†¡·êÂÑ‡ŸÑ§∞Ä¿∏ÿ§Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°â›ΩúπÖÕ†Ä¯Ä¿§ÅôΩúπçΩ±Ω»π±ï…¿°πï‹ÅQ!IπΩ±Ω»†¡‡ÂÑ’ÑÕÑ§∞Ä¿∏Ã‘Ä®Åâ›ΩúπÖÕ†§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ1ÖŸÑÅ¡’±Õ•ï…–∞Å	≥ë——ï»Ω	≥Ò—ï∏Å©îÅ)Ö°…ïÕÈï•–4(ÄÄÄÅôΩ»Ä°çΩπÕ–Å¥ÅΩòÅ—°•Ãπ±ÖŸÖ5Ö—Ã§ÅÏ4(ÄÄÄÄÄÅ¥πïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ÄÙÄƒ∏‹‘Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»∏ƒ§Ä®Ä¿∏–‘Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ±ïÖôÖ±∞§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å±ïÖô5Ö–ÄÙÅ—°•Ãπ±ïÖôÖ±∞πµÖ—ï…•Ö∞ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÅ±ïÖô5Ö–πçΩ±Ω»πÕï–°ÕïÖÕΩ∏ÄÙÙÙÄâ°ï…âÕ–àÄ¸Ä¡·ê‡·ÑÕÑÄËÅÕïÖÕΩ∏ÄÙÙÙÄâô…’ï°±•πúàÄ¸Ä¡·ò…Ñ›åÃÄËÅÕïÖÕΩ∏ÄÙÙÙÄâ›•π—ï»àÄ¸Ä¡·î·ïçïåÄËÄ¡‡Âççåÿ‘§Ï4(ÄÄÄÄÄÅ±ïÖô5Ö–πΩ¡Öç•—‰ÄÙÅÕïÖÕΩ∏ÄÙÙÙÄâ°ï…âÕ–àÅÒÅÕïÖÕΩ∏ÄÙÙÙÄâô…’ï°±•πúàÄ¸Ä¿∏‡ÄËÄ¿∏Ã‘Ï4(ÄÄÄÄÄÅ±ïÖô5Ö–πÕ•ÈîÄÙÅÕïÖÕΩ∏ÄÙÙÙÄâô…’ï°±•πúàÄ¸Ä¿∏»ÿÄËÄ¿∏»»Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ…Ö•∏§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕπΩ›•πúÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïôÖ±∞àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÖÕ°•πúÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâÕç°ï…ïùï∏àÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕÖπë•πúÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMÖπëÕ—’…¥àÏÄººÅM—’ôîÄ»‹ËÅMÖπêµAÖ…—•≠ï∞4(ÄÄÄÄÄÅçΩπÕ–Å…Ö•π•πúÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÅÒÅÕπΩ›•πúÅÒÅÖÕ°•πúÅÒÅÕÖπë•πúÏ4(ÄÄÄÄÄÅ—°•Ãπ…Ö•∏πŸ•Õ•â±îÄÙÅ…Ö•π•πúÄòòÄÖ—°•Ãπ¡…ïŸ•ï›5ΩëîÄòòÄÖ—°•Ãπ•π’πùïΩ∏ÄòòÄÖ—°•Ãπ•πIÖ•êÄòòÄÖ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄòòÄÖ—°•Ãπ•π’•±ë!Ö±∞ÄòòÄÖ—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ï4(ÄÄÄÄÄÅçΩπÕ–Å…Ö•π5Ö–ÄÙÅ—°•Ãπ…Ö•∏πµÖ—ï…•Ö∞ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÅ…Ö•π5Ö–πçΩ±Ω»πÕï–°ÕÖπë•πúÄ¸Ä¡·î¡à‡‹‡ÄËÅÕπΩ›•πúÄ¸Ä¡·ôôôôôòÄËÅÖÕ°•πúÄ¸Ä¡‡·Ñ›ÑŸîÄËÄ¡·ÖÖå·ëê§Ï4(ÄÄÄÄÄÅ…Ö•π5Ö–πÕ•ÈîÄÙÅÕπΩ›•πúÄ¸Ä¿∏‘‘ÄËÅÕÖπë•πúÄ¸Ä¿∏Ã‡ÄËÅÖÕ°•πúÄ¸Ä¿∏–ÄËÄ¿∏Ã»Ï4(ÄÄÄÄÄÅ…Ö•π5Ö–πΩ¡Öç•—‰ÄÙÅÕπΩ›•πúÄ¸Ä¿∏‰‘ÄËÅÕÖπë•πúÄ¸Ä¿∏‡‘ÄËÅÖÕ°•πúÄ¸Ä¿∏‡‘ÄËÄ¿∏‹‘Ï4(ÄÄÄÄÄÅ•òÄ°…Ö•π•πú§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ…Ö•∏π¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Å¿π‰∞Å¿πË§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ΩÕ——»ÄÙÅ—°•Ãπ…Ö•∏πùïΩµï—…‰πÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅôÖ±∞ÄÙÅÕÖπë•πúÄ¸Äÿ4(ÄÄÄÄÄÄÄÄÄÄËÅÕπΩ›•πúÄ¸Ä°—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÄ¸ÄƒƒÄËÄÿ∏‘§4(ÄÄÄÄÄÄÄÄÄÄËÅÖÕ°•πúÄ¸Ä‘∏‘4(ÄÄÄÄÄÄÄÄÄÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÄ¸ÄÃÿÄËÄ»–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë…•ô–ÄÙÅÕÖπë•πúÄ¸Ä»–ÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÄ¸Ä‰ÄËÅÕπΩ›•πúÅÒÅÖÕ°•πúÄ¸Äƒ∏ÿÄËÄ¿Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅ¡ΩÕ——»πçΩ’π–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ±ï–Å‰ÄÙÅ¡ΩÕ——»πùï—d°§§Ä¥ÅôÖ±∞Ä®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°‰ÄÄ¿§Å‰ÄÙÄÃ–Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÕ——»πÕï—d°§∞Å‰§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ë…•ô–Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ±ï–Å‡ÄÙÅ¡ΩÕ——»πùï—`°§§Ä¨Ä°5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‹Ä¨Å§§Ä®Äƒ∏»Ä¨Åë…•ô–§Ä®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°‡Ä¯ÄÃ‘§Å‡ÄÙÄ¥Ã‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°‡ÄÄ¥Ã‘§Å‡ÄÙÄÃ‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÕ——»πÕï—`°§∞Å‡§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ¡ΩÕ——»ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄººÅ	±•—ËÄòÅΩππï»ËÅï›•——ï»Å£ë’ô•ú∞ÅM—’…¥ÅÕï±—ï∏4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±•ù°—π•πù°ÖπçîÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÄ¸Åë–Ä®Ä¿∏‘‘ÄËÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÄ¸Åë–Ä®Ä¿∏ƒ–ÄËÄ¿Ï4(ÄÄÄÄÄÄÄÅ•òÄ°±•ù°—π•πù°ÖπçîÄ¯Ä¿ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÅ±•ù°—π•πù°Öπçî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ïµ§π•π—ïπÕ•—‰ÄÙÄÃ∏»Ï4(ÄÄÄÄÄÄÄÄÄÄ°—°•ÃπÕçïπîπâÖç≠ù…Ω’πêÅÖÃÅQ!IπΩ±Ω»§π±ï…¿°πï‹ÅQ!IπΩ±Ω»†¡·ëôî·ò»§∞Ä¿∏ÿ‘§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â—°’πëï»à§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ°Ö≠îÄÙÅ5Ö—†πµÖ‡°—°•ÃπÕ°Ö≠î∞Ä¿∏¿‘§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïA±ÖÂï»°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ°—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ¡…ïŸ•ï›5Ωëî§ÅÏ4(ÄÄÄÄÄÄººÅI’°•ùîÅ%ë±îµπ•µÖ—•Ω∏Å•¥Å5ïªÄºÅÖ’òÅëï»ÅYΩ…Õç°Ö‘µÒ°πîÄ°—µ’πú∞Å]•ïùï∏§4(ÄÄÄÄÄÅçΩπÕ–Åâ…ïÖ—°îÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‘‘§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰ÄÙÅâ…ïÖ—°îÄ®Ä¿∏¿»‡Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰πÕçÖ±îπ‰ÄÙÄƒÄ¨Åâ…ïÖ—°îÄ®Ä¿∏¿¿‡Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏‹‘§Ä®Ä¿∏¿ƒ–Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÅâ…ïÖ—°îÄ®Ä¿∏¿‹Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄµâ…ïÖ—°îÄ®Ä¿∏¿‹Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¿∏¿‰Ä¨Åâ…ïÖ—°îÄ®Ä¿∏¿»Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏¿‰Ä¥Åâ…ïÖ—°îÄ®Ä¿∏¿»Ï4(ÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏ƒ–Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ƒ§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÅ—°•ÃπôΩ…ï0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏ƒ–Ä¥Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ƒ§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄƒ‹ËÅA°ÂÕ•¨µM’âÕ—ï¡ÃÉäLÅâï§Åπ•ïë…•ùï∏ÅAL∞ÅM¡…•π–∞Å’Õ›ï•ç°ï∏Å’πê4(ÄÄÄÄººÅM¡…’πúÅ≠Öπ∏Å≠ï•∏ÅMç°…•—–Åµï°»Åë’…ç†Å	Ωëï∏Ω	ÀÒç≠îΩQ…ï¡¡îÅ—’ππï±∏ÅΩëï»4(ÄÄÄÄººÅ≠’…ËÅ’π—ï»Åë•îÅ5Ö¿Åùï…Ö—ï∏∏4(ÄÄÄÅ•òÄ°ë–Ä¯ÄƒÄºÄ‰¿§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕ—ï¡ÃÄÙÅ5Ö—†πµ•∏†‘∞Å5Ö—†πçï•∞°ë–ÄºÄ†ƒÄºÄ‰¿§§§Ï4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅÕ—ï¡ÃÏÅ§¨¨§Å—°•Ãπ’¡ëÖ—ïA±ÖÂï»°ë–ÄºÅÕ—ï¡Ã§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰πÕçÖ±îπ‰ÄÙÄƒÏ4(ÄÄÄÅçΩπÕ–ÅµΩŸîÄÙÅ—°•Ãπ’•=¡ï∏ÅÒÅ—°•Ãπ—…ÖπÕ•—•Ωπ•πúÄ¸Åπï‹ÅQ!IπYïç—Ω»Ã†§ÄËÅ—°•ÃπµΩŸïYïç—Ω»†§Ï4(ÄÄÄÅçΩπÕ–ÅµΩŸ•πúÄÙÅµΩŸîπ±ïπù—°Mƒ†§Ä¯Ä¿∏¿ƒÏ4(ÄÄÄÄººÅM—’ôîÄ–‹ËÅÕ•ç°ï…îÅAΩÕ•—•Ωπï∏Åµï…≠ï∏Ä°õÒ»Å°Ö…Ö≠—ï»ÅÈ’ÀÒç≠Õï—Èï∏§4(ÄÄÄÅ•òÄ°—°•Ãπù…Ω’πëïêÄòòÄÖ—°•ÃπÕ›•µµ•πúÄòòÅ—°•ÃππΩ‹Ä¥Å—°•ÃπÕÖôïQ…Ö•±–Ä¯Ä¿∏–§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕÖôïQ…Ö•±–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÅçΩπÕ–Å±ÖÕ–ÄÙÅ—°•ÃπÕÖôïQ…Ö•±m—°•ÃπÕÖôïQ…Ö•∞π±ïπù—†Ä¥Ä≈tÏ4(ÄÄÄÄÄÅ•òÄ†Ö±ÖÕ–ÅÒÅ5Ö—†π°Â¡Ω–°¡¿π‡Ä¥Å±ÖÕ–π‡∞Å¡¿πËÄ¥Å±ÖÕ–πË§Ä¯Ä¿∏‡§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕÖôïQ…Ö•∞π¡’Õ†°ÏÅ‡ËÅ¡¿π‡∞Å‰ËÅ¡¿π‰∞ÅËËÅ¡¿πË∞Å…Ω–ËÅ—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰∞ÅÖ–ËÅ—°•ÃππΩ‹ÅÙ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃπÕÖôïQ…Ö•∞π±ïπù—†Ä¯Ä‹¿§Å—°•ÃπÕÖôïQ…Ö•∞πÕ°•ô–†§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ–‹ËÅïÕ—Õ—ïç¨µ…≠ïππ’πúÉäLÅ1Ö’òµ%π¡’–∞ÅÖâï»Å≠ï•πîÅ	ï›ïù’πú∏4(ÄÄÄÅ•òÄ°µΩŸ•πúÄòòÅ—°•Ãπù…Ω’πëïêÄòòÄÖ—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÅ•òÄ†Ö—°•ÃπÕ—’ç≠°ïç¨§Å—°•ÃπÕ—’ç≠°ïç¨ÄÙÅÏÅ‡ËÅ¡¿π‡∞ÅËËÅ¡¿πË∞ÅÖ–ËÅ—°•ÃππΩ‹ÅÙÏ4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°—°•ÃππΩ‹Ä¥Å—°•ÃπÕ—’ç≠°ïç¨πÖ–Ä¯ÄÃ∏‘§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµΩŸïë•Õ–ÄÙÅ5Ö—†π°Â¡Ω–°¡¿π‡Ä¥Å—°•ÃπÕ—’ç≠°ïç¨π‡∞Å¡¿πËÄ¥Å—°•ÃπÕ—’ç≠°ïç¨πË§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°µΩŸïë•Õ–ÄÄ¿∏–‘ÄòòÅ—°•ÃππΩ‹Ä¥Å—°•ÃπÕ—’ç≠!•π—–Ä¯ÄÃ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ—’ç≠!•π—–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~û¥ÅïÕ—ùïÕ—ïç≠–¸Å5ïªÄ°Ωâï∏Å…ïç°—Ã§ÉäHÉäy°Ö…Ö≠—ï»ÅÈ’ÀÒç≠Õï—ÈïªäpÅÕï—È–Åë•ç†Äƒ¿Å¥ÅÈ’ÀÒç¨ÅÖ’òÅô…ï•ï∏Å	Ωëï∏∏à∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ—’ç≠°ïç¨ÄÙÅÏÅ‡ËÅ¡¿π‡∞ÅËËÅ¡¿πË∞ÅÖ–ËÅ—°•ÃππΩ‹ÅÙÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕ—’ç≠°ïç¨ÄÙÅπ’±∞Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‹ËÅ]ÖÕÕï…Õ—ÖπêΩQ•ïôîÅÖ∏Åëï»ÅM¡•ï±ï…¡ΩÕ•—•Ω∏4(ÄÄÄÅçΩπÕ–Å›Ö—ï…1Ÿ∞ÄÙÅ—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅ—°•Ãπ•πUπëï…ù…Ω’πë•—‰ÅÒÅ—°•ÃπÖëµ•π±‰4(ÄÄÄÄÄÄ¸Åπ’±∞4(ÄÄÄÄÄÄËÅ—°•Ãπ›Ö—ï…1ïŸï±–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§Ï4(ÄÄÄÄººÅM—’ôîÄ–Ãº–ÿËÅ’ÃÅëï¥Å]ÖÕÕï»ÅÖ’òÅM—ïúΩ-Ö§Å≠±ï——ï…∏ÉäLÅ›ï»ÅÕç°›•µµïπê4(ÄÄÄÄººÅï•πï∏Åπ•ïë…•ùï∏ÅM—ïúÅï……ï•ç°–∞ÅÕ—ï•ù–ÅÖ’ôÃÅïç¨ÅÕ—Ö—–ÅëÖ…’π—ï»4(ÄÄÄÄººÅôïÕ—È’£ëπùï∏Ä°M—•±±ÕïîµM—ïú∞Åë°…Õ—ïùî∞Å-Ö•Ã§∏4(ÄÄÄÅ•òÄ°›Ö—ï…1Ÿ∞ÄÑÙÙÅπ’±∞ÄòòÄÖ—°•ÃπµΩ’π—ïêÄòòÄÖ—°•ÃπÖëµ•π±‰§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡‡ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ËÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅòÅΩòÅ—°•Ãπô±ΩΩ…Ã§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°òπ‰ÄÅ›Ö—ï…1Ÿ∞Ä¥Ä¿∏ƒÅÒÅòπ‰Ä¯Å›Ö—ï…1Ÿ∞Ä¨Äƒ∏»‘§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¯ÙÅòπ‰Ä¥Ä¿∏¿‘§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ¡‡Ä¥Åòπ‡Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ¡ËÄ¥ÅòπËÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩÃÄÙÅ5Ö—†πçΩÃ°òπ…Ω–§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•∏ÄÙÅ5Ö—†πÕ•∏°òπ…Ω–§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±‡ÄÙÅë‡Ä®ÅçΩÃÄ¥ÅëËÄ®ÅÕ•∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å±ËÄÙÅë‡Ä®ÅÕ•∏Ä¨ÅëËÄ®ÅçΩÃÏ4(ÄÄÄÄÄÄÄÅ•òÄ°5Ö—†πÖâÃ°±‡§ÄÙÅòπ°‹Ä¨Ä¿∏Ã‘ÄòòÅ5Ö—†πÖâÃ°±Ë§ÄÙÅòπ°êÄ¨Ä¿∏Ã‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅòπ‰Ä¨Ä¿∏¿»Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅâ…ïÖ¨Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å›Ö—ï…ï¡—†ÄÙÅ›Ö—ï…1Ÿ∞ÄÑÙÙÅπ’±∞4(ÄÄÄÄÄÄ¸Å›Ö—ï…1Ÿ∞Ä¥Å—°•Ãπù…Ω’πë!ï•ù°—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰§4(ÄÄÄÄÄÄËÄ¿Ï4(ÄÄÄÅçΩπÕ–Å›ÖÕM›•µµ•πúÄÙÅ—°•ÃπÕ›•µµ•πúÏ4(ÄÄÄÅ—°•ÃπÕ›•µµ•πúÄÙÅ›Ö—ï…1Ÿ∞ÄÑÙÙÅπ’±∞ÄòòÅ›Ö—ï…ï¡—†Ä¯Äƒ∏ƒ»Ï4(ÄÄÄÅ•òÄ°—°•ÃπÕ›•µµ•πúÄòòÄÖ›ÖÕM›•µµ•πú§ÅÏ4(ÄÄÄÄÄÅ•òÄ°—°•ÃπµΩ’π—ïê§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπµΩ’π—ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~>(Åï•∏ÅIï•——•ï»Åâ±ï•â–ÅÖ¥ÅUôï»ÉäLÅë‘ÅÕç°›•µµÕ–Å›ï•—ï»Ñà∞ÄàçÑ·îŸôòà§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~>(ÅMç°›•µµï∏ËÅ]MÅâï›ïùï∏É
‹ÅM°•ô–ÄÙÅÕç°πï±±ï»É
‹ÅXÄÙÅ—Ö’ç°ï∏É
‹Å1ïï…—ÖÕ—îÄÙÅÖ’ô—Ö’ç°ï∏à∞ÄàçÑ·îŸôòà§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¿∏ÿ∞Ä¿§§∞Äàå‡≈ê—ôÑà∞Ä»»∞ÄÃ§Ï4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âùÖ—°ï»à§Ï4(ÄÄÄÄÄÅ•òÄ°—°•Ãπô•Õ°•πú§Å—°•ÃπçÖπçï±•Õ°•πú†â•îÅπùï∞Å•Õ–ÅπÖÕÃÅùï›Ω…ëï∏ÉäLÅπùï±∏ÅÖâùïâ…Ωç°ï∏∏à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö—°•ÃπÕ›•µµ•πúÄòòÅ›ÖÕM›•µµ•πú§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπë•Ÿ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•ÃπÖ•»ÄÙÄƒ¿¿Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¿∏‡∞Ä¿§§∞Äàå‡≈ê—ôÑà∞Äƒ»∞Ä»∏»§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‡ËÅ1ÖŸÖô±’ÕÃÅëï»ÅÕç°ïπ±ÖπëîÅâ…ïππ–Ä°Ö◊}ï»Åâï•¥Å±•ïùï∏§∏4(ÄÄÄÅ•òÄ†Ö—°•ÃπÖëµ•π±‰ÄòòÄÖ—°•ÃπÖëµ•πΩêÄòòÅÃπ°¿Ä¯Ä¿ÄòòÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¯Äƒ‡¿ÄòòÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÄ¥ƒ‘¿§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡‡ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ËÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÏ4(ÄÄÄÄÄÅçΩπÕ–Å•π1ÖŸÑÄÙÅ1Y}M59QLπÕΩµî†°m‡ƒ∞ÅËƒ∞Å‡»∞ÅË…t§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ‡»Ä¥Å‡ƒÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅË»Ä¥ÅËƒÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—–ÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏†ƒ∞Ä†°¡‡Ä¥Å‡ƒ§Ä®Åë‡Ä¨Ä°¡ËÄ¥ÅËƒ§Ä®ÅëË§ÄºÄ°ë‡Ä®Åë‡Ä¨ÅëËÄ®ÅëË§§§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Å5Ö—†π°Â¡Ω–°¡‡Ä¥Ä°‡ƒÄ¨Åë‡Ä®Å—–§∞Å¡ËÄ¥Ä°ËƒÄ¨ÅëËÄ®Å—–§§ÄÄ»∏ÃÏ4(ÄÄÄÄÄÅÙ§ÅÒÅ5Ö—†π°Â¡Ω–°¡‡Ä¥Ä»ÿÿ∞Å¡ËÄ¨Ä»‘»§ÄÄƒƒÏ4(ÄÄÄÄÄÅ•òÄ°•π1ÖŸÑÄòòÅ—°•Ãπù…Ω’πëïê§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ±ÖŸÖQ•ç¨Ä¨ÙÅë–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ±ÖŸÖQ•ç¨Ä¯Ä¿∏‘‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ±ÖŸÖQ•ç¨ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†ââ’…∏à∞Ä‰§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°’…—A±ÖÂï»†ƒÿÄ¨ÅÃπ±ïŸï∞Ä®Ä¿∏‹∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä¥ƒ∞Ä¿§§§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~RîÅ1ÖŸÑÑÅIÖ’ÃÅëÑÉäLÅÕ•îÅâ…ïππ–Åë•ç†Å©ïëîÅMï≠’πëîÑà∞Äàçôò‹¿–Ãà§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ±ÖŸÖQ•ç¨ÄÙÄ¿Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅµΩ’π—ïô9Ω‹ÄÙÅ—°•ÃπµΩ’π—ïêÄ¸ÅµΩ’π—ïò°ÃπµΩ’π—%ê§ÄËÅπ’±∞Ï4(ÄÄÄÅçΩπÕ–ÅùÖ±±Ω¡•πúÄÙÄÑÖµΩ’π—ïô9Ω‹ÄòòÅµΩŸ•πúÄòòÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âÕ°•ô–à§ÅÒÅ—°•ÃπÕ¡…•π—QΩùù±î§Ï4(ÄÄÄÅçΩπÕ–ÅÕ¡…•π—•πúÄÙÄÖµΩ’π—ïô9Ω‹ÄòòÅµΩŸ•πúÄòòÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âÕ°•ô–à§ÅÒÅ—°•ÃπÕ¡…•π—QΩùù±î§ÄòòÅ—°•ÃπÕ—Öµ•πÑÄ¯ÄƒÄòòÄÖ—°•Ãπâ±Ωç≠•πúÏ4(ÄÄÄÅ•òÄ°Õ¡…•π—•πú§Å—°•ÃπÕ—Öµ•πÑÄÙÅ5Ö—†πµÖ‡†¿∞Å—°•ÃπÕ—Öµ•πÑÄ¥ÄƒÃÄ®Åë–§Ï4(ÄÄÄÅçΩπÕ–ÅëΩëù•πúÄÙÅ—°•ÃππΩ‹ÄÅ—°•ÃπëΩëùïUπ—•∞Ï4(ÄÄÄÅ±ï–ÅÕ¡ïïêÄÙÅµΩ’π—ïô9Ω‹4(ÄÄÄÄÄÄ¸Ä°ùÖ±±Ω¡•πúÄ¸ÅµΩ’π—ïô9Ω‹πùÖ±±Ω¿ÄËÅµΩ’π—ïô9Ω‹πÕ¡ïïê§Ä®4(ÄÄÄÄÄÄÄÅµΩ’π—Ö…ïÖç—Ω»°ÃπµΩ’π—Ö…ïmÃπµΩ’π—%ëtÄ¸¸Ä‘¿§4(ÄÄÄÄÄÄËÅ—°•Ãπâ±Ωç≠•πúÄ¸Ä»∏ƒÄËÅÕ¡…•π—•πúÄ¸Ä‡∏ÿÄËÄ‘∏ÿÏ4(ÄÄÄÄººÅM—’ôîÄƒƒËÅAô±ïùîÅŸï…â…Ö’ç°–ÅÕ•ç†Å±ÖπùÕÖ¥Åâï•¥ÅIï•—ï∏Ä°Ö±Ω¡¿Åµï°»§∏4(ÄÄÄÅ•òÄ°µΩ’π—ïô9Ω‹ÄòòÅµΩŸ•πú§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅçÖ…ï9Ω‹ÄÙÅÃπµΩ’π—Ö…ïmÃπµΩ’π—%ëtÄ¸¸Ä‘¿Ï4(ÄÄÄÄÄÅÃπµΩ’π—Ö…ïmÃπµΩ’π—%ëtÄÙÅ5Ö—†πµÖ‡†¿∞ÅçÖ…ï9Ω‹Ä¥Åë–Ä®Ä°ùÖ±±Ω¡•πúÄ¸Ä¿∏¿‘‘ÄËÄ¿∏¿Ã§§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÄººÅMç°›•µµï∏Å•Õ–Å±ÖπùÕÖµï»ÅÖ±ÃÅ1Ö’ôï∏ÏÅM¡…•π–µMç°›•µµï∏Å≠ΩÕ—ï–Å’ÕëÖ’ï»4(ÄÄÄÄÄÅÕ¡ïïêÄÙÅÕ¡…•π—•πúÄòòÅ—°•ÃπÕ—Öµ•πÑÄ¯ÄƒÄ¸Ä–∏‹ÄËÄÃ∏ƒÏ4(ÄÄÄÄÄÅ•òÄ°Õ¡…•π—•πúÄòòÅµΩŸ•πú§Å—°•ÃπÕ—Öµ•πÑÄÙÅ5Ö—†πµÖ‡†¿∞Å—°•ÃπÕ—Öµ•πÑÄ¥Ä‰Ä®Åë–§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°›Ö—ï…ï¡—†Ä¯Ä¿∏»‡§ÅÏ4(ÄÄÄÄÄÅÕ¡ïïêÄ®ÙÄ¿∏‘‘ÏÄººÅ]Ö—ï∏Å•¥Å±Öç°›ÖÕÕï»4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ¡±ÖÂï…M—Ö—’ÕïÃπÕ±Ω‹ÄòòÅ—°•Ãπ¡±ÖÂï…M—Ö—’ÕïÃπÕ±Ω‹π’π—•∞Ä¯Å—°•ÃππΩ‹§ÅÕ¡ïïêÄ®ÙÄ¿∏‘‡Ï4(ÄÄÄÅÕ¡ïïêÄ®ÙÅ—°•ÃπÖëµ•πM¡ïïêÏÄººÅëµ•∏µQïµ¡º4(ÄÄÄÅ•òÄ°ëΩëù•πú§ÅÕ¡ïïêÄÙÅ—°•ÃπëΩëùïM¡ïïêÏ4(ÄÄÄÅçΩπÕ–Åë•»ÄÙÅëΩëù•πúÄ¸Å—°•ÃπëΩëùï•»ÄËÅµΩŸîÏ4(ÄÄÄÅ—°•ÃπŸï∞π‡ÄÙÅë•»π‡Ä®ÅÕ¡ïïêÏ4(ÄÄÄÅ—°•ÃπŸï∞πËÄÙÅë•»πËÄ®ÅÕ¡ïïêÏ4(ÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¨ÙÅ—°•ÃπŸï∞π‡Ä®Åë–Ï4(ÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¨ÙÅ—°•ÃπŸï∞πËÄ®Åë–Ï4(ÄÄÄÄººÅ]ï±—ù…ïπÈï∏4(ÄÄÄÅ•òÄ°—°•Ãπ•πIÖ•êÄòòÅ—°•Ãπ…Ö•ëI’∏§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅåÄÙÅ—°•Ãπ…Ö•ëI’∏πëïòπçïπ—ï»Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Ååπ‡Ä¥Ä–»∞Ååπ‡Ä¨Ä–»§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞ÅåπËÄ¥Ä‹Ã∞ÅåπËÄ¨Ä‹Ã§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•π’πùïΩ∏ÄòòÅ—°•Ãπë’πùïΩπI’∏§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅåÄÙÅ—°•Ãπë’πùïΩπI’∏πëïòπçïπ—ï»Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Ååπ‡Ä¥Ä‘‡∞Ååπ‡Ä¨Ä‘‡§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞ÅåπËÄ¥Ä–ÿ∞ÅåπËÄ¨Ä–ÿ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•π’πùïΩ∏§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞ÄÃ‰‹–∞Ä–¿»ÿ§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞ÄÃ‹–∞Ä–ÿÿ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞4(ÄÄÄÄÄÄÄÅU%1}!10π‡Ä¥ÅU%1}!10π‹ÄºÄ»Ä¨Ä¿∏ÿ∞4(ÄÄÄÄÄÄÄÅU%1}!10π‡Ä¨ÅU%1}!10π‹ÄºÄ»Ä¥Ä¿∏ÿ∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞4(ÄÄÄÄÄÄÄÅU%1}!10πËÄ¥ÅU%1}!10πêÄºÄ»Ä¨Ä¿∏ÿ∞4(ÄÄÄÄÄÄÄÅU%1}!10πËÄ¨ÅU%1}!10πêÄºÄ»Ä¥Ä¿∏ÿ∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ…Öçî§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ–‹Ä°IÖ•πï»µ•‡§ËÅ•îÅIïπ∏µ%πÕ—ÖπËÅ±•ïù–Åâï§Å‡Ù–¿¿¿ÉäLÅë•î4(ÄÄÄÄÄÄººÅπΩ…µÖ±îÅ]ï±—ù…ïπÈï∏µ-±ïµµîÅ°Ö–Åëï∏ÅM¡•ï±ï»4(ÄÄÄÄÄÄººÅâï•¥ÅIïππÕ—Ö…–Å•∏Åë•îÅ]ï±—ïç≠îÅùï…•ÕÕï∏Ä°M¡Ö›∏Å•¥Å	Ωëï∏∞Å≠ï•∏4(ÄÄÄÄÄÄººÅ	ï›ïùï∏§∏ÅIïππï∏Åâï≠Ωµµ–Åï•ùïπîÅ…ïπÈï∏Å’¥Åë•îÅ%πÕ—ÖπË∏4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞ÅI}%9MQ9π‡Ä¥Äƒ‰»∞ÅI}%9MQ9π‡Ä¨Äƒ‰»∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞ÅI}%9MQ9πËÄ¥Äƒ‰»∞ÅI}%9MQ9πËÄ¨Äƒ‰»∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•πUπëï…ù…Ω’πë•—‰§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ‘ƒËÅM—Öë—ù…ïπÈï∏Åëï»ÅQ•ïôïπÕ—Öë–Ä†–‡¿É\Ä–‡¿Å¥§4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞4(ÄÄÄÄÄÄÄÅU9II=U9}%Qdπ‡Ä¥ÅU9II=U9}%Qdπ‹ÄºÄ»Ä¨Äƒ∏»∞4(ÄÄÄÄÄÄÄÅU9II=U9}%Qdπ‡Ä¨ÅU9II=U9}%Qdπ‹ÄºÄ»Ä¥Äƒ∏»∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞4(ÄÄÄÄÄÄÄÅU9II=U9}%QdπËÄ¥ÅU9II=U9}%QdπêÄºÄ»Ä¨Äƒ∏»∞4(ÄÄÄÄÄÄÄÅU9II=U9}%QdπËÄ¨ÅU9II=U9}%QdπêÄºÄ»Ä¥Äƒ∏»∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ•π!Ω’Õï%πÕ—Öπçî§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ–‰ËÅ-±ïµµîÅï·Ö≠–ÅÖ’òÅë•îÅùïâÖ’—îÅ’ÕâÖ’Õ—’ôîÉäLÅŸΩ…°ï»4(ÄÄÄÄÄÄººÅ	ÖÕ•Õµá|∞ÅëÖë’…ç†Å’πÕ•ç°—âÖ…îÅ_ëπëîÄ°M—’ôîÄÃº–§ÅâÈ‹∏Å’…ç°±Ö’ôï∏4(ÄÄÄÄÄÄººÅëï»ÅÕ•ç°—âÖ…ï∏Å]ÖπêÄ°M—’ôîÄƒ§∏4(ÄÄÄÄÄÅçΩπÕ–Å°ÃÄÙÅ°Ω’ÕïM—Öùïïò°°Ω’ÕïM—Öùï=ò°—°•ÃπÕ—Ö—î§ÅÒÄƒ§π•π—ï…•Ω…MçÖ±îÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞4(ÄÄÄÄÄÄÄÅ!=UM}%9MQ9π‡Ä¥Ä°!=UM}%9MQ9π‹ÄºÄ»§Ä®Å°ÃÄ¨Ä¿∏ÿ∞4(ÄÄÄÄÄÄÄÅ!=UM}%9MQ9π‡Ä¨Ä°!=UM}%9MQ9π‹ÄºÄ»§Ä®Å°ÃÄ¥Ä¿∏ÿ∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞4(ÄÄÄÄÄÄÄÅ!=UM}%9MQ9πËÄ¥Ä°!=UM}%9MQ9πêÄºÄ»§Ä®Å°ÃÄ¨Ä¿∏ÿ∞4(ÄÄÄÄÄÄÄÅ!=UM}%9MQ9πËÄ¨Ä°!=UM}%9MQ9πêÄºÄ»§Ä®Å°ÃÄ¥Ä¿∏ÿ∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ‘‘ËÅ]ï±—ù…ïπÈï∏ÅÖ∏Åë•îÅùï›Öç°ÕïπîÅ]ï±–ÅÖπùï¡ÖÕÕ–Ä°…Ω†4(ÄÄÄÄÄÄººÅ‡Éä"HÃ‹„äò‰‹‘∞ÅËÉä"H‡¿√äòÃÃ¿§ÉäLÅŸΩ…°ï»Å≠±ïµµ—îÅë•îÅÖ±—îÅ…ïπÈîÅëï∏4(ÄÄÄÄÄÄººÅM¡•ï±ï»ÅôïÕ–∞Å9Ω…ê¥Ω=Õ—±ÖπëîÅ›Ö…ï∏ÅÈ‘Å◊|Åπ•ç°–Åï……ï•ç°âÖ»∏4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Ä¥Ã‹‡Ä®Å]=I1}M1∞Ä‰‹‘Ä®Å]=I1}M1§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞Ä¥‡¿¿Ä®Å]=I1}M1∞ÄÃÃ¿Ä®Å]=I1}M1§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ]•ëï…Õ—ÖπêËÅ#ë’Õï»∞Å5Ö’ï…∏∞Åë’µîÄòÅï±Õï∏ÅÕ•πêÅôïÕ–Ä°ëµ•∏µ9Ω±•¿ÅÖ’ÕùïπΩµµï∏§4(ÄÄÄÅ•òÄ†Ö—°•ÃπÖëµ•π9Ω±•¿ÄòòÄÖ—°•ÃπÖëµ•π±‰§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ…ïÕΩ±ŸïΩ±±•Õ•ΩπÃ°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏∞Å—°•ÃπµΩ’π—ïêÄ¸Ä¿∏‹»ÄËÄ¿∏–»§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ•ùïπîÅ!Ö’Õ”Ò»ËÅΩôôï∏Ä¨ÅMç°›ï±±îÉÒâï…Õç°…ï•—ï∏ÄÙÅ%ππïπ…Ö’¥µ%πÕ—ÖπË∏4(ÄÄÄÄººÄ°’ç†Åï•∏ÅÖ±—ï»ÅM¡•ï±Õ—ÖπêÅµ•——ï∏Å•¥Å≠±ï•πï∏Å!Ö’ÃÅ±Öπëï–ÅÕºÅë…•ππï∏∏§4(ÄÄÄÅ•òÄ†4(ÄÄÄÄÄÄÖ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄòò4(ÄÄÄÄÄÄÖ—°•Ãπ—…ÖπÕ•—•Ωπ•πúÄòò4(ÄÄÄÄÄÅ—°•Ãπ°Ω’ÕïççïÕÕΩ»°—…’î§Äòò4(ÄÄÄÄÄÅ—°•ÃπÕ—Ö—îπ°Ω’Õï=¡ï∏Äòò4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡ÄÅA1eI}!=UMπëΩΩ…`Ä¥Ä¿∏»‘Äòò4(ÄÄÄÄÄÅ5Ö—†πÖâÃ°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥ÅA1eI}!=UMπ‡§ÄÄÃ∏»Äòò4(ÄÄÄÄÄÅ5Ö—†πÖâÃ°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥ÅA1eI}!=UMπË§ÄÄÃ∏ÿ4(ÄÄÄÄ§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπïπ—ï…!Ω’Õï%πÕ—Öπçî†§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄƒ‹ËÅ	Ωëï∏Åπ’»Åâ•ÃÅ≠πÖ¡¿ÉÒâï»Åëï∏ÅÛ}ï∏Åﬂë°±ï∏ÉäLÅ›ï»Å’π—ï»Åï•πï»4(ÄÄÄÄººÅ	ÀÒç≠îΩï•πï¥Å	Ωëï∏ÅÕ¡…•πù–∞Å›•…êÅπ•ç°–Åµï°»ÅÖ’òÅë•îÅ—ÖùîÅëÖÀÒâï»4(ÄÄÄÄººÅ—ï±ï¡Ω…—•ï…–ÏÅ›ï»ÅëÖ…Ö’òÅõë±±–∞Å±Öπëï–ÅÕÖ’âï»ÅëÖ…Ö’ò∏4(ÄÄÄÅçΩπÕ–Å¡…ïŸdÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ï4(ÄÄÄÅçΩπÕ–Å›ÖÕ…Ω’πëïêÄÙÅ—°•Ãπù…Ω’πëïêÏ4(ÄÄÄÅçΩπÕ–Åù…Ω’πëdÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–†4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË∞4(ÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄ¸Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄËÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¨Ä¿∏Ã‘∞4(ÄÄÄÄ§Ä¨Ä¿∏¿»ÏÄººÅM—’ôîÄƒ‰ËÅÛ}îÅÖ¥Å	Ωëï∏∞Å≠ï•∏ÅMç°›ïâï∏4(ÄÄÄÄººÅM¡…•πùï∏ÄºÅMç°›ï…≠…Öô–4(ÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†àÄà§ÄòòÅ—°•Ãπù…Ω’πëïêÄòòÄÖëΩëù•πú§ÅÏ4(ÄÄÄÄÄÄººÅ1ïï…—ÖÕ—îÅ•Õ–Å’Õ›ï•ç°ï∏ÏÅM¡…’πúÉÒâï»ÅQÖÕ—îÅX4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπÕ›•µµ•πúÄòòÅ›Ö—ï…1Ÿ∞ÄÑÙÙÅπ’±∞§ÅÏ4(ÄÄÄÄÄÄººÅ-Ω¡òÉÒâï»Å]ÖÕÕï»Å°Ö±—ï∏ÏÅXÅ—Ö’ç°–ÅÖà∞Å1ïï…—ÖÕ—îÅÕ—ï•ù–ÅÖ’ò4(ÄÄÄÄÄÅçΩπÕ–ÅÕ’…ôÖçïdÄÙÅ›Ö—ï…1Ÿ∞Ä¥Äƒ∏»»Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‹§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÅ±ï–Å—Ö…ùï—dÄÙÅÕ’…ôÖçïdÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âÿà§§Å—Ö…ùï—dÄÙÅ5Ö—†πµÖ‡°ù…Ω’πëdÄ¨Ä¿∏ƒ»∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¥Ä»∏ÿÄ®Åë–Ä®ÄÃ§Ï4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†àÄà§§Å—Ö…ùï—dÄÙÅÕ’…ôÖçïdÏ4(ÄÄÄÄÄÅçΩπÕ–Å…Ö—îÄÙÅ—°•Ãπ≠ïÂÃπ°ÖÃ†âÿà§Ä¸Ä»∏‹ÄËÄÃ∏–Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¨ÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—Ö…ùï—dÄ¥Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰∞Äµ…Ö—îÄ®Åë–∞Å…Ö—îÄ®Åë–§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅ5Ö—†πµÖ‡°ù…Ω’πëdÄ¨Ä¿∏ƒ∞Å5Ö—†πµ•∏°Õ’…ôÖçïd∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰§§Ï4(ÄÄÄÄÄÅ—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ—°•Ãπë•Ÿ•πúÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¨Äƒ∏‰‘ÄÅ›Ö—ï…1Ÿ∞Ä¥Ä¿∏ƒ»Ï4(ÄÄÄÄÄÅ•òÄ°—°•Ãπë•Ÿ•πú§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ•»ÄÙÅ5Ö—†πµÖ‡†¿∞Å—°•ÃπÖ•»Ä¥Åë–Ä®Ä†ƒ¿¿ÄºÄ»ÿ§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃπÖ•»ÄÙÄ¿ÄòòÅÃπ°¿Ä¯Äƒ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅÃπ°¿ÄÙÅ5Ö—†πµÖ‡†ƒ∞ÅÃπ°¿Ä¥ÅµÖ·!¿°Ã§Ä®Ä¿∏¿ÃÄ®Åë–§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°5Ö—†π…ÖπëΩ¥†§ÄÅë–Ä®Äƒ∏‘§Å—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~ÆúÅ1’ô–Å±ïï»ÑÅQÖ’ç†ÅÖ’òÄ°1ïï…—ÖÕ—î§Ñà∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ•»ÄÙÅ5Ö—†πµ•∏†ƒ¿¿∞Å—°•ÃπÖ•»Ä¨Åë–Ä®Ä–»§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπÖ•……ÖåÄÙÅ—°•ÃπÖ•»ÄºÄƒ¿¿Ï4(ÄÄÄÄÄÅ•òÄ°µΩŸ•πúÄòòÅ—°•ÃππΩ‹Ä¯Å—°•ÃπÕ›•µI•¡¡±ï–§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕ›•µI•¡¡±ï–ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏‘‘Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°πï‹ÅQ!IπYïç—Ω»Ã°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Å›Ö—ï…1Ÿ∞Ä¥Ä¿∏ƒ‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§∞Äàçëôò—ôÑà∞Äƒ∏‘§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃπÖëµ•π±‰§ÅÏ4(ÄÄÄÄÄÄººÅëµ•∏µ±•ïùï∏ËÅXÄÙÅÕ—ï•ùï∏∞ÅM°•ô–ÄÙÅÕ•π≠ï∏∞Å≠ï•πîÅMç°›ï…≠…Öô–4(ÄÄÄÄÄÅçΩπÕ–Å±•ô–ÄÙÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âÿà§Ä¸Ä‹ÄËÄ¿§Ä¥Ä°—°•Ãπ≠ïÂÃπ°ÖÃ†âÕ°•ô–à§Ä¸Ä‹ÄËÄ¿§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅ5Ö—†πµÖ‡°ù…Ω’πëd∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¨Å±•ô–Ä®Åë–§Ï4(ÄÄÄÄÄÅ—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅù…Ω’πëdÄ¨Ä¿∏¿‘Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπ≠ïÂÃπ°ÖÃ†âÿà§ÄòòÅ—°•Ãπù…Ω’πëïêÄòòÄÖ—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄ–Ãº–ÿËÅXÅÕ¡…•πù–ÅÖ’ç†Åâï…•——ï∏Ä°Aôï…êÅÕ¡…•πù–Å£Ÿ°ï»§4(ÄÄÄÄÄÄÄÅ—°•ÃπŸ‰ÄÙÅ—°•ÃπµΩ’π—ïêÄ¸Ä‹∏‡ÄËÄÿ∏–Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃπµΩ’π—ïê§Å—°•ÃπÕΩ’πê†â°ΩΩòà§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπŸ‰Ä¥ÙÄƒ‰Ä®Åë–Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¨ÙÅ—°•ÃπŸ‰Ä®Åë–Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÄººÅ#Ÿ°îÅ›•…êÅΩâï∏ÉÒâï»Åëï∏Å]ÖÕÕï…Õ—ÖπêÅùï…ïùï±–Ä°ÖπÃÅUôï»ÄÙÅQ•ïôîÅÕ•π≠–∞ÅëÖπ∏Åù…ï•ô–Åëï»Å	Ωëï∏§4(ÄÄÄÅÙÅï±ÕîÅ•òÄ†Ö—°•ÃπÖëµ•π±‰ÄòòÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÅ—°•Ãπ—ï……Ö•π…Ω’πëd°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§Ä¨Ä¿∏¿»§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ»¿ËÅ!Ö…—îÅï≥ëπëîµ-±ïµµîÅ•∏Å)4ÅA°ÂÕ•¨µM’âÕ—ï¿∞ÅΩ°πî4(ÄÄÄÄÄÄººÅ’ÕπÖ°µîÅõÒ»ÅÕ—ï•ùïπëîÅM¡ÀÒπùî∏Å]ï»Åâï…ùÖ’òÅÕ¡…•πù–∞ÅëïÕÕï∏4(ÄÄÄÄÄÄººÅ	Ωëï∏ÅÕ—ï•ù–ÉÒâï»Åë•îÅÛ}îÉäLÅôÀÒ°ï»Åâ±•ïàÅï»ÅëÖπ∏Å≠’…ËÅ’π—ï»4(ÄÄÄÄÄÄººÅëï¥Åï≥ëπëî∞Åâ•ÃÅŸ‰Å’π—ï»Äƒ∞¿Åô•ï∞∏Å)ï—È–Åï·Ö≠–ÅÖ’òÅë•î4(ÄÄÄÄÄÄººÅÕ•ç°—âÖ…îÅ5ïÕ†µ=âï…ô≥ëç°îÅ±Öπëï∏Ω°Ωç°Õ—ï•ùï∏∏4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅ—°•Ãπ—ï……Ö•π…Ω’πëd°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§Ä¨Ä¿∏¿»Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπŸ‰ÄÄ¿§Å—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅ—…’îÏ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ†Ö—°•ÃπÖëµ•π±‰ÄòòÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÅù…Ω’πëdÄòòÅ—°•ÃπŸ‰ÄÙÄƒ∏¿§ÅÏ4(ÄÄÄÄÄÄººÅŸëï∏Ω	ÀÒç≠ï∏ΩM—…á}ï∏ËÅπ’»Åâï•¥ÅÖ±±ï∏Ω’ôÕ—ï•ùï∏Å±Öπëï∏∞Åπ•î4(ÄÄÄÄÄÄººÅâï•¥Å!Ωç°Õ¡…•πùï∏ÅŸΩ∏Å’π—ï∏ÅÖ’òÅë•îÅ—ÖùîÅëÖÀÒâï»Å—ï±ï¡Ω…—•ï…ï∏∏4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅù…Ω’πëdÏ4(ÄÄÄÄÄÅ•òÄ°—°•ÃπŸ‰ÄÄ¿§Å—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅ—…’îÏ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅù…Ω’πëdÄòòÅ¡…ïŸdÄ¯ÙÅù…Ω’πëdÄ¥Ä¿∏ÿ§ÅÏ4(ÄÄÄÄÄÄººÅM›ï¡–µ1Öπë’πúËÅ	Ωëï∏Å±ÖúÅÈ›•Õç°ï∏ÅÖ±—ï»Å’πêÅπï’ï»Å#Ÿ°îÄ°Ωëï»Å≠πÖ¡¿4(ÄÄÄÄÄÄººÅëÖ…’π—ï»ÅÖ∏Å!ÖπúΩQ…ï¡¡î§ÉäLÅï·Ö≠–ÅëÖ…Ö’òÅ±Öπëï∏∞Åπ•îÅï•πÕ•π≠ï∏∏4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅù…Ω’πëdÏ4(ÄÄÄÄÄÅ—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅ—…’îÏ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπù…Ω’πëïêÄòòÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¥Åù…Ω’πëdÄÄƒ∏Ã‘ÄòòÅ¡…ïŸdÄ¯ÙÅù…Ω’πëdÄ¥Ä¿∏ÿ§ÅÏ4(ÄÄÄÄÄÄººÅ!ÖπúΩQ…ï¡¡îΩ-Öπ—îÅÖâﬂë…—ÃËÅÛ}îÅâ±ï•âï∏ÅÖ¥Å	Ωëï∏ÅÕ—Ö—–ÅÈ‘ÅÕç°›ïâï∏∏4(ÄÄÄÄÄÄººÅ-ï•∏Å±•ïùï∏ÅΩ°πîÅëµ•∏µ±’ùµΩë’ÃËÅMç°›ï…≠…Öô–ÅÈ•ï°–ÅÕΩôΩ…–Å°ï…’π—ï»∏4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰ÄÙÅù…Ω’πëdÏ4(ÄÄÄÄÄÅ—°•ÃπŸ‰ÄÙÄ¿Ï4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅ—°•Ãπù…Ω’πëïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ–Ãº–ÿËÅ1Öπë’πúÅâï…•——ï∏ÄÙÅM—Ö’àÄ¨Å!’ôÕç°±ÖúÄ°M¡…’πúµïõÒ°∞§4(ÄÄÄÅ•òÄ°—°•ÃπµΩ’π—ïêÄòòÄÖ›ÖÕ…Ω’πëïêÄòòÅ—°•Ãπù…Ω’πëïêÄòòÄÖ—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°ΩΩòà§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÅ—°•Ãπâ’…Õ–°πï‹ÅQ!IπYïç—Ω»Ã°¿π‡∞Å¿π‰Ä¨Ä¿∏»‘∞Å¿πË§∞ÄàçåÂà‡‰ÿà∞Äƒ¿∞Ä»∏–§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ’Õ…•ç°—’πú4(ÄÄÄÅ•òÄ°µΩŸ•πúÄòòÄÖ—°•Ãπâ±Ωç≠•πú§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï—IΩ–ÄÙÅ5Ö—†πÖ—Ö∏»°µΩŸîπ‡∞ÅµΩŸîπË§Ï4(ÄÄÄÄÄÅ±ï–Åë•ôòÄÙÅ—Ö…ùï—IΩ–Ä¥Å—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰Ï4(ÄÄÄÄÄÅ›°•±îÄ°ë•ôòÄ¯Å5Ö—†πA$§Åë•ôòÄ¥ÙÅ5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÅ›°•±îÄ°ë•ôòÄÄµ5Ö—†πA$§Åë•ôòÄ¨ÙÅ5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰Ä¨ÙÅë•ôòÄ®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®ÄƒÃ§Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπâ±Ωç≠•πú§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°—°•ÃπôÖç•πú†§π‡∞Å—°•ÃπôÖç•πú†§πË§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅπ•µÖ—•Ω∏Ä°È‘ÅAôï…êËÅM•—È¡ΩÕî∞ÅkÒùï∞Å•∏Åëï∏Å#ëπëï∏§4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï5Ω’π—Y•Õ’Ö∞°ë–∞ÅµΩŸ•πú∞ÅùÖ±±Ω¡•πú§Ï4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ï5Ω’π—IÖçî°ë–§Ï4(ÄÄÄÅ•òÄ°—°•ÃπµΩ’π—ïê§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâΩ’πçîÄÙÅµΩŸ•πúÄ¸Å5Ö—†πÖâÃ°5Ö—†πÕ•∏°—°•ÃπùÖ±±Ω¡A°ÖÕî§§Ä®Ä°ùÖ±±Ω¡•πúÄ¸Ä¿∏ƒ–ÄËÄ¿∏¿ÿ§ÄËÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‡§Ä®Ä¿∏¿»Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰ÄÙÄƒ∏ÿ»Ä¨ÅâΩ’πçîÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÅùÖ±±Ω¡•πúÄ¸Ä¿∏ÃÄËÄ¿∏ƒ»Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïùHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‡‘Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïù0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‡‘Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïùHπ…Ω—Ö—•Ω∏πËÄÙÄ¿∏–»Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïù0π…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏–»Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‹»Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‹»Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¿∏ƒ‡Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏ƒ‡Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅÖπù¡°ÖÕîÅÖ’ÃÅëï»Åïç°—ï∏ÅïÕç°›•πë•ù≠ï•–Å•π—ïù…•ï…ï∏ËÅ◊}—ïµ¡ºÅ¡ÖÕÕ–4(ÄÄÄÄººÅÈ’»Å	ï›ïù’πú∞Éqâï…üëπùîÅM—ï°ï∏Ωï°ï∏ΩM¡…•π—ï∏ÅΩ°πîÅA°ÖÕïπÕ¡…’πú∏4(ÄÄÄÅçΩπÕ–Å—Ö…ùï—M¡ïïêÄÙÅµΩŸ•πúÄòòÄÖ—°•ÃπµΩ’π—ïêÄòòÄÖ—°•ÃπÕ›•µµ•πúÄ¸ÅÕ¡ïïêÄËÄ¿Ï4(ÄÄÄÅ—°•ÃπùÖ•—M¡ïïêÄ¨ÙÄ°—Ö…ùï—M¡ïïêÄ¥Å—°•ÃπùÖ•—M¡ïïê§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äÿ§Ï4(ÄÄÄÅ—°•ÃπÕ¡…•π—	±ïπêÄ¨ÙÄ†°Õ¡…•π—•πúÄ¸ÄƒÄËÄ¿§Ä¥Å—°•ÃπÕ¡…•π—	±ïπê§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä‘§Ï4(ÄÄÄÅ—°•ÃπùÖ•—	±ïπêÄ¨ÙÄ†°µΩŸ•πúÄòòÄÖ—°•ÃπµΩ’π—ïêÄ¸ÄƒÄËÄ¿§Ä¥Å—°•ÃπùÖ•—	±ïπê§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä‹§Ï4(ÄÄÄÅçΩπÕ–ÅÕ—…•ëïµ¿ÄÙÄ¿∏‘‡Ä¨Å—°•ÃπÕ¡…•π—	±ïπêÄ®Ä¿∏Ã‡Ï4(ÄÄÄÅçΩπÕ–ÅÕ—ï¡1ï∏ÄÙÄ»Ä®Ä¿∏‡‡Ä®Å5Ö—†πÕ•∏°Õ—…•ëïµ¿§Ä¨Ä¿∏Ã‘Ä®Å—°•ÃπÕ¡…•π—	±ïπêÏ4(ÄÄÄÅ•òÄ°—°•ÃπùÖ•—M¡ïïêÄ¯Ä¿∏¿‘§Å—°•ÃπùÖ•—A°ÖÕîÄ¨ÙÅë–Ä®Ä°—°•ÃπùÖ•—M¡ïïêÄºÅ5Ö—†πµÖ‡†¿∏ÿ∞ÅÕ—ï¡1ï∏§§Ä®Å5Ö—†πA$Ï4(ÄÄÄÅçΩπÕ–Å›Ö±≠Âç±îÄÙÅ—°•ÃπùÖ•—A°ÖÕîÏ4(ÄÄÄÄººÅUµ°ÖπúÅ›ï°–ËÅMïùµïπ—îÅÕç°›•πùï∏Åµ•–ÅQïµ¡ºÅ’πêÅ]•πêÄ°M—’ôîÄ‹§4(ÄÄÄÅ•òÄ°—°•Ãπ¡±ÖÂï…Ö¡î§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åô±Ω‹ÄÙÅ—°•ÃπµΩ’π—ïêÄ¸Ä°ùÖ±±Ω¡•πúÄ¸Ä¿∏‡‘ÄËÄ¿∏‘§ÄËÄ¿∏¿‡Ä¨Å5Ö—†πµ•∏†¿∏ÿ»∞Å—°•ÃπùÖ•—M¡ïïêÄ®Ä¿∏¿‹‘§Ï4(ÄÄÄÄÄÅ±ï–ÅÕïúËÅQ!Iπ=â©ïç–ÕÅÅ’πëïô•πïêÄÙÅ—°•Ãπ¡±ÖÂï…Ö¡îπç°•±ë…ïπl¡tÏ4(ÄÄÄÄÄÅ±ï–Å§ÄÙÄ¿Ï4(ÄÄÄÄÄÅ›°•±îÄ°Õïú§ÅÏ4(ÄÄÄÄÄÄÄÅÕïúπ…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏ƒÄ¨Å§Ä®Ä¿∏¿‹Ä¨Åô±Ω‹Ä®Ä†¿∏Ã‘Ä¨Å§Ä®Ä¿∏Ã§Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®ÄÃ∏ƒÄ¨Å§Ä®Äƒ∏Ã§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÄÄÅÕïúπ…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»∏»Ä¨Å§Ä®Äƒ∏ƒ§Ä®Ä¿∏¿–‘Ä®Ä†ƒÄ¨Åô±Ω‹§Ï4(ÄÄÄÄÄÄÄÅÕïúÄÙÅÕïúπç°•±ë…ï∏πô•πê†°å§ÄÙ¯ÅåÅ•πÕ—ÖπçïΩòÅQ!Iπ…Ω’¿§Ï4(ÄÄÄÄÄÄÄÅ§¨¨Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö—°•ÃπµΩ’π—ïêÄòòÄÖ—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÖπ•µÖ—ïÖ•–†4(ÄÄÄÄÄÄÄÅÏÅÖ…µHËÅ—°•ÃπÖ…µH∞ÅÖ…µ0ËÅ—°•ÃπÖ…µ0∞Å±ïùHËÅ—°•Ãπ±ïùH∞Å±ïù0ËÅ—°•Ãπ±ïù0∞ÅôΩ…ïHËÅ—°•ÃπôΩ…ïH∞ÅôΩ…ï0ËÅ—°•ÃπôΩ…ï0∞ÅÕ°•πHËÅ—°•ÃπÕ°•πH∞ÅÕ°•π0ËÅ—°•ÃπÕ°•π0ÅÙ∞4(ÄÄÄÄÄÄÄÅ›Ö±≠Âç±î∞Å—°•ÃπùÖ•—	±ïπê∞Å—°•ÃπÕ¡…•π—	±ïπê∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄººÅ#Òô—ôïëï…∏Ä¨Å±ï•ç°—ïÃÅÕï•—±•ç°ïÃÅ]•ïùï∏∞ÅÕΩπÕ–Å—µ’πúÅ•¥ÅM—Öπê4(ÄÄÄÄÄÅçΩπÕ–ÅâΩàÄÙÅ5Ö—†πÖâÃ°5Ö—†πçΩÃ°›Ö±≠Âç±î§§Ä®Ä†¿∏¿–‘Ä¨Å—°•ÃπÕ¡…•π—	±ïπêÄ®Ä¿∏¿‘§Ä®Å—°•ÃπùÖ•—	±ïπêÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰ÄÙÅâΩàÄ¨Ä†ƒÄ¥Å—°•ÃπùÖ•—	±ïπê§Ä®Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‡§Ä®Ä¿∏¿»‘Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πÕ•∏°›Ö±≠Âç±î§Ä®Ä¿∏¿Ã‘Ä®Å—°•ÃπùÖ•—	±ïπêÏ4(ÄÄÄÄÄÄººÅMç°’±—ï…∏Å…Ω—•ï…ï∏Åùïùïπ≥ë’ô•úÅÈ’»Å#Òô—îÄ°Ö◊}ï»Åâï•¥Åπù…•ôòΩ	±Ωç≠ï∏§4(ÄÄÄÄÄÅ•òÄ°—°•ÃπÖ——Öç≠π•¥ÄÙÄ¿ÄòòÄÖ—°•Ãπâ±Ωç≠•πúÄòòÄÖ—°•Ãπç°Öππï±ç—•Ω∏§4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÕ•∏°›Ö±≠Âç±î§Ä®Ä†¿∏ƒÄ¨Å—°•ÃπÕ¡…•π—	±ïπêÄ®Ä¿∏¿‡§Ä®Å—°•ÃπùÖ•—	±ïπêÏ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM¡…•π–ËÅ=âï…ØŸ…¡ï»Åπï•ù–ÅÕ•ç†ÅπÖç†ÅŸΩ…∏ÏÅÕΩπÕ–ÅÖ’ô…ïç°–Ä°—µ’πú§4(ÄÄÄÅ•òÄ†Ö—°•ÃπµΩ’π—ïê§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å±ïÖ∏ÄÙÅ—°•ÃπùÖ•—	±ïπêÄ®Ä†¿∏¿ÿÄ¨Å—°•ÃπÕ¡…•π—	±ïπêÄ®Ä¿∏ƒ‰§Ä¨Ä†ƒÄ¥Å—°•ÃπùÖ•—	±ïπê§Ä®Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‡§Ä®Ä¿∏¿ƒ‘Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡Ä¨ÙÄ°±ïÖ∏Ä¥Å—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä‡§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ†Ö—°•Ãπù…Ω’πëïêÄòòÄÖ—°•ÃπµΩ’π—ïêÄòòÄÖ—°•ÃπÕ›•µµ•πúÄòòÄÖëΩëù•πú§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ»¿ËÅM¡…’πù¡ΩÕîÉäLÅ	ï•πîÅÖπùïÈΩùï∏∞Å…µîÅ°Ωç†∏Å-ï•∏ÅÖπùÈÂ≠±’Ã4(ÄÄÄÄÄÄººÅ•∏Åëï»Å1’ô–∞ÅëïÕÕï∏ÅÛ}îÅ’π—ï»Åë•îÅ	Ωëïπ£Ÿ°îÅÕç°›•πùï∏ÅØŸππ—ï∏∏4(ÄÄÄÄÄÅ—°•Ãπ±ïùHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‘‘Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïù0π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏ÃÏ4(ÄÄÄÄÄÅ—°•ÃπÕ°•πHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏‡‘Ï4(ÄÄÄÄÄÅ—°•ÃπÕ°•π0π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏–‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏–Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏ƒÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰ÄÙÄ¿∏¿–Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°ëΩëù•πú§ÅÏ4(ÄÄÄÄÄÄººÅM—’ôîÄ»¿ËÅ’Õ›ï•ç†µ!ïç°—Õ¡…’πúÅÕ—Ö—–ÅIΩ±±îÅ’¥Åë•îÅÛ}îÉäLÅë•îÅÖ±—î4(ÄÄÄÄÄÄººÄÃÿ√
¿µ…ï°’πúÅ’¥Åëï∏Å◊}¡’π≠–ÅÕç°•ç≠—îÅëï∏Å/Ÿ…¡ï»Åë’…ç†Åëï∏Å	Ωëï∏∏4(ÄÄÄÄÄÅçΩπÕ–Å–ÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πµ•∏†ƒ∞ÄƒÄ¥Ä°—°•ÃπëΩëùïUπ—•∞Ä¥Å—°•ÃππΩ‹§ÄºÄ¿∏–»§§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ…åÄÙÅ5Ö—†πÕ•∏°–Ä®Å5Ö—†πA$§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÅÖ…åÄ®Ä¿∏‰‘Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰ÄÙÅÖ…åÄ®Ä¿∏»»Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïùHπ…Ω—Ö—•Ω∏π‡ÄÙÄµÖ…åÄ®Ä¿∏‹Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïù0π…Ω—Ö—•Ω∏π‡ÄÙÅÖ…åÄ®Ä¿∏‘Ï4(ÄÄÄÄÄÅ—°•ÃπÕ°•πHπ…Ω—Ö—•Ω∏π‡ÄÙÅÖ…åÄ®Ä¿∏‰Ï4(ÄÄÄÄÄÅ—°•ÃπÕ°•π0π…Ω—Ö—•Ω∏π‡ÄÙÅÖ…åÄ®Ä¿∏ÿÏ4(ÄÄÄÅÙ4(ÄÄÄÄººÅMÖµµï∞µπ•µÖ—•Ω∏ËÅ›•ïëï…°Ω±—ï»ÅMç°›’πúÅµ•–Åëï¥Å…ïç°—ï∏Å…¥4(ÄÄÄÅ•òÄ°—°•ÃπµΩ’π—ïê§ÅÏ4(ÄÄÄÄÄÄººÅM•—È¡ΩÕîÅâ±ï•â–Ä°Ωâï∏ÅùïÕï—È–§4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπç°Öππï±ç—•Ω∏§ÅÏ4(ÄÄÄÄÄÄººÅMÖµµï±∏ËÅ!Öç≠ï∏ΩMç°±Öùï∏Åµ•–Åï›•ç°—ÕŸï…±Öùï…’πúÄ°M—’ôîÄƒ¿§4(ÄÄÄÄÄÅçΩπÕ–Åç°Ω¿ÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä‹∏‘§Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏‘Ä¨Åç°Ω¿Ä®Ä¿∏‡‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏ƒ‘Ï4(ÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏Ã‘Ä¨Å5Ö—†πµÖ‡†¿∞Åç°Ω¿§Ä®Ä¿∏‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‘‘Ä¨Åç°Ω¿Ä®Ä¿∏»‘Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏»‡Ä¨Åç°Ω¿Ä®Ä¿∏ƒ»Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÅç°Ω¿Ä®Ä¿∏ƒ–Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃππΩ‹ÄÅ—°•Ãπç…Öô—π•µUπ—•∞§ÅÏ4(ÄÄÄÄÄÄººÅ…Öô—•πúËÅ#ëµµï…∏Ω]ï…≠ï±∏Åµ•–Åâï•ëï∏Å…µï∏Ä°M—’ôîÄƒ¿§4(ÄÄÄÄÄÅçΩπÕ–Å°Öµµï»ÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒƒ§Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏Ã‘Ä¨Å°Öµµï»Ä®Ä¿∏‘‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏»Ï4(ÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‘Ä¨Å5Ö—†πµÖ‡†¿∞Å°Öµµï»§Ä®Ä¿∏–‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‰‘Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®ÄƒƒÄ¨Ä¿∏ÿ§Ä®Ä¿∏ƒ»Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏»»Ä¨Å°Öµµï»Ä®Ä¿∏¿‘Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπô•Õ°•πú§ÅÏ4(ÄÄÄÄÄÄººÅπùï±∏ËÅ’Õ°Ω±ï∏Ω]ï…ôï∏∞Å…’°•ùïÃÅ!Ö±—ï∏∞Å-’…âï±∏Åâï•¥Å•π°Ω±ï∏4(ÄÄÄÄÄÅçΩπÕ–Å¡°ÖÕîÄÙÅ—°•Ãπô•Õ°•πúπ¡°ÖÕîÏ4(ÄÄÄÄÄÅ•òÄ°¡°ÖÕîÄÙÙÙÄâ…ïï∞àÅÒÅ¡°ÖÕîÄÙÙÙÄââ•—îà§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏ƒ‘Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä‰§Ä®Ä¿∏ƒÿÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‹Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®ÄƒÃ§Ä®Ä¿∏‘‘Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‰‘Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏ƒ–Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä–∏‘§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‡‘Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ÿ§Ä®Ä¿∏¿ÿÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏ÿÄ¨Å5Ö—†πçΩÃ°—°•ÃππΩ‹Ä®Äƒ∏ÿ§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏‡§Ä®Ä¿∏¿‘Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃπÖ——Öç≠π•¥Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄººÅ-Öµ¡òµπ•µÖ—•Ω∏Å©îÅ]ÖôôîÄ°M—’ôîÄƒ¿§ËÅM—•ç†∞Éqâï…≠Ω¡ò∞Å	Ωùï∏∞ÅMç°’ÕÃ∞ÅiÖ’âï»∞Å!•ïà4(ÄÄÄÄÄÅ—°•ÃπÖ——Öç≠π•¥ÄÙÅ5Ö—†πµÖ‡†¿∞Å—°•ÃπÖ——Öç≠π•¥Ä¥Åë–Ä®ÄÃ∏–§Ï4(ÄÄÄÄÄÅçΩπÕ–Å–ÄÙÄƒÄ¥Å—°•ÃπÖ——Öç≠π•¥Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ…åÄÙÅ5Ö—†πÕ•∏°–Ä®Å5Ö—†πA$§Ï4(ÄÄÄÄÄÅçΩπÕ–Å›•êÄÙÅÃπÖç—•Ÿï]ïÖ¡Ω∏Ï4(ÄÄÄÄÄÅ•òÄ°›•êÄÙÙÙÄâÕ¡ïï»àÅÒÅ›•êÄÙÙÙÄâ…Ö¡•ï»à§ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—•ç†ËÅ…¥ÅÕ”€}–ÅŸΩ»∞Å/Ÿ…¡ï»Åë…ï°–Åï•∏∞Å’ÕôÖ±±Õç°…•—–4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏–‘Ä¥ÅÖ…åÄ®Ä¿∏‘‘Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏¿‡Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏ƒ‘Ä¨ÅÖ…åÄ®Ä¿∏ƒ»Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏‘‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÄ¥¿∏–»Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏ƒ‡Ä®ÅÖ…åÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°›•êÄÙÙÙÄâ°Öµµï»àÅÒÅ›•êÄÙÙÙÄâÈ›ï•°ÖπëÖ·–àÅÒÅ›•êÄÙÙÙÄâù…ΩÕÕÕç°›ï…–à§ÅÏ4(ÄÄÄÄÄÄÄÄººÉqâï…≠Ω¡òµMç°±ÖúÅµ•–Åâï•ëï∏Å…µï∏Å’πêÅŸΩ±±ï¥Å/Ÿ…¡ï…ï•πÕÖ—Ë4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏‰‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏‹‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏»‡Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πËÄÙÄ¿∏»‡Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÄ¿∏Ã‡Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰Ä¥ÙÅÖ…åÄ®Ä¿∏¿‹Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°›•êÄÙÙÙÄââΩùï∏à§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ	Ωùï∏ÅÕ¡Öππï∏ËÅ±•π≠ï»Å…¥ÅùïÕ—…ïç≠–∞Å…ïç°—ï»ÅÈ•ï°–Åë•îÅMï°πî4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏‘Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πËÄÙÄ¿∏ƒ»Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏»‘Ä¥ÅÖ…åÄ®Ä¿∏»Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏–Ä¥ÅÖ…åÄ®Äƒ∏ƒ‘Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÄ¿∏‘Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°›•êÄÙÙÙÄâµ’Õ≠ï—îàÅÒÅ›•êÄÙÙÙÄâëΩππï…â’ïç°Õîà§ÅÏ4(ÄÄÄÄÄÄÄÄººÅπÕç°±ÖúÅ’πêÅKÒç≠Õ—ø|4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…ïçΩ•∞ÄÙÅ5Ö—†πµÖ‡†¿∞ÄƒÄ¥Å–Ä®ÄÃ∏»§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏–»Ä¨Å…ïçΩ•∞Ä®Ä¿∏Ã–Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏»‡Ä¨Å…ïçΩ•∞Ä®Ä¿∏»Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‡‘Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÄ¿∏Ã–Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡ÄÙÄµ…ïçΩ•∞Ä®Ä¿∏¿‰Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°›•êÄÙÙÙÄâôï’ï…Õ—ÖààÅÒÅ›•êÄÙÙÙÄâ±ïâïπÕÕ—ÖààÅÒÅ›•êÄÙÙÙÄâï•ÕÕ—’±¡ï∏àÅÒÅ›•êÄÙÙÙÄâ±ïï…ïπ°ÖπëÕç°’†à§ÅÏ4(ÄÄÄÄÄÄÄÄººÅiÖ’âï»Å›•…≠ï∏ËÅâï•ëîÅ…µîÅ°ïâï∏ÅÕ•ç†∞Å/Ÿ…¡ï»ÅÕç°›ïâ–Å±ï•ç°–4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏ƒ‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏‡‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏‘‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πËÄÙÄ¿∏‘‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏ÃÄ®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπôΩ…ï0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏ÃÄ®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰Ä¨ÙÅÖ…åÄ®Ä¿∏¿‰Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÕ•∏°–Ä®Å5Ö—†πA$Ä®Ä»§Ä®Ä¿∏ƒÿÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃπÖ——Öç≠ΩµâºÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏–Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¥¿∏‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÄ¥¿∏ÃÄ®ÅÖ…åÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃπÖ——Öç≠ΩµâºÄÙÙÙÄƒ§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏‹Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄƒ∏ƒ‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÄ¿∏Ã‡Ä®ÅÖ…åÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏‰Ä®ÅÖ…åÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰ÄÙÄ¿∏‘Ä®ÅÖ…åÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπâ±Ωç≠•πú§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡ÄÙÄ¥ƒ∏»‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πËÄÙÄ¿∏»‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‘Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄÙÄ¿Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰Ä®ÙÄ¿∏‡Ï4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃπµΩ’π—ïêÅÒÅ—°•ÃπÕ›•µµ•πú§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰Ä®ÙÄ¿∏‡Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ»–ËÅMç°›•µ¥µAΩÕîÅ›ï•ç†Åï•∏¥ΩÖ’Õâ±ïπëï∏Ä°	±ïπê§∞Å…’°•ùï…î4(ÄÄÄÄººÅ-…Ö’∞µµ¡±•—’ëîÅÕ—Ö—–ÅiÖ¡¡ï±∏Ä°ŸΩ…°ï»Ä»∞‘Å…ÖêÅ…µ≠…ï•ÃÄ¨Å	ï•∏µ±Ö”
µ—ï…∏§∏4(ÄÄÄÅ—°•ÃπÕ›•µ	±ïπêÄ¨ÙÄ†°—°•ÃπÕ›•µµ•πúÄ¸ÄƒÄËÄ¿§Ä¥Å—°•ÃπÕ›•µ	±ïπê§Ä®Ä†ƒÄ¥Å5Ö—†πï·¿†¥–∏‘Ä®Åë–§§Ï4(ÄÄÄÅ•òÄ°—°•ÃπÕ›•µ	±ïπêÄ¯Ä¿∏¿»§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅàÄÙÅ—°•ÃπÕ›•µ	±ïπêÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕ—…Ω≠îÄÙÅ—°•ÃππΩ‹Ä®Ä°Õ¡…•π—•πúÄòòÅµΩŸ•πúÄ¸Ä–∏ÿÄËÄÃ∏–§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÈ•ï±`ÄÙÅ—°•Ãπë•Ÿ•πúÄ¸Ä¿∏‘‘ÄËÄƒ∏¿»Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡Ä¨ÙÄ°È•ï±`Ä®ÅàÄ¥Å—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‡§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä–§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰Ä¨ÙÄ††¿∏ÃÄ¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏–§Ä®Ä¿∏¿–§Ä®ÅàÄ¥Å—°•Ãπ¡±ÖÂï…	Ωë‰π¡ΩÕ•—•Ω∏π‰§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä–§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ…µi•ï±HÄÙÅµΩŸ•πúÄ¸Å5Ö—†πÕ•∏°Õ—…Ω≠î§Ä®Äƒ∏‘‘Ä¥Ä¿∏‘‘ÄËÄ¥¿∏ÿ‘Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ÿ§Ä®Ä¿∏ƒ‡Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖ…µi•ï±0ÄÙÅµΩŸ•πúÄ¸Å5Ö—†πÕ•∏°Õ—…Ω≠îÄ¨Å5Ö—†πA$§Ä®Äƒ∏‘‘Ä¥Ä¿∏‘‘ÄËÄ¥¿∏ÿ‘Ä¥Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ÿ§Ä®Ä¿∏ƒ‡Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡Ä¨ÙÄ°Ö…µi•ï±HÄ®ÅàÄ¥Å—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äƒ¿§Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡Ä¨ÙÄ°Ö…µi•ï±0Ä®ÅàÄ¥Å—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏π‡§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äƒ¿§Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πËÄ¨ÙÄ†¿∏Ã»Ä®ÅàÄ¥Å—°•ÃπÖ…µHπ…Ω—Ö—•Ω∏πË§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äÿ§Ï4(ÄÄÄÄÄÅ—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πËÄ¨ÙÄ†¥¿∏Ã»Ä®ÅàÄ¥Å—°•ÃπÖ…µ0π…Ω—Ö—•Ω∏πË§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äÿ§Ï4(ÄÄÄÄÄÅçΩπÕ–Åâï•∏ÄÙÅµΩŸ•πúÄ¸Å5Ö—†πÕ•∏°Õ—…Ω≠îÄ®Äƒ∏ƒ‘§Ä®Ä¿∏Ã–ÄËÄ¿∏ƒÏ4(ÄÄÄÄÄÅ—°•Ãπ±ïùHπ…Ω—Ö—•Ω∏π‡Ä¨ÙÄ°âï•∏Ä®ÅàÄ¥Å—°•Ãπ±ïùHπ…Ω—Ö—•Ω∏π‡§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä‡§Ï4(ÄÄÄÄÄÅ—°•Ãπ±ïù0π…Ω—Ö—•Ω∏π‡Ä¨ÙÄ†µâï•∏Ä®ÅàÄ¥Å—°•Ãπ±ïù0π…Ω—Ö—•Ω∏π‡§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä‡§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï…	Ωë‰π…Ω—Ö—•Ω∏π‰Ä®ÙÄ¿∏‡‘Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM¡•ï±ï»µM—Ö—’Õïôôï≠—îÅ—•ç≠ï∏Ä°•ô–∞Å	±’—’πú∞Å	…ïππï∏§4(ÄÄÄÅçΩπÕ–ÅÖç—•Ÿï1Öâï±ÃËÅÕ—…•πùmtÄÙÅmtÏ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åm≠ï‰∞ÅÕ—tÅΩòÅ=â©ïç–πïπ—…•ïÃ°—°•Ãπ¡±ÖÂï…M—Ö—’ÕïÃ§ÅÖÃÅmM—Ö—’Õ%ê∞ÅÏÅ’π—•∞ËÅπ’µâï»ÏÅë¡ÃËÅπ’µâï»ÏÅπï·—Q•ç¨ËÅπ’µâï»Åıumt§ÅÏ4(ÄÄÄÄÄÅ•òÄ†ÖÕ–ÅÒÅÕ–π’π—•∞ÄÙÅ—°•ÃππΩ‹§ÅÏÅëï±ï—îÅ—°•Ãπ¡±ÖÂï…M—Ö—’ÕïÕm≠ïÂtÏÅçΩπ—•π’îÏÅÙ4(ÄÄÄÄÄÅÖç—•Ÿï1Öâï±Ãπ¡’Õ†°MQQUM}%9=m≠ïÂtππÖµî§Ï4(ÄÄÄÄÄÅ•òÄ°Õ–πë¡ÃÄ¯Ä¿ÄòòÅ—°•ÃππΩ‹Ä¯ÙÅÕ–ππï·—Q•ç¨ÄòòÅÃπ°¿Ä¯Äƒ§ÅÏ4(ÄÄÄÄÄÄÄÅÕ–ππï·—Q•ç¨ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏‰Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—•ç¨ÄÙÅ5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê°Õ–πë¡ÃÄ®Ä¿∏‰§§Ï4(ÄÄÄÄÄÄÄÅÃπ°¿ÄÙÅ5Ö—†πµÖ‡†ƒ∞ÅÃπ°¿Ä¥Å—•ç¨§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπô±ΩÖ—–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Ä»∏‘∞Ä¿§§∞ÅÄ¥ëÌ—•ç≠ıÄ∞ÅMQQUM}%9=m≠ïÂtπçΩ±Ω»§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕ—Ö—’ÕQï·–ÄÙÅÖç—•Ÿï1Öâï±Ãπ©Ω•∏†àÉ
‹Äà§Ï4(ÄÄÄÄººÅIïùïπï…Ö—•Ω∏4(ÄÄÄÅçΩπÕ–ÅµÖ·M–ÄÙÅµÖ·M—Öµ•πÑ°Ã§Ï4(ÄÄÄÅ•òÄ†ÖÕ¡…•π—•πúÄòòÄÖ—°•Ãπâ±Ωç≠•πú§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å…ïùï∏ÄÙÅÃπ›ïÖ¡ΩπM≠•±±ÕmÃπÖç—•Ÿï]ïÖ¡Ωπtπ•πç±’ëïÃ†âà‹à§Ä¸Ä»–ÄËÄƒ‹Ï4(ÄÄÄÄÄÅ—°•ÃπÕ—Öµ•πÑÄÙÅ5Ö—†πµ•∏°µÖ·M–∞Å—°•ÃπÕ—Öµ•πÑÄ¨Å…ïùï∏Ä®Åë–§Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅΩ’—=ôΩµâÖ–ÄÙÅ—°•ÃππΩ‹Ä¥Å—°•Ãπ°’…—–Ä¯ÄÿÏ4(ÄÄÄÅ•òÄ°Ãπ°¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÅÃπ°¿ÄÙÅ5Ö—†πµ•∏°µÖ·!¿°Ã§∞ÅÃπ°¿Ä¨Ä°Ω’—=ôΩµâÖ–Ä¸ÅµÖ·!¿°Ã§Ä®Ä¿∏¿»»ÄËÅµÖ·!¿°Ã§Ä®Ä¿∏¿¿–§Ä®Åë–§Ï4(ÄÄÄÄÄÅÃπµÖπÑÄÙÅ5Ö—†πµ•∏°µÖ·5ÖπÑ°Ã§∞ÅÃπµÖπÑÄ¨ÅµÖ·5ÖπÑ°Ã§Ä®Ä¿∏¿–‘Ä®Åë–§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïÖµï…Ñ°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–Å—Ö…ùï–ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Å—°•ÃπµΩ’π—ïêÄ¸Ä»∏‰ÄËÄƒ∏‰∞Ä¿§§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ¡…ïŸ•ï›5Ωëî§ÅÏ4(ÄÄÄÄÄÄººÅ-Öµï…ÑÅôïÕ–ÅÖ’òÅëï∏Å!ï±ëï∏ÅÖ’òÅëï»ÅÒ°πîÏÅ	•±ëŸï…ÕÖ—Ë∞ÅëÖµ•–Åï»4(ÄÄÄÄÄÄººÅπïâï∏Åëï¥ÅΩ…µ’±Ö»Ä°ïÕ≠—Ω¿§ÅâÈ‹∏ÉÒâï»Åëï¥ÅΩ…µ’±Ö»Ä°!Öπë‰§ÅÕ—ï°–∏4(ÄÄÄÄÄÅçΩπÕ–Åçïπ—ï»ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°AIY%]}MQπ‡∞Å—°•Ãπ¡…ïŸ•ï›]•ëîÄ¸Äƒ∏ÿÄËÄƒ∏Ã»∞ÅAIY%]}MQπË§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅπÖ……Ω‹ÄÙÄ°—°•ÃπçÖπŸÖÃπç±•ïπ—]•ë—†ÅÒÅ›•πëΩ‹π•ππï…]•ë—†§ÄÄ‰¿¿Ï4(ÄÄÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿†4(ÄÄÄÄÄÄÄÅπÖ……Ω‹ÄòòÄÖ—°•Ãπ¡…ïŸ•ï›]•ëîÄ¸Å5Ö—†πµÖ‡°—°•Ãπ¡…ïŸ•ï›•Õ–∞Ä‰∏ÿ§ÄËÅ—°•Ãπ¡…ïŸ•ï›•Õ–∞4(ÄÄÄÄÄÄÄÄÃ∏–∞Å—°•Ãπ¡…ïŸ•ï›]•ëîÄ¸Äƒ–ÄËÄƒƒ∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅçÖµAΩÃÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†4(ÄÄÄÄÄÄÄÅçïπ—ï»π‡Ä¨Å5Ö—†πÕ•∏°—°•Ãπ¡…ïŸ•ï›eÖ‹§Ä®Åë•Õ–∞4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡…ïŸ•ï›]•ëîÄ¸ÄÃ∏–ÄËÄƒ∏‰‘∞4(ÄÄÄÄÄÄÄÅçïπ—ï»πËÄ¨Å5Ö—†πçΩÃ°—°•Ãπ¡…ïŸ•ï›eÖ‹§Ä®Åë•Õ–∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏πçΩ¡‰°çÖµAΩÃ§Ï4(ÄÄÄÄÄÅçΩπÕ–Å‹ÄÙÅ—°•ÃπçÖπŸÖÃπç±•ïπ—]•ë—†ÅÒÅ›•πëΩ‹π•ππï…]•ë—†Ï4(ÄÄÄÄÄÅçΩπÕ–Å†ÄÙÅ—°•ÃπçÖπŸÖÃπç±•ïπ—!ï•ù°–ÅÒÅ›•πëΩ‹π•ππï…!ï•ù°–Ï4(ÄÄÄÄÄÅçΩπÕ–Å±ΩΩ¨ÄÙÅçïπ—ï»πç±Ωπî†§Ï4(ÄÄÄÄÄÅ•òÄ°‹Ä¯ÙÄ‰¿¿§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å°ôΩÿÄÙÄ»Ä®Å5Ö—†πÖ—Ö∏°5Ö—†π—Ö∏°Q!Iπ5Ö—°U—•±ÃπëïùQΩIÖê°—°•ÃπçÖµï…ÑπôΩÿÄºÄ»§§Ä®Ä°‹ÄºÅ5Ö—†πµÖ‡†ƒ∞Å†§§§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅΩôôÕï–ÄÙÅ5Ö—†π—Ö∏°°ôΩÿÄºÄ»§Ä®Åë•Õ–Ä®Ä°—°•Ãπ¡…ïŸ•ï›]•ëîÄ¸Ä¿∏‡»ÄËÄ¿∏–»§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…•ù°–ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°5Ö—†πçΩÃ°—°•Ãπ¡…ïŸ•ï›eÖ‹§∞Ä¿∞Äµ5Ö—†πÕ•∏°—°•Ãπ¡…ïŸ•ï›eÖ‹§§Ï4(ÄÄÄÄÄÄÄÅ±ΩΩ¨πÖëëMçÖ±ïëYïç—Ω»°…•ù°–∞Å—°•Ãπ¡…ïŸ•ï›M•ëîÄÙÙÙÄâ…•ù°–àÄ¸ÄµΩôôÕï–ÄËÅΩôôÕï–§Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ±ΩΩ¨π‰Ä¥ÙÅ5Ö—†π—Ö∏°Q!Iπ5Ö—°U—•±ÃπëïùQΩIÖê°—°•ÃπçÖµï…ÑπôΩÿÄºÄ»§§Ä®Åë•Õ–Ä®Ä°—°•Ãπ¡…ïŸ•ï›]•ëîÄ¸Ä¿∏‘ÄËÄ¿∏‘‡§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ—°•ÃπçÖµï…Ñπ±ΩΩ≠–°±ΩΩ¨§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πÕï–°AIY%]}MQπ‡∞Ä¿∏»‹∞ÅAIY%]}MQπË§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰ÄÙÅ—°•Ãπ¡…ïŸ•ï›eÖ‹Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÑÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏¿‰§Ä®Ä¿∏–Ï4(ÄÄÄÄÄÅçΩπÕ–ÅâÖÕîÄÙÄ¿∏‹‡Ä¨ÅÑÄ¨Å—°•Ãπ¡…ïŸ•ï›eÖ‹Ï4(ÄÄÄÄÄÅçΩπÕ–ÅçÖµAΩÃÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¨Å5Ö—†πÕ•∏°âÖÕî§Ä®Å—°•Ãπ¡…ïŸ•ï›•Õ–∞4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‰Ä¨Ä»∏‰∞4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥Å5Ö—†πçΩÃ°âÖÕî§Ä®Å—°•Ãπ¡…ïŸ•ï›•Õ–∞4(ÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅ—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π±ï…¿°çÖµAΩÃ∞Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Ä»∏»§§Ï4(ÄÄÄÄÄÅ—°•ÃπçÖµï…Ñπ±ΩΩ≠–°—Ö…ùï–§Ï4(ÄÄÄÄÄÅ—°•Ãπ¡±ÖÂï»π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πA$Ä¥ÅâÖÕîÏ4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅ%∏Å%ππïπÀë’µï∏ÅÀÒç≠–Åë•îÅ-Öµï…ÑÅªë°ï»∞ÅëÖµ•–ÅÕ•îÅπ•ç°–Å•∏Åëï»Å]ÖπêÅÕ—ïç≠–4(ÄÄÄÅçΩπÕ–Åë•Õ—]’πÕç†ÄÙÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄ¸Å5Ö—†πµ•∏°—°•ÃπçÖµ•Õ–∞Ä‘∏‘§ÄËÅ—°•Ãπ•π’•±ë!Ö±∞Ä¸Å5Ö—†πµ•∏°—°•ÃπçÖµ•Õ–∞Ä‡§ÄËÅ—°•ÃπçÖµ•Õ–Ä¨Ä°—°•ÃπµΩ’π—ïêÄ¸Ä»∏–ÄËÄ¿§Ï4(ÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅë•Õ—]’πÕç†ÏÄººÅ-Ω±±•Õ•ΩπÃµπ—ï•∞Å›•…êÅ’π—ï∏Å›ï•ç†Åï•πùïù±Öï——ï–4(ÄÄÄÅçΩπÕ–ÅçÖµAΩÃÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†4(ÄÄÄÄÄÅ—Ö…ùï–π‡Ä¨Å5Ö—†πÕ•∏°—°•ÃπÂÖ‹§Ä®Å5Ö—†πçΩÃ°—°•Ãπ¡•—ç†§Ä®Åë•Õ–∞4(ÄÄÄÄÄÅ—Ö…ùï–π‰Ä¨Å5Ö—†πÕ•∏°—°•Ãπ¡•—ç†§Ä®Åë•Õ–∞4(ÄÄÄÄÄÅ—Ö…ùï–πËÄ¨Å5Ö—†πçΩÃ°—°•ÃπÂÖ‹§Ä®Å5Ö—†πçΩÃ°—°•Ãπ¡•—ç†§Ä®Åë•Õ–∞4(ÄÄÄÄ§Ï4(ÄÄÄÅ•òÄ°—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÄººÅ-Öµï…ÑÅâ±ï•â–Å•¥Å%ππïπ…Ö’¥∞ÅÕ—Ö—–Å°•π—ï»Åëï»Å]ÖπêÅÈ‘ÅÕ—ïç≠ï∏4(ÄÄÄÄÄÅçΩπÕ–Å…ΩΩ¥ÄÙÅ—°•Ãπ•π’•±ë!Ö±∞Ä¸ÅU%1}!10ÄËÅ!=UM}%9MQ9Ï4(ÄÄÄÄÄÅçΩπÕ–Å…ΩΩµMçÖ±îÄÙÅ—°•Ãπ•π!Ω’Õï%πÕ—Öπçî4(ÄÄÄÄÄÄÄÄ¸Å°Ω’ÕïM—Öùïïò°°Ω’ÕïM—Öùï=ò°—°•ÃπÕ—Ö—î§ÅÒÄƒ§π•π—ï…•Ω…MçÖ±î4(ÄÄÄÄÄÄÄÄËÄƒÏ4(ÄÄÄÄÄÅçÖµAΩÃπ‡ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°çÖµAΩÃπ‡∞Å…ΩΩ¥π‡Ä¥Ä°…ΩΩ¥π‹ÄºÄ»§Ä®Å…ΩΩµMçÖ±îÄ¨Ä¿∏‘∞Å…ΩΩ¥π‡Ä¨Ä°…ΩΩ¥π‹ÄºÄ»§Ä®Å…ΩΩµMçÖ±îÄ¥Ä¿∏‘§Ï4(ÄÄÄÄÄÅçÖµAΩÃπËÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°çÖµAΩÃπË∞Å…ΩΩ¥πËÄ¥Ä°…ΩΩ¥πêÄºÄ»§Ä®Å…ΩΩµMçÖ±îÄ¨Ä¿∏‘∞Å…ΩΩ¥πËÄ¨Ä°…ΩΩ¥πêÄºÄ»§Ä®Å…ΩΩµMçÖ±îÄ¥Ä¿∏‘§Ï4(ÄÄÄÄÄÅçÖµAΩÃπ‰ÄÙÅ5Ö—†πµ•∏°çÖµAΩÃπ‰∞Å—°•Ãπ•π’•±ë!Ö±∞Ä¸Äÿ∏–ÄËÄ–∏Ã‘§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ»‡ËÅ-Öµï…ÑÅπ•ç°–Å•∏Åë•îÅ’πùïΩ∏¥ΩIÖ•êµïç≠îÅç±•¡¡ï∏4(ÄÄÄÅ•òÄ°—°•Ãπ•π’πùïΩ∏§ÅçÖµAΩÃπ‰ÄÙÅ5Ö—†πµ•∏°çÖµAΩÃπ‰∞Ä‡∏ÿ§Ï4(ÄÄÄÅï±ÕîÅ•òÄ°—°•Ãπ•πIÖ•ê§ÅçÖµAΩÃπ‰ÄÙÅ5Ö—†πµ•∏°çÖµAΩÃπ‰∞Äƒ¿∏–§Ï4(ÄÄÄÄººÅ-Öµï…Ñµ-Ω±±•Õ•Ω∏ËÅπ•ç°–Å’π—ï»Åëï∏Å	Ωëï∏Å’πêÅπ•ç°–Åë’…ç†Å_ëπëîΩ#ëπùî∏4(ÄÄÄÄººÅπ—±ÖπúÅëï»ÅM—…ïç≠îÅM¡•ï±ïÀäI-Öµï…ÑÅÖâ—ÖÕ—ï∏Å’πêÅùùò∏Å°ï…ÖπÈ•ï°ï∏∏4(ÄÄÄÅÏ4(ÄÄÄÄÄÅçΩπÕ–Åô…Ω¥ÄÙÅ—Ö…ùï–Ï4(ÄÄÄÄÄÅçΩπÕ–Å—ºÄÙÅçÖµAΩÃπç±Ωπî†§Ï4(ÄÄÄÄÄÅ±ï–ÅâïÕ—PÄÙÄƒÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕ—ï¡ÃÄÙÄ»‡ÏÄººÅM—’ôîÄ»–ËÅôï•πï»ÅÖâ—ÖÕ—ï∏∞Å≠ï•πîÅù…Ωâï∏ÅM¡…’ïπùî4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ»ÏÅ§ÄÙÅÕ—ï¡ÃÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å–ÄÙÅ§ÄºÅÕ—ï¡ÃÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡‡ÄÙÅô…Ω¥π‡Ä¨Ä°—ºπ‡Ä¥Åô…Ω¥π‡§Ä®Å–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡‰ÄÙÅô…Ω¥π‰Ä¨Ä°—ºπ‰Ä¥Åô…Ω¥π‰§Ä®Å–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ËÄÙÅô…Ω¥πËÄ¨Ä°—ºπËÄ¥Åô…Ω¥πË§Ä®Å–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åù…Ω’πêÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–°¡‡∞Å¡Ë∞Å¡‰§Ä¨Ä¿∏‹Ï4(ÄÄÄÄÄÄÄÅ±ï–Åâ±Ωç≠ïêÄÙÅ¡‰ÄÅù…Ω’πêÏ4(ÄÄÄÄÄÄÄÅ•òÄ†Öâ±Ωç≠ïêÄòòÄÖ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄòòÄÖ—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅåÅΩòÅçΩ±±•ëï…Öπë•ëÖ—ïÃ°—°•ÃπçΩ±±•ëï…Ã∞Å¡‡∞Å¡Ë§§ÅÏÄººÅÿ‘∏Ã∏ƒÅ-Öµï…ÑµIÖÕ—ï»4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°åπÖç—•ŸîÄòòÄÖåπÖç—•Ÿî†§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ¡‡Ä¥Ååπ‡Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ¡ËÄ¥ÅåπËÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°åπ≠•πêÄÙÙÙÄâç•…ç±îà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ë‡Ä®Åë‡Ä¨ÅëËÄ®ÅëËÄÄ°åπ»Ä¨Ä¿∏»‘§Ä®Ä°åπ»Ä¨Ä¿∏»‘§ÄòòÅ¡‰ÄÅ—°•Ãπù…Ω’πë!ï•ù°—–°åπ‡∞ÅåπË∞Å¡‰§Ä¨Ä‘∏»§ÅÏÅâ±Ωç≠ïêÄÙÅ—…’îÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩÃÄÙÅ5Ö—†πçΩÃ°åπ…Ω–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•∏ÄÙÅ5Ö—†πÕ•∏°åπ…Ω–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±‡ÄÙÅë‡Ä®ÅçΩÃÄ¥ÅëËÄ®ÅÕ•∏Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å±ËÄÙÅë‡Ä®ÅÕ•∏Ä¨ÅëËÄ®ÅçΩÃÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°5Ö—†πÖâÃ°±‡§ÄÅåπ°‹Ä¨Ä¿∏»‘ÄòòÅ5Ö—†πÖâÃ°±Ë§ÄÅåπ°êÄ¨Ä¿∏»‘ÄòòÅ¡‰ÄÅ—°•Ãπù…Ω’πë!ï•ù°—–°åπ‡∞ÅåπË∞Å¡‰§Ä¨Ä‘∏ÿ§ÅÏÅâ±Ωç≠ïêÄÙÅ—…’îÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°â±Ωç≠ïê§ÅÏÅâïÕ—PÄÙÅ5Ö—†πµÖ‡†¿∏ƒÿ∞Ä°§Ä¥Äƒ§ÄºÅÕ—ï¡Ã§ÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅM—’ôîÄ»–ËÅï…±Ö’â—îÅ•Õ—ÖπËÅ›ï•ç†ÅÖπªë°ï…∏ÅÕ—Ö—–Å°Ö…–ÅÕï—Èï∏∏4(ÄÄÄÄÄÄººÅIï•πÈ•ï°ï∏ÅÈ’ïù•úÄ°π•ç°–Å•∏Å]ÖπêÅç±•¡¡ï∏§∞ÅIÖ’ÕôÖ°…ï∏ÅÕÖπô–∏4(ÄÄÄÄÄÅçΩπÕ–ÅÈ•ï±•Õ–ÄÙÅë•Õ–Ä®ÅâïÕ—PÏ4(ÄÄÄÄÄÅçΩπÕ–Å…Ö—îÄÙÅÈ•ï±•Õ–ÄÅ—°•ÃπçÖµ•Õ—MµΩΩ—†Ä¸Äƒ–ÄËÄÃ∏»Ï4(ÄÄÄÄÄÅ—°•ÃπçÖµ•Õ—MµΩΩ—†Ä¨ÙÄ°È•ï±•Õ–Ä¥Å—°•ÃπçÖµ•Õ—MµΩΩ—†§Ä®Ä†ƒÄ¥Å5Ö—†πï·¿†µ…Ö—îÄ®Åë–§§Ï4(ÄÄÄÄÄÅçΩπÕ–Å—MµΩΩ—†ÄÙÅQ!Iπ5Ö—°U—•±Ãπç±Öµ¿°—°•ÃπçÖµ•Õ—MµΩΩ—†ÄºÅ5Ö—†πµÖ‡†¿∏¿¿ƒ∞Åë•Õ–§∞Ä¿∏ƒ»∞Äƒ§Ï4(ÄÄÄÄÄÅçÖµAΩÃπ±ï…¡Yïç—Ω…Ã°ô…Ω¥∞Å—º∞Å—MµΩΩ—†§Ï4(ÄÄÄÄÄÅçΩπÕ–Åµ•πdÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–°çÖµAΩÃπ‡∞ÅçÖµAΩÃπË∞ÅçÖµAΩÃπ‰§Ä¨Ä¿∏‹‘Ï4(ÄÄÄÄÄÅ•òÄ°çÖµAΩÃπ‰ÄÅµ•πd§ÅçÖµAΩÃπ‰ÄÙÅµ•πdÏ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π±ï…¿°çÖµAΩÃ∞ÄƒÄ¥Å5Ö—†πï·¿†¥ƒ¿Ä®Åë–§§ÏÄººÅM—’ôîÄ»–ËÅô…Öµîµ’πÖâ°Öïπù•úÅÕµΩΩ—†ÅÕ—Ö—–Åë–®»»µMπÖ¿4(ÄÄÄÅçΩπÕ–ÅçÖµ5•πdÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‡∞Å—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏πË∞Å—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‰§Ä¨Ä¿∏‹‘Ï4(ÄÄÄÅ•òÄ°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‰ÄÅçÖµ5•πd§Å—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‰ÄÙÅçÖµ5•πdÏ4(ÄÄÄÅ•òÄ°—°•ÃπÕ—Ö—îπÕï——•πùÃ¸π…ïë’çï5Ω—•Ω∏§Å—°•ÃπÕ°Ö≠îÄÙÄ¿Ï4(ÄÄÄÅ•òÄ°—°•ÃπÕ°Ö≠îÄ¯Ä¿∏¿¿ƒ§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‡Ä¨ÙÄ°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Å—°•ÃπÕ°Ö≠îÏ4(ÄÄÄÄÄÅ—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‰Ä¨ÙÄ°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Å—°•ÃπÕ°Ö≠îÏ4(ÄÄÄÄÄÅ—°•ÃπÕ°Ö≠îÄ®ÙÅ5Ö—†π¡Ω‹†¿∏¿¿ƒ‡∞Åë–§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄƒ‰ËÅ-Öµï…ÑÅÖ’ç†ÅπÖç†ÅM°Ö≠îÅπ•îÅ’π—ï»Åëï¥Å	Ωëï∏4(ÄÄÄÄÄÅçΩπÕ–ÅÕ°Ö≠ï5•πdÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‡∞Å—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏πË∞Å—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‰§Ä¨Ä¿∏‹Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‰ÄÅÕ°Ö≠ï5•πd§Å—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏π‰ÄÙÅÕ°Ö≠ï5•πdÏ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπçÖµï…Ñπ±ΩΩ≠–°—Ö…ùï–πç±Ωπî†§πÖëê°—°•ÃπôÖç•πú†§πµ’±—•¡±ÂMçÖ±Ö»†»∏»§§§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïπïµ•ïÃ°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄººÅM—’ôîÄ»¿ËÅïùπï»µ	Ö±≠ï∏Åπ’»∞Å›ïπ∏Åëï»Åïùπï»Å›•…≠±•ç†ÅëÑÅ•Õ–ËÅ±ïâïπê∞4(ÄÄÄÄººÅÕ•ç°—âÖ»∞Å•∏ÅIï•ç°›ï•—îÅ’πêÅπ•ç°–Å≥ëπùÕ–ÅŸï…±ÖÕÕï∏Ä°Ë∏Å∏ÅπÖç†ÅQï±ï¡Ω…–4(ÄÄÄÄººÅ•∏Åë•îÅM—Öë–§∏ÅMΩπÕ–Å	Ö±≠ï∏ÅÕΩôΩ…–ÅÖ’ÃÉäLÅ≠ï•∏Å’πÕ•ç°—âÖ…ï»Åïùπï»Åµï°»∏4(ÄÄÄÅ•òÄ°—°•Ãπ—Ö…ùï—πïµ‰§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å—îÄÙÅ—°•Ãπ—Ö…ùï—πïµ‰Ï4(ÄÄÄÄÄÅçΩπÕ–Å—•Õ–ÄÙÅ—îπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¿§Ï4(ÄÄÄÄÄÅ•òÄ°—îπÕ—Ö—îÄÙÙÙÄâëïÖêàÅÒÅ—îπ°¿ÄÙÄ¿ÅÒÄÖ—îπù…Ω’¿πŸ•Õ•â±îÅÒÅ—•Õ–Ä¯Ä‘¿4(ÄÄÄÄÄÄÄÅÒÄ°—°•ÃππΩ‹Ä¯Å—°•Ãπ—Ö…ùï—Uπ—•∞ÄòòÅ—•Õ–Ä¯Ä»‡§4(ÄÄÄÄÄÄÄÅÒÄ°—°•Ãπ•πMÖôïiΩπîÄòòÄÖÕÖôïiΩπï–°—îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡∞Å—îπù…Ω’¿π¡ΩÕ•—•Ω∏πË§§§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ—Ö…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ—Ö…ùï—πïµ‰ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ—Ö…ùï–ÄÙÅÏÅπÖµîËÅ—îππÖµî∞Å°¿ËÅ5Ö—†πµÖ‡†¿∞Å—îπ°¿§∞ÅµÖ·!¿ËÅ—îπµÖ·!¿∞Å±ïŸï∞ËÅ—îπ±ïŸï∞ÅÙÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•Ãπ—Ö…ùï–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ—Ö…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÅÙ4(ÄÄÄÅ±ï–Åï%ë‡ÄÙÄ¿Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÅï%ë‡¨¨Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅîπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄººÅÿ‘∏Ã∏»ËÅ•ë±îÅïùπï»Ä‘‘¥ƒƒ¡¥Åπ’»Å©ïëï∏Ä–∏Å…ÖµîÄ°ë–Å‡–§4(ÄÄÄÄÄÅçΩπÕ–ÅïÖ»ÄÙÅîπÕ—Ö—îÄÙÙÙÄù•ë±îúÄòòÄ°¡ΩÃπ‡µ¿π‡§®®»Ä¨Ä°¡ΩÃπËµ¿πË§®®»Ä¯Ä‘‘®‘‘Ï4(ÄÄÄÄÄÅ•òÄ°ïÖ»ÄòòÄ°—°•Ãπô…ÖµîÄ¨Åï%ë‡§ÄîÄ–ÄÑÙÙÄ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–Åï–ÄÙÅïÖ»Ä¸Åë–Ä®Ä–ÄËÅë–Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ»‘ËÅôï…πîÅ•ë±îÅïùπï»Åπ•ç°–ÅÕ•µ’±•ï…ï∏Ä°ùù…ºÅµÖ‡∏Ä»ÿÅ¥§∏4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâ•ë±îàÄòòÄÖîπë’ï∞ÄòòÄÖîπ›Ö»ÄòòÄÖîπë’πùïΩπ%êÄòòÄÖîπ…Ö•ë%êÄòòÄÖîπ›Ω…±ë	ΩÕÕ%ê4(ÄÄÄÄÄÄÄÄòòÅ5Ö—†πÖâÃ°¡ΩÃπ‡Ä¥Å¿π‡§Ä¯Äƒƒ¿ÄòòÅ5Ö—†πÖâÃ°¡ΩÃπËÄ¥Å¿πË§Ä¯Äƒƒ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâ•ë±îàÄòòÄÖîπë’ï∞ÄòòÄÖîπ›Ö»ÄòòÄÖîπë’πùïΩπ%êÄòòÄÖîπ…Ö•ë%êÄòòÄÖîπ›Ω…±ë	ΩÕÕ%ê4(ÄÄÄÄÄÄÄÄòòÄ°¡ΩÃπ‡Ä¥Å¿π‡§Ä®®Ä»Ä¨Ä°¡ΩÃπËÄ¥Å¿πË§Ä®®Ä»Ä¯Äƒƒ¿Ä®Äƒƒ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâëïÖêà§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯Åîπ…ïÕ¡Ö›π–ÄòòÄÖîπë’ï∞ÄòòÄÖîπ›Ö»ÄòòÄÖîπë’πùïΩπ%êÄòòÄÖîπ…Ö•ë%êÄòòÄÖîπ…Ö•ë	ΩÕÃÄòòÄÖîπ…Ö•ëQ…ÖÕ†ÄòòÄÖîπ¡Ÿ¡5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπ°¿ÄÙÅîπµÖ·!¿Ï4(ÄÄÄÄÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÄÄÄÄÅîπÕ≠•ππ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÅîπ¡°ÖÕîÄÙÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅîπïπ…ÖùïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÅîπÖππΩ’πçïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÅîπù…Ω’¿π…Ω—Ö—•Ω∏πËÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπçΩ¡‰°îπ°Ωµî§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°îπ›Ω…±ë	ΩÕÕ%ê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÉäjÄÅ]ï±—âΩÕÃÄëÌîππÖµïÙÅ•Õ–Å•∏ÄëÌ]=I1}	=MMLπô•πê†°à§ÄÙ¯Åàπ•êÄÙÙÙÅîπ›Ω…±ë	ΩÕÕ%ê§¸π…ïù•Ω∏Ä¸¸Äâ’…Ö±•ÃâÙÅÈ’ÀÒç≠ùï≠ï°…–ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°Å]ï±—âΩÕÃÅÈ’ÀÒç≠ùï≠ï°…–ËÄëÌîππÖµïÙÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅQ…ïôôï»µ±ÖÕ†ÄòÅKÒç≠Õ—ø|4(ÄÄÄÄÄÅ•òÄ°îπô±ÖÕ†Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÅîπô±ÖÕ†Ä¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÅîπù…Ω’¿π—…ÖŸï…Õî†°º§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ºÅ•πÕ—ÖπçïΩòÅQ!Iπ5ïÕ†§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ±ï–Å¥ÄÙÅºπµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¥π’Õï…Ö—ÑπÕ°Ö…ïë5Ö–§ÅÏÅ¥ÄÙÅ¥πç±Ωπî†§ÏÅ¥π’Õï…Ö—ÑπÕ°Ö…ïë5Ö–ÄÙÅôÖ±ÕîÏÅºπµÖ—ï…•Ö∞ÄÙÅ¥ÏÅÙÄººÅÿ‘∏Ã∏»Å±ÖÕ†Åπ’»Åë•ïÕï»Åïùπï»4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¥πïµ•ÕÕ•Ÿî§Å¥πïµ•ÕÕ•ŸîπÕï—!ï‡°îπô±ÖÕ†Ä¯Ä¿Ä¸Ä¡‡›Ñ≈Ñƒ»ÄËÄ¡‡¿¿¿¿¿¿§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°îπ≠πΩç¨π±ïπù—°Mƒ†§Ä¯Ä¿∏¿ƒ§ÅÏ4(ÄÄÄÄÄÄÄÅ¡ΩÃπÖëê°îπ≠πΩç¨πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»°ë–§§Ï4(ÄÄÄÄÄÄÄÅîπ≠πΩç¨πµ’±—•¡±ÂMçÖ±Ö»°5Ö—†π¡Ω‹†¿∏¿¿¿ƒ∞Åë–§§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅM—Ö—’Õïôôï≠—îÅ—•ç≠ï∏Ä°	…ïππï∏Ω	±’—’πúΩ•ô–§∞ÅYï…±ÖπùÕÖµï∏ÄòÅ	ï”ë’â’πúÅ›•…≠ï∏4(ÄÄÄÄÄÅ±ï–ÅÕ±Ω›ïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ±ï–ÅÕ—’ππïêÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åm≠ï‰∞ÅÕ—tÅΩòÅ=â©ïç–πïπ—…•ïÃ°îπÕ—Ö—’ÕïÃ§ÅÖÃÅmM—Ö—’Õ%ê∞ÅÏÅ’π—•∞ËÅπ’µâï»ÏÅë¡ÃËÅπ’µâï»ÏÅπï·—Q•ç¨ËÅπ’µâï»Åıumt§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ†ÖÕ–ÅÒÅÕ–π’π—•∞ÄÙÅ—°•ÃππΩ‹§ÅÏÅëï±ï—îÅîπÕ—Ö—’ÕïÕm≠ïÂtÏÅçΩπ—•π’îÏÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°≠ï‰ÄÙÙÙÄâÕ±Ω‹à§ÅÕ±Ω›ïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°≠ï‰ÄÙÙÙÄâÕ—’∏à§ÅÕ—’ππïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°Õ–πë¡ÃÄ¯Ä¿ÄòòÅ—°•ÃππΩ‹Ä¯ÙÅÕ–ππï·—Q•ç¨ÄòòÄ°îπÕ—Ö—îÅÖÃÅÕ—…•πú§ÄÑÙÙÄâëïÖêà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅÕ–ππï·—Q•ç¨ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏‰Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂÖµÖùî°î∞Å5Ö—†πµÖ‡†ƒ∞Å5Ö—†π…Ω’πê°Õ–πë¡ÃÄ®Ä¿∏‰§§∞ÅôÖ±Õî∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†°îπÕ—Ö—îÅÖÃÅÕ—…•πú§ÄÙÙÙÄâëïÖêà§Åâ…ïÖ¨Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ†°îπÕ—Ö—îÅÖÃÅÕ—…•πú§ÄÙÙÙÄâëïÖêà§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–Åë•Õ—QΩA±ÖÂï»ÄÙÅ¡ΩÃπë•Õ—ÖπçïQº°¿§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÖùù…ΩIÖπùîÄÙÅîπ›Ω…±ë	ΩÕÕ%êÅÒÅîπ—Â¡îÄÙÙÙÄââΩÕÃàÅÒÅîπ…Ö•ë	ΩÕÃÄ¸Ä»ÿÄËÅîπ…Ω±îÄÙÙÙÄâµ•ëâΩÕÃàÅÒÅîπ…Ω±îÄÙÙÙÄâïπëâΩÕÃàÄ¸Ä»–ÄËÅîπ—Â¡îÄÙÙÙÄâï±•—îàÄ¸ÄƒÿÄËÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏àÅÒÅîπ¡Ÿ¡5ΩëîÄÙÙÙÄâ—ï……•—Ω…‰àÄ¸ÄÃ¿ÄËÄƒ¿Ï4(ÄÄÄÄÄÅçΩπÕ–Åë•Õ—!ΩµîÄÙÅ5Ö—†π°Â¡Ω–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥Åîπ°Ωµîπ‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥Åîπ°ΩµîπË§Ï4(ÄÄÄÄÄÄººÅM—’ôîÄ»¿ËÅM•ç°ï…îÅiΩπîÉäLÅΩôôïπîµ]ï±–µïùπï»Å°Öâï∏Å•∏ÅM”ëë—ï∏Åπ•ç°—Ã4(ÄÄÄÄÄÄººÅŸï…±Ω…ï∏∏Å]ï»Å°•πï•πùïÀë–Ä°Yï…ôΩ±ù’πúΩ]Öπëï…’πú§∞Å›•…êÅÕΩôΩ…–ÅÖ∏4(ÄÄÄÄÄÄººÅÕï•πï∏ÅM¡Ö›∏ÅÖ◊}ï…°Ö±àÅëï»ÅM—Öë–ÅÈ’ÀÒç≠ùïÕï—È–ÅÕ—Ö—–ÅÕ•ç°—âÖ»Åë’…ç†4(ÄÄÄÄÄÄººÅë•îÅM—Öë–ÅÈ‘Å±Ö’ôï∏∏ÅπùïØÒπë•ù—îÅ]ï±–µŸïπ—ÃÄ°%πŸÖÕ•Ωπï∏§∞Å’ï±±î∞4(ÄÄÄÄÄÄººÅ-…•ïùî∞Å%πÕ—ÖπÈï∏Å’πêÅ]ï±—âΩÕÕîÅâ±ï•âï∏ÅÖ’ÕùïπΩµµï∏∏4(ÄÄÄÄÄÅ•òÄ†Öîπë’πùïΩπ%êÄòòÄÖîπ…Ö•ë%êÄòòÄÖîπë’ï∞ÄòòÄÖîπ›Ö»ÄòòÄÖîπ›Ω…±ë	ΩÕÕ%êÄòòÄÖîπÕ—Ω…Â	ΩÕÃ4(ÄÄÄÄÄÄÄÄòòÄÖîπ›Ω…±ëŸïπ–ÄòòÄÖîπ¡Ÿ¡5ΩëîÄòòÅÕÖôïiΩπï–°¡ΩÃπ‡∞Å¡ΩÃπË§§ÅÏ4(ÄÄÄÄÄÄÄÅ¡ΩÃπçΩ¡‰°îπ°Ωµî§Ï4(ÄÄÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÄÄÅîπ°¿ÄÙÅîπµÖ·!¿Ï4(ÄÄÄÄÄÄÄÅîπù’Ö…ëQÖ…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅîπÖùù…ΩAÖ…—Â9ÖµîÄÙÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅîπ›•πë’¿ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅîπâÖ…	úπŸ•Õ•â±îÄÙÅîπâÖ…úπŸ•Õ•â±îÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ—Ö…ùï—πïµ‰ÄÙÙÙÅî§ÅÏÅ—°•Ãπ—Ö…ùï–ÄÙÅπ’±∞ÏÅ—°•Ãπ—Ö…ùï—πïµ‰ÄÙÅπ’±∞ÏÅÙ4(ÄÄÄÄÄÄÄÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ†Ö—°•Ãπµïπ’5ΩëîÄòòÅ—°•ÃπÕ—Ö—îπ°¿Ä¯Ä¿ÄòòÅë•Õ—QΩA±ÖÂï»ÄÅÖùù…ΩIÖπùîÄòòÅë•Õ—!ΩµîÄÄ–»ÄòòÅîπÕ—Ö—îÄÙÙÙÄâ•ë±îàÄòòÄÑ°îπë’ï∞ÄòòÅ—°•Ãπë’ï±M—Ö—îÄòòÅ—°•ÃππΩ‹ÄÅ—°•Ãπë’ï±M—Ö—îπÕ—Ö…—Õ–§§ÅÏ4(ÄÄÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ•Õ	ΩÕÕ1•≠î°î§ÄòòÄÖîπÖππΩ’πçïê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπÖππΩ’πçïêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅîπµïç°Öπ•ç–ÄÙÅ—°•ÃππΩ‹Ä¨ÄÿÏ4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄƒ‹ËÅ	ï§Å]ï±—âΩÕÕï∏ÅØëµ¡ô–Åë•îÅï•πùï±ÖëïπîÅ…’¡¡îÅµ•–4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°îπ›Ω…±ë	ΩÕÕ%êÄòòÅ—°•Ãπ¡Ö…—‰π±ïπù—†ÄÙÙÙÄ¿ÄòòÅ—°•ÃπÕ—Ö—îπ¡Ö…—Â5ïµâï…Ãπ±ïπù—†Ä¯Ä¿ÄòòÄÖ—°•Ãπ•π’πùïΩ∏§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ›Ω…±ë	ΩÕÕAÖ…—‰ÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ¡Ö›πAÖ…—‰†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ãäjPÅï•πîÅ…’¡¡îÅï•±–Å°ï…âï§Å’πêÅØëµ¡ô–ÅÖ¥Å]ï±—âΩÕÃÅµ•–Ä°Õ•µ’±•ï…–§Ñà∞ÄàçÑ·îŸôòà§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÉäjÄÄëÌîππÖµïÙÅ°Ö–Åë•ç†Åâïµï…≠–ÑÅç°—îÅÖ’òÅ]Ö…πÈΩπï∏Å’πêÅ’π—ï…â…•ç†ÅiÖ’âï»Ä†ÃÅQ…ïôôï»§πÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°îπ›Ω…±ë	ΩÕÕ%ê§Å—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌ—°•ÃπÕ—Ö—îππÖµïÙÅÕ—ï±±–ÅÕ•ç†Åëï¥Å]ï±—âΩÕÃÄëÌîππÖµïÙÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°îπ¡Ÿ¡5ΩëîÄÙÙÙÄâΩ¡ï∏à§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÉäjPÄëÌîππÖµïÙÅù…ï•ô–Åë•ç†ÅÖ∏Ä°ΩôôïπïÃÅAŸ@∞ÅÕ•µ’±•ï…—ï»ÅM¡•ï±ï»§ÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâç°ÖÕîàÄòòÅë•Õ—QΩA±ÖÂï»Ä¯Ä‘»ÄòòÄÖîπù’Ö…ëQÖ…ùï–ÄòòÄÖîπë’ï∞ÄòòÄÖîπ›Ö»ÄòòÄÖîπë’πùïΩπ%êÄòòÄÖîπ…Ö•ë	ΩÕÃÄòòÄÖîπ…Ö•ëQ…ÖÕ†ÄòòÅîπ¡Ÿ¡5ΩëîÄÑÙÙÄâΩ’—¡ΩÕ–àÄòòÅîπ¡Ÿ¡5ΩëîÄÑÙÙÄâ—ï……•—Ω…‰à§ÅîπÕ—Ö—îÄÙÄâ…ï—’…∏àÏ4(ÄÄÄÄÄÅ—°•Ãπ’¡ëÖ—ï	ΩÕÕ5ïç°Öπ•çÃ°î§Ï4(ÄÄÄÄÄÅ±ï–ÅµΩŸïQÖ…ùï–ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÅ±ï–ÅÕ¡ïïêÄÙÅîπÕ¡ïïêÄ®Ä°Õ±Ω›ïêÄ¸Ä¿∏‘»ÄËÄƒ§Ï4(ÄÄÄÄÄÅ•òÄ°Õ—’ππïê§ÅÏ4(ÄÄÄÄÄÄÄÅµΩŸïQÖ…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅîπ›•πë’¿ÄÙÄ¿Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°îπù’Ö…ëQÖ…ùï–¸πù’Ö…êÄòòÅîπÕ—Ö—îÄÙÙÙÄâç°ÖÕîà§ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄƒ¿ËÅïùπï»ÅÕ—ï±±–ÅÕ•ç†Åëï»ÅM—Öë—›Öç°î4(ÄÄÄÄÄÄÄÅçΩπÕ–Åù’Ö…êÄÙÅîπù’Ö…ëQÖ…ùï–Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åù¡ΩÃÄÙÅù’Ö…êπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ—’Ö…êÄÙÅ¡ΩÃπë•Õ—ÖπçïQº°ù¡ΩÃ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•Õ—’Ö…êÄ¯Ä»∏Ã§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸïQÖ…ùï–ÄÙÅù¡ΩÃÏ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπÖ——Öç≠êÄ¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°îπ›•πë’¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅîπ›•πë’¿Ä¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°îπ›•πë’¿ÄÙÄ¿ÄòòÅë•Õ—’Ö…êÄÄÃ∏ÿÄòòÅù’Ö…êπù’Ö…ê§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅù’Ö…êπù’Ö…êπ°¿ÄÙÅ5Ö—†πµÖ‡†ƒ∞Åù’Ö…êπù’Ö…êπ°¿Ä¥Å5Ö—†π…Ω’πê°îπëµúÄ®Ä¿∏‹§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°ù¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§∞Äàçê‡–ÃÕÑà∞Äƒ¿∞ÄÃ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°•–à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°îπÖ——Öç≠êÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅîπ›•πë’¿ÄÙÄ¿∏–‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅîπÖ——Öç≠êÄÙÄƒ∏ÿÏ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°ë•Õ—’Ö…êÄ¯Ä–‡§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπù’Ö…ëQÖ…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÅîπÕ—Ö—îÄÙÄâ…ï—’…∏àÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâç°ÖÕîà§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å…ïÖç†ÄÙÅ—°•Ãπ•Õ	ΩÕÕ1•≠î°î§Ä¸Ä–∏–ÄËÄ»∏ÃÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡±ÖÂï…IÖπùîÄÙÅ]A=9Mm—°•ÃπÕ—Ö—îπÖç—•Ÿï]ïÖ¡Ωπtπ…ÖπùîÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄƒ‹ËÅQÖπ¨µùù…ºÉäLÅïùπï»ÅâïØëµ¡ô–ÅëÖÃÅ…’¡¡ïπµ•—ù±•ïê∞4(ÄÄÄÄÄÄÄÄººÅëÖÃÅùïÕ¡Ω——ï–Å°Ö–∞ÅÕ—Ö—–ÅÕ—’»Åëï∏ÅM¡•ï±ï»∏4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖùù…Ω5Ö—îÄÙÅîπÖùù…ΩAÖ…—Â9ÖµîÄòòÅ—°•ÃππΩ‹ÄÄ°îπÖùù…ΩAÖ…—ÂUπ—•∞Ä¸¸Ä¿§4(ÄÄÄÄÄÄÄÄÄÄ¸Å—°•Ãπ¡Ö…—‰πô•πê†°¥§ÄÙ¯Å¥ππÖµîÄÙÙÙÅîπÖùù…ΩAÖ…—Â9ÖµîÄòòÅ¥π°¿Ä¯Ä¿§4(ÄÄÄÄÄÄÄÄÄÄËÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï—AΩÃÄÙÅÖùù…Ω5Ö—îÄ¸ÅÖùù…Ω5Ö—îπù…Ω’¿π¡ΩÕ•—•Ω∏ÄËÅ¿Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ—QΩQÖ…ùï–ÄÙÅÖùù…Ω5Ö—îÄ¸Å¡ΩÃπë•Õ—ÖπçïQº°—Ö…ùï—AΩÃ§ÄËÅë•Õ—QΩA±ÖÂï»Ï4(ÄÄÄÄÄÄÄÅ•òÄ°îπë’ï∞ÄòòÅë•Õ—QΩA±ÖÂï»ÄÄ‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅ’ï±∞µI•ŸÖ±îÅ£ë±–ÅâÕ—ÖπêÅ’πêÅÕç°•ó}–Ä°Õ•µ’±•ï…—ï»ÅM¡•ï±ï»§4(ÄÄÄÄÄÄÄÄÄÅµΩŸïQÖ…ùï–ÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°¡ΩÃπç±Ωπî†§πÕ’à°¿§πÕï—d†¿§ππΩ…µÖ±•Èî†§πµ’±—•¡±ÂMçÖ±Ö»†ÿ§§Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ë•Õ—QΩQÖ…ùï–Ä¯Å…ïÖç†§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸïQÖ…ùï–ÄÙÅ—Ö…ùï—AΩÃÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†ÖÖùù…Ω5Ö—îÄòòÅ¡±ÖÂï…IÖπùîÄ¯Äƒ¿ÄòòÅîπ—Â¡îÄÑÙÙÄââΩÕÃàÄòòÅë•Õ—QΩA±ÖÂï»Ä¯Å…ïÖç†Ä¨Ä»∏‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅïùï∏Åï…π≠Öµ¡òΩ5Öù•îËÅÕç°πï±±ï»ÅÕç°±•ó}ï∏Ä¨ÅÕï•—±•ç†ÅÖ’Õ›ï•ç°ï∏4(ÄÄÄÄÄÄÄÄÄÄÄÅÕ¡ïïêÄ®ÙÄƒ∏ƒ–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å—Ω@ÄÙÅ¿πç±Ωπî†§πÕ’à°¡ΩÃ§πÕï—d†¿§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•ëîÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†µ—Ω@πË∞Ä¿∞Å—Ω@π‡§πµ’±—•¡±ÂMçÖ±Ö»°5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‰Ä¨ÅîπÕ—…ÖôïMïïê§Ä®ÄÃ∏–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅµΩŸïQÖ…ùï–ÄÙÅ¿πç±Ωπî†§πÖëê°Õ•ëî§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄººÅπù…•ôò4(ÄÄÄÄÄÄÄÅîπÖ——Öç≠êÄ¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°îπ›•πë’¿Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπ›•πë’¿Ä¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÄÄÅîπù…Ω’¿πÕçÖ±îπÕï—MçÖ±Ö»°îπâÖÕïMçÖ±îÄ®Ä†ƒÄ¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»»§Ä®Ä¿∏¿Ã§§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°îπ›•πë’¿ÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅîπù…Ω’¿πÕçÖ±îπÕï—MçÖ±Ö»°îπâÖÕïMçÖ±î§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°Öùù…Ω5Ö—îÄòòÅë•Õ—QΩQÖ…ùï–ÄÅ…ïÖç†Ä¨Äƒ∏‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπëÖµÖùïAÖ…—Â5ïµâï»°Öùù…Ω5Ö—î∞Åîπëµú§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ë•Õ—QΩA±ÖÂï»ÄÅ…ïÖç†Ä¨Äƒ∏‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°’…—A±ÖÂï»°îπëµú∞Å¡ΩÃ∞Åîπ±ïŸï∞§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†°îπ—Â¡îÄÙÙÙÄâÕ¡•ππîàÅÒÅîπ—Â¡îÄÙÙÙÄâÕç°±ÖπùîàÅÒÅîπ—Â¡îÄÙÙÙÄâÕ≠Ω…¡•Ω∏à§ÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏‘§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†â¡Ω•ÕΩ∏à∞Ä–∏‘§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°îπ—Â¡îÄÙÙÙÄâÕ≠ï±ï—–àÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏Ã§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã†ââ±ïïêà∞Ä–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ•Õ	ΩÕÕ1•≠î°î§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°¡ΩÃπç±Ωπî†§∞Äàçà‡—ÑÃ»à∞Ä‘∏‘§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕ°Ö≠îÄÙÅ5Ö—†πµÖ‡°—°•ÃπÕ°Ö≠î∞Ä¿∏»»§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ë•Õ—QΩA±ÖÂï»ÄÄÿ§Å—°•Ãπ°’…—A±ÖÂï»°îπëµúÄ®Ä¿∏‘‘∞Å¡ΩÃ∞Åîπ±ïŸï∞§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ë•Õ—QΩQÖ…ùï–ÄÙÅ…ïÖç†Ä¨Ä¿∏–ÄòòÅîπÖ——Öç≠êÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπ›•πë’¿ÄÙÅîπ—Â¡îÄÙÙÙÄââΩÕÃàÄ¸Ä¿∏‹‘ÄËÄ¿∏–‡Ï4(ÄÄÄÄÄÄÄÄÄÅîπÖ——Öç≠êÄÙÅîπ—Â¡îÄÙÙÙÄâ›Ω±òàÄ¸Äƒ∏Ã‘ÄËÄƒ∏‰Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄººÅï…π≠Öµ¡òÄ°Yï…ëΩ…âïπî∞ÅMç°ÖµÖπï∏∞Å	Öπë•—ï∏∞Å’ï±∞µI•ŸÖ±î§4(ÄÄÄÄÄÄÄÅ•òÄ†°îπ…ÖπùïêÅÒÅîπë’ï∞§ÄòòÅë•Õ—QΩQÖ…ùï–Ä¯ÄÿÄòòÅë•Õ—QΩQÖ…ùï–ÄÄÃ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπÕ°ΩΩ—êÄ¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄƒÿËÅïùπï»ÅÕç°•ó}ï∏Åπ•ç°–Åë’…ç†Å_ëπëî4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°îπÕ°ΩΩ—êÄÙÄ¿ÄòòÄÖ—°•Ãπ°ÖÕ1•πï=ôM•ù°–†4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏‹∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄÄÄÄÅ—Ö…ùï—AΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§∞4(ÄÄÄÄÄÄÄÄÄÄ§§ÅîπÕ°ΩΩ—êÄÙÄ¿∏ÿÏ4(ÄÄÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ°îπÕ°ΩΩ—êÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅîπÕ°ΩΩ—êÄÙÄ»∏‡Ä¨Å5Ö—†π…ÖπëΩ¥†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅΩ…•ù•∏ÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏‹∞Ä¿§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅ—Ö…ùï—AΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§πÕ’à°Ω…•ù•∏§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅµïÕ†ÄÙÅπï‹ÅQ!Iπ5ïÕ††4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅπï‹ÅQ!IπM¡°ï…ïïΩµï—…‰†¿∏»–∞Äƒ¿∞Ä‡§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅπï‹ÅQ!Iπ5ïÕ°M—ÖπëÖ…ë5Ö—ï…•Ö∞°ÏÅçΩ±Ω»ËÄ¡‡›Ñ’ôê¿∞Åïµ•ÕÕ•ŸîËÄ¡‡›Ñ’ôê¿∞Åïµ•ÕÕ•Ÿï%π—ïπÕ•—‰ËÄ»ÅÙ§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†π¡ΩÕ•—•Ω∏πçΩ¡‰°Ω…•ù•∏§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπÖëê°µïÕ†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ¡…Ω©ïç—•±ïÃπ¡’Õ†°Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅµïÕ†∞ÅŸï∞ËÅë•»πµ’±—•¡±ÂMçÖ±Ö»°îπë’ï∞ÅÒÅîπ—Â¡îÄÙÙÙÄââÖπë•–àÄ¸Ä–»ÄËÄ»ƒ§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅëµúËÅîπëµúÄ®Ä¿∏‡‘∞Åô…ΩµA±ÖÂï»ËÅôÖ±Õî∞ÅÖΩîËÄ¿∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩ±Ω»ËÅîπë’ï∞ÅÒÅîπ—Â¡îÄÙÙÙÄââÖπë•–àÄ¸Äàçôôçå‡¿àÄËÄàå›Ñ’ôê¿à∞Å±•ôîËÄ»∏–∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÕ—Ö—’ÃËÅîπ—Â¡îÄÙÙÙÄâÕç°ÖµÖπîàÄ¸Äâ¡Ω•ÕΩ∏àÄËÅîπ—Â¡îÄÙÙÙÄâŸï…ëΩ…âï∏àÄ¸ÄâÕ±Ω‹àÄËÅ’πëïô•πïê∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÕ—Ö—’Õ°ÖπçîËÄ¿∏‘‘∞4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—Ö…ùï—AÖ…—Â9ÖµîËÅÖùù…Ω5Ö—î¸ππÖµî∞4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê°îπë’ï∞ÅÒÅîπ—Â¡îÄÙÙÙÄââÖπë•–àÄ¸Äâù’πÕ°Ω–àÄËÄâµÖù•åà§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâ…ï—’…∏à§ÅÏ4(ÄÄÄÄÄÄÄÅµΩŸïQÖ…ùï–ÄÙÅîπ°ΩµîÏ4(ÄÄÄÄÄÄÄÅÕ¡ïïêÄÙÅîπÕ¡ïïêÄ®Äƒ∏»‘Ï4(ÄÄÄÄÄÄÄÅîπ°¿ÄÙÅ5Ö—†πµ•∏°îπµÖ·!¿∞Åîπ°¿Ä¨ÅîπµÖ·!¿Ä®Ä¿∏¿‡Ä®Åë–§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°îπ°Ωµî§ÄÄƒ∏–§ÅîπÕ—Ö—îÄÙÄâ•ë±îàÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâ•ë±îà§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯Åîπ›Öπëï…–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅîπ›Öπëï…–ÄÙÅ—°•ÃππΩ‹Ä¨ÄÃÄ¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä‘Ï4(ÄÄÄÄÄÄÄÄÄÅîπ›Öπëï…QÖ…ùï–ÄÙÅîπ°Ωµîπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Äƒ‘∞Ä¿∞Ä°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Äƒ‘§§Ï4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄ»¿ËÅ]Öπëï…È•ï±îÅπ•îÅ•∏ÅÕ•ç°ï…îÅiΩπï∏ΩM”ëë—îÅ±ïùï∏∏4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†Öîπ›Ω…±ëŸïπ–ÄòòÅÕÖôïiΩπï–°îπ›Öπëï…QÖ…ùï–π‡∞Åîπ›Öπëï…QÖ…ùï–πË§§Åîπ›Öπëï…QÖ…ùï–πçΩ¡‰°îπ°Ωµî§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°îπ›Öπëï…QÖ…ùï–§Ä¯Äƒ∏»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸïQÖ…ùï–ÄÙÅîπ›Öπëï…QÖ…ùï–Ï4(ÄÄÄÄÄÄÄÄÄÅÕ¡ïïêÄÙÅîπÕ¡ïïêÄ®Ä¿∏Ã»Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°µΩŸïQÖ…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅµΩŸïQÖ…ùï–πç±Ωπî†§πÕ’à°¡ΩÃ§πÕï—d†¿§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•»π±ïπù—°Mƒ†§Ä¯Ä¿∏¿‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅë•»ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπÖëê°ë•»πµ’±—•¡±ÂMçÖ±Ö»°Õ¡ïïêÄ®Åï–§§Ï4(ÄÄÄÄÄÄÄÄÄÅîπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°ë•»π‡∞Åë•»πË§Ï4(ÄÄÄÄÄÄÄÄÄÄººÅ1Ö’ôÖπ•µÖ—•Ω∏4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡Ö…—ÃÄÙÅîπù…Ω’¿π’Õï…Ö—Ñπ¡Ö…—ÃÅÖÃÅ1•µâÃÅÅ’πëïô•πïêÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åï’êÄÙÅîπù…Ω’¿π’Õï…Ö—ÑÅÖÃÅÏÅùÖ•—A°ÖÕî¸ËÅπ’µâï»ÅÙÏ4(ÄÄÄÄÄÄÄÄÄÅï’êπùÖ•—A°ÖÕîÄÙÄ°ï’êπùÖ•—A°ÖÕîÄ¸¸Å¡ΩÃπ‡§Ä¨Åï–Ä®ÅÕ¡ïïêÄ®Ä»∏‹Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçÂç±îÄÙÅ5Ö—†πÕ•∏°ï’êπùÖ•—A°ÖÕî§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°¡Ö…—Ã§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖπ•µÖ—ïÖ•–°¡Ö…—Ã∞Åï’êπùÖ•—A°ÖÕî∞Äƒ∞ÅîπÕ—Ö—îÄÙÙÙÄâç°ÖÕîàÄ¸Ä¿∏‹ÄËÄ¿∏ƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâç°ÖÕîà§Å¡Ö…—ÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏‰Ä¨ÅçÂç±îÄ®Ä¿∏ÃÏ4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅîπù…Ω’¿πç°•±ë…ï∏πôΩ…Öç††°ç°•±ê∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ç°•±êππÖµîÄÙÙÙÄââïÖÕ—1ïúà§Åç°•±êπ…Ω—Ö—•Ω∏π‡ÄÙÅçÂç±îÄ®Ä¿∏‘‘Ä®Ä°§ÄîÄ»ÄÙÙÙÄ¿Ä¸ÄƒÄËÄ¥ƒ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÄ°¡ΩÃπ‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—ï……Ö•π!ï•ù°–°¡ΩÃπ‡∞Å¡ΩÃπË§§Ä¨Å5Ö—†πÖâÃ°5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä‡Ä¨Å¡ΩÃπ‡§§Ä®Ä¿∏¿‡Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°îπù…Ω’¿π’Õï…Ö—Ñπ¡Ö…—ÃÅÒÅîπ—Â¡îÄÑÙÙÄâ›Ω±òà§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ†Ñ°îπ—Â¡îÄÙÙÙÄâ›Ω±òàÅÒÅîπ—Â¡îÄÙÙÙÄâïâï»à§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ¡ΩÃπ‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—ï……Ö•π!ï•ù°–°¡ΩÃπ‡∞Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄººÅ’ç†Åïùπï»Å±Ö’ôï∏Åπ•ç°–Åë’…ç†Å_ëπëîÄ°	ΩÕÃÅ•Õ–ÅùÀ€}ï»§4(ÄÄÄÄÄÅ—°•Ãπ…ïÕΩ±ŸïΩ±±•Õ•ΩπÃ°¡ΩÃ∞Åîπ—Â¡îÄÙÙÙÄââΩÕÃàÄ¸Äƒ∏ƒ‘ÄËÅîπ—Â¡îÄÙÙÙÄâù…Öâ›Öïç°—ï»àÅÒÅîπ—Â¡îÄÙÙÙÄâï±•—îàÄ¸Ä¿∏‹‘ÄËÄ¿∏–‘§Ï4(ÄÄÄÄÄÄººÅ1ïâïπÕâÖ±≠ï∏4(ÄÄÄÄÄÅçΩπÕ–ÅÕ°Ω›	Ö»ÄÙÅîπ°¿ÄÅîπµÖ·!¿ÄòòÅë•Õ—QΩA±ÖÂï»ÄÄ–»Ï4(ÄÄÄÄÄÅîπâÖ…	úπŸ•Õ•â±îÄÙÅîπâÖ…úπŸ•Õ•â±îÄÙÅÕ°Ω›	Ö»Ï4(ÄÄÄÄÄÅ•òÄ°Õ°Ω›	Ö»§ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄ»‡ËÅ1ïâïπÕâÖ±≠ï∏ÅôÖëï–ÅπÖ†Ωôï…∏Åµ•–∏4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅâÖ…ÖëîÄÙÅ¡±Ö—ïÖëï=¡Öç•—‰†4(ÄÄÄÄÄÄÄÄÄÅîπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏§∞Ä»∏»∞Ä‘∏‘∞ÄÃ–∞Ä–ÿ§Ï4(ÄÄÄÄÄÄÄÄ°îπâÖ…	úπµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÄ¿∏‹‘Ä®ÅâÖ…ÖëîÏ4(ÄÄÄÄÄÄÄÄ°îπâÖ…úπµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÅâÖ…ÖëîÏ4(ÄÄÄÄÄÄÄÅîπâÖ…	úπŸ•Õ•â±îÄÙÅîπâÖ…úπŸ•Õ•â±îÄÙÅâÖ…ÖëîÄ¯Ä¿∏¿»Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°Õ°Ω›	Ö»§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åô…ÖåÄÙÅ5Ö—†πµÖ‡†¿∞Åîπ°¿ÄºÅîπµÖ·!¿§Ï4(ÄÄÄÄÄÄÄÅîπâÖ…úπÕçÖ±îπ‡ÄÙÄƒ∏ÿ»Ä®Åô…ÖåÏ4(ÄÄÄÄÄÄÄÅîπâÖ…úπ¡ΩÕ•—•Ω∏π‡ÄÙÄ¥¿∏‡ƒÄ®Ä†ƒÄ¥Åô…Öå§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄº®®4(ÄÄÄ®ÅM—’ôîÄƒ‹ËÅE’ïÕ–µiï•ç°ï∏ÉÒâï»Å9Aµ/Ÿ¡ôï∏ÉäLÅùΩ±ëïπïÃÄÑÄ°E’ïÕ–ÅŸï…õÒùâÖ»§∞4(ÄÄÄ®ÅùΩ±ëïπïÃÄ¸Ä°ÖâùÖâïâï…ï•–§∞Åù…Ö’ïÃÄ¸Ä°≥ë’ô–§∏Åi’Õ”ëπëîÅÖ±±îÄ¿∞‘ÅÃÅÖ’ÃÅëï¥4(ÄÄÄ®ÅM¡•ï±Õ—ÖπêÅâï›ï…—ï∏∞ÅMç°›ïâï∏ΩA’±Õ•ï…ï∏Å©ïëï∏Å…Öµî∏4(ÄÄÄ®º4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïE’ïÕ—5Ö…≠ï…Ã°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ—°•Ãπ≈’ïÕ—5Ö…≠ï…Q•µï»Ä¥ÙÅë–Ï4(ÄÄÄÅ•òÄ°—°•Ãπ≈’ïÕ—5Ö…≠ï…Q•µï»ÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—5Ö…≠ï…Q•µï»ÄÙÄ¿∏‘Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ…≠ï…ÃÄÙÅ≈’ïÕ—5Ö…≠ï…ÕΩ»°—°•ÃπÕ—Ö—î§Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åπ¡åÅΩòÅ—°•Ãππ¡çÃ§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å›Öπ–ÄÙÅπ¡åπÕ•µ’±Ö—ïëA±ÖÂï»Ä¸Åπ’±∞ÄËÅµÖ…≠ï…Ãπùï–°π¡åππÖµî§¸πÕ—Ö—îÄ¸¸Åπ’±∞Ï4(ÄÄÄÄÄÄÄÅ•òÄ°›Öπ–ÄÙÙÙÄ°π¡åπ≈’ïÕ—5Ö…≠ï…M—Ö—îÄ¸¸Åπ’±∞§ÄòòÄ°›Öπ–ÄÙÙÙÅπ’±∞ÅÒÅπ¡åπ≈’ïÕ—5Ö…≠ï»§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°π¡åπ≈’ïÕ—5Ö…≠ï»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿π…ïµΩŸî°π¡åπ≈’ïÕ—5Ö…≠ï»§Ï4(ÄÄÄÄÄÄÄÄÄÄ°π¡åπ≈’ïÕ—5Ö…≠ï»πµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πµÖ¿¸πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÄÄÄ°π¡åπ≈’ïÕ—5Ö…≠ï»πµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ≈’ïÕ—5Ö…≠ï»ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅπ¡åπ≈’ïÕ—5Ö…≠ï…M—Ö—îÄÙÅ›Öπ–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°›Öπ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ≈’ïÕ—5Ö…≠ï»ÄÙÅ≈’ïÕ—5Ö…≠ï…M¡…•—î°›Öπ–§Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ≈’ïÕ—5Ö…≠ï»π¡ΩÕ•—•Ω∏π‰ÄÙÄÃ∏‹»Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿πÖëê°π¡åπ≈’ïÕ—5Ö…≠ï»§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åπ¡åÅΩòÅ—°•Ãππ¡çÃ§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅµÖ…≠ï»ÄÙÅπ¡åπ≈’ïÕ—5Ö…≠ï»Ï4(ÄÄÄÄÄÅ•òÄ†ÖµÖ…≠ï»§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡°ÖÕîÄÙÄ°π¡åπ°Ωµîπ‡Ä®Ä¿∏Ã‹Ä¨Åπ¡åπ°ΩµîπËÄ®Ä¿∏‘Ã§ÄîÄ°5Ö—†πA$Ä®Ä»§Ï4(ÄÄÄÄÄÅµÖ…≠ï»π¡ΩÕ•—•Ω∏π‰ÄÙÄÃ∏‹»Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä»∏–Ä¨Å¡°ÖÕî§Ä®Ä¿∏ƒÃÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâÖÕîÄÙÅπ¡åπ≈’ïÕ—5Ö…≠ï…M—Ö—îÄÙÙÙÄâÖç—•ŸîàÄ¸Ä¿∏‡ÄËÄƒ∏¿‘Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡’±ÕîÄÙÅπ¡åπ≈’ïÕ—5Ö…≠ï…M—Ö—îÄÙÙÙÄâÖç—•ŸîàÄ¸ÄƒÄËÄƒÄ¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®ÄÃ∏»Ä¨Å¡°ÖÕî§Ä®Ä¿∏¿‰Ï4(ÄÄÄÄÄÅµÖ…≠ï»πÕçÖ±îπÕï–°âÖÕîÄ®Å¡’±Õî∞ÅâÖÕîÄ®Å¡’±Õî∞Äƒ§Ï4(ÄÄÄÄÄÄººÅM¡…ïç°â±ÖÕîÅ°Ö–Å≠’…ËÅYΩ……Öπú∞ÅëÖµ•–Åπ•ç°—ÃÉÒâï…±Ö¡¡–4(ÄÄÄÄÄÄººÅM—’ôîÄ»‡ËÅ5Ö…≠ï»ÅôÖëï∏Å›•îÅ9Öµï¡±Ö—ïÃÄ°πÖ†ÅÖ’Ã∞Åôï…∏Å±ÖπùÕÖ¥Å›ïú∞4(ÄÄÄÄÄÄººÅÖâï»Å›ï•—ï»ÅÕ•ç°—âÖ»ÅÖ±ÃÅMç°•±ëï»∞ÅëÖµ•–ÅµÖ∏ÅE’ïÕ—ÃÅô•πëï–§∏4(ÄÄÄÄÄÅçΩπÕ–Åµ•Õ–ÄÙÅπ¡åπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅµÖëîÄÙÅ—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ¡…ïŸ•ï›5Ωëî4(ÄÄÄÄÄÄÄÄ¸Ä¿4(ÄÄÄÄÄÄÄÄËÅ¡±Ö—ïÖëï=¡Öç•—‰°µ•Õ–∞Ä»∏»∞Ä‘∏‘∞Ä‘‘∞Ä‹‘§Ï4(ÄÄÄÄÄÄ°µÖ…≠ï»πµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙ4(ÄÄÄÄÄÄÄÅµÖëîÄ®Ä†°µÖ…≠ï»π’Õï…Ö—Ñπ¡±Ö—ï	ÖÕï=¡Öç•—‰ÅÖÃÅπ’µâï»ÅÅ’πëïô•πïê§Ä¸¸Äƒ§Ï4(ÄÄÄÄÄÅµÖ…≠ï»πŸ•Õ•â±îÄÙÅµÖëîÄ¯Ä¿∏¿»ÄòòÄÑ°π¡åπâ’ââ±îÄòòÅ—°•ÃππΩ‹ÄÅπ¡åπâ’ââ±ïUπ—•∞§Ï4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï9¡çÃ°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ—°•Ãπ’¡ëÖ—ïE’ïÕ—5Ö…≠ï…Ã°ë–§Ï4(ÄÄÄÄººÅM—’ôîÄ»»ËÅ]Öπêµ-Ωπ—…Ω±±îÄ°ùïÕ—Öôôï±–∞Å›ïπ•ùîÅ9AÃÅ¡…ºÅ…Öµî§Ë4(ÄÄÄÄººÅ]ï»ÅëΩç†Å•∏Åï•πï»Å]ÖπêΩï•πï¥Å!•πëï…π•ÃÅÕ—ï°–∞Å›•…êÅÖ’òÅëï∏4(ÄÄÄÄººÅªëç°Õ—ï∏Åô…ï•ï∏ÅA±Ö—ËÅùïÕï—È–ÅÕ—Ö—–ÅëΩ…–ÅôïÕ—È’Õ—ïç≠ï∏∏4(ÄÄÄÅ•òÄ°—°•Ãππ¡çÃπ±ïπù—†Ä¯Ä¿§ÅÏ4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å¨ÄÙÄ¿ÏÅ¨ÄÄÿÏÅ¨¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åπ¡åÄÙÅ—°•Ãππ¡çÕl°—°•Ãπô…ÖµîÄ®ÄÿÄ¨Å¨§ÄîÅ—°•Ãππ¡çÃπ±ïπù—°tÑÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅπ¡åπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπ‡Ä¯Å%9MQ9}`§ÅçΩπ—•π’îÏÄººÅ%πÕ—ÖπÈï∏ÅÖ’Õπï°µï∏4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ¡Ω•π—	±Ωç≠ïê°¡ΩÃπ‡∞Å¡ΩÃπË∞Ä¿∏Ã§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åmô‡∞ÅôÈtÄÙÅ—°•Ãπô…ïïM¡Ω—9ïÖ»°¡ΩÃπ‡∞Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‡ÄÙÅô‡Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπËÄÙÅôËÏ4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–°ô‡∞ÅôË∞Å¡ΩÃπ‰§Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ—Ö…ùï–πÕï–°ô‡∞Å¡ΩÃπ‰∞ÅôË§Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ›Ö•—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨ÄƒÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ–‡Ä°IÖ•πï»§ËÅ9AÅùÀÛ}–Å%950∞Å›ïπ∏ÅµÖ∏Å•∏Äƒ¿Å¥ÅUµ≠…ï•Ã4(ÄÄÄÄººÅ≠Ωµµ–ÉäLÅπ•ç°–ÅÖ±±îÄ◊äLƒ¿ÅMï≠’πëï∏∏ÅIïùï±∏Ë4(ÄÄÄÄººÄÉäàÅ9’»Åâï•¥Å	ï—…ï—ï∏ÅëïÃÄƒ¿µ¥µUµ≠…ï•ÕïÃ∞Åπ•ç°–Å•¥ÅM—ï°ï∏∏4(ÄÄÄÄººÄÉäàÅ…Õ–Å›•ïëï»∞Å›ïπ∏ÅµÖ∏ÉÒâï»ÄƒÿÅ¥Å›ïúÅ›Ö»Ä°…Ö’ÃÅÖ’ÃÅëï¥ÅUµ≠…ï•Ã§4(ÄÄÄÄººÄÄÄÅU9Ä‘Å5•π’—ï∏ÅAÖ’ÕîÅÕï•–Åëï¥Å±ï—È—ï∏ÅM¡…’ç†ÅŸï…ùÖπùï∏ÅÕ•πê∏4(ÄÄÄÄººÄÉäàÅM¡ÀÒç°îÅ…Ω—•ï…ï∏Åëï»ÅIï•°îÅπÖç†ÉäLÅπ•îÅÈ›ï•µÖ∞Åëï…Õï±âî∏4(ÄÄÄÄººÄÉäàÅ±ΩâÖ∞Åµ•πëïÕ—ïπÃÄ»¿ÅÃÅÈ›•Õç°ï∏ÅÈ›ï§Å9AµM¡ÀÒç°ï∏Ä°≠ï•∏Å°Ω»§∏4(ÄÄÄÅ•òÄ†Ö—°•Ãπµïπ’5ΩëîÄòòÄÖ—°•Ãπ¡…ïŸ•ï›5Ωëî§ÅÏ4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Åπ¡åÅΩòÅ—°•Ãππ¡çÃ§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°π¡åπâ’ââ±î§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄ»‡ËÅM¡…ïç°â±ÖÕîÅôÖëï–ÅπÖ†Ωôï…∏Å›•îÅ9Öµï¡±Ö—ïÃ∏4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åâ•Õ–ÄÙÅπ¡åπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°—°•ÃπçÖµï…Ñπ¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅâÖëîÄÙÅ¡±Ö—ïÖëï=¡Öç•—‰°â•Õ–∞Ä»∏»∞Ä‘∏‘∞Ä»–∞ÄÃÃ§Ï4(ÄÄÄÄÄÄÄÄÄÄ°π¡åπâ’ââ±îπµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÅâÖëîÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπâ’ââ±îπŸ•Õ•â±îÄÙÅ—°•ÃππΩ‹ÄÅπ¡åπâ’ââ±ïUπ—•∞ÄòòÅâÖëîÄ¯Ä¿∏¿»Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°π¡åπù…ïï—•πùÃπ±ïπù—†ÄÙÙÙÄ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅπ¡åπù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•Õ–Ä¯Äƒÿ§ÅÏÅπ¡åπù…ïï—9ïÖ»ÄÙÅôÖ±ÕîÏÅçΩπ—•π’îÏÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°ë•Õ–Ä¯ÙÄƒ¿ÅÒÅπ¡åπù…ïï—9ïÖ»§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅπ¡åπù…ïï—9ïÖ»ÄÙÅ—…’îÏÄººÅ9Ö°âï…ï•ç†Åâï—…ï—ï∏ÉäLÅÖàÅ©ï—È–Éäy›Ö»ÅÕç°Ω∏Åëáäp4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπç’……ïπ—•Ö±ΩúÅÒÅ—°•Ãπ’•=¡ï∏§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¥Ä°π¡åπù…ïï—–Ä¸¸Ä¥‰‰‰§ÄÄÃ¿¿§ÅçΩπ—•π’îÏÄººÄ‘Å5•∏∏ÅAÖ’ÕîÅ©îÅ9A4(ÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¥Å—°•Ãπ±ÖÕ—…ïï—–ÄÄ»¿§ÅçΩπ—•π’îÏÄººÅ≠ï•∏Å°Ω»4(ÄÄÄÄÄÄÄÅπ¡åπù…ïï—–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ±ÖÕ—…ïï—–ÄÙÅ—°•ÃππΩ‹Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Å•ë‡ÄÙÄ°π¡åπù…ïï—%ë‡Ä¸¸Ä¿§ÄîÅπ¡åπù…ïï—•πùÃπ±ïπù—†Ï4(ÄÄÄÄÄÄÄÅπ¡åπù…ïï—%ë‡ÄÙÅ•ë‡Ä¨ÄƒÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—ï·–ÄÙÅπ¡åπù…ïï—•πùÕm•ë·tÄ¸¸Äâ!Ö±±ºÑàÏ4(ÄÄÄÄÄÄÄÅ•òÄ°π¡åπâ’ââ±î§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿π…ïµΩŸî°π¡åπâ’ââ±î§Ï4(ÄÄÄÄÄÄÄÄÄÄ°π¡åπâ’ââ±îπµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πµÖ¿¸πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÄÄÄ°π¡åπâ’ââ±îπµÖ—ï…•Ö∞ÅÖÃÅQ!IπM¡…•—ï5Ö—ï…•Ö∞§πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅπ¡åπâ’ââ±îÄÙÅâ’ââ±ïM¡…•—î°—ï·–§Ï4(ÄÄÄÄÄÄÄÅπ¡åπâ’ââ±îπ¡ΩÕ•—•Ω∏π‰ÄÙÄÃ∏‡‘Ï4(ÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿πÖëê°π¡åπâ’ââ±î§Ï4(ÄÄÄÄÄÄÄÅπ¡åπâ’ââ±ïUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä–∏ÿÏ4(ÄÄÄÄÄÄÄÄººÅ9AÅÕç°Ö’–Åëï∏ÅM¡•ï±ï»Åâï•¥ÅÀÛ}ï∏ÅÖ∏4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÕ’à°π¡åπù…Ω’¿π¡ΩÕ•—•Ω∏§Ï4(ÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°ë•»π‡∞Åë•»πË§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°π¡åππÖµî∞Å—ï·–∞Äâ9Aà§Ï4(ÄÄÄÄÄÄÄÄººÅ	ïùÀÛ}’πúÅµ•–Å9AµM—•µµî∞Å±ï•Õï»Åµ•–Åπ—ôï…π’πú∏4(ÄÄÄÄÄÄÄÅÕ¡ïÖ≠…ïï—•πú°π¡åππÖµî∞Å—ï·–∞Åë•Õ–§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–Å•Õ9•ù°–ÄÙÅ—°•Ãπç±Ωç¨Ä¯Ä»¿∏‘ÅÒÅ—°•Ãπç±Ωç¨ÄÄ‘∏‘Ï4(ÄÄÄÅ±ï–Åπ%ë‡ÄÙÄ¿Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åπ¡åÅΩòÅ—°•Ãππ¡çÃ§ÅÏ4(ÄÄÄÄÄÅπ%ë‡¨¨Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅπ¡åπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÅ•òÄ†Öπ¡åπù’Ö…ê¸π—Ö…ùï–ÄòòÄ°¡ΩÃπ‡µ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡§®®»Ä¨Ä°¡ΩÃπËµ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§®®»Ä¯Ä‘‘®‘‘ÄòòÄ°—°•Ãπô…ÖµîÄ¨Åπ%ë‡§ÄîÄÃÄÑÙÙÄ¿§ÅçΩπ—•π’îÏÄººÅÿ‘∏Ã∏»ÅQÖ≠–Åôï…∏4(ÄÄÄÄÄÄººÅM—’ôîÄ»‘ËÅôï…πîÅ9AÃÅΩ°πîÅ]Öç°ïπÈ•ï∞Åï•πô…•ï…ï∏Ä°≠ï•∏ÅÖµï¡±Ö‰µôôï≠–§∏4(ÄÄÄÄÄÅ•òÄ†Öπ¡åπù’Ö…ê¸π—Ö…ùï–ÄòòÄ°¡ΩÃπ‡Ä¥Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡§Ä®®Ä»Ä¨Ä°¡ΩÃπËÄ¥Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πË§Ä®®Ä»Ä¯Äƒƒ¿Ä®Äƒƒ¿§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÅ±ï–ÅµΩŸ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ±ï–ÅÕ¡ïïêÄÙÅπ¡åπÕ•µ’±Ö—ïëA±ÖÂï»Ä¸ÄÃ∏ÿÄËÄƒ∏‰Ï4(ÄÄÄÄÄÄººÉäRäR ÅM—’ôîÄƒ¿ËÅM—Öë—›Öç°ï∏ÉäLÅ]Öç°ÕÖµ≠ï•–∞Å-Öµ¡ò∞ÅYï…Õ”ë…≠’πúÉäRäR 4(ÄÄÄÄÄÅ•òÄ°π¡åπù’Ö…êÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åù’Ö…êÄÙÅπ¡åπù’Ö…êÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅŸÖ±•ëQÖ…ùï–ÄÙÄ°îËÅπïµ‰ÅÅπ’±∞§ËÅîÅ•ÃÅπïµ‰ÄÙ¯4(ÄÄÄÄÄÄÄÄÄÄÑÖîÄòòÅîπÕ—Ö—îÄÑÙÙÄâëïÖêàÄòòÄÖîπë’ï∞ÄòòÄÖîπ›Ö»ÄòòÄÖîπ¡Ÿ¡5ΩëîÄòò4(ÄÄÄÄÄÄÄÄÄÄÖîπë’πùïΩπ%êÄòòÄÖîπ…Ö•ë	ΩÕÃÄòòÄÖîπ…Ö•ëQ…ÖÕ†ÄòòÄÖîπ›Ω…±ë	ΩÕÕ%êÄòòÄÖîπÕ—Ω…Â	ΩÕÃÏ4(ÄÄÄÄÄÄÄÅ•òÄ†ÖŸÖ±•ëQÖ…ùï–°ù’Ö…êπ—Ö…ùï–§§Åù’Ö…êπ—Ö…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄººÅ±Ö…¥ËÅïùπï»Ω5ΩπÕ—ï»Å•ππï…°Ö±àÅŸΩ∏ÅçÑ∏Äƒ¿Å¥Å’¥Åë•îÅ]Öç°î4(ÄÄÄÄÄÄÄÄººÄ°Ωëï»ÅπÖ°îÅÖ¥Å]Öç°¡ΩÕ—ï∏§Å›ï…ëï∏ÅÖπùïù…•ôôï∏∏4(ÄÄÄÄÄÄÄÅ•òÄ†Öù’Ö…êπ—Ö…ùï–ÄòòÅ—°•ÃππΩ‹Ä¯ÙÅù’Ö…êπ…ï—…ïÖ—Uπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ±ï–ÅâïÕ–ËÅπïµ‰ÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÅ±ï–ÅâïÕ—•Õ–ÄÙÄƒ¿Ï4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†ÖŸÖ±•ëQÖ…ùï–°î§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë’Ö…êÄÙÅ5Ö—†π°Â¡Ω–°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¥Å¡ΩÃπ‡∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¥Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëAΩÕ–ÄÙÅ5Ö—†π°Â¡Ω–°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‡Ä¥Åù’Ö…êπ¡ΩÕ–π‡∞Åîπù…Ω’¿π¡ΩÕ•—•Ω∏πËÄ¥Åù’Ö…êπ¡ΩÕ–πË§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅ5Ö—†πµ•∏°ë’Ö…ê∞ÅëAΩÕ–ÄÙÄƒ»Ä¸Åë’Ö…êÄËÄ‰‰‰§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°êÄÅâïÕ—•Õ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅâïÕ—•Õ–ÄÙÅêÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅâïÕ–ÄÙÅîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°âïÕ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅù’Ö…êπ—Ö…ùï–ÄÙÅâïÕ–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅâïÕ–πù’Ö…ëQÖ…ùï–ÄÙÅπ¡åÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅâïÕ–πÕ—Ö—îÄÙÄâç°ÖÕîàÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅYï…Õ”ë…≠’πúÅ…’ôï∏ËÅÖπëï…îÅ]Öç°ï∏Å•∏Åëï»Å;ë°îÅ≠Ωµµï∏ÅëÖÈ‘4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅù’Ö…êπÖ±ï…—ëUπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅù’Ö…êπÖ±ï…—ëUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä»‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ±ï–Å°ï±¡ï…ÃÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅΩ—°ï»ÅΩòÅ—°•Ãππ¡çÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°Ω—°ï»ÄÙÙÙÅπ¡åÅÒÄÖΩ—°ï»πù’Ö…êÅÒÅΩ—°ï»πù’Ö…êπ—Ö…ùï–§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅêÄÙÅΩ—°ï»πù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¡ΩÃ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°êÄÄ–‡§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅΩ—°ï»πù’Ö…êπ—Ö…ùï–ÄÙÅâïÕ–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ°ï±¡ï…Ã¨¨Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§ÄÄÿ‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçÖ±∞ÄÙÅ°ï±¡ï…ÃÄ¯Ä¿4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄ¸ÅÉäjPÄëÌπ¡åππÖµïÙÄ†ëÌù’Ö…êπôÖç—•ΩπÙ§Å…’ô–ÅYï…Õ”ë…≠’πúËÄëÌâïÕ–ππÖµïÙÅ›•…êÅÖπùïù…•ôôï∏ÖÄ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄËÅÉäjPÄëÌπ¡åππÖµïÙÄ†ëÌù’Ö…êπôÖç—•ΩπÙ§Åù…ï•ô–ÄëÌâïÕ–ππÖµïÙÅÖ∏ÖÄÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°π¡åππÖµî∞ÅçÖ±∞∞ÄâM—Öë–à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπâ’ââ±ïUπ—•∞ÄÙÅ5Ö—†πµÖ‡°π¡åπâ’ââ±ïUπ—•∞∞Å—°•ÃππΩ‹Ä¨ÄÃ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°ù’Ö…êπ—Ö…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅù’Ö…êπ—Ö…ùï–Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åï¡ΩÃÄÙÅîπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅ5Ö—†π°Â¡Ω–°ï¡ΩÃπ‡Ä¥Å¡ΩÃπ‡∞Åï¡ΩÃπËÄ¥Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ—AΩÕ–ÄÙÅ5Ö—†π°Â¡Ω–°ï¡ΩÃπ‡Ä¥Åù’Ö…êπ¡ΩÕ–π‡∞Åï¡ΩÃπËÄ¥Åù’Ö…êπ¡ΩÕ–πË§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ë•Õ—AΩÕ–Ä¯Ä–»ÅÒÅë•Õ–Ä¯Ä–‡ÅÒÅù’Ö…êπ°¿ÄÅù’Ö…êπµÖ·!¿Ä®Ä¿∏»»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅi‘Å›ï•–ÅŸΩ¥ÅAΩÕ—ï∏ÄºÅÈ‘ÅŸï…±ï—È–ËÅKÒç≠È’úÅÈ’»ÅAÖ—…Ω’•±±î∞4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅYï…Õ”ë…≠’πúÉÒâï…π•µµ–∞Å]Öç°îÅ°ï•±–ÅÖ¥ÅAΩÕ—ï∏∏4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ù’Ö…êπ°¿ÄÅù’Ö…êπµÖ·!¿Ä®Ä¿∏»»§Åù’Ö…êπ…ï—…ïÖ—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°îπù’Ö…ëQÖ…ùï–ÄÙÙÙÅπ¡å§Åîπù’Ö…ëQÖ…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅù’Ö…êπ—Ö…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ë•Õ–Ä¯Ä»∏ƒ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅÕ¡ïïêÄÙÄ–∏‹Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ—Ö…ùï–ÄÙÅï¡ΩÃπç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅ%¥Å9Ö°≠Öµ¡òËÅ	±•ç¨ÅÈ’¥Åïùπï»∞ÅMç°±Öúµπ•µÖ—•Ω∏∞ÅMç°Öëï∏4(ÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°ï¡ΩÃπ‡Ä¥Å¡ΩÃπ‡∞Åï¡ΩÃπËÄ¥Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅù’Ö…êπÖ——Öç≠êÄ¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ù’Ö…êπÖ——Öç≠êÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅù’Ö…êπÖ——Öç≠êÄÙÄƒ∏Ã‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅù’Ö…êπÕ›•πùUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏–»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅîπù’Ö…ëQÖ…ùï–ÄÙÅπ¡åÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëµúÄÙÅ5Ö—†π…Ω’πê°ù’Ö…êπëµúÄ®Ä†¿∏‡‘Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä¿∏Ã§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂÖµÖùî°î∞Åëµú∞Å5Ö—†π…ÖπëΩ¥†§ÄÄ¿∏ƒ»∞ÅôÖ±Õî∞Å—…’î§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†°îπÕ—Ö—îÅÖÃÅÕ—…•πú§ÄÙÙÙÄâëïÖêà§Åù’Ö…êπ—Ö…ùï–ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅ-ï•∏Åi•ï∞ËÅ°ï•±ï∏Å’πêÅÈ’»ÅAÖ—…Ω’•±±îÅÈ’ÀÒç≠≠ï°…ï∏4(ÄÄÄÄÄÄÄÄÄÅù’Ö…êπ°¿ÄÙÅ5Ö—†πµ•∏°ù’Ö…êπµÖ·!¿∞Åù’Ö…êπ°¿Ä¨Åù’Ö…êπµÖ·!¿Ä®Ä¿∏¿Ã‘Ä®Åë–§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°µΩŸ•πú§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ]Öç°îÅŸï…ôΩ±ù–Åï•πï∏Åïùπï»Ä°	ï›ïù’πúÅ’π—ï∏∞Å	±•ç¨ÄÙÅ1Ö’ô…•ç°—’πú§4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°π¡åπù’Ö…ê¸π—Ö…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ]Öç°îÅÕ—ï°–Å•¥Å9Ö°≠Öµ¡ò4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°π¡åπ¡Ö—…Ω∞ÄòòÅπ¡åπ¡Ö—…Ω∞π±ïπù—†Ä¯Äƒ§ÅÏ4(ÄÄÄÄÄÄÄÄººÅM—’ôîÄÿËÅ]Öç°ï∏Å¡Ö—…Ω’•±±•ï…ï∏Å•°…îÅ]ïù¡’π≠—îÄ°QÖùïÕÖâ±Ö’ò§4(ÄÄÄÄÄÄÄÅçΩπÕ–Å›¿ÄÙÅπ¡åπ¡Ö—…Ω±mπ¡åπ¡Ö—…Ω±%ë‡Ä¸¸Ä¡tÄ¸¸Åπ¡åπ¡Ö—…Ω±l¡tÑÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï–ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°›¿π‡∞Ä¿∞Å›¿πË§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°—Ö…ùï–§ÄÄƒ∏‡§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅπ¡åπ›Ö•—Uπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ¡Ö—…Ω±%ë‡ÄÙÄ†°π¡åπ¡Ö—…Ω±%ë‡Ä¸¸Ä¿§Ä¨Äƒ§ÄîÅπ¡åπ¡Ö—…Ω∞π±ïπù—†Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ›Ö•—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä»Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®ÄÃÏ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅπ¡åπ›Ö•—Uπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅÕ¡ïïêÄÙÄ»∏ÃÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ—Ö…ùï–ÄÙÅ—Ö…ùï–Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ†Öπ¡åπ›Öπëï»§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ#ëπë±ï»ΩE’ïÕ—ùïâï»ÅÕ—ï°ï∏ÅÖ¥ÅM—ÖπêÅ’πêÅë…ï°ï∏ÅÕ•ç†ÅÈ’¥ÅM¡•ï±ï»4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏§ÄÄÿÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÕ’à°¡ΩÃ§Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°ë•»π‡∞Åë•»πË§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°•Õ9•ù°–ÄòòÄÖπ¡åπÕ•µ’±Ö—ïëA±ÖÂï»§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ9Öç°—ÃÅ≠ï°…ï∏Å	ï›Ω°πï»Å°ï•¥Ä°QÖùïÕÖâ±Ö’ò§4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°π¡åπ°Ωµî§Ä¯Ä»∏»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ—Ö…ùï–ÄÙÅπ¡åπ°Ωµîπç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅπ¡åπ›Ö•—Uπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°π¡åπ—Ö…ùï–§ÄÄƒ∏–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ›Ö•—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Ä»∏‘Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®ÄÿÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å…Öë•’ÃÄÙÅπ¡åπÕ•µ’±Ö—ïëA±ÖÂï»Ä¸Ä–»ÄËÄƒ‘Ï4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄ»»ËÅ]Öπëï…È•ï±îÅπ’»ÅÖ∏Å1Öπê∞ÅÖ’òÅô…ï•ï¥ÅA±Ö—ËÅ’πêÅµ•–4(ÄÄÄÄÄÄÄÄÄÄººÅô…ï•ï»ÅM—…ïç≠îÅëΩ…—°•∏ÉäLÅ≠ï•∏Å]ïúÅµï°»Åë’…ç†Å!Ö’Õﬂëπëî∏4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ—Ö…ùï–ÄÙÅπ¡åπ°Ωµîπç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å—…•ïÃÄÙÄ¿ÏÅ—…•ïÃÄÄƒÿÏÅ—…•ïÃ¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçÖπêÄÙÅπ¡åπ°Ωµîπç±Ωπî†§πÖëê†4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅπï‹ÅQ!IπYïç—Ω»Ã†°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Å…Öë•’Ã∞Ä¿∞Ä°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Å…Öë•’Ã§∞4(ÄÄÄÄÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ•Õ…Â…Ω’πê°çÖπêπ‡∞ÅçÖπêπË∞Å¡ΩÃπ‰§Äòò4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÖ—°•Ãπ¡Ω•π—	±Ωç≠ïê°çÖπêπ‡∞ÅçÖπêπË§Äòò4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕïùµïπ—±ïÖ»°¡ΩÃπ‡∞Å¡ΩÃπË∞ÅçÖπêπ‡∞ÅçÖπêπË§4(ÄÄÄÄÄÄÄÄÄÄÄÄ§ÅÏÅπ¡åπ—Ö…ùï–ÄÙÅçÖπêÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Å’êÄÙÅπ¡åπù…Ω’¿π’Õï…Ö—ÑÅÖÃÅÏ4(ÄÄÄÄÄÄÄÅùÖ•—A°ÖÕî¸ËÅπ’µâï»ÏÅùÖ•—	±ïπê¸ËÅπ’µâï»ÏÅÕ—’ç≠Q•µî¸ËÅπ’µâï»ÏÅÕ•ëïM—ï¿¸ËÅπ’µâï»Ï4(ÄÄÄÄÄÅÙÏ4(ÄÄÄÄÄÅ±ï–ÅÖç—’Ö±M¡ïïêÄÙÄ¿Ï4(ÄÄÄÄÄÅ•òÄ°µΩŸ•πú§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅπ¡åπ—Ö…ùï–πç±Ωπî†§πÕ’à°¡ΩÃ§πÕï—d†¿§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•»π±ïπù—°Mƒ†§Ä¯Ä¿∏¿ƒ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅë•»ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡…ïŸ`ÄÙÅ¡ΩÃπ‡Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡…ïŸhÄÙÅ¡ΩÃπËÏ4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄ»»ËÅ]ÖπêµM—ï’ï…’πúÉäLÅ•Õ–Åëï»ÅA’π≠–ÅŸΩ»Åëï¥Å9AÅâ±Ωç≠•ï…–∞4(ÄÄÄÄÄÄÄÄÄÄººÅ›•…êÅë•îÅ1Ö’ô…•ç°—’πúÅ’¥Åë•îÅ]ÖπêÅ°ï…’¥Åùïë…ï°–Ä°âï•ëîÅMï•—ï∏4(ÄÄÄÄÄÄÄÄÄÄººÅ¡ÀÒôï∏∞Åë•îÅÈ’¥Åi•ï∞Å°•∏Åùï›•ππ–§∞ÅÕ—Ö—–Å•∏Åë•îÅ]ÖπêÅÈ‘Å±Ö’ôï∏∏4(ÄÄÄÄÄÄÄÄÄÅ±ï–ÅÕ—ïï…•»ÄÙÅë•»Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡…Ωâï`ÄÙÅ¡ΩÃπ‡Ä¨Åë•»π‡Ä®Äƒ∏‹Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å¡…ΩâïhÄÙÅ¡ΩÃπËÄ¨Åë•»πËÄ®Äƒ∏‹Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ¡Ω•π—	±Ωç≠ïê°¡…Ωâï`∞Å¡…Ωâïh∞Ä¿∏–»§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ±ï–ÅâïÕ—•»ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ±ï–ÅâïÕ—MçΩ…îÄÙÄµ%πô•π•—‰Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅÖπúÅΩòÅl¿∏‹∞Ä¥¿∏‹∞Äƒ∏»‘∞Ä¥ƒ∏»‘∞Äƒ∏‡‘∞Ä¥ƒ∏‡’t§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩÃÄÙÅ5Ö—†πçΩÃ°Öπú§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•∏ÄÙÅ5Ö—†πÕ•∏°Öπú§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçÖπêÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°ë•»π‡Ä®ÅçΩÃÄ¥Åë•»πËÄ®ÅÕ•∏∞Ä¿∞Åë•»π‡Ä®ÅÕ•∏Ä¨Åë•»πËÄ®ÅçΩÃ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ¡Ω•π—	±Ωç≠ïê°¡ΩÃπ‡Ä¨ÅçÖπêπ‡Ä®Äƒ∏‹∞Å¡ΩÃπËÄ¨ÅçÖπêπËÄ®Äƒ∏‹∞Ä¿∏–»§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕçΩ…îÄÙÅçÖπêπëΩ–°ë•»§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ÕçΩ…îÄ¯ÅâïÕ—MçΩ…î§ÅÏÅâïÕ—MçΩ…îÄÙÅÕçΩ…îÏÅâïÕ—•»ÄÙÅçÖπêÏÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°âïÕ—•»§ÅÕ—ïï…•»ÄÙÅâïÕ—•»Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄººÅ	ï§Å	±Ωç≠ÖëîÅ≠’…ËÅÕï•—±•ç†ÅÖ’Õ›ï•ç°ï∏ÅÕ—Ö—–Åùïùï∏Åë•îÅ]ÖπêÅÈ‘Åù±ï•—ï∏4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•ëîÄÙÅ’êπÕ•ëïM—ï¿ÄòòÅ—°•ÃππΩ‹ÄÅ’êπÕ•ëïM—ï¿Ä¸ÄƒÄËÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅµΩŸï•»ÄÙÅÕ•ëî4(ÄÄÄÄÄÄÄÄÄÄÄÄ¸Åπï‹ÅQ!IπYïç—Ω»Ã†µÕ—ïï…•»πË∞Ä¿∞ÅÕ—ïï…•»π‡§πÖëê°Õ—ïï…•»πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»†¿∏Ã‘§§ππΩ…µÖ±•Èî†§4(ÄÄÄÄÄÄÄÄÄÄÄÄËÅÕ—ïï…•»Ï4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπÖëê°µΩŸï•»πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»°Õ¡ïïêÄ®Åë–§§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïÕΩ±ŸïΩ±±•Õ•ΩπÃ°¡ΩÃ∞Ä¿∏–»§Ï4(ÄÄÄÄÄÄÄÄÄÄººÅM—’ôîÄƒ‰ËÅ9AÃÅ±Ö’ôï∏Åπ•ç°–Å•πÃÅ]ÖÕÕï»Ä°-Ö§Ω	ÀÒç≠îÅ•Õ–Å—…Ωç≠ï∏§∏4(ÄÄÄÄÄÄÄÄÄÄººÅ]Öç°ï∏Åâ±ï•âï∏ÅÖ¥ÅUôï»ÅÕ—ï°ï∏ÅÕ—Ö—–Åïùπï»Å•πÃÅQ•ïôîÅÈ‘ÅŸï…ôΩ±ùï∏∏4(ÄÄÄÄÄÄÄÄÄÅ•òÄ†Ö—°•Ãπ•Õ…Â…Ω’πê°¡ΩÃπ‡∞Å¡ΩÃπË∞Å¡ΩÃπ‰§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ±•ëï`ÄÙÅ¡…ïŸ`Ä¨ÅµΩŸï•»π‡Ä®ÅÕ¡ïïêÄ®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ±•ëïhÄÙÅ¡…ïŸhÄ¨ÅµΩŸï•»πËÄ®ÅÕ¡ïïêÄ®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°—°•Ãπ•Õ…Â…Ω’πê°Õ±•ëï`∞Å¡…ïŸh∞Å¡ΩÃπ‰§§ÅÏÅ¡ΩÃπ‡ÄÙÅÕ±•ëï`ÏÅ¡ΩÃπËÄÙÅ¡…ïŸhÏÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ°—°•Ãπ•Õ…Â…Ω’πê°¡…ïŸ`∞ÅÕ±•ëïh∞Å¡ΩÃπ‰§§ÅÏÅ¡ΩÃπ‡ÄÙÅ¡…ïŸ`ÏÅ¡ΩÃπËÄÙÅÕ±•ëïhÏÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‡ÄÙÅ¡…ïŸ`ÏÅ¡ΩÃπËÄÙÅ¡…ïŸhÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°π¡åπ¡Ö—…Ω∞ÄòòÅπ¡åπ¡Ö—…Ω∞π±ïπù—†Ä¯ÄƒÄòòÄÖπ¡åπù’Ö…ê¸π—Ö…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ¡Ö—…Ω±%ë‡ÄÙÄ†°π¡åπ¡Ö—…Ω±%ë‡Ä¸¸Ä¿§Ä¨Äƒ§ÄîÅπ¡åπ¡Ö—…Ω∞π±ïπù—†Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ›Ö•—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ∏‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°π¡åπ›Öπëï»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ—Ö…ùï–ÄÙÅπ¡åπ°Ωµîπç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ›Ö•—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ∏‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…ïÕΩ±ŸïΩ±±•Õ•ΩπÃ°¡ΩÃ∞Ä¿∏–»§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖç—’Ö±`ÄÙÅ¡ΩÃπ‡Ä¥Å¡…ïŸ`Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖç—’Ö±hÄÙÅ¡ΩÃπËÄ¥Å¡…ïŸhÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖç—’Ö±•Õ–ÄÙÅ5Ö—†π°Â¡Ω–°Öç—’Ö±`∞ÅÖç—’Ö±h§Ï4(ÄÄÄÄÄÄÄÄÄÅÖç—’Ö±M¡ïïêÄÙÅë–Ä¯Ä¿Ä¸ÅÖç—’Ö±•Õ–ÄºÅë–ÄËÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°Öç—’Ö±•Õ–Ä¯Ä¿∏¿¿ƒ‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄººÅ	±•ç≠…•ç°—’πúÄÙÅïç°—îÅ1Ö’ô…•ç°—’πúÄ°5ΩΩπ›Ö±¨µ•‡§∞Å›ï•ç†Åùïë…ï°–4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å›Öπ—ïêÄÙÅ5Ö—†πÖ—Ö∏»°Öç—’Ö±`∞ÅÖç—’Ö±h§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ±ï–Åëï±—ÑÄÙÅ›Öπ—ïêÄ¥Åπ¡åπù…Ω’¿π…Ω—Ö—•Ω∏π‰Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ›°•±îÄ°ëï±—ÑÄ¯Å5Ö—†πA$§Åëï±—ÑÄ¥ÙÅ5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ›°•±îÄ°ëï±—ÑÄÄµ5Ö—†πA$§Åëï±—ÑÄ¨ÙÅ5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπù…Ω’¿π…Ω—Ö—•Ω∏π‰Ä¨ÙÅëï±—ÑÄ®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äƒ¿§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄººÅïÕ—£ëπùï∏Åï…≠ïππï∏ËÅÖ’Õ›ï•ç°ï∏∞ÅπΩ—ôÖ±±ÃÅ]ïù¡’π≠–Å›ïç°Õï±∏4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°Öç—’Ö±M¡ïïêÄÅÕ¡ïïêÄ®Ä¿∏»‡§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ’êπÕ—’ç≠Q•µîÄÙÄ°’êπÕ—’ç≠Q•µîÄ¸¸Ä¿§Ä¨Åë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°’êπÕ—’ç≠Q•µîÄ¯Ä¿∏‘‘ÄòòÄÖÕ•ëî§Å’êπÕ•ëïM—ï¿ÄÙÅ—°•ÃππΩ‹Ä¨Ä¿∏‹Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°’êπÕ—’ç≠Q•µîÄ¯Ä»∏»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ’êπÕ—’ç≠Q•µîÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°π¡åπ¡Ö—…Ω∞ÄòòÅπ¡åπ¡Ö—…Ω∞π±ïπù—†Ä¯ÄƒÄòòÄÖπ¡åπù’Ö…ê¸π—Ö…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ¡Ö—…Ω±%ë‡ÄÙÄ†°π¡åπ¡Ö—…Ω±%ë‡Ä¸¸Ä¿§Ä¨Äƒ§ÄîÅπ¡åπ¡Ö—…Ω∞π±ïπù—†Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°π¡åπ›Öπëï»§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅπ¡åπ—Ö…ùï–ÄÙÅπ¡åπ°Ωµîπç±Ωπî†§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ’êπÕ—’ç≠Q•µîÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Å…ïÖ±±Â5ΩŸ•πúÄÙÅµΩŸ•πúÄòòÅÖç—’Ö±M¡ïïêÄ¯Ä¿∏»‘Ï4(ÄÄÄÄÄÅ’êπùÖ•—	±ïπêÄÙÄ°’êπùÖ•—	±ïπêÄ¸¸Ä¿§Ä¨Ä†°…ïÖ±±Â5ΩŸ•πúÄ¸ÄƒÄËÄ¿§Ä¥Ä°’êπùÖ•—	±ïπêÄ¸¸Ä¿§§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äÿ§Ï4(ÄÄÄÄÄÄººÅÖπù¡°ÖÕîÅÖ’ÃÅëï»Åïç°—ï∏ÅïÕç°›•πë•ù≠ï•–ËÅÛ}îÅ¡ÖÕÕï∏ÅÈ’¥Å	Ωëï∏4(ÄÄÄÄÄÅ•òÄ°…ïÖ±±Â5ΩŸ•πú§Å’êπùÖ•—A°ÖÕîÄÙÄ°’êπùÖ•—A°ÖÕîÄ¸¸Å¡ΩÃπ‡§Ä¨Åë–Ä®ÅÖç—’Ö±M¡ïïêÄ®Ä»∏‰Ï4(ÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–°¡ΩÃπ‡∞Å¡ΩÃπË∞Å¡ΩÃπ‰§Ä¨Å5Ö—†πÖâÃ°5Ö—†πçΩÃ°’êπùÖ•—A°ÖÕîÄ¸¸Ä¿§§Ä®Ä¿∏¿–Ä®Ä°’êπùÖ•—	±ïπêÄ¸¸Ä¿§Ï4(ÄÄÄÄÄÅ•òÄ°π¡åπ±•µâÃ§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÖπ•µÖ—ïÖ•–°π¡åπ±•µâÃ∞Å’êπùÖ•—A°ÖÕîÄ¸¸Ä¿∞Å’êπùÖ•—	±ïπêÄ¸¸Ä¿∞Åπ¡åπÕ•µ’±Ö—ïëA±ÖÂï»Ä¸Ä¿∏Ã‘ÄËÅπ¡åπù’Ö…ê¸π—Ö…ùï–Ä¸Ä¿∏‘‘ÄËÄ¿§Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅâΩë‰ÄÙÄ°π¡åπ±•µâÃÅÖÃÅ1•µâÃÄòÅÏÅâΩë‰¸ËÅQ!Iπ…Ω’¿ÅÙ§πâΩë‰Ï4(ÄÄÄÄÄÄÄÅ•òÄ°π¡åπù’Ö…êÄòòÅ—°•ÃππΩ‹ÄÅπ¡åπù’Ö…êπÕ›•πùUπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅ]Öç°ï∏µMç°±ÖúËÅ…ïç°—ï»Å…¥ÅÕç°›•πù–ÅŸΩ∏ÅΩâï∏ÅπÖç†Å’π—ï∏4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ›•πúÄÙÄƒÄ¥Ä°π¡åπù’Ö…êπÕ›•πùUπ—•∞Ä¥Å—°•ÃππΩ‹§ÄºÄ¿∏–»Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ±•µâÃπÖ…µHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥»∏Ã‘Ä¨ÅÕ›•πúÄ®Ä»∏‘Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ±•µâÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡ÄÙÄ¥¿∏»‘Ä¥Å5Ö—†πÕ•∏°Õ›•πúÄ®Å5Ö—†πA$§Ä®Ä¿∏‘Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ†ÖµΩŸ•πú§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄººÅ%ë±îµ1ïâï∏Ä°M—’ôîÄƒ¿§ËÅ—µ’πú∞Å±ï•ç°—ïÃÅ]•ïùï∏∞Åùï±ïùïπ—±•ç°îÅïÕ—î4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åâ…ïÖ—°îÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏‘‘Ä¨Å¡ΩÃπ‡Ä®Ä¿∏‹Ä¨Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ±•µâÃπÖ…µHπ…Ω—Ö—•Ω∏π‡Ä¨ÙÅâ…ïÖ—°îÄ®Ä¿∏¿‘‘Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ±•µâÃπÖ…µ0π…Ω—Ö—•Ω∏π‡Ä¥ÙÅâ…ïÖ—°îÄ®Ä¿∏¿‘‘Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅùïÕ—’…îÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏–»Ä¨Å¡ΩÃπ‡Ä®Äƒ∏Ã§§Ä®®ÄÿÏ4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ±•µâÃπÖ…µHπ…Ω—Ö—•Ω∏π‡Ä¥ÙÅùïÕ—’…îÄ®Ä¿∏‡‘Ï4(ÄÄÄÄÄÄÄÄÄÅπ¡åπ±•µâÃπôΩ…ïHπ…Ω—Ö—•Ω∏π‡Ä¥ÙÅùïÕ—’…îÄ®Ä¿∏‘Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°âΩë‰§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅâΩë‰πÕçÖ±îπ‰ÄÙÄƒÄ¨Åâ…ïÖ—°îÄ®Ä¿∏¿¿‡Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅâΩë‰π…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏‡Ä¨Å¡ΩÃπË§Ä®Ä¿∏¿ƒÿÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅâΩë‰π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏‘‘Ä¨Å¡ΩÃπ‡§Ä®Ä¿∏¿‹Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°âΩë‰§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅâΩë‰πÕçÖ±îπ‰ÄÙÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅâΩë‰π…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πÕ•∏°’êπùÖ•—A°ÖÕîÄ¸¸Ä¿§Ä®Ä¿∏¿ÃÏ4(ÄÄÄÄÄÄÄÄÄÅâΩë‰π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÕ•∏°’êπùÖ•—A°ÖÕîÄ¸¸Ä¿§Ä®Ä¿∏¿‰Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïA…Ω©ïç—•±ïÃ°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•Ãπ¡…Ω©ïç—•±ïÃπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡»ÄÙÅ—°•Ãπ¡…Ω©ïç—•±ïÕm•tÑÏ4(ÄÄÄÄÄÅ¡»π±•ôîÄ¥ÙÅë–Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡…ïŸAΩÃÄÙÅ¡»πµïÕ†π¡ΩÕ•—•Ω∏πç±Ωπî†§Ï4(ÄÄÄÄÄÅ¡»πµïÕ†π¡ΩÕ•—•Ω∏πÖëê°¡»πŸï∞πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»°ë–§§Ï4(ÄÄÄÄÄÅ±ï–ÅëïÖêÄÙÅ¡»π±•ôîÄÙÄ¿Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅ¡»πµïÕ†π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄººÅM—’ôîÄƒÿËÅïÕç°ΩÕÕîÅÕç°±Öùï∏Å•∏Å_ëπëîΩQΩ…îΩë’µîÅï•∏∞ÅÕ—Ö—–Åë’…ç†4(ÄÄÄÄÄÄººÅ’πùïΩ∏µ_ëπëîÅ’πêÅ—Öùï∏ÅÈ‘Åô±•ïùï∏Ä°M¡•ï±ï»¥Å’πêÅïùπï»µMç£ÒÕÕî§∏4(ÄÄÄÄÄÅ•òÄ†ÖëïÖê§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å°•—]Ö±∞ÄÙÅ—°•ÃπÕïùµïπ—	±Ωç≠ïë–°¡…ïŸAΩÃ∞Å¡ΩÃ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°°•—]Ö±∞§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπçΩ¡‰°°•—]Ö±∞§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°°•—]Ö±∞∞Å¡»πçΩ±Ω»∞Äƒ»∞Ä»∏ÿ§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†ââ±Ωç¨à§Ï4(ÄÄÄÄÄÄÄÄÄÅëïÖêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°¡ΩÃπ‰ÄÄ°¡ΩÃπ‡Ä¯Å%9MQ9}`Ä¸Ä¿ÄËÅ—ï……Ö•π!ï•ù°–°¡ΩÃπ‡∞Å¡ΩÃπË§§Ä¨Ä¿∏ƒ§ÅëïÖêÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ•òÄ°¡»πô…ΩµA±ÖÂï»§ÅÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°îπÕ—Ö—îÄÙÙÙÄâëïÖêà§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å°•—•Õ–ÄÙÅîπ—Â¡îÄÙÙÙÄââΩÕÃàÄ¸Ä»∏ÃÄËÄƒ∏»‘Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§§ÄÅ°•—•Õ–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂÖµÖùî°î∞Å¡»πëµú∞ÄÑÖ¡»πç…•–∞ÅôÖ±Õî∞ÄÑÖ¡»πô…ΩµAÖ…—‰§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¡»πÕ—Ö—’ÃÄòòÄ°îπÕ—Ö—îÅÖÃÅÕ—…•πú§ÄÑÙÙÄâëïÖêàÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ°¡»πÕ—Ö—’Õ°ÖπçîÄ¸¸Ä¿§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂM—Ö—’Ã°î∞Å¡»πÕ—Ö—’Ã∞Å¡»πëµú§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¡»πÖΩîÄ¯Ä¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ–°¡ΩÃ∞Å¡»πçΩ±Ω»∞ÄÃ–∞Ä‘∏‘§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ…•πú°¡ΩÃπç±Ωπî†§πÕï—d°îπù…Ω’¿π¡ΩÕ•—•Ω∏π‰§∞Å¡»πçΩ±Ω»∞Å¡»πÖΩîÄ¨Äƒ∏–§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†âï·¡±ΩÕ•Ω∏à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅΩ—°ï»ÅΩòÅ—°•Ãπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°Ω—°ï»ÄÑÙÙÅîÄòòÅΩ—°ï»πÕ—Ö—îÄÑÙÙÄâëïÖêàÄòòÅΩ—°ï»πù…Ω’¿π¡ΩÕ•—•Ω∏πë•Õ—ÖπçïQº°¡ΩÃ§ÄÅ¡»πÖΩî§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ†Ö—°•Ãπ°ÖÕ1•πï=ôM•ù°–°¡ΩÃ∞ÅΩ—°ï»πù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏ƒ∞Ä¿§§§§ÅçΩπ—•π’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÖ¡¡±ÂÖµÖùî°Ω—°ï»∞Å5Ö—†π…Ω’πê°¡»πëµúÄ®Ä¿∏ÿ§∞ÅôÖ±Õî∞ÅôÖ±Õî∞ÄÑÖ¡»πô…ΩµAÖ…—‰§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°¡»πÕ—Ö—’ÃÄòòÄ°Ω—°ï»πÕ—Ö—îÅÖÃÅÕ—…•πú§ÄÑÙÙÄâëïÖêà§Å—°•ÃπÖ¡¡±ÂM—Ö—’Ã°Ω—°ï»∞Å¡»πÕ—Ö—’Ã∞Å¡»πëµúÄ®Ä¿∏ÿ§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÅëïÖêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅâ…ïÖ¨Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°¡»π—Ö…ùï—AÖ…—Â9Öµî§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅµÖ—îÄÙÅ—°•Ãπ¡Ö…—‰πô•πê†°¥§ÄÙ¯Å¥ππÖµîÄÙÙÙÅ¡»π—Ö…ùï—AÖ…—Â9ÖµîÄòòÅ¥π°¿Ä¯Ä¿§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°µÖ—îÄòòÅ¡ΩÃπë•Õ—ÖπçïQº°µÖ—îπù…Ω’¿π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§§ÄÄƒ∏ƒ‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπëÖµÖùïAÖ…—Â5ïµâï»°µÖ—î∞Å¡»πëµú§Ï4(ÄÄÄÄÄÄÄÄÄÅëïÖêÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†¿∞Äƒ∏»∞Ä¿§§§ÄÄƒ∏ƒ§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãπ°’…—A±ÖÂï»°¡»πëµú∞Å¡ΩÃπç±Ωπî†§πÕ’à°¡»πŸï∞§§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°¡»πÕ—Ö—’ÃÄòòÅ5Ö—†π…ÖπëΩ¥†§ÄÄ°¡»πÕ—Ö—’Õ°ÖπçîÄ¸¸Ä¿§§Å—°•ÃπÖ¡¡±ÂA±ÖÂï…M—Ö—’Ã°¡»πÕ—Ö—’Ã∞Ä–∏‘§Ï4(ÄÄÄÄÄÄÄÅëïÖêÄÙÅ—…’îÏ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°ëïÖê§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°¡»πÖΩîÄ¯Ä¿ÄòòÅ¡»πô…ΩµA±ÖÂï»§Å—°•Ãπâ’…Õ–°¡ΩÃ∞Å¡»πçΩ±Ω»∞Ä»¿∞Ä–§Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°¡»πµïÕ†§Ï4(ÄÄÄÄÄÄÄÅ¡»πµïÕ†πùïΩµï—…‰πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÄ°¡»πµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5Ö—ï…•Ö∞§πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπ¡…Ω©ïç—•±ïÃπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïôôïç—Ã°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•Ãπâ’…Õ—Ãπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅàÄÙÅ—°•Ãπâ’…Õ—Õm•tÑÏ4(ÄÄÄÄÄÅàπ±•ôîÄ¨ÙÅë–Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÕ——»ÄÙÅàπ¡Ω•π—ÃπùïΩµï—…‰πÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÏ4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å®ÄÙÄ¿ÏÅ®ÄÅ¡ΩÕ——»πçΩ’π–ÏÅ®¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅàπŸï±m®Ä®ÄÃÄ¨Ä≈tÄÙÄ°àπŸï±m®Ä®ÄÃÄ¨Ä≈tÄ¸¸Ä¿§Ä¥Ä‹∏‘Ä®Åë–Ï4(ÄÄÄÄÄÄÄÅ¡ΩÕ——»πÕï—aeh†4(ÄÄÄÄÄÄÄÄÄÅ®∞4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÕ——»πùï—`°®§Ä¨Ä°àπŸï±m®Ä®ÄÕtÄ¸¸Ä¿§Ä®Åë–∞4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÕ——»πùï—d°®§Ä¨Ä°àπŸï±m®Ä®ÄÃÄ¨Ä≈tÄ¸¸Ä¿§Ä®Åë–∞4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÕ——»πùï—h°®§Ä¨Ä°àπŸï±m®Ä®ÄÃÄ¨Ä…tÄ¸¸Ä¿§Ä®Åë–∞4(ÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ¡ΩÕ——»ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÄ°àπ¡Ω•π—ÃπµÖ—ï…•Ö∞ÅÖÃÅQ!IπAΩ•π—Õ5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÄ¿∏‰‘Ä®Ä†ƒÄ¥Åàπ±•ôîÄºÅàπµÖ·1•ôî§Ï4(ÄÄÄÄÄÅ•òÄ°àπ±•ôîÄ¯ÙÅàπµÖ·1•ôî§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°àπ¡Ω•π—Ã§Ï4(ÄÄÄÄÄÄÄÅàπ¡Ω•π—ÃπùïΩµï—…‰πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÄ°àπ¡Ω•π—ÃπµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5Ö—ï…•Ö∞§πë•Õ¡ΩÕî†§Ï4(ÄÄÄÄÄÄÄÅ—°•Ãπâ’…Õ—ÃπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÅ—°•Ãπ…•πùÃπ±ïπù—†Ä¥ÄƒÏÅ§Ä¯ÙÄ¿ÏÅ§¥¥§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å»ÄÙÅ—°•Ãπ…•πùÕm•tÑÏ4(ÄÄÄÄÄÅ»π±•ôîÄ¨ÙÅë–Ï4(ÄÄÄÄÄÅçΩπÕ–Å–ÄÙÅ»π±•ôîÄºÄ¿∏‘‘Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕçÖ±îÄÙÄ¿∏–Ä¨Å–Ä®Å»πµÖ·HÏ4(ÄÄÄÄÄÅ»πµïÕ†πÕçÖ±îπÕï–°ÕçÖ±î∞ÅÕçÖ±î∞Äƒ§Ï4(ÄÄÄÄÄÄ°»πµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5ïÕ°	ÖÕ•ç5Ö—ï…•Ö∞§πΩ¡Öç•—‰ÄÙÄ¿∏‡‘Ä®Ä†ƒÄ¥Å–§Ï4(ÄÄÄÄÄÅ•òÄ°–Ä¯ÙÄƒ§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°»πµïÕ†§Ï4(ÄÄÄÄÄÄÄÄ°»πµïÕ†πµÖ—ï…•Ö∞ÅÖÃÅQ!Iπ5Ö—ï…•Ö∞§πë•Õ¡ΩÕî†§ÏÄººÅïΩµï—…•îÅùï—ï•±–∞Åâ±ï•â–4(ÄÄÄÄÄÄÄÅ—°•Ãπ…•πùÃπÕ¡±•çî°§∞Äƒ§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÅÙ4(4(ÄÄººÉäRäR ÅM—’ôîÄ‰ËÅÂπÖµ•Õç°îÅ]ï±–µŸïπ—ÃÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÄº®®Å]ï±–µŸïπ–ÅÕΩôΩ…–ÅÕ—Ö…—ï∏Ä°!•±ôîΩëµ•∏ÏÅ≠•πêÅΩ¡—•ΩπÖ∞ÅùïÈ•ï±–§∏Ä®º4(ÄÅ—…•ùùï…]Ω…±ëŸïπ–°≠•πê¸ËÅÕ—…•πú§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπ›Ω…±ëŸïπ–§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÅÃÅ≥ë’ô–Åâï…ï•—ÃÅï•∏Å]ï±–µŸïπ–ËÄëÌ—°•Ãπ›Ω…±ëŸïπ–π—•—±ïÙ∏ÅMç°±•ó}îÅïÃÅï…Õ–ÅÖàπÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†â]ï±–µŸïπ—ÃÅÕ—Ö…—ï∏Åπ’»Å•∏Åëï»ÅΩôôïπï∏Å]ï±–ÉäLÅŸï…±ÖÕÕîÅÈ’ï…Õ–Åë•îÅ%πÕ—ÖπË∏à∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÕ—Ö…—]Ω…±ëŸïπ–°≠•πê§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÕ¡Ö›πŸïπ—πïµ•ïÃ†4(ÄÄÄÅ—Â¡îËÅπïµÂQÂ¡î∞ÅπÖµîËÅÕ—…•πú∞Å‡ËÅπ’µâï»∞ÅËËÅπ’µâï»∞ÅçΩ’π–ËÅπ’µâï»∞4(ÄÄÄÅ±ïŸï∞ËÅπ’µâï»∞Åï±•—îÄÙÅôÖ±Õî∞4(ÄÄ§ËÅπïµÂmtÅÏ4(ÄÄÄÅçΩπÕ–Åïπïµ•ïÃËÅπïµÂmtÄÙÅmtÏ4(ÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅçΩ’π–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÑÄÙÄ°§ÄºÅ5Ö—†πµÖ‡†ƒ∞ÅçΩ’π–§§Ä®Å5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÅçΩπÕ–ÅîÄÙÅ—°•ÃπµÖ≠ïπïµ‰°—Â¡î∞Å‡Ä¨Å5Ö—†πÕ•∏°Ñ§Ä®Ä†‹Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä‘§∞ÅËÄ¨Å5Ö—†πçΩÃ°Ñ§Ä®Ä†‹Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä‘§∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµî∞Å±ïŸï∞∞Å°¡5’±–ËÄƒ∏Ã‘∞Åëµù5’±–ËÄƒ∏ƒ∞Å·¡5’±–ËÄƒ∏‘∞Å≈’ïÕ—QÖúËÄâ›ï±—ïŸïπ–à∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅîπ›Ω…±ëŸïπ–ÄÙÅ—…’îÏ4(ÄÄÄÄÄÅïπïµ•ïÃπ¡’Õ†°î§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°ï±•—î§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅâΩÕÃÄÙÅ—°•ÃπµÖ≠ïπïµ‰†âï±•—îà∞Å‡Ä¨Ä–∞ÅËÄ¨Ä–∞ÅÏ4(ÄÄÄÄÄÄÄÅπÖµîËÅ—Â¡îÄÙÙÙÄââÖπë•–àÄ¸Äâ	Öπë•—ïπ°Ö’¡—µÖπ∏àÄËÅ—Â¡îÄÙÙÙÄâ›Ω±òàÄ¸ÄâI’ëï±õÒ°…ï»àÄËÄâ%πŸÖÕ•ΩπÃµ#Ò—ï»à∞4(ÄÄÄÄÄÄÄÅ±ïŸï∞ËÅ±ïŸï∞Ä¨Ä»∞Å°¡5’±–ËÄƒ∏ƒ‘∞Å·¡5’±–ËÄƒ∏ÿ∞Å≈’ïÕ—QÖúËÄâ›ï±—ïŸïπ–à∞4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÄÄÅâΩÕÃπ›Ω…±ëŸïπ–ÄÙÅ—…’îÏ4(ÄÄÄÄÄÅïπïµ•ïÃπ¡’Õ†°âΩÕÃ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ…ï—’…∏Åïπïµ•ïÃÏ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅâ’•±ëŸïπ—]ÖùΩ∏°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»§ËÅQ!Iπ…Ω’¿ÅÏ4(ÄÄÄÅçΩπÕ–Å›ÖùΩ∏ÄÙÅπï‹ÅQ!Iπ…Ω’¿†§Ï4(ÄÄÄÅ›ÖùΩ∏π¡ΩÕ•—•Ω∏πÕï–°‡∞Å—ï……Ö•π!ï•ù°–°‡∞ÅË§∞ÅË§Ï4(ÄÄÄÅ—°•ÃπâΩ·5Ö–°›ÖùΩ∏∞Ä»∏»∞Äƒ∏ƒ∞ÄÃ∏ÿ∞Ä¿∞Äƒ∏¿‘∞Ä¿∞Å—°•ÃπµÖ—ï…•Ö±Ã†§π›ΩΩëA±Öπ≠ÃÑ§Ï4(ÄÄÄÅçΩπÕ–ÅçΩŸï»ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπÂ±•πëï…ïΩµï—…‰†ƒ∏»‘∞Äƒ∏»‘∞ÄÃ∏–∞Äƒ¿∞Äƒ∞ÅôÖ±Õî∞Ä¿∞Å5Ö—†πA$§∞ÅµÖ–†¡·î·ëçå¿∞Ä¿∏‰‘§§Ï4(ÄÄÄÅçΩŸï»π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÅçΩŸï»π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÅçΩŸï»π¡ΩÕ•—•Ω∏π‰ÄÙÄƒ∏ÿÏ4(ÄÄÄÅçΩŸï»πçÖÕ—M°ÖëΩ‹ÄÙÅ—…’îÏ4(ÄÄÄÅ›ÖùΩ∏πÖëê°çΩŸï»§Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–Åm›‡∞Å›ÈtÅΩòÅml¥ƒ∏ƒ‘∞Äƒ∏…t∞Ålƒ∏ƒ‘∞Äƒ∏…t∞Ål¥ƒ∏ƒ‘∞Ä¥ƒ∏…t∞Ålƒ∏ƒ‘∞Ä¥ƒ∏…utÅÖÃÅmπ’µâï»∞Åπ’µâï…umt§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å›°ïï∞ÄÙÅπï‹ÅQ!Iπ5ïÕ†°πï‹ÅQ!IπQΩ…’ÕïΩµï—…‰†¿∏‘‘∞Ä¿∏¿‰∞Ä‹∞Äƒ–§∞ÅµÖ–†¡‡—ÑÃ‘»¿∞Ä¿∏‰§§Ï4(ÄÄÄÄÄÅ›°ïï∞π¡ΩÕ•—•Ω∏πÕï–°›‡∞Ä¿∏‘‘∞Å›Ë§Ï4(ÄÄÄÄÄÅ›°ïï∞π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÅ›ÖùΩ∏πÖëê°›°ïï∞§Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅÕ•ù∏ÄÙÅπÖµïM¡…•—î†ã¬~B–Å-Ö…Ö›Öπîà∞Äàçôôî¿‡»à∞Ä¿∏‰§Ï4(ÄÄÄÅÕ•ù∏π¡ΩÕ•—•Ω∏π‰ÄÙÄÃ∏–Ï4(ÄÄÄÅ›ÖùΩ∏πÖëê°Õ•ù∏§Ï4(ÄÄÄÅ—°•ÃπÕçïπîπÖëê°›ÖùΩ∏§Ï4(ÄÄÄÅ…ï—’…∏Å›ÖùΩ∏Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅÕ—Ö…—]Ω…±ëŸïπ–°…ï≈’ïÕ—ïê¸ËÅÕ—…•πú§ÅÏ4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅçΩπÕ–Å±Ÿ∞ÄÙÅ5Ö—†πµÖ‡†–∞ÅÃπ±ïŸï∞Ä¨Ä»§Ï4(ÄÄÄÅçΩπÕ–ÅÕïÖÕΩ∏ÄÙÅç’……ïπ—MïÖÕΩ∏†§Ï4(ÄÄÄÅ—Â¡îÅŸïòÄÙÅÏ4(ÄÄÄÄÄÅ•êËÅÕ—…•πúÏÅ≠•πêËÄâçΩµâÖ–àÅÄâïÕçΩ…–àÅÄâ•πŸÖÕ•Ω∏àÅÄâô•Õ°•πúàÅÄâç…Öô—•πúàÅÄâÕïÖÕΩπÖ∞àÏ4(ÄÄÄÄÄÅ—•—±îËÅÕ—…•πúÏÅëïÕåËÅÕ—…•πúÏÅ‡ËÅπ’µâï»ÏÅËËÅπ’µâï»Ï4(ÄÄÄÄÄÅ—Â¡îËÅπïµÂQÂ¡îÏÅπÖµîËÅÕ—…•πúÏÅçΩ’π–ËÅπ’µâï»ÏÅï±•—îËÅâΩΩ±ïÖ∏Ï4(ÄÄÄÄÄÅ—Ö…ùï–ËÅπ’µâï»ÏÅÕïçΩπëÃËÅπ’µâï»ÏÅ…Ω’—îËÅÏÅ‡ËÅπ’µâï»ÏÅËËÅπ’µâï»ÅımtÏ4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–ÅçΩµâÖ–ËÅŸïômtÄÙÅl4(ÄÄÄÄÄÅÏÅ•êËÄâ’ïâï…ôÖ±∞µÕ—’…µâ±•ç¨à∞Å≠•πêËÄâçΩµâÖ–à∞Å—•—±îËÄãäjPÉqâï…ôÖ±∞ÅÖ’òÅM—’…µâ±•ç¨à∞ÅëïÕåËÄâ	Öπë•—ï∏Åù…ï•ôï∏Åëï∏Å◊}ïπ¡ΩÕ—ï∏ÅM—’…µâ±•ç¨ÅÖ∏ÑÅYï…—ï•ë•ùîÅëï∏Å]Öç°—’…¥∏à∞Å‡ËÄƒÃ»∞ÅËËÄƒ‡∞Å—Â¡îËÄââÖπë•–à∞ÅπÖµîËÄâŸïπ–µ	Öπë•–à∞ÅçΩ’π–ËÄ‘∞Åï±•—îËÅ—…’î∞Å—Ö…ùï–ËÄ¿∞ÅÕïçΩπëÃËÄÃ¿¿∞Å…Ω’—îËÅmtÅÙ∞4(ÄÄÄÄÄÅÏÅ•êËÄâ≠Ö…Ö›Öπîà∞Å≠•πêËÄâçΩµâÖ–à∞Å—•—±îËÄã¬~B–ÅYï…±Ω…ïπîÅ-Ö…Ö›Öπîà∞ÅëïÕåËÄâ•πîÅ#ëπë±ï…≠Ö…Ö›ÖπîÅÖ’òÅëï»Å/ÒÕ—ïπÕ—…á}îÅ›•…êÅŸΩ∏Å	Öπë•—ï∏ÉÒâï…ôÖ±±ï∏ÑÅIï——îÅë•îÅ]Ö…ï∏∏à∞Å‡ËÄ¥‘‡∞ÅËËÄ‡¿∞Å—Â¡îËÄââÖπë•–à∞ÅπÖµîËÄâŸïπ–µ	Öπë•–à∞ÅçΩ’π–ËÄ‘∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄ¿∞ÅÕïçΩπëÃËÄÃ¿¿∞Å…Ω’—îËÅmtÅÙ∞4(ÄÄÄÄÄÅÏÅ•êËÄâ’ïâï…ôÖ±∞µÕÖ±È°Öôï∏à∞Å≠•πêËÄâçΩµâÖ–à∞Å—•—±îËÄãäjLÅA•…Ö—ïπÖπù…•ôòÅÖ’òÅMÖ±È°Öôï∏à∞ÅëïÕåËÄâA•…Ö—ï∏Åëï»ÅM—’…µ≠±•πùîÅÕ”Ò…µï∏Åëï∏Å!Öôï∏ÅŸΩ∏ÅMÖ±È°Öôï∏ÑÅYï…—ï•ë•ùîÅë•îÅ-Ö•Ã∏à∞Å‡ËÄ¥ƒÿ‘∞ÅËËÄƒ¿¿∞Å—Â¡îËÄââÖπë•–à∞ÅπÖµîËÄâ!Öôïπ¡•…Ö–à∞ÅçΩ’π–ËÄÿ∞Åï±•—îËÅ—…’î∞Å—Ö…ùï–ËÄ¿∞ÅÕïçΩπëÃËÄÃ¿¿∞Å…Ω’—îËÅmtÅÙ∞4(ÄÄÄÄÄÅÏÅ•êËÄâ•πŸÖÕ•Ω∏µù…’ïπÖ‘à∞Å≠•πêËÄâçΩµâÖ–à∞Å—•—±îËÄã¬~2DÅ±•—îµ%πŸÖÕ•Ω∏Åâï§ÅÀÒπÖ‘à∞ÅëïÕåËÄâYï…ëΩ…âïπîÅôÖ±±ï∏ÉÒâï»ÅëÖÃÅΩ…òÅÀÒπÖ‘Å°ï»ÑÅMç£Ò—ÈîÅë•îÅ	ï›Ω°πï»∏à∞Å‡ËÄ¥‰‡∞ÅËËÄ–‡∞Å—Â¡îËÄâŸï…ëΩ…âï∏à∞ÅπÖµîËÄâ%πŸÖÕ•ΩπÃµYï…ëΩ…âïπï»à∞ÅçΩ’π–ËÄ–∞Åï±•—îËÅ—…’î∞Å—Ö…ùï–ËÄ¿∞ÅÕïçΩπëÃËÄÃ¿¿∞Å…Ω’—îËÅmtÅÙ∞4(ÄÄÄÅtÏ4(ÄÄÄÅçΩπÕ–ÅïÕçΩ…–ËÅŸïòÄÙÅÏ4(ÄÄÄÄÄÅ•êËÄâïÕ≠Ω…—îà∞Å≠•πêËÄâïÕçΩ…–à∞Å—•—±îËÄã¬~B–Å-Ö…Ö›Öπï∏µÕ≠Ω…—îà∞4(ÄÄÄÄÄÅëïÕåËÄâ	ïù±ï•—îÅë•îÅ-Ö…Ö›ÖπîÅŸΩ∏ÅÀÒπÖ‘ÅπÖç†Å…Ö’›Öç°–Å’πêÅŸï…—ï•ë•ùîÅÕ•îÅùïùï∏Éqâï…õë±±î∏Å	±ï•àÅ•∏Å•°…ï»Å;ë°î∞ÅÕΩπÕ–Å£ë±–ÅÕ•îÅÖ∏Ñà∞4(ÄÄÄÄÄÅ‡ËÄ¥‰‡∞ÅËËÄ–‡∞Å—Â¡îËÄââÖπë•–à∞ÅπÖµîËÄâ]ïùï±Öùï…ï»à∞ÅçΩ’π–ËÄÃ∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄƒ¿¿∞ÅÕïçΩπëÃËÄ–»¿∞4(ÄÄÄÄÄÅ…Ω’—îËÅmÏÅ‡ËÄ¥‰‡∞ÅËËÄ–‡ÅÙ∞ÅÏÅ‡ËÄ¥‹»∞ÅËËÄÿ¿ÅÙ∞ÅÏÅ‡ËÄ¥–»∞ÅËËÄ‹¿ÅÙ∞ÅÏÅ‡ËÄ¥ƒ»∞ÅËËÄ‹ÿÅıt∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–Å•πŸÖÕ•Ω∏ËÅŸïòÄÙÅÏ4(ÄÄÄÄÄÅ•êËÄâôïÕ—’πùÕ•πŸÖÕ•Ω∏à∞Å≠•πêËÄâ•πŸÖÕ•Ω∏à∞Å—•—±îËÄã¬~>¿ÅïÕ—’πùÃµ%πŸÖÕ•Ω∏à∞4(ÄÄÄÄÄÅëïÕåËÄâYï…ëΩ…âïπîÅÕ”Ò…µï∏Åë•îÅïÕ—’πúÅM—’…µ›Öç°–Å•∏Åë…ï§Å]ï±±ï∏ÑÅ!Ö±—îÅëÖÃÅQΩ»∏à∞4(ÄÄÄÄÄÅ‡ËÄ‡‡∞ÅËËÄ¥»ÿ∞Å—Â¡îËÄâŸï…ëΩ…âï∏à∞ÅπÖµîËÄâ%πŸÖÕ•ΩπÃµYï…ëΩ…âïπï»à∞ÅçΩ’π–ËÄ–∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄÃ∞ÅÕïçΩπëÃËÄ–»¿∞Å…Ω’—îËÅmt∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–Åô•Õ°•πúËÅŸïòÄÙÅÏ4(ÄÄÄÄÄÅ•êËÄâÖπùï±—’…π•ï»à∞Å≠•πêËÄâô•Õ°•πúà∞Å—•—±îËÄã¬~:åÅπùï∞µQ’…π•ï»ÅÖ¥ÅM—•±±Õïîà∞4(ÄÄÄÄÄÅëïÕåËÄâÖπùîÅ•∏Ä–Å5•π’—ï∏Å•Õç°îÅÖ¥ÅM—•±±ÕïîÄ°QÖÕ—îÅd§∏ÅMç°›ï…î∞ÅÕï±—ïπîÅ’πêÅ¡ï…ôï≠–Åï•πùï°Ω±—îÅ•Õç°îÅùïâï∏Åµï°»ÅA’π≠—îÉäLÅi•ï∞ËÄƒ»¿ÅA’π≠—î∏à∞4(ÄÄÄÄÄÅ‡ËÄ¥ƒ‰∞ÅËËÄ¥Ã‡∞Å—Â¡îËÄâ›Ω±òà∞ÅπÖµîËÄàà∞ÅçΩ’π–ËÄ¿∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄƒ»¿∞ÅÕïçΩπëÃËÄ»–¿∞Å…Ω’—îËÅmt∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–Åç…Öô—•πúËÅŸïòÄÙÅÏ4(ÄÄÄÄÄÅ•êËÄâ°Öπë›ï…≠ÕôïÕ–à∞Å≠•πêËÄâç…Öô—•πúà∞Å—•—±îËÄã¬~R†Å!Öπë›ï…≠ÃµïÕ–Å•∏Å…Ö’›Öç°–à∞4(ÄÄÄÄÄÅëïÕåËÄâM—ï±±îÅ•∏Ä–Å5•π’—ï∏Ä‡ÅïùïπÕ”ëπëîÅÖ∏Åâï±•ïâ•ùï∏ÅM—Ö—•Ωπï∏Åâï§Åëï∏Å5ï•Õ—ï…∏Å°ï»∏Å)ïëïÃÅ°ï…ùïÕ—ï±±—îÅM”Òç¨ÅÎë°±–∏à∞4(ÄÄÄÄÄÅ‡ËÄ¿∞ÅËËÄ‹»∞Å—Â¡îËÄâ›Ω±òà∞ÅπÖµîËÄàà∞ÅçΩ’π–ËÄ¿∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄ‡∞ÅÕïçΩπëÃËÄ»–¿∞Å…Ω’—îËÅmt∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–ÅÕïÖÕΩπÖ∞ËÅŸïòÄÙ4(ÄÄÄÄÄÅÕïÖÕΩ∏ÄÙÙÙÄâ›•π—ï»à4(ÄÄÄÄÄÄÄÄ¸ÅÏÅ•êËÄâÕÖ•ÕΩ∏µô…ΩÕ—ôïÕ–à∞Å≠•πêËÄâÕïÖÕΩπÖ∞à∞Å—•—±îËÄãävæ‚<Å…ΩÕ—ôïÕ–µYï…—ï•ë•ù’πúà∞ÅëïÕåËÄâ…ΩÕ—ﬂŸ±ôîÅâïë…Ω°ï∏ÅëÖÃÅ…ΩÕ—ôïÕ–Å•∏Åëï»Å…ΩÕ—µÖ…¨ÑÅYï…—…ï•âîÅëÖÃÅI’ëï∞∏à∞Å‡ËÄ–¿∞ÅËËÄ¥ƒ‘¿∞Å—Â¡îËÄâ›Ω±òà∞ÅπÖµîËÄâ…ΩÕ—›Ω±òà∞ÅçΩ’π–ËÄÿ∞Åï±•—îËÅ—…’î∞Å—Ö…ùï–ËÄ¿∞ÅÕïçΩπëÃËÄÃ¿¿∞Å…Ω’—îËÅmtÅÙ4(ÄÄÄÄÄÄÄÄËÅÕïÖÕΩ∏ÄÙÙÙÄâô…’ï°±•πúà4(ÄÄÄÄÄÄÄÄÄÄ¸ÅÏÅ•êËÄâÕÖ•ÕΩ∏µâ±’ï—ïπôïÕ–à∞Å≠•πêËÄâç…Öô—•πúà∞Å—•—±îËÄã¬~2‡Å	≥Ò—ïπôïÕ–Å•¥ÅIïâïπ°Ö•∏à∞ÅëïÕåËÄâi’¥Å	≥Ò—ïπôïÕ–Å›ï…ëï∏Å!Öπë›ï…≠ÕÕ”Òç≠îÅùïâ…Ö’ç°–ËÅM—ï±±îÅ•∏Ä–Å5•π’—ï∏Ä‡ÅïùïπÕ”ëπëîÅ°ï»∏à∞Å‡ËÄ¥»‘‡∞ÅËËÄ‘»∞Å—Â¡îËÄâ›Ω±òà∞ÅπÖµîËÄàà∞ÅçΩ’π–ËÄ¿∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄ‡∞ÅÕïçΩπëÃËÄ»–¿∞Å…Ω’—îËÅmtÅÙ4(ÄÄÄÄÄÄÄÄÄÄËÅÕïÖÕΩ∏ÄÙÙÙÄâÕΩµµï»à4(ÄÄÄÄÄÄÄÄÄÄÄÄ¸ÅÏÅ•êËÄâÕÖ•ÕΩ∏µÕΩππïπ›ïπëôïÕ–à∞Å≠•πêËÄâô•Õ°•πúà∞Å—•—±îËÄãäbæ‚<ÅMΩππïπ›ïπêµπùï±—’…π•ï»à∞ÅëïÕåËÄâπùï∞µQ’…π•ï»ÅÖ¥Å-Ö§ÅŸΩ∏ÅMÖ±È°Öôï∏ËÅMÖµµ±îÅ•∏Ä–Å5•π’—ï∏Äƒ»¿ÅA’π≠—îÄ°QÖÕ—îÅd§∏à∞Å‡ËÄ¥ƒ‹‡∞ÅËËÄƒÃ–∞Å—Â¡îËÄâ›Ω±òà∞ÅπÖµîËÄàà∞ÅçΩ’π–ËÄ¿∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄƒ»¿∞ÅÕïçΩπëÃËÄ»–¿∞Å…Ω’—îËÅmtÅÙ4(ÄÄÄÄÄÄÄÄÄÄÄÄËÅÏÅ•êËÄâÕÖ•ÕΩ∏µï…π—ïôïÕ–à∞Å≠•πêËÄâïÕçΩ…–à∞Å—•—±îËÄã¬~6Å…π—ï≠Ö…Ö›Öπîà∞ÅëïÕåËÄâ	ïù±ï•—îÅë•îÅ…π—ï≠Ö…Ö›ÖπîÅŸΩ¥ÅIïâïπ°Ö•∏ÅπÖç†Å…Ö’›Öç°–Å’πêÅŸï…—ï•ë•ùîÅÕ•îÅ’π—ï…›ïùÃ∏à∞Å‡ËÄ¥»–‡∞ÅËËÄ‘»∞Å—Â¡îËÄââÖπë•–à∞ÅπÖµîËÄâ]ïùï±Öùï…ï»à∞ÅçΩ’π–ËÄÃ∞Åï±•—îËÅôÖ±Õî∞Å—Ö…ùï–ËÄƒ¿¿∞ÅÕïçΩπëÃËÄ‘–¿∞Å…Ω’—îËÅmÏÅ‡ËÄ¥»–‡∞ÅËËÄ‘»ÅÙ∞ÅÏÅ‡ËÄ¥ƒ‰¿∞ÅËËÄÿ»ÅÙ∞ÅÏÅ‡ËÄ¥ƒÃ¿∞ÅËËÄ‘‡ÅÙ∞ÅÏÅ‡ËÄ¥‹»∞ÅËËÄÿ–ÅÙ∞ÅÏÅ‡ËÄ¥ƒ»∞ÅËËÄ‹ÿÅıtÅÙÏ4(ÄÄÄÅ±ï–ÅëïòËÅŸïòÏ4(ÄÄÄÅ•òÄ°…ï≈’ïÕ—ïêÄÙÙÙÄâïÕ≠Ω…—îà§ÅëïòÄÙÅïÕçΩ…–Ï4(ÄÄÄÅï±ÕîÅ•òÄ°…ï≈’ïÕ—ïêÄÙÙÙÄâ•πŸÖÕ•Ω∏à§ÅëïòÄÙÅ•πŸÖÕ•Ω∏Ï4(ÄÄÄÅï±ÕîÅ•òÄ°…ï≈’ïÕ—ïêÄÙÙÙÄâÖπùï±∏à§ÅëïòÄÙÅô•Õ°•πúÏ4(ÄÄÄÅï±ÕîÅ•òÄ°…ï≈’ïÕ—ïêÄÙÙÙÄâ°Öπë›ï…¨à§ÅëïòÄÙÅç…Öô—•πúÏ4(ÄÄÄÅï±ÕîÅ•òÄ°…ï≈’ïÕ—ïêÄÙÙÙÄâÕÖ•ÕΩ∏à§ÅëïòÄÙÅÕïÖÕΩπÖ∞Ï4(ÄÄÄÅï±ÕîÅ•òÄ°…ï≈’ïÕ—ïêÄÙÙÙÄâ≠Öµ¡òà§ÅëïòÄÙÅçΩµâÖ—m5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®ÅçΩµâÖ–π±ïπù—†•tÑÏ4(ÄÄÄÅï±ÕîÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩΩ∞ÄÙÅl∏∏πçΩµâÖ–∞ÅïÕçΩ…–∞Å•πŸÖÕ•Ω∏∞Åô•Õ°•πú∞Åç…Öô—•πú∞ÅÕïÖÕΩπÖ∞∞ÅÕïÖÕΩπÖ±tÏ4(ÄÄÄÄÄÅëïòÄÙÅ¡ΩΩ±m5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®Å¡ΩΩ∞π±ïπù—†•tÑÏ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄÃ¿ËÅŸïπ–µïô•π•—•Ωπï∏ÅÕ•πêÅÖ±—îÅ-ΩΩ…ë•πÖ—ï∏ÏÅÕ≠Ω…—ï∏µIΩ’—ï∏4(ÄÄÄÄººÅ›ï…ëï∏Å≥ëπùï»∞ÅÖ±ÕºÅÖ’ç†Åµï°»Åiï•–Ä°]Öùï∏µQïµ¡ºÅâ±ï•â–§∏4(ÄÄÄÅëïòÄÙÅÏ4(ÄÄÄÄÄÄ∏∏πëïò∞Å‡ËÅëïòπ‡Ä®Å]=I1}M1∞ÅËËÅëïòπËÄ®Å]=I1}M1∞4(ÄÄÄÄÄÅÕïçΩπëÃËÅëïòπ≠•πêÄÙÙÙÄâïÕçΩ…–àÄ¸Å5Ö—†π…Ω’πê°ëïòπÕïçΩπëÃÄ®Å]=I1}M1§ÄËÅëïòπÕïçΩπëÃ∞4(ÄÄÄÄÄÅ…Ω’—îËÅëïòπ…Ω’—îπµÖ¿†°»§ÄÙ¯Ä°ÏÅ‡ËÅ»π‡Ä®Å]=I1}M1∞ÅËËÅ»πËÄ®Å]=I1}M1ÅÙ§§∞4(ÄÄÄÅÙÏ4(ÄÄÄÅçΩπÕ–Åïπïµ•ïÃÄÙÅëïòπçΩ’π–Ä¯Ä¿4(ÄÄÄÄÄÄ¸Å—°•ÃπÕ¡Ö›πŸïπ—πïµ•ïÃ°ëïòπ—Â¡î∞ÅëïòππÖµî∞Åëïòπ‡∞ÅëïòπË∞ÅëïòπçΩ’π–∞Å±Ÿ∞∞Åëïòπï±•—î§4(ÄÄÄÄÄÄËÅmtÏ4(ÄÄÄÅ±ï–Å›ÖùΩ∏ËÅQ!Iπ…Ω’¿ÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÅ±ï–Å›ÖùΩπΩ±±•ëï»ËÅΩ±±•ëï»ÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÅ•òÄ°ëïòπ≠•πêÄÙÙÙÄâïÕçΩ…–à§ÅÏ4(ÄÄÄÄÄÅ›ÖùΩ∏ÄÙÅ—°•Ãπâ’•±ëŸïπ—]ÖùΩ∏°ëïòπ‡∞ÅëïòπË§Ï4(ÄÄÄÄÄÅ›ÖùΩπΩ±±•ëï»ÄÙÅÏÅ≠•πêËÄâç•…ç±îà∞Å‡ËÅëïòπ‡∞ÅËËÅëïòπË∞Å»ËÄ»∏¿∞ÅÖç—•ŸîËÄ†§ÄÙ¯ÄÑÖ—°•Ãπ›Ω…±ëŸïπ–¸π›ÖùΩ∏ÅÙÏ4(ÄÄÄÄÄÅ—°•ÃπçΩ±±•ëï…Ãπ¡’Õ†°›ÖùΩπΩ±±•ëï»§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°ëïòπ•êÄÙÙÙÄâ≠Ö…Ö›Öπîà§Å›ÖùΩ∏ÄÙÅ—°•Ãπâ’•±ëŸïπ—]ÖùΩ∏°ëïòπ‡∞ÅëïòπË§Ï4(ÄÄÄÅ—°•Ãπ›Ω…±ëŸïπ–ÄÙÅÏ4(ÄÄÄÄÄÅ•êËÅëïòπ•ê∞Å≠•πêËÅëïòπ≠•πê∞Å—•—±îËÅëïòπ—•—±î∞ÅëïÕåËÅëïòπëïÕå∞Å‡ËÅëïòπ‡∞ÅËËÅëïòπË∞4(ÄÄÄÄÄÅïπïµ•ïÃ∞ÅïπëÕ–ËÅ—°•ÃππΩ‹Ä¨ÅëïòπÕïçΩπëÃ∞4(ÄÄÄÄÄÅ…ï›Ö…ëΩ±êËÄƒÿ¿Ä¨ÅÃπ±ïŸï∞Ä®Ä»¿∞Å…ï›Ö…ëa¿ËÄ»–¿Ä¨ÅÃπ±ïŸï∞Ä®ÄÃ»∞4(ÄÄÄÄÄÅ¡…Ωù…ïÕÃËÄ¿∞Å—Ö…ùï–ËÅëïòπ—Ö…ùï–∞Å›ÖŸîËÅëïòπ≠•πêÄÙÙÙÄâ•πŸÖÕ•Ω∏àÄ¸ÄƒÄËÄ¿∞4(ÄÄÄÄÄÅµÖ·]ÖŸïÃËÅëïòπ≠•πêÄÙÙÙÄâ•πŸÖÕ•Ω∏àÄ¸ÄÃÄËÄ¿∞4(ÄÄÄÄÄÅ›ÖùΩ∏∞Å…Ω’—îËÅëïòπ…Ω’—î∞Å…Ω’—ï%ë‡ËÄƒ∞4(ÄÄÄÄÄÅÕ¡Ö›πQÂ¡îËÅëïòπ—Â¡î∞ÅÕ¡Ö›π9ÖµîËÅëïòππÖµî∞Å±ïŸï∞ËÅ±Ÿ∞∞Åπï·—]ÖŸï–ËÄ¿∞4(ÄÄÄÄÄÅ›ÖùΩπΩ±±•ëï»∞4(ÄÄÄÅÙÏ4(ÄÄÄÅ—°•Ãπ…ïô…ïÕ°]Ω…±ëŸïπ—!’ê†§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌëïòπ—•—±ïÙÑÄëÌëïòπëïÕçÙÄ°5Ö…≠•ï…’πúÅÖ’òÅ5•π•µÖ¿ÄòÅ]ï±—≠Ö…—î•Ä∞Äàçôôà‹—êà§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÉäjÄÅ]ï±–µŸïπ–ËÄëÌëïòπ—•—±ïÙÉäLÄëÌëïòπëïÕçıÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â°Ω…∏à§Ï4(ÄÄÄÅ—°•Ãπ…•πú°πï‹ÅQ!IπYïç—Ω»Ã°ëïòπ‡∞Å—ï……Ö•π!ï•ù°–°ëïòπ‡∞ÅëïòπË§∞ÅëïòπË§∞Äàçôôà‹—êà∞Äƒ–§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ…ïô…ïÕ°]Ω…±ëŸïπ—!’ê†§ÅÏ4(ÄÄÄÅçΩπÕ–ÅïÿÄÙÅ—°•Ãπ›Ω…±ëŸïπ–Ï4(ÄÄÄÅ•òÄ†Öïÿ§ÅÏÅ—°•Ãπ›Ω…±ëŸïπ—!’êÄÙÅπ’±∞ÏÅ…ï—’…∏ÏÅÙ4(ÄÄÄÅçΩπÕ–ÅÖ±•ŸîÄÙÅïÿπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯ÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§π±ïπù—†Ï4(ÄÄÄÅ±ï–ÅΩâ©ïç—•ŸîÄÙÄààÏ4(ÄÄÄÅ±ï–Å¡…Ωù…ïÕÃÄÙÄààÏ4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâïÕçΩ…–à§ÅÏ4(ÄÄÄÄÄÅΩâ©ïç—•ŸîÄÙÄâ-Ö…Ö›ÖπîÅπÖç†Å…Ö’›Öç°–Åâïù±ï•—ï∏Ä°•∏Åëï»Å;ë°îÅâ±ï•âï∏§àÏ4(ÄÄÄÄÄÅ¡…Ωù…ïÕÃÄÙÅÄëÌ5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ•ÙÄîÅëï»ÅM—…ïç≠îÉ
‹ÄëÌÖ±•ŸïÙÅπù…ï•ôï…ÄÏ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâ•πŸÖÕ•Ω∏à§ÅÏ4(ÄÄÄÄÄÅΩâ©ïç—•ŸîÄÙÄâïÕ—’πúÅùïùï∏ÅÖ±±îÅ]ï±±ï∏ÅŸï…—ï•ë•ùï∏àÏ4(ÄÄÄÄÄÅ¡…Ωù…ïÕÃÄÙÅÅ]ï±±îÄëÌ5Ö—†πµ•∏°ïÿπ›ÖŸî∞ÅïÿπµÖ·]ÖŸïÃ•ÙºëÌïÿπµÖ·]ÖŸïÕÙÉ
‹ÄëÌÖ±•ŸïÙÅïùπï…ÄÏ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâô•Õ°•πúà§ÅÏ4(ÄÄÄÄÄÅΩâ©ïç—•ŸîÄÙÄâ•Õç°îÅôÖπùï∏Ä°QÖÕ—îÅd§ÉäLÅÕç°›ï»ÄòÅÕï±—ï∏ÅÎë°±–Åµï°»àÏ4(ÄÄÄÄÄÅ¡…Ωù…ïÕÃÄÙÅÄëÌ5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ•ÙºëÌïÿπ—Ö…ùï—ÙÅA’π≠—ïÄÏ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâç…Öô—•πúà§ÅÏ4(ÄÄÄÄÄÅΩâ©ïç—•ŸîÄÙÄâïùïπÕ”ëπëîÅÖ∏ÅM—Ö—•Ωπï∏Å°ï…Õ—ï±±ï∏àÏ4(ÄÄÄÄÄÅ¡…Ωù…ïÕÃÄÙÅÄëÌ5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ•ÙºëÌïÿπ—Ö…ùï—ÙÅ°ï…ùïÕ—ï±±—ÄÏ4(ÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÅΩâ©ïç—•ŸîÄÙÄâ±±îÅπù…ï•ôï»ÅâïÕ•ïùï∏àÏ4(ÄÄÄÄÄÅ¡…Ωù…ïÕÃÄÙÅÄëÌÖ±•ŸïÙÅïùπï»ÉÒâ…•ùÄÏ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ›Ω…±ëŸïπ—!’êÄÙÅÏ4(ÄÄÄÄÄÅ—•—±îËÅïÿπ—•—±î∞ÅëïÕåËÅïÿπëïÕå∞Å…ïµÖ•π•πúËÅÖ±•Ÿî∞Å‡ËÅïÿπ‡∞ÅËËÅïÿπË∞4(ÄÄÄÄÄÅΩâ©ïç—•Ÿî∞Å¡…Ωù…ïÕÃ∞ÅÕïçΩπëÕ1ïô–ËÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πçï•∞°ïÿπïπëÕ–Ä¥Å—°•ÃππΩ‹§§∞4(ÄÄÄÅÙÏ4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅç±ïÖπ’¡]Ω…±ëŸïπ–†§ÅÏ4(ÄÄÄÅçΩπÕ–ÅïÿÄÙÅ—°•Ãπ›Ω…±ëŸïπ–Ï4(ÄÄÄÅ•òÄ†Öïÿ§Å…ï—’…∏Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅîÅΩòÅïÿπïπïµ•ïÃ§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÕçïπîπ…ïµΩŸî°îπù…Ω’¿§Ï4(ÄÄÄÄÄÅ—°•Ãπïπïµ•ïÃÄÙÅ—°•Ãπïπïµ•ïÃπô•±—ï»†°ï∏§ÄÙ¯Åï∏ÄÑÙÙÅî§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°ïÿπ›ÖùΩ∏§Å—°•ÃπÕçïπîπ…ïµΩŸî°ïÿπ›ÖùΩ∏§Ï4(ÄÄÄÅ•òÄ°ïÿπ›ÖùΩπΩ±±•ëï»§Å—°•ÃπçΩ±±•ëï…ÃÄÙÅ—°•ÃπçΩ±±•ëï…Ãπô•±—ï»†°å§ÄÙ¯ÅåÄÑÙÙÅïÿπ›ÖùΩπΩ±±•ëï»§Ï4(ÄÄÄÅ—°•Ãπ›Ω…±ëŸïπ–ÄÙÅπ’±∞Ï4(ÄÄÄÅ—°•Ãπ›Ω…±ëŸïπ—!’êÄÙÅπ’±∞Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅçΩµ¡±ï—ï]Ω…±ëŸïπ–†§ÅÏ4(ÄÄÄÅçΩπÕ–ÅïÿÄÙÅ—°•Ãπ›Ω…±ëŸïπ–Ï4(ÄÄÄÅ•òÄ†Öïÿ§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅÃπïŸïπ—ÕΩµ¡±ï—ïê¨¨Ï4(ÄÄÄÅÃπ›Ω…±ëŸïπ—±ïÖ…Õ	Â%ëmïÿπ•ëtÄÙÄ°Ãπ›Ω…±ëŸïπ—±ïÖ…Õ	Â%ëmïÿπ•ëtÄ¸¸Ä¿§Ä¨ÄƒÏ4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâô•Õ°•πúà§ÅÃπô•Õ°•πùQΩ’…πÖµïπ—	ïÕ–ÄÙÅ5Ö—†πµÖ‡°Ãπô•Õ°•πùQΩ’…πÖµïπ—	ïÕ–∞Å5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ§§Ï4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâç…Öô—•πúà§ÅÃπç…Öô—•πùïÕ—	ïÕ–ÄÙÅ5Ö—†πµÖ‡°Ãπç…Öô—•πùïÕ—	ïÕ–∞Å5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ§§Ï4(ÄÄÄÅÃπùΩ±êÄ¨ÙÅïÿπ…ï›Ö…ëΩ±êÏ4(ÄÄÄÅÃπùΩ±ëÖ…πïêÄ¨ÙÅïÿπ…ï›Ö…ëΩ±êÏ4(ÄÄÄÅÃπôÖç—•ΩπQΩ≠ïπÃÄ¨ÙÄÃ¿Ï4(ÄÄÄÅÃπôÖç—•ΩπIï¿Ä¨ÙÄÃ‘Ï4(ÄÄÄÅ—°•ÃπÖëë%—ï¥†â°ï•±—…Öπ¨à∞Ä»§Ï4(ÄÄÄÅ—°•ÃπÖëë%—ï¥†âïëï±Õ—ï•∏à∞Äƒ§Ï4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâô•Õ°•πúà§Å—°•ÃπÖëë%—ï¥†â≠Ωïëï…}›’…¥à∞Ä‘§Ï4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâç…Öô—•πúà§Å—°•ÃπÖëë%—ï¥†â’µâ…Ö±Õ¡±•——ï»à∞ÄÃ§Ï4(ÄÄÄÅ—°•ÃπùÖ•πa¿°ïÿπ…ï›Ö…ëa¿§Ï4(ÄÄÄÅ—°•ÃπÖëë%πô±’ïπçî°…ïù•Ωπ–°ïÿπ‡∞ÅïÿπË§π•ê∞Äƒ»§Ï4(ÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†â≠•±∞à∞Äâ›ï±—ïŸïπ–à∞Äƒ§Ï4(ÄÄÄÄººÅM—’ôîÄ»‹ËÅÕ≠Ω…—îÄ°-Ö…Ö›ÖπîÅÖπÃÅi•ï∞Åùïâ…Öç°–ÄºÅùï…ï——ï–§Å’πê4(ÄÄÄÄººÅYï…—ï•ë•ùï∏Ä°πù…•ôòΩ%πŸÖÕ•Ω∏ÅÖâùï›ï°…–§ÅÖ±ÃÅï•ùïπîÅE’ïÕ–µQÂ¡ï∏∏4(ÄÄÄÄººÅ)îÅM•ïúÄ¨ƒ∞ÅëÖµ•–Åï•πîÄÕï»µE’ïÕ–Åë…ï§ÅM•ïùîÅâ…Ö’ç°–∏4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâïÕçΩ…–àÅÒÅïÿπ•êÄÙÙÙÄâ≠Ö…Ö›Öπîà§Å—°•Ãπ≈’ïÕ—Ÿïπ–†âïÕçΩ…–à∞Äâ≠Ö……ï∏à§Ï4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâçΩµâÖ–àÅÒÅïÿπ≠•πêÄÙÙÙÄâ•πŸÖÕ•Ω∏àÅÒÅïÿπ≠•πêÄÙÙÙÄâÕïÖÕΩπÖ∞à§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ≈’ïÕ—Ÿïπ–†âëïôïπêà∞Äâù…Ö’›Öç°–à§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ°ΩΩ≠ÃπΩπIï›Ö…ê¸∏°É¬~>Å]ï±–µŸïπ–ËÄëÌïÿπ—•—±ïıÄ∞Ål4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄãä∂@à∞ÅπÖµîËÄâ…ôÖ°…’πúà∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçôôî¿‡»à∞ÅçΩ’π–ËÅïÿπ…ï›Ö…ëa¿ÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~™dà∞ÅπÖµîËÄâΩ±êà∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçôôê‘—òà∞ÅçΩ’π–ËÅïÿπ…ï›Ö…ëΩ±êÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~:[æ‚<à∞ÅπÖµîËÄâ…Ö≠—•ΩπÕµÖ…≠ï∏à∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçÑ·îŸôòà∞ÅçΩ’π–ËÄÃ¿ÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄãävìæ‚<à∞ÅπÖµîËÄâ…Ö≠—•ΩπÕ…’òà∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçïòÂÑÂÑà∞ÅçΩ’π–ËÄÃ‘ÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~û®à∞ÅπÖµîËÄâ!ï•±—…Öπ¨à∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçî·ëçå¿à∞ÅçΩ’π–ËÄ»ÅÙ∞4(ÄÄÄÄÄÅÏÅ•çΩ∏ËÄã¬~J8à∞ÅπÖµîËÄâëï±Õ—ï•∏à∞Åëï—Ö•∞ËÄâMï±—ï∏à∞ÅçΩ±Ω»ËÄàåÿ—à’òÿà∞ÅçΩ’π–ËÄƒÅÙ∞4(ÄÄÄÄÄÄ∏∏∏°ïÿπ≠•πêÄÙÙÙÄâô•Õ°•πúàÄ¸ÅmÏÅ•çΩ∏ËÄã¬~™ƒà∞ÅπÖµîËÄâ]’…¥µ/Ÿëï»à∞Åëï—Ö•∞ËÄàà∞ÅçΩ±Ω»ËÄàçî·ëçå¿à∞ÅçΩ’π–ËÄ‘ÅıtÄËÅmt§∞4(ÄÄÄÄÄÄ∏∏∏°ïÿπ≠•πêÄÙÙÙÄâç…Öô—•πúàÄ¸ÅmÏÅ•çΩ∏ËÄã¬~2Dà∞ÅπÖµîËÄâUµâ…Ö±Õ¡±•——ï»à∞Åëï—Ö•∞ËÄâMï±—ï∏à∞ÅçΩ±Ω»ËÄàåÿ—à’òÿà∞ÅçΩ’π–ËÄÃÅıtÄËÅmt§∞4(ÄÄÄÅt§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–†âMÂÕ—ï¥à∞ÅÄëÌÃππÖµïÙÅ°Ö–ÅëÖÃÅ]ï±–µŸïπ–ÉäxëÌïÿπ—•—±ï˜äpÅÖâùïÕç°±ΩÕÕï∏ÖÄ∞ÄâMÂÕ—ï¥à§Ï4(ÄÄÄÅ—°•ÃπÕΩ’πê†â±ïŸï±’¿à§Ï4(ÄÄÄÅ—°•Ãπâ’…Õ–°πï‹ÅQ!IπYïç—Ω»Ã°ïÿπ‡∞Å—ï……Ö•π!ï•ù°–°ïÿπ‡∞ÅïÿπË§Ä¨Ä»∞ÅïÿπË§∞Äàçôôî¿‡»à∞Äÿ¿∞Äÿ§Ï4(ÄÄÄÅ—°•Ãπç±ïÖπ’¡]Ω…±ëŸïπ–†§Ï4(ÄÄÄÅ—°•Ãππï·—]Ω…±ëŸïπ—–ÄÙÄ»–¿Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Äƒ‡¿Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅôÖ•±]Ω…±ëŸïπ–°…ïÖÕΩ∏ËÅÕ—…•πú§ÅÏ4(ÄÄÄÅçΩπÕ–ÅïÿÄÙÅ—°•Ãπ›Ω…±ëŸïπ–Ï4(ÄÄÄÅ•òÄ†Öïÿ§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–ÅÃÄÙÅ—°•ÃπÕ—Ö—îÏ4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâô•Õ°•πúà§ÅÃπô•Õ°•πùQΩ’…πÖµïπ—	ïÕ–ÄÙÅ5Ö—†πµÖ‡°Ãπô•Õ°•πùQΩ’…πÖµïπ—	ïÕ–∞Å5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ§§Ï4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâç…Öô—•πúà§ÅÃπç…Öô—•πùïÕ—	ïÕ–ÄÙÅ5Ö—†πµÖ‡°Ãπç…Öô—•πùïÕ—	ïÕ–∞Å5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ§§Ï4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°ÄëÌ…ïÖÕΩπÙËÄëÌïÿπ—•—±ïÙ∏ÅÖÃÅªëç°Õ—îÅŸïπ–Å›•…êÅÖπùïØÒπë•ù–πÄ∞ÄàçïòÂÑÂÑà§Ï4(ÄÄÄÅ—°•Ãπç±ïÖπ’¡]Ω…±ëŸïπ–†§Ï4(ÄÄÄÅ—°•Ãππï·—]Ω…±ëŸïπ—–ÄÙÄ»¿¿Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Äƒÿ¿Ï4(ÄÅÙ4(4(ÄÄº®®Åπùï∞µQ’…π•ï»ËÅA’π≠—îÅõÒ»Å©ïëï∏ÅÖπúÅﬂë°…ïπêÅëïÃÅŸïπ—Ã∏Ä®º4(ÄÅΩπ•Õ°Ö’ù°–°}Õ¡ïç•ïÕ%êËÅÕ—…•πú∞Å≠úËÅπ’µâï»∞Å…Ö…îËÅâΩΩ±ïÖ∏∞Å¡ï…ôïç–ËÅâΩΩ±ïÖ∏§ÅÏ4(ÄÄÄÅçΩπÕ–ÅïÿÄÙÅ—°•Ãπ›Ω…±ëŸïπ–Ï4(ÄÄÄÅ•òÄ†ÖïÿÅÒÅïÿπ≠•πêÄÑÙÙÄâô•Õ°•πúà§Å…ï—’…∏Ï4(ÄÄÄÅçΩπÕ–Å¡Ω•π—ÃÄÙÅ5Ö—†π…Ω’πê†ƒ¿Ä¨Å≠úÄ®Ä‡Ä¨Ä°…Ö…îÄ¸Ä»‘ÄËÄ¿§Ä¨Ä°¡ï…ôïç–Ä¸Äƒ¿ÄËÄ¿§§Ï4(ÄÄÄÅïÿπ¡…Ωù…ïÕÃÄ¨ÙÅ¡Ω•π—ÃÏ4(ÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~:åÅQ’…π•ï»ËÄ¨ëÌ¡Ω•π—ÕÙÅA’π≠—îÄ†ëÌ5Ö—†πô±ΩΩ»°ïÿπ¡…Ωù…ïÕÃ•ÙºëÌïÿπ—Ö…ùï—Ù•Ä∞ÄàçÑ·îŸôòà§Ï4(ÄÄÄÅ•òÄ°ïÿπ¡…Ωù…ïÕÃÄ¯ÙÅïÿπ—Ö…ùï–§Å—°•ÃπçΩµ¡±ï—ï]Ω…±ëŸïπ–†§Ï4(ÄÄÄÅï±ÕîÅ—°•Ãπ…ïô…ïÕ°]Ω…±ëŸïπ—!’ê†§Ï4(ÄÅÙ4(4(ÄÄº®®Å!Öπë›ï…≠ÃµïÕ–ËÅ°ï…ùïÕ—ï±±—îÅM”Òç≠îÅÎë°±ï∏Ä°Ö∏ÅM—Ö—•Ωπï∏§∏Ä®º4(ÄÅΩπ…Öô—ïê°çΩ’π–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ—°•Ãπç…Öô—π•µUπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ∏ƒ‘ÏÄººÅ!Öµµï»¥Ω]ï…¨µπ•µÖ—•Ω∏Ä°M—’ôîÄƒ¿§4(ÄÄÄÅçΩπÕ–ÅïÿÄÙÅ—°•Ãπ›Ω…±ëŸïπ–Ï4(ÄÄÄÅ•òÄ†ÖïÿÅÒÅïÿπ≠•πêÄÑÙÙÄâç…Öô—•πúàÅÒÅçΩ’π–ÄÙÄ¿§Å…ï—’…∏Ï4(ÄÄÄÅïÿπ¡…Ωù…ïÕÃÄ¨ÙÅçΩ’π–Ï4(ÄÄÄÅ•òÄ°ïÿπ¡…Ωù…ïÕÃÄ¯ÙÅïÿπ—Ö…ùï–§Å—°•ÃπçΩµ¡±ï—ï]Ω…±ëŸïπ–†§Ï4(ÄÄÄÅï±ÕîÅ—°•Ãπ…ïô…ïÕ°]Ω…±ëŸïπ—!’ê†§Ï4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï]Ω…±ëŸïπ—Ã°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅ•òÄ°—°•Ãπµïπ’5Ωëî§Å…ï—’…∏Ï4(ÄÄÄÅ•òÄ†Ö—°•Ãπ›Ω…±ëŸïπ–§ÅÏ4(ÄÄÄÄÄÅ•òÄ†Ö—°•Ãπ•π’πùïΩ∏ÄòòÄÖ—°•Ãπ•πIÖ•êÄòòÄÖ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄòòÄÖ—°•Ãπ•π’•±ë!Ö±∞§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•Ãππï·—]Ω…±ëŸïπ—–Ä¥ÙÅë–Ï4(ÄÄÄÄÄÄÄÅ•òÄ°—°•Ãππï·—]Ω…±ëŸïπ—–ÄÙÄ¿§Å—°•ÃπÕ—Ö…—]Ω…±ëŸïπ–†§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅçΩπÕ–ÅïÿÄÙÅ—°•Ãπ›Ω…±ëŸïπ–Ï4(ÄÄÄÅçΩπÕ–ÅÖ±•ŸîÄÙÅïÿπïπïµ•ïÃπô•±—ï»†°î§ÄÙ¯ÅîπÕ—Ö—îÄÑÙÙÄâëïÖêà§Ï4(ÄÄÄÅ•òÄ°—°•ÃππΩ‹Ä¯ÅïÿπïπëÕ–§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπôÖ•±]Ω…±ëŸïπ–†â]ï±–µŸïπ–ÅŸï…¡ÖÕÕ–à§Ï4(ÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâïÕçΩ…–àÄòòÅïÿπ›ÖùΩ∏§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å—Ö…ùï–ÄÙÅïÿπ…Ω’—ïmïÿπ…Ω’—ï%ë·tÏ4(ÄÄÄÄÄÅ•òÄ°—Ö…ùï–§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅïÿπ›ÖùΩ∏π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ—A±ÖÂï»ÄÙÅ5Ö—†π°Â¡Ω–°—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏π‡Ä¥Å¡ΩÃπ‡∞Å—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏πËÄ¥Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•Õ—A±ÖÂï»ÄÄ‘‘§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë‡ÄÙÅ—Ö…ùï–π‡Ä¥Å¡ΩÃπ‡Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅëËÄÙÅ—Ö…ùï–πËÄ¥Å¡ΩÃπËÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åë•Õ–ÄÙÅ5Ö—†π°Â¡Ω–°ë‡∞ÅëË§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ—ï¿ÄÙÄ»∏ÃÄ®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ë•Õ–ÄÙÅÕ—ï¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‡ÄÙÅ—Ö…ùï–π‡Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπËÄÙÅ—Ö…ùï–πËÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅïÿπ…Ω’—ï%ë‡¨¨Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄººÉqâï…ôÖ±∞ÅÖ∏Å©ïëï¥Å]ïù¡’π≠–4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ïÿπ…Ω’—ï%ë‡ÄÅïÿπ…Ω’—îπ±ïπù—†§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅïÿπïπïµ•ïÃπ¡’Õ††∏∏π—°•ÃπÕ¡Ö›πŸïπ—πïµ•ïÃ°ïÿπÕ¡Ö›πQÂ¡î∞ÅïÿπÕ¡Ö›π9Öµî∞Å¡ΩÃπ‡∞Å¡ΩÃπË∞ÄÃ∞Åïÿπ±ïŸï∞∞Åïÿπ…Ω’—ï%ë‡ÄÙÙÙÅïÿπ…Ω’—îπ±ïπù—†Ä¥Äƒ§§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–†ã¬~B–Éqâï…ôÖ±∞ÅÖ’òÅë•îÅ-Ö…Ö›ÖπîÑÅYï…—ï•ë•ùîÅëï∏Å]Öùï∏Ñà∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°Ω…∏à§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‡Ä¨ÙÄ°ë‡ÄºÅë•Õ–§Ä®ÅÕ—ï¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπËÄ¨ÙÄ°ëËÄºÅë•Õ–§Ä®ÅÕ—ï¿Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅïÿπ›ÖùΩ∏π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°ë‡∞ÅëË§Ï4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ—ï……Ö•π!ï•ù°–°¡ΩÃπ‡∞Å¡ΩÃπË§Ï4(ÄÄÄÄÄÄÄÄÄÅïÿπ‡ÄÙÅ¡ΩÃπ‡Ï4(ÄÄÄÄÄÄÄÄÄÅïÿπËÄÙÅ¡ΩÃπËÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ïÿπ›ÖùΩπΩ±±•ëï»ÄòòÅïÿπ›ÖùΩπΩ±±•ëï»π≠•πêÄÙÙÙÄâç•…ç±îà§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅïÿπ›ÖùΩπΩ±±•ëï»π‡ÄÙÅ¡ΩÃπ‡Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅïÿπ›ÖùΩπΩ±±•ëï»πËÄÙÅ¡ΩÃπËÏ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄººÅΩ…—Õç°…•—–Åïπ—±ÖπúÅëï»ÅïÕÖµ—Õ—…ïç≠î4(ÄÄÄÄÄÄÄÅ±ï–Å—Ω—Ö∞ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅ±ï–ÅëΩπîÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄƒÏÅ§ÄÅïÿπ…Ω’—îπ±ïπù—†ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕïúÄÙÅ5Ö—†π°Â¡Ω–°ïÿπ…Ω’—ïm•tÑπ‡Ä¥Åïÿπ…Ω’—ïm§Ä¥Ä≈tÑπ‡∞Åïÿπ…Ω’—ïm•tÑπËÄ¥Åïÿπ…Ω’—ïm§Ä¥Ä≈tÑπË§Ï4(ÄÄÄÄÄÄÄÄÄÅ—Ω—Ö∞Ä¨ÙÅÕïúÏ4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°§ÄÅïÿπ…Ω’—ï%ë‡§ÅëΩπîÄ¨ÙÅÕïúÏ4(ÄÄÄÄÄÄÄÄÄÅï±ÕîÅ•òÄ°§ÄÙÙÙÅïÿπ…Ω’—ï%ë‡§ÅëΩπîÄ¨ÙÅ5Ö—†πµÖ‡†¿∞ÅÕïúÄ¥Å5Ö—†π°Â¡Ω–°—Ö…ùï–π‡Ä¥Å¡ΩÃπ‡∞Å—Ö…ùï–πËÄ¥Å¡ΩÃπË§§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅïÿπ¡…Ωù…ïÕÃÄÙÅ—Ω—Ö∞Ä¯Ä¿Ä¸Å5Ö—†πµ•∏†ƒ¿¿∞Ä°ëΩπîÄºÅ—Ω—Ö∞§Ä®Äƒ¿¿§ÄËÄƒ¿¿Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅïÿπ¡…Ωù…ïÕÃÄÙÄƒ¿¿Ï4(ÄÄÄÄÄÄÄÅ—°•ÃπçΩµ¡±ï—ï]Ω…±ëŸïπ–†§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâ•πŸÖÕ•Ω∏à§ÅÏ4(ÄÄÄÄÄÅ•òÄ°Ö±•Ÿîπ±ïπù—†ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÅ•òÄ°ïÿπ›ÖŸîÄ¯ÙÅïÿπµÖ·]ÖŸïÃ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπçΩµ¡±ï—ï]Ω…±ëŸïπ–†§Ï4(ÄÄÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°ïÿππï·—]ÖŸï–ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅïÿππï·—]ÖŸï–ÄÙÅ—°•ÃππΩ‹Ä¨ÄÃÏ4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>¿Å]ï±±îÄëÌïÿπ›ÖŸïÙÅÖâùï›ï°…–ÑÅ•îÅªëç°Õ—îÅ]ï±±îÅ≠Ωµµ–ÉäôÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃππΩ‹Ä¯ÙÅïÿππï·—]ÖŸï–§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅïÿπ›ÖŸî¨¨Ï4(ÄÄÄÄÄÄÄÄÄÅïÿππï·—]ÖŸï–ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÄÄÅïÿπïπïµ•ïÃπ¡’Õ††∏∏π—°•ÃπÕ¡Ö›πŸïπ—πïµ•ïÃ†4(ÄÄÄÄÄÄÄÄÄÄÄÅïÿπÕ¡Ö›πQÂ¡î∞ÅïÿπÕ¡Ö›π9Öµî∞Åïÿπ‡∞ÅïÿπË∞ÄÃÄ¨Åïÿπ›ÖŸî∞Åïÿπ±ïŸï∞Ä¨Åïÿπ›ÖŸîÄ¥Äƒ∞Åïÿπ›ÖŸîÄÙÙÙÅïÿπµÖ·]ÖŸïÃ∞4(ÄÄÄÄÄÄÄÄÄÄ§§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπ—ΩÖÕ–°É¬~>¿Å]ï±±îÄëÌïÿπ›ÖŸïÙºëÌïÿπµÖ·]ÖŸïÕÙÅù…ï•ô–Åë•îÅïÕ—’πúÅÖ∏ÖÄ∞Äàçôôà‹—êà§Ï4(ÄÄÄÄÄÄÄÄÄÅ—°•ÃπÕΩ’πê†â°Ω…∏à§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙÅï±ÕîÅ•òÄ°ïÿπ≠•πêÄÙÙÙÄâçΩµâÖ–àÅÒÅïÿπ≠•πêÄÙÙÙÄâÕïÖÕΩπÖ∞à§ÅÏ4(ÄÄÄÄÄÅ•òÄ°Ö±•Ÿîπ±ïπù—†ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÄÄÅ—°•ÃπçΩµ¡±ï—ï]Ω…±ëŸïπ–†§Ï4(ÄÄÄÄÄÄÄÅ…ï—’…∏Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÅÙ4(ÄÄÄÅ—°•Ãπ…ïô…ïÕ°]Ω…±ëŸïπ—!’ê†§Ï4(ÄÅÙ4(4(ÄÄººÉäRäR ÅM—’ôîÄÿËÅ]•±ë±ïâï∏∞Å[Ÿùï∞∞ÅMç°•ôôî∞Å	≥ë——ï»ÉäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäRäR 4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ï]•±ë±•ôî°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄººÅM—’ôîÄƒ‹ËÅ1Öπë—•ï…îÅâ±ï•âï∏ÅÖ∏Å1ÖπêÉäLÅ≠ï•∏ÅIï†Åµï°»Å•¥ÅMïî∏4(ÄÄÄÅçΩπÕ–Åë…Â1ÖπêÄÙÄ°‡ËÅπ’µâï»∞ÅËËÅπ’µâï»§ÄÙ¯4(ÄÄÄÄÄÅ—ï……Ö•π!ï•ù°–°‡∞ÅË§Ä¯Ä¿∏–»ÄòòÅ—°•Ãπ›Ö—ï…1ïŸï±–°‡∞ÅË§ÄÙÙÙÅπ’±∞Ï4(ÄÄÄÅ±ï–Å›%ë‡ÄÙÄ¿Ï4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÑÅΩòÅ—°•Ãπ›•±ë±•ôî§ÅÏ4(ÄÄÄÄÄÅ›%ë‡¨¨Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÃÄÙÅÑπù…Ω’¿π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÅ•òÄ†°¡ΩÃπ‡µ¿π‡§®®»Ä¨Ä°¡ΩÃπËµ¿πË§®®»Ä¯Ä‘‘®‘‘ÄòòÄ°—°•Ãπô…ÖµîÄ¨Å›%ë‡§ÄîÄÃÄÑÙÙÄ¿§ÅçΩπ—•π’îÏÄººÅÿ‘∏Ã∏»4(ÄÄÄÄÄÅ•òÄ†°¡ΩÃπ‡Ä¥Å¿π‡§Ä®®Ä»Ä¨Ä°¡ΩÃπËÄ¥Å¿πË§Ä®®Ä»Ä¯Äƒƒ¿Ä®Äƒƒ¿§ÅçΩπ—•π’îÏÄººÅM—’ôîÄ»‘Å•Õ—ÖπËµÖ—î4(ÄÄÄÄÄÅçΩπÕ–Åë•Õ—A±ÖÂï»ÄÙÅ¡ΩÃπë•Õ—ÖπçïQº°¿§Ï4(ÄÄÄÄÄÅ±ï–ÅµΩŸ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÅ±ï–ÅÕ¡ïïêÄÙÅÑπ≠•πêÄÙÙÙÄâ°ÖÕîàÄ¸Ä–∏ÿÄËÅÑπ≠•πêÄÙÙÙÄâ…ï†àÄ¸ÄÃ∏‡ÄËÄ»∏ÿÏ4(ÄÄÄÄÄÅ•òÄ†Öë…Â1Öπê°¡ΩÃπ‡∞Å¡ΩÃπË§§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ%πÃÅ]ÖÕÕï»Åùï…Ö—ï∏Ä°±—Õ—ÖπêΩ±’ç°–§ËÅÖπÃÅªëç°Õ—îÅ—…Ωç≠ïπîÅUôï»4(ÄÄÄÄÄÄÄÅ±ï–ÅâïÕ–ËÅQ!IπYïç—Ω»ÃÅÅπ’±∞ÄÙÅπ’±∞Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÄƒ»ÄòòÄÖâïÕ–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖπúÄÙÄ°§ÄºÄƒ»§Ä®Å5Ö—†πA$Ä®Ä»Ï4(ÄÄÄÄÄÄÄÄÄÅôΩ»Ä°çΩπÕ–Å»ÅΩòÅl–∞Ä‡∞ÄƒÃ∞ÄƒÂt§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åç‡ÄÙÅ¡ΩÃπ‡Ä¨Å5Ö—†πÕ•∏°Öπú§Ä®Å»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçËÄÙÅ¡ΩÃπËÄ¨Å5Ö—†πçΩÃ°Öπú§Ä®Å»Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ë…Â1Öπê°ç‡∞ÅçË§§ÅÏÅâïÕ–ÄÙÅπï‹ÅQ!IπYïç—Ω»Ã°ç‡∞Ä¿∞ÅçË§ÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°âïÕ–§ÅÏÅÑπ—Ö…ùï–ÄÙÅâïÕ–ÏÅÑπ›Ö•—Uπ—•∞ÄÙÄ¿ÏÅµΩŸ•πúÄÙÅ—…’îÏÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°ë•Õ—A±ÖÂï»ÄÄ‰ÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ±’ç°–ÅŸΩ»Åëï¥ÅM¡•ï±ï»ÉäLÅÖâï»Åπ•ç°–Å•πÃÅ]ÖÕÕï»ËÅI•ç°—’πúÅë…ï°ï∏∞4(ÄÄÄÄÄÄÄÄººÅâ•ÃÅëÖÃÅ±’ç°—È•ï∞Å—…Ωç≠ï∏Å•Õ–∏4(ÄÄÄÄÄÄÄÅçΩπÕ–ÅÖ›Ö‰ÄÙÅ¡ΩÃπç±Ωπî†§πÕ’à°¿§πÕï—d†¿§ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÅ±ï–Åô±ïîÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°Ö›Ö‰πç±Ωπî†§πµ’±—•¡±ÂMçÖ±Ö»†ƒ‡§§Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄƒÏÅ§ÄÙÄ‡ÄòòÄÖë…Â1Öπê°ô±ïîπ‡∞Åô±ïîπË§ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÖπúÄÙÄ°§ÄîÄ»ÄÙÙÙÄ¿Ä¸Ä¥ƒÄËÄƒ§Ä®Å5Ö—†πçï•∞°§ÄºÄ»§Ä®Ä¿∏‘‘Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçΩÃÄÙÅ5Ö—†πçΩÃ°Öπú§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•∏ÄÙÅ5Ö—†πÕ•∏°Öπú§Ï4(ÄÄÄÄÄÄÄÄÄÅô±ïîÄÙÅ¡ΩÃπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†4(ÄÄÄÄÄÄÄÄÄÄÄÅÖ›Ö‰π‡Ä®ÅçΩÃÄ¥ÅÖ›Ö‰πËÄ®ÅÕ•∏∞Ä¿∞ÅÖ›Ö‰π‡Ä®ÅÕ•∏Ä¨ÅÖ›Ö‰πËÄ®ÅçΩÃ∞4(ÄÄÄÄÄÄÄÄÄÄ§πµ’±—•¡±ÂMçÖ±Ö»†ƒ‡§§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÑπ—Ö…ùï–ÄÙÅô±ïîÏ4(ÄÄÄÄÄÄÄÅÑπ›Ö•—Uπ—•∞ÄÙÄ¿Ï4(ÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅ—…’îÏ4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°—°•ÃππΩ‹ÄÅÑπ›Ö•—Uπ—•∞§ÅÏ4(ÄÄÄÄÄÄÄÄººÅ…ÖÕï∏ÄºÅI’°ï∏4(ÄÄÄÄÄÄÄÅ•òÄ°Ñπ°ïÖê§ÅÑπ°ïÖêπ…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πµÖ‡†¿∞Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏‹Ä¨ÅÑπ¡°ÖÕî§§Ä®Ä¿∏‹‘Ï4(ÄÄÄÄÄÅÙÅï±ÕîÅ•òÄ°¡ΩÃπë•Õ—ÖπçïQº°Ñπ—Ö…ùï–§ÄÄƒ∏ÿÅÒÄÖë…Â1Öπê°Ñπ—Ö…ùï–π‡∞ÅÑπ—Ö…ùï–πË§§ÅÏ4(ÄÄÄÄÄÄÄÅÑπ›Ö•—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨ÄÃÄ¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä‹Ï4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÄƒ¿ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅçÖπêÄÙÅÑπ°Ωµîπç±Ωπî†§πÖëê°πï‹ÅQ!IπYïç—Ω»Ã†°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Ä––∞Ä¿∞Ä°5Ö—†π…ÖπëΩ¥†§Ä¥Ä¿∏‘§Ä®Ä––§§Ï4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ë…Â1Öπê°çÖπêπ‡∞ÅçÖπêπË§§ÅÏÅÑπ—Ö…ùï–ÄÙÅçÖπêÏÅâ…ïÖ¨ÏÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅ—…’îÏ4(ÄÄÄÄÄÄÄÅÕ¡ïïêÄ®ÙÄ¿∏–‘Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ•òÄ°µΩŸ•πú§ÅÏ4(ÄÄÄÄÄÄÄÅçΩπÕ–Åë•»ÄÙÅÑπ—Ö…ùï–πç±Ωπî†§πÕ’à°¡ΩÃ§πÕï—d†¿§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°ë•»π±ïπù—°Mƒ†§Ä¯Ä¿∏¿ƒ§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅë•»ππΩ…µÖ±•Èî†§Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Åπ‡ÄÙÅ¡ΩÃπ‡Ä¨Åë•»π‡Ä®ÅÕ¡ïïêÄ®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅπËÄÙÅ¡ΩÃπËÄ¨Åë•»πËÄ®ÅÕ¡ïïêÄ®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÄººÅMç°…•—–Å•πÃÅ—•ïôîÅ]ÖÕÕï»ÅŸï…›ï•ùï…∏ËÅÖ¥ÅUôï»Åïπ—±ÖπúÅÖ’Õ›ï•ç°ï∏4(ÄÄÄÄÄÄÄÄÄÅ•òÄ°ë…Â1Öπê°π‡∞ÅπË§ÅÒÄÖë…Â1Öπê°¡ΩÃπ‡∞Å¡ΩÃπË§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‡ÄÙÅπ‡Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπËÄÙÅπËÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅÑπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°ë•»π‡∞Åë•»πË§Ï4(ÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ•ëîÄÙÅπï‹ÅQ!IπYïç—Ω»Ã†µë•»πË∞Ä¿∞Åë•»π‡§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕ‡ÄÙÅ¡ΩÃπ‡Ä¨ÅÕ•ëîπ‡Ä®ÅÕ¡ïïêÄ®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅçΩπÕ–ÅÕËÄÙÅ¡ΩÃπËÄ¨ÅÕ•ëîπËÄ®ÅÕ¡ïïêÄ®Åë–Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅ•òÄ°ë…Â1Öπê°Õ‡∞ÅÕË§§ÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπ‡ÄÙÅÕ‡Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅ¡ΩÃπËÄÙÅÕËÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÑπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»°Õ•ëîπ‡∞ÅÕ•ëîπË§Ï4(ÄÄÄÄÄÄÄÄÄÄÄÅÙÅï±ÕîÅÏ4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅÑπ›Ö•—Uπ—•∞ÄÙÅ—°•ÃππΩ‹Ä¨Äƒ∏‘Ï4(ÄÄÄÄÄÄÄÄÄÄÄÄÄÅµΩŸ•πúÄÙÅôÖ±ÕîÏ4(ÄÄÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÄÄÅ•òÄ°Ñπ°ïÖê§ÅÑπ°ïÖêπ…Ω—Ö—•Ω∏π‡Ä®ÙÄ¿∏‰Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅçΩπÕ–Å°Ω¿ÄÙÅÑπ≠•πêÄÙÙÙÄâ°ÖÕîàÄòòÅµΩŸ•πúÄ¸Å5Ö—†πÖâÃ°5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä‰Ä¨ÅÑπ¡°ÖÕî§§Ä®Ä¿∏Ã»ÄËÄ¿Ï4(ÄÄÄÄÄÅ¡ΩÃπ‰ÄÙÅ—°•Ãπù…Ω’πë!ï•ù°—–°¡ΩÃπ‡∞Å¡ΩÃπË∞Å¡ΩÃπ‰§Ä¨Å°Ω¿Ï4(ÄÄÄÄÄÅÑπ±ïùÃπôΩ…Öç††°±ïú∞Å§§ÄÙ¯ÅÏ4(ÄÄÄÄÄÄÄÅ±ïúπ…Ω—Ö—•Ω∏π‡ÄÙÅµΩŸ•πúÄ¸Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä‡Ä¨ÅÑπ¡°ÖÕîÄ¨Ä°§ÄîÄ»§Ä®Å5Ö—†πA$§Ä®Ä¿∏‘‘ÄËÅ±ïúπ…Ω—Ö—•Ω∏π‡Ä®Ä¿∏‡‘Ï4(ÄÄÄÄÄÅÙ§Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅàÅΩòÅ—°•Ãπâ•…ëÃ§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÑÄÙÅ—°•ÃππΩ‹Ä®ÅàπÕ¡ïïêÄ¨Åàπ¡°ÖÕîÏ4(ÄÄÄÄÄÅçΩπÕ–Å‡ÄÙÅàπç‡Ä¨Å5Ö—†πçΩÃ°Ñ§Ä®Åàπ»Ï4(ÄÄÄÄÄÅçΩπÕ–ÅËÄÙÅàπçËÄ¨Å5Ö—†πÕ•∏°Ñ§Ä®Åàπ»Ï4(ÄÄÄÄÄÅàπù…Ω’¿π¡ΩÕ•—•Ω∏πÕï–°‡∞Åàπ†Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏‰Ä¨Åàπ¡°ÖÕî§Ä®Äƒ∏ÿ∞ÅË§Ï4(ÄÄÄÄÄÅàπù…Ω’¿π…Ω—Ö—•Ω∏π‰ÄÙÅ5Ö—†πÖ—Ö∏»†µ5Ö—†πÕ•∏°Ñ§∞Å5Ö—†πçΩÃ°Ñ§§Ä¨Å5Ö—†πA$ÄºÄ»Ï4(ÄÄÄÄÄÅçΩπÕ–Åô±Ö¿ÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä‰Ä¨Åàπ¡°ÖÕîÄ®ÄÃ§Ä®Ä¿∏ÿ‘Ï4(ÄÄÄÄÄÅàπ›•πùHπ…Ω—Ö—•Ω∏πËÄÙÅô±Ö¿Ï4(ÄÄÄÄÄÅàπ›•πù0π…Ω—Ö—•Ω∏πËÄÙÅô±Ö¿Ï4(ÄÄÄÅÙ4(ÄÄÄÅôΩ»Ä°çΩπÕ–ÅÕ°•¿ÅΩòÅ—°•ÃπÕ°•¡Ã§ÅÏ4(ÄÄÄÄÄÅÕ°•¿πù…Ω’¿π¡ΩÕ•—•Ω∏π‰ÄÙÅÕ°•¿πâÖÕïdÄ¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏‘‘Ä¨ÅÕ°•¿π¡°ÖÕî§Ä®Ä¿∏ƒ–Ï4(ÄÄÄÄÄÅÕ°•¿πù…Ω’¿π…Ω—Ö—•Ω∏πËÄÙÅ5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏–‘Ä¨ÅÕ°•¿π¡°ÖÕî§Ä®Ä¿∏¿»»Ï4(ÄÄÄÄÄÅÕ°•¿πù…Ω’¿π…Ω—Ö—•Ω∏π‡ÄÙÅ5Ö—†πçΩÃ°—°•ÃππΩ‹Ä®Ä¿∏Ã‡Ä¨ÅÕ°•¿π¡°ÖÕî§Ä®Ä¿∏¿ƒÿÏ4(ÄÄÄÅÙ4(ÄÄÄÅ•òÄ°—°•Ãπ±ïÖôÖ±∞ÄòòÅ—°•Ãπ±ïÖôÖ±∞πŸ•Õ•â±î§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπ±ïÖôÖ±∞π¡ΩÕ•—•Ω∏πÕï–°¿π‡∞Å¿π‰∞Å¿πË§Ï4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÕ——»ÄÙÅ—°•Ãπ±ïÖôÖ±∞πùïΩµï—…‰πÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÏ4(ÄÄÄÄÄÅôΩ»Ä°±ï–Å§ÄÙÄ¿ÏÅ§ÄÅ¡ΩÕ——»πçΩ’π–ÏÅ§¨¨§ÅÏ4(ÄÄÄÄÄÄÄÅ±ï–Å‰ÄÙÅ¡ΩÕ——»πùï—d°§§Ä¥Åë–Ä®Ä†¿∏‹Ä¨Ä°§ÄîÄ‘§Ä®Ä¿∏ƒÿ§Ï4(ÄÄÄÄÄÄÄÅ•òÄ°‰ÄÄ¿§Å‰ÄÙÄƒÿÏ4(ÄÄÄÄÄÄÄÅ¡ΩÕ——»πÕï—d°§∞Å‰§Ï4(ÄÄÄÄÄÄÄÅ¡ΩÕ——»πÕï—`°§∞Å¡ΩÕ——»πùï—`°§§Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Äƒ∏ÃÄ¨Å§§Ä®Åë–Ä®Ä¿∏‡§Ï4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ¡ΩÕ——»ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄ‘»ËÅMç°Ω…πÕ—ï•π…Ö’ç†ÅÕ—ï•ù–Å’πêÅë…•ô—ï–Åµ•–Åëï¥Å]•πê4(ÄÄÄÅ•òÄ°—°•Ãπç°•µπïÂMµΩ≠îÄòòÅ—°•Ãπô…ÖµîÄîÄ»ÄÙÙÙÄ¿§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–Å¡ΩÕ——»ÄÙÅ—°•Ãπç°•µπïÂMµΩ≠îπùïΩµï—…‰πÖ——…•â’—ïÃπ¡ΩÕ•—•Ω∏ÅÖÃÅQ!Iπ	’ôôï…——…•â’—îÏ4(ÄÄÄÄÄÅ±ï–Å•ë‡ÄÙÄ¿Ï4(ÄÄÄÄÄÅôΩ»Ä°çΩπÕ–ÅâÖÕîÅΩòÅ—°•Ãπç°•µπïÂMµΩ≠ï	ÖÕî§ÅÏ4(ÄÄÄÄÄÄÄÅôΩ»Ä°±ï–Å¨ÄÙÄ¿ÏÅ¨ÄÄÃÏÅ¨¨¨§ÅÏ4(ÄÄÄÄÄÄÄÄÄÅçΩπÕ–Å–ÄÙÄ°—°•ÃππΩ‹Ä®Ä¿∏¿‹Ä¨ÅâÖÕîπ¡°ÖÕîÄ¨Å¨ÄºÄÃ§ÄîÄƒÏ4(ÄÄÄÄÄÄÄÄÄÅ¡ΩÕ——»πÕï—aeh†4(ÄÄÄÄÄÄÄÄÄÄÄÅ•ë‡¨¨∞4(ÄÄÄÄÄÄÄÄÄÄÄÅâÖÕîπ‡Ä¨Å–Ä®Ä‘∏‘Ä¨Å5Ö—†πÕ•∏°—°•ÃππΩ‹Ä®Ä¿∏ÿÄ¨ÅâÖÕîπ¡°ÖÕîÄ®Ä‰Ä¨Å¨§Ä®Ä¿∏‘∞4(ÄÄÄÄÄÄÄÄÄÄÄÅâÖÕîπ‰Ä¨Å–Ä®Ä‹∏‘∞4(ÄÄÄÄÄÄÄÄÄÄÄÅâÖÕîπËÄ¨Å–Ä®Äƒ∏‡∞4(ÄÄÄÄÄÄÄÄÄÄ§Ï4(ÄÄÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅÙ4(ÄÄÄÄÄÅ¡ΩÕ——»ππïïëÕU¡ëÖ—îÄÙÅ—…’îÏ4(ÄÄÄÄÄÅ—°•Ãπç°•µπïÂMµΩ≠îπŸ•Õ•â±îÄÙÄÖ—°•Ãπïë•—Ω…ç—•ŸîÄòòÄÖ—°•Ãπµïπ’5ΩëîÄòòÄÖ—°•Ãπ¡…ïŸ•ï›5Ωëî4(ÄÄÄÄÄÄÄÄòòÄÖ—°•Ãπ•π’πùïΩ∏ÄòòÄÖ—°•Ãπ•πIÖ•êÄòòÄÖ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÄòòÄÖ—°•Ãπ•π’•±ë!Ö±∞4(ÄÄÄÄÄÄÄÄòòÄÖ—°•Ãπ•πUπëï…ù…Ω’πë•—‰Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅÿ‘∏»∏ƒËÅMç°µï——ï…±•πùîÅïπ—ôï…π–Ä°-Ωπôï——§∞ÅIΩππ‰§∏4(ÄÅÙ4(4(ÄÅ¡…•ŸÖ—îÅ’¡ëÖ—ïµâ•ïπ–°ë–ËÅπ’µâï»§ÅÏ4(ÄÄÄÄººÅM•µ’±•ï…—îÅ5•—Õ¡•ï±ï»µ°Ö—πÖç°…•ç°—ï∏4(ÄÄÄÅ—°•Ãπç°Ö—Q•µï»Ä¥ÙÅë–Ï4(ÄÄÄÅ•òÄ°—°•Ãπç°Ö—Q•µï»ÄÙÄ¿ÄòòÄÖ—°•Ãπµïπ’5Ωëî§ÅÏ4(ÄÄÄÄÄÅ—°•Ãπç°Ö—Q•µï»ÄÙÄƒÿÄ¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä»»Ï4(ÄÄÄÄÄÅçΩπÕ–Å±•πïÃËÅmÕ—…•πú∞ÅÕ—…•πùumtÄÙÅl4(ÄÄÄÄÄÄÄÅlâ-Öï±•—†à∞ÄâM’ç°îÅ…’¡¡îÅõÒ…ÃÅ…ÖàÅŸΩ∏Å-Ö…Ö—†∞Åâ•∏ÅQÖπ¨Ñât∞4(ÄÄÄÄÄÄÄÅlâ9Â·Ö…Ñà∞Äâ•îÅYï…ëΩ…âïπï∏Å•∏Åëï∏ÅI’•πï∏Åë…Ω¡¡ï∏Å…•ç°—•úÅù’–Å°ï’—î∏ât∞4(ÄÄÄÄÄÄÄÅlâM—’…µâÖ…–à∞ÄâYï…≠Ö’ôîÅ•ÕïπâÖ……ï∏ÅÖ¥Å5Ö…≠–∞ÅôÖ•…îÅA…ï•ÕîÑât∞4(ÄÄÄÄÄÄÄÅlâ±Ω›ï∏à∞Äâ!Ö–Å©ïµÖπêÅΩ…Ö—†ÅÕç°Ω∏Åùï±ïù–¸Åï»Å°Ö’–ÅÕºÅ…ï•∏Éäòât∞4(ÄÄÄÄÄÄÄÅlâΩ…πôï±Ãà∞ÄâïÕ—’πúÅM—’…µ›Öç°–Å›•…êÅ°ï’—îÅôÖ±±ï∏∞ÅM—’…µ≠±•πùîÅŸΩ…Ö∏Ñât∞4(ÄÄÄÄÄÄÄÅlâ5•…Öâï∞à∞ÄâQ•¡¿ËÅ5•–Å`Å›ïç°Õï±–Å•°»Åë•îÅ]Öôôî∞Å’Õ›ï•ç°ï∏Åµ•–Å1ïï…—ÖÕ—î∏ât∞4(ÄÄÄÄÄÄÄÅlâ-Öï±•—†à∞ÄâÅÖ∏ÅÖ±±îÅâï•¥Åïâ•ï—Õ≠…•ïúÅùïÕ—ï…∏Ñât∞4(ÄÄÄÄÄÄÄÅlâ9Â·Ö…Ñà∞Äâ…ΩÕ—£Ÿ°±îÅÖ’òÅMç°›ï»Å•Õ–Åâ…’—Ö∞ÉäLÅI’πï∏Åπ•ç°–ÅŸï…ùïÕÕï∏Ñât∞4(ÄÄÄÄÄÄÄÅlâM—’…µâÖ…–à∞Äâ◊}ïπ¡ΩÕ—ï∏µI’Õ†Åù±ï•ç†¸Å]ïÕ——Ω»ÅÈ’ï…Õ–Åï•ππï°µï∏Ñât∞4(ÄÄÄÄÄÄÄÅlâ±Ω›ï∏à∞Äâ]ï±—âΩÕÃÅ!…•µπ•»Å•Õ–Å•∏Åëï»Å…ΩÕ—µÖ…¨ÅÈ’ÀÒç¨Ñât∞4(ÄÄÄÄÄÄÄÅlâ9Â·Ö…Ñà∞ÄâM•±âï…ô•Õç°îÅÖ¥ÅM—•±±ÕïîÅùïâï∏ÅΩ…ëïπ—±•ç†ÅΩ±ê∏ât∞4(ÄÄÄÄÄÄÄÅlâ5•…Öâï∞à∞ÄâMÖ±È°Öôï∏Å•Õ–Å›’πëï…Õç£Ÿ∏ÉäLÅMç°•ôôî∞Å7Ÿ›ï∏Å’πêÅëï»ÅâïÕ—îÅ•Õç°µÖ…≠–Ñât∞4(ÄÄÄÄÄÄÄÅlâ-Öï±•—†à∞Äâ!ÖàÅµ•»Åï•πï∏ÅMç°•µµï∞Å•¥ÅM—Ö±∞ÅŸΩ∏ÅMÖ±È°Öôï∏Åùï≠Ö’ô–∏ÅÖ±Ω¡¿Åµ•–ÅM°•ô–Ñât∞4(ÄÄÄÄÄÄÄÅlâM—’…µâÖ…–à∞Äâ]ï±–µŸïπ–Å•∏ÅM—’…µâ±•ç¨ÑÅ±±îÅ°•∏∞ÅïÃÅù•â–Å	ï±Ω°π’πúÑât∞4(ÄÄÄÄÄÄÄÅlâ±Ω›ï∏à∞Äâ•îÅIï°îÅ•¥ÅÀÒπ›Ö±êÅÕ•πêÅÕºÅÈ’—…Ö’±•ç†ÉäòÅôÖÕ–∏ât∞4(ÄÄÄÄÄÅtÏ4(ÄÄÄÄÄÅçΩπÕ–Åmô…Ω¥∞Å—ï·—tÄÙÅ±•πïÕm5Ö—†πô±ΩΩ»°5Ö—†π…ÖπëΩ¥†§Ä®Å±•πïÃπ±ïπù—†•tÄ¸¸Å±•πïÕl¡tÑÏ4(ÄÄÄÄÄÅ—°•Ãπ°ΩΩ≠Ãπç°Ö–°ô…Ω¥∞Å—ï·–∞Äâ]ï±–à§Ï4(ÄÄÄÅÙ4(ÄÄÄÄººÅM—’ôîÄÿËÅUµùïâ’πùÕùïÀë’Õç°îÅ©îÅiΩπîΩ]ï——ï»Ä°]•πê∞Å]ÖÕÕï»∞ÅM—Öë–§4(ÄÄÄÅ•òÄ°—°•ÃπÖµâ•ïπ—Ö•∏ÄòòÅ—°•ÃπÖµâ•ïπ—•±—ï»ÄòòÅ—°•ÃπÖ’ë•º§ÅÏ4(ÄÄÄÄÄÅçΩπÕ–ÅÕï–ÄÙÅ—°•ÃπÕ—Ö—îπÕï——•πùÃÏ4(ÄÄÄÄÄÅçΩπÕ–Å¿ÄÙÅ—°•Ãπ¡±ÖÂï»π¡ΩÕ•—•Ω∏Ï4(ÄÄÄÄÄÅçΩπÕ–ÅπïÖ…]Ö—ï»ÄÙÅ¿πËÄ¯Ä‰»Ä®Å]=I1}M1ÅÒÅ5Ö—†π°Â¡Ω–°¿π‡Ä¨Å\†Ã–§∞Å¿πËÄ¨Å\†–»§§ÄÄÃ–Ä®Å]=I1}M1ÅÒÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âMÖ±È°Öôï∏à§Ï4(ÄÄÄÄÄÅçΩπÕ–Å•π•—‰ÄÙÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†â…Ö’›Öç°–à§ÅÒÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âMÖ±È°Öôï∏à§ÅÒÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âÀÒπÖ‘à§Ï4(ÄÄÄÄÄÅçΩπÕ–ÅÕ—Ω…¥ÄÙÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâM—’…¥àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâIïùï∏àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâï›•——ï»àÅÒÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâMç°πïïÕ—’…¥àÏ4(ÄÄÄÄÄÅ±ï–Å—Ö…ùï–ÄÙÄ¿∏¿ƒ»Ï4(ÄÄÄÄÄÅ±ï–Åô…ïƒÄÙÄÃ‡¿Ï4(ÄÄÄÄÄÅ•òÄ°Õ—Ω…¥§ÅÏÅ—Ö…ùï–ÄÙÄ¿∏¿‹‘ÏÅô…ïƒÄÙÄ‹¿¿ÏÅÙ4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°πïÖ…]Ö—ï»§ÅÏÅ—Ö…ùï–ÄÙÄ¿∏¿‘ÏÅô…ïƒÄÙÄ‘»¿ÏÅÙ4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°•π•—‰§ÅÏÅ—Ö…ùï–ÄÙÄ¿∏¿ÃÏÅô…ïƒÄÙÄÃ¿¿ÏÅÙ4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†â…ΩÕ—µÖ…¨à§ÅÒÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†â]•πë£Ÿ°îà§§ÅÏÅ—Ö…ùï–ÄÙÄ¿∏¿–‘ÏÅô…ïƒÄÙÄÿ»¿ÏÅÙ4(ÄÄÄÄÄÅ•òÄ°—°•Ãπµïπ’5ΩëîÅÒÅ—°•Ãπ•π’πùïΩ∏ÅÒÅ—°•Ãπ•πIÖ•êÅÒÅ—°•Ãπ•π!Ω’Õï%πÕ—ÖπçîÅÒÅ—°•Ãπ•π’•±ë!Ö±∞ÅÒÅÕï–πµ’—ïê§Å—Ö…ùï–ÄÙÄ¿Ï4(ÄÄÄÄÄÅ—Ö…ùï–Ä®ÙÅÕï–πÕΩ’πëYΩ±’µîÏ4(ÄÄÄÄÄÅçΩπÕ–ÅúÄÙÅ—°•ÃπÖµâ•ïπ—Ö•∏πùÖ•∏Ï4(ÄÄÄÄÄÅúπŸÖ±’îÄ¨ÙÄ°—Ö…ùï–Ä¥ÅúπŸÖ±’î§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äƒ∏‘§Ï4(ÄÄÄÄÄÅ—°•ÃπÖµâ•ïπ—•±—ï»πô…ï≈’ïπç‰πŸÖ±’îÄ¨ÙÄ°ô…ïƒÄ¥Å—°•ÃπÖµâ•ïπ—•±—ï»πô…ï≈’ïπç‰πŸÖ±’î§Ä®Å5Ö—†πµ•∏†ƒ∞Åë–Ä®Äƒ∏‘§Ï4(ÄÄÄÅÙ4(ÄÄÄÅ—°•ÃπÖµâ•ïπ—Q•µï»Ä¥ÙÅë–Ï4(ÄÄÄÅ•òÄ°—°•ÃπÖµâ•ïπ—Q•µï»ÄÙÄ¿§ÅÏ4(ÄÄÄÄÄÅ—°•ÃπÖµâ•ïπ—Q•µï»ÄÙÄ‘Ä¨Å5Ö—†π…ÖπëΩ¥†§Ä®Ä‰Ï4(ÄÄÄÄÄÅçΩπÕ–ÅëÖ‰ÄÙÅ—°•Ãπç±Ωç¨Ä¯ÄÿÄòòÅ—°•Ãπç±Ωç¨ÄÄƒ‰Ï4(ÄÄÄÄÄÅ•òÄ°—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âMÖ±È°Öôï∏à§ÄòòÅëÖ‰§Å—°•ÃπÕΩ’πê†âù’±∞à§Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ°ëÖ‰ÄòòÅ—°•Ãπ›ïÖ—°ï»ÄÙÙÙÄâ-±Ö»à§Å—°•ÃπÕΩ’πê†ââ•…êà§Ï4(ÄÄÄÄÄÅï±ÕîÅ•òÄ†ÖëÖ‰ÄòòÄ°—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†âÀÒπ›Ö±êà§ÅÒÅ—°•ÃπÈΩπï9Öµîπ•πç±’ëïÃ†â]•±ëπ•Ãà§§§Å—°•ÃπÕΩ’πê†â›Ω±òà§Ï4(ÄÄÄÅÙ4(ÄÅÙ4)Ù4