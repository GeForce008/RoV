// ─────────────────────────────────────────────────────────────────────────────
// Auralis — Spielzustand, Datenkataloge und reine Spiellogik.
// Waffen sind als Daten definiert (WEAPONS): alle 14 Waffenarten mit je zwei
// Skilltrees, drei aktiven Fähigkeiten und eigenem Statuseffekt (Stufe 2).
// ─────────────────────────────────────────────────────────────────────────────

/** Stufe 30: Welt 1,7x linear vergrößert (Fläche ~2,9x). Alle Orts-/
 *  Zielkoordinaten in den Datensätzen unten sind in der alten Welt
 *  (780 m) notiert und werden zentral skaliert exportiert; die Engine
 *  baut in alten Koordinaten und skaliert danach die Szene (s. engine.ts).
 *  Instanz-Koordinaten (Dungeon/Haus/Vorschau, x~4000) nie skalieren.
 *  Stufe 54/55: Nordlande (Königssteppe) + Ostlande (Smaragdlande) sind
 *  echte neue Länder in Rohkoordinaten (Nord z bis −770, Ost x bis 940);
 *  die Instanzen sind dafür von x~1500 auf x~4000 gerückt. */
import { sanitizeDiscoveryCells, seedDiscoveryCells } from "./karte";

export const WORLD_SCALE = 1.7;
export const scaleXZ = <T extends { x: number; z: number }>(list: T[]): T[] =>
  list.map((e) => ({ ...e, x: e.x * WORLD_SCALE, z: e.z * WORLD_SCALE }));

export type FactionId = "sonnenbund" | "nachtwacht" | "sturmklinge";
export type WeaponId =
  | "schwert"
  | "grossschwert"
  | "axt"
  | "zweihandaxt"
  | "hammer"
  | "speer"
  | "rapier"
  | "bogen"
  | "muskete"
  | "donnerbuechse"
  | "feuerstab"
  | "lebensstab"
  | "eisstulpen"
  | "leerenhandschuh";

/** Statuseffekte im Kampf (Stufe 2). */
export type StatusId = "burn" | "bleed" | "poison" | "slow" | "stun";

export const STATUS_INFO: Record<StatusId, { name: string; color: string; desc: string }> = {
  burn: { name: "Brennen", color: "#ff7043", desc: "Feuerschaden über Zeit" },
  bleed: { name: "Blutung", color: "#e53935", desc: "Blutungsschaden über Zeit" },
  poison: { name: "Gift", color: "#9ccc65", desc: "Giftschaden über Zeit" },
  slow: { name: "Verlangsamt", color: "#81d4fa", desc: "Bewegungstempo stark verringert" },
  stun: { name: "Betäubt", color: "#ffe082", desc: "Kann sich kurz nicht bewegen oder angreifen" },
};
export type AttrId = "str" | "dex" | "int" | "foc" | "con";
export type SlotId =
  | "kopf"
  | "brust"
  | "haende"
  | "beine"
  | "fuesse"
  | "ring"
  | "amulett";

export interface GearItem {
  id: string;
  name: string;
  slot: SlotId;
  rarity: number; // 0 gewöhnlich … 4 legendär
  score: number; // Ausrüstungswert
  attr: AttrId;
  bonus: number;
  perk: string;
  /** Stufe 5: Umbral-Aufwertungsstufe (0 = nicht aufgewertet). */
  upgradeLevel?: number;
  /** Stufe 8: Ausrüstungs-Set (ID aus GEAR_SETS), Bonus ab 2/4 Teilen. */
  setId?: string;
  /** Stufe 12: Signatur des Handwerkers (Name des Herstellers). */
  maker?: string;
  /** Stufe 12: Qualitätsstufe beim Herstellen (Handarbeit … Meisterwerk). */
  craftQuality?: string;
}

/** Stufe 4: Kauf-/Verkaufsauftrag an der Handelsstation. */
export interface MarketOrder {
  id: string;
  kind: "buy" | "sell";
  item: string;
  qty: number;
  /** Preis pro Stück in Gold. */
  price: number;
  createdAt: number;
}

/** Stufe 4: ein im Haus platziertes Möbelstück (Position im Innenraum). */
export interface PlacedFurniture {
  id: string;
  /** Möbeltyp aus FURNITURE (oder "trophaee"). */
  type: string;
  /** Lokale Koordinaten im Innenraum (-15…15 / -11…11). */
  x: number;
  z: number;
  /** Drehung in Grad (0/90/180/270). */
  rot: number;
}

/** Stufe 5: Gildenmitglied. Bis zum Server-Backend sind Mitspieler simuliert. */
export interface GuildMember {
  name: string;
  role: "Anführer" | "Offizier" | "Mitglied";
  level: number;
  simulated: boolean;
  activity: string;
}

export interface ObjectiveProgress {
  progress: number;
  claimed: boolean;
  /** Tages-/Wochen-/Saison-Schlüssel für wiederholbare Ziele. */
  periodKey: string;
}

export interface GameState {
  version: 2; // Stufe 30: Welt 1,7x – alte Saves (v1) werden in normalizeState migriert
  id: string;
  name: string;
  gender: "m" | "w";
  skin: number;
  hair: number;
  hairColor: number;
  faceShape: number; // 0 oval, 1 kantig, 2 rund, 3 schmal
  eyeColor: number;
  beard: number; // 0 keiner, 1 kurz, 2 voll, 3 Ziegenbart
  build: number; // 0 schlank, 1 athletisch, 2 kräftig
  heightScale: number; // 0.92–1.08
  marking: number; // 0 keine, 1 Narbe, 2 Tattoo
  outfit: number; // Start-Outfit/Rüstungsfarbe
  faction: FactionId;
  level: number;
  xp: number;
  gold: number;
  factionTokens: number;
  factionRep: number;
  pvp: boolean;
  attrs: Record<AttrId, number>;
  attrPoints: number;
  hp: number;
  mana: number;
  weapons: Record<WeaponId, { xp: number; level: number }>;
  weaponSkills: Record<WeaponId, string[]>;
  /** Waffen im Besitz (Startwaffen, Markt, Crafting, Beute). */
  ownedWeapons: WeaponId[];
  activeWeapon: WeaponId;
  secondaryWeapon: WeaponId;
  inventory: Record<string, number>;
  gear: GearItem[];
  equipped: Partial<Record<SlotId, string>>;
  professions: Record<string, { xp: number; level: number }>;
  quests: Record<string, { progress: number; claimed: boolean; periodKey?: string }>;
  pos: { x: number; z: number };
  shrines: string[];
  /** Stufe 43/46 (großes Update): Gasthaus als Respawn-Punkt (INNS-ID, "" = nächster Schrein). */
  innRespawn: string;
  /** Stufe 43/46: Eigenes Haus auf Minimap + Weltkarte markiert. */
  houseMarked: boolean;
  /** Stufe 43/46: Letzter Haus-Teleport (ms, 2 Std. Abklingzeit). */
  houseTeleportAt: number;
  /** Stufe 43/46: Letzter Gasthaus-Teleport (ms, 1 Std. Abklingzeit). */
  innTeleportAt: number;
  /** Stufe 41: aufgedeckte Karten-Zellen (Fog of War), pro Charakter. */
  discoveredCells: string[];
  /** Stufe 41: entdeckte Orte (POI-IDs), pro Charakter. */
  discoveredPois: string[];
  house: boolean;
  /** Haustür offen (Besucher dürfen später im Multiplayer hinein) oder geschlossen. */
  houseOpen: boolean;
  /** Minimap-Zoomstufe 0 (weit) … 4 (nah), wird gemerkt. */
  minimapZoom: number;
  furniture: number;
  /** Stufe 4: Werkzeugstufe je Sammelberuf (0 = Starter … 3 = Meister). */
  tools: Record<string, number>;
  /** Stufe 4: offene Kauf-/Verkaufsaufträge an der Handelsstation. */
  marketOrders: MarketOrder[];
  /** Stufe 4: regionale Lagerhäuser (Stadt-ID → Item → Menge). */
  storage: Record<string, Record<string, number>>;
  /** Stufe 4: Lagertruhe im eigenen Haus. */
  houseChest: Record<string, number>;
  /** Stufe 4: gekaufte Häuser (IDs aus HOUSES), aktives Haus = Innenraum. */
  ownedHouses: string[];
  activeHouse: string;
  /**
   * Stufe 42/46 (großes Update): Ausbaustufe von Haus UND Hauslager
   * zusammen (1–4, 0 = kein Haus). Größer = mehr Lagerplätze + mehr
   * Lagergewicht, Ausbau kostet stark steigend Gold.
   */
  houseStage: number;
  /** Stufe 4: frei platzierte Möbel/Trophäen im Innenraum (gespeichert). */
  placedFurniture: PlacedFurniture[];
  /** Stufe 4: Steuern/Unterhalt bezahlt bis (Zeitstempel ms). */
  houseTaxPaidUntil: number;
  /** Stufe 4: Wirtschafts-Statistik. */
  goldEarned: number;
  goldSpent: number;
  feesPaid: number;
  tradesDone: number;
  /** Stufe 4: simulierte Hausbesucher (nur bei offener Tür, ehrlich gekennzeichnet). */
  houseVisitors: number;
  /** Stufe 4: angenommene simulierte Spieler-Angebote (Tages-Schlüssel). */
  simTradesDone: string[];
  guild: string;
  territory: string; // Fraktion, die die Festung hält
  kills: number;
  gathered: number;
  crafted: number;
  deaths: number;
  bossKills: number;
  dungeonClears: number;
  /** Stufe 3: Abschlüsse je Dungeon (karath/frosthoehle/moorruine). */
  dungeonClearsById: Record<string, number>;
  /** Stufe 3: Siege je Weltboss. */
  worldBossKills: Record<string, number>;
  /** Stufe 3: PvP-Statistiken (Gegner sind simuliert, bis das Backend kommt). */
  pvpKills: number;
  pvpDeaths: number;
  duelWins: number;
  duelLosses: number;
  warWins: number;
  outpostWins: number;
  outpostLosses: number;
  pvpRating: number;
  /** Stufe 70: Halter-Fraktion je kleiner PvP-Zone (Zonen-ID -> Fraktion). */
  pvpZoneControl: Record<string, string>;
  /** Stufe 70: Eroberungen der kleinen PvP-Zonen unten rechts. */
  pvpZoneCaptures: number;
  playSeconds: number;
  buffSeconds: number;
  /** Stufe 27: Kamin-Buff (Restsekunden), getrennt vom Mahlzeit-Buff (buffSeconds). */
  fireplaceBuffSeconds: number;
  // ── Stufe 5: Fraktionen, Gilden, Hauptgeschichte, Endgame ────────────────
  /** Erreichter Fraktionsrang (0 Rekrut … 5 Kriegsfürst), Aufstieg kostet Marken + Ruf. */
  factionRankLevel: number;
  /** Einfluss je Region und Fraktion; höchster Einfluss hält die Region. */
  regionInfluence: Record<string, Record<FactionId, number>>;
  /** Halter je Region (wird aus dem Einfluss abgeleitet und gespeichert). */
  regionControl: Record<string, FactionId>;
  /** Fraktionswechsel erst wieder ab diesem Zeitstempel möglich. */
  factionChangeCooldownUntil: number;
  /** Tägliche Fraktionsquests (Fortschritt je Quest-ID). */
  factionQuestProgress: Record<string, ObjectiveProgress>;
  factionQuestsDone: number;
  /** Letzter Tag, an dem der Gebiets-Tribut abgeholt wurde. */
  territoryTributeDay: string;
  /** Gilden-Wappen (Symbol) und -Farbe, Rolle des Spielers. */
  guildEmblem: string;
  guildColor: string;
  guildRole: "" | "Anführer" | "Offizier" | "Mitglied";
  guildMembers: GuildMember[];
  guildBankGold: number;
  guildBankItems: Record<string, number>;
  guildQuestProgress: Record<string, ObjectiveProgress>;
  guildQuestsDone: number;
  guildWarTarget: string;
  guildWarScore: number;
  guildWarEnemyScore: number;
  guildWarEndsAt: number;
  guildWarWins: number;
  guildWarLosses: number;
  /** Freunde und aktuelle Gruppe (simulierte Spieler, ehrlich gekennzeichnet). */
  friends: string[];
  partyMembers: string[];
  /** Hauptgeschichte: Fortschritt je Story-Quest. */
  storyProgress: Record<string, ObjectiveProgress>;
  storyFinaleKills: number;
  /** Tages-/Wochenaufträge. */
  contractProgress: Record<string, ObjectiveProgress>;
  contractsDone: number;
  /** Endgame: Expertise (höchster je erhaltener Ausrüstungswert) und Mutationen. */
  expertise: number;
  mutatedClears: number;
  mutatedClearsById: Record<string, number>;
  weeklyChallengeProgress: Record<string, ObjectiveProgress>;
  weeklyChallengesDone: number;
  seasonProgress: Record<string, ObjectiveProgress>;
  seasonRewardsClaimed: string[];
  achievementsClaimed: string[];
  titles: string[];
  title: string;
  // ── Stufe 6: Welt & Leben, Reittiere, Einstellungen ─────────────────────
  /** Grafik/Audio/Steuerung – wird mit dem Charakter gespeichert. */
  settings: GameSettings;
  /** Gekaufte Reittiere (IDs aus MOUNTS) und aktives Reittier ("" = keines). */
  ownedMounts: string[];
  mountId: string;
  mountName: string;
  /** Sattelfarbe (Index in SADDLE_COLORS). */
  mountSaddle: number;
  /** Abgeschlossene dynamische Welt-Events. */
  eventsCompleted: number;
  adminCode: string; // selbst festgelegter Admin-Code (lokaler Schutz, Browser-Stufe)
  // ── Stufe 7: Multiplayer-Vorbereitung & Raid ─────────────────────────────
  /** Accountname des eingeloggten Accounts (Stufe 10: lokaler Account mit Hash). */
  accountName: string;
  /** Stabile ID des Accounts, dem dieser Charakter gehört (leer = Alt-Charakter). */
  accountId: string;
  /** Gewählter Heimatserver (ID aus GAME_SERVERS, Vorbereitung/Simulation). */
  homeServer: string;
  /** Raid-Abschlüsse und besiegte Raid-Bosse (simulierte Raidgruppe). */
  raidClears: number;
  raidBossKills: number;
  /** Wochen-Schlüssel der zuletzt abgeholten wöchentlichen Raid-Belohnung. */
  raidWeeklyWeek: string;
  /** Schnellster Raid-Abschluss in Minuten (0 = noch keiner). */
  raidBestMinutes: number;
  fishingXp: number;
  fishingCatches: number;
  fishingSpecies: Record<string, number>;
  fishingRecords: Record<string, number>;
  fishingBait: string;
  // ── Stufe 8: Regionen, Wetter/Jahreszeiten, Sammelinhalte ────────────────
  /** Nebenquest-Reihen je Region (Fortschritt je Quest-ID aus SIDE_QUESTS). */
  sideQuestProgress: Record<string, { progress: number; claimed: boolean; periodKey?: string }>;
  /** Gefundene Schatzkarten (IDs aus TREASURE_MAPS) und geöffnete Truhen. */
  treasureMaps: string[];
  treasuresDug: string[];
  /** Entdeckte Aussichtspunkte und gesammelte Sternensteine (IDs). */
  viewpointsFound: string[];
  starstonesFound: string[];
  /** Freigeschaltete Waffen-Skins (IDs aus WEAPON_SKINS) und aktiver Skin. */
  unlockedSkins: string[];
  activeSkin: string;
  /** Verfolgte Quest für Wegpunkt auf Minimap/Weltkarte (Quest-/Karten-ID, "" = keine). */
  trackedQuest: string;
  // ── Stufe 9: Gildenhalle, Welt-Events, Endgame ──────────────────────────
  raidClearsById: Record<string, number>;
  raidBossKillsById: Record<string, number>;
  raidWeeklyWeeks: Record<string, string>;
  raidBestMinutesById: Record<string, number>;
  guildHallVisits: number;
  guildEventsDone: number;
  guildEventProgress: Record<string, ObjectiveProgress>;
  worldEventClearsById: Record<string, number>;
  fishingTournamentBest: number;
  craftingFestBest: number;
  mutationClearWeek: string;
  mutationRewardClaimedWeek: string;
  professionMasteryClaimed: string[];
  collectionRewardsClaimed: string[];
  setRewardsClaimed: string[];
  // ── Stufe 10: Pirateninsel, Begleiter, Gildenränge, Markt-Komfort ───────
  /** Besessene Begleiter/Haustiere (IDs aus COMPANIONS) und aktiver Begleiter. */
  ownedCompanions: string[];
  activeCompanion: string;
  /** Begleiter-Erfahrung je Begleiter-ID (Level 1–20). */
  companionXp: Record<string, number>;
  /** Eigene Namen je Begleiter-ID. */
  companionNames: Record<string, string>;
  /** Wie oft der Begleiter im Kampf geholfen hat. */
  companionAssists: number;
  /** Schiffsreisen (Salzhafen ↔ Sturmhafen) und Insel entdeckt. */
  shipTrips: number;
  pirateIslandDiscovered: boolean;
  /** Ruf bei den Piraten von Sturmhafen. */
  pirateRep: number;
  /** Gilden-Erfahrung für Gildenränge (GUILD_RANKS). */
  guildXp: number;
  /** Markt-Merkliste und Preisalarme (Item-ID → Zielpreis). */
  marketWatchlist: string[];
  marketAlerts: Record<string, number>;
  // ── Stufe 11: Dschungelinsel Yumara, Reittier-Pflege/Rennen, Meisterquests ──
  /** Dschungelinsel entdeckt und Ruf bei den Tempelwächtern von Yumara. */
  jungleDiscovered: boolean;
  jungleRep: number;
  /** Pflegezustand je Reittier (0–100): Füttern/Bürsten erhöht, Reiten verbraucht. */
  mountCare: Record<string, number>;
  /** Letzte Pflege (Zeitstempel ms) je Reittier – Abklingzeit gegen Spam. */
  mountCareAt: Record<string, number>;
  /** Bestzeiten der Reitrennen (Sekunden, 0 = noch nie) und Siege. */
  mountRaceBest: Record<string, number>;
  mountRacesDone: number;
  /** Berufs-Meisterquests (Fortschritt je Quest-ID aus PROFESSION_QUESTS). */
  professionQuestProgress: Record<string, ObjectiveProgress>;
  professionQuestsDone: number;
  // ── Stufe 12: Berufe, Housing, Gilden, Wirtschaft vertieft ───────────────
  /** Gewählte Spezialisierung je Beruf (ID aus PROFESSION_SPECS, ab Berufslevel 10). */
  professionSpecs: Record<string, string>;
  /** Werkstatt-Ausbaustufe (0 = keine … 3 = Meisterwerkstatt). */
  workshopLevel: number;
  /** Stufe 17: Persönliches Berufshaus auf eigenem Grundstück (null = keins). */
  craftHouse: CraftHouseState | null;
  /** Gelieferte Handwerker-Aufträge (Schlüssel "Tag:Auftrags-ID") und Gesamtzahl. */
  craftOrdersDelivered: string[];
  craftOrdersDone: number;
  /** Hergestellte Signatur-Items (mit Hersteller-Signatur). */
  signatureItems: number;
  /** Gartenbeete des aktiven Hauses: Beet-Index → Pflanze + Erntezeitpunkt. */
  garden: Record<string, { crop: string; readyAt: number }>;
  /** Begleiter/Haustier, das im Haus lebt (ID aus COMPANIONS, "" = keines). */
  housePet: string;
  /** Besucher-Regel: offen / nur Freunde / nur Gilde / geschlossen (simuliert). */
  houseVisitorRule: "offen" | "freunde" | "gilde" | "geschlossen";
  /** Dekorations-Wettbewerb (simuliert): letzte Woche, Bestplatzierung, Teilnahmen. */
  houseContestWeek: string;
  houseContestBest: number;
  houseContestsDone: number;
  /** Zweite Gildenfarbe und Banner-Muster (ID aus GUILD_BANNERS). */
  guildColor2: string;
  guildBanner: string;
  /** Wer darf aus der Gildenbank abheben: alle / Offiziere / nur Anführer. */
  guildBankRule: "alle" | "offiziere" | "anfuehrer";
  /** Ausbaustufe der Gildenhalle (0 … 3, Räume aus GUILD_HALL_LEVELS). */
  guildHallLevel: number;
  /** Abgeholte Gildenrang-Belohnungen (Rang-Level). */
  guildRankRewardsClaimed: number[];
  /** Laufende Karawane (Handelsroute) oder null. */
  caravan: { routeId: string; endsAt: number; cargoGold: number; notified: boolean } | null;
  caravansDone: number;
  caravanProfit: number;
  /** Eigener Spielerladen-Stand (simulierte Käufer) oder null. */
  shopStall: { item: string; qty: number; price: number } | null;
  shopStallSales: number;
  /** Stufe 43: Alt-Feld (Stufe 43 Basar-Tagesvorrat) – seit Stufe 47 ungenutzt, kein Kauf-Cap; bleibt für Save-Kompatibilität. */
  bazaarBought: { day: string; counts: Record<string, number> };
  // ── Stufe 13: PvP, Kriege, Endgame vertieft ─────────────────────────────
  /** Arena-Bilanz je Modus (1v1/3v3/5v5, Gegner & Mitspieler simuliert). */
  arenaStats: Record<string, { wins: number; losses: number }>;
  /** Punkte der laufenden PvP-Saison + Saison-Schlüssel + abgeholt. */
  arenaSeasonPoints: number;
  pvpSeasonKey: string;
  pvpSeasonRewardClaimed: string;
  /** Ehrenmarken: PvP-Währung für den PvP-/Endgame-Händler. */
  honorMarks: number;
  /** Aktives Kopfgeld auf einen geflaggten Rivalen (simuliert) oder null. */
  bounty: { target: string; faction: string; amount: number; regionId: string; endsAt: number } | null;
  bountiesDone: number;
  bountyGoldEarned: number;
  /** Duell-Turnier der Woche: aktuelle Runde (0 = nicht angemeldet). */
  tournamentWeek: string;
  tournamentRound: number;
  tournamentWins: number;
  tournamentTitles: number;
  /** Kriegserklärung mit Zeitfenster (Region, Start/Ende) oder null. */
  warDeclaration: { regionId: string; declaredAt: number; startsAt: number; endsAt: number } | null;
  warsDeclared: number;
  siegeWins: number;
  /** Festungs-Ausbaustufe (0 … 3) und gekaufte Belagerungsgeräte. */
  fortressLevel: number;
  siegeEngines: Record<string, number>;
  strategyOrdersDone: number;
  /** Mutationsstufe (1–3), höchste geschaffte Stufe, Affix-Abschlüsse. */
  mutationTier: number;
  highestMutationTier: number;
  mutationAffixClears: Record<string, number>;
  /** Wöchentliche Raid-Herausforderung: geschafft/abgeholt (Wochen-Schlüssel). */
  raidChallengeWeek: string;
  raidChallengeClaimedWeek: string;
  raidChallengeClears: number;
  /** Legendäre Waffenquests (Fortschritt) und erhaltene legendäre Waffen. */
  legendaryQuestProgress: Record<string, ObjectiveProgress>;
  legendaryWeapons: string[];
  legendaryQuestsDone: number;
  /** Endgame-Währungen: Leerenessenz (Mutationen/Raids), Kriegssiegel (Kriege). */
  voidEssence: number;
  warSeals: number;
  endgameVendorPurchases: number;
  /** Abgeholte Expertise-Meilensteine (Expertise-Werte). */
  expertiseMilestonesClaimed: number[];
  // ── Stufe 14: Feinschliff ───────────────────────────────────────────────
  /** Tutorial-Schritt (0 = neu … 5 = abgeschlossen), wird gespeichert. */
  tutorialStep: number;
}

export interface GameSettings {
  /** Grafikqualität: niedrig / mittel / hoch / ultra. */
  quality: "niedrig" | "mittel" | "hoch" | "ultra";
  /**
   * Stufe 53 (Rainer): Radius-Laden – Umgebung (Häuser, Deko, Bäume,
   * Vegetation) wird nur im Umkreis um den Spieler geladen/gezeichnet
   * und lädt beim Laufen sanft nach, statt alles auf einmal zu zeichnen
   * (gegen FPS-Einbrüche). In den Einstellungen einstellbar, 120–480 m.
   */
  loadRadius: number;
  /** Stufe 36: WebGPU entfernt, immer WebGL. Alte Werte werden migriert. */
  renderer: "webgl";
  /** v5.2.2 F1-Grafik: ANGLE-Backend der Desktop-App (wirkt nach
   *  App-Neustart, Launcher schreibt auralis-renderer.txt). WebGPU ist
   *  nur ein Test (Adapter-Probe), Spiel bleibt WebGL. */
  rendererMode: "vulkan" | "d3d12" | "d3d11" | "webgpu";
  /** Shader-Qualität (Schattenfilter, Anisotropie, Pool-Lichter). */
  shaderQuality: "niedrig" | "mittel" | "hoch" | "ultra";
  /** F1-Detailwerte, 0 = automatisch aus der Qualitätsstufe. */
  gfxShadowSize: number;   // 0|512|1024|1536|2048|4096
  gfxViewFar: number;      // 0 oder 160..700 m
  gfxPixelRatio: number;   // 0 oder 0.5..2 (Schärfe, kein Auto-Absenken)
  gfxAnisotropy: number;   // 0|2|4|8|16
  gfxPoolLights: number;   // 0 oder 0..4 (0 = auto; aus = -1)
  gfxVegetation: boolean;  // Detail-Vegetation an/aus
  gfxLightShafts: boolean; // Lichtschächte an/aus
  musicVolume: number; // 0..1
  soundVolume: number; // 0..1
  muted: boolean;
  sensitivity: number; // Mausempfindlichkeit 0.4..2
  dayLengthMin: number; // Dauer eines Tag-Nacht-Zyklus in echten Minuten (45–120)
  // Stufe 11: deutsche Sprachausgabe für NPC-/Questdialoge (Browser-Stimme).
  // Wird nur bei Dialogstart bzw. auf Wunsch vorgelesen – nie als Spam.
  voiceEnabled: boolean;
  voiceVolume: number; // 0..1
  voiceRate: number; // Sprechtempo 0.7..1.3
  /** Name der gewählten deutschen Stimme ("" = automatisch die beste deutsche). */
  voiceName: string;
  // Stufe 14: Komfort & Barrierefreiheit
  /** UI-Skalierung 0.85–1.45 (HUD/Menüs), Stufe 22. */
  uiScale: number;
  /** Hoher Kontrast für HUD-Texte und Platten. */
  highContrast: boolean;
  /** Weniger Bewegung: keine Kamera-Schüttler/Blitze, ruhigere Animationen. */
  reduceMotion: boolean;
  /** FPS-Anzeige im HUD. */
  showFps: boolean;
  /** Automatische Qualität: senkt bei Rucklern die Auflösung statt zu stottern. */
  /** Maus-Y umkehren. */
  invertY: boolean;
  /** Stufe 17: Minimap rotiert mit der Blickrichtung (false = Norden oben). */
  minimapRotate: boolean;
  /** Stufe 48 (Rainer): Eigenen Charakternamen über dem Kopf anzeigen. */
  showOwnName: boolean;
  /** Frei belegbare Tasten (Aktion → Taste, Kleinbuchstabe). */
  keybinds: Record<KeybindId, string>;
  /** Stufe 22: HUD-Editor – Position (Versatz in px), Größe, Sichtbarkeit. */
  hudLayout: Record<HudElementId, HudElementLayout>;
}

/** Stufe 22: HUD-Elemente, die im HUD-Editor verschoben/skaliert werden. */
export type HudElementId =
  | "name" | "zone" | "minimap" | "menu" | "quests" | "chat" | "actionbar" | "touch";
export interface HudElementLayout {
  /** Versatz von der Standardposition in Pixeln. */
  dx: number;
  dy: number;
  /** Größenfaktor 0.6–1.6. */
  scale: number;
  visible: boolean;
}
export const HUD_ELEMENT_LABELS: Record<HudElementId, string> = {
  name: "Name & Level (oben links)",
  zone: "Zone, Uhr & Wetter (oben Mitte)",
  minimap: "Minimap & Währungen (oben rechts)",
  menu: "Menü-Button (oben rechts)",
  quests: "Questanzeige (rechts)",
  chat: "Chat (unten links)",
  actionbar: "Leben/Mana & Aktionsleiste (unten Mitte)",
  touch: "Touch-Buttons (rechts, Handy)",
};
export function defaultHudLayout(): Record<HudElementId, HudElementLayout> {
  const one = (): HudElementLayout => ({ dx: 0, dy: 0, scale: 1, visible: true });
  return {
    name: one(), zone: one(), minimap: one(), menu: one(),
    quests: one(), chat: one(), actionbar: one(), touch: one(),
  };
}
export function sanitizeHudLayout(raw: unknown): Record<HudElementId, HudElementLayout> {
  const out = defaultHudLayout();
  if (!raw || typeof raw !== "object") return out;
  for (const id of Object.keys(out) as HudElementId[]) {
    const v = (raw as Record<string, unknown>)[id] as Partial<HudElementLayout> | undefined;
    if (!v || typeof v !== "object") continue;
    const num = (n: unknown, lo: number, hi: number, fb: number) =>
      typeof n === "number" && Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fb;
    out[id] = {
      dx: num(v.dx, -900, 900, 0),
      dy: num(v.dy, -700, 700, 0),
      scale: num(v.scale, 0.6, 1.6, 1),
      // Menü nie ausblenden: sonst wären die Einstellungen unerreichbar.
      visible: id === "menu" ? true : v.visible !== false,
    };
  }
  return out;
}

export type KeybindId = "interact" | "heavy" | "block" | "mount" | "heal" | "mana" | "swap" | "dodge";
export const KEYBIND_LABELS: Record<KeybindId, string> = {
  interact: "Interagieren / Sammeln / Angeln",
  heavy: "Schwerer Angriff",
  block: "Blocken",
  mount: "Reittier auf-/absteigen",
  heal: "Heiltrank",
  mana: "Manatrank",
  swap: "Waffenwechsel",
  dodge: "Ausweichen (zusätzlich zu Leertaste)",
};
export const DEFAULT_KEYBINDS: Record<KeybindId, string> = {
  interact: "e", heavy: "r", block: "f", mount: "t",
  heal: "h", mana: "g", swap: "x", dodge: "q",
};
/** Tasten, die fest für Bewegung/Menüs reserviert sind. */
export const RESERVED_KEYS = new Set(["w","a","s","d","1","2","3","5","6","i","m","c","b","p","l","n","u","o","y","k","v","j","z","tab","escape"," ","shift","arrowup","arrowdown","arrowleft","arrowright"]); // Stufe 59: 5/6 bleiben frei (kein Dodge/Block)
export function sanitizeKeybinds(raw: unknown): Record<KeybindId, string> {
  const out = { ...DEFAULT_KEYBINDS };
  if (!raw || typeof raw !== "object") return out;
  const used = new Set<string>();
  for (const id of Object.keys(DEFAULT_KEYBINDS) as KeybindId[]) {
    const v = (raw as Record<string, unknown>)[id];
    const key = typeof v === "string" ? v.toLowerCase().slice(0, 1) : "";
    if (key && /^[a-z0-9]$/.test(key) && !RESERVED_KEYS.has(key) && !used.has(key)) {
      out[id] = key;
    }
    used.add(out[id]);
  }
  return out;
}

/**
 * Stufe 14: zentrale Balance-Werte (eine Stelle statt verstreuter Zahlen).
 * Loot-Staffelung: selten ab 15, episch ab 30, legendär erst ab 50.
 */
export const BALANCE = {
  rarityCap: (level: number) => (level >= 50 ? 4 : level >= 30 ? 3 : level >= 15 ? 2 : 1),
  /** Gold aus Gegner-XP: früh großzügig, später gedeckelt gegen Inflation. */
  killGoldFactor: (level: number) => Math.max(0.42, 0.85 - level * 0.006), // Stufe 43: Gegner-XP sinkt, Gold bleibt
  /** Gegner-Schaden wächst sanft mit Leveldifferenz (kein One-Shot von oben). */
  enemyDamageScale: (enemyLevel: number, playerLevel: number) =>
    Math.max(0.7, Math.min(1.35, 1 + (enemyLevel - playerLevel) * 0.03)),
} as const;

export function defaultSettings(): GameSettings {
  return {
    quality: "hoch", loadRadius: 300, renderer: "webgl", rendererMode: "vulkan", shaderQuality: "hoch",
    gfxShadowSize: 0, gfxViewFar: 0, gfxPixelRatio: 0, gfxAnisotropy: 0, gfxPoolLights: 0,
    gfxVegetation: true, gfxLightShafts: true, musicVolume: 0.7, soundVolume: 0.85, muted: false,
    sensitivity: 1, dayLengthMin: 75,
    voiceEnabled: true, voiceVolume: 0.9, voiceRate: 1, voiceName: "",
    uiScale: 1.1, highContrast: false, reduceMotion: false,
    showFps: false, invertY: false, minimapRotate: false, showOwnName: true,
    keybinds: { ...DEFAULT_KEYBINDS },
    hudLayout: defaultHudLayout(),
  };
}

/** Stufe 6: Reittiere (Stall in Grauwacht & Salzhafen). Stufe 43: erstes Pferd ab Level 20, bessere Reittiere auf höhere Level verteilt. */
export interface MountDef {
  id: string;
  name: string;
  desc: string;
  price: number;
  /** Fellfarbe / Mähne (Hex). */
  coat: number;
  mane: number;
  /** Reittempo (m/s), Galopp mit Shift. */
  speed: number;
  gallop: number;
  /** Stufe 11: Tierart fürs Modell und Symbol im Menü. */
  kind: "pferd" | "wolf" | "hirsch" | "eber" | "panther";
  icon: string;
  /** Wo man das Tier bekommt. */
  where: string;
  /** Stufe 43 (Rainer): Reiten erst ab Level 20, bessere Tiere höher. */
  requiredLevel: number;
}
export const MOUNTS: MountDef[] = [
  { id: "brauner", name: "Brauner Ackergaul", desc: "Gutmütig und ausdauernd – das erste Pferd vieler Abenteurer.", price: 350, coat: 0x6b4423, mane: 0x2b1d12, speed: 12.5, gallop: 15.5, kind: "pferd", icon: "🐴", where: "Stall von Grauwacht & Salzhafen", requiredLevel: 20 },
  { id: "schimmel", name: "Salzhafen-Schimmel", desc: "Weiß wie Gischt, schnell wie der Küstenwind. Aus den Ställen von Salzhafen.", price: 900, coat: 0xd8d4c8, mane: 0x8a8578, speed: 13.5, gallop: 17, kind: "pferd", icon: "🐴", where: "Stall von Grauwacht & Salzhafen", requiredLevel: 24 },
  { id: "rappe", name: "Nachtwacht-Rappe", desc: "Tiefschwarz und furchtlos – selbst Verdorbene weichen ihm aus.", price: 1800, coat: 0x23202a, mane: 0x0e0c12, speed: 14.5, gallop: 18.5, kind: "pferd", icon: "🐴", where: "Stall von Grauwacht & Salzhafen", requiredLevel: 32 },
  { id: "fuchs", name: "Windhöhe-Fuchs", desc: "Feuerrotes Fell, geboren für die Hochland-Pfade der Windhöhe.", price: 1200, coat: 0x9a4a22, mane: 0xd9a05a, speed: 14, gallop: 17.5, kind: "pferd", icon: "🐴", where: "Stall von Grauwacht & Salzhafen", requiredLevel: 27 },
  // ── Stufe 11: neue Reittiere ──────────────────────────────────────────────
  { id: "kampfeber", name: "Grünwald-Kampfeber", desc: "Stur, stark und mit Hauern wie Dolche. Kein Gegner stellt sich ihm gern in den Weg.", price: 1100, coat: 0x4a3a30, mane: 0x2b2018, speed: 12, gallop: 15, kind: "eber", icon: "🐗", where: "Stall von Grauwacht & Salzhafen", requiredLevel: 22 },
  { id: "waldhirsch", name: "Rebenhain-Waldhirsch", desc: "Majestätischer Hirsch mit mächtigem Geweih. Springt über jeden Zaun des Hügellands.", price: 1600, coat: 0x8a6238, mane: 0x5d4023, speed: 14.2, gallop: 18, kind: "hirsch", icon: "🦌", where: "Stall von Grauwacht & Salzhafen", requiredLevel: 30 },
  { id: "grauwolf", name: "Riesen-Grauwolf", desc: "Ein Wolf, groß wie ein Pferd, aus den tiefsten Wäldern. Treu bis in den Tod.", price: 2400, coat: 0x5a6068, mane: 0x3a4048, speed: 14.8, gallop: 19, kind: "wolf", icon: "🐺", where: "Stall von Grauwacht & Salzhafen", requiredLevel: 36 },
  { id: "panther", name: "Yumara-Dschungelpanther", desc: "Lautloser Jäger der Dschungelinsel Yumara. Das schnellste Reittier von Auralis.", price: 3200, coat: 0x2e2a26, mane: 0x17140f, speed: 15.2, gallop: 19.6, kind: "panther", icon: "🐆", where: "Stallmeisterin Nia in Yumara (Dschungelinsel)", requiredLevel: 40 },
];

/** Stufe 11: Reitrennen-Strecken (Kontrollpunkte in der offenen Welt). */
export interface MountRaceDef {
  id: string;
  name: string;
  desc: string;
  /** Zielzeit in Sekunden für die Gold-Belohnung. */
  targetSeconds: number;
  gold: number;
  xp: number;
  points: { x: number; z: number; label: string }[];
}
const MOUNT_RACES_RAW: MountRaceDef[] = [
  {
    id: "grauwacht_runde", name: "Große Grauwacht-Runde",
    desc: "Vom Südtor über Grünau und den Grünwald zurück nach Grauwacht. Galopp mit Shift!",
    targetSeconds: 75, gold: 320, xp: 420,
    points: [
      { x: 0, z: 100, label: "Start: Südtor von Grauwacht" },
      { x: -58, z: 88, label: "Küstenstraße" },
      { x: -98, z: 58, label: "Dorf Grünau" },
      { x: -62, z: 28, label: "Grünwald-Rand" },
      { x: -6, z: 26, label: "Nordweg" },
      { x: 34, z: 52, label: "Ostfelder" },
      { x: 0, z: 100, label: "Ziel: Südtor von Grauwacht" },
    ],
  },
  {
    id: "kuesten_sprint", name: "Salzhafen-Küsten-Sprint",
    desc: "Vom Kai von Salzhafen die Küstenstraße entlang bis vor die Tore von Grauwacht.",
    targetSeconds: 55, gold: 260, xp: 340,
    points: [
      { x: -165, z: 100, label: "Start: Kai von Salzhafen" },
      { x: -128, z: 88, label: "Küstenstraße" },
      { x: -98, z: 72, label: "Südlich von Grünau" },
      { x: -58, z: 90, label: "Küstenstraße" },
      { x: -18, z: 96, label: "Vor Grauwacht" },
      { x: 6, z: 100, label: "Ziel: Südtor von Grauwacht" },
    ],
  },
];

/** Stufe 30: Rennpunkte + Zielzeiten mit der Welt skaliert. */
export const MOUNT_RACES: MountRaceDef[] = MOUNT_RACES_RAW.map((r) => ({
  ...r,
  targetSeconds: Math.round(r.targetSeconds * WORLD_SCALE),
  points: scaleXZ(r.points),
}));

/** Pflege-Bonus aufs Reittempo: gut gepflegt schneller, vernachlässigt langsamer. */
export function mountCareFactor(care: number): number {
  if (care >= 75) return 1.09;
  if (care >= 45) return 1.04;
  if (care >= 20) return 1;
  return 0.92;
}
export function mountCareLabel(care: number): string {
  if (care >= 75) return "Glänzend gepflegt (+9 % Tempo)";
  if (care >= 45) return "Gut gepflegt (+4 % Tempo)";
  if (care >= 20) return "Okay gepflegt";
  return "Vernachlässigt (−8 % Tempo) – füttern & bürsten!";
}
export const SADDLE_COLORS: { name: string; color: number }[] = [
  { name: "Lederbraun", color: 0x5d4023 },
  { name: "Sonnenbund-Gold", color: 0xc9a24b },
  { name: "Nachtwacht-Violett", color: 0x5a4390 },
  { name: "Sturmklinge-Rot", color: 0xb84a32 },
  { name: "Meeresgrün", color: 0x2a6b5e },
  { name: "Königsblau", color: 0x2a4a7a },
];
export function mountDef(id: string): MountDef | null {
  return MOUNTS.find((m) => m.id === id) ?? null;
}

/** Stufe 10: Begleiter/Haustiere – folgen dir, helfen im Kampf, geben Attribut-Bonus. */
export interface CompanionDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  price: number;
  /** Attribut, das der aktive Begleiter verstärkt. */
  attr: AttrId;
  /** Grundbonus auf das Attribut (steigt mit Begleiter-Level). */
  bonus: number;
  /** Kampfhilfe: Schadensfaktor je Angriff des Begleiters. */
  attack: number;
  /** Modell-Art für die Engine. */
  kind: "wolf" | "fuchs" | "katze" | "eule" | "krabbe" | "papagei" | "drache";
  color: number;
  accent: number;
  /** Wo man den Begleiter bekommt. */
  where: string;
}
export const COMPANIONS: CompanionDef[] = [
  { id: "hafenkatze", name: "Hafenkatze", icon: "🐱", desc: "Streunende Katze aus Salzhafen. Schnurrt, jagt Mäuse und hält dir den Rücken frei.", price: 350, attr: "foc", bonus: 2, attack: 0.5, kind: "katze", color: 0x8a7a6a, accent: 0xe8dcc0, where: "Jäger Wulfhart (Grauwacht) oder Tierhändlerin Marla (Sturmhafen)" },
  { id: "wolfswelpe", name: "Grauwolf-Welpe", icon: "🐺", desc: "Junger Grauwolf aus dem Grünwald. Treu, mutig und schon ein echter Kämpfer.", price: 600, attr: "str", bonus: 2, attack: 0.85, kind: "wolf", color: 0x6a6f76, accent: 0xd8d8d8, where: "Jäger Wulfhart im Jägerhaus (Grauwacht)" },
  { id: "rotfuchs", name: "Rotfuchs", icon: "🦊", desc: "Flinker Fuchs aus Rebenhain. Findet fast jeden Weg und beißt im Kampf zu.", price: 900, attr: "dex", bonus: 3, attack: 0.75, kind: "fuchs", color: 0xb85a2a, accent: 0xf0e0cc, where: "Jäger Wulfhart im Jägerhaus (Grauwacht)" },
  { id: "nachteule", name: "Nachteule", icon: "🦉", desc: "Weise Eule der Nachtwacht. Kreist über dir und stürzt sich auf deine Gegner.", price: 1400, attr: "int", bonus: 3, attack: 0.9, kind: "eule", color: 0x6b5636, accent: 0xe8d8b0, where: "Jäger Wulfhart im Jägerhaus (Grauwacht)" },
  { id: "goldkrabbe", name: "Goldkrabbe", icon: "🦀", desc: "Seltene Krabbe von der Pirateninsel. Zwackt Gegner und glänzt wie ein Schatz.", price: 1800, attr: "con", bonus: 3, attack: 0.8, kind: "krabbe", color: 0xc0392b, accent: 0xffd54f, where: "Tierhändlerin in Sturmhafen (Pirateninsel)" },
  { id: "piratenpapagei", name: "Piratenpapagei", icon: "🦜", desc: "Lauter Papagei aus Sturmhafen. Krächzt Warnungen und hackt auf Gegner ein.", price: 2200, attr: "dex", bonus: 4, attack: 1.0, kind: "papagei", color: 0x2e9e5b, accent: 0xe53935, where: "Tierhändlerin in Sturmhafen (Pirateninsel)" },
  { id: "drachling", name: "Auralis-Drachling", icon: "🐲", desc: "Winziger Drache aus uraltem Ei. Spuckt kleine Feuerstöße und wächst mit dir.", price: 4500, attr: "int", bonus: 5, attack: 1.35, kind: "drache", color: 0x4a7a8a, accent: 0xff7043, where: "Jäger Wulfhart in Grauwacht (selten)" },
];
export function companionDef(id: string): CompanionDef | null {
  return COMPANIONS.find((c) => c.id === id) ?? null;
}
/** Begleiter-Level 1–20 aus gesammelter Erfahrung. */
export function companionLevel(xp: number): number {
  return Math.min(20, 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 110)));
}
export function companionXpForNext(level: number): number {
  return level >= 20 ? 0 : Math.round(110 * level * level);
}
/** Aktueller Attribut-Bonus des aktiven Begleiters (0 ohne Begleiter). */
export function companionBonus(s: GameState): { def: CompanionDef; level: number; bonus: number } | null {
  const def = companionDef(s.activeCompanion ?? "");
  if (!def || !(s.ownedCompanions ?? []).includes(def.id)) return null;
  const level = companionLevel(s.companionXp?.[def.id] ?? 0);
  return { def, level, bonus: def.bonus + Math.floor(level / 4) };
}

export const FACTIONS: Record<
  FactionId,
  { name: string; color: string; motto: string; desc: string; history: string; capital: string; bonus: string }
> = {
  sonnenbund: {
    name: "Sonnenbund",
    color: "#c9a24b",
    motto: "Licht über Auralis",
    desc: "Ordensritter und Siedler des Sonnenbund-Lands mit Hauptstadt Grauwacht. Sie glauben an Recht, Mauern und ein geeintes Reich. Alle Länder sind ein Festland: In die Mondlande der Nachtwacht geht es über die Weststraße bei Silberhain, übers Mittelland zur Mitte oder durch den Tunnel in die neutrale Tiefenstadt – klare Grenzen, aber offen und friedlich.",
    history: "Nach dem Fall von Karath führte Hochmeisterin Selene die ersten Siedler an die Südküste und gründete Grauwacht. Der Sonnenbund schwor, die Verderbnis hinter Mauern und Gesetzen zu halten – und Auralis unter einem Banner zu einen.",
    capital: "Grauwacht",
    bonus: "Hält deine Fraktion eine Region, erhältst du dort +10 % XP und täglich Tribut.",
  },
  nachtwacht: {
    name: "Nachtwacht",
    color: "#7a5fd0",
    motto: "Wir wachen, wenn andere schlafen",
    desc: "Gelehrte und Schattenläufer der Mondlande – ihre Heimat im Westen des einen Festlands, silber-violett mit Laternen, Mondwald und Kristallen. Hauptstadt Noctara, Dörfer wie Silberdorf, Kristalldorf und Silberhain, eigene Dungeons. Klare Grenze auf dem Festland (Westgrenzland), Frieden: Wachen greifen niemanden an, Wege führen über die Weststraße, übers Mittelland zur Mitte und durch den Tunnel in die neutrale Tiefenstadt.",
    history: "Die Nachtwacht entstand aus den Archivaren von Karath, die den Untergang ihrer Stadt überlebten. Sie segelten über das Westmeer und gründeten in den Mondlanden Noctara, die Stadt der tausend Laternen. Nur wer die Dunkelheit kennt, kann sie besiegen – so lautet ihr Eid bis heute.",
    capital: "Noctara (Mondlande)",
    bonus: "Hält deine Fraktion eine Region, erhältst du dort +10 % XP und täglich Tribut.",
  },
  sturmklinge: {
    name: "Sturmklinge",
    color: "#b84a32",
    motto: "Freiheit wird erkämpft",
    desc: "Seefahrer, Söldner und Freibeuter der Sturmlande – ihre Heimat im Süden des einen Festlands, rot und messingfarben mit Leuchttürmen, Rotwald, Sturmsee und Klingenhafen als Hauptstadt. Kein König, keine Ketten – nur der Sturm und die eigene Klinge. Klare Grenze auf dem Festland (Südgrenzland), Frieden: Wachen greifen niemanden an, Wege führen über die Südstraße, übers Mittelland zur Mitte und durch den Tunnel in die neutrale Tiefenstadt.",
    history: "Als der Sonnenbund Steuern auf jeden Hafen legte, hissten die Kapitäne der Südküste die Sturmklinge. Seitdem kämpfen freie Kompanien gegen jeden, der Auralis beherrschen will – auch gegen die Leere.",
    capital: "Klingenhafen (Sturmlande)",
    bonus: "Hält deine Fraktion eine Region, erhältst du dort +10 % XP und täglich Tribut.",
  },
};

export interface Ability {
  name: string;
  desc: string;
  cd: number; // Sekunden
  mana: number;
  mult: number; // Schadensmultiplikator
  kind: "strike" | "aoe" | "projectile" | "heal" | "dash" | "buff";
  color: string;
  /** Statuseffekt, den diese Fähigkeit sicher auslöst. */
  status?: StatusId;
  /** Wirkungsradius bei Flächenfähigkeiten (Meter). */
  radius?: number;
  /** Heilung als Anteil des Max-Lebens beim Wirken (z. B. Seelenraub). */
  healFrac?: number;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  /** Hauptattribut der Skalierung. */
  attr: AttrId;
  /** Nebenattribut (schwächere Skalierung), falls vorhanden. */
  attr2?: AttrId;
  kind: "melee" | "ranged" | "magic";
  damage: number;
  speed: number; // Angriffe pro Sekunde (leicht)
  range: number;
  crit: number; // Grund-Kritchance
  color: string;
  desc: string;
  abilities: [Ability, Ability, Ability];
  trees: [string, string]; // Namen der zwei Skilltrees
  /** Kaufpreis am Markt in Gold. */
  price: number;
  /** Statuseffekt normaler Treffer + Auslösechance (0–1). */
  status: StatusId;
  statusChance: number;
  /** Schadensminderung beim Blocken (0–1). */
  block: number;
  /** Schadensmultiplikatoren der 3 leichten Kombotreffer. */
  combo: [number, number, number];
  /** Multiplikator des schweren Angriffs. */
  heavyMult: number;
  /** Nahkampf-Trefferbogen (Radiant, halber Winkel). */
  arc: number;
  /** Geschossgeschwindigkeit (Fernkampf/Magie). */
  projectileSpeed: number;
  /** Anzahl Schrotkugeln pro Schuss (Donnerbüchse). */
  pellets: number;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  schwert: {
    id: "schwert",
    name: "Schwert & Schild",
    attr: "str",
    kind: "melee",
    damage: 16,
    speed: 1.5,
    range: 2.7,
    crit: 0.08,
    color: "#cfd8dc",
    desc: "Ausgewogen und zäh. Blocken kostet weniger Ausdauer, ideal für Tanks.",
    trees: ["Schwertmeister", "Verteidiger"],
    attr2: "dex", price: 140, status: "bleed", statusChance: 0.18, block: 0.85,
    combo: [0.95, 1, 1.15], heavyMult: 1.6, arc: 1.25, projectileSpeed: 0, pellets: 1,
    abilities: [
      { name: "Schildschlag", desc: "Betäubender Stoß, hoher Schaden.", cd: 8, mana: 0, mult: 1.9, kind: "strike", color: "#ffe082" , status: "stun" },
      { name: "Wirbelklinge", desc: "Drehangriff gegen alle Gegner ringsum.", cd: 12, mana: 0, mult: 1.5, kind: "aoe", color: "#cfd8dc" },
      { name: "Standhaftigkeit", desc: "Heilt dich und erhöht die Abwehr kurzzeitig.", cd: 25, mana: 10, mult: 0, kind: "heal", color: "#a5d6a7" },
    ],
  },
  axt: {
    id: "axt",
    name: "Streitaxt",
    attr: "str",
    kind: "melee",
    damage: 22,
    speed: 1.05,
    range: 2.9,
    crit: 0.12,
    color: "#ffab91",
    desc: "Schwere Hiebe, die Gegner zerreißen. Langsam, aber verheerend.",
    trees: ["Henker", "Plünderer"],
    price: 160, status: "bleed", statusChance: 0.3, block: 0.62,
    combo: [1, 1.05, 1.25], heavyMult: 1.9, arc: 1.35, projectileSpeed: 0, pellets: 1,
    abilities: [
      { name: "Hinrichtung", desc: "Brutaler Überkopfhieb.", cd: 10, mana: 0, mult: 2.6, kind: "strike", color: "#ff7043" , status: "bleed" },
      { name: "Blutwirbel", desc: "Wirbelnder Angriff in alle Richtungen.", cd: 14, mana: 0, mult: 1.8, kind: "aoe", color: "#e64a19" , status: "bleed" },
      { name: "Kampfschrei", desc: "Stärkt deine Angriffe für 10 Sekunden.", cd: 30, mana: 0, mult: 0, kind: "buff", color: "#ffb74d" },
    ],
  },
  hammer: {
    id: "hammer",
    name: "Kriegshammer",
    attr: "str",
    kind: "melee",
    damage: 26,
    speed: 0.85,
    range: 3.0,
    crit: 0.06,
    color: "#bcaaa4",
    desc: "Erschüttert den Boden. Kontrolliert Gruppen und bricht Rüstungen.",
    trees: ["Zermalmer", "Bollwerk"],
    attr2: "con", price: 180, status: "stun", statusChance: 0.16, block: 0.7,
    combo: [1, 1.1, 1.3], heavyMult: 2, arc: 1.2, projectileSpeed: 0, pellets: 1,
    abilities: [
      { name: "Erdstoß", desc: "Schlagwelle um dich herum.", cd: 12, mana: 0, mult: 1.7, kind: "aoe", color: "#d7ccc8" , status: "stun" },
      { name: "Schädelbrecher", desc: "Ein einziger, verheerender Treffer.", cd: 9, mana: 0, mult: 2.9, kind: "strike", color: "#a1887f" },
      { name: "Steinhaut", desc: "Heilt und macht dich kurz unverwüstlich.", cd: 28, mana: 10, mult: 0, kind: "heal", color: "#90a4ae" },
    ],
  },
  bogen: {
    id: "bogen",
    name: "Bogen",
    attr: "dex",
    kind: "ranged",
    damage: 18,
    speed: 1.25,
    range: 34,
    crit: 0.18,
    color: "#aed581",
    desc: "Präzise Pfeile aus der Distanz. Hohe Kritchance, braucht Abstand.",
    trees: ["Scharfschütze", "Waldläufer"],
    price: 170, status: "bleed", statusChance: 0.15, block: 0.35,
    combo: [1, 1, 1.2], heavyMult: 1.8, arc: 0, projectileSpeed: 52, pellets: 1,
    abilities: [
      { name: "Durchbohrender Schuss", desc: "Ein Pfeil mit enormer Wucht.", cd: 9, mana: 0, mult: 2.4, kind: "projectile", color: "#dce775" },
      { name: "Pfeilhagel", desc: "Regen aus Pfeilen über dem Zielgebiet.", cd: 15, mana: 0, mult: 1.6, kind: "aoe", color: "#9ccc65" , status: "bleed" },
      { name: "Rückwärtssprung", desc: "Springe zurück und gewinne Abstand.", cd: 12, mana: 0, mult: 0.8, kind: "dash", color: "#c5e1a5" },
    ],
  },
  feuerstab: {
    id: "feuerstab",
    name: "Feuerstab",
    attr: "int",
    kind: "magic",
    damage: 20,
    speed: 1.15,
    range: 30,
    crit: 0.1,
    color: "#ff8a65",
    desc: "Feuerbälle und Explosionen. Verbraucht Mana, löscht Gruppen aus.",
    trees: ["Pyromant", "Flammenmeister"],
    attr2: "foc", price: 190, status: "burn", statusChance: 0.35, block: 0.4,
    combo: [1, 1.05, 1.2], heavyMult: 1.7, arc: 0, projectileSpeed: 36, pellets: 1,
    abilities: [
      { name: "Feuerball", desc: "Explodierendes Geschoss.", cd: 7, mana: 14, mult: 2.2, kind: "projectile", color: "#ff7043" , status: "burn" },
      { name: "Flammennova", desc: "Feuerring um dich herum.", cd: 13, mana: 18, mult: 1.9, kind: "aoe", color: "#ff5722" , status: "burn" },
      { name: "Meteor", desc: "Ein Meteor schlägt vor dir ein.", cd: 22, mana: 30, mult: 3.2, kind: "aoe", color: "#ffb74d" , status: "burn" },
    ],
  },
  lebensstab: {
    id: "lebensstab",
    name: "Lebensstab",
    attr: "foc",
    kind: "magic",
    damage: 13,
    speed: 1.2,
    range: 28,
    crit: 0.05,
    color: "#81c784",
    desc: "Heilung und Lichtmagie. Hält dich und deine Gruppe am Leben.",
    trees: ["Heiler", "Lichtbringer"],
    attr2: "int", price: 190, status: "slow", statusChance: 0.15, block: 0.45,
    combo: [0.95, 1, 1.15], heavyMult: 1.55, arc: 0, projectileSpeed: 34, pellets: 1,
    abilities: [
      { name: "Heilendes Licht", desc: "Starke Heilung auf dich selbst.", cd: 10, mana: 16, mult: 0, kind: "heal", color: "#a5d6a7" },
      { name: "Lichtstrahl", desc: "Brennender Strahl göttlichen Lichts.", cd: 8, mana: 12, mult: 2.0, kind: "projectile", color: "#fff59d" , status: "slow" },
      { name: "Segnung", desc: "Stärkt Schaden und Heilung für 12 Sekunden.", cd: 30, mana: 20, mult: 0, kind: "buff", color: "#c5e1a5" },
    ],
  },
  grossschwert: {
    id: "grossschwert",
    name: "Großschwert",
    attr: "str",
    attr2: "dex",
    kind: "melee",
    damage: 24,
    speed: 0.95,
    range: 3.2,
    crit: 0.1,
    color: "#b0bec5",
    desc: "Riesige Klinge mit weiten Schwüngen. Trifft Gruppen, braucht aber Platz und Timing.",
    trees: ["Klingensturm", "Eisenwache"],
    price: 260, status: "bleed", statusChance: 0.22, block: 0.68,
    combo: [1, 1.1, 1.35], heavyMult: 2.1, arc: 1.45, projectileSpeed: 0, pellets: 1,
    abilities: [
      { name: "Schulterstoß", desc: "Rammstoß, der Gegner betäubt.", cd: 9, mana: 0, mult: 1.8, kind: "strike", color: "#cfd8dc", status: "stun" },
      { name: "Klingentornado", desc: "Wirbelnde Klinge trifft alle Gegner ringsum und lässt sie bluten.", cd: 14, mana: 0, mult: 1.7, kind: "aoe", color: "#90a4ae", status: "bleed", radius: 5 },
      { name: "Erdspalter", desc: "Ein vernichtender Hieb von oben.", cd: 16, mana: 0, mult: 2.9, kind: "strike", color: "#eceff1", status: "bleed" },
    ],
  },
  zweihandaxt: {
    id: "zweihandaxt",
    name: "Zweihandaxt",
    attr: "str",
    kind: "melee",
    damage: 28,
    speed: 0.8,
    range: 3.1,
    crit: 0.14,
    color: "#ff8a65",
    desc: "Die schwerste Klinge von Auralis. Langsam, aber jeder Treffer reißt tiefe Wunden.",
    trees: ["Blutrichter", "Waldspalter"],
    price: 300, status: "bleed", statusChance: 0.38, block: 0.58,
    combo: [1.05, 1.15, 1.4], heavyMult: 2.3, arc: 1.5, projectileSpeed: 0, pellets: 1,
    abilities: [
      { name: "Spalter", desc: "Überkopfhieb, der Rüstungen und Knochen spaltet.", cd: 11, mana: 0, mult: 2.7, kind: "strike", color: "#ff7043", status: "bleed" },
      { name: "Rundumschlag", desc: "Weiter Schwung gegen alle Gegner in der Nähe.", cd: 15, mana: 0, mult: 1.9, kind: "aoe", color: "#e64a19", status: "bleed", radius: 5.5 },
      { name: "Berserkerwut", desc: "Raserei: +28 % Schaden für 12 Sekunden.", cd: 30, mana: 0, mult: 0, kind: "buff", color: "#ffb74d" },
    ],
  },
  speer: {
    id: "speer",
    name: "Speer",
    attr: "dex",
    attr2: "str",
    kind: "melee",
    damage: 17,
    speed: 1.35,
    range: 3.8,
    crit: 0.12,
    color: "#ffe082",
    desc: "Größte Nahkampfreichweite. Stiche halten Gegner auf Abstand, der Wurf trifft aus der Ferne.",
    trees: ["Speerträger", "Jäger"],
    price: 230, status: "bleed", statusChance: 0.2, block: 0.6,
    combo: [0.95, 1, 1.2], heavyMult: 1.7, arc: 0.75, projectileSpeed: 40, pellets: 1,
    abilities: [
      { name: "Durchstoß", desc: "Tiefer Stich, der Blutungen verursacht.", cd: 8, mana: 0, mult: 2.1, kind: "strike", color: "#ffe082", status: "bleed" },
      { name: "Speerwurf", desc: "Wirf den Speer auf ein entferntes Ziel.", cd: 12, mana: 0, mult: 2.3, kind: "projectile", color: "#ffecb3", status: "bleed" },
      { name: "Fegender Schaft", desc: "Fegt Gegner von den Beinen und verlangsamt sie.", cd: 13, mana: 0, mult: 1.4, kind: "aoe", color: "#d7ccc8", status: "slow", radius: 4.5 },
    ],
  },
  rapier: {
    id: "rapier",
    name: "Rapier",
    attr: "dex",
    attr2: "int",
    kind: "melee",
    damage: 14,
    speed: 1.9,
    range: 2.8,
    crit: 0.22,
    color: "#f8bbd0",
    desc: "Blitzschnelle Fechtwaffe mit höchster Kritchance. Belohnt Präzision und Bewegung.",
    trees: ["Fechtmeister", "Blutrose"],
    price: 240, status: "bleed", statusChance: 0.28, block: 0.55,
    combo: [0.9, 0.95, 1.25], heavyMult: 1.5, arc: 0.9, projectileSpeed: 0, pellets: 1,
    abilities: [
      { name: "Riposte", desc: "Parade und Gegenstoß – betäubt das Ziel.", cd: 9, mana: 0, mult: 2.0, kind: "strike", color: "#f48fb1", status: "stun" },
      { name: "Tausend Stiche", desc: "Stichhagel gegen alle Gegner direkt vor dir.", cd: 13, mana: 0, mult: 1.5, kind: "aoe", color: "#ec407a", status: "bleed", radius: 3.6 },
      { name: "Ausfall", desc: "Springe zurück und stich dabei zu.", cd: 11, mana: 0, mult: 1.2, kind: "dash", color: "#fce4ec", status: "bleed" },
    ],
  },
  muskete: {
    id: "muskete",
    name: "Muskete",
    attr: "dex",
    attr2: "int",
    kind: "ranged",
    damage: 34,
    speed: 0.55,
    range: 46,
    crit: 0.2,
    color: "#ffcc80",
    desc: "Langsam zu laden, verheerend auf Distanz. Der schwere Schuss ist ein gezielter Präzisionstreffer.",
    trees: ["Meisterschütze", "Pulverrauch"],
    price: 340, status: "bleed", statusChance: 0.25, block: 0.3,
    combo: [1, 1.05, 1.15], heavyMult: 1.6, arc: 0, projectileSpeed: 95, pellets: 1,
    abilities: [
      { name: "Kopfschuss", desc: "Ein einziger, perfekt gezielter Schuss.", cd: 14, mana: 0, mult: 3.0, kind: "projectile", color: "#ffe0b2", status: "bleed" },
      { name: "Brandgeschoss", desc: "Entzündet das Ziel beim Aufprall.", cd: 12, mana: 0, mult: 2.0, kind: "projectile", color: "#ff7043", status: "burn" },
      { name: "Rauchbombe", desc: "Springe zurück, der Rauch verlangsamt Verfolger.", cd: 16, mana: 0, mult: 0.6, kind: "dash", color: "#bcaaa4", status: "slow" },
    ],
  },
  donnerbuechse: {
    id: "donnerbuechse",
    name: "Donnerbüchse",
    attr: "str",
    attr2: "dex",
    kind: "ranged",
    damage: 11,
    speed: 0.75,
    range: 16,
    crit: 0.1,
    color: "#ffb74d",
    desc: "Schrotflinte für den Nahkampf: fünf Kugeln pro Schuss – aus nächster Nähe ein Albtraum.",
    trees: ["Sturmschütze", "Grabenkampf"],
    price: 320, status: "stun", statusChance: 0.12, block: 0.42,
    combo: [1, 1, 1.1], heavyMult: 1.35, arc: 0, projectileSpeed: 55, pellets: 5,
    abilities: [
      { name: "Schrapnell", desc: "Explosive Ladung gegen alle Gegner vor dir.", cd: 12, mana: 0, mult: 1.8, kind: "aoe", color: "#ffa726", status: "bleed", radius: 6 },
      { name: "Betäubungsschuss", desc: "Wuchtige Kugel, die das Ziel betäubt.", cd: 13, mana: 0, mult: 1.6, kind: "projectile", color: "#ffe082", status: "stun" },
      { name: "Rückstoßsprung", desc: "Der Rückstoß schleudert dich nach hinten in Sicherheit.", cd: 12, mana: 0, mult: 0.9, kind: "dash", color: "#ffcc80" },
    ],
  },
  eisstulpen: {
    id: "eisstulpen",
    name: "Eisstulpen",
    attr: "int",
    attr2: "foc",
    kind: "magic",
    damage: 16,
    speed: 1.3,
    range: 26,
    crit: 0.1,
    color: "#81d4fa",
    desc: "Frostmagie aus beiden Händen: verlangsamt Gegner, friert sie ein und kontrolliert das Schlachtfeld.",
    trees: ["Frostweber", "Eiswache"],
    price: 330, status: "slow", statusChance: 0.4, block: 0.5,
    combo: [0.95, 1, 1.2], heavyMult: 1.65, arc: 0, projectileSpeed: 38, pellets: 1,
    abilities: [
      { name: "Eissplitter", desc: "Scharfer Eissplitter, der das Ziel verlangsamt.", cd: 7, mana: 12, mult: 2.1, kind: "projectile", color: "#b3e5fc", status: "slow" },
      { name: "Frostnova", desc: "Eisring um dich herum – verlangsamt alle Gegner.", cd: 14, mana: 18, mult: 1.6, kind: "aoe", color: "#4fc3f7", status: "slow", radius: 5.5 },
      { name: "Eisgefängnis", desc: "Friert das Ziel komplett ein (Betäubung).", cd: 18, mana: 22, mult: 1.4, kind: "projectile", color: "#e1f5fe", status: "stun" },
    ],
  },
  leerenhandschuh: {
    id: "leerenhandschuh",
    name: "Leerenhandschuh",
    attr: "int",
    attr2: "foc",
    kind: "magic",
    damage: 19,
    speed: 1.05,
    range: 24,
    crit: 0.14,
    color: "#ba68c8",
    desc: "Verbotene Leerenmagie: Verderbnis frisst sich durch Gegner und nährt dich an ihrer Lebenskraft.",
    trees: ["Leerenwirker", "Schattenhand"],
    price: 380, status: "poison", statusChance: 0.3, block: 0.48,
    combo: [1, 1.05, 1.3], heavyMult: 1.85, arc: 0, projectileSpeed: 32, pellets: 1,
    abilities: [
      { name: "Leerenblitz", desc: "Blitz reiner Leere, der Verderbnis (Gift) hinterlässt.", cd: 8, mana: 14, mult: 2.4, kind: "projectile", color: "#ce93d8", status: "poison" },
      { name: "Riss der Leere", desc: "Ein Riss verschlingt und verlangsamt Gegner um dich.", cd: 16, mana: 24, mult: 2.0, kind: "aoe", color: "#7a5fd0", status: "slow", radius: 6 },
      { name: "Seelenraub", desc: "Entreißt Gegnern Lebenskraft und heilt dich.", cd: 20, mana: 20, mult: 1.8, kind: "aoe", color: "#ab47bc", status: "poison", radius: 5, healFrac: 0.22 },
    ],
  },
};

export const WEAPON_IDS = Object.keys(WEAPONS) as WeaponId[];

// Skilltree-Knoten: Baum A (Schaden), Baum B (Überleben/Krit). Jeder Knoten
// kostet 1 Waffenpunkt; Punkte gibt es pro Waffenlevel.
export const SKILL_NODES: { id: string; tree: 0 | 1; name: string; desc: string }[] = [
  { id: "a1", tree: 0, name: "Geschärfte Kante", desc: "+6 % Schaden mit dieser Waffe" },
  { id: "a2", tree: 0, name: "Wucht", desc: "+8 % Schaden schwerer Angriffe" },
  { id: "a3", tree: 0, name: "Meisterhieb", desc: "+10 % Fähigkeitsschaden" },
  { id: "a4", tree: 0, name: "Vernichtung", desc: "+12 % Schaden gegen Gegner unter 30 % Leben" },
  { id: "a5", tree: 0, name: "Tiefenwirkung", desc: "Statuseffekte: +50 % Chance und Schaden" },
  { id: "a6", tree: 0, name: "Tödliche Präzision", desc: "Kritische Treffer machen +25 % Schaden" },
  { id: "b1", tree: 1, name: "Präzision", desc: "+4 % Kritchance" },
  { id: "b2", tree: 1, name: "Zähigkeit", desc: "Blocken kostet 30 % weniger Ausdauer" },
  { id: "b3", tree: 1, name: "Fluss", desc: "Abklingzeiten −15 %" },
  { id: "b4", tree: 1, name: "Meisterschaft", desc: "+15 % Waffen-XP" },
  { id: "b5", tree: 1, name: "Leichtfüßig", desc: "Ausweichen kostet 30 % weniger Ausdauer" },
  { id: "b6", tree: 1, name: "Lebensraub", desc: "Heilt 3 % deines verursachten Schadens" },
  { id: "a7", tree: 0, name: "Vernichtender Schwung", desc: "+12 % Schaden schwerer Angriffe" },
  { id: "a8", tree: 0, name: "Elementarader", desc: "Statuseffekte verursachen +50 % Schaden" },
  { id: "a9", tree: 0, name: "Meister der Waffe", desc: "+8 % Schaden mit dieser Waffe" },
  { id: "a10", tree: 0, name: "Zorn von Auralis", desc: "+6 % Kritchance" },
  { id: "b7", tree: 1, name: "Ausdauerfluss", desc: "Ausdauer regeneriert 40 % schneller" },
  { id: "b8", tree: 1, name: "Schildwall", desc: "Blocken mindert 10 % mehr Schaden" },
  { id: "b9", tree: 1, name: "Zweiter Wind", desc: "Heilt 4 % Leben bei jedem besiegten Gegner" },
  { id: "b10", tree: 1, name: "Unbeugsam", desc: "Du erleidest 8 % weniger Schaden" },
];

export const ITEMS: Record<
  string,
  { name: string; icon: string; value: number; desc: string }
> = {
  holz: { name: "Grünholz", icon: "🪵", value: 3, desc: "Frisches Holz aus dem Wald von Auralis." },
  erz: { name: "Eisenerz", icon: "⛏️", value: 5, desc: "Rohes Erz aus den Bergadern." },
  kraut: { name: "Heilkraut", icon: "🌿", value: 4, desc: "Duftendes Kraut für Tränke und Küche." },
  leder: { name: "Rohleder", icon: "🐺", value: 6, desc: "Von erlegten Tieren gehäutet." },
  fisch: { name: "Silberfisch", icon: "🐟", value: 7, desc: "Aus dem Stillsee geangelt." },
  fleisch: { name: "Wildbret", icon: "🍖", value: 5, desc: "Frisches Fleisch für die Küche." },
  stahlplatte: { name: "Stahlplatte", icon: "🛡️", value: 95, desc: "Gewalzte Rüstungsplatte aus der Berufshaus-Produktion – Rüstungsbauer und Händler kaufen sie." },
  klingenrohling: { name: "Klingenrohling", icon: "🗡️", value: 70, desc: "Geschmiedeter Rohling, aus dem Waffenschmiede fertige Klingen machen." },
  lederpanzer: { name: "Lederpanzer-Teil", icon: "🧥", value: 60, desc: "Gehärtetes Lederpanzer-Teil aus der Gerberei – Grundlage leichter Rüstung." },
  eisenbarren: { name: "Eisenbarren", icon: "🧱", value: 16, desc: "Veredeltes Eisen für Schmiedearbeiten." },
  holzbrett: { name: "Holzbrett", icon: "🪚", value: 10, desc: "Gesägtes Brett für Bau und Möbel." },
  lederriemen: { name: "Lederriemen", icon: "🎗️", value: 14, desc: "Gegerbtes, geschmeidiges Leder." },
  heiltrank: { name: "Heiltrank (Crafting)", icon: "❤️", value: 25, desc: "Selbst gebraut: stellt sofort 35 % Leben wieder her – stärker als Basar-Ware. (Taste 7/H)" },
  manatrank: { name: "Manatrank (Crafting)", icon: "💙", value: 20, desc: "Selbst gebraut: stellt sofort 75 % Mana wieder her – stärker als Basar-Ware. (Taste 8/G)" },
  grossmanatrank: { name: "Großer Manatrank (Crafting)", icon: "🔮", value: 65, desc: "Selbst gebraut: stellt sofort 100 % Mana wieder her – der stärkste Manatrank, besser als jede NPC-Ware. (Taste 8/G)" },
  schwacher_heiltrank: { name: "Schwacher Heiltrank", icon: "🧪", value: 12, desc: "Basar-Ware (Grauwacht): stellt 18 % Leben wieder her. Selbst gebraute Tränke sind stärker." },
  schwacher_manatrank: { name: "Schwacher Manatrank", icon: "🧪", value: 10, desc: "Basar-Ware (Grauwacht): stellt 30 % Mana wieder her. Selbst gebraute Tränke sind stärker." },
  guter_heiltrank: { name: "Guter Heiltrank", icon: "🧪", value: 22, desc: "Basar-Ware (Salzhafen/Rebenhain/Windhöhe): stellt 26 % Leben wieder her." },
  guter_manatrank: { name: "Guter Manatrank", icon: "🧪", value: 18, desc: "Basar-Ware (Salzhafen/Rebenhain/Windhöhe): stellt 45 % Mana wieder her." },
  starker_heiltrank: { name: "Starker Heiltrank", icon: "🧪", value: 38, desc: "Basar-Ware (Frostmark/Nebelmoor/Sandmeer): stellt 38 % Leben wieder her." },
  starker_manatrank: { name: "Starker Manatrank", icon: "🧪", value: 32, desc: "Basar-Ware (Frostmark/Nebelmoor/Sandmeer): stellt 60 % Mana wieder her." },
  meister_heiltrank: { name: "Meister-Heiltrank (Basar)", icon: "🧪", value: 58, desc: "Beste Basar-Ware (Aschenlande/Sturmhafen/Yumara): stellt 50 % Leben wieder her. Großer Crafting-Heiltrank (70 %) bleibt besser." },
  meister_manatrank: { name: "Meister-Manatrank (Basar)", icon: "🧪", value: 50, desc: "Beste Basar-Ware (Aschenlande/Sturmhafen/Yumara): stellt 70 % Mana wieder her. Crafting-Manatränke (75/100 %) bleiben besser." },
  mahlzeit: { name: "Herzhafte Mahlzeit", icon: "🍲", value: 30, desc: "+15 % Schaden für 3 Minuten." },
  edelstein: { name: "Auralis-Splitter", icon: "💎", value: 90, desc: "Seltenes Kristall aus Elitegegnern." },
  trophaee: { name: "Trophäe", icon: "🏆", value: 150, desc: "Für dein Haus – erhöht deinen Ruhm." },
  tiefenherzsplitter: { name: "Tiefenherz-Splitter", icon: "💚", value: 900, desc: "Pulsierender Kristallsplitter aus dem 20er-Raid „Das Tiefenherz“ unter der Tiefenstadt. Seltenste Raid-Beute von Auralis." },
  // Stufe 27: Trophäen mit Attribut-Bonus (aufgestellt im Haus, bis trophySlots)
  trophaee_staerke: { name: "Trophäe der Stärke", icon: "💪", value: 260, desc: "Für dein Haus – aufgestellt +3 Stärke." },
  trophaee_ruestung: { name: "Trophäe der Rüstung", icon: "🛡️", value: 240, desc: "Für dein Haus – aufgestellt +2 Konstitution." },
  trophaee_glueck: { name: "Trophäe des Glücks", icon: "🍀", value: 240, desc: "Für dein Haus – aufgestellt +2 Fokus." },
  frostkristall: { name: "Frostkristall", icon: "❄️", value: 65, desc: "Eiskalter Kristall aus der Frostmark. Wertvoll für Händler und Alchemisten." },
  karathrelikt: { name: "Relikt von Karath", icon: "🏺", value: 220, desc: "Seltene Grabbeute aus der Expedition „Grab von Karath“." },
  frostessenz: { name: "Frostessenz", icon: "🧊", value: 260, desc: "Reine Kälte aus der Frosthöhle. Alchemisten zahlen Höchstpreise." },
  moorherz: { name: "Herz des Moores", icon: "🫀", value: 240, desc: "Pulsierendes Herz der versunkenen Ruine im Nebelmoor." },
  // Stufe 4: seltene Rohstoffe, Veredelung, Fischarten, Möbel
  silbererz: { name: "Silbererz", icon: "🩶", value: 34, desc: "Seltenes Erz aus reichen Adern in Eisenzähnen und Windhöhe." },
  hartholz: { name: "Hartholz", icon: "🌳", value: 22, desc: "Dichtes Holz alter Eichen – für Möbel und Waffen." },
  mondblume: { name: "Mondblume", icon: "🌸", value: 28, desc: "Seltene Blume aus Moor und Ruinen. Stark in der Alchemie." },
  faser: { name: "Flachsfaser", icon: "🌾", value: 6, desc: "Pflanzenfaser für die Weberei." },
  dickesleder: { name: "Dickes Leder", icon: "🦬", value: 24, desc: "Zähes Leder großer Tiere – für schwere Rüstung." },
  karpfen: { name: "Stillsee-Karpfen", icon: "🐠", value: 14, desc: "Kräftiger Fisch aus dem Stillsee." },
  goldkarpfen: { name: "Goldkarpfen", icon: "✨", value: 180, desc: "Legendär seltener Fang! Sammler zahlen Höchstpreise." },
  stahlbarren: { name: "Stahlbarren", icon: "⚙️", value: 52, desc: "Hochwertiger Stahl für Waffen und Rüstung." },
  silberbarren: { name: "Silberbarren", icon: "🥈", value: 85, desc: "Reines Silber für Schmuck und arkanes Handwerk." },
  stoff: { name: "Leinenstoff", icon: "🧵", value: 18, desc: "Gewebter Stoff für Kleidung, Segel und Möbel." },
  seidenstoff: { name: "Seidenstoff", icon: "🎀", value: 64, desc: "Feiner Stoff aus Mondblumenfasern." },
  geschliffenersplitter: { name: "Geschliffener Auralis-Splitter", icon: "💠", value: 240, desc: "Juwelengeschliffenes Kristall – Kern hochwertiger Ausrüstung." },
  arkanessenz: { name: "Arkane Essenz", icon: "🌀", value: 110, desc: "Konzentrierte Magie für arkanes Handwerk." },
  zahnrad: { name: "Präzisions-Zahnrad", icon: "⚙", value: 46, desc: "Ingenieurskunst: für Armbrüste, Fallen und Mechanik." },
  festmahl: { name: "Festmahl", icon: "🍗", value: 85, desc: "+15 % Schaden und +10 % XP für 6 Minuten." },
  grossheiltrank: { name: "Großer Heiltrank (Crafting)", icon: "💖", value: 70, desc: "Selbst gebraut: stellt sofort 70 % Leben wieder her – der stärkste Heiltrank, besser als jede NPC-Ware. (Taste 7/H)" },
  moebel_stuhl: { name: "Holzstuhl", icon: "🪑", value: 40, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_tisch: { name: "Esstisch", icon: "🍽️", value: 95, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_bett: { name: "Federbett", icon: "🛏️", value: 160, desc: "Möbel für dein Haus – mehr Komfort, längerer Ausruh-Buff." },
  moebel_schrank: { name: "Kleiderschrank", icon: "🚪", value: 140, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_teppich: { name: "Wollteppich", icon: "🟥", value: 75, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_regal: { name: "Bücherregal", icon: "📚", value: 120, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_pflanze: { name: "Topfpflanze", icon: "🪴", value: 55, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_kerzen: { name: "Kerzenständer", icon: "🕯️", value: 65, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  // Stufe 5: Endgame-Aufwertungsressource
  umbralsplitter: { name: "Umbral-Splitter", icon: "🌑", value: 45, desc: "Aus Expeditionen, Weltbossen und mutierten Dungeons. Wertet seltene Ausrüstung auf (Endgame-Fenster)." },
  // Stufe 7: Fischarten & Köder (Angeln mit Levelsystem 1–200)
  barsch: { name: "Flussbarsch", icon: "🐟", value: 9, desc: "Kleiner, kampflustiger Fisch aus See und Fluss." },
  hecht: { name: "Stillsee-Hecht", icon: "🦈", value: 26, desc: "Raubfisch mit scharfen Zähnen. Beißt am liebsten in der Dämmerung." },
  forelle: { name: "Regenbogenforelle", icon: "🌈", value: 18, desc: "Schillernde Forelle aus klarem Wasser." },
  aal: { name: "Moor-Aal", icon: "🐍", value: 32, desc: "Glitschiger Nachtfisch aus dem Nebelmoor." },
  makrele: { name: "Südmeer-Makrele", icon: "🐠", value: 15, desc: "Schneller Schwarmfisch vor der Südküste." },
  seebarsch: { name: "Salzhafen-Seebarsch", icon: "🐡", value: 38, desc: "Edler Speisefisch aus dem Hafenbecken." },
  thunfisch: { name: "Blauflossen-Thunfisch", icon: "🐋", value: 95, desc: "Großer Kämpfer aus dem Südmeer. Nur für erfahrene Angler." },
  oasenfisch: { name: "Goldener Oasenfisch", icon: "🏜️", value: 70, desc: "Seltenheit aus der Sandmeer-Oase." },
  mondfisch: { name: "Mondfisch", icon: "🌙", value: 140, desc: "Leuchtet silbern in der Nacht. Sehr seltener Fang." },
  // Stufe 16: legendäre Fische – nur an den besten Angelstellen und erst
  // mit maximalem Angel-Level (200) zu fangen.
  sternenkarpfen: { name: "Sternenkarpfen", icon: "🌟", value: 1500, desc: "Legendärer Fang! Schuppen wie Sternenlicht. Nur an Meister-Angelstellen mit Angel-Level 200." },
  auralisleviathan: { name: "Auralis-Leviathan", icon: "🐉", value: 2500, desc: "Legendärer Fang! Der sagenhafte Leviathan von Auralis. Nur an Meister-Angelstellen mit Angel-Level 200." },
  koeder_wurm: { name: "Wurmköder", icon: "🪱", value: 2, desc: "Klassischer Köder. +Bissgeschwindigkeit." },
  koeder_brot: { name: "Brotköder", icon: "🍞", value: 3, desc: "Lockt Karpfen und Friedfische an." },
  koeder_glitzer: { name: "Glitzerköder", icon: "✨", value: 12, desc: "Lockt seltene Fische an. Für Meisterangler." },
  // Stufe 8: Aschenlande (Vulkanland) & Rebenhain (Hügelland)
  obsidian: { name: "Obsidian", icon: "🖤", value: 58, desc: "Vulkanglas aus den Aschenlanden. Scharf wie eine Klinge – für Set-Rüstung und Waffen-Skins." },
  schwefel: { name: "Schwefel", icon: "🟡", value: 34, desc: "Gelbes Mineral von den Lavafeldern. Alchemisten und Schmiede zahlen gut dafür." },
  glutkern: { name: "Glutkern", icon: "🔥", value: 320, desc: "Pulsierender Kern aus dem Herzen des Vulkans. Seltenster Rohstoff der Aschenlande." },
  trauben: { name: "Rebenhain-Trauben", icon: "🍇", value: 16, desc: "Süße Trauben von den Weinbergen des Hügellands." },
  wein: { name: "Rebenhain-Wein", icon: "🍷", value: 95, desc: "Edler Wein aus Rebenhain. +15 % Schaden für 4 Minuten." },
  honig: { name: "Hügelhonig", icon: "🍯", value: 28, desc: "Goldener Honig von den Bienenstöcken in Rebenhain." },
  kellerrelikt: { name: "Kellerrelikt", icon: "🍾", value: 280, desc: "Versiegelte Reliktflasche aus den Katakomben unter Rebenhain. Sammler und Alchemisten zahlen gut." },
  sturmsiegel: { name: "Sturmsiegel", icon: "⚡", value: 420, desc: "Geladenes Siegel aus dem Raid „Sturmthron von Veyra“. Knistert vor alter Sturmmagie." },
  schatzkarte: { name: "Schatzkarte", icon: "🗺️", value: 0, desc: "Eine vergilbte Karte mit Rätselhinweis. Siehe Questlog → Schätze." },
  // Stufe 10: Pirateninsel Sturmhafen
  kokosnuss: { name: "Kokosnuss", icon: "🥥", value: 14, desc: "Von den Palmen der Pirateninsel. Für Rum, Küche und Durst." },
  ananas: { name: "Insel-Ananas", icon: "🍍", value: 22, desc: "Süße Frucht aus Sturmhafen – Piraten schwören darauf." },
  rum: { name: "Piratenrum", icon: "🥃", value: 85, desc: "Starker Rum aus Sturmhafen. +15 % Schaden für 4 Minuten (im Inventar benutzen)." },
  perle: { name: "Südseeperle", icon: "🦪", value: 120, desc: "Schimmernde Perle aus den Perlenbänken vor Sturmhafen. Juweliere zahlen Höchstpreise." },
  koralle: { name: "Rote Koralle", icon: "🪸", value: 66, desc: "Koralle aus dem Riff der Pirateninsel – für Schmuck und Deko." },
  piratengold: { name: "Piraten-Dublonen", icon: "🪙", value: 180, desc: "Goldmünzen der Piraten von Sturmhafen. Beute von Piraten und ihrem Kapitän." },
  krakenzahn: { name: "Krakenzahn", icon: "🦑", value: 520, desc: "Riesiger Zahn des Krakenkapitäns – Trophäe und Schmuckmaterial zugleich." },
  papageifeder: { name: "Papageienfeder", icon: "🪶", value: 30, desc: "Bunte Feder der Inselpapageien. Für Hüte, Pfeile und Deko." },
  papageifisch: { name: "Papageifisch", icon: "🐠", value: 44, desc: "Farbenprächtiger Rifffisch vor der Pirateninsel. Nur für erfahrene Angler." },
  // Stufe 10: Housing-Deko
  moebel_wandbild: { name: "Wandbild", icon: "🖼️", value: 110, desc: "Deko für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_aquarium: { name: "Aquarium", icon: "🐠", value: 240, desc: "Deko für dein Haus – mit kleinen Fischen. Im Einrichtungsmodus platzieren." },
  moebel_globus: { name: "Weltkugel von Auralis", icon: "🌐", value: 200, desc: "Deko für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_waffenstaender: { name: "Waffenständer", icon: "⚔️", value: 170, desc: "Deko für dein Haus – zeigt deine Waffen. Im Einrichtungsmodus platzieren." },
  moebel_blumenkasten: { name: "Blumenkasten", icon: "🌺", value: 80, desc: "Deko für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_modellschiff: { name: "Modellschiff", icon: "⛵", value: 260, desc: "Deko für dein Haus – ein Piratenschiff im Kleinformat. Im Einrichtungsmodus platzieren." },
  // Stufe 11: Dschungelinsel Yumara
  banane: { name: "Yumara-Banane", icon: "🍌", value: 12, desc: "Süße Frucht von den Bananenstauden der Dschungelinsel. Auch Futter für Reittiere." },
  kakao: { name: "Kakaobohnen", icon: "🍫", value: 26, desc: "Edle Bohnen aus Yumara – für heiße Schokolade und Festmähler." },
  orchidee: { name: "Dschungel-Orchidee", icon: "🌺", value: 42, desc: "Seltene Blüte aus dem tiefen Dschungel. Stark in der Alchemie." },
  jade: { name: "Yumara-Jade", icon: "🟢", value: 95, desc: "Grüner Tempelstein aus den Ruinen von Yumara – Kern der Tempelwacht-Rüstung." },
  mahagoni: { name: "Mahagoniholz", icon: "🪵", value: 38, desc: "Dichtes, rotes Edelholz aus dem Dschungel – für Möbel und Waffen." },
  pantherfell: { name: "Jaguarfell", icon: "🐆", value: 88, desc: "Geflecktes Fell der Dschungeljaguare. Gerber zahlen Höchstpreise." },
  tempelrelikt: { name: "Tempelrelikt von Yumara", icon: "🗿", value: 340, desc: "Geschnitzte Steinfigur aus dem Sonnentempel. Sammler und Priester zahlen gut." },
  sonnenscheibe: { name: "Sonnenscheibe", icon: "☀️", value: 640, desc: "Goldene Scheibe des Sonnenjaguars – das heiligste Zeichen von Yumara." },
  piranhafisch: { name: "Dschungel-Piranha", icon: "🐟", value: 36, desc: "Kleiner Fisch mit großen Zähnen aus den Gewässern vor Yumara." },
  // Stufe 12: neue Möbel fürs Housing
  moebel_sessel: { name: "Ledersessel", icon: "🛋️", value: 150, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_kommode: { name: "Eichenkommode", icon: "🗄️", value: 130, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_kuechenzeile: { name: "Küchenzeile", icon: "🍳", value: 280, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_badewanne: { name: "Kupfer-Badewanne", icon: "🛁", value: 320, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_klavier: { name: "Klavier", icon: "🎹", value: 650, desc: "Möbel für dein Haus – für Musikabende. Im Einrichtungsmodus platzieren." },
  moebel_gartenbank: { name: "Gartenbank", icon: "🌳", value: 120, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_brunnen: { name: "Zierbrunnen", icon: "⛲", value: 480, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  moebel_kaminecke: { name: "Kamin-Ecke", icon: "🔥", value: 390, desc: "Möbel für dein Haus – im Einrichtungsmodus platzieren." },
  // Stufe 13: PvP/Krieg/Endgame
  ehrenmarke: { name: "Ehrenmarke", icon: "🎖️", value: 60, desc: "PvP-Währung aus Arena, Duellen, Außenposten-Rush und Kopfgeldern. Einlösbar beim Endgame-Händler." },
  kriegssiegel: { name: "Kriegssiegel", icon: "🏰", value: 140, desc: "Aus Gebietskriegen und Belagerungen. Für Festungsausbau und Endgame-Händler." },
  leerenessenz: { name: "Leerenessenz", icon: "🌌", value: 220, desc: "Aus mutierten Expeditionen und Raids. Für legendäre Waffen und Endgame-Händler." },
  belagerungsmaterial: { name: "Belagerungsmaterial", icon: "🪵", value: 45, desc: "Holz, Seile und Eisen für Katapulte, Rammböcke und Verteidigungsanlagen." },
};

export type FishingRegion = "see" | "fluss" | "meer" | "hafen" | "moor" | "oase";
export interface FishSpecies {
  id: string; name: string; icon: string; regions: FishingRegion[];
  minLevel: number; weight: number; xp: number; minKg: number; maxKg: number;
  time: "immer" | "tag" | "nacht" | "daemmerung"; rare?: boolean;
}
/** Fischarten je Region, Wassertiefe (Angelplatz) und Tageszeit. */
export const FISH_SPECIES: FishSpecies[] = [
  { id: "barsch", name: "Flussbarsch", icon: "🐟", regions: ["see", "fluss"], minLevel: 1, weight: 30, xp: 14, minKg: 0.2, maxKg: 1.4, time: "immer" },
  { id: "fisch", name: "Silberfisch", icon: "🐟", regions: ["see", "fluss", "meer"], minLevel: 1, weight: 30, xp: 16, minKg: 0.3, maxKg: 1.8, time: "daemmerung" },
  { id: "karpfen", name: "Stillsee-Karpfen", icon: "🐠", regions: ["see", "fluss"], minLevel: 5, weight: 18, xp: 26, minKg: 1, maxKg: 6, time: "immer" },
  { id: "forelle", name: "Regenbogenforelle", icon: "🌈", regions: ["see", "fluss"], minLevel: 10, weight: 14, xp: 34, minKg: 0.4, maxKg: 2.6, time: "tag" },
  { id: "hecht", name: "Stillsee-Hecht", icon: "🦈", regions: ["see", "moor"], minLevel: 20, weight: 10, xp: 52, minKg: 1.5, maxKg: 9, time: "daemmerung" },
  { id: "makrele", name: "Südmeer-Makrele", icon: "🐠", regions: ["meer", "hafen"], minLevel: 1, weight: 30, xp: 18, minKg: 0.3, maxKg: 1.6, time: "tag" },
  { id: "seebarsch", name: "Salzhafen-Seebarsch", icon: "🐡", regions: ["hafen", "meer"], minLevel: 15, weight: 14, xp: 46, minKg: 0.8, maxKg: 5, time: "immer" },
  { id: "thunfisch", name: "Blauflossen-Thunfisch", icon: "🐋", regions: ["meer"], minLevel: 40, weight: 6, xp: 110, minKg: 8, maxKg: 42, time: "tag", rare: true },
  { id: "aal", name: "Moor-Aal", icon: "🐍", regions: ["moor", "fluss"], minLevel: 12, weight: 16, xp: 42, minKg: 0.5, maxKg: 3.2, time: "nacht" },
  { id: "oasenfisch", name: "Goldener Oasenfisch", icon: "🏜️", regions: ["oase"], minLevel: 25, weight: 12, xp: 80, minKg: 0.4, maxKg: 2.2, time: "tag", rare: true },
  { id: "mondfisch", name: "Mondfisch", icon: "🌙", regions: ["see", "meer", "moor"], minLevel: 50, weight: 3, xp: 180, minKg: 2, maxKg: 12, time: "nacht", rare: true },
  { id: "goldkarpfen", name: "Goldkarpfen", icon: "✨", regions: ["see", "oase"], minLevel: 30, weight: 2, xp: 220, minKg: 1, maxKg: 4, time: "daemmerung", rare: true },
  { id: "papageifisch", name: "Papageifisch", icon: "🐠", regions: ["meer", "hafen"], minLevel: 25, weight: 8, xp: 95, minKg: 0.6, maxKg: 4.5, time: "tag", rare: true },
  { id: "piranhafisch", name: "Dschungel-Piranha", icon: "🐟", regions: ["meer", "hafen"], minLevel: 18, weight: 10, xp: 78, minKg: 0.4, maxKg: 2.8, time: "tag", rare: true },
  // Stufe 16: legendär – erst bei maximalem Angel-Level (200) und nur an
  // Angelstellen der Stufe 4–5 (siehe FISHING_SPOTS).
  { id: "sternenkarpfen", name: "Sternenkarpfen", icon: "🌟", regions: ["see", "oase", "moor"], minLevel: 200, weight: 1, xp: 900, minKg: 4, maxKg: 14, time: "nacht", rare: true },
  { id: "auralisleviathan", name: "Auralis-Leviathan", icon: "🐉", regions: ["meer", "hafen"], minLevel: 200, weight: 1, xp: 1200, minKg: 25, maxKg: 80, time: "immer", rare: true },
];

/**
 * Stufe 16: Angelstellen mit Levelsystem. Jede Stelle hat ein erforderliches
 * Angel-Level (1–200) und eine Güte-Stufe (1–5): bessere Stelle = seltenere
 * Fische, mehr XP, schwerere Fänge und Schatz-Chancen. Legendärer Loot
 * (legendäre Fische + legendäre Ausrüstung) ist erst mit Angel-Level 200
 * an Stellen der Stufe 4–5 möglich. Positionen stehen an Ufer/Kai/Steg,
 * der Wurf landet im Wasser davor.
 */
export interface FishingSpot {
  id: string; name: string; region: FishingRegion;
  x: number; z: number;
  /** Erforderliches Angel-Level (gesperrt darunter). */
  reqLevel: number;
  /** Güte 1 (einfach) bis 5 (Meisterstelle). */
  tier: 1 | 2 | 3 | 4 | 5;
  loot: string;
}
export const FISHING_SPOTS_RAW: FishingSpot[] = [
  { id: "stillsee-steg", name: "Stillsee-Steg", region: "see", x: -18, z: -39, reqLevel: 1, tier: 1, loot: "Barsch, Silberfisch, Karpfen" },
  { id: "silberfluss", name: "Silberfluss-Ufer", region: "fluss", x: -28.5, z: 28, reqLevel: 10, tier: 2, loot: "Forelle, Karpfen, Aal" },
  { id: "suedmeer-kueste", name: "Südmeer-Küste", region: "meer", x: 48, z: 133, reqLevel: 15, tier: 2, loot: "Makrele, Silberfisch, Seebarsch" }, // Stufe 59: ans echte Ufer (vorher kein Wasser im Wurfradius)
  { id: "salzhafen-kai", name: "Kai von Salzhafen", region: "hafen", x: -152, z: 132, reqLevel: 25, tier: 2, loot: "Seebarsch, Makrele, Papageifisch" },
  { id: "moor-teich", name: "Moor-Teich", region: "moor", x: 176, z: 80, reqLevel: 40, tier: 3, loot: "Moor-Aal, Hecht, Mondfisch (nachts)" },
  { id: "oase", name: "Oase im Sandmeer", region: "oase", x: 221, z: -38, reqLevel: 60, tier: 3, loot: "Goldener Oasenfisch, Goldkarpfen" },
  { id: "sturmhafen-kai", name: "Kai von Sturmhafen", region: "hafen", x: -285, z: 176, reqLevel: 85, tier: 4, loot: "Papageifisch, Thunfisch, Schätze" }, // Stufe 59: ans Wasser gerückt
  { id: "yumara-kai", name: "Kai von Yumara", region: "hafen", x: 235, z: 171, reqLevel: 110, tier: 4, loot: "Piranha, Papageifisch, Schätze" }, // Stufe 59: ans Wasser gerückt
  { id: "stillsee-tiefe", name: "Stillsee-Tiefenstelle (Westufer)", region: "see", x: -59.5, z: -42, reqLevel: 140, tier: 5, loot: "Hecht, Goldkarpfen, Mondfisch, Schätze" },
  { id: "tiefwasser", name: "Tiefwasser vor der Südküste", region: "meer", x: 64, z: 136, reqLevel: 170, tier: 5, loot: "Thunfisch, Mondfisch, große Schätze" }, // Stufe 59: ans echte Ufer
  { id: "spiegelsee", name: "Spiegelsee (Königssteppe)", region: "see", x: -140, z: -476, reqLevel: 45, tier: 3, loot: "Hecht, Karpfen, Goldkarpfen" }, // Stufe 54
  { id: "smaragdsee", name: "Smaragdsee (Smaragdlande)", region: "see", x: 700, z: 74, reqLevel: 55, tier: 4, loot: "Hecht, Goldkarpfen, Mondfisch, Schätze" }, // Stufe 55
  { id: "mondsee", name: "Mondsee (Mondlande)", region: "see", x: -900, z: -256, reqLevel: 20, tier: 3, loot: "Hecht, Karpfen, Mondfisch (nachts)" }, // Stufe 60
  { id: "mondhafen-kai", name: "Kai von Mondhafen (Mondlande)", region: "hafen", x: -640, z: 244, reqLevel: 35, tier: 3, loot: "Seebarsch, Makrele, Mondfisch, Schätze" }, // Stufe 60
  // Stufe 63 (Rainer): mehr Teiche zum Fischen in den Mondlanden –
  // Dorfteiche bei den neuen Bauerndörfern + Mondwald/Moor/Silberdorf.
  { id: "silberacker-teich", name: "Silberacker-Teich", region: "see", x: -688, z: 8, reqLevel: 5, tier: 2, loot: "Barsch, Silberfisch, Karpfen" },
  { id: "silberdorf-teich", name: "Silberdorf-Teich", region: "see", x: -848, z: 164, reqLevel: 10, tier: 2, loot: "Karpfen, Barsch, Forelle" },
  { id: "lichterau-teich", name: "Lichterau-Teich", region: "see", x: -1048, z: -240, reqLevel: 25, tier: 3, loot: "Forelle, Hecht, Karpfen" },
  { id: "mondwald-teich", name: "Mondwald-Teich", region: "see", x: -884, z: -184, reqLevel: 40, tier: 3, loot: "Hecht, Mondfisch (nachts), Karpfen" },
  { id: "moorhof-teich", name: "Moorhof-Teich", region: "moor", x: -1128, z: 164, reqLevel: 55, tier: 4, loot: "Moor-Aal, Hecht, Mondfisch (nachts), Schätze" },
  { id: "sternenfeld-teich", name: "Sternenfeld-Teich", region: "see", x: -952, z: -476, reqLevel: 75, tier: 4, loot: "Hecht, Goldkarpfen, Mondfisch, Schätze" },
  // Stufe 64: Sturmlande (Fraktion 3 · Sturmklinge)
  { id: "sturmsee", name: "Sturmsee (Sturmlande)", region: "see", x: -900, z: 1276, reqLevel: 20, tier: 3, loot: "Hecht, Karpfen, Seebarsch" },
  { id: "segelhafen-kai", name: "Kai von Segelhafen", region: "hafen", x: -640, z: 1236, reqLevel: 35, tier: 3, loot: "Makrele, Seebarsch, Thunfisch" },
  { id: "rotsegel-teich", name: "Rotsegel-Teich", region: "see", x: -652, z: 724, reqLevel: 5, tier: 2, loot: "Barsch, Silberfisch, Karpfen" },
  { id: "sturmacker-teich", name: "Sturmacker-Teich", region: "see", x: -848, z: 1128, reqLevel: 25, tier: 3, loot: "Forelle, Hecht, Karpfen" },
];
export const FISHING_SPOTS: FishingSpot[] = scaleXZ(FISHING_SPOTS_RAW);
export const FISHING_MAX_LEVEL = 200;
export function fishingSpotById(id: string | undefined): FishingSpot | undefined {
  return FISHING_SPOTS.find((sp) => sp.id === id);
}
export const FISHING_BAITS = [
  { id: "keiner", name: "Ohne Köder", icon: "🎣", price: 0, desc: "Geht auch – dauert nur länger." },
  { id: "koeder_wurm", name: "Wurmköder", icon: "🪱", price: 4, desc: "Fische beißen deutlich schneller." },
  { id: "koeder_brot", name: "Brotköder", icon: "🍞", price: 6, desc: "Mehr Karpfen und Friedfische." },
  { id: "koeder_glitzer", name: "Glitzerköder", icon: "✨", price: 25, desc: "Seltene Fische beißen öfter." },
];
/** Angel-Level 1–200 aus gesammelter Angel-XP. */
export function fishingLevelFromXp(totalXp: number): { level: number; into: number; need: number } {
  let level = 1;
  let rest = Math.max(0, totalXp);
  while (level < 200) {
    const need = Math.round(55 * Math.pow(level, 1.22));
    if (rest < need) return { level, into: rest, need };
    rest -= need;
    level++;
  }
  return { level: 200, into: 0, need: 1 };
}

export interface Recipe {
  id: string;
  name: string;
  profession: string;
  station: string;
  needs: Record<string, number>;
  gives: Record<string, number>;
  xp: number;
  desc: string;
  /** Stellt diese Waffe her (schaltet sie dauerhaft frei). */
  weapon?: WeaponId;
  /** Stufe 4: Mindest-Berufslevel für dieses Rezept. */
  minLevel?: number;
  /** Stufe 4: erzeugt Ausrüstung (Qualität steigt mit Handwerkslevel). */
  gearKind?: "armor" | "weapon" | "jewelry";
  /** Stufe 4: Qualitätsbonus des Rezepts (0 = normal). */
  quality?: number;
  /** Stufe 8: erzeugt ein Teil dieses Ausrüstungs-Sets (ID aus GEAR_SETS). */
  setId?: string;
  /** Stufe 8: schaltet diesen Waffen-Skin frei (ID aus WEAPON_SKINS). */
  skinId?: string;
  /** Stufe 12: seltenes Rezept – erst nach Dungeon-/Weltboss-Sieg erlernbar. */
  rareUnlock?: { kind: "dungeon" | "boss"; id: string; label: string };
}

export const PROFESSIONS: Record<string, string> = {
  holzfaellen: "Holzfällen",
  bergbau: "Bergbau",
  ernten: "Ernten",
  haeuten: "Häuten",
  angeln: "Angeln",
  schmieden: "Waffenschmiedekunst",
  ruestung: "Rüstungsschmiedekunst",
  ingenieur: "Ingenieurskunst",
  juwelen: "Juwelenschleifen",
  arkan: "Arkanes Handwerk",
  alchemie: "Alchemie",
  kochen: "Kochen",
  lederarbeit: "Lederverarbeitung",
  weberei: "Weberei",
  holzarbeit: "Holzverarbeitung",
  schmelzen: "Schmelzen",
  moebel: "Möbelherstellung",
};

/** Stufe 4: Berufsgruppen fürs übersichtliche Rezeptbuch. */
export const PROFESSION_GROUPS: { name: string; ids: string[] }[] = [
  { name: "Sammelberufe", ids: ["bergbau", "holzfaellen", "ernten", "haeuten", "angeln"] },
  { name: "Veredelung", ids: ["schmelzen", "holzarbeit", "lederarbeit", "weberei"] },
  { name: "Handwerk", ids: ["schmieden", "ruestung", "ingenieur", "juwelen", "arkan", "alchemie", "kochen", "moebel"] },
];

export const GATHER_PROFESSIONS = ["bergbau", "holzfaellen", "ernten", "haeuten", "angeln"];

/** Stufe 4: Werkzeuge je Sammelberuf – bessere Stufe = mehr Ertrag, schneller, seltenere Funde. */
export const GATHER_TOOLS: Record<string, { name: string; price: number }[]> = {
  bergbau: [
    { name: "Einfache Spitzhacke", price: 0 },
    { name: "Eisen-Spitzhacke", price: 120 },
    { name: "Stahl-Spitzhacke", price: 380 },
    { name: "Meister-Spitzhacke", price: 950 },
  ],
  holzfaellen: [
    { name: "Einfache Axt", price: 0 },
    { name: "Eisen-Holzaxt", price: 110 },
    { name: "Stahl-Holzaxt", price: 350 },
    { name: "Meister-Holzaxt", price: 900 },
  ],
  ernten: [
    { name: "Einfache Sichel", price: 0 },
    { name: "Eisen-Sichel", price: 90 },
    { name: "Silber-Sichel", price: 320 },
    { name: "Mond-Sichel", price: 850 },
  ],
  haeuten: [
    { name: "Einfaches Messer", price: 0 },
    { name: "Jagdmesser", price: 100 },
    { name: "Stahl-Häutemesser", price: 330 },
    { name: "Meister-Häutemesser", price: 880 },
  ],
  angeln: [
    { name: "Einfache Angel", price: 0 },
    { name: "Hartholz-Angel", price: 130 },
    { name: "Silber-Angel", price: 420 },
    { name: "Meister-Angel", price: 1000 },
    { name: "Auralis-Rute", price: 2600 },
    { name: "Legenden-Rute", price: 6500 },
  ],
};

export const RECIPES: Recipe[] = [
  { id: "r_barren", name: "Eisenbarren schmelzen", profession: "schmelzen", station: "Schmelzofen", needs: { erz: 3 }, gives: { eisenbarren: 1 }, xp: 14, desc: "Veredle Erz zu einem Eisenbarren." },
  { id: "r_brett", name: "Holzbretter sägen", profession: "holzarbeit", station: "Sägewerk", needs: { holz: 3 }, gives: { holzbrett: 2 }, xp: 12, desc: "Säge Grünholz zu Brettern." },
  { id: "r_riemen", name: "Leder gerben", profession: "lederarbeit", station: "Gerberei", needs: { leder: 2 }, gives: { lederriemen: 1 }, xp: 14, desc: "Gerbe Rohleder zu Riemen." },
  { id: "r_heiltrank", name: "Heiltrank brauen", profession: "alchemie", station: "Alchemietisch", needs: { kraut: 2 }, gives: { heiltrank: 1 }, xp: 16, desc: "Ein Trank, der Wunden schließt." },
  { id: "r_manatrank", name: "Manatrank brauen", profession: "alchemie", station: "Alchemietisch", needs: { kraut: 1, fisch: 1 }, gives: { manatrank: 1 }, xp: 16, desc: "Füllt deine magischen Reserven." },
  { id: "r_grossmanatrank", name: "Großen Manatrank brauen", profession: "alchemie", station: "Alchemietisch", needs: { manatrank: 2, mondblume: 1 }, gives: { grossmanatrank: 1 }, xp: 65, minLevel: 5, desc: "Stellt 100 % Mana wieder her – stärker als jede NPC-Ware (Taste 8)." },
  { id: "r_mahlzeit", name: "Herzhafte Mahlzeit", profession: "kochen", station: "Küche", needs: { fleisch: 1, kraut: 1 }, gives: { mahlzeit: 1 }, xp: 18, desc: "+15 % Schaden für 3 Minuten." },
  { id: "r_fischgericht", name: "Gebratener Silberfisch", profession: "kochen", station: "Küche", needs: { fisch: 2 }, gives: { mahlzeit: 1 }, xp: 18, desc: "Knusprig und stärkend." },
  { id: "r_ruestung", name: "Eisenrüstungsteil schmieden", profession: "ruestung", station: "Schmiede", needs: { eisenbarren: 2, lederriemen: 1 }, gives: {}, xp: 40, desc: "Erzeugt ein zufälliges Rüstungsteil. Qualität steigt mit deinem Level.", gearKind: "armor" },
  { id: "r_waffe", name: "Meisterstück schmieden", profession: "schmieden", station: "Schmiede", needs: { eisenbarren: 2, holzbrett: 1 }, gives: {}, xp: 40, desc: "Erzeugt ein Ausrüstungsteil mit hohem Wert.", gearKind: "weapon", quality: 0.12 },
  { id: "r_trophaee", name: "Trophäe fertigen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 2, edelstein: 1 }, gives: { trophaee: 1 }, xp: 60, desc: "Für dein Haus in Grauwacht." },
  // Waffen herstellen (Stufe 2): schaltet die Waffe dauerhaft frei.
  { id: "r_w_grossschwert", name: "Großschwert schmieden", profession: "schmieden", station: "Schmiede", needs: { eisenbarren: 3, lederriemen: 1 }, gives: {}, xp: 70, desc: "Schaltet das Großschwert frei.", weapon: "grossschwert" },
  { id: "r_w_zweihandaxt", name: "Zweihandaxt schmieden", profession: "schmieden", station: "Schmiede", needs: { eisenbarren: 3, holzbrett: 1 }, gives: {}, xp: 70, desc: "Schaltet die Zweihandaxt frei.", weapon: "zweihandaxt" },
  { id: "r_w_speer", name: "Speer fertigen", profession: "holzarbeit", station: "Werkbank", needs: { holzbrett: 2, eisenbarren: 1 }, gives: {}, xp: 55, desc: "Schaltet den Speer frei.", weapon: "speer" },
  { id: "r_w_rapier", name: "Rapier schmieden", profession: "schmieden", station: "Schmiede", needs: { eisenbarren: 2, edelstein: 1 }, gives: {}, xp: 65, desc: "Schaltet das Rapier frei.", weapon: "rapier" },
  { id: "r_w_muskete", name: "Muskete bauen", profession: "schmieden", station: "Werkbank", needs: { eisenbarren: 2, holzbrett: 2 }, gives: {}, xp: 75, desc: "Schaltet die Muskete frei.", weapon: "muskete" },
  { id: "r_w_donnerbuechse", name: "Donnerbüchse bauen", profession: "schmieden", station: "Werkbank", needs: { eisenbarren: 3, holzbrett: 1 }, gives: {}, xp: 75, desc: "Schaltet die Donnerbüchse frei.", weapon: "donnerbuechse" },
  { id: "r_w_eisstulpen", name: "Eisstulpen wirken", profession: "alchemie", station: "Alchemietisch", needs: { lederriemen: 2, edelstein: 1 }, gives: {}, xp: 75, desc: "Schaltet die Eisstulpen frei.", weapon: "eisstulpen" },
  { id: "r_w_leerenhandschuh", name: "Leerenhandschuh wirken", profession: "alchemie", station: "Alchemietisch", needs: { lederriemen: 2, edelstein: 2 }, gives: {}, xp: 90, desc: "Schaltet den Leerenhandschuh frei.", weapon: "leerenhandschuh" },
  // ── Stufe 4: Veredelung ──────────────────────────────────────────────────
  { id: "r_stahl", name: "Stahl schmelzen", profession: "schmelzen", station: "Schmelzofen", needs: { eisenbarren: 2, erz: 2 }, gives: { stahlbarren: 1 }, xp: 34, minLevel: 3, desc: "Hochwertiger Stahl für Waffen und Rüstung." },
  { id: "r_silberbarren", name: "Silber schmelzen", profession: "schmelzen", station: "Schmelzofen", needs: { silbererz: 3 }, gives: { silberbarren: 1 }, xp: 40, minLevel: 4, desc: "Reines Silber aus Silbererz." },
  { id: "r_hartholzbrett", name: "Hartholzbretter sägen", profession: "holzarbeit", station: "Sägewerk", needs: { hartholz: 2 }, gives: { holzbrett: 3 }, xp: 30, minLevel: 3, desc: "Aus Hartholz werden besonders viele Bretter." },
  { id: "r_dickriemen", name: "Dickes Leder gerben", profession: "lederarbeit", station: "Gerberei", needs: { dickesleder: 1, leder: 2 }, gives: { lederriemen: 3 }, xp: 36, minLevel: 4, desc: "Zähe Riemen für schwere Rüstung." },
  { id: "r_stoff", name: "Leinen weben", profession: "weberei", station: "Webstuhl", needs: { faser: 4 }, gives: { stoff: 1 }, xp: 24, desc: "Flachsfasern zu Leinenstoff weben." },
  { id: "r_seide", name: "Seidenstoff weben", profession: "weberei", station: "Webstuhl", needs: { stoff: 2, mondblume: 1 }, gives: { seidenstoff: 1 }, xp: 55, minLevel: 5, desc: "Feiner Stoff mit Mondblumen-Glanz." },
  // ── Stufe 4: Handwerk / Ausrüstung ───────────────────────────────────────
  { id: "r_stahlruestung", name: "Stahlrüstung schmieden", profession: "ruestung", station: "Schmiede", needs: { stahlbarren: 2, lederriemen: 2 }, gives: {}, xp: 85, minLevel: 5, desc: "Hochwertiges Rüstungsteil aus Stahl.", gearKind: "armor", quality: 0.3 },
  { id: "r_stoffruestung", name: "Stoffrüstung nähen", profession: "weberei", station: "Webstuhl", needs: { stoff: 3, lederriemen: 1 }, gives: {}, xp: 60, minLevel: 3, desc: "Leichtes Rüstungsteil aus Stoff und Leder.", gearKind: "armor", quality: 0.15 },
  { id: "r_zahnrad", name: "Präzisions-Zahnrad fertigen", profession: "ingenieur", station: "Werkbank", needs: { eisenbarren: 1, holzbrett: 1 }, gives: { zahnrad: 1 }, xp: 38, minLevel: 2, desc: "Feinmechanik für Armbrüste und Fallen." },
  { id: "r_ingenieur_gear", name: "Mechanisches Ausrüstungsteil", profession: "ingenieur", station: "Werkbank", needs: { zahnrad: 2, stahlbarren: 1 }, gives: {}, xp: 95, minLevel: 6, desc: "Ausrüstung mit raffinierter Mechanik.", gearKind: "weapon", quality: 0.35 },
  { id: "r_splitter", name: "Auralis-Splitter schleifen", profession: "juwelen", station: "Juwelierbank", needs: { edelstein: 1 }, gives: { geschliffenersplitter: 1 }, xp: 70, minLevel: 3, desc: "Schleife den Splitter zu einem Juwel." },
  { id: "r_schmuck", name: "Silberschmuck fertigen", profession: "juwelen", station: "Juwelierbank", needs: { silberbarren: 1, geschliffenersplitter: 1 }, gives: {}, xp: 120, minLevel: 6, desc: "Ring oder Amulett von hohem Wert.", gearKind: "jewelry", quality: 0.4 },
  { id: "r_essenz", name: "Arkane Essenz destillieren", profession: "arkan", station: "Arkaner Kreis", needs: { mondblume: 2, frostkristall: 1 }, gives: { arkanessenz: 1 }, xp: 75, minLevel: 4, desc: "Konzentrierte Magie aus Mondblume und Frost." },
  { id: "r_arkan_gear", name: "Arkanes Ausrüstungsteil wirken", profession: "arkan", station: "Arkaner Kreis", needs: { arkanessenz: 1, seidenstoff: 1 }, gives: {}, xp: 130, minLevel: 7, desc: "Magisch durchwirktes Ausrüstungsteil.", gearKind: "jewelry", quality: 0.45 },
  { id: "r_grossheiltrank", name: "Großen Heiltrank brauen", profession: "alchemie", station: "Alchemietisch", needs: { heiltrank: 2, mondblume: 1 }, gives: { grossheiltrank: 1 }, xp: 65, minLevel: 5, desc: "Stellt 90 % Leben wieder her (Taste H)." },
  { id: "r_festmahl", name: "Festmahl zubereiten", profession: "kochen", station: "Küche", needs: { fleisch: 2, karpfen: 1, kraut: 2 }, gives: { festmahl: 1 }, xp: 70, minLevel: 4, desc: "+15 % Schaden und +10 % XP für 6 Minuten." },
  { id: "r_karpfen", name: "Gebratener Karpfen", profession: "kochen", station: "Küche", needs: { karpfen: 1, kraut: 1 }, gives: { mahlzeit: 1 }, xp: 26, desc: "Deftiges Fischgericht vom Stillsee." },
  { id: "r_hecht", name: "Hecht in Kräuterbutter", profession: "kochen", station: "Küche", needs: { hecht: 1, kraut: 1 }, gives: { festmahl: 1 }, xp: 44, desc: "Festmahl aus dem Stillsee-Hecht." },
  { id: "r_thunfisch", name: "Thunfisch-Steak", profession: "kochen", station: "Küche", needs: { thunfisch: 1 }, gives: { festmahl: 1 }, xp: 60, desc: "Kräftiges Steak vom Blauflossen-Thunfisch." },
  { id: "r_fischsuppe", name: "Salzhafener Fischsuppe", profession: "kochen", station: "Küche", needs: { makrele: 2, seebarsch: 1 }, gives: { festmahl: 1 }, xp: 52, desc: "Die berühmte Suppe aus der Salzgischt." },
  // ── Stufe 4: Möbel fürs Housing ──────────────────────────────────────────
  { id: "r_m_stuhl", name: "Holzstuhl bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 2 }, gives: { moebel_stuhl: 1 }, xp: 30, desc: "Danach im Haus platzieren (Einrichtungsmodus)." },
  { id: "r_m_tisch", name: "Esstisch bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 4, hartholz: 1 }, gives: { moebel_tisch: 1 }, xp: 55, minLevel: 3, desc: "Danach im Haus platzieren (Einrichtungsmodus)." },
  { id: "r_m_bett", name: "Federbett bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 3, stoff: 3 }, gives: { moebel_bett: 1 }, xp: 80, minLevel: 4, desc: "Mehr Komfort = längerer Ausruh-Buff." },
  { id: "r_m_schrank", name: "Kleiderschrank bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 5, eisenbarren: 1 }, gives: { moebel_schrank: 1 }, xp: 75, minLevel: 4, desc: "Danach im Haus platzieren (Einrichtungsmodus)." },
  { id: "r_m_teppich", name: "Wollteppich weben", profession: "moebel", station: "Webstuhl", needs: { stoff: 2, faser: 4 }, gives: { moebel_teppich: 1 }, xp: 50, minLevel: 2, desc: "Danach im Haus platzieren (Einrichtungsmodus)." },
  { id: "r_m_regal", name: "Bücherregal bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 4, stoff: 1 }, gives: { moebel_regal: 1 }, xp: 70, minLevel: 4, desc: "Danach im Haus platzieren (Einrichtungsmodus)." },
  { id: "r_m_pflanze", name: "Topfpflanze ziehen", profession: "moebel", station: "Werkbank", needs: { kraut: 3, holz: 1 }, gives: { moebel_pflanze: 1 }, xp: 35, desc: "Danach im Haus platzieren (Einrichtungsmodus)." },
  { id: "r_m_kerzen", name: "Kerzenständer schmieden", profession: "moebel", station: "Schmiede", needs: { silberbarren: 1 }, gives: { moebel_kerzen: 1 }, xp: 60, minLevel: 5, desc: "Danach im Haus platzieren (Einrichtungsmodus)." },
  // ── Stufe 8: Sets, Skins, Rebenhain-Küche ────────────────────────────────
  { id: "r_set_asche", name: "Aschenwacht-Rüstungsteil schmieden", profession: "ruestung", station: "Schmiede", needs: { obsidian: 2, stahlbarren: 1, schwefel: 1 }, gives: {}, xp: 150, minLevel: 8, desc: "Teil des Aschenwacht-Sets (Bonus ab 2/4 Teilen). Obsidian gibt es in den Aschenlanden.", gearKind: "armor", quality: 0.5, setId: "aschenwacht" },
  { id: "r_set_reben", name: "Rebenhain-Rüstungsteil nähen", profession: "weberei", station: "Webstuhl", needs: { seidenstoff: 1, trauben: 4, lederriemen: 2 }, gives: {}, xp: 110, minLevel: 6, desc: "Teil des Rebenhain-Sets (Bonus ab 2/4 Teilen). Trauben wachsen auf den Weinbergen.", gearKind: "armor", quality: 0.4, setId: "rebenhain" },
  { id: "r_set_frost", name: "Frostmark-Rüstungsteil schmieden", profession: "ruestung", station: "Schmiede", needs: { frostkristall: 2, stahlbarren: 1 }, gives: {}, xp: 130, minLevel: 7, desc: "Teil des Frostmark-Sets (Bonus ab 2/4 Teilen). Frostkristalle aus der Frostmark.", gearKind: "armor", quality: 0.45, setId: "frostmark" },
  { id: "r_skin_glut", name: "Waffen-Skin: Glutklinge", profession: "schmieden", station: "Schmiede", needs: { obsidian: 3, schwefel: 2 }, gives: {}, xp: 160, minLevel: 8, desc: "Schaltet den Waffen-Skin „Glutklinge“ frei (Waffen-Menü).", skinId: "glut" },
  { id: "r_skin_frost", name: "Waffen-Skin: Frostschimmer", profession: "arkan", station: "Arkaner Kreis", needs: { frostessenz: 1, silberbarren: 1 }, gives: {}, xp: 160, minLevel: 8, desc: "Schaltet den Waffen-Skin „Frostschimmer“ frei (Waffen-Menü).", skinId: "frost" },
  { id: "r_skin_smaragd", name: "Waffen-Skin: Smaragdglanz", profession: "juwelen", station: "Juwelierbank", needs: { geschliffenersplitter: 1, mondblume: 2 }, gives: {}, xp: 170, minLevel: 8, desc: "Schaltet den Waffen-Skin „Smaragdglanz“ frei (Waffen-Menü).", skinId: "smaragd" },
  { id: "r_wein", name: "Rebenhain-Wein keltern", profession: "kochen", station: "Küche", needs: { trauben: 4 }, gives: { wein: 1 }, xp: 55, minLevel: 3, desc: "Edler Wein: +15 % Schaden für 4 Minuten (im Inventar benutzen)." },
  { id: "r_honigkuchen", name: "Honigkuchen backen", profession: "kochen", station: "Küche", needs: { honig: 2, kraut: 1 }, gives: { festmahl: 1 }, xp: 60, minLevel: 4, desc: "Festmahl aus Hügelhonig – +15 % Schaden und +10 % XP für 6 Minuten." },
  { id: "r_glutkern_schmuck", name: "Glutkern-Amulett fertigen", profession: "juwelen", station: "Juwelierbank", needs: { glutkern: 1, silberbarren: 1 }, gives: {}, xp: 220, minLevel: 10, desc: "Schmuck von höchstem Wert aus dem Herzen des Vulkans.", gearKind: "jewelry", quality: 0.7 },
  // ── Stufe 10: Pirateninsel, Set, Skin, Deko ──────────────────────────────
  { id: "r_rum", name: "Piratenrum brennen", profession: "kochen", station: "Küche", needs: { kokosnuss: 2, honig: 1 }, gives: { rum: 1 }, xp: 65, minLevel: 4, desc: "Starker Rum aus Sturmhafen: +15 % Schaden für 4 Minuten (im Inventar benutzen)." },
  { id: "r_tropenfest", name: "Tropen-Festmahl", profession: "kochen", station: "Küche", needs: { ananas: 1, papageifisch: 1, kokosnuss: 1 }, gives: { festmahl: 1 }, xp: 80, minLevel: 5, desc: "Festmahl der Pirateninsel – +15 % Schaden und +10 % XP für 6 Minuten." },
  { id: "r_perlenkette", name: "Perlenkette fertigen", profession: "juwelen", station: "Juwelierbank", needs: { perle: 2, silberbarren: 1 }, gives: {}, xp: 190, minLevel: 8, desc: "Schmuck von hohem Wert aus Südseeperlen.", gearKind: "jewelry", quality: 0.6 },
  { id: "r_korallenschmuck", name: "Korallenschmuck fertigen", profession: "juwelen", station: "Juwelierbank", needs: { koralle: 2, perle: 1 }, gives: {}, xp: 170, minLevel: 7, desc: "Roter Korallenschmuck von der Pirateninsel.", gearKind: "jewelry", quality: 0.55 },
  { id: "r_set_pirat", name: "Piratenkapitän-Rüstungsteil fertigen", profession: "lederarbeit", station: "Gerberei", needs: { piratengold: 2, dickesleder: 1, papageifeder: 2 }, gives: {}, xp: 180, minLevel: 8, desc: "Teil des Piratenkapitän-Sets (Bonus ab 2/4 Teilen). Dublonen fallen von Piraten in Sturmhafen.", gearKind: "armor", quality: 0.55, setId: "piratenkapitaen" },
  { id: "r_skin_sturmsegel", name: "Waffen-Skin: Sturmsegel", profession: "arkan", station: "Arkaner Kreis", needs: { koralle: 2, arkanessenz: 1 }, gives: {}, xp: 180, minLevel: 8, desc: "Schaltet den Waffen-Skin „Sturmsegel“ frei (Waffen-Menü).", skinId: "sturmsegel" },
  { id: "r_m_wandbild", name: "Wandbild malen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 1, stoff: 1 }, gives: { moebel_wandbild: 1 }, xp: 45, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_aquarium", name: "Aquarium bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 2, koralle: 1 }, gives: { moebel_aquarium: 1 }, xp: 95, minLevel: 5, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_globus", name: "Weltkugel fertigen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 2, edelstein: 1 }, gives: { moebel_globus: 1 }, xp: 90, minLevel: 5, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_waffenstaender", name: "Waffenständer bauen", profession: "moebel", station: "Werkbank", needs: { hartholz: 2, eisenbarren: 1 }, gives: { moebel_waffenstaender: 1 }, xp: 80, minLevel: 4, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_blumenkasten", name: "Blumenkasten bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 1, kraut: 3 }, gives: { moebel_blumenkasten: 1 }, xp: 40, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_modellschiff", name: "Modellschiff bauen", profession: "moebel", station: "Werkbank", needs: { hartholz: 2, stoff: 2, papageifeder: 1 }, gives: { moebel_modellschiff: 1 }, xp: 110, minLevel: 6, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  // ── Stufe 11: Dschungelinsel Yumara, Set, Skin ───────────────────────────
  { id: "r_bananenbrot", name: "Bananenbrot backen", profession: "kochen", station: "Küche", needs: { banane: 2, kraut: 1 }, gives: { mahlzeit: 1 }, xp: 42, desc: "Süßes Brot aus Yumara: +15 % Schaden für 3 Minuten." },
  { id: "r_schokolade", name: "Heiße Schokolade", profession: "kochen", station: "Küche", needs: { kakao: 2, honig: 1 }, gives: { festmahl: 1 }, xp: 78, minLevel: 5, desc: "Festmahl der Tempelstadt – +15 % Schaden und +10 % XP für 6 Minuten." },
  { id: "r_orchideenelixier", name: "Orchideen-Elixier brauen", profession: "alchemie", station: "Alchemietisch", needs: { orchidee: 1, heiltrank: 1 }, gives: { grossheiltrank: 1 }, xp: 85, minLevel: 6, desc: "Stellt 90 % Leben wieder her (Taste H)." },
  { id: "r_jadeschmuck", name: "Jadeschmuck fertigen", profession: "juwelen", station: "Juwelierbank", needs: { jade: 1, silberbarren: 1 }, gives: {}, xp: 200, minLevel: 8, desc: "Schmuck von hohem Wert aus Yumara-Jade.", gearKind: "jewelry", quality: 0.62 },
  { id: "r_set_tempel", name: "Tempelwacht-Rüstungsteil fertigen", profession: "lederarbeit", station: "Gerberei", needs: { jade: 1, pantherfell: 1, dickesleder: 1 }, gives: {}, xp: 195, minLevel: 9, desc: "Teil des Tempelwacht-Sets (Bonus ab 2/4 Teilen). Jade und Jaguarfell gibt es auf der Dschungelinsel Yumara.", gearKind: "armor", quality: 0.6, setId: "tempelwacht" },
  { id: "r_skin_jade", name: "Waffen-Skin: Jadeglanz", profession: "juwelen", station: "Juwelierbank", needs: { jade: 2, orchidee: 1 }, gives: {}, xp: 190, minLevel: 9, desc: "Schaltet den Waffen-Skin „Jadeglanz“ frei (Waffen-Menü).", skinId: "jade" },
  { id: "r_mahagoni_brett", name: "Mahagonibretter sägen", profession: "holzarbeit", station: "Sägewerk", needs: { mahagoni: 2 }, gives: { holzbrett: 4 }, xp: 46, minLevel: 4, desc: "Aus Mahagoni werden besonders viele Bretter." },
  // ── Stufe 12: neue Möbel ─────────────────────────────────────────────────
  { id: "r_m_sessel", name: "Ledersessel bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 3, dickesleder: 1 }, gives: { moebel_sessel: 1 }, xp: 85, minLevel: 5, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_kommode", name: "Eichenkommode bauen", profession: "moebel", station: "Werkbank", needs: { hartholz: 3, holzbrett: 2 }, gives: { moebel_kommode: 1 }, xp: 80, minLevel: 5, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_kuechenzeile", name: "Küchenzeile bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 6, stahlbarren: 1 }, gives: { moebel_kuechenzeile: 1 }, xp: 130, minLevel: 7, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_badewanne", name: "Kupfer-Badewanne schmieden", profession: "moebel", station: "Schmiede", needs: { silberbarren: 2, stahlbarren: 1 }, gives: { moebel_badewanne: 1 }, xp: 140, minLevel: 7, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_klavier", name: "Klavier bauen", profession: "moebel", station: "Werkbank", needs: { mahagoni: 4, zahnrad: 2, seidenstoff: 1 }, gives: { moebel_klavier: 1 }, xp: 220, minLevel: 10, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_gartenbank", name: "Gartenbank bauen", profession: "moebel", station: "Werkbank", needs: { holzbrett: 3, eisenbarren: 1 }, gives: { moebel_gartenbank: 1 }, xp: 65, minLevel: 4, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_brunnen", name: "Zierbrunnen fertigen", profession: "moebel", station: "Werkbank", needs: { stahlbarren: 2, edelstein: 1, holzbrett: 2 }, gives: { moebel_brunnen: 1 }, xp: 180, minLevel: 9, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  { id: "r_m_kaminecke", name: "Kamin-Ecke mauern", profession: "moebel", station: "Schmiede", needs: { obsidian: 2, holzbrett: 3, eisenbarren: 2 }, gives: { moebel_kaminecke: 1 }, xp: 160, minLevel: 8, desc: "Deko für dein Haus – danach im Einrichtungsmodus platzieren." },
  // ── Stufe 12: seltene Rezepte aus Dungeons & von Weltbossen ─────────────
  { id: "r_rare_karath", name: "⭐ Grabwächter-Rüstung schmieden", profession: "ruestung", station: "Schmiede", needs: { karathrelikt: 1, stahlbarren: 2 }, gives: {}, xp: 260, minLevel: 10, desc: "Seltenes Rezept aus dem Grab von Karath: Rüstungsteil von höchstem Wert.", gearKind: "armor", quality: 0.68, rareUnlock: { kind: "dungeon", id: "karath", label: "Expedition „Grab von Karath“ abschließen" } },
  { id: "r_rare_frost", name: "⭐ Frostessenz-Schmuck wirken", profession: "arkan", station: "Arkaner Kreis", needs: { frostessenz: 1, silberbarren: 1 }, gives: {}, xp: 270, minLevel: 10, desc: "Seltenes Rezept aus der Frosthöhle: Schmuck mit Frostmagie.", gearKind: "jewelry", quality: 0.7, rareUnlock: { kind: "dungeon", id: "frosthoehle", label: "Expedition „Frosthöhle der Frostmark“ abschließen" } },
  { id: "r_rare_moor", name: "⭐ Moorherz-Elixier brauen", profession: "alchemie", station: "Alchemietisch", needs: { moorherz: 1, mondblume: 2 }, gives: { grossheiltrank: 3 }, xp: 240, minLevel: 10, desc: "Seltenes Rezept der Moorkönigin: drei große Heiltränke auf einmal.", rareUnlock: { kind: "dungeon", id: "moorruine", label: "Expedition „Versunkene Ruine im Nebelmoor“ abschließen" } },
  { id: "r_rare_glut", name: "⭐ Glutkern-Meisterstück schmieden", profession: "schmieden", station: "Schmiede", needs: { glutkern: 1, obsidian: 2 }, gives: {}, xp: 320, minLevel: 12, desc: "Seltenes Rezept aus der Glutkammer: Ausrüstung von höchstem Wert.", gearKind: "weapon", quality: 0.8, rareUnlock: { kind: "dungeon", id: "glutkammer", label: "Expedition „Glutkammer“ abschließen" } },
  { id: "r_rare_sonne", name: "⭐ Sonnen-Tempelwacht fertigen", profession: "lederarbeit", station: "Gerberei", needs: { sonnenscheibe: 1, jade: 1, pantherfell: 1 }, gives: {}, xp: 340, minLevel: 12, desc: "Seltenes Rezept des Sonnentempels: Tempelwacht-Setteil von höchstem Wert.", gearKind: "armor", quality: 0.78, setId: "tempelwacht", rareUnlock: { kind: "dungeon", id: "sonnentempel", label: "Expedition „Sonnentempel von Yumara“ abschließen" } },
  { id: "r_rare_gorath", name: "⭐ Weltenbrecher-Platte schmieden", profession: "ruestung", station: "Schmiede", needs: { stahlbarren: 3, edelstein: 1 }, gives: {}, xp: 300, minLevel: 11, desc: "Seltenes Rezept von Gorath, dem Weltenbrecher: Rüstungsteil von höchstem Wert.", gearKind: "armor", quality: 0.72, rareUnlock: { kind: "boss", id: "gorath", label: "Weltboss Gorath, der Weltenbrecher, besiegen" } },
  { id: "r_rare_kraken", name: "⭐ Krakenkapitän-Garnitur fertigen", profession: "lederarbeit", station: "Gerberei", needs: { krakenzahn: 1, piratengold: 2, dickesleder: 1 }, gives: {}, xp: 330, minLevel: 12, desc: "Seltenes Rezept des Krakenkapitäns: Piratenkapitän-Setteil von höchstem Wert.", gearKind: "armor", quality: 0.75, setId: "piratenkapitaen", rareUnlock: { kind: "boss", id: "kraken", label: "Weltboss Krakenkapitän von Sturmhafen besiegen" } },
  { id: "r_rare_jaguar", name: "⭐ Sonnenjaguar-Amulett fertigen", profession: "juwelen", station: "Juwelierbank", needs: { sonnenscheibe: 1, jade: 1 }, gives: {}, xp: 350, minLevel: 13, desc: "Seltenes Rezept des Sonnenjaguars: Schmuck von höchstem Wert.", gearKind: "jewelry", quality: 0.82, rareUnlock: { kind: "boss", id: "sonnenjaguar", label: "Weltboss Sonnenjaguar von Yumara besiegen" } },
];

// ─────────────────────────────────────────────────────────────────────────────
// Stufe 4: Häuser, Möbel, Stationen, Lagerhäuser, Markt
// ─────────────────────────────────────────────────────────────────────────────

export interface HouseDef {
  id: string;
  name: string;
  desc: string;
  price: number;
  /** Steuern/Unterhalt pro Woche (Spielzeit-Woche = 7 echte Tage). */
  taxPerWeek: number;
  /** Komfort-Grundwert (Ausruh-Buff & Ruhm). */
  comfort: number;
  /** Max. platzierbare Möbelstücke. */
  furnitureSlots: number;
  /** Max. aufgestellte Trophäen mit Bonus. */
  trophySlots: number;
  /** Kapazität der Lagertruhe (Stück gesamt, Alt-Anzeige). */
  chestCapacity: number;
  /**
   * Stufe 42/46 (großes Update): Grundstufe (1–4) dieses Hauses im
   * 4-stufigen Haus-&-Lager-System. Kauf eines größeren Hauses hebt
   * die Ausbaustufe mindestens auf diese Grundstufe.
   */
  stage: number;
  /** Position des Hauses (für Schnellreise vor die Tür). */
  x: number;
  z: number;
  /** Stufe 12: Stadt/Ort des Hauses. */
  city: string;
  /** Stufe 12: Gartenbeete für den Anbau. */
  gardenSlots: number;
}

const HOUSES_RAW: HouseDef[] = [
  { id: "westtor", name: "Haus am Westtor", desc: "Klein von außen, riesig von innen: Wohnraum mit Kamin, Küche, Schlafraum, Lager und Arbeitszimmer.", price: 500, taxPerWeek: 25, comfort: 10, furnitureSlots: 14, trophySlots: 3, chestCapacity: 200, stage: 1, x: -30, z: 70, city: "Grauwacht", gardenSlots: 2 },
  { id: "markt", name: "Nordhaus von Grauwacht", desc: "Ruhiges Haus am Nordring nahe Rathaus und Nordtor – kurze Wege zum Marktplatz, mehr Platz für Möbel und Trophäen. (Stufe 22: mit Abstand zu den Nachbarhäusern)", price: 1400, taxPerWeek: 60, comfort: 22, furnitureSlots: 22, trophySlots: 5, chestCapacity: 400, stage: 1, x: -17.5, z: 32.7, city: "Grauwacht", gardenSlots: 3 },
  { id: "rathaus", name: "Rathausviertel-Haus", desc: "Vornehmes Haus nahe dem Rathaus mit großem Komfort und geräumiger Lagertruhe.", price: 3000, taxPerWeek: 120, comfort: 38, furnitureSlots: 32, trophySlots: 7, chestCapacity: 700, stage: 2, x: 19.2, z: 24.9, city: "Grauwacht", gardenSlots: 4 },
  { id: "villa", name: "Villa Sturmhöhe", desc: "Die prächtigste Adresse von Grauwacht: maximaler Komfort, Trophäensaal und riesiges Lager.", price: 6500, taxPerWeek: 250, comfort: 60, furnitureSlots: 48, trophySlots: 10, chestCapacity: 1200, stage: 3, x: 50, z: 118, city: "Grauwacht", gardenSlots: 6 },

  // ── Stufe 12: größere Häuser & Grundstücke in weiteren Städten ──────────
  { id: "hafenhaus", name: "Hafenhaus von Salzhafen", desc: "Großes Kaufmannshaus am Hafen von Salzhafen mit Blick aufs Südmeer, Garten und Lager für Handelswaren.", price: 4200, taxPerWeek: 170, comfort: 48, furnitureSlots: 40, trophySlots: 8, chestCapacity: 900, stage: 2, x: -172, z: 84, city: "Salzhafen", gardenSlots: 5 },
  { id: "weinberghaus", name: "Weinberghaus in Rebenhain", desc: "Sonniges Landhaus zwischen den Weinbergen von Rebenhain – mit großem Garten für Trauben und Kräuter.", price: 5200, taxPerWeek: 200, comfort: 54, furnitureSlots: 44, trophySlots: 9, chestCapacity: 1000, stage: 3, x: -250, z: 44, city: "Rebenhain", gardenSlots: 8 },
  { id: "tempelhaus", name: "Tempelhaus von Yumara", desc: "Exotisches Haus nahe der Tempelstadt auf der Dschungelinsel Yumara, umgeben von Orchideen und Palmen.", price: 7800, taxPerWeek: 290, comfort: 66, furnitureSlots: 52, trophySlots: 11, chestCapacity: 1400, stage: 3, x: 242, z: 214, city: "Yumara (Dschungelinsel)", gardenSlots: 8 },
  { id: "anwesen", name: "Anwesen Sturmhöhe mit Grundstück", desc: "Das größte Grundstück von Grauwacht: Herrenhaus mit Trophäensaal, riesigem Garten und Platz für alles.", price: 12000, taxPerWeek: 450, comfort: 85, furnitureSlots: 64, trophySlots: 14, chestCapacity: 2000, stage: 4, x: 102, z: 118, city: "Grauwacht", gardenSlots: 10 },
];

export const HOUSES: HouseDef[] = scaleXZ(HOUSES_RAW);

export function houseDef(id: string): HouseDef {
  return HOUSES.find((h) => h.id === id) ?? HOUSES[0]!;
}

// ─────────────────────────────────────────────────────────────────────────────
// Stufe 42/46 (großes Update): Haus & Lager in 4 Stufen – Haus und Lager
// wachsen zusammen. Das eigene Hauslager ist durch BEIDES begrenzt:
// Plätze (verschiedene Gegenstände/Stapel) UND Gewicht (kg).
// ─────────────────────────────────────────────────────────────────────────────

export interface HouseStageDef {
  /** Ausbaustufe 1–4. */
  stage: number;
  name: string;
  lagerName: string;
  desc: string;
  /** Lagerplätze: max. verschiedene Gegenstände (Stapel) im Hauslager. */
  slots: number;
  /** Lagergewicht: max. Gesamtgewicht im Hauslager in kg. */
  weightKg: number;
  /** Gold für den Ausbau AUF diese Stufe (Stufe 1 = Hauskauf). */
  upgradePrice: number;
  /** Zusätzliche Steuern/Unterhalt pro Woche durch den Ausbau. */
  taxBonus: number;
  /** Zusätzlicher Komfort durch das größere Haus. */
  comfortBonus: number;
  /** Zusätzliche Möbelplätze durch das größere Haus. */
  furnitureBonus: number;
  /** Innenraum-Größe (wächst sichtbar mit, Engine skaliert den Raum). */
  sizeLabel: string;
  /** Skalierung des Innenraums gegenüber Stufe 2 (34 × 26 m). */
  interiorScale: number;
}

export const HOUSE_STAGES: HouseStageDef[] = [
  { stage: 1, name: "Kleines Haus", lagerName: "Kleines Lager", desc: "Gemütliches kleines Haus mit kleinem Lager – günstig und gut für den Anfang.", slots: 24, weightKg: 500, upgradePrice: 0, taxBonus: 0, comfortBonus: 0, furnitureBonus: 0, sizeLabel: "28 × 21 m", interiorScale: 0.82 },
  { stage: 2, name: "Mittleres Haus", lagerName: "Mittleres Lager", desc: "Anbau am Haus, größerer Innenraum und ein mittleres Lager mit doppelt so vielen Plätzen.", slots: 48, weightKg: 1200, upgradePrice: 2000, taxBonus: 40, comfortBonus: 15, furnitureBonus: 8, sizeLabel: "34 × 26 m", interiorScale: 1 },
  { stage: 3, name: "Großes Haus", lagerName: "Großes Lager", desc: "Großer Anbau mit Lagerflügel: viel mehr Plätze und Gewicht für Handwerker und Händler.", slots: 84, weightKg: 2800, upgradePrice: 5500, taxBonus: 120, comfortBonus: 35, furnitureBonus: 18, sizeLabel: "40 × 31 m", interiorScale: 1.18 },
  { stage: 4, name: "Meisterhaus", lagerName: "Meisterlager", desc: "Riesiges Meisterhaus mit Meisterlager – das Endgame-Ziel zum lange Sparen. Platz für fast alles.", slots: 140, weightKg: 6000, upgradePrice: 12000, taxBonus: 300, comfortBonus: 70, furnitureBonus: 32, sizeLabel: "47 × 36 m", interiorScale: 1.38 },
];

export function houseStageDef(stage: number): HouseStageDef {
  const clamped = Math.max(1, Math.min(4, Math.round(stage) || 1));
  return HOUSE_STAGES[clamped - 1]!;
}

/** Aktuelle Ausbaustufe (0 = kein Haus, sonst 1–4). */
export function houseStageOf(s: GameState): number {
  if (!s.house) return 0;
  return Math.max(1, Math.min(4, Math.round(s.houseStage) || 1));
}

/** Gewicht eines Gegenstands in kg (wie die Traglast im Inventar). */
export function itemWeightKg(id: string): number {
  if (id.includes("trank") || ["mahlzeit", "festmahl", "wein", "rum"].includes(id)) return 0.4;
  if (/holz|stamm|brett/.test(id)) return 1.6;
  if (/erz|barren|stein|kristall/.test(id)) return 2.2;
  if (/leder|fell|stoff|faser/.test(id)) return 0.7;
  if (/fisch|fleisch|mahlzeit/.test(id)) return 0.9;
  return Math.max(0.1, Math.min(3, (ITEMS[id]?.value ?? 5) / 40));
}

/** Belegung des Hauslagers: Plätze (Stapel), Stück und Gewicht in kg. */
export function houseChestUsage(s: GameState): { slots: number; pieces: number; weightKg: number } {
  let slots = 0;
  let pieces = 0;
  let weightKg = 0;
  for (const [id, n] of Object.entries(s.houseChest)) {
    if (n <= 0) continue;
    slots += 1;
    pieces += n;
    weightKg += itemWeightKg(id) * n;
  }
  return { slots, pieces, weightKg };
}

/**
 * Darf `qty`× `id` ins Hauslager? Begrenzt durch Plätze UND Gewicht.
 * Herausnehmen geht immer (auch bei überfülltem Alt-Lager), nur das
 * Einlagern wird geprüft.
 */
export function canStoreInHouseChest(
  s: GameState,
  id: string,
  qty: number,
): { ok: boolean; reason: string } {
  const def = houseStageDef(houseStageOf(s) || 1);
  const usage = houseChestUsage(s);
  const isNewStack = (s.houseChest[id] ?? 0) <= 0;
  if (isNewStack && usage.slots >= def.slots) {
    return {
      ok: false,
      reason: `Alle ${def.slots} Lagerplätze sind belegt (verschiedene Gegenstände). Baue Haus & Lager aus oder lagere etwas aus!`,
    };
  }
  const addKg = itemWeightKg(id) * qty;
  if (usage.weightKg + addKg > def.weightKg) {
    return {
      ok: false,
      reason: `Zu schwer für dein ${def.lagerName}: ${usage.weightKg.toFixed(1)}/${def.weightKg} kg belegt. Baue Haus & Lager aus oder lagere etwas aus!`,
    };
  }
  return { ok: true, reason: "" };
}

/** Steuern pro Woche inkl. Ausbau-Zuschlag der Hausstufe. */
export function houseTaxPerWeek(s: GameState): number {
  if (!s.house) return 0;
  return houseDef(s.activeHouse).taxPerWeek + houseStageDef(houseStageOf(s)).taxBonus;
}

/** Möbelplätze inkl. Bonus des größeren Hauses. */
export function houseFurnitureSlots(s: GameState): number {
  return houseDef(s.activeHouse).furnitureSlots + houseStageDef(houseStageOf(s) || 1).furnitureBonus;
}

/** Möbeltypen für den Einrichtungsmodus (Item-ID → Anzeige + Komfort + Katalog-Kaufpreis in Gold, Stufe 27). */
export const FURNITURE: Record<string, { name: string; icon: string; comfort: number; price: number }> = {
  moebel_stuhl: { name: "Holzstuhl", icon: "🪑", comfort: 2, price: 65 },
  moebel_tisch: { name: "Esstisch", icon: "🍽️", comfort: 4, price: 150 },
  moebel_bett: { name: "Federbett", icon: "🛏️", comfort: 7, price: 255 },
  moebel_schrank: { name: "Kleiderschrank", icon: "🚪", comfort: 5, price: 225 },
  moebel_teppich: { name: "Wollteppich", icon: "🟥", comfort: 3, price: 120 },
  moebel_regal: { name: "Bücherregal", icon: "📚", comfort: 5, price: 190 },
  moebel_pflanze: { name: "Topfpflanze", icon: "🪴", comfort: 2, price: 90 },
  moebel_kerzen: { name: "Kerzenständer", icon: "🕯️", comfort: 3, price: 105 },
  trophaee: { name: "Trophäe", icon: "🏆", comfort: 6, price: 240 },
  // Stufe 27: Trophäen mit Attribut-Bonus (siehe houseTrophyBonuses)
  trophaee_staerke: { name: "Trophäe der Stärke", icon: "💪", comfort: 6, price: 415 },
  trophaee_ruestung: { name: "Trophäe der Rüstung", icon: "🛡️", comfort: 6, price: 385 },
  trophaee_glueck: { name: "Trophäe des Glücks", icon: "🍀", comfort: 6, price: 385 },
  // Stufe 10: Housing-Deko
  moebel_wandbild: { name: "Wandbild", icon: "🖼️", comfort: 4, price: 175 },
  moebel_aquarium: { name: "Aquarium", icon: "🐠", comfort: 8, price: 385 },
  moebel_globus: { name: "Weltkugel von Auralis", icon: "🌐", comfort: 7, price: 320 },
  moebel_waffenstaender: { name: "Waffenständer", icon: "⚔️", comfort: 6, price: 270 },
  moebel_blumenkasten: { name: "Blumenkasten", icon: "🌺", comfort: 3, price: 130 },
  moebel_modellschiff: { name: "Modellschiff", icon: "⛵", comfort: 9, price: 415 },
  // Stufe 12: neue Möbel
  moebel_sessel: { name: "Ledersessel", icon: "🛋️", comfort: 6, price: 240 },
  moebel_kommode: { name: "Eichenkommode", icon: "🗄️", comfort: 5, price: 210 },
  moebel_kuechenzeile: { name: "Küchenzeile", icon: "🍳", comfort: 9, price: 450 },
  moebel_badewanne: { name: "Kupfer-Badewanne", icon: "🛁", comfort: 10, price: 510 },
  moebel_klavier: { name: "Klavier", icon: "🎹", comfort: 14, price: 1040 },
  moebel_gartenbank: { name: "Gartenbank", icon: "🌳", comfort: 4, price: 190 },
  moebel_brunnen: { name: "Zierbrunnen", icon: "⛲", comfort: 12, price: 770 },
  moebel_kaminecke: { name: "Kamin-Ecke", icon: "🔥", comfort: 11, price: 625 },
};

/**
 * Stufe 51 (Rainer): Die neutrale Untergrundstadt „Tiefenstadt“ – die
 * größte Stadt von Auralis, mindestens viermal so groß wie Grauwacht
 * (480 × 480 m gegenüber ca. 116 m Durchmesser in Grauwacht). Sie liegt
 * als eigene Dimension weit außerhalb der Oberwelt (wie Haus/Gildenhalle)
 * und ist nur per Tunnel zu Fuß erreichbar (Grauwacht, Noctara, Klingenhafen, Mitte).
 * Kein Kampf, alle Fraktionen gemeinsam, alle Berufe an einem Ort.
 */
export const UNDERGROUND_CITY = {
  name: "Tiefenstadt",
  // Stufe 55: Instanzen von x=1500 auf x=4000 gerückt, weil die neuen
  // Ostlande (Smaragdlande) in Rohkoordinaten bis x=940 reichen
  // (Laufzeit bis ca. 1600) und sonst mit den Instanzen kollidieren.
  x: 4000,
  z: 2150,
  w: 480,
  d: 480,
  /** Tiefentunnel in Grauwacht (Südwest, am Hafenweg). */
  stationX: -28,
  stationZ: 118,
} as const;

/**
 * Stufe 66/69 (Rainer): ALLES EINE GROSSE MAP, EIN FESTLAND. Die
 * getrennten Fraktions-Maps (Stufe 61/64) sind aufgehoben:
 * Sonnenbund-Land (Grauwacht …), Mondlande (Nachtwacht, Noctara …)
 * und Sturmlande (Sturmklinge, Klingenhafen …) liegen auf EINER
 * Weltkarte und sind zu Fuß verbunden – Westland, Südland und
 * Mittelland sind echtes Festland (Stufe 69, kein Meer mehr
 * dazwischen), dazu der Tunnel zur neutralen Unterstadt
 * (Tiefenstadt) an vier Tunnelplätzen, einer davon in der Mitte
 * am Dreiländereck. KLARE GRENZEN statt Sperren: Die
 * Fraktionsgrenzen sind sichtbar markiert (Grenzpfähle, Grenztore,
 * Schilder, Linien auf Karte und Minimap: roh x = -470, roh z = 470
 * westlich), aber offen – NPCs/Wachen greifen niemanden an.
 * "mondlande"/"sturmlande" bleiben Gebiets-Definitionen für
 * Beschriftungen; die Oberwelt ist immer Map "auralis".
 * Koordinaten hier sind Laufzeit-Meter (Rohkoordinaten × WORLD_SCALE),
 * Tiefenstadt ist Instanz (x~4000, nie skaliert).
 * Stufe 67 (Rainer): Zugsystem komplett entfernt – kein Zug, keine
 * Schaffner, keine Fahrpreise.
 */
export type MapId = "auralis" | "mondlande" | "sturmlande" | "tiefenstadt";
/** Klare Fraktionsgrenze auf Festland (Sonnenbund ↔ Nachtwacht), offen (Laufzeit). */
export const SEA_BARRIER_X = -470 * WORLD_SCALE;
/** Klare Fraktionsgrenze auf Festland (Nachtwacht ↔ Sturmklinge), offen (Laufzeit). */
export const BORDER_Z = 470 * WORLD_SCALE;
export interface MapDef {
  id: MapId;
  name: string;
  /** Anzeige-Zusatz, z. B. "Fraktion 2 · Nachtwacht". */
  owner: string;
  minX: number; maxX: number; minZ: number; maxZ: number;
}
export const MAP_DEFS: Record<MapId, MapDef> = {
  // Stufe 66: EINE große Map – ganze Oberwelt auf einer Karte.
  auralis: { id: "auralis", name: "Auralis – ein Festland", owner: "Alle Fraktionen zusammen · klare Grenzen · Mitte mit Unterstadt-Tunnel · Frieden", minX: -1450 * WORLD_SCALE, maxX: 980 * WORLD_SCALE, minZ: -800 * WORLD_SCALE, maxZ: 1580 * WORLD_SCALE },
  // Gebiets-Definitionen (Beschriftung/Grenzen), keine eigenen Maps mehr.
  mondlande: { id: "mondlande", name: "Mondlande", owner: "Fraktion 2 · Nachtwacht", minX: -1450 * WORLD_SCALE, maxX: -470 * WORLD_SCALE, minZ: -800 * WORLD_SCALE, maxZ: 470 * WORLD_SCALE },
  sturmlande: { id: "sturmlande", name: "Sturmlande", owner: "Fraktion 3 · Sturmklinge", minX: -1450 * WORLD_SCALE, maxX: -470 * WORLD_SCALE, minZ: 470 * WORLD_SCALE, maxZ: 1580 * WORLD_SCALE },
  tiefenstadt: { id: "tiefenstadt", name: "Tiefenstadt", owner: "Neutrale Unterstadt · Tunnel", minX: 3760, maxX: 4240, minZ: 1910, maxZ: 2390 },
};
/** Auf welcher Map liegt eine Weltposition? "instanz" = Dungeon/Haus/Raid.
 *  Stufe 66: Die ganze Oberwelt ist EINE Map ("auralis"). */
export function mapIdAt(x: number, z: number): MapId | "instanz" {
  const t = MAP_DEFS.tiefenstadt;
  if (x >= t.minX && x <= t.maxX && z >= t.minZ && z <= t.maxZ) return "tiefenstadt";
  if (x > 2000) return "instanz";
  return "auralis";
}
/** Liegen zwei Positionen auf derselben Map (Schnellreise/Respawn-Regel)? */
export function sameMap(ax: number, az: number, bx: number, bz: number): boolean {
  return mapIdAt(ax, az) === mapIdAt(bx, bz);
}
/** Heimatgebiet einer Fraktion (Stufe 66: alles eine Map). */
export function factionHomeMap(_faction: FactionId): MapId {
  return "auralis";
}
/** Fraktionsgebiet an einer Position (klare Grenzen, Stufe 66). */
export function territoryAt(x: number, z: number): { id: string; name: string; owner: FactionId } {
  if (x < SEA_BARRIER_X && z >= BORDER_Z) return { id: "sturmlande", name: "Sturmlande", owner: "sturmklinge" };
  if (x < SEA_BARRIER_X) return { id: "mondlande", name: "Mondlande", owner: "nachtwacht" };
  return { id: "auralis", name: "Sonnenbund-Land", owner: "sonnenbund" };
}

/** Alle Berufs-Stationen der Tiefenstadt (Meisterhallen im Norden). */
export const UNDERGROUND_STATIONS: { name: string; master: string; dx: number }[] = [
  { name: "Schmiede", master: "Meisterschmiedin Bruna", dx: -180 },
  { name: "Schmelzofen", master: "Schmelzmeister Gorin", dx: -140 },
  { name: "Werkbank", master: "Waffenmeisterin Talia", dx: -100 },
  { name: "Sägewerk", master: "Sägemeisterin Fenja", dx: -60 },
  { name: "Gerberei", master: "Gerbermeister Odo", dx: -20 },
  { name: "Webstuhl", master: "Webmeisterin Sanna", dx: 20 },
  { name: "Alchemietisch", master: "Alchemistin Mira", dx: 60 },
  { name: "Küche", master: "Großköchin Helga", dx: 100 },
  { name: "Juwelierbank", master: "Juweliermeister Ruben", dx: 140 },
  { name: "Arkaner Kreis", master: "Arkanmeisterin Yuna", dx: 180 },
];

/** Handwerksstationen: an der passenden Station gibt es Bonus-XP & Qualität. */
export interface StationDef { name: string; place: string; x: number; z: number; bonus: number }
export const STATIONS_RAW: StationDef[] = [
  { name: "Schmiede", place: "Grauwacht", x: 18, z: 64, bonus: 0.35 },
  { name: "Schmelzofen", place: "Grauwacht", x: 21, z: 62, bonus: 0.35 },
  { name: "Werkbank", place: "Grauwacht", x: 15.5, z: 65.5, bonus: 0.35 },
  { name: "Sägewerk", place: "Grauwacht", x: -16, z: 76, bonus: 0.35 },
  { name: "Gerberei", place: "Grauwacht", x: 24, z: 68, bonus: 0.35 },
  { name: "Webstuhl", place: "Grauwacht", x: -6, z: 62, bonus: 0.35 },
  { name: "Alchemietisch", place: "Grauwacht", x: -11, z: 58.5, bonus: 0.35 },
  { name: "Küche", place: "Gasthaus Grauwacht", x: -24, z: 63, bonus: 0.35 },
  { name: "Juwelierbank", place: "Markthalle Grauwacht", x: -20, z: 79, bonus: 0.35 },
  { name: "Arkaner Kreis", place: "Markthalle Grauwacht", x: -6, z: 88, bonus: 0.35 },
  // Stufe 17: Handwerksviertel Grauwacht – eigene Berufsgebäude (+40 %)
  { name: "Sägewerk", place: "Handwerksviertel Grauwacht", x: 65, z: 52, bonus: 0.4 },
  { name: "Gerberei", place: "Handwerksviertel Grauwacht", x: 87, z: 52, bonus: 0.4 },
  { name: "Alchemietisch", place: "Handwerksviertel Grauwacht", x: 66, z: 90, bonus: 0.4 },
  { name: "Webstuhl", place: "Handwerksviertel Grauwacht", x: 88, z: 90, bonus: 0.4 },
  { name: "Küche", place: "Handwerksviertel Grauwacht", x: 70, z: 42, bonus: 0.4 },
  { name: "Juwelierbank", place: "Handwerksviertel Grauwacht", x: 88, z: 69, bonus: 0.4 },
  { name: "Außenposten-Werkbank", place: "Frostmark-Lager", x: -150, z: -185, bonus: 0.2 },
  { name: "Außenposten-Werkbank", place: "Nebelmoor-Lager", x: 168, z: 66, bonus: 0.2 },
  { name: "Außenposten-Werkbank", place: "Sandmeer-Lager", x: 228, z: -48, bonus: 0.2 },
  { name: "Außenposten-Werkbank", place: "Windhöhe-Lager", x: -198, z: -28, bonus: 0.2 },
  { name: "Außenposten-Werkbank", place: "Aschenwacht", x: 208, z: -188, bonus: 0.2 },
  { name: "Außenposten-Werkbank", place: "Rebenhain", x: -258, z: 52, bonus: 0.2 },
  { name: "Außenposten-Werkbank", place: "Sturmhafen", x: -285, z: 222, bonus: 0.2 },
  { name: "Außenposten-Werkbank", place: "Yumara (Dschungelinsel)", x: 235, z: 222, bonus: 0.25 },
  // Stufe 57: Kronenstadt Auralia – alle Stationen in der großen Stadt (+45 %)
  { name: "Schmiede", place: "Auralia · Handwerkerviertel", x: 596, z: -462, bonus: 0.45 },
  { name: "Schmelzofen", place: "Auralia · Handwerkerviertel", x: 590, z: -470, bonus: 0.45 },
  { name: "Werkbank", place: "Auralia · Handwerkerviertel", x: 604, z: -470, bonus: 0.45 },
  { name: "Sägewerk", place: "Auralia · Handwerkerviertel", x: 596, z: -486, bonus: 0.45 },
  { name: "Gerberei", place: "Auralia · Handwerkerviertel", x: 620, z: -486, bonus: 0.45 },
  { name: "Webstuhl", place: "Auralia · Markt", x: 706, z: -462, bonus: 0.45 },
  { name: "Alchemietisch", place: "Auralia · Markt", x: 724, z: -462, bonus: 0.45 },
  { name: "Küche", place: "Auralia · Gasthaus Zur Krone", x: 612, z: -394, bonus: 0.45 },
  { name: "Juwelierbank", place: "Auralia · Markt", x: 715, z: -486, bonus: 0.45 },
  { name: "Arkaner Kreis", place: "Auralia · Rathausplatz", x: 660, z: -478, bonus: 0.45 },
  { name: "Schmiede", place: "Feste Königsblick", x: 38, z: -438, bonus: 0.4 },
  { name: "Schmiede", place: "Smaragdwacht", x: 568, z: -128, bonus: 0.4 },
  // Stufe 60: Stationen der Hauptstadt Noctara (Mondlande) – wie Auralia +45 %
  { name: "Schmiede", place: "Noctara · Handwerkerviertel", x: -1076, z: -76, bonus: 0.45 },
  { name: "Schmelzofen", place: "Noctara · Handwerkerviertel", x: -1082, z: -84, bonus: 0.45 },
  { name: "Werkbank", place: "Noctara · Handwerkerviertel", x: -1068, z: -84, bonus: 0.45 },
  { name: "Sägewerk", place: "Noctara · Handwerkerviertel", x: -1076, z: -100, bonus: 0.45 },
  { name: "Gerberei", place: "Noctara · Handwerkerviertel", x: -1052, z: -100, bonus: 0.45 },
  { name: "Webstuhl", place: "Noctara · Mondmarkt", x: -966, z: -76, bonus: 0.45 },
  { name: "Alchemietisch", place: "Noctara · Mondmarkt", x: -948, z: -76, bonus: 0.45 },
  { name: "Küche", place: "Noctara · Gasthaus Zur Silberlaterne", x: -1060, z: -8, bonus: 0.45 },
  { name: "Juwelierbank", place: "Noctara · Mondmarkt", x: -957, z: -100, bonus: 0.45 },
  { name: "Arkaner Kreis", place: "Noctara · Archivplatz", x: -1020, z: -92, bonus: 0.45 },
  // Stufe 61: Neue Dörfer der Mondlande (eigener Stil, keine Kopie)
  { name: "Schmiede", place: "Kristalldorf · Kristallschmiede", x: -1212, z: -168, bonus: 0.3 },
  { name: "Außenposten-Werkbank", place: "Kristalldorf", x: -1228, z: -192, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Silberhain", x: -692, z: -72, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Silberdorf", x: -792, z: 112, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Sternenau", x: -1132, z: -352, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Mondhafen", x: -632, z: 182, bonus: 0.25 },
  // Stufe 63: neue Bauerndörfer der Mondlande
  { name: "Außenposten-Werkbank", place: "Silberacker", x: -716, z: 20, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Lichterau", x: -996, z: -224, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Moorhof", x: -1076, z: 124, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Sternenfeld", x: -996, z: -460, bonus: 0.3 },
  // Stufe 64: Klingenhafen (Hauptstadt der Sturmklinge) – alle Stationen (+45 %)
  { name: "Schmiede", place: "Klingenhafen · Handwerkerviertel", x: -1076, z: 944, bonus: 0.45 },
  { name: "Schmelzofen", place: "Klingenhafen · Handwerkerviertel", x: -1082, z: 936, bonus: 0.45 },
  { name: "Werkbank", place: "Klingenhafen · Handwerkerviertel", x: -1068, z: 936, bonus: 0.45 },
  { name: "Sägewerk", place: "Klingenhafen · Handwerkerviertel", x: -1076, z: 920, bonus: 0.45 },
  { name: "Gerberei", place: "Klingenhafen · Handwerkerviertel", x: -1052, z: 920, bonus: 0.45 },
  { name: "Webstuhl", place: "Klingenhafen · Klingenmarkt", x: -966, z: 944, bonus: 0.45 },
  { name: "Alchemietisch", place: "Klingenhafen · Klingenmarkt", x: -948, z: 944, bonus: 0.45 },
  { name: "Küche", place: "Klingenhafen · Gasthaus Zum Roten Segel", x: -1060, z: 1012, bonus: 0.45 },
  { name: "Juwelierbank", place: "Klingenhafen · Klingenmarkt", x: -957, z: 920, bonus: 0.45 },
  { name: "Arkaner Kreis", place: "Klingenhafen · Klingenplatz", x: -1020, z: 928, bonus: 0.45 },
  { name: "Außenposten-Werkbank", place: "Rotsegel", x: -692, z: 752, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Sturmacker", x: -792, z: 1072, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Segelhafen", x: -632, z: 1172, bonus: 0.25 },
  { name: "Außenposten-Werkbank", place: "Mühlenau", x: -996, z: 1232, bonus: 0.25 },
  { name: "Schmiede", place: "Felsenwacht · Klippenschmiede", x: -1212, z: 1072, bonus: 0.3 },
  { name: "Außenposten-Werkbank", place: "Wrackdorf", x: -1132, z: 1392, bonus: 0.3 },
];

export const STATIONS: StationDef[] = [
  ...scaleXZ(STATIONS_RAW),
  // Stufe 51: Meisterhallen der Tiefenstadt (Instanz-Koordinaten, nie skalieren)
  // Stufe 63: Stationen stehen drinnen in den begehbaren Berufshäusern
  ...UNDERGROUND_STATIONS.map((st) => ({
    name: st.name,
    place: "Tiefenstadt · Meisterhallen (Berufshaus)",
    x: UNDERGROUND_CITY.x + st.dx,
    z: UNDERGROUND_CITY.z - 196,
    bonus: 0.5,
  })),
];

/** Nächste Station (Name + Distanz) für eine Position; Außenposten zählen für alle Rezepte. */
export function stationBonusAt(x: number, z: number, stationName: string): { bonus: number; label: string } {
  let best = 0;
  let label = "";
  for (const st of STATIONS) {
    const d = Math.hypot(x - st.x, z - st.z);
    if (d > 14) continue;
    const matches = st.name === stationName || st.name === "Außenposten-Werkbank";
    if (matches && st.bonus > best) {
      best = st.bonus;
      label = `${st.name} (${st.place})`;
    }
  }
  return { bonus: best, label };
}

/**
 * Stufe 47 (Rainer): Craften wie in New World – nur an der passenden
 * Station beim Meister, nicht im Menü. Holz → Sägewerk/Holzmeister,
 * Edelsteine & Erz-Schmuck → Juwelierin, Eisen → Schmelzofen/Schmiede …
 * Das Menü zeigt Berufe/Rezepte nur als Info mit Weg zur Station.
 */
export const STATION_MASTERS: Record<string, string> = {
  "Sägewerk": "Sägemeister Hagen (Handwerksviertel) / Sägemeisterin Fenja (Tiefenstadt)",
  "Gerberei": "Gerberin Sanna (Handwerksviertel) / Gerbermeister Odo (Tiefenstadt)",
  "Alchemietisch": "Alchemistin Vera (Handwerksviertel) / Alchemistin Mira (Tiefenstadt)",
  "Webstuhl": "Schneiderin Lene (Handwerksviertel) / Webmeisterin Sanna (Tiefenstadt)",
  "Küche": "Großkoch Brambert (Handwerksviertel) / Großköchin Helga (Tiefenstadt)",
  "Juwelierbank": "Juwelierin Odile (Handwerksviertel) / Juweliermeister Ruben (Tiefenstadt)",
  "Schmiede": "Schmiedin Edda (Grauwacht) / Meisterschmiedin Bruna (Tiefenstadt)",
  "Schmelzofen": "Schmiedin Edda (Grauwacht) / Schmelzmeister Gorin (Tiefenstadt)",
  "Werkbank": "Waffenbauer Torben (Handwerksviertel) / Waffenmeisterin Talia (Tiefenstadt)",
  "Arkaner Kreis": "Seherin Ylva (Grauwacht) / Arkanmeisterin Yuna (Tiefenstadt)",
  "Außenposten-Werkbank": "Außenposten-Werkbank (alle Rezepte)",
};

/** Nächste passende Station zu einer Position (für Info & Wegweiser). */
export function nearestStationFor(
  x: number, z: number, stationName: string,
): { station: StationDef; dist: number } | null {
  let best: StationDef | null = null;
  let bestDist = Infinity;
  for (const st of STATIONS) {
    if (st.name !== stationName && st.name !== "Außenposten-Werkbank") continue;
    const d = Math.hypot(x - st.x, z - st.z);
    if (d < bestDist) { bestDist = d; best = st; }
  }
  return best ? { station: best, dist: bestDist } : null;
}

/**
 * Stufe 47 (Rainer): Dienste gibt es bei NPCs/Gebäuden in der Welt,
 * nicht im Menü. Diese Liste ist der Wegweiser für die Info-Panels
 * (Name, Ort, Position für Entfernungsangabe; Koordinaten wie
 * NPC_SHOPS in der 1326-m-Welt, Rohkoordinaten × WORLD_SCALE).
 */
export interface ServiceNpc {
  id: string; npc: string; title: string; place: string; x: number; z: number;
}
export const SERVICE_NPCS: ServiceNpc[] = [
  { id: "stall-grauwacht", npc: "Stallmeisterin Frieda", title: "🐴 Stall von Grauwacht – Reittiere & Reitrennen", place: "Grauwacht (Südost, beim Hafenweg)", x: 40 * WORLD_SCALE, z: 117 * WORLD_SCALE },
  { id: "stall-salzhafen", npc: "Stallmeister Jorek", title: "🐴 Stall von Salzhafen – Reittiere & Reitrennen", place: "Salzhafen", x: -133 * WORLD_SCALE, z: 82 * WORLD_SCALE },
  { id: "stall-yumara", npc: "Stallmeisterin Nia", title: "🐆 Stall von Yumara – Panther & Reitrennen", place: "Yumara", x: 218 * WORLD_SCALE, z: 232 * WORLD_SCALE },
  { id: "jaeger-grauwacht", npc: "Jäger Wulfhart", title: "🐾 Jägerhaus – Begleiter & Haustiere", place: "Grauwacht (Nordwest, am Grünwald-Weg)", x: -24 * WORLD_SCALE, z: 20 * WORLD_SCALE },
  { id: "marla-sturmhafen", npc: "Tierhändlerin Marla", title: "🐾 Begleiter & Haustiere", place: "Sturmhafen", x: -276 * WORLD_SCALE, z: 216 * WORLD_SCALE },
  { id: "barbier-grauwacht", npc: "Barbierin Lotta", title: "🪞 Barbierhaus – Aussehen ändern", place: "Grauwacht (Südstraße)", x: 14 * WORLD_SCALE, z: 104 * WORLD_SCALE },
  { id: "makler-grauwacht", npc: "Maklerin Freya", title: "🏠 Maklerhaus – Häuser & Grundstücke kaufen", place: "Grauwacht (Marktplatz)", x: -7.5 * WORLD_SCALE, z: 84.5 * WORLD_SCALE },
  { id: "lager-grauwacht", npc: "Lagerverwalterin Greta", title: "🧰 Lagerhaus Grauwacht – Markt & Lager", place: "Grauwacht (Ostseite, Bäckerviertel)", x: 37 * WORLD_SCALE, z: 98 * WORLD_SCALE },
  { id: "markt-bero", npc: "Händler Bero", title: "🛒 Spielermarkt, Lager & Standardwaren", place: "Grauwacht (Marktplatz)", x: -6 * WORLD_SCALE, z: 66 * WORLD_SCALE },
  { id: "stall-tiefenstadt", npc: "Stallmeisterin Runa", title: "🐴 Tiefenstall – Reittiere & Rennen", place: "Tiefenstadt (Südwesten)", x: 3850, z: 2300 },
  { id: "begleiter-tiefenstadt", npc: "Tierhüterin Lina", title: "🐾 Begleiter & Haustiere", place: "Tiefenstadt (Nordwesten)", x: 3850, z: 2050 },
  { id: "barbier-tiefenstadt", npc: "Barbierin Noa", title: "🪞 Barbierhaus – Aussehen ändern", place: "Tiefenstadt (Wohnviertel)", x: 3850, z: 2150 },
  { id: "makler-tiefenstadt", npc: "Maklerin Vera", title: "🏠 Maklerhaus – Häuser & Grundstücke kaufen", place: "Tiefenstadt (Wohnviertel)", x: 3850, z: 2115 },
  { id: "lager-tiefenstadt", npc: "Lagerverwalter Bram", title: "🧰 Lagerhaus Tiefenstadt – Markt & Lager", place: "Tiefenstadt (Marktviertel)", x: 4150, z: 2185 },
  { id: "markt-tiefenstadt", npc: "Händlerin Aya", title: "🛒 Markt der vier Banner", place: "Tiefenstadt (Marktviertel)", x: 4150, z: 2150 },
  { id: "bank-tiefenstadt", npc: "Bankierin Odessa", title: "🏦 Bank der Tiefenstadt – Lagerplätze wie in WoW", place: "Tiefenstadt (Marktviertel, nur vor Ort)", x: 4150, z: 2202 },
  // Stufe 57: Dienste der Kronenstadt Auralia (große Stadt im Nordosten)
  { id: "stall-auralia", npc: "Stallmeisterin Rieke", title: "🐴 Kronenstall Auralia – Reittiere & Rennen", place: "Auralia (Südostviertel)", x: 706 * WORLD_SCALE, z: -392 * WORLD_SCALE },
  { id: "barbier-auralia", npc: "Barbierin Selin", title: "🪞 Barbierhaus Auralia – Aussehen ändern", place: "Auralia (Südwestviertel)", x: 596 * WORLD_SCALE, z: -404 * WORLD_SCALE },
  { id: "makler-auralia", npc: "Maklerin Ondine", title: "🏠 Maklerhaus Auralia – Häuser & Grundstücke kaufen", place: "Auralia (Marktviertel)", x: 706 * WORLD_SCALE, z: -404 * WORLD_SCALE },
  { id: "lager-auralia", npc: "Lagerverwalterin Mabel", title: "🧰 Lagerhaus Auralia – Markt & Lager", place: "Auralia (Marktviertel)", x: 724 * WORLD_SCALE, z: -404 * WORLD_SCALE },
  { id: "markt-auralia", npc: "Händlerin Priya", title: "🛒 Kronenmarkt Auralia – Spielermarkt & Lager", place: "Auralia (Marktplatz Ost)", x: 692 * WORLD_SCALE, z: -440 * WORLD_SCALE },
  // Stufe 60: Dienste in Noctara + Mondhafen (Mondlande, Fraktion 2)
  { id: "stall-noctara", npc: "Stallmeisterin Vesper", title: "🐴 Mondstall Noctara – Reittiere & Rennen", place: "Noctara (Ostseite)", x: -966 * WORLD_SCALE, z: -6 * WORLD_SCALE },
  { id: "barbier-noctara", npc: "Barbierin Selene Mond", title: "🪞 Barbierhaus Noctara – Aussehen ändern", place: "Noctara (Westseite)", x: -1076 * WORLD_SCALE, z: -18 * WORLD_SCALE },
  { id: "makler-noctara", npc: "Maklerin Nyra", title: "🏠 Maklerhaus Noctara – Häuser & Grundstücke kaufen", place: "Noctara (Ostseite)", x: -966 * WORLD_SCALE, z: -18 * WORLD_SCALE },
  { id: "lager-noctara", npc: "Lagerverwalterin Ondra", title: "🧰 Lagerhaus Noctara – Markt & Lager", place: "Noctara (Ostseite)", x: -948 * WORLD_SCALE, z: -18 * WORLD_SCALE },
  { id: "markt-noctara", npc: "Händlerin Liora Mond", title: "🛒 Mondmarkt Noctara – Spielermarkt & Lager", place: "Noctara (Marktplatz Ost)", x: -980 * WORLD_SCALE, z: -54 * WORLD_SCALE },
  { id: "lager-mondhafen", npc: "Lagerverwalter Bram Mond", title: "🧰 Lagerhaus Mondhafen – Markt & Lager", place: "Mondhafen", x: -624 * WORLD_SCALE, z: 190 * WORLD_SCALE },
  // Stufe 61: Neue Dörfer der Mondlande
  { id: "lager-kristalldorf", npc: "Lagerverwalterin Juna Kristall", title: "🧰 Lagerhaus Kristalldorf – Markt & Lager", place: "Kristalldorf (Dorfplatz)", x: -1216 * WORLD_SCALE, z: -176 * WORLD_SCALE },
  { id: "lager-silberhain", npc: "Lagerverwalter Fenn Silber", title: "🧰 Lagerhaus Silberhain – Markt & Lager", place: "Silberhain (Fischerdorf)", x: -696 * WORLD_SCALE, z: -84 * WORLD_SCALE },
  { id: "lager-silberdorf", npc: "Lagerverwalterin Lina Silber", title: "🧰 Lagerhaus Silberdorf – Markt & Lager", place: "Silberdorf (Dorfplatz)", x: -808 * WORLD_SCALE, z: 128 * WORLD_SCALE },
  { id: "lager-sternenau", npc: "Lagerverwalter Orin Stern", title: "🧰 Lagerhaus Sternenau – Markt & Lager", place: "Sternenau (Dorfplatz)", x: -1148 * WORLD_SCALE, z: -368 * WORLD_SCALE },
  // Stufe 63: Lagerhäuser der neuen Bauerndörfer
  { id: "lager-silberacker", npc: "Lagerverwalterin Tilda Silber", title: "🧰 Lagerhaus Silberacker – Markt & Lager", place: "Silberacker (Dorfplatz)", x: -700 * WORLD_SCALE, z: 28 * WORLD_SCALE },
  { id: "lager-lichterau", npc: "Lagerverwalter Bram Licht", title: "🧰 Lagerhaus Lichterau – Markt & Lager", place: "Lichterau (Dorfplatz)", x: -980 * WORLD_SCALE, z: -216 * WORLD_SCALE },
  { id: "lager-moorhof", npc: "Lagerverwalterin Fenja Moor", title: "🧰 Lagerhaus Moorhof – Markt & Lager", place: "Moorhof (Dorfplatz)", x: -1060 * WORLD_SCALE, z: 132 * WORLD_SCALE },
  { id: "lager-sternenfeld", npc: "Lagerverwalter Orin Feld", title: "🧰 Lagerhaus Sternenfeld – Markt & Lager", place: "Sternenfeld (Dorfplatz)", x: -980 * WORLD_SCALE, z: -452 * WORLD_SCALE },
  // Stufe 64: Dienste in Klingenhafen (Sturmlande, Fraktion 3)
  { id: "stall-klingenhafen", npc: "Stallmeisterin Fenja Sturm", title: "🐴 Stall von Klingenhafen – Reittiere & Rennen", place: "Klingenhafen (Südviertel)", x: -1048 * WORLD_SCALE, z: 1048 * WORLD_SCALE },
  { id: "barbier-klingenhafen", npc: "Barbier Tam Sturm", title: "💈 Barbier Klingenhafen – Aussehen ändern", place: "Klingenhafen (Südviertel)", x: -992 * WORLD_SCALE, z: 1048 * WORLD_SCALE },
  { id: "makler-klingenhafen", npc: "Maklerin Alba Sturm", title: "⚖️ Maklerhaus Klingenhafen – Häuser & Grundstücke kaufen", place: "Klingenhafen (Marktviertel)", x: -964 * WORLD_SCALE, z: 928 * WORLD_SCALE },
  { id: "lager-klingenhafen", npc: "Lagerverwalterin Edda Klinge", title: "🧰 Lagerhaus Klingenhafen – Markt & Lager", place: "Klingenhafen (Marktviertel)", x: -948 * WORLD_SCALE, z: 1002 * WORLD_SCALE },
  { id: "markt-klingenhafen", npc: "Händlerin Liora Sturm", title: "🛒 Klingenmarkt Klingenhafen – Spielermarkt & Lager", place: "Klingenhafen (Klingenmarkt)", x: -996 * WORLD_SCALE, z: 964 * WORLD_SCALE },
];
export function serviceNpc(id: string): ServiceNpc | undefined {
  return SERVICE_NPCS.find((n) => n.id === id);
}
export function nearestServiceNpc(ids: string[], pos: { x: number; z: number }): { npc: ServiceNpc; dist: number } | null {
  let best: ServiceNpc | null = null;
  let bestDist = Infinity;
  for (const n of SERVICE_NPCS) {
    if (!ids.includes(n.id)) continue;
    const d = Math.hypot(pos.x - n.x, pos.z - n.z);
    if (d < bestDist) { bestDist = d; best = n; }
  }
  return best ? { npc: best, dist: bestDist } : null;
}
export const STALL_NPC_IDS = ["stall-grauwacht", "stall-salzhafen", "stall-yumara", "stall-tiefenstadt", "stall-auralia", "stall-noctara", "stall-klingenhafen"]; // Stufe 60/64: + Noctara/Klingenhafen
export const COMPANION_NPC_IDS = ["jaeger-grauwacht", "marla-sturmhafen", "begleiter-tiefenstadt"];

/** Regionale Lagerhäuser – jedes Lager ist getrennt (wie in New World). */
export const WAREHOUSES: { id: string; name: string; x: number; z: number; place: string }[] = [
  { id: "grauwacht", name: "Lagerhaus Grauwacht", x: 37 * WORLD_SCALE, z: 98 * WORLD_SCALE, place: "Grauwacht (Ostseite, bei Greta)" },
  { id: "frostmark", name: "Lager Frostmark", x: -150 * WORLD_SCALE, z: -185 * WORLD_SCALE, place: "Frostmark-Lager" },
  { id: "nebelmoor", name: "Lager Nebelmoor", x: 168 * WORLD_SCALE, z: 66 * WORLD_SCALE, place: "Nebelmoor-Lager" },
  { id: "sandmeer", name: "Lager Sandmeer", x: 228 * WORLD_SCALE, z: -48 * WORLD_SCALE, place: "Sandmeer-Lager" },
  { id: "windhoehe", name: "Lager Windhöhe", x: -198 * WORLD_SCALE, z: -28 * WORLD_SCALE, place: "Windhöhe-Lager" },
  { id: "salzhafen", name: "Lagerhaus Salzhafen", x: -165 * WORLD_SCALE, z: 92 * WORLD_SCALE, place: "Salzhafen" },
  { id: "aschenlande", name: "Lager Aschenwacht", x: 208 * WORLD_SCALE, z: -188 * WORLD_SCALE, place: "Aschenwacht" },
  { id: "rebenhain", name: "Lager Rebenhain", x: -258 * WORLD_SCALE, z: 52 * WORLD_SCALE, place: "Rebenhain" },
  { id: "pirateninsel", name: "Lager Sturmhafen (Pirateninsel)", x: -285 * WORLD_SCALE, z: 222 * WORLD_SCALE, place: "Sturmhafen" },
  { id: "tiefenstadt", name: "🏦 Bank der Tiefenstadt", x: 4150, z: 2215, place: "Tiefenstadt (Marktviertel, nur vor Ort in der Bank)" },
  { id: "auralia", name: "Lagerhaus Auralia", x: 724 * WORLD_SCALE, z: -404 * WORLD_SCALE, place: "Kronenstadt Auralia (Marktviertel, bei Mabel)" }, // Stufe 57
  { id: "koenigsblick", name: "Lager Feste Königsblick", x: 24 * WORLD_SCALE, z: -436 * WORLD_SCALE, place: "Feste Königsblick (bei Fenja)" },
  { id: "smaragdwacht", name: "Lagerhaus Smaragdwacht", x: 554 * WORLD_SCALE, z: -126 * WORLD_SCALE, place: "Smaragdwacht (bei Corin)" },
  { id: "noctara", name: "Lagerhaus Noctara", x: -948 * WORLD_SCALE, z: -18 * WORLD_SCALE, place: "Noctara (Ostseite, bei Ondra)" }, // Stufe 60
  { id: "mondhafen", name: "Lagerhaus Mondhafen", x: -624 * WORLD_SCALE, z: 190 * WORLD_SCALE, place: "Mondhafen (bei Bram Mond)" }, // Stufe 60
  { id: "kristalldorf", name: "Lagerhaus Kristalldorf", x: -1216 * WORLD_SCALE, z: -176 * WORLD_SCALE, place: "Kristalldorf (bei Juna Kristall)" }, // Stufe 61
  { id: "silberhain", name: "Lagerhaus Silberhain", x: -696 * WORLD_SCALE, z: -84 * WORLD_SCALE, place: "Silberhain (bei Fenn Silber)" }, // Stufe 61
  { id: "silberdorf", name: "Lagerhaus Silberdorf", x: -808 * WORLD_SCALE, z: 128 * WORLD_SCALE, place: "Silberdorf (bei Lina Silber)" }, // Stufe 61
  { id: "sternenau", name: "Lagerhaus Sternenau", x: -1148 * WORLD_SCALE, z: -368 * WORLD_SCALE, place: "Sternenau (bei Orin Stern)" }, // Stufe 61
  { id: "silberacker", name: "Lagerhaus Silberacker", x: -700 * WORLD_SCALE, z: 28 * WORLD_SCALE, place: "Silberacker (bei Tilda Silber)" }, // Stufe 63
  { id: "lichterau", name: "Lagerhaus Lichterau", x: -980 * WORLD_SCALE, z: -216 * WORLD_SCALE, place: "Lichterau (bei Bram Licht)" }, // Stufe 63
  { id: "moorhof", name: "Lagerhaus Moorhof", x: -1060 * WORLD_SCALE, z: 132 * WORLD_SCALE, place: "Moorhof (bei Fenja Moor)" }, // Stufe 63
  { id: "sternenfeld", name: "Lagerhaus Sternenfeld", x: -980 * WORLD_SCALE, z: -452 * WORLD_SCALE, place: "Sternenfeld (bei Orin Feld)" }, // Stufe 63
  { id: "klingenhafen", name: "Lagerhaus Klingenhafen", x: -948 * WORLD_SCALE, z: 1002 * WORLD_SCALE, place: "Klingenhafen (Marktviertel, bei Edda Klinge)" }, // Stufe 64
  { id: "rotsegel", name: "Lagerhaus Rotsegel", x: -676 * WORLD_SCALE, z: 760 * WORLD_SCALE, place: "Rotsegel (bei Tilda Rot)" },
  { id: "sturmacker", name: "Lagerhaus Sturmacker", x: -776 * WORLD_SCALE, z: 1080 * WORLD_SCALE, place: "Sturmacker (bei Bram Sturm)" },
  { id: "segelhafen", name: "Lagerhaus Segelhafen", x: -616 * WORLD_SCALE, z: 1180 * WORLD_SCALE, place: "Segelhafen (bei Ondra Segel)" },
  { id: "muehlenau", name: "Lagerhaus Mühlenau", x: -980 * WORLD_SCALE, z: 1240 * WORLD_SCALE, place: "Mühlenau (bei Orin Mühle)" },
  { id: "felsenwacht", name: "Lagerhaus Felsenwacht", x: -1196 * WORLD_SCALE, z: 1080 * WORLD_SCALE, place: "Felsenwacht (bei Juna Fels)" },
  { id: "wrackdorf", name: "Lagerhaus Wrackdorf", x: -1116 * WORLD_SCALE, z: 1400 * WORLD_SCALE, place: "Wrackdorf (bei Fenja Wrack)" },
];
/** Nächstes Lagerhaus zu einer Position (für Vor-Ort-Zugriff, Stufe 51). */
export function nearestWarehouse(pos: { x: number; z: number }): { warehouse: (typeof WAREHOUSES)[number]; dist: number } {
  let best = WAREHOUSES[0]!;
  let bestDist = Infinity;
  for (const w of WAREHOUSES) {
    const d = Math.hypot(pos.x - w.x, pos.z - w.z);
    if (d < bestDist) { bestDist = d; best = w; }
  }
  return { warehouse: best, dist: bestDist };
}

/**
 * Stufe 66/67 (Rainer): Alle Fraktionen auf EINER großen Map.
 * Sonnenbund (Grauwacht), Nachtwacht (Mondlande, Noctara) und
 * Sturmklinge (Sturmlande, Klingenhafen) spawnen in ihrem Gebiet,
 * Grenzen sind klar markiert, aber offen: Weststraße, Südstraße,
 * Schwimmen und die kostenlosen Tunnel in die neutrale
 * Tiefenstadt verbinden alles. Kein Zug mehr (Stufe 67), NPCs und
 * Wachen greifen niemanden an. Nur Fraktion 4 ist noch nicht gebaut.
 * Koordinaten in der 1326-m-Welt (Laufzeit).
 */
export const FACTION_TERRITORIES: {
  faction: FactionId; city: string; x: number; z: number; r: number;
  spawnX: number; spawnZ: number;
}[] = [
  { faction: "sonnenbund", city: "Grauwacht", x: 0, z: 72 * WORLD_SCALE, r: 62 * WORLD_SCALE, spawnX: 0, spawnZ: 79 * WORLD_SCALE },
  { faction: "nachtwacht", city: "Noctara", x: -1020 * WORLD_SCALE, z: -40 * WORLD_SCALE, r: 96 * WORLD_SCALE, spawnX: -1020 * WORLD_SCALE, spawnZ: -24 * WORLD_SCALE }, // Stufe 60: eigene Map (Mondlande)
  { faction: "sturmklinge", city: "Klingenhafen", x: -1020 * WORLD_SCALE, z: 980 * WORLD_SCALE, r: 96 * WORLD_SCALE, spawnX: -1020 * WORLD_SCALE, spawnZ: 996 * WORLD_SCALE }, // Stufe 64: eigene Hauptstadt in den Sturmlanden
];
export function factionTerritoryAt(x: number, z: number) {
  return FACTION_TERRITORIES.find((t) => Math.hypot(x - t.x, z - t.z) <= t.r) ?? null;
}
export function factionSpawn(faction: FactionId): { x: number; z: number; city: string } {
  const t = FACTION_TERRITORIES.find((entry) => entry.faction === faction) ?? FACTION_TERRITORIES[0]!;
  return { x: t.spawnX, z: t.spawnZ, city: t.city };
}

/**
 * Stufe 62/66 (Rainer): Stadtwächter mit Level in jeder Siedlung
 * (Anfangsgebiet Level 10, weiter draußen höher, Noctara 35,
 * Auralia 40, alle Wächter einer Siedlung identisch).
 * Stufe 66: NPCs GREIFEN NICHT AN. Die Wachen sind friedlich –
 * sie begrüßen Besucher jeder Fraktion, patrouillieren und
 * verteidigen ihre Siedlung nur gegen Monster/Kreaturen draußen.
 * `hostileTo` ist deshalb überall leer. `guards` = zusätzliche
 * Wächter, die spawnNpcs dort platziert (zu den benannten dazu).
 * Koordinaten hier sind Laufzeit-Meter (Rohkoordinaten × WORLD_SCALE).
 */
export interface GuardZone {
  place: string; owner: FactionId; hostileTo: FactionId[];
  x: number; z: number; r: number;
  /** Level aller Wächter dieser Siedlung (identisch, Rainer Stufe 62). */
  level: number;
  /** Zusätzliche Stadtwächter, die hier platziert werden. */
  guards: number;
}
export const GUARD_ZONES: GuardZone[] = [
  // Mondlande (Fraktion 2 · Nachtwacht) – friedlich, alle willkommen.
  // Level steigt mit der Entfernung vom Anfangsgebiet Silberküste.
  { place: "Silberhain", owner: "nachtwacht", hostileTo: [], x: -700 * WORLD_SCALE, z: -80 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 10, guards: 2 },
  { place: "Silberdorf", owner: "nachtwacht", hostileTo: [], x: -800 * WORLD_SCALE, z: 120 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 15, guards: 2 },
  { place: "Mondhafen", owner: "nachtwacht", hostileTo: [], x: -640 * WORLD_SCALE, z: 190 * WORLD_SCALE, r: 56 * WORLD_SCALE, level: 20, guards: 3 },
  { place: "Mondtunnel Noctara", owner: "nachtwacht", hostileTo: [], x: -1020 * WORLD_SCALE, z: 66 * WORLD_SCALE, r: 34 * WORLD_SCALE, level: 25, guards: 2 },
  { place: "Schattenlager", owner: "nachtwacht", hostileTo: [], x: -1180 * WORLD_SCALE, z: 40 * WORLD_SCALE, r: 40 * WORLD_SCALE, level: 25, guards: 2 },
  { place: "Sternenau", owner: "nachtwacht", hostileTo: [], x: -1140 * WORLD_SCALE, z: -360 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 30, guards: 3 },
  { place: "Noctara", owner: "nachtwacht", hostileTo: [], x: -1020 * WORLD_SCALE, z: -40 * WORLD_SCALE, r: 112 * WORLD_SCALE, level: 35, guards: 6 },
  { place: "Kristalldorf", owner: "nachtwacht", hostileTo: [], x: -1220 * WORLD_SCALE, z: -180 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 35, guards: 3 },
  // Stufe 63: neue Bauerndörfer – Wachen-Level steigt je Gebiet
  { place: "Silberacker", owner: "nachtwacht", hostileTo: [], x: -724 * WORLD_SCALE, z: 28 * WORLD_SCALE, r: 48 * WORLD_SCALE, level: 12, guards: 2 },
  { place: "Lichterau", owner: "nachtwacht", hostileTo: [], x: -1004 * WORLD_SCALE, z: -216 * WORLD_SCALE, r: 48 * WORLD_SCALE, level: 18, guards: 2 },
  { place: "Moorhof", owner: "nachtwacht", hostileTo: [], x: -1084 * WORLD_SCALE, z: 132 * WORLD_SCALE, r: 46 * WORLD_SCALE, level: 20, guards: 2 },
  { place: "Sternenfeld", owner: "nachtwacht", hostileTo: [], x: -1004 * WORLD_SCALE, z: -452 * WORLD_SCALE, r: 48 * WORLD_SCALE, level: 25, guards: 2 },
  // Sonnenbund-Land (Fraktion 1) – friedlich, alle willkommen.
  // Anfangsgebiet Grauwacht/Grünau Level 10, weiter draußen höher.
  { place: "Grauwacht", owner: "sonnenbund", hostileTo: [], x: 0 * WORLD_SCALE, z: 72 * WORLD_SCALE, r: 70 * WORLD_SCALE, level: 10, guards: 4 },
  { place: "Grünau", owner: "sonnenbund", hostileTo: [], x: -98 * WORLD_SCALE, z: 48 * WORLD_SCALE, r: 48 * WORLD_SCALE, level: 10, guards: 2 },
  { place: "Rebenhain", owner: "sonnenbund", hostileTo: [], x: -258 * WORLD_SCALE, z: 52 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 15, guards: 2 },
  { place: "Festung Sturmwacht", owner: "sonnenbund", hostileTo: [], x: 88 * WORLD_SCALE, z: 14 * WORLD_SCALE, r: 38 * WORLD_SCALE, level: 18, guards: 2 },
  { place: "Windhöhe-Lager", owner: "sonnenbund", hostileTo: [], x: -198 * WORLD_SCALE, z: -32 * WORLD_SCALE, r: 36 * WORLD_SCALE, level: 18, guards: 2 },
  { place: "Salzhafen", owner: "sonnenbund", hostileTo: [], x: -165 * WORLD_SCALE, z: 92 * WORLD_SCALE, r: 56 * WORLD_SCALE, level: 20, guards: 3 },
  { place: "Frostmark-Lager", owner: "sonnenbund", hostileTo: [], x: -150 * WORLD_SCALE, z: -185 * WORLD_SCALE, r: 38 * WORLD_SCALE, level: 20, guards: 2 },
  { place: "Nebelmoor-Lager", owner: "sonnenbund", hostileTo: [], x: 172 * WORLD_SCALE, z: 66 * WORLD_SCALE, r: 36 * WORLD_SCALE, level: 20, guards: 2 },
  { place: "Oasen-Camp", owner: "sonnenbund", hostileTo: [], x: 228 * WORLD_SCALE, z: -50 * WORLD_SCALE, r: 36 * WORLD_SCALE, level: 20, guards: 2 },
  { place: "Aschenwacht", owner: "sonnenbund", hostileTo: [], x: 208 * WORLD_SCALE, z: -188 * WORLD_SCALE, r: 42 * WORLD_SCALE, level: 25, guards: 2 },
  { place: "Sturmhafen", owner: "sonnenbund", hostileTo: [], x: -285 * WORLD_SCALE, z: 228 * WORLD_SCALE, r: 46 * WORLD_SCALE, level: 25, guards: 2 },
  { place: "Yumara", owner: "sonnenbund", hostileTo: [], x: 235 * WORLD_SCALE, z: 222 * WORLD_SCALE, r: 46 * WORLD_SCALE, level: 30, guards: 3 },
  { place: "Feste Königsblick", owner: "sonnenbund", hostileTo: [], x: 30 * WORLD_SCALE, z: -430 * WORLD_SCALE, r: 72 * WORLD_SCALE, level: 35, guards: 3 },
  { place: "Smaragdwacht", owner: "sonnenbund", hostileTo: [], x: 560 * WORLD_SCALE, z: -120 * WORLD_SCALE, r: 72 * WORLD_SCALE, level: 38, guards: 3 },
  { place: "Kronenstadt Auralia", owner: "sonnenbund", hostileTo: [], x: 660 * WORLD_SCALE, z: -440 * WORLD_SCALE, r: 110 * WORLD_SCALE, level: 40, guards: 6 },
  // Sturmlande (Fraktion 3 · Sturmklinge) – friedlich, alle willkommen.
  // Anfangsgebiet Rotsegel Level 10, Hauptstadt Klingenhafen Level 35.
  { place: "Rotsegel", owner: "sturmklinge", hostileTo: [], x: -700 * WORLD_SCALE, z: 760 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 10, guards: 2 },
  { place: "Sturmacker", owner: "sturmklinge", hostileTo: [], x: -800 * WORLD_SCALE, z: 1080 * WORLD_SCALE, r: 48 * WORLD_SCALE, level: 15, guards: 2 },
  { place: "Segelhafen", owner: "sturmklinge", hostileTo: [], x: -640 * WORLD_SCALE, z: 1180 * WORLD_SCALE, r: 56 * WORLD_SCALE, level: 20, guards: 3 },
  { place: "Mühlenau", owner: "sturmklinge", hostileTo: [], x: -1004 * WORLD_SCALE, z: 1240 * WORLD_SCALE, r: 48 * WORLD_SCALE, level: 18, guards: 2 },
  { place: "Klingenlager", owner: "sturmklinge", hostileTo: [], x: -1180 * WORLD_SCALE, z: 820 * WORLD_SCALE, r: 40 * WORLD_SCALE, level: 25, guards: 2 },
  { place: "Sturmtunnel Klingenhafen", owner: "sturmklinge", hostileTo: [], x: -1020 * WORLD_SCALE, z: 1086 * WORLD_SCALE, r: 36 * WORLD_SCALE, level: 25, guards: 2 },
  { place: "Felsenwacht", owner: "sturmklinge", hostileTo: [], x: -1220 * WORLD_SCALE, z: 1080 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 30, guards: 3 },
  { place: "Wrackdorf", owner: "sturmklinge", hostileTo: [], x: -1140 * WORLD_SCALE, z: 1400 * WORLD_SCALE, r: 50 * WORLD_SCALE, level: 30, guards: 3 },
  { place: "Klingenhafen", owner: "sturmklinge", hostileTo: [], x: -1020 * WORLD_SCALE, z: 980 * WORLD_SCALE, r: 112 * WORLD_SCALE, level: 35, guards: 6 },
];
export function guardZoneAt(x: number, z: number, faction: FactionId): GuardZone | null {
  return GUARD_ZONES.find(
    (g) => g.hostileTo.includes(faction) && Math.hypot(x - g.x, z - g.z) <= g.r,
  ) ?? null;
}
/** Siedlung an einer Position (Stufe 66: Willkommen statt Warnung). */
export function settlementZoneAt(x: number, z: number): GuardZone | null {
  return GUARD_ZONES.find((g) => Math.hypot(x - g.x, z - g.z) <= g.r) ?? null;
}

/** An der Handelsstation handelbare Waren. */
export const TRADABLE = [
  "holz", "hartholz", "erz", "silbererz", "kraut", "mondblume", "faser", "leder", "dickesleder",
  "fisch", "karpfen", "goldkarpfen", "barsch", "hecht", "forelle", "aal", "makrele", "seebarsch", "thunfisch", "oasenfisch", "mondfisch", "fleisch", "eisenbarren", "stahlbarren", "silberbarren",
  "holzbrett", "lederriemen", "stoff", "seidenstoff", "heiltrank", "grossheiltrank", "manatrank", "grossmanatrank",
  "schwacher_heiltrank", "schwacher_manatrank", "guter_heiltrank", "guter_manatrank", "starker_heiltrank", "starker_manatrank", "meister_heiltrank", "meister_manatrank",
  "mahlzeit", "festmahl", "edelstein", "geschliffenersplitter", "arkanessenz", "zahnrad",
  "frostkristall", "trophaee", "trophaee_staerke", "trophaee_ruestung", "trophaee_glueck",
  "moebel_stuhl", "moebel_tisch", "moebel_bett", "moebel_schrank", "moebel_teppich",
  "moebel_regal", "moebel_pflanze", "moebel_kerzen",
  "obsidian", "schwefel", "glutkern", "trauben", "wein", "honig", "kellerrelikt", "sturmsiegel",
  "kokosnuss", "ananas", "rum", "perle", "koralle", "piratengold", "krakenzahn", "papageifeder", "papageifisch",
  "moebel_wandbild", "moebel_aquarium", "moebel_globus", "moebel_waffenstaender", "moebel_blumenkasten", "moebel_modellschiff",
  "banane", "kakao", "orchidee", "jade", "mahagoni", "pantherfell", "tempelrelikt", "sonnenscheibe", "piranhafisch",
  "moebel_sessel", "moebel_kommode", "moebel_kuechenzeile", "moebel_badewanne", "moebel_klavier",
  "moebel_gartenbank", "moebel_brunnen", "moebel_kaminecke",
];

/**
 * Stufe 43: NPC-Markt = Basar mit vielen Ständen, aber nur Standard-
 * Sachen, ohne Kauf-Cap (Stufe 47) und etwas teurer als Spieler/Crafting.
 * Gute/seltene Sachen gibt es über Spielerhandel, Auktionshaus
 * (vorbereitet) und Crafting – nicht beim NPC.
 */
export const NPC_STANDARD_ITEMS = [
  "holz", "erz", "silbererz", "kraut", "faser", "leder", "dickesleder",
  "fisch", "karpfen", "fleisch", "eisenbarren", "holzbrett", "lederriemen",
  "stoff", "schwacher_heiltrank", "schwacher_manatrank", "guter_heiltrank", "guter_manatrank", "starker_heiltrank", "starker_manatrank", "meister_heiltrank", "meister_manatrank", "mahlzeit",
  "trauben", "wein", "honig",
  "moebel_stuhl", "moebel_tisch", "moebel_pflanze", "moebel_kerzen",
] as const;

/** Nur einfache Standard-Waffen beim NPC; bessere per Crafting/Drop/Spieler. */
export const NPC_STANDARD_WEAPONS = ["schwert", "axt", "hammer", "bogen", "feuerstab", "lebensstab"] as const;

export interface BazaarStall {
  id: string; npc: string; title: string; icon: string;
  /** Standort des NPC am Stand (Stufe 46: Kaufen nur hier, nicht per Menü). */
  x: number; z: number;
  /** Aufschlag auf den Marktkurs (Basar ist etwas teurer). */
  markup: number;
  color: number;
  offers: { item: string; stock: number }[];
}

const BAZAAR_STALLS_RAW: BazaarStall[] = [
  { id: "traenke", npc: "Trankhändlerin Mila", title: "Tränke & Heilung", icon: "🧪", x: -56, z: 105.1, markup: 1.25, color: 0x7a3b5e,
    offers: [{ item: "schwacher_heiltrank", stock: 6 }, { item: "schwacher_manatrank", stock: 6 }] },
  { id: "holz", npc: "Holzhändler Tam", title: "Holz & Bau", icon: "🪵", x: -51, z: 105.1, markup: 1.18, color: 0x6b4a2a,
    offers: [{ item: "holz", stock: 10 }, { item: "holzbrett", stock: 5 }, { item: "faser", stock: 8 }] },
  { id: "erz", npc: "Erzhändlerin Sella", title: "Erz & Metall", icon: "⛏️", x: -46, z: 105.1, markup: 1.22, color: 0x4a5a6a,
    offers: [{ item: "erz", stock: 8 }, { item: "eisenbarren", stock: 3 }, { item: "silbererz", stock: 3 }] },
  { id: "kraeuter", npc: "Kräuterfrau Juna", title: "Kräuter & Stoff", icon: "🌿", x: -42, z: 105.1, markup: 1.2, color: 0x2a6b5e,
    offers: [{ item: "kraut", stock: 8 }, { item: "stoff", stock: 4 }, { item: "lederriemen", stock: 4 }] },
  { id: "fisch", npc: "Fischhändler Oren", title: "Fisch & Essen", icon: "🐟", x: -34, z: 105.1, markup: 1.18, color: 0x2471a3,
    offers: [{ item: "fisch", stock: 6 }, { item: "karpfen", stock: 4 }, { item: "fleisch", stock: 5 }, { item: "mahlzeit", stock: 4 }] },
  { id: "leder", npc: "Lederhändlerin Rika", title: "Leder & Felle", icon: "🧵", x: -30, z: 105.1, markup: 1.2, color: 0x8a5a2a,
    offers: [{ item: "leder", stock: 6 }, { item: "dickesleder", stock: 2 }, { item: "faser", stock: 6 }] },
  { id: "vorraete", npc: "Vorratshändlerin Bea", title: "Vorräte & Süßes", icon: "🍯", x: -25, z: 105.1, markup: 1.22, color: 0xc9a24b,
    offers: [{ item: "honig", stock: 3 }, { item: "trauben", stock: 5 }, { item: "wein", stock: 2 }, { item: "mahlzeit", stock: 3 }] },
  { id: "moebel", npc: "Möbelhändler Kolm", title: "Möbel-Standard", icon: "🪑", x: -20, z: 105.1, markup: 1.3, color: 0x5a4a8a,
    offers: [{ item: "moebel_stuhl", stock: 2 }, { item: "moebel_tisch", stock: 1 }, { item: "moebel_kerzen", stock: 3 }, { item: "moebel_pflanze", stock: 2 }] },
];
/** Basarstand-Standorte in der 1326-m-Welt (Rohkoordinaten × WORLD_SCALE). */
export const BAZAAR_STALLS: BazaarStall[] = scaleXZ(BAZAAR_STALLS_RAW);

/**
 * Stufe 46 (Rainer): NPC-Kaufen/-Verkaufen NUR beim NPC, nicht über
 * Menü von überall. Jeder Händler hat einen festen Standort; der
 * Shop öffnet nur über den Dialog (E beim NPC) und jede Transaktion
 * prüft die Nähe erneut. Im Markt-Menü gibt es keinen NPC-Kauf mehr.
 */
export interface NpcShop {
  id: string; npc: string; title: string; x: number; z: number;
  /** Basarstand-ID, wenn dieser Shop ein einzelner Basarstand ist. */
  stallId?: string;
}

/** Kauf-/Verkauf-Reichweite beim NPC in der 1326-m-Welt (14 m roh × WORLD_SCALE). */
export const NPC_SHOP_RADIUS = 14 * WORLD_SCALE;

export const NPC_SHOPS: NpcShop[] = [
  { id: "bero", npc: "Händler Bero", title: "Markthändler von Grauwacht", x: -6 * WORLD_SCALE, z: 66 * WORLD_SCALE },
  ...BAZAAR_STALLS.map((stall) => ({
    id: `basar-${stall.id}`, npc: stall.npc,
    title: `Basar · ${stall.title}`, x: stall.x, z: stall.z, stallId: stall.id,
  })),
  { id: "samira", npc: "Karawanenhändlerin Samira", title: "Karawanenhändlerin des Sandmeers", x: 231 * WORLD_SCALE, z: -45 * WORLD_SCALE },
  { id: "runa", npc: "Hafenmeisterin Runa", title: "Hafenmarkt von Salzhafen", x: -162 * WORLD_SCALE, z: 78 * WORLD_SCALE },
  { id: "nia", npc: "Fischhändlerin Nia", title: "Fischmarkt von Salzhafen", x: -158 * WORLD_SCALE, z: 94 * WORLD_SCALE },
  { id: "finnbart", npc: "Pirat Finnbart", title: "Markt von Sturmhafen", x: -288 * WORLD_SCALE, z: 226 * WORLD_SCALE },
  { id: "tavo", npc: "Händler Tavo", title: "Markt von Yumara", x: 226 * WORLD_SCALE, z: 218 * WORLD_SCALE },
];

export function npcShopById(id: string): NpcShop | undefined {
  return NPC_SHOPS.find((shop) => shop.id === id);
}

export function npcShopDistance(shop: NpcShop, pos: { x: number; z: number }): number {
  return Math.hypot(pos.x - shop.x, pos.z - shop.z);
}

/** Nächster Händler in Reichweite – sonst undefined (kein Fernkauf). */
export function nearbyNpcShop(pos: { x: number; z: number }): NpcShop | undefined {
  let best: NpcShop | undefined;
  let bestDist = NPC_SHOP_RADIUS;
  for (const shop of NPC_SHOPS) {
    const dist = npcShopDistance(shop, pos);
    if (dist <= bestDist) { best = shop; bestDist = dist; }
  }
  return best;
}

/** Shop zu einem NPC-Namen (Dialog-Öffnung), sonst undefined. */
export function npcShopForNpcName(name: string): NpcShop | undefined {
  return NPC_SHOPS.find((shop) => shop.npc === name);
}

/** Trank-Wirkung: Crafting-Tränke sind immer die stärksten. */
export const POTION_EFFECTS: Record<string, { kind: "heal" | "mana"; frac: number }> = {
  schwacher_heiltrank: { kind: "heal", frac: 0.18 },
  guter_heiltrank: { kind: "heal", frac: 0.26 },
  heiltrank: { kind: "heal", frac: 0.35 },
  starker_heiltrank: { kind: "heal", frac: 0.38 },
  meister_heiltrank: { kind: "heal", frac: 0.5 },
  grossheiltrank: { kind: "heal", frac: 0.7 },
  schwacher_manatrank: { kind: "mana", frac: 0.3 },
  guter_manatrank: { kind: "mana", frac: 0.45 },
  starker_manatrank: { kind: "mana", frac: 0.6 },
  meister_manatrank: { kind: "mana", frac: 0.7 },
  manatrank: { kind: "mana", frac: 0.75 },
  grossmanatrank: { kind: "mana", frac: 1 },
};

export const HEAL_POTIONS_BEST_FIRST = ["grossheiltrank", "meister_heiltrank", "starker_heiltrank", "heiltrank", "guter_heiltrank", "schwacher_heiltrank"] as const;

export const MANA_POTIONS_BEST_FIRST = ["grossmanatrank", "manatrank", "meister_manatrank", "starker_manatrank", "guter_manatrank", "schwacher_manatrank"] as const;

/**
 * Stufe 43: Je höher das Level-Gebiet, desto bessere Tränke beim NPC.
 * Stufe 1 Grauwacht · 2 Salzhafen/Rebenhain/Windhöhe ·
 * 3 Frostmark/Nebelmoor/Sandmeer · 4 Aschenlande/Sturmhafen/Yumara.
 * Crafting-Tränke bleiben trotzdem die stärksten.
 */
export function npcPotionTier(regionId: string): 1 | 2 | 3 | 4 {
  if (["aschenlande", "pirateninsel", "dschungel"].includes(regionId)) return 4;
  if (["frostmark", "nebelmoor", "sandmeer"].includes(regionId)) return 3;
  if (["salzhafen", "rebenhain", "windhoehe"].includes(regionId)) return 2;
  return 1;
}

export function npcPotionOffers(regionId: string): { item: string; stock: number }[] {
  const tier = npcPotionTier(regionId);
  const heal = ["schwacher_heiltrank", "guter_heiltrank", "starker_heiltrank", "meister_heiltrank"][tier - 1]!;
  const mana = ["schwacher_manatrank", "guter_manatrank", "starker_manatrank", "meister_manatrank"][tier - 1]!;
  return [
    { item: heal, stock: 6 },
    { item: mana, stock: 6 },
    ...(tier >= 3 ? [{ item: "guter_heiltrank", stock: 4 }] : []),
  ];
}

/**
 * Simulierter Marktpreis: Angebot/Nachfrage als langsame Welle je Ware plus
 * Tages-Saat, damit Kurse sich über Stunden spürbar bewegen. Ehrlich als
 * Simulation gekennzeichnet – echte Spielerpreise kommen mit dem Backend.
 */
export function marketPriceFor(item: string, nowMs: number): number {
  const base = ITEMS[item]?.value ?? 10;
  const hash = item.split("").reduce((a, c) => a + c.charCodeAt(0) * 7, 0);
  const wave = 1 + 0.32 * Math.sin(nowMs / 240000 + hash) + 0.14 * Math.sin(nowMs / 47000 + hash * 3);
  return Math.max(1, Math.round(base * wave));
}

/** Preisverlauf der letzten ~6 Stunden (24 Punkte) für die Kursanzeige. */
export function priceHistory(item: string, nowMs: number): number[] {
  const out: number[] = [];
  for (let i = 23; i >= 0; i--) out.push(marketPriceFor(item, nowMs - i * 15 * 60 * 1000));
  return out;
}

/** Komfort des aktiven Hauses inkl. platzierter Möbel (Ausruh-Buff & Ruhm). */
export function houseComfort(s: GameState): number {
  if (!s.house) return 0;
  let comfort = houseDef(s.activeHouse).comfort + houseStageDef(houseStageOf(s)).comfortBonus + s.furniture * 2;
  for (const f of s.placedFurniture) comfort += FURNITURE[f.type]?.comfort ?? 2;
  return comfort;
}

/** Aufgestellte Trophäen mit aktivem Bonus (begrenzt durchs Haus, Stufe 27: alle trophaee*). */
export function activeTrophies(s: GameState): number {
  const placed = s.placedFurniture.filter((f) => f.type.startsWith("trophaee")).length;
  return Math.min(placed, houseDef(s.activeHouse).trophySlots);
}

/**
 * Stufe 27: Attribut-Boni der aufgestellten Trophäen (nur die ersten
 * trophySlots des aktiven Hauses zählen, Reihenfolge = Platzierung).
 * trophaee +1 Stärke, trophaee_staerke +3 Stärke,
 * trophaee_ruestung +2 Konstitution, trophaee_glueck +2 Fokus.
 * count = Anzahl der gewerteten Trophäen (für die UI).
 */
export function houseTrophyBonuses(s: GameState): { str: number; con: number; foc: number; count: number } {
  const out = { str: 0, con: 0, foc: 0, count: 0 };
  const slots = houseDef(s.activeHouse).trophySlots;
  for (const f of s.placedFurniture) {
    if (out.count >= slots) break;
    if (!f.type.startsWith("trophaee")) continue;
    out.count++;
    if (f.type === "trophaee_staerke") out.str += 3;
    else if (f.type === "trophaee_ruestung") out.con += 2;
    else if (f.type === "trophaee_glueck") out.foc += 2;
    else out.str += 1; // trophaee (und unbekannte trophaee*-Varianten)
  }
  return out;
}

/** Stufe 27: Rezept der Haus-Werkbank (nur im eigenen Haus herstellbar). */
export interface HouseRecipeDef {
  id: string;
  name: string;
  icon: string;
  /** Benötigte Items (Item-ID → Menge, nur vorhandene ITEMS). */
  needs: Record<string, number>;
  /** Ergebnis (Item-ID → Menge). */
  gives: Record<string, number>;
  desc: string;
}

/** Stufe 27: Kleine Haus-Werkbank-Rezepte – nur im eigenen Haus craftbar. */
export const HOUSE_RECIPES: HouseRecipeDef[] = [
  { id: "haus_trophaee_staerke", name: "Trophäe der Stärke fertigen", icon: "💪", needs: { holzbrett: 3, eisenbarren: 2, edelstein: 1 }, gives: { trophaee_staerke: 1 }, desc: "Nur an der Haus-Werkbank. Aufgestellt im Haus: +3 Stärke." },
  { id: "haus_trophaee_ruestung", name: "Trophäe der Rüstung fertigen", icon: "🛡️", needs: { holzbrett: 2, dickesleder: 2, edelstein: 1 }, gives: { trophaee_ruestung: 1 }, desc: "Nur an der Haus-Werkbank. Aufgestellt im Haus: +2 Konstitution." },
  { id: "haus_trophaee_glueck", name: "Trophäe des Glücks fertigen", icon: "🍀", needs: { silberbarren: 1, mondblume: 2, edelstein: 1 }, gives: { trophaee_glueck: 1 }, desc: "Nur an der Haus-Werkbank. Aufgestellt im Haus: +2 Fokus." },
  { id: "haus_kerzen", name: "Kerzenständer fertigen", icon: "🕯️", needs: { holz: 2, faser: 2, honig: 1 }, gives: { moebel_kerzen: 1 }, desc: "Nur an der Haus-Werkbank. Warmes Licht für dein Zuhause – danach im Einrichtungsmodus platzieren." },
  { id: "haus_wandbild", name: "Wandbild malen", icon: "🖼️", needs: { holzbrett: 2, stoff: 1, mondblume: 1 }, gives: { moebel_wandbild: 1 }, desc: "Nur an der Haus-Werkbank. Ein Bild von Auralis für deine Wand – danach im Einrichtungsmodus platzieren." },
  { id: "haus_pflanze", name: "Topfpflanze ziehen", icon: "🪴", needs: { kraut: 3, holz: 1 }, gives: { moebel_pflanze: 1 }, desc: "Nur an der Haus-Werkbank. Grün ins Haus – danach im Einrichtungsmodus platzieren." },
  { id: "haus_festmahl", name: "Festmahl am Hausherd", icon: "🍗", needs: { fleisch: 2, makrele: 1, honig: 1, trauben: 1 }, gives: { festmahl: 1 }, desc: "Nur am Hausherd. +15 % Schaden und +10 % XP für 6 Minuten." },
];

export interface QuestDef {
  id: string;
  title: string;
  giver: string;
  desc: string;
  kind: "kill" | "gather" | "craft" | "visit" | "boss" | "dungeon";
  target: string; // Gegnertyp / Item / POI
  count: number;
  xp: number;
  gold: number;
  tokens?: number;
  /** Stufe 43: empfohlenes Level (Questlog/Dialog warnen, wenn man darunter ist). */
  recommendedLevel?: number;
}

export const QUESTS: QuestDef[] = [
  // Stufe 43: Reihenfolge nach Level sortiert – viele Gebiets-Quests zuerst,
  // Dungeon (q8, Level 10) und Weltboss (q9) erst, wenn das Level im Gebiet
  // erreichbar ist. Früher kam der Dungeon als 8. Quest, der Boss als 9.
  { id: "q1", title: "Ankunft in Grauwacht", giver: "Hauptmannin Mara", desc: "Sprich mit Hauptmannin Mara am Marktplatz und sieh dich in der Stadt um.", kind: "visit", target: "stadt", count: 1, xp: 25, gold: 20 , recommendedLevel: 1 },
  { id: "q2", title: "Wölfe vor den Toren", giver: "Hauptmannin Mara", desc: "Die Grauwölfe werden dreist. Erlege 8 von ihnen im Wald westlich der Stadt.", kind: "kill", target: "wolf", count: 8, xp: 55, gold: 35 , recommendedLevel: 2 },
  { id: "q3", title: "Holz für die Palisade", giver: "Baumeister Tobin", desc: "Sammle 10× Grünholz an den markierten Bäumen (Taste E).", kind: "gather", target: "holz", count: 10, xp: 50, gold: 30 , recommendedLevel: 2 },
  { id: "q4", title: "Erz aus den Bergen", giver: "Schmiedin Edda", desc: "Baue 8× Eisenerz an den Felsadern im Nordosten ab.", kind: "gather", target: "erz", count: 8, xp: 65, gold: 45 , recommendedLevel: 3 },
  { id: "q7", title: "Handwerk hat goldenen Boden", giver: "Schmiedin Edda", desc: "Stelle 6 beliebige Gegenstände an einer Station beim Meister her (Info im Menü B).", kind: "craft", target: "any", count: 6, xp: 85, gold: 60 , recommendedLevel: 3 },
  { id: "q5", title: "Banditenlager", giver: "Hauptmannin Mara", desc: "Vertreibe 8 Banditen aus ihrem Lager an der Küste.", kind: "kill", target: "bandit", count: 8, xp: 95, gold: 70 , recommendedLevel: 5 },
  { id: "q10", title: "Gift im Grünwald", giver: "Baumeister Tobin", desc: "Giftspinnen haben sich im südlichen Grünwald eingenistet. Erlege 8 von ihnen – Vorsicht vor ihrem Gift!", kind: "kill", target: "spinne", count: 8, xp: 110, gold: 80 , recommendedLevel: 6 },
  { id: "q21", title: "Ein Zuhause in Grauwacht", giver: "Baumeister Tobin", desc: "Kaufe ein Haus in Grauwacht (Menü → Haus & Wohnen) und richte es mit Möbeln ein. Die Tür kannst du für Besucher öffnen.", kind: "craft", target: "moebel", count: 2, xp: 270, gold: 200 , recommendedLevel: 6 },
  { id: "q22", title: "Händler von Auralis", giver: "Händler Bero", desc: "Stelle 8 Gegenstände her und verkaufe deine Waren an der Handelsstation – achte auf die Kurse und Aufträge.", kind: "craft", target: "any", count: 8, xp: 250, gold: 320 , recommendedLevel: 6 },
  { id: "q6", title: "Die Verderbnis erwacht", giver: "Seherin Ylva", desc: "In den Ruinen von Karath wandeln Verdorbene. Vernichte 8 von ihnen.", kind: "kill", target: "verdorben", count: 8, xp: 130, gold: 90, tokens: 25 , recommendedLevel: 8 },
  { id: "q11", title: "Die Toten von Karath", giver: "Seherin Ylva", desc: "Skelette wandeln in den Ruinen. Zerschlage 8 von ihnen und gib ihnen Ruhe.", kind: "kill", target: "skelett", count: 8, xp: 155, gold: 110, tokens: 30 , recommendedLevel: 9 },
  { id: "q12", title: "Der Schamane der Verderbnis", giver: "Seherin Ylva", desc: "Ein Verdorbenen-Schamane wirkt dunkle Rituale bei den Ruinen. Beende sein Treiben (3 Schamanen).", kind: "kill", target: "schamane", count: 3, xp: 205, gold: 160, tokens: 45 , recommendedLevel: 10 },
  { id: "q8", title: "Expedition: Grab von Karath", giver: "Seherin Ylva", desc: "Erst ab Level 10 sinnvoll: Betritt das Portal in den Ruinen und besiege den Grabwächter. Bist du noch darunter, mache erst die übrigen Quests in Grauwacht & Grünwald (Questlog J → Regionen) – dort wirst du Level 10.", kind: "dungeon", target: "karath", count: 1, xp: 240, gold: 200, tokens: 60 , recommendedLevel: 10 },
  { id: "q13", title: "Frostkristalle der Frostmark", giver: "Seherin Ylva", desc: "Weit im Nordwesten liegt die verschneite Frostmark. Bringe 6 Frostkristalle von den Eiskristallen dort (Taste E).", kind: "gather", target: "frostkristall", count: 6, xp: 250, gold: 220, tokens: 40 , recommendedLevel: 13 },
  { id: "q14", title: "Wölfe der Frostmark", giver: "Hauptmannin Mara", desc: "Frostwölfe bedrohen das Lager in der Frostmark. Erlege 8 von ihnen.", kind: "kill", target: "frostwolf", count: 8, xp: 275, gold: 240 , recommendedLevel: 13 },
  { id: "q20", title: "Silber aus den Eisenzähnen", giver: "Schmiedin Edda", desc: "Reiche Silberadern glitzern in den Eisenzähnen und auf der Windhöhe. Baue 5× Silbererz ab (silbern glänzende Felsen).", kind: "gather", target: "silbererz", count: 5, xp: 310, gold: 300 , recommendedLevel: 12 },
  { id: "q19", title: "Meister des Handwerks", giver: "Schmiedin Edda", desc: "Stelle 16 Gegenstände her – Veredelung, Ausrüstung, Tränke oder Möbel. An der passenden Station in Grauwacht lernst du schneller.", kind: "craft", target: "any", count: 16, xp: 300, gold: 260, tokens: 40 , recommendedLevel: 12 },
  { id: "q15", title: "Gift des Nebelmoors", giver: "Baumeister Tobin", desc: "Im Nebelmoor östlich der Festung hausen Moorspinnen. Erlege 8 von ihnen.", kind: "kill", target: "moorspinne", count: 8, xp: 230, gold: 200 , recommendedLevel: 14 },
  { id: "q16", title: "Expedition: Frosthöhle", giver: "Eiswächterin Freya", desc: "Betritt die Frosthöhle in der Frostmark (Eingang im Südwesten des Lagers oder Dungeonfinder im Menü) und besiege Skarn, den Frostriesen.", kind: "dungeon", target: "frosthoehle", count: 1, xp: 390, gold: 320, tokens: 80 , recommendedLevel: 15 },
  { id: "q17", title: "Expedition: Versunkene Ruine", giver: "Sumpfhexe Morla", desc: "Im Nebelmoor liegt eine versunkene Ruine. Besiege Vess, die Moorkönigin, in ihrer Tiefe.", kind: "dungeon", target: "moorruine", count: 1, xp: 335, gold: 280, tokens: 70 , recommendedLevel: 14 },
  { id: "q9", title: "Der Weltenbrecher", giver: "Hauptmannin Mara", desc: "Der Weltboss Gorath, der Weltenbrecher, streift im Norden. Stelle dich ihm!", kind: "boss", target: "gorath", count: 1, xp: 420, gold: 400, tokens: 120 , recommendedLevel: 16 },
  { id: "q18", title: "Weltbosse von Auralis", giver: "Hauptmannin Mara", desc: "Neben Gorath streifen weitere Weltbosse durch Frostmark, Nebelmoor und Sandmeer. Besiege einen von ihnen.", kind: "boss", target: "weltboss", count: 1, xp: 480, gold: 450, tokens: 140 , recommendedLevel: 17 },
];

export const SLOT_NAMES: Record<SlotId, string> = {
  kopf: "Helm",
  brust: "Brustpanzer",
  haende: "Handschuhe",
  beine: "Beinschienen",
  fuesse: "Stiefel",
  ring: "Ring",
  amulett: "Amulett",
};

export const RARITY = [
  { name: "Gewöhnlich", color: "#b0bec5" },
  { name: "Ungewöhnlich", color: "#81c784" },
  { name: "Selten", color: "#64b5f6" },
  { name: "Episch", color: "#ba68c8" },
  { name: "Legendär", color: "#ffb74d" },
];

/**
 * Stufe 8: Ausrüstungs-Sets. Teile fallen als Beute (selten) oder werden
 * gezielt hergestellt (Rezepte mit setId). Bonus ab 2 und 4 angelegten Teilen.
 */
export interface GearSetDef {
  id: string;
  name: string;
  color: string;
  attr: AttrId;
  bonus2: number;
  bonus4: number;
  desc: string;
  source: string;
  craftItem: string;
  craftCount: number;
}
export const GEAR_SETS: GearSetDef[] = [
  { id: "aschenwacht", name: "Aschenwacht", color: "#ff7043", attr: "str", bonus2: 4, bonus4: 10, desc: "Obsidian-Rüstung der Vulkanwache. 2 Teile: +4 Stärke · 4 Teile: +10 Stärke.", source: "Aschenlande & Glutkammer", craftItem: "obsidian", craftCount: 4 },
  { id: "rebenhain", name: "Rebenhain", color: "#9ccc65", attr: "dex", bonus2: 4, bonus4: 10, desc: "Leichte Seidenrüstung der Hügelwinzer. 2 Teile: +4 Geschicklichkeit · 4 Teile: +10 Geschicklichkeit.", source: "Rebenhain & Weinkeller", craftItem: "trauben", craftCount: 8 },
  { id: "frostmark", name: "Frostmark", color: "#81d4fa", attr: "con", bonus2: 4, bonus4: 10, desc: "Eisverstärkte Rüstung der Frostwache. 2 Teile: +4 Konstitution · 4 Teile: +10 Konstitution.", source: "Frostmark & Frosthöhle", craftItem: "frostkristall", craftCount: 4 },
  { id: "glutkammer", name: "Glutkammer", color: "#ff5722", attr: "int", bonus2: 5, bonus4: 12, desc: "Lava-gehärtete Rüstung aus dem Vulkan. 2 Teile: +5 Intelligenz · 4 Teile: +12 Intelligenz.", source: "Dungeon: Glutkammer", craftItem: "glutkern", craftCount: 1 },
  { id: "kellerwacht", name: "Kellerwacht", color: "#aed581", attr: "foc", bonus2: 5, bonus4: 12, desc: "Wächterrüstung der alten Winzer-Katakomben. 2 Teile: +5 Fokus · 4 Teile: +12 Fokus.", source: "Dungeon: Weinkeller-Katakomben", craftItem: "kellerrelikt", craftCount: 1 },
  { id: "sturmthron", name: "Sturmthron", color: "#ffd54f", attr: "dex", bonus2: 6, bonus4: 14, desc: "Raid-Rüstung der Sturmwächter von Veyra. 2 Teile: +6 Geschicklichkeit · 4 Teile: +14 Geschicklichkeit.", source: "Raid: Sturmthron von Veyra", craftItem: "sturmsiegel", craftCount: 1 },
  { id: "piratenkapitaen", name: "Piratenkapitän", color: "#26a69a", attr: "dex", bonus2: 6, bonus4: 15, desc: "Rüstung des Krakenkapitäns von Sturmhafen. 2 Teile: +6 Geschicklichkeit · 4 Teile: +15 Geschicklichkeit.", source: "Pirateninsel Sturmhafen & Weltboss Krakenkapitän", craftItem: "piratengold", craftCount: 6 },
  { id: "tempelwacht", name: "Tempelwacht", color: "#66bb6a", attr: "foc", bonus2: 6, bonus4: 16, desc: "Jade-Rüstung der Tempelwächter von Yumara. 2 Teile: +6 Fokus · 4 Teile: +16 Fokus.", source: "Dschungelinsel Yumara, Sonnentempel & Weltboss Sonnenjaguar", craftItem: "jade", craftCount: 4 },
];
export function gearSetDef(id: string | undefined): GearSetDef | null {
  return GEAR_SETS.find((g) => g.id === id) ?? null;
}
/** Angelegte Set-Teile zählen und aktive Boni liefern. */
export function activeSetBonuses(s: GameState): { def: GearSetDef; pieces: number; bonus: number }[] {
  const counts = new Map<string, number>();
  for (const id of Object.values(s.equipped)) {
    const g = s.gear.find((x) => x.id === id);
    if (g?.setId) counts.set(g.setId, (counts.get(g.setId) ?? 0) + 1);
  }
  const out: { def: GearSetDef; pieces: number; bonus: number }[] = [];
  for (const [setId, pieces] of counts) {
    const def = gearSetDef(setId);
    if (!def) continue;
    out.push({ def, pieces, bonus: pieces >= 4 ? def.bonus4 : pieces >= 2 ? def.bonus2 : 0 });
  }
  return out.sort((a, b) => b.pieces - a.pieces);
}

export const SET_SLOTS: SlotId[] = ["kopf", "brust", "haende", "beine", "fuesse"];
export function setProgress(s: GameState, setId: string): { ownedSlots: SlotId[]; equippedPieces: number; missingSlots: SlotId[]; complete: boolean } {
  const ownedSlots = SET_SLOTS.filter((slot) => s.gear.some((g) => g.setId === setId && g.slot === slot));
  const equippedPieces = Object.values(s.equipped).filter((id) => s.gear.find((g) => g.id === id)?.setId === setId).length;
  const missingSlots = SET_SLOTS.filter((slot) => !ownedSlots.includes(slot));
  return { ownedSlots, equippedPieces, missingSlots, complete: missingSlots.length === 0 };
}

/** Stufe 8: Waffen-Skins (rein optisch, über Crafting/Beute freischaltbar). */
export interface WeaponSkinDef {
  id: string;
  name: string;
  desc: string;
  /** Farbton (Hex) und Leuchtfarbe für die Waffe; null = Standard. */
  tint: number | null;
  emissive: number;
  emissiveIntensity: number;
}
export const WEAPON_SKINS: WeaponSkinDef[] = [
  { id: "standard", name: "Standard", desc: "Die Waffe, wie der Schmied sie gemacht hat.", tint: null, emissive: 0x000000, emissiveIntensity: 0 },
  { id: "glut", name: "Glutklinge", desc: "Obsidian-Glut aus den Aschenlanden – die Klinge glimmt wie Lava.", tint: 0x8a3a22, emissive: 0xff5722, emissiveIntensity: 0.55 },
  { id: "frost", name: "Frostschimmer", desc: "Frostessenz lässt die Waffe eisblau schimmern.", tint: 0x9fc8dd, emissive: 0x4fc3f7, emissiveIntensity: 0.45 },
  { id: "smaragd", name: "Smaragdglanz", desc: "Mondblumen-Smaragd für Juwelenmeister.", tint: 0x3f8a5a, emissive: 0x2e7d32, emissiveIntensity: 0.45 },
  { id: "leere", name: "Leerenfluch", desc: "Violettes Leerenlicht – Beute aus Raid und Weltbossen.", tint: 0x4a3570, emissive: 0x7a5fd0, emissiveIntensity: 0.6 },
  { id: "gold", name: "Goldglanz", desc: "Für Schatzjäger: reines Gold an der Klinge.", tint: 0xc9a24b, emissive: 0x8a6a24, emissiveIntensity: 0.35 },
  { id: "sturmsegel", name: "Sturmsegel", desc: "Türkis schimmernd wie das Südmeer vor Sturmhafen.", tint: 0x2a8a8a, emissive: 0x00838f, emissiveIntensity: 0.5 },
  { id: "jade", name: "Jadeglanz", desc: "Grüner Tempelstein aus Yumara lässt die Waffe wie Jade leuchten.", tint: 0x3a8a5a, emissive: 0x2e7d32, emissiveIntensity: 0.55 },
];
export function weaponSkinDef(id: string): WeaponSkinDef {
  return WEAPON_SKINS.find((w) => w.id === id) ?? WEAPON_SKINS[0]!;
}

const GEAR_PREFIX = ["Grauwacht", "Karath", "Sturm", "Nacht", "Sonnen", "Eisen", "Wald", "Berg"];
const PERKS = ["Kritchance +2 %", "Leben +25", "Ausdauer +10", "Schaden +3 %", "Heilung +5 %", "Tempo +2 %"];

export function rollGear(level: number, quality = 0, setId?: string, forcedSlot?: SlotId): GearItem {
  const slots = Object.keys(SLOT_NAMES) as SlotId[];
  const slot = forcedSlot ?? slots[Math.floor(Math.random() * slots.length)] ?? "brust";
  const roll = Math.random() + quality;
  let rarity = roll > 1.25 ? 4 : roll > 1.02 ? 3 : roll > 0.78 ? 2 : roll > 0.45 ? 1 : 0;
  // Loot nach Level gestaffelt: legendär erst ab Stufe 50, episch ab 30,
  // selten ab 15 – darunter gewöhnlich/ungewöhnlich.
  const rarityCap = BALANCE.rarityCap(level);
  rarity = Math.min(rarity, rarityCap);
  // Ab Stufe 50 fällt in schwerem Endgame mindestens Episch.
  if (level >= 50 && quality >= 0.6) rarity = Math.max(rarity, 3);
  const score = Math.round(100 + level * 14 + rarity * 45 + Math.random() * 40);
  const attrs: AttrId[] = ["str", "dex", "int", "foc", "con"];
  const attr = attrs[Math.floor(Math.random() * attrs.length)] ?? "str";
  // Stufe 8: Set-Teile – gezielt per Rezept (setId) oder seltene Beute ab
  // „Selten“ (Chance steigt mit Qualität, z. B. Weltboss/Raid).
  let set = setId ? gearSetDef(setId) : null;
  if (!set && rarity >= 2 && Math.random() < 0.1 + quality * 0.18) {
    set = GEAR_SETS[Math.floor(Math.random() * GEAR_SETS.length)] ?? null;
  }
  return {
    id: `g${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
    name: set
      ? `${set.name}-${SLOT_NAMES[slot]}`
      : `${GEAR_PREFIX[Math.floor(Math.random() * GEAR_PREFIX.length)] ?? "Eisen"}-${SLOT_NAMES[slot]}`,
    slot,
    rarity,
    score,
    attr: set ? set.attr : attr,
    bonus: 2 + rarity * 2 + Math.floor(level / 3),
    perk: PERKS[Math.floor(Math.random() * PERKS.length)] ?? PERKS[0]!,
    ...(set ? { setId: set.id } : {}),
  };
}

export function xpForLevel(level: number): number {
  // Stufe 43 (Rainer: langsamer leveln, mehr Quests pro Gebiet, weniger
  // Erfahrung pro Quest/Gegner): Die Kurve ist bis Level 10 bewusst etwas
  // flacher als früher, damit man mit den vielen Gebiets-Quests in
  // Grauwacht wirklich Level 10 erreicht, BEVOR die erste Dungeon-Quest
  // kommt (keine Wand mehr bei Level 3). Ab Level 10 wird sie deutlich
  // steiler als früher – zusammen mit ~40 % weniger XP pro Quest und
  // Gegner bleibt man spürbar länger in jedem Gebiet.
  const late = Math.max(0, level - 10);
  // Stufe 59 (Test): Alle einmaligen Quests + ihre Kills reichten nur bis
  // ca. Level 34 – der Tiefenherz-Raid (ab 38, empfohlen 40) war nur mit
  // ~1500 Extra-Kills erreichbar. Früh bleibt die Kurve gleich (langsam
  // leveln wie gewünscht, Level-10-Gate unverändert), spät wird sie
  // flacher, damit Level 38–40 mit dem vorhandenen Inhalt erreichbar ist.
  return Math.round(92 * Math.pow(level, 1.4) + level * 16 + late * late * 5);
}
export function weaponXpForLevel(level: number): number {
  return Math.round(82 * Math.pow(level, 1.35));
}
export function professionXpForLevel(level: number): number {
  return Math.round(64 * Math.pow(level, 1.3));
}

export function gearScore(s: GameState): number {
  const equipped = Object.values(s.equipped)
    .map((id) => s.gear.find((g) => g.id === id))
    .filter((g): g is GearItem => !!g);
  if (equipped.length === 0) return 100;
  return Math.round(equipped.reduce((a, g) => a + g.score, 0) / equipped.length);
}

export function effectiveAttrs(s: GameState): Record<AttrId, number> {
  const out = { ...s.attrs };
  for (const id of Object.values(s.equipped)) {
    const g = s.gear.find((x) => x.id === id);
    if (g) out[g.attr] += g.bonus;
  }
  // Stufe 8: Set-Boni (2/4 Teile)
  for (const { def, bonus } of activeSetBonuses(s)) {
    if (bonus > 0) out[def.attr] += bonus;
  }
  // Stufe 10: aktiver Begleiter verstärkt ein Attribut
  const comp = companionBonus(s);
  if (comp) out[comp.def.attr] += comp.bonus;
  // Stufe 27: aufgestellte Haus-Trophäen (bis trophySlots) geben Attribut-Boni
  const trophies = houseTrophyBonuses(s);
  out.str += trophies.str;
  out.con += trophies.con;
  out.foc += trophies.foc;
  return out;
}

export function maxHp(s: GameState): number {
  const a = effectiveAttrs(s);
  return Math.round(120 + a.con * 9 + s.level * 14 + gearScore(s) * 0.35);
}
export function maxMana(s: GameState): number {
  const a = effectiveAttrs(s);
  return Math.round(60 + a.int * 3 + a.foc * 2 + s.level * 4);
}
export function maxStamina(s: GameState): number {
  return 100 + Math.floor(effectiveAttrs(s).dex * 0.6);
}

/**
 * Rüstungsgewicht aus den angelegten Teilen: Schwere Rüstung schützt besser
 * (über den Ausrüstungswert), macht Ausweichen aber teurer und kürzer.
 */
export function armorWeight(s: GameState): {
  label: "Leicht" | "Mittel" | "Schwer";
  weight: number;
  dodgeCost: number;
  dodgeSpeed: number;
} {
  const slotWeight: Record<SlotId, number> = {
    kopf: 2, brust: 5, haende: 1.5, beine: 4, fuesse: 2, ring: 0.2, amulett: 0.2,
  };
  let weight = 0;
  for (const [slot, id] of Object.entries(s.equipped)) {
    const g = s.gear.find((x) => x.id === id);
    if (g) weight += (slotWeight[slot as SlotId] ?? 1) * (0.7 + g.rarity * 0.22);
  }
  if (weight < 7) return { label: "Leicht", weight, dodgeCost: 22, dodgeSpeed: 14.5 };
  if (weight < 13) return { label: "Mittel", weight, dodgeCost: 28, dodgeSpeed: 13.5 };
  return { label: "Schwer", weight, dodgeCost: 36, dodgeSpeed: 11.8 };
}

// ─────────────────────────────────────────────────────────────────────────────
// Stufe 5: Fraktionen, Gilden, Hauptgeschichte und Endgame (Daten + Logik)
// ─────────────────────────────────────────────────────────────────────────────

export const LEVEL_CAP = 60;

export interface FactionRankDef {
  level: number;
  name: string;
  repRequired: number;
  tokenCost: number;
  perk: string;
}

export const FACTION_RANKS: FactionRankDef[] = [
  { level: 0, name: "Rekrut", repRequired: 0, tokenCost: 0, perk: "Zugang zu Fraktionsquests und Verbrauchsgütern im Fraktionsladen." },
  { level: 1, name: "Kämpfer", repRequired: 60, tokenCost: 40, perk: "Fraktionsausrüstung im Laden freigeschaltet." },
  { level: 2, name: "Veteran", repRequired: 180, tokenCost: 90, perk: "Bessere Ausrüstung und Umbral-Splitter im Laden." },
  { level: 3, name: "Kommandant", repRequired: 350, tokenCost: 160, perk: "Epische Fraktionsausrüstung und Trophäen im Laden." },
  { level: 4, name: "Kriegsherold", repRequired: 600, tokenCost: 260, perk: "Eliteausrüstung mit hoher Qualität im Laden." },
  { level: 5, name: "Kriegsfürst", repRequired: 1000, tokenCost: 420, perk: "Höchster Rang: legendäre Chance bei Fraktionsausrüstung, Titel „Kriegsfürst“." },
];

export function factionRank(s: GameState): FactionRankDef {
  return FACTION_RANKS[Math.max(0, Math.min(FACTION_RANKS.length - 1, s.factionRankLevel))] ?? FACTION_RANKS[0]!;
}

export interface RegionDef {
  id: string;
  name: string;
  x: number;
  z: number;
  initialHolder: FactionId;
  bonus: string;
  /** Stufe 41: empfohlener Levelbereich des Gebiets (Questlog/HUD/Karte). */
  levelMin: number;
  levelMax: number;
  /**
   * Stufe 53 (Rainer): Gebiete größer und besser aufgeteilt wie in
   * New World – jedes Gebiet ist ein großes Territorium mit eigener
   * Siedlung/Festung, eigenem Biom und eigenem Levelbereich.
   * r = Gebietsradius in Bau-Metern (exportiert skaliert, 1326-m-Welt).
   */
  r: number;
  /** Hauptort des Gebiets (Siedlung, Festung oder Lager). */
  settlement: string;
  /** Kurze Biom-Beschreibung für Karte und Gebietsliste. */
  biome: string;
}

const REGIONS_RAW: RegionDef[] = [
  { id: "grauwacht", name: "Grauwacht", x: 0, z: 72, initialHolder: "sonnenbund", bonus: "+10 % XP in der Region, 10 % Rabatt im Fraktionsladen", levelMin: 1, levelMax: 10, r: 150, settlement: "Stadt Grauwacht", biome: "Grünwald, Stillsee und Blumenwiesen" },
  { id: "sturmwacht", name: "Festung Sturmwacht", x: 88, z: 14, initialHolder: "sonnenbund", bonus: "+10 % XP, Tribut und Ruhm für die Halter-Fraktion", levelMin: 18, levelMax: 24, r: 95, settlement: "Festung Sturmwacht", biome: "Ostmark-Wiesen und Außenposten Sturmblick" },
  { id: "frostmark", name: "Frostmark", x: -150, z: -185, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut", levelMin: 16, levelMax: 21, r: 150, settlement: "Lager Frostmark", biome: "Schneeberge, Tannenwald und Frostpass" },
  { id: "nebelmoor", name: "Nebelmoor", x: 175, z: 70, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut", levelMin: 20, levelMax: 25, r: 125, settlement: "Moor-Lager", biome: "Sumpf, Moor-Teich und versunkene Ruine" },
  { id: "sandmeer", name: "Sandmeer", x: 232, z: -58, initialHolder: "sturmklinge", bonus: "+10 % XP in der Region, Tribut", levelMin: 22, levelMax: 27, r: 130, settlement: "Oasen-Camp", biome: "Dünen, Oase und Aschenrand" },
  { id: "windhoehe", name: "Windhöhe", x: -198, z: -32, initialHolder: "sturmklinge", bonus: "+10 % XP in der Region, Tribut", levelMin: 14, levelMax: 18, r: 125, settlement: "Windhöhe-Lager", biome: "Hochland-Plateau und Westwald" },
  { id: "salzhafen", name: "Salzhafen (Hafenstadt)", x: -165, z: 92, initialHolder: "sturmklinge", bonus: "+10 % XP in der Region, Tribut, Hafenmarkt & Stall", levelMin: 10, levelMax: 14, r: 115, settlement: "Hafenstadt Salzhafen", biome: "Küste, Hafen und Dorf Grünau" },
  { id: "aschenlande", name: "Aschenlande (Vulkanland)", x: 208, z: -188, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut, Obsidian & Glutkerne", levelMin: 25, levelMax: 30, r: 145, settlement: "Aschenwacht", biome: "Vulkan, Lavaflüsse und Aschefelder" },
  { id: "rebenhain", name: "Rebenhain (Hügelland)", x: -258, z: 52, initialHolder: "sonnenbund", bonus: "+10 % XP in der Region, Tribut, Weinberge & Honig", levelMin: 12, levelMax: 16, r: 130, settlement: "Dorf Rebenhain", biome: "Grüne Hügel, Weinberge und Honigwiesen" },
  { id: "pirateninsel", name: "Sturmhafen (Pirateninsel)", x: -285, z: 228, initialHolder: "sturmklinge", bonus: "+10 % XP in der Region, Tribut, Perlen, Kokosnüsse & Piratenbeute", levelMin: 28, levelMax: 34, r: 105, settlement: "Sturmhafen", biome: "Palmenstrand, Piratenlager und Kraken-Arena" },
  { id: "dschungel", name: "Yumara (Dschungelinsel)", x: 235, z: 222, initialHolder: "sonnenbund", bonus: "+10 % XP in der Region, Tribut, Jade, Kakao & Orchideen", levelMin: 32, levelMax: 40, r: 120, settlement: "Dschungelstadt Yumara", biome: "Dschungel, Tempelruinen und Dorf Blattheim" },
  // Stufe 54 (Rainer): Die Welt wird wirklich physisch größer wie New World,
  // Schritt für Schritt. Schritt 1: die Nordlande – ein neues, riesiges
  // Territorium nördlich der bisherigen Welt (ca. 640 × 540 m neues Land
  // in Rohkoordinaten, Laufzeit 1,7×). Weitere Schritte folgen.
  { id: "koenigssteppe", name: "Königssteppe (Nordlande)", x: 20, z: -500, initialHolder: "sonnenbund", bonus: "+10 % XP in der Region, Tribut, Silber & Steppe-Beute", levelMin: 24, levelMax: 32, r: 270, settlement: "Feste Königsblick", biome: "Weite Königssteppe, Spiegelsee, Königsruinen und Schneeberge im fernen Norden" },
  // Stufe 55 (Rainer): Schritt 2 der echten Welt-Vergrößerung – die
  // Ostlande östlich der bisherigen Welt (ca. 640 × 740 m neues Land roh).
  { id: "smaragdlande", name: "Smaragdlande (Ostlande)", x: 620, z: -140, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut, Silber & Smaragd-Beute", levelMin: 28, levelMax: 38, r: 345, settlement: "Smaragdwacht & Kronenstadt Auralia", biome: "Dichter Smaragdwald, Smaragdsee, Kristallruinen, Kronenstadt Auralia und Bergkette am fernen Ostrand" }, // Stufe 57
  // Stufe 60/61 (Rainer): Fraktion 2 – die Mondlande, eigene Map der
  // Nachtwacht im Westen (ca. 840 × 960 m). Seit Stufe 66 auf der einen großen Map (Weststraße/Tunnel)
  // durch die neutrale Tiefenstadt erreichbar, nicht übers Meer.
  { id: "silberkueste", name: "Silberküste (Mondlande)", x: -720, z: 110, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut, Hafenmarkt Mondhafen", r: 190, levelMin: 1, levelMax: 12, settlement: "Mondhafen, Silberdorf & Silberhain", biome: "Silberne Küste, Mondhafen, Silberdorf, Silberhain und lichte Mondwiesen" },
  { id: "noctara", name: "Noctara & Mondwald (Mondlande)", x: -990, z: -80, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut, Mondmarkt & Archive", r: 230, levelMin: 1, levelMax: 16, settlement: "Hauptstadt Noctara", biome: "Hauptstadt Noctara, dunkler Mondwald und Mondblumen-Lichtungen" },
  { id: "sternenlande", name: "Sternenlande (Mondlande)", x: -1030, z: -430, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut, Silber & Mondblumen", r: 300, levelMin: 12, levelMax: 26, settlement: "Sternenau am Mondsee", biome: "Mondsee, Sternenau, Mondspitze und weite Sternensteppe" },
  { id: "schattenlande", name: "Schattenlande (Mondlande)", x: -1230, z: -120, initialHolder: "nachtwacht", bonus: "+10 % XP in der Region, Tribut, Kristalle & Leerenbeute", r: 330, levelMin: 16, levelMax: 36, settlement: "Schattenlager & Kristalldorf", biome: "Schattenmoor, Kristallberge mit Kristalldorf und die Leerenruinen im fernen Nordwesten" },];

/** Gebiete in der 1326-m-Welt (x/z und Radius × WORLD_SCALE). */
export const REGIONS: RegionDef[] = REGIONS_RAW.map((e) => ({
  ...e, x: e.x * WORLD_SCALE, z: e.z * WORLD_SCALE, r: e.r * WORLD_SCALE,
}));

/** Stufe 41: Gebiets-Reihenfolge des Levelwegs (Questfolge „Gebietsreise“). */
export const REGION_ROUTE: string[] = [
  "grauwacht", "salzhafen", "rebenhain", "windhoehe", "frostmark",
  "sturmwacht", "nebelmoor", "sandmeer", "aschenlande", "pirateninsel", "dschungel",
  "koenigssteppe", "smaragdlande", // Stufe 54/55: neue Länder am Ende des Levelwegs
  "silberkueste", "noctara", "sternenlande", "schattenlande", // Stufe 60: Mondlande (Fraktion 2)
];

export function regionLevelText(r: RegionDef): string {
  return `Lv. ${r.levelMin}–${r.levelMax}`;
}

/** Nächstes Gebiet auf dem Levelweg (für HUD-/Quest-Hinweise). */
export function nextRegion(id: string): RegionDef | null {
  const i = REGION_ROUTE.indexOf(id);
  if (i < 0 || i + 1 >= REGION_ROUTE.length) return null;
  return REGIONS.find((r) => r.id === REGION_ROUTE[i + 1]) ?? null;
}

export function defaultRegionInfluence(): Record<string, Record<FactionId, number>> {
  const out: Record<string, Record<FactionId, number>> = {};
  for (const r of REGIONS) {
    out[r.id] = { sonnenbund: 20, nachtwacht: 20, sturmklinge: 20 };
    out[r.id]![r.initialHolder] = 65;
  }
  return out;
}

export function defaultRegionControl(): Record<string, FactionId> {
  const out: Record<string, FactionId> = {};
  for (const r of REGIONS) out[r.id] = r.initialHolder;
  return out;
}

/**
 * Region zu einer Weltposition (für Einfluss und XP-Bonus).
 * Stufe 53: Größere Territorien reichen weiter – die Grenze liegt
 * nicht mehr stur in der Mitte, sondern nach Gebietsgröße gewichtet
 * (wie die Territorien in New World).
 */
export function regionAt(x: number, z: number): RegionDef {
  let best = REGIONS[0]!;
  let bestScore = Infinity;
  for (const r of REGIONS) {
    const score = Math.hypot(x - r.x, z - r.z) - r.r * 0.55;
    if (score < bestScore) {
      bestScore = score;
      best = r;
    }
  }
  return best;
}

export function heldRegions(s: GameState, faction: FactionId = s.faction): RegionDef[] {
  return REGIONS.filter((r) => s.regionControl[r.id] === faction);
}

/**
 * Einfluss für eine Fraktion in einer Region erhöhen. Überholt sie den
 * bisherigen Halter, wechselt die Gebietskontrolle. Gibt den neuen Halter
 * zurück, wenn die Region gerade erobert wurde, sonst null.
 */
export function addRegionInfluence(
  s: GameState,
  regionId: string,
  faction: FactionId,
  amount: number,
): FactionId | null {
  const influence = s.regionInfluence[regionId] ?? { sonnenbund: 20, nachtwacht: 20, sturmklinge: 20 };
  influence[faction] = Math.min(999, (influence[faction] ?? 0) + amount);
  s.regionInfluence[regionId] = influence;
  const holder = s.regionControl[regionId] ?? "sonnenbund";
  if (faction !== holder && influence[faction] > (influence[holder] ?? 0)) {
    s.regionControl[regionId] = faction;
    if (regionId === "sturmwacht") s.territory = faction;
    return faction;
  }
  if (regionId === "sturmwacht") s.territory = s.regionControl[regionId] ?? s.territory;
  return null;
}

/**
 * Gebiets-Questfolge (Stufe 23): feste Reihenfolge durch alle Gebiete mit
 * Levelbereich. Man startet in Grauwacht (Level 1–10), wird per Quest ins
 * nächste Gebiet geschickt (Schnee/Frostmark, danach Lava/Aschenlande …)
 * und steht nie ohne Ziel da. Die Bereiche passen zu den echten
 * Gegner-Leveln der Gebiete.
 */
export interface ZoneRouteDef {
  id: string;
  name: string;
  /** Levelbereich des Gebiets (Gegner/Quests sind darauf abgestimmt). */
  levelMin: number;
  levelMax: number;
  x: number;
  z: number;
  /** Stufe 53: Gebietsradius in Bau-Metern (exportiert skaliert). */
  r: number;
  /** Kurzer Weg-Hinweis, wie man dorthin kommt. */
  hint: string;
}

const ZONE_ROUTE_RAW: ZoneRouteDef[] = [
  { id: "grauwacht", name: "Grauwacht & Grünwald", levelMin: 1, levelMax: 10, x: 0, z: 72, r: 150, hint: "Startgebiet: Stadt, Grünwald, Stillsee und die Ruinen von Karath." },
  { id: "salzhafen", name: "Salzhafen & Rebenhain", levelMin: 8, levelMax: 12, x: -165, z: 92, r: 150, hint: "Küstenstraße nach Westen über Grünau nach Salzhafen, weiter ins Hügelland Rebenhain." },
  { id: "windhoehe", name: "Windhöhe & Eisenzähne", levelMin: 10, levelMax: 14, x: -198, z: -32, r: 135, hint: "Von Grünau nach Nordwesten aufs Hochland; die Eisenzähne liegen nordöstlich von Grauwacht." },
  { id: "frostmark", name: "Frostmark (Schneegebiet)", levelMin: 12, levelMax: 17, x: -150, z: -185, r: 150, hint: "Weit im Nordwesten: Schnee, Frostwölfe und die Frosthöhle." },
  { id: "nebelmoor", name: "Nebelmoor & Sandmeer", levelMin: 13, levelMax: 17, x: 175, z: 70, r: 145, hint: "Östlich der Festung Sturmwacht ins Moor, von dort weiter ins Sandmeer." },
  { id: "aschenlande", name: "Aschenlande (Lavagebiet)", levelMin: 16, levelMax: 21, x: 208, z: -188, r: 145, hint: "Straße vom Sandmeer nach Norden in die Aschenwacht am Vulkan." },
  { id: "pirateninsel", name: "Sturmhafen (Pirateninsel)", levelMin: 17, levelMax: 22, x: -285, z: 228, r: 105, hint: "Schiff ab Salzhafen (Kai, Taste E) ins Südmeer." },
  { id: "dschungel", name: "Yumara (Dschungelinsel)", levelMin: 23, levelMax: 28, x: 235, z: 222, r: 120, hint: "Schiff ab Salzhafen (Kai, Taste E, 60 Gold) ins Südostmeer." },
  { id: "koenigssteppe", name: "Königssteppe (Nordlande)", levelMin: 24, levelMax: 32, x: 30, z: -430, r: 270, hint: "Durchs Nordtor hinter der Nordwildnis in die weite Königssteppe zur Feste Königsblick." },
  { id: "smaragdlande", name: "Smaragdlande (Ostlande)", levelMin: 28, levelMax: 36, x: 560, z: -120, r: 300, hint: "Durchs Osttor östlich des Sandmeers (oder über Aschenwacht/Nebelmoor) in die Smaragdlande nach Smaragdwacht." },
  // Stufe 60/66/69: Mondlande – Heimat der Nachtwacht auf dem einen Festland (Weststraße/Tunnel)
  { id: "silberkueste", name: "Silberküste & Mondhafen (Mondlande)", levelMin: 1, levelMax: 12, x: -720, z: 110, r: 190, hint: "Mondlande der Nachtwacht auf dem einen Festland: über die Weststraße bei Silberhain durchs Westgrenzland, übers Mittelland und die Mitte oder durch den Tunnel (Mondtunnel Noctara → neutrale Tiefenstadt → Grauwacht), alles kostenlos und friedlich." },
  { id: "noctara", name: "Noctara & Mondwald (Mondlande)", levelMin: 1, levelMax: 16, x: -990, z: -80, r: 230, hint: "Von Mondhafen über Silberdorf nach Westen in die Hauptstadt Noctara (Mondtunnel südlich vor dem Südtor). Alle Fraktionen sind willkommen – die Wachen greifen niemanden an." },
  { id: "sternenlande", name: "Sternenlande & Mondsee", levelMin: 12, levelMax: 26, x: -1030, z: -430, r: 300, hint: "Von Noctara nach Nordwesten: Mondsee, Sternenau und die Mondspitze." },
  { id: "schattenlande", name: "Schattenlande & Leerenruinen", levelMin: 16, levelMax: 36, x: -1230, z: -120, r: 330, hint: "Schattenmoor, Kristallberge und Weltboss Selunara in den Leerenruinen im fernen Nordwesten." },
  // Stufe 64/66/69: Sturmlande – Heimat der Sturmklinge auf dem einen Festland (Südstraße/Tunnel)
  { id: "rotkueste", name: "Rotküste & Rotsegel", levelMin: 1, levelMax: 12, x: -720, z: 800, r: 190, hint: "Sturmlande der Sturmklinge auf dem einen Festland: über die Südstraße durchs Südgrenzland, übers Mittelland und die Mitte oder durch den Tunnel (Sturmtunnel Klingenhafen → neutrale Tiefenstadt), alles kostenlos und friedlich." },
  { id: "klingenhafen", name: "Klingenhafen & Rotwald", levelMin: 1, levelMax: 23, x: -990, z: 1000, r: 230, hint: "Von Rotsegel nach Westen in die Hauptstadt Klingenhafen (Sturmtunnel südlich vor dem Südtor). Alle Fraktionen sind willkommen – die Wachen greifen niemanden an." },
  { id: "sturmsee", name: "Sturmsee & Mühlenau", levelMin: 12, levelMax: 26, x: -950, z: 1280, r: 300, hint: "Von Klingenhafen nach Süden: Sturmsee, Segelhafen, Mühlenau und die Wrackruinen." },
  { id: "klingenberge", name: "Klingenberge & Wrackruinen", levelMin: 16, levelMax: 36, x: -1230, z: 1200, r: 330, hint: "Felsenwacht, Klingenminen und Weltboss Vharra in den Wrackruinen im fernen Südwesten." },
];
/** Gebiets-Route in der 1326-m-Welt (Rohkoordinaten × WORLD_SCALE). */
export const ZONE_ROUTE: ZoneRouteDef[] = ZONE_ROUTE_RAW.map((e) => ({
  ...e, x: e.x * WORLD_SCALE, z: e.z * WORLD_SCALE, r: e.r * WORLD_SCALE,
}));

/** Levelbereich-Text zu einem Zonennamen (HUD/Weltkarte), "" wenn unbekannt. */
export function zoneLevelLabel(zoneName: string): string {
  // Stufe 53: Jedes große Gebiet zeigt seinen Levelbereich im HUD,
  // auch die Teilgebiete (Grünwald, Eisenzähne, Südwiesen …).
  const partLevels: [string, number, number][] = [
    ["Grünwald", 1, 8], ["Stillsee", 1, 8], ["Ruinen von Karath", 8, 12],
    ["Eisenzähne", 10, 14], ["Banditenküste", 6, 10], ["Südwiesen", 5, 10],
    ["Ostmark", 18, 24], ["Westwald", 12, 16], ["Frostpass", 16, 21],
    ["Aschenrand", 22, 27], ["Nordwildnis", 10, 15], ["Dorf Grünau", 5, 10],
    ["Sturmblick", 18, 24], ["Blattheim", 32, 40], ["Tempelruinen", 32, 40],
    ["Handwerksviertel", 1, 10], ["Gildenhalle", 1, 10], ["Tiefentunnel", 1, 10],
    ["Mondhafen", 1, 12], ["Silberdorf", 1, 12], ["Silberküste", 1, 12], // Stufe 60
    ["Noctara", 1, 16], ["Mondwald", 1, 16], ["Mondsee", 12, 26],
    ["Sternenau", 12, 26], ["Mondspitze", 16, 30], ["Schattenmoor", 16, 30],
    ["Schattenlager", 16, 30], ["Kristallberge", 22, 34], ["Leerenruinen", 26, 36],
    ["Kristalldorf", 20, 28], ["Silberhain", 6, 12], ["Mondtunnel", 1, 16], // Stufe 61
    ["Silberacker", 6, 13], ["Lichterau", 10, 18], ["Moorhof", 12, 20], ["Sternenfeld", 16, 26], // Stufe 63 Bauerndörfer
    ["Rotsegel", 1, 12], ["Sturmacker", 8, 16], ["Segelhafen", 12, 20], ["Mühlenau", 14, 22], // Stufe 64 Sturmlande
    ["Klingenhafen", 1, 23], ["Rotwald", 8, 18], ["Sturmsee", 12, 26], ["Sturmtunnel", 1, 16],
    ["Felsenwacht", 20, 30], ["Wrackdorf", 20, 30], ["Klingenlager", 16, 26], ["Klingenberge", 20, 34],
    ["Wrackruinen", 24, 36], ["Sturmlaterne", 24, 34],
    ["Wildnis der Sturmlande", 10, 30], ["Wildnis der Mondlande", 8, 28], // Stufe 65
  ];
  for (const [part, lo, hi] of partLevels) {
    if (zoneName.includes(part)) return `Level ${lo}–${hi}`;
  }
  const region = REGIONS.find((r) => zoneName.includes(r.name.split(" (")[0]!));
  if (region) return `Level ${region.levelMin}–${region.levelMax}`;
  const zone = ZONE_ROUTE.find((z) =>
    z.name.split(" & ").some((part) => zoneName.includes(part.replace(/ \(.*\)$/, ""))),
  );
  return zone ? `Level ${zone.levelMin}–${zone.levelMax}` : "";
}

/** XP für das Entdecken eines Ortes/Dungeons (Stufe 43/46: weniger Erfahrung). */
export const DISCOVERY_XP = 25;

export type ObjectiveKind =
  | "kill" | "gather" | "craft" | "visit" | "boss" | "dungeon" | "pvp" | "raid"
  // Stufe 27: Abwechslung – Eskorte, Rätsel, Wettrennen, Verteidigen, Schatzsuche, Erkunden
  | "escort" | "riddle" | "race" | "defend" | "treasure" | "explore";

export interface ObjectiveDef {
  id: string;
  title: string;
  desc: string;
  kind: ObjectiveKind;
  target: string;
  count: number;
  xp: number;
  gold: number;
  tokens?: number;
  rep?: number;
  influence?: number;
  regionId?: string;
  item?: string;
  itemCount?: number;
  gearQuality?: number;
  recommendedLevel?: number;
  rewardTitle?: string;
}

/** Tägliche, wiederholbare Fraktionsquests. */
export const FACTION_QUESTS: ObjectiveDef[] = [
  { id: "fq_patrol", title: "Patrouille für die Fraktion", desc: "Besiege 8 Gegner in der offenen Welt.", kind: "kill", target: "any", count: 8, xp: 110, gold: 60, tokens: 35, rep: 25, influence: 6 },
  { id: "fq_supply", title: "Nachschub sichern", desc: "Sammle 10 Rohstoffe (Holz, Erz, Kräuter …).", kind: "gather", target: "any", count: 10, xp: 90, gold: 50, tokens: 30, rep: 20, influence: 5 },
  { id: "fq_pvp", title: "Rivalen zurückschlagen", desc: "Gewinne 2 PvP-Kämpfe (offenes PvP, Duell, Rush oder Krieg – Gegner simuliert).", kind: "pvp", target: "any", count: 2, xp: 155, gold: 90, tokens: 60, rep: 45, influence: 14, regionId: "sturmwacht" },
  { id: "fq_craft", title: "Kriegsgerät fertigen", desc: "Stelle 5 Gegenstände an einer Station beim Meister her (Info im Menü B).", kind: "craft", target: "any", count: 5, xp: 100, gold: 55, tokens: 32, rep: 22, influence: 5, regionId: "grauwacht" },
];

export interface FactionShopItem {
  id: string;
  name: string;
  desc: string;
  cost: number;
  rankRequired: number;
  item?: string;
  itemCount?: number;
  gearQuality?: number;
  heal?: boolean;
}

export const FACTION_SHOP: FactionShopItem[] = [
  { id: "shop_heal", name: "3× Großer Heiltrank", desc: "Verbrauchsgut für harte Kämpfe.", cost: 35, rankRequired: 0, item: "grossheiltrank", itemCount: 3 },
  { id: "shop_food", name: "2× Festmahl", desc: "+15 % Schaden und +10 % XP für 6 Minuten.", cost: 45, rankRequired: 0, item: "festmahl", itemCount: 2 },
  { id: "shop_gear1", name: "Fraktionsausrüstung", desc: "Ausrüstungsteil deiner Fraktion (Qualität steigt mit Rang).", cost: 60, rankRequired: 1, gearQuality: 0.3 },
  { id: "shop_umbral", name: "10× Umbral-Splitter", desc: "Endgame-Aufwertung für seltene Ausrüstung.", cost: 90, rankRequired: 2, item: "umbralsplitter", itemCount: 10 },
  { id: "shop_gear2", name: "Kommandanten-Ausrüstung", desc: "Hochwertiges Ausrüstungsteil mit epischer Chance.", cost: 140, rankRequired: 3, gearQuality: 0.55 },
  { id: "shop_trophy", name: "Fraktions-Trophäe", desc: "Für dein Haus – aufgestellte Trophäen geben Berufs-XP-Bonus.", cost: 120, rankRequired: 3, item: "trophaee", itemCount: 1 },
  { id: "shop_gear3", name: "Kriegsfürsten-Ausrüstung", desc: "Beste Fraktionsausrüstung, legendäre Chance.", cost: 240, rankRequired: 4, gearQuality: 0.8 },
];

export interface SimGuildDef {
  name: string;
  faction: FactionId;
  emblem: string;
  color: string;
  desc: string;
  members: GuildMember[];
}

const simMember = (name: string, role: GuildMember["role"], level: number, activity: string): GuildMember => ({
  name, role, level, simulated: true, activity,
});

export const SIM_GUILDS: SimGuildDef[] = [
  {
    name: "Wächter von Grauwacht", faction: "sonnenbund", emblem: "🛡️", color: "#c9a24b",
    desc: "Ordensnahe Gilde: Dungeons, Gebietskrieg und Hilfe für Neulinge.",
    members: [
      simMember("Selene", "Anführer", 24, "Expedition: Grab von Karath"),
      simMember("Brann", "Offizier", 21, "Festung Sturmwacht"),
      simMember("Liora", "Offizier", 20, "Grauwacht"),
      simMember("Kaelith", "Mitglied", 18, "Frostmark"),
      simMember("Mirabel", "Mitglied", 16, "Handelsstation"),
      simMember("Dornfels", "Mitglied", 15, "Eisenzähne"),
    ],
  },
  {
    name: "Kinder der Nacht", faction: "nachtwacht", emblem: "🌙", color: "#7a5fd0",
    desc: "Forscher der Leere: Ruinen, Arkanes Handwerk und mutierte Dungeons.",
    members: [
      simMember("Nyxara", "Anführer", 25, "Ruinen von Karath"),
      simMember("Veyra", "Offizier", 22, "Nebelmoor"),
      simMember("Fenn", "Mitglied", 17, "Windhöhe"),
      simMember("Elowen", "Mitglied", 19, "Frosthöhle"),
      simMember("Morla", "Mitglied", 18, "Nebelmoor"),
    ],
  },
  {
    name: "Sturmbrecher", faction: "sturmklinge", emblem: "⚡", color: "#b84a32",
    desc: "Freie Kompanie: PvP, Außenposten-Rush und Weltbosse.",
    members: [
      simMember("Sturmbart", "Anführer", 26, "Außenposten-Rush"),
      simMember("Runa", "Offizier", 21, "Sandmeer"),
      simMember("Tarek", "Mitglied", 18, "Banditenküste"),
      simMember("Sia", "Mitglied", 17, "Grauwacht"),
      simMember("Jorund", "Mitglied", 16, "Frostmark"),
    ],
  },
];

export const GUILD_EMBLEMS = ["🛡️", "⚔️", "🐺", "🦅", "🌙", "⚡", "🔥", "❄️", "🏰", "🐉"];
export const GUILD_COLORS = ["#c9a24b", "#b84a32", "#7a5fd0", "#2e7d6b", "#2471a3", "#a03a5a", "#6b8e23", "#8a6a3a"];

export const SIM_PLAYERS: { name: string; level: number; faction: FactionId; role: string; activity: string }[] = [
  { name: "Kaelith", level: 18, faction: "sonnenbund", role: "DPS", activity: "Frostmark" },
  { name: "Mirabel", level: 16, faction: "sonnenbund", role: "Heiler", activity: "Grauwacht" },
  { name: "Sturmbart", level: 26, faction: "sturmklinge", role: "Tank", activity: "Festung Sturmwacht" },
  { name: "Nyxara", level: 25, faction: "nachtwacht", role: "DPS", activity: "Ruinen von Karath" },
  { name: "Liora", level: 20, faction: "sonnenbund", role: "Heiler", activity: "Grauwacht" },
  { name: "Brann", level: 21, faction: "sonnenbund", role: "Tank", activity: "Festung Sturmwacht" },
  { name: "Elowen", level: 19, faction: "nachtwacht", role: "DPS", activity: "Windhöhe" },
  { name: "Runa", level: 21, faction: "sturmklinge", role: "DPS", activity: "Sandmeer" },
];

/**
 * Stufe 7: Serverauswahl als Multiplayer-Vorbereitung. Auslastung und
 * Warteschlange sind ehrlich simuliert (deterministisch aus der Uhrzeit),
 * bis der Dedicated Server echte Spielerzahlen liefert.
 */
export interface GameServerDef {
  id: string;
  name: string;
  kind: "PvE" | "PvP" | "RP";
  region: string;
  desc: string;
  /** Grundauslastung 0–100 (Simulation). */
  baseLoad: number;
}
export const GAME_SERVERS: GameServerDef[] = [
  { id: "grauwacht", name: "Grauwacht", kind: "PvE", region: "EU · Deutsch", desc: "Heimatserver der ersten Siedler – empfohlen für neue Helden.", baseLoad: 58 },
  { id: "salzhafen", name: "Salzhafen", kind: "PvE", region: "EU · Deutsch", desc: "Handel, Schiffe und Gilden am Meer. Markt-orientierte Community.", baseLoad: 44 },
  { id: "sturmwacht", name: "Sturmwacht", kind: "PvP", region: "EU · Deutsch", desc: "Offenes PvP und Gebietskriege um die Festung. Nur für Hartgesottene.", baseLoad: 76 },
  { id: "frostmark", name: "Frostmark", kind: "PvE", region: "EU · Deutsch", desc: "Ruhiger Server für Erkunder, Sammler und Handwerker.", baseLoad: 31 },
  { id: "leerenklinge", name: "Leerenklinge", kind: "RP", region: "EU · Deutsch", desc: "Rollenspiel-Server: Geschichten, Tavernen und Fraktionsintrigen.", baseLoad: 92 },
];
/** Simulierte Auslastung (0–100) + Warteschlange – schwankt mit der Tageszeit. */
export function serverLoad(server: GameServerDef, now = new Date()): { load: number; queue: number; label: string } {
  const hourWave = Math.sin(((now.getHours() + now.getMinutes() / 60) / 24) * Math.PI * 2 - 1.2) * 14;
  const seed = server.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const jitter = ((Math.floor(now.getTime() / 600000) + seed) % 9) - 4;
  const load = Math.max(4, Math.min(100, Math.round(server.baseLoad + hourWave + jitter)));
  const queue = load >= 95 ? 18 + (seed % 22) : load >= 90 ? 3 + (seed % 9) : 0;
  const label = load >= 90 ? "Voll" : load >= 70 ? "Hoch" : load >= 40 ? "Mittel" : "Niedrig";
  return { load, queue, label };
}
export function serverDef(id: string): GameServerDef {
  return GAME_SERVERS.find((srv) => srv.id === id) ?? GAME_SERVERS[0]!;
}
/** Charakterplätze pro Account (Vorbereitung auf das Backend). */
export const CHARACTER_SLOTS = 5;

/** Wöchentliche Gildenziele. */
export const GUILD_QUESTS: ObjectiveDef[] = [
  { id: "gq_kills", title: "Gemeinsam stark", desc: "Besiege diese Woche 40 Gegner für deine Gilde.", kind: "kill", target: "any", count: 40, xp: 300, gold: 220, tokens: 40 },
  { id: "gq_dungeon", title: "Expeditions-Woche", desc: "Schließe 2 Expeditionen ab.", kind: "dungeon", target: "any", count: 2, xp: 390, gold: 300, item: "umbralsplitter", itemCount: 12 },
  { id: "gq_gather", title: "Gildenlager füllen", desc: "Sammle 30 Rohstoffe.", kind: "gather", target: "any", count: 30, xp: 250, gold: 180 },
  { id: "gq_pvp", title: "Ehre der Gilde", desc: "Gewinne 3 PvP-Kämpfe (simulierte Gegner).", kind: "pvp", target: "any", count: 3, xp: 360, gold: 260, tokens: 70 },
  { id: "gq_piraten", title: "Piratenjagd der Gilde", desc: "Besiege diese Woche 12 Piraten in Sturmhafen (Schiff ab Salzhafen).", kind: "kill", target: "pirat", count: 12, xp: 540, gold: 480, item: "piratengold", itemCount: 3 },
  { id: "gq_weltboss", title: "Riesenjagd der Gilde", desc: "Besiege diese Woche 1 Weltboss für deine Gilde.", kind: "boss", target: "any", count: 1, xp: 600, gold: 550, item: "umbralsplitter", itemCount: 20 },
  // Stufe 12: erweiterte Gildenquests & -ziele
  { id: "gq_handwerk", title: "Werkstatt der Gilde", desc: "Stelle diese Woche 15 Gegenstände für deine Gilde her.", kind: "craft", target: "any", count: 15, xp: 420, gold: 380, item: "stahlbarren", itemCount: 3 },
  { id: "gq_sammeln_gross", title: "Große Vorratskammer", desc: "Sammle diese Woche 60 Rohstoffe für die Gildenvorräte.", kind: "gather", target: "any", count: 60, xp: 450, gold: 420 },
  { id: "gq_expedition_gross", title: "Tiefen der Gilde", desc: "Schließe diese Woche 3 Expeditionen ab.", kind: "dungeon", target: "any", count: 3, xp: 660, gold: 650, item: "umbralsplitter", itemCount: 24 },
  { id: "gq_kampf_gross", title: "Heerzug der Gilde", desc: "Besiege diese Woche 80 Gegner für deine Gilde.", kind: "kill", target: "any", count: 80, xp: 600, gold: 600, tokens: 80 },
];

/** Stufe 10: Gildenränge – Gilden-XP gibt es für Gildenquests, Hallen-Events und Siege. */
export interface GuildRankDef {
  level: number;
  name: string;
  xpRequired: number;
  perk: string;
}
export const GUILD_RANKS: GuildRankDef[] = [
  { level: 0, name: "Gildenrekrut", xpRequired: 0, perk: "Zugang zu Gildenbank, Gildenhalle und Gildenquests." },
  { level: 1, name: "Gildenmitglied", xpRequired: 150, perk: "+50 Gold Bonus bei jeder Gildenquest-Belohnung." },
  { level: 2, name: "Gildenveteran", xpRequired: 450, perk: "+100 Gold Bonus bei Gildenquests und Hallen-Events." },
  { level: 3, name: "Gildenoffizier", xpRequired: 1000, perk: "+150 Gold Bonus, Titel „Gildenoffizier“." },
  { level: 4, name: "Gildenmeister", xpRequired: 2000, perk: "+250 Gold Bonus, Titel „Gildenmeister“." },
  { level: 5, name: "Legende der Gilde", xpRequired: 4000, perk: "+400 Gold Bonus, Titel „Legende der Gilde“." },
];
export function guildRank(s: GameState): GuildRankDef {
  let best = GUILD_RANKS[0]!;
  for (const r of GUILD_RANKS) if ((s.guildXp ?? 0) >= r.xpRequired) best = r;
  return best;
}
export function guildRankGoldBonus(s: GameState): number {
  return [0, 50, 100, 150, 250, 400][guildRank(s).level] ?? 0;
}

/** Stufe 9: wöchentliche Gildenhallen-Events (Tafel in der Halle / Gildenmenü). */
export const GUILD_HALL_EVENTS: ObjectiveDef[] = [
  { id: "gh_training", title: "Hallentraining", desc: "Besiege diese Woche 25 Gegner für das Training deiner Gilde.", kind: "kill", target: "any", count: 25, xp: 650, gold: 260, tokens: 35 },
  { id: "gh_vorratsfest", title: "Vorratsfest der Halle", desc: "Sammle 20 Rohstoffe für Küche und Lager der Gildenhalle.", kind: "gather", target: "any", count: 20, xp: 520, gold: 220, item: "festmahl", itemCount: 2 },
  { id: "gh_werkstatt", title: "Werkstatt-Abend", desc: "Stelle 10 Gegenstände für die Gilde her.", kind: "craft", target: "any", count: 10, xp: 620, gold: 280, item: "umbralsplitter", itemCount: 8 },
  { id: "gh_expedition", title: "Banner der Halle", desc: "Schließe 1 Expedition oder einen Raid für deine Gilde ab.", kind: "dungeon", target: "any", count: 1, xp: 900, gold: 420, item: "umbralsplitter", itemCount: 16 },
];

/** Stufe 9: Berufs-Meisterschaften mit Titeln und einmaligen Belohnungen. */
export const PROFESSION_MASTERY_LEVELS = [10, 25, 50] as const;
export function professionMasteryTitle(professionId: string, level: number): string {
  const name = PROFESSIONS[professionId] ?? professionId;
  if (professionId === "angeln") return level >= 50 ? "Großmeister der Angelkunst" : level >= 25 ? "Meisterangler von Auralis" : "Angel-Geselle";
  return level >= 50 ? `Großmeister: ${name}` : level >= 25 ? `Meister: ${name}` : `Geselle: ${name}`;
}
export function professionMasteryReward(level: number): { gold: number; shards: number } {
  return level >= 50 ? { gold: 2500, shards: 40 } : level >= 25 ? { gold: 1000, shards: 18 } : { gold: 300, shards: 5 };
}
export function professionMasteryLevel(s: GameState, professionId: string): number {
  if (professionId === "angeln") return Math.max(s.professions.angeln?.level ?? 1, Math.floor(fishingLevelFromXp(s.fishingXp ?? 0).level / 4));
  return s.professions[professionId]?.level ?? 1;
}

/**
 * Stufe 11: Berufs-Meisterquests – je Beruf eine große Aufgabe mit
 * Meister-Belohnung. Fortschritt läuft über dieselben Ereignisse wie alle
 * Quests (Sammeln/Herstellen); abholen im Questlog → Aufträge.
 * Erfordert Berufslevel 5 (wird in der UI geprüft/angezeigt).
 */
export interface ProfessionQuestDef extends ObjectiveDef {
  profession: string;
  requiredLevel: number;
}
export const PROFESSION_QUESTS: ProfessionQuestDef[] = [
  { id: "pq_bergbau", profession: "bergbau", requiredLevel: 5, title: "Meisterquest: Tiefen der Eisenzähne", desc: "Baue 12× Eisenerz oder Silbererz ab. Die Schmieden von Grauwacht brauchen Nachschub.", kind: "gather", target: "erz", count: 12, xp: 420, gold: 420, item: "stahlbarren", itemCount: 2 },
  { id: "pq_holzfaellen", profession: "holzfaellen", requiredLevel: 5, title: "Meisterquest: Holz für die Palisade", desc: "Fälle 12× Grünholz oder Hartholz für Baumeister Tobin.", kind: "gather", target: "holz", count: 12, xp: 420, gold: 420, item: "holzbrett", itemCount: 4 },
  { id: "pq_ernten", profession: "ernten", requiredLevel: 5, title: "Meisterquest: Kräuter der Wildnis", desc: "Ernte 12× Heilkraut, Mondblumen oder Orchideen für die Alchemisten.", kind: "gather", target: "kraut", count: 12, xp: 420, gold: 420, item: "grossheiltrank", itemCount: 2 },
  { id: "pq_haeuten", profession: "haeuten", requiredLevel: 5, title: "Meisterquest: Leder für die Wache", desc: "Häute 8× Rohleder oder dickes Leder von erlegten Tieren (Kadaver mit E häuten).", kind: "gather", target: "leder", count: 8, xp: 450, gold: 460, item: "lederriemen", itemCount: 3 },
  { id: "pq_angeln", profession: "angeln", requiredLevel: 5, title: "Meisterquest: Fang des Tages", desc: "Fange 8 Fische (Angeln nur am Wasser, Taste Y). Die Gasthäuser zahlen gut!", kind: "gather", target: "fisch", count: 8, xp: 450, gold: 460, item: "festmahl", itemCount: 2 },
  { id: "pq_schmieden", profession: "schmieden", requiredLevel: 5, title: "Meisterquest: Klingen für Grauwacht", desc: "Stelle 6 Gegenstände der Waffenschmiedekunst her (an der Schmiede; Info im Menü B).", kind: "craft", target: "schmieden", count: 6, xp: 510, gold: 540, gearQuality: 0.45 },
  { id: "pq_ruestung", profession: "ruestung", requiredLevel: 5, title: "Meisterquest: Panzer der Stadtwache", desc: "Stelle 6 Gegenstände der Rüstungsschmiedekunst her.", kind: "craft", target: "ruestung", count: 6, xp: 510, gold: 540, gearQuality: 0.45 },
  { id: "pq_alchemie", profession: "alchemie", requiredLevel: 5, title: "Meisterquest: Tränke für die Front", desc: "Braue 8 Gegenstände der Alchemie (Heil-/Manatränke und Elixier).", kind: "craft", target: "alchemie", count: 8, xp: 480, gold: 500, item: "grossheiltrank", itemCount: 3 },
  { id: "pq_kochen", profession: "kochen", requiredLevel: 5, title: "Meisterquest: Fest für die Stadt", desc: "Bereite 8 Gerichte der Kochkunst zu – vom Bananenbrot bis zum Festmahl.", kind: "craft", target: "kochen", count: 8, xp: 480, gold: 500, item: "festmahl", itemCount: 3 },
  { id: "pq_juwelen", profession: "juwelen", requiredLevel: 5, title: "Meisterquest: Glanz von Auralis", desc: "Fertige 4 Gegenstände des Juwelenschleifens (Splitter, Perlen- oder Jadeschmuck).", kind: "craft", target: "juwelen", count: 4, xp: 570, gold: 650, gearQuality: 0.55 },
  { id: "pq_arkan", profession: "arkan", requiredLevel: 5, title: "Meisterquest: Arkane Werkstatt", desc: "Wirke 4 Gegenstände des arkanen Handwerks.", kind: "craft", target: "arkan", count: 4, xp: 570, gold: 650, item: "arkanessenz", itemCount: 2 },
  { id: "pq_moebel", profession: "moebel", requiredLevel: 5, title: "Meisterquest: Häuser voller Leben", desc: "Baue 5 Möbel- oder Deko-Stücke für die Häuser von Auralis.", kind: "craft", target: "moebel", count: 5, xp: 510, gold: 560, item: "trophaee", itemCount: 1 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Stufe 12: Berufe, Housing, Gilden und Wirtschaft vertieft
// ─────────────────────────────────────────────────────────────────────────────

/** Spezialisierungs-Effekt eines Berufs (ab Berufslevel 10 wählbar). */
export type SpecEffect = "qualitaet" | "ertrag" | "xp" | "sparsam";
export interface ProfessionSpecDef {
  id: string;
  name: string;
  effect: SpecEffect;
  desc: string;
}
const SPEC_DESC: Record<SpecEffect, string> = {
  qualitaet: "+Qualität und +6 % Krit-Chance beim Herstellen, Signatur auf Ausrüstung.",
  ertrag: "35 % Chance auf ein zusätzliches Stück (bzw. +Qualität bei Ausrüstung).",
  xp: "+30 % Berufs-XP in diesem Beruf.",
  sparsam: "30 % Chance, 1× Material zurückzuerhalten.",
};
function spec(id: string, name: string, effect: SpecEffect): ProfessionSpecDef {
  return { id, name, effect, desc: SPEC_DESC[effect] };
}
/** Je Handwerks-/Veredelungsberuf zwei Spezialisierungen (Meistergrade). */
export const PROFESSION_SPECS: Record<string, ProfessionSpecDef[]> = {
  schmelzen: [spec("schmelzen_rein", "Reinschmelzer", "ertrag"), spec("schmelzen_spar", "Kohlesparer", "sparsam")],
  holzarbeit: [spec("holz_praezision", "Präzisionssäger", "ertrag"), spec("holz_meister", "Sägemeister", "xp")],
  lederarbeit: [spec("leder_fein", "Feingerber", "qualitaet"), spec("leder_spar", "Zuschnitt-Künstler", "sparsam")],
  weberei: [spec("web_seide", "Seidenweber", "qualitaet"), spec("web_schnell", "Schnellweber", "ertrag")],
  schmieden: [spec("schmied_klingen", "Klingenmeister", "qualitaet"), spec("schmied_werkzeug", "Werkzeugschmied", "sparsam")],
  ruestung: [spec("ruestung_platte", "Plattenmeister", "qualitaet"), spec("ruestung_leicht", "Leichtbau-Schmied", "xp")],
  ingenieur: [spec("ing_praezision", "Präzisionsmechaniker", "qualitaet"), spec("ing_tueftler", "Tüftler", "xp")],
  juwelen: [spec("juwel_schliff", "Brillantschleifer", "qualitaet"), spec("juwel_fassung", "Fassungskünstler", "sparsam")],
  arkan: [spec("arkan_runen", "Runenwirker", "qualitaet"), spec("arkan_essenz", "Essenzdestillierer", "ertrag")],
  alchemie: [spec("alch_elixier", "Elixiermeister", "ertrag"), spec("alch_spar", "Kräutersparer", "sparsam")],
  kochen: [spec("koch_fest", "Festmahl-Koch", "ertrag"), spec("koch_gewuerz", "Gewürzmeister", "xp")],
  moebel: [spec("moebel_kunst", "Kunsttischler", "qualitaet"), spec("moebel_bau", "Baumeister", "xp")],
};
export function professionSpec(s: GameState, professionId: string): ProfessionSpecDef | null {
  const id = s.professionSpecs?.[professionId];
  if (!id) return null;
  if ((s.professions[professionId]?.level ?? 1) < 10) return null;
  return PROFESSION_SPECS[professionId]?.find((x) => x.id === id) ?? null;
}

/** Werkstatt-Upgrades: eigene Werkstatt mit Qualitäts- und XP-Bonus. */
export interface WorkshopLevelDef {
  level: number;
  name: string;
  desc: string;
  /** Kosten für den Ausbau AUF diese Stufe. */
  gold: number;
  needs: Record<string, number>;
  qualityBonus: number;
  xpBonus: number;
}
export const WORKSHOP_LEVELS: WorkshopLevelDef[] = [
  { level: 0, name: "Keine Werkstatt", desc: "Du arbeitest an öffentlichen Stationen.", gold: 0, needs: {}, qualityBonus: 0, xpBonus: 0 },
  { level: 1, name: "Eigene Werkbank", desc: "+5 % Handwerksqualität, +10 % Berufs-XP beim Herstellen.", gold: 600, needs: { holzbrett: 10, eisenbarren: 4 }, qualityBonus: 0.05, xpBonus: 0.1 },
  { level: 2, name: "Ausgebaute Werkstatt", desc: "+10 % Handwerksqualität, +20 % Berufs-XP, Signatur auf Ausrüstung.", gold: 1800, needs: { holzbrett: 20, stahlbarren: 6, zahnrad: 4 }, qualityBonus: 0.1, xpBonus: 0.2 },
  { level: 3, name: "Meisterwerkstatt", desc: "+18 % Handwerksqualität, +35 % Berufs-XP, +5 % Krit-Chance, Signatur auf Ausrüstung.", gold: 4500, needs: { mahagoni: 8, stahlbarren: 10, silberbarren: 6, edelstein: 2 }, qualityBonus: 0.18, xpBonus: 0.35 },
];
export function workshopDef(s: GameState): WorkshopLevelDef {
  return WORKSHOP_LEVELS[Math.max(0, Math.min(3, s.workshopLevel ?? 0))]!;
}

// ── Stufe 17/18: Persönliches Berufshaus & Grundstücke ────────────────────
// Grundstück kaufen → Beruf wählen → in 4 Stufen ausbauen (kleine Werkstatt
// bis Meisterwerkstatt) mit Lager, Verkaufsstand, Zugangsrechten,
// Mitarbeitern (Lohn + Produktion), Aufträgen und Gestaltung.
// Stufe 18: Besitz/Rechte/Shop/Aufträge laufen in der Hauptversion echt über
// den Server (jedes Grundstück nur einmal, ein Grundstück pro Account);
// Lager, Produktion und NPC-Kundschaft bleiben im Spielstand (simuliert
// gekennzeichnet). Echte Echtzeit-Besucher im Haus braucht den Dedicated
// Server – ehrlich markiert.
export interface CraftStaffMember {
  /** Kandidaten-ID aus CRAFT_STAFF_POOL. */
  id: string;
  name: string;
  role: string;
  /** Lohn in Gold pro Tag (echte Zeit). */
  wage: number;
  /** Produktions-Tempo-Multiplikator. */
  speed: number;
  hiredAt: number;
}

export interface CraftHouseState {
  plotId: string;
  profession: string;
  /** 0 = nur Grundstück, 1..4 = Ausbaustufen. */
  stage: number;
  access: "privat" | "besucher" | "mitarbeiter";
  storage: Record<string, number>;
  shop: { itemId: string; price: number; qty: number }[];
  /** Mitarbeiter-Anzahl (Spiegel von staffMembers.length, Stufe-17-Kompatibilität). */
  staff: number;
  // ── Stufe 18 ──
  /** Eigener Name des Berufshauses (Schild über der Tür). */
  name: string;
  roofColor: string;
  bannerColor: string;
  staffMembers: CraftStaffMember[];
  /** Laufende Produktion (Material aus dem Lager, Ergebnis ins Lager). */
  production: { recipeId: string; startedAt: number; doneAt: number; batches: number } | null;
  /** Mitarbeiter produzieren automatisch weiter, solange Material da ist. */
  autoProduce: boolean;
  /** Letzte Lohnabrechnung (Zeitstempel ms). */
  lastWageAt: number;
  /** Ruf des Hauses (wächst durch Verkäufe/Aufträge, senkt NPC-Preiswiderstand). */
  reputation: number;
  salesGold: number;
  ordersDone: number;
  /** Unterhalt/Steuern bezahlt bis (Zeitstempel ms). */
  upkeepPaidUntil: number;
  /** Grundstück ist auf dem Server registriert (Hauptversion). */
  serverRegistered: boolean;
}

export function newCraftHouse(plotId: string, profession: string): CraftHouseState {
  return {
    plotId, profession, stage: 0, access: "privat", storage: {}, shop: [], staff: 0,
    name: "", roofColor: "#7a3b2a", bannerColor: "#c9a24b",
    staffMembers: [], production: null, autoProduce: false,
    lastWageAt: Date.now(), reputation: 0, salesGold: 0, ordersDone: 0,
    upkeepPaidUntil: Date.now() + 7 * 24 * 3600 * 1000, serverRegistered: false,
  };
}

export interface CraftPlotDef {
  id: string; name: string; city: string; x: number; z: number;
  price: number; taxPerWeek: number; desc: string;
}
export const CRAFT_PLOTS_RAW: CraftPlotDef[] = [
  { id: "grauwacht_viertel", name: "Grundstück im Handwerksviertel", city: "Grauwacht", x: 76, z: 118, price: 2500, taxPerWeek: 90, desc: "Im großen Handwerksviertel von Grauwacht, südlich des Viertelplatzes mit viel Abstand zu den Berufsgebäuden. Laufkundschaft inklusive." },
  { id: "grauwacht_west", name: "Grundstück am Nordweg", city: "Grauwacht", x: -14, z: 20, price: 2100, taxPerWeek: 75, desc: "Am Nordweg von Grauwacht – Reisende und Händler kommen hier vorbei. (Stufe 19: freier Platz statt Überlappung)" },
  { id: "grauwacht_ost", name: "Grundstück vor der Ostmauer", city: "Grauwacht", x: 114, z: 72, price: 1900, taxPerWeek: 70, desc: "Ruhiges Grundstück östlich des Handwerksviertels, nahe der Stadtmauer." },
  { id: "gruenau_wiese", name: "Wiesengrundstück Grünau", city: "Grünau", x: -120, z: 30, price: 1800, taxPerWeek: 60, desc: "Ruhiges Grundstück am Dorfrand von Grünau, nahe Stillsee und Grünwald." },
  { id: "gruenau_see", name: "Seegrundstück Grünau", city: "Grünau", x: -98, z: 74, price: 2300, taxPerWeek: 80, desc: "Mit Blick auf den Stillsee – Angler und Kräutersammler sind deine Nachbarn." },
  { id: "salzhafen_kai", name: "Kaigrundstück Salzhafen", city: "Salzhafen", x: -152, z: 82, price: 3200, taxPerWeek: 120, desc: "Am Hafen von Salzhafen – Händler und Seeleute kaufen, was gut ist." },
  { id: "salzhafen_werft", name: "Werftgrundstück Salzhafen", city: "Salzhafen", x: -202, z: 84, price: 2900, taxPerWeek: 110, desc: "Neben der Werft: Holz, Seile und Segel werden hier immer gebraucht." },
  { id: "rebenhain_hang", name: "Hanggrundstück Rebenhain", city: "Rebenhain", x: -238, z: 82, price: 3600, taxPerWeek: 130, desc: "Sonniger Hang über den Weinbergen von Rebenhain." },
  { id: "rebenhain_keller", name: "Kellergrundstück Rebenhain", city: "Rebenhain", x: -276, z: 34, price: 3100, taxPerWeek: 115, desc: "Über den alten Weinkellern – kühl, trocken und voller Geschichten." },
  { id: "yumara_tempel", name: "Tempelgrundstück Yumara", city: "Yumara", x: 212, z: 228, price: 5200, taxPerWeek: 190, desc: "Nahe der Tempelstadt auf der Dschungelinsel – Mahagoni und Jade vor der Tür." },
  { id: "blattheim_dorf", name: "Dorfgrundstück Blattheim", city: "Blattheim", x: 264, z: 180, price: 2400, taxPerWeek: 85, desc: "Im ruhigen Dorf Blattheim auf Yumara, zwischen Palmen und Gärten." },
  { id: "sturmhafen_kai", name: "Kaigrundstück Sturmhafen", city: "Sturmhafen", x: -270, z: 254, price: 3400, taxPerWeek: 125, desc: "Auf der Pirateninsel: Rum, Perlen und Korallen gehen hier immer weg." },
];

export const CRAFT_PLOTS: CraftPlotDef[] = scaleXZ(CRAFT_PLOTS_RAW);

export interface CraftHouseProfessionDef {
  id: string; label: string; icon: string;
  station: string; tools: string; chain: string; color: string;
}
export const CRAFT_HOUSE_PROFESSIONS: CraftHouseProfessionDef[] = [
  { id: "schmieden", label: "Schmied", icon: "⚒️", station: "Esse & Amboss", tools: "Schmiedehammer, Zangen, Schleifstein", chain: "Erz → Eisenbarren → Stahlbarren → Zahnräder & Waffen", color: "#ff8a50" },
  { id: "ruestung", label: "Waffenbauer", icon: "⚔️", station: "Waffenschmiede & Werkbank (auch Rüstungen)", tools: "Hämmer, Nieten, Schleifstein", chain: "Barren + Holzgriff → Klingen, Waffen & Rüstungsteile", color: "#90a4ae" },
  { id: "holzarbeit", label: "Holzverarbeiter", icon: "🪚", station: "Sägemühle & Hobelbank", tools: "Sägen, Hobel, Stemmeisen", chain: "Grünholz/Hartholz → Bretter → Möbel & Schäfte", color: "#a1887f" },
  { id: "lederarbeit", label: "Lederverarbeiter", icon: "🧥", station: "Gerberei & Trockengestelle", tools: "Gerbmesser, Spannrahmen, Ahlen", chain: "Rohleder → Lederriemen → Rüstung & Taschen", color: "#bcaaa4" },
  { id: "alchemie", label: "Alchemist", icon: "⚗️", station: "Alchemielabor mit Kessel", tools: "Kolben, Mörser, Kräuterregale", chain: "Kräuter/Mondblumen → Tränke & arkane Essenz", color: "#81c784" },
  { id: "kochen", label: "Koch", icon: "🍳", station: "Großküche mit Backofen", tools: "Kessel, Messer, Räucherkammer", chain: "Fleisch/Fisch/Trauben → Mahlzeiten, Festmähler, Wein & Rum", color: "#ffb74d" },
  { id: "weberei", label: "Schneider", icon: "🧵", station: "Schneiderei mit Webstühlen", tools: "Webstuhl, Nadeln, Stofflager", chain: "Flachsfaser → Leinenstoff → Seidenstoff & Kleidung", color: "#ba68c8" },
  { id: "juwelen", label: "Juwelier", icon: "💎", station: "Juwelierbank", tools: "Schleifräder, Lupen, Feinwaage", chain: "Silbererz/Splitter → Silberbarren → geschliffene Juwelen", color: "#4fc3f7" },
];

export const CRAFT_HOUSE_STAGES: {
  stage: number; name: string; desc: string; gold: number;
  needs: Record<string, number>; qualityBonus: number; xpBonus: number;
  storageCap: number; shopSlots: number; maxStaff: number; unlocks: string;
}[] = [
  { stage: 0, name: "Leeres Grundstück", desc: "Dein Land. Baue eine kleine Werkstatt, um loszulegen.", gold: 0, needs: {}, qualityBonus: 0, xpBonus: 0, storageCap: 0, shopSlots: 0, maxStaff: 0, unlocks: "Grundstück & Schild" },
  { stage: 1, name: "Kleine Werkstatt", desc: "Eigene Station, kleines Lager, Verkaufsstand und Produktion.", gold: 800, needs: { holzbrett: 20, eisenbarren: 4 }, qualityBonus: 0.04, xpBonus: 0.1, storageCap: 200, shopSlots: 3, maxStaff: 0, unlocks: "Station, Lager, Verkaufsstand, Produktion, Haus-Shop für echte Spieler" },
  { stage: 2, name: "Erweiterte Werkstatt", desc: "Mehr Lager und Verkaufsplätze, erster Mitarbeiter, Aufträge.", gold: 2200, needs: { holzbrett: 30, stahlbarren: 6 }, qualityBonus: 0.08, xpBonus: 0.18, storageCap: 500, shopSlots: 6, maxStaff: 1, unlocks: "1 Mitarbeiter, Auto-Produktion, mehr Lager/Stand" },
  { stage: 3, name: "Professioneller Betrieb", desc: "Großes Lager, zwei Mitarbeiter, Gestaltung und Kundschaft aus der ganzen Stadt.", gold: 5500, needs: { mahagoni: 10, stahlbarren: 10, silberbarren: 4 }, qualityBonus: 0.13, xpBonus: 0.28, storageCap: 1000, shopSlots: 10, maxStaff: 2, unlocks: "2 Mitarbeiter, Dach-/Bannerfarben, Namensschild" },
  { stage: 4, name: "Meisterwerkstatt", desc: "Das größte Berufshaus der Stadt – Meisterqualität, Turm und drei Mitarbeiter.", gold: 12000, needs: { mahagoni: 16, silberbarren: 10, edelstein: 4 }, qualityBonus: 0.2, xpBonus: 0.4, storageCap: 2000, shopSlots: 16, maxStaff: 3, unlocks: "3 Mitarbeiter, Meisterproduktion, Turm" },
];

export function craftHouseStageDef(s: GameState) {
  const stage = Math.max(0, Math.min(4, s.craftHouse?.stage ?? 0));
  return CRAFT_HOUSE_STAGES[stage]!;
}

/** Bonus des Berufshauses: voller Bonus im eigenen Beruf, halber sonst. */
export function craftHouseBonus(s: GameState, profession: string): { quality: number; xp: number } {
  if (!s.craftHouse || s.craftHouse.stage < 1) return { quality: 0, xp: 0 };
  const def = craftHouseStageDef(s);
  const factor = s.craftHouse.profession === profession ? 1 : 0.5;
  const staffBonus = (s.craftHouse.staffMembers?.length ?? s.craftHouse.staff ?? 0) * 0.02;
  return {
    quality: def.qualityBonus * factor + staffBonus,
    xp: def.xpBonus * factor,
  };
}

// ── Stufe 18: Mitarbeiter (Kandidaten mit Lohn & Tempo) ───────────────────
export const CRAFT_STAFF_POOL: Omit<CraftStaffMember, "hiredAt">[] = [
  { id: "geselle_tom", name: "Geselle Tom", role: "Geselle", wage: 60, speed: 1.0 },
  { id: "gesellin_lena", name: "Gesellin Lena", role: "Gesellin", wage: 75, speed: 1.15 },
  { id: "verkaeuferin_mia", name: "Verkäuferin Mia", role: "Verkauf", wage: 70, speed: 1.1 },
  { id: "meister_bruno", name: "Meister Bruno", role: "Meister", wage: 160, speed: 1.5 },
  { id: "meisterin_sana", name: "Meisterin Sana", role: "Meisterin", wage: 190, speed: 1.7 },
  { id: "lehrling_piet", name: "Lehrling Piet", role: "Lehrling", wage: 30, speed: 0.8 },
];
export const STAFF_HIRE_FEE = 500;

// ── Stufe 18: Produktionsketten je Beruf (Material aus dem Lager) ─────────
// Keine unbegrenzten Ressourcen: Jede Produktion verbraucht echte Rohstoffe
// aus dem Lager (gesammelt/gekauft) und dauert echte Zeit.
export interface HouseProductionDef {
  id: string; profession: string; name: string;
  needs: Record<string, number>; gives: Record<string, number>;
  minutes: number; minStage: number;
}
export const HOUSE_PRODUCTION: HouseProductionDef[] = [
  { id: "prod_eisenbarren", profession: "schmieden", name: "Eisenbarren schmelzen", needs: { erz: 6 }, gives: { eisenbarren: 2 }, minutes: 4, minStage: 1 },
  { id: "prod_stahlbarren", profession: "schmieden", name: "Stahlbarren schmieden", needs: { eisenbarren: 2, erz: 2 }, gives: { stahlbarren: 1 }, minutes: 10, minStage: 2 },
  { id: "prod_klingenrohling", profession: "schmieden", name: "Klingenrohlinge schmieden", needs: { stahlbarren: 1, holzbrett: 1 }, gives: { klingenrohling: 1 }, minutes: 12, minStage: 2 },
  { id: "prod_zahnrad", profession: "schmieden", name: "Zahnräder fertigen", needs: { eisenbarren: 2, holzbrett: 2 }, gives: { zahnrad: 2 }, minutes: 12, minStage: 3 },
  { id: "prod_stahlplatte", profession: "ruestung", name: "Stahlplatten walzen", needs: { stahlbarren: 1, lederriemen: 2 }, gives: { stahlplatte: 1 }, minutes: 12, minStage: 1 },
  { id: "prod_lederpanzer", profession: "ruestung", name: "Lederpanzer fertigen", needs: { lederriemen: 3, stoff: 1 }, gives: { lederpanzer: 1 }, minutes: 10, minStage: 2 },
  { id: "prod_obsidianplatte", profession: "ruestung", name: "Obsidianplatten schmieden", needs: { obsidian: 2, stahlbarren: 1 }, gives: { stahlplatte: 2 }, minutes: 20, minStage: 4 },
  { id: "prod_bretter", profession: "holzarbeit", name: "Holzbretter sägen", needs: { holz: 6 }, gives: { holzbrett: 4 }, minutes: 4, minStage: 1 },
  { id: "prod_moebel", profession: "holzarbeit", name: "Möbel bauen", needs: { holzbrett: 4, hartholz: 1 }, gives: { moebel_stuhl: 1, moebel_tisch: 1 }, minutes: 15, minStage: 2 },
  { id: "prod_mahagoni_moebel", profession: "holzarbeit", name: "Mahagoni-Möbel bauen", needs: { mahagoni: 3, holzbrett: 4 }, gives: { moebel_regal: 1, moebel_schrank: 1 }, minutes: 25, minStage: 4 },
  { id: "prod_riemen", profession: "lederarbeit", name: "Leder gerben", needs: { leder: 4 }, gives: { lederriemen: 2 }, minutes: 5, minStage: 1 },
  { id: "prod_dickriemen", profession: "lederarbeit", name: "Dickes Leder gerben", needs: { dickesleder: 1, leder: 2 }, gives: { lederriemen: 3 }, minutes: 10, minStage: 2 },
  { id: "prod_jaguar", profession: "lederarbeit", name: "Jaguarfell veredeln", needs: { pantherfell: 1, lederriemen: 2 }, gives: { lederriemen: 4, stoff: 1 }, minutes: 20, minStage: 4 },
  { id: "prod_heiltrank", profession: "alchemie", name: "Heiltränke brauen", needs: { kraut: 4 }, gives: { heiltrank: 2 }, minutes: 5, minStage: 1 },
  { id: "prod_grossheiltrank", profession: "alchemie", name: "Große Heiltränke brauen", needs: { heiltrank: 2, mondblume: 1 }, gives: { grossheiltrank: 1 }, minutes: 12, minStage: 2 },
  { id: "prod_essenz", profession: "alchemie", name: "Arkane Essenz destillieren", needs: { mondblume: 2, frostkristall: 1 }, gives: { arkanessenz: 1 }, minutes: 20, minStage: 4 },
  { id: "prod_mahlzeit", profession: "kochen", name: "Mahlzeiten kochen", needs: { fleisch: 2, kraut: 2 }, gives: { mahlzeit: 2 }, minutes: 5, minStage: 1 },
  { id: "prod_festmahl", profession: "kochen", name: "Festmähler zubereiten", needs: { fleisch: 2, karpfen: 1, kraut: 2 }, gives: { festmahl: 1 }, minutes: 12, minStage: 2 },
  { id: "prod_wein", profession: "kochen", name: "Wein keltern", needs: { trauben: 8 }, gives: { wein: 2 }, minutes: 15, minStage: 3 },
  { id: "prod_rum", profession: "kochen", name: "Rum brennen", needs: { kokosnuss: 4, honig: 2 }, gives: { rum: 2 }, minutes: 15, minStage: 3 },
  { id: "prod_stoff", profession: "weberei", name: "Leinen weben", needs: { faser: 8 }, gives: { stoff: 2 }, minutes: 5, minStage: 1 },
  { id: "prod_seide", profession: "weberei", name: "Seidenstoff weben", needs: { stoff: 2, mondblume: 1 }, gives: { seidenstoff: 1 }, minutes: 12, minStage: 2 },
  { id: "prod_teppich", profession: "weberei", name: "Teppiche weben", needs: { stoff: 2, faser: 4 }, gives: { moebel_teppich: 1 }, minutes: 10, minStage: 2 },
  { id: "prod_silberbarren", profession: "juwelen", name: "Silber schmelzen", needs: { silbererz: 6 }, gives: { silberbarren: 2 }, minutes: 8, minStage: 1 },
  { id: "prod_splitter", profession: "juwelen", name: "Splitter schleifen", needs: { edelstein: 1 }, gives: { geschliffenersplitter: 1 }, minutes: 15, minStage: 2 },
  { id: "prod_perlen", profession: "juwelen", name: "Perlen polieren", needs: { perle: 2, koralle: 1 }, gives: { geschliffenersplitter: 1 }, minutes: 25, minStage: 4 },
];

/**
 * Stufe 18: Tages-Nachfrage je Ware (Angebot/Nachfrage, deterministisch pro
 * Tag): 0,7 = wenig gefragt, 1,5 = sehr gefragt. Beeinflusst NPC-Kundschaft
 * und die Preis-Empfehlung; echte Spieler-Preise entstehen am Markt/Shop.
 */
export function marketDemand(itemId: string, dayKey: string): number {
  let seed = 7;
  const text = `${dayKey}:${itemId}`;
  for (let i = 0; i < text.length; i++) seed = (seed * 31 + text.charCodeAt(i)) >>> 0;
  seed = (seed * 16807) % 2147483647;
  return 0.7 + (seed / 2147483647) * 0.8;
}
export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Gestaltung: wählbare Dach- und Bannerfarben (ab Stufe 3). */
export const CRAFT_ROOF_COLORS = ["#7a3b2a", "#37474f", "#2a6b5e", "#5a3a6a", "#8a6a24", "#263238", "#6d1b1b", "#1a4a6b"];
export const CRAFT_BANNER_COLORS = ["#c9a24b", "#b71c1c", "#2e7d32", "#1565c0", "#6a1b9a", "#ef6c00", "#00838f", "#e8dcc0"];

/** Ist ein seltenes Rezept (Dungeon-/Weltboss-Beute) schon erlernt? */
export function rareRecipeUnlocked(s: GameState, recipe: Recipe): boolean {
  if (!recipe.rareUnlock) return true;
  if (recipe.rareUnlock.kind === "dungeon") return (s.dungeonClearsById?.[recipe.rareUnlock.id] ?? 0) > 0;
  return (s.worldBossKills?.[recipe.rareUnlock.id] ?? 0) > 0;
}

/** Auftragsbrett für Handwerker: tägliche NPC-Aufträge mit Belohnung. */
export interface CraftOrderDef {
  id: string;
  npc: string;
  profession: string;
  item: string;
  qty: number;
  gold: number;
  xp: number;
}
const CRAFT_ORDER_POOL: { npc: string; profession: string; item: string; qty: number }[] = [
  { npc: "Schmiedin Edda (Grauwacht)", profession: "schmelzen", item: "eisenbarren", qty: 4 },
  { npc: "Baumeister Tobin (Grauwacht)", profession: "holzarbeit", item: "holzbrett", qty: 6 },
  { npc: "Hauptmannin Mara (Grauwacht)", profession: "lederarbeit", item: "lederriemen", qty: 4 },
  { npc: "Wirtin Greta (Gasthaus)", profession: "kochen", item: "mahlzeit", qty: 3 },
  { npc: "Alchemist Fenn (Grauwacht)", profession: "alchemie", item: "heiltrank", qty: 4 },
  { npc: "Schneiderin Liora (Markthalle)", profession: "weberei", item: "stoff", qty: 4 },
  { npc: "Hafenmeisterin Runa (Salzhafen)", profession: "holzarbeit", item: "holzbrett", qty: 8 },
  { npc: "Kapitänin Sable (Sturmhafen)", profession: "kochen", item: "rum", qty: 2 },
  { npc: "Priesterin Amara (Yumara)", profession: "kochen", item: "festmahl", qty: 2 },
  { npc: "Juwelierin Mirabel (Markthalle)", profession: "juwelen", item: "geschliffenersplitter", qty: 1 },
  { npc: "Ingenieur Dornfels (Grauwacht)", profession: "ingenieur", item: "zahnrad", qty: 3 },
  { npc: "Seherin Ylva (Grauwacht)", profession: "arkan", item: "arkanessenz", qty: 2 },
  { npc: "Stadtwache (Grauwacht)", profession: "schmelzen", item: "stahlbarren", qty: 2 },
  { npc: "Weinbauer Rebenherz (Rebenhain)", profession: "kochen", item: "wein", qty: 2 },
  { npc: "Tischler Bram (Grauwacht)", profession: "moebel", item: "moebel_stuhl", qty: 2 },
  { npc: "Heilerin Sana (Grauwacht)", profession: "alchemie", item: "grossheiltrank", qty: 2 },
];
/** Die 4 Aufträge des Tages (deterministisch aus dem Tages-Schlüssel). */
export function dailyCraftOrders(day: string): CraftOrderDef[] {
  let seed = day.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 17);
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pool = [...CRAFT_ORDER_POOL];
  const out: CraftOrderDef[] = [];
  for (let i = 0; i < 4 && pool.length > 0; i++) {
    const idx = Math.floor(rnd() * pool.length);
    const base = pool.splice(idx, 1)[0]!;
    const value = (ITEMS[base.item]?.value ?? 10) * base.qty;
    out.push({
      id: `${base.profession}_${base.item}`,
      npc: base.npc,
      profession: base.profession,
      item: base.item,
      qty: base.qty,
      gold: Math.round(value * 1.7) + 25,
      xp: 60 + base.qty * 18,
    });
  }
  return out;
}

/** Garten: Pflanzen fürs eigene Grundstück (Anbau mit echter Wachstumszeit). */
export interface CropDef {
  id: string;
  name: string;
  icon: string;
  /** Saatgut-Item, das beim Pflanzen verbraucht wird. */
  seedItem: string;
  seedCount: number;
  /** Ernte-Item und Menge. */
  yieldItem: string;
  yieldCount: number;
  growMinutes: number;
}
export const CROPS: CropDef[] = [
  { id: "kraut", name: "Heilkraut-Beet", icon: "🌿", seedItem: "kraut", seedCount: 1, yieldItem: "kraut", yieldCount: 4, growMinutes: 10 },
  { id: "faser", name: "Flachs-Beet", icon: "🌾", seedItem: "faser", seedCount: 2, yieldItem: "faser", yieldCount: 7, growMinutes: 12 },
  { id: "trauben", name: "Weinreben", icon: "🍇", seedItem: "trauben", seedCount: 2, yieldItem: "trauben", yieldCount: 6, growMinutes: 20 },
  { id: "banane", name: "Bananenstauden", icon: "🍌", seedItem: "banane", seedCount: 1, yieldItem: "banane", yieldCount: 5, growMinutes: 18 },
  { id: "kakao", name: "Kakaobäume", icon: "🍫", seedItem: "kakao", seedCount: 1, yieldItem: "kakao", yieldCount: 4, growMinutes: 25 },
  { id: "mondblume", name: "Mondblumen-Beet", icon: "🌸", seedItem: "mondblume", seedCount: 1, yieldItem: "mondblume", yieldCount: 3, growMinutes: 30 },
  { id: "orchidee", name: "Orchideen-Beet", icon: "🌺", seedItem: "orchidee", seedCount: 1, yieldItem: "orchidee", yieldCount: 3, growMinutes: 35 },
];
export function cropDef(id: string): CropDef | null {
  return CROPS.find((c) => c.id === id) ?? null;
}

/** Haus-Bewertung (Komfort, Einrichtung, Garten, Haustier, Besucher). */
export function houseRating(s: GameState): { score: number; grade: string } {
  if (!s.house) return { score: 0, grade: "Kein Haus" };
  const score = Math.round(
    houseComfort(s)
    + s.placedFurniture.length * 2
    + activeTrophies(s) * 8
    + Object.keys(s.garden ?? {}).length * 4
    + (s.housePet ? 10 : 0)
    + Math.min(20, s.houseVisitors)
    + houseStageOf(s) * 12,
  );
  const grade = score >= 220 ? "🏆 Palast von Auralis"
    : score >= 150 ? "⭐⭐⭐⭐ Prächtig"
    : score >= 100 ? "⭐⭐⭐ Gemütlich & stilvoll"
    : score >= 55 ? "⭐⭐ Wohnlich"
    : "⭐ Bescheiden";
  return { score, grade };
}

/** Gildenbanner-Muster (zweite Farbe + Muster, in der Halle sichtbar). */
export const GUILD_BANNERS: { id: string; name: string; desc: string }[] = [
  { id: "streifen", name: "Streifen", desc: "Waagerechter Streifen in der zweiten Gildenfarbe." },
  { id: "kreuz", name: "Kreuz", desc: "Großes Kreuz in der zweiten Gildenfarbe." },
  { id: "sonne", name: "Sonne", desc: "Leuchtende Scheibe in der zweiten Gildenfarbe." },
  { id: "zacken", name: "Zacken", desc: "Zackiger Saum in der zweiten Gildenfarbe." },
];

/** Gildenhalle ausbauen: Räume/Stufen mit Kosten und Vorteilen. */
export interface GuildHallLevelDef {
  level: number;
  name: string;
  desc: string;
  /** Kosten für den Ausbau AUF diese Stufe (aus der Gildenbank). */
  gold: number;
  needs: Record<string, number>;
}
export const GUILD_HALL_LEVELS: GuildHallLevelDef[] = [
  { level: 0, name: "Versammlungshalle", desc: "Tisch, Banner, Gildenbank und Trophäenwand.", gold: 0, needs: {} },
  { level: 1, name: "Werkstatt-Raum", desc: "+15 % Berufs-XP beim Herstellen für Gildenmitglieder (sichtbar in der Halle).", gold: 1500, needs: { holzbrett: 20, eisenbarren: 8 } },
  { level: 2, name: "Bibliothek", desc: "+10 % Gold bei Gildenquest-Belohnungen (Bücherregale in der Halle).", gold: 3500, needs: { holzbrett: 24, stoff: 10, edelstein: 1 } },
  { level: 3, name: "Schatzkammer", desc: "Hallen-Events geben 300 statt 150 Gold in die Gildenbank (Goldtruhen in der Halle).", gold: 7000, needs: { stahlbarren: 12, silberbarren: 8, edelstein: 3 } },
];
export function guildHallDef(s: GameState): GuildHallLevelDef {
  return GUILD_HALL_LEVELS[Math.max(0, Math.min(3, s.guildHallLevel ?? 0))]!;
}

/** Waren-Kategorien für regionale Preise. */
export type ItemCategory = "rohstoffe" | "veredelung" | "essen" | "traenke" | "selten" | "moebel";
export const CATEGORY_NAMES: Record<ItemCategory, string> = {
  rohstoffe: "Rohstoffe", veredelung: "Veredelung", essen: "Essen & Trinken",
  traenke: "Tränke", selten: "Seltene Waren", moebel: "Möbel & Deko",
};
export function itemCategory(item: string): ItemCategory {
  if (item.startsWith("moebel_") || item.startsWith("trophaee")) return "moebel";
  if (item.includes("trank")) return "traenke";
  if (["mahlzeit", "festmahl", "wein", "rum", "banane", "kakao", "trauben", "honig", "kokosnuss", "ananas", "fleisch"].includes(item)
    || ["fisch", "karpfen", "barsch", "hecht", "forelle", "aal", "makrele", "seebarsch", "thunfisch", "papageifisch", "piranhafisch"].includes(item)) return "essen";
  if (["eisenbarren", "stahlbarren", "silberbarren", "holzbrett", "lederriemen", "stoff", "seidenstoff", "zahnrad"].includes(item)) return "veredelung";
  if ((ITEMS[item]?.value ?? 0) >= 60) return "selten";
  return "rohstoffe";
}

/**
 * Regionale Märkte: Jede Region hat eigene Preise je Kategorie und eine
 * eigene Handelssteuer. Wer Waren günstig einkauft und anderswo verkauft,
 * verdient – wie beim Karawanenhandel.
 */
export const REGION_MARKETS: Record<string, { tax: number; mods: Partial<Record<ItemCategory, number>>; note: string }> = {
  grauwacht: { tax: 0.05, mods: {}, note: "Hauptstadtmarkt: ausgeglichene Preise, 5 % Steuer." },
  sturmwacht: { tax: 0.07, mods: { essen: 1.15, traenke: 1.15, rohstoffe: 0.95 }, note: "Festung: Essen und Tränke sind gefragt, 7 % Steuer." },
  frostmark: { tax: 0.04, mods: { essen: 1.2, moebel: 1.15, selten: 0.9 }, note: "Frostmark: Essen ist knapp und teuer, 4 % Steuer." },
  nebelmoor: { tax: 0.04, mods: { traenke: 0.85, selten: 1.1, essen: 1.1 }, note: "Nebelmoor: Kräuter und Tränke günstig, 4 % Steuer." },
  sandmeer: { tax: 0.06, mods: { essen: 1.2, rohstoffe: 1.1, selten: 1.15 }, note: "Sandmeer: Karawanenpreise, alles etwas teurer, 6 % Steuer." },
  windhoehe: { tax: 0.04, mods: { rohstoffe: 0.85, veredelung: 1.1 }, note: "Windhöhe: Erz und Holz günstig, 4 % Steuer." },
  salzhafen: { tax: 0.03, mods: { essen: 0.85, selten: 1.1, moebel: 0.95 }, note: "Salzhafen: Fisch und Hafenwaren günstig, nur 3 % Steuer." },
  aschenlande: { tax: 0.05, mods: { rohstoffe: 0.9, selten: 0.85, traenke: 1.15 }, note: "Aschenlande: Obsidian und Glutwaren günstig, 5 % Steuer." },
  rebenhain: { tax: 0.04, mods: { essen: 0.8, moebel: 1.1, rohstoffe: 0.95 }, note: "Rebenhain: Wein, Trauben und Honig günstig, 4 % Steuer." },
  pirateninsel: { tax: 0.02, mods: { selten: 0.85, essen: 1.1, traenke: 1.1 }, note: "Sturmhafen: Schmugglerpreise, fast keine Steuer (2 %). Piratenware günstig!" },
  dschungel: { tax: 0.03, mods: { essen: 0.85, selten: 0.9, moebel: 1.15 }, note: "Yumara: Bananen, Kakao und Jade günstig, 3 % Steuer." },
};
export function regionTax(regionId: string): number {
  return REGION_MARKETS[regionId]?.tax ?? 0.05;
}
/** Regionaler Marktpreis einer Ware (Grundkurs × Regions-Faktor). */
export function regionalPriceFor(item: string, regionId: string, nowMs: number): number {
  const mod = REGION_MARKETS[regionId]?.mods[itemCategory(item)] ?? 1;
  return Math.max(1, Math.round(marketPriceFor(item, nowMs) * mod));
}

/** Karawanen-Handelsrouten: Ladung kaufen, Reise abwarten, Risiko & Belohnung. */
export interface CaravanRouteDef {
  id: string;
  name: string;
  from: string;
  to: string;
  item: string;
  qty: number;
  /** Einsatz in Gold (Wagen, Wachen, Zoll). */
  cargoGold: number;
  durationSec: number;
  /** Überfall-Risiko 0..1 (dann gibt es nur einen Teil zurück). */
  risk: number;
  /** Erlös bei sicherer Ankunft in Gold. */
  rewardGold: number;
  desc: string;
}
export const CARAVAN_ROUTES: CaravanRouteDef[] = [
  { id: "kuestenstrasse", name: "Küstenstraße", from: "Salzhafen", to: "Grauwacht", item: "seebarsch", qty: 6, cargoGold: 120, durationSec: 150, risk: 0.15, rewardGold: 420, desc: "Fisch und Hafenwaren in die Hauptstadt. Kurze, recht sichere Route." },
  { id: "weinroute", name: "Weinroute", from: "Rebenhain", to: "Grauwacht", item: "wein", qty: 4, cargoGold: 200, durationSec: 210, risk: 0.2, rewardGold: 720, desc: "Edler Rebenhain-Wein für die Gasthäuser der Hauptstadt." },
  { id: "wuestenroute", name: "Wüstenroute", from: "Grauwacht", to: "Sandmeer-Oase", item: "festmahl", qty: 5, cargoGold: 350, durationSec: 300, risk: 0.35, rewardGold: 1350, desc: "Proviant für die Oase – Räuber lauern in den Dünen. Hohes Risiko, hoher Gewinn." },
  { id: "schmuggelroute", name: "Schmuggelroute", from: "Sturmhafen", to: "Salzhafen", item: "rum", qty: 5, cargoGold: 300, durationSec: 270, risk: 0.3, rewardGold: 1150, desc: "Piratenrum am Zoll vorbei – wenn die Wachen nichts merken." },
  { id: "dschungelroute", name: "Dschungelroute", from: "Yumara", to: "Salzhafen", item: "kakao", qty: 8, cargoGold: 400, durationSec: 330, risk: 0.3, rewardGold: 1500, desc: "Kakao und Jade von der Dschungelinsel – der weite Weg übers Südmeer." },
];
export function caravanRouteDef(id: string): CaravanRouteDef | null {
  return CARAVAN_ROUTES.find((r) => r.id === id) ?? null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Stufe 13: PvP, Kriege und Endgame vertieft
// ─────────────────────────────────────────────────────────────────────────────

/** Arena-Modi: Teamgröße je Seite. Mitspieler & Gegner sind simuliert. */
export interface ArenaModeDef {
  id: "1v1" | "3v3" | "5v5";
  name: string;
  teamSize: number;
  desc: string;
  /** Belohnung bei Sieg. */
  rating: number;
  honor: number;
  gold: number;
  tokens: number;
  seasonPoints: number;
}
export const ARENA_MODES: ArenaModeDef[] = [
  { id: "1v1", name: "Arena 1v1", teamSize: 1, desc: "Du gegen einen Rivalen in der Arena von Grauwacht. Bring ihn unter 20 % Leben – wie im Duell, aber gewertet.", rating: 22, honor: 12, gold: 120, tokens: 45, seasonPoints: 30 },
  { id: "3v3", name: "Arena 3v3", teamSize: 3, desc: "Du plus zwei simulierte Mitspieler (Tank/Heilerin) gegen drei Rivalen. Teamkampf mit Heilung und Fokus.", rating: 28, honor: 18, gold: 180, tokens: 65, seasonPoints: 45 },
  { id: "5v5", name: "Arena 5v5", teamSize: 5, desc: "Großer Teamkampf: du plus vier simulierte Mitspieler gegen fünf Rivalen. Die Königsdisziplin der Arena.", rating: 36, honor: 26, gold: 260, tokens: 90, seasonPoints: 65 },
];
export function arenaModeDef(id: string): ArenaModeDef {
  return ARENA_MODES.find((m) => m.id === id) ?? ARENA_MODES[0]!;
}

/** PvP-Saison: monatlich, Punkte aus Arena/Duell/Rush/Krieg/Kopfgeld. */
export interface PvpSeasonRankDef {
  name: string;
  points: number;
  rewardGold: number;
  rewardHonor: number;
  title?: string;
}
export const PVP_SEASON_RANKS: PvpSeasonRankDef[] = [
  { name: "Bronze", points: 60, rewardGold: 300, rewardHonor: 15 },
  { name: "Silber", points: 180, rewardGold: 700, rewardHonor: 35 },
  { name: "Gold", points: 400, rewardGold: 1400, rewardHonor: 70, title: "Arena-Gold" },
  { name: "Platin", points: 750, rewardGold: 2400, rewardHonor: 120, title: "Arena-Platin" },
  { name: "Diamant", points: 1200, rewardGold: 4000, rewardHonor: 200, title: "Arena-Diamant" },
];
export function pvpSeasonRank(points: number): PvpSeasonRankDef | null {
  let best: PvpSeasonRankDef | null = null;
  for (const r of PVP_SEASON_RANKS) if (points >= r.points) best = r;
  return best;
}
/** Saison-Schlüssel: Jahr-Monat (Saison wechselt monatlich). */
export function pvpSeasonKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Kopfgeld-Ziele: geflaggte Rivalen (simuliert) in den Regionen. */
export interface BountyTargetDef {
  name: string;
  regionId: string;
  amount: number;
  desc: string;
}
export const BOUNTY_TARGETS: BountyTargetDef[] = [
  { name: "Dornfels", regionId: "sturmwacht", amount: 450, desc: "Geflaggter Kämpfer, der Reisende an der Festung überfällt." },
  { name: "Nyxara", regionId: "nebelmoor", amount: 600, desc: "Leerenkultistin – im Nebelmoor gesichtet, PvP-geflaggt." },
  { name: "Sturmbart", regionId: "sandmeer", amount: 750, desc: "Freier Kompanie-Kapitän, der Karawanen im Sandmeer plündert." },
  { name: "Elowen", regionId: "windhoehe", amount: 550, desc: "Scharfschützin der Windhöhe – greift geflaggte Spieler an." },
  { name: "Kaelith", regionId: "grauwacht", amount: 400, desc: "Arena-Rivale, der vor Grauwacht Duelle erzwingt." },
];

/** Duell-Turnier: 4 Runden (Viertelfinale → Finale), wöchentlich. */
export const TOURNAMENT_ROUNDS = ["Viertelfinale", "Halbfinale", "Finale", "Champion"] as const;

/** Belagerungsgeräte für den Gebietskrieg (kaufbar, wirken im Krieg). */
export interface SiegeEngineDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  gold: number;
  material: number;
  /** Wirkung im Gebietskrieg (wird in der Engine ausgewertet). */
  effect: string;
}
export const SIEGE_ENGINES: SiegeEngineDef[] = [
  { id: "katapult", name: "Katapult", icon: "🪨", desc: "Schleudert Felsbrocken auf die Verteidiger der Festung.", gold: 500, material: 6, effect: "Verteidiger starten mit −25 % Leben, gelegentliche Felsbrocken-Treffer im Krieg." },
  { id: "rammbock", name: "Rammbock", icon: "🐏", desc: "Bricht das Festungstor schneller auf.", gold: 650, material: 8, effect: "Festung einnehmen geht 60 % schneller (Eroberungsbalken)." },
  { id: "balliste", name: "Balliste", icon: "🏹", desc: "Große Armbrust gegen den Festungshauptmann.", gold: 800, material: 10, effect: "Hauptmann startet mit −35 % Leben und wird gelegentlich von Bolzen getroffen." },
  { id: "palisade", name: "Verteidigungspalisade", icon: "🛡️", desc: "Schützt deine Fraktion beim Halten der Festung.", gold: 450, material: 5, effect: "Du erleidest im Gebietskrieg 20 % weniger Schaden." },
];
export function siegeEngineDef(id: string): SiegeEngineDef | null {
  return SIEGE_ENGINES.find((e) => e.id === id) ?? null;
}

/** Festungs-Upgrades der eigenen Fraktion (Sturmwacht). */
export interface FortressLevelDef {
  level: number;
  name: string;
  desc: string;
  /** Kosten für den Ausbau AUF diese Stufe. */
  gold: number;
  seals: number;
  perk: string;
}
export const FORTRESS_LEVELS: FortressLevelDef[] = [
  { level: 0, name: "Festung Sturmwacht", desc: "Die Festung, wie sie ist – Mauern, Bergfried, Ostturm.", gold: 0, seals: 0, perk: "Gebietskrieg und Außenposten-Rush verfügbar." },
  { level: 1, name: "Verstärkte Mauern", desc: "Neue Palisaden und Wachfeuer rund um die Festung.", gold: 1200, seals: 2, perk: "+10 % Fraktionsmarken aus PvP-Siegen, Tribut +50 %." },
  { level: 2, name: "Wachturm & Ballisten", desc: "Ballisten auf den Türmen, Wachpatrouillen der eigenen Fraktion.", gold: 2800, seals: 5, perk: "+20 % Marken aus PvP, Verteidiger im Krieg −10 % Leben." },
  { level: 3, name: "Zitadelle von Auralis", desc: "Die Festung wird zur Zitadelle – Banner deiner Fraktion wehen über Sturmwacht.", gold: 5500, seals: 10, perk: "+30 % Marken aus PvP, Tribut doppelt, Titel „Hüter der Zitadelle“." },
];
export function fortressDef(s: GameState): FortressLevelDef {
  return FORTRESS_LEVELS[Math.max(0, Math.min(FORTRESS_LEVELS.length - 1, s.fortressLevel ?? 0))] ?? FORTRESS_LEVELS[0]!;
}
/** Marken-Bonus aus Festungsausbau (0 / 0,1 / 0,2 / 0,3). */
export function fortressTokenBonus(s: GameState): number {
  return [0, 0.1, 0.2, 0.3][Math.max(0, Math.min(3, s.fortressLevel ?? 0))] ?? 0;
}

/**
 * Mutations-Affixe (Stufe 13): zusätzlich zur Wochen-Mutation wirken je
 * Stufe (1–3) mehr Affixe – deterministisch aus der Woche gewählt.
 */
export interface MutationAffixDef {
  id: string;
  name: string;
  desc: string;
  color: string;
}
export const MUTATION_AFFIXES: MutationAffixDef[] = [
  { id: "wut", name: "Wut", desc: "Gegner verursachen +25 % Schaden.", color: "#ef5350" },
  { id: "panzer", name: "Panzerung", desc: "Gegner haben +45 % Leben.", color: "#90a4ae" },
  { id: "giftnebel", name: "Giftnebel", desc: "Treffer vergiften dich (Gift über Zeit).", color: "#9ccc65" },
  { id: "frostgriff", name: "Frostgriff", desc: "Treffer verlangsamen dich stark.", color: "#81d4fa" },
  { id: "blutdurst", name: "Blutdurst", desc: "Treffer verursachen Blutungen.", color: "#e53935" },
  { id: "sturmtempo", name: "Sturmtempo", desc: "Gegner bewegen sich 35 % schneller.", color: "#ffb74d" },
];
/** Affixe der Woche für eine Mutationsstufe (1 = 1 Affix, 2 = 2, 3 = 3). */
export function mutationAffixes(tier: number, now = new Date()): MutationAffixDef[] {
  const week = Math.floor(now.getTime() / (7 * 24 * 3600 * 1000));
  const count = Math.max(1, Math.min(3, tier));
  const out: MutationAffixDef[] = [];
  for (let i = 0; i < count; i++) {
    const def = MUTATION_AFFIXES[Math.abs(week * 3 + i * 2 + tier) % MUTATION_AFFIXES.length]!;
    if (!out.some((a) => a.id === def.id)) out.push(def);
  }
  return out;
}
/** Belohnungs-Faktor je Mutationsstufe. */
export function mutationTierFactor(tier: number): number {
  return [1, 1, 1.6, 2.4][Math.max(1, Math.min(3, tier))] ?? 1;
}

/** Wöchentliche Raid-Herausforderung (wechselt mit der Woche). */
export function weeklyRaidChallenge(now = new Date()): ObjectiveDef {
  const week = Math.floor(now.getTime() / (7 * 24 * 3600 * 1000));
  const pool: ObjectiveDef[] = [
    { id: "raidchallenge_thron", title: "Raid-Herausforderung: Thron der Leere", desc: "Schließe diese Woche den Raid „Thron der Leere“ ab (10er-Gruppe simuliert).", kind: "raid", target: "thron", count: 1, xp: 2200, gold: 1600, tokens: 220, item: "umbralsplitter", itemCount: 70 },
    { id: "raidchallenge_sturm", title: "Raid-Herausforderung: Sturmthron", desc: "Schließe diese Woche den Raid „Sturmthron von Veyra“ ab (10er-Gruppe simuliert).", kind: "raid", target: "sturmthron", count: 1, xp: 2400, gold: 1800, tokens: 240, item: "umbralsplitter", itemCount: 80 },
    { id: "raidchallenge_beide", title: "Raid-Herausforderung: Doppelschlag", desc: "Schließe diese Woche 2 Raids ab (beliebige, Gruppe simuliert).", kind: "raid", target: "any", count: 2, xp: 3200, gold: 2600, tokens: 320, item: "umbralsplitter", itemCount: 110 },
  ];
  return pool[Math.abs(week) % pool.length] ?? pool[0]!;
}

/** Legendäre Waffenquests: je eine besondere Waffe mit eigener Aufgabe. */
export interface LegendaryQuestDef extends ObjectiveDef {
  weapon: WeaponId;
  weaponName: string;
  icon: string;
  giver: string;
  requiredLevel: number;
  essenceCost: number;
}
export const LEGENDARY_QUESTS: LegendaryQuestDef[] = [
  { id: "leg_klinge", weapon: "schwert", weaponName: "Klinge der Morgenröte", icon: "🌅", giver: "Hauptmannin Mara", requiredLevel: 25, essenceCost: 3, title: "Legendär: Klinge der Morgenröte", desc: "Mara schmiedet dir die Klinge der Morgenröte – wenn du 3 Weltbosse besiegt hast. Danach bei Mara mit 3 Leerenessenz abgeben.", kind: "boss", target: "any", count: 3, xp: 1800, gold: 2000, tokens: 250, rewardTitle: "Träger der Morgenröte" },
  { id: "leg_bogen", weapon: "bogen", weaponName: "Bogen des Sturmwinds", icon: "🌪️", giver: "Kapitänin Runa", requiredLevel: 25, essenceCost: 3, title: "Legendär: Bogen des Sturmwinds", desc: "Runa verlangt den Beweis deiner Treffsicherheit: Gewinne 5 PvP-Kämpfe (simulierte Gegner). Danach bei Runa mit 3 Leerenessenz abgeben.", kind: "pvp", target: "any", count: 5, xp: 1800, gold: 2000, tokens: 300, rewardTitle: "Sturmwind-Schütze" },
  { id: "leg_stab", weapon: "feuerstab", weaponName: "Stab der Leerenflamme", icon: "🔥", giver: "Seherin Ylva", requiredLevel: 28, essenceCost: 5, title: "Legendär: Stab der Leerenflamme", desc: "Ylva bindet die Leerenflamme an einen Stab – schließe dafür 2 mutierte Expeditionen ab. Danach bei Ylva mit 5 Leerenessenz abgeben.", kind: "dungeon", target: "mutiert", count: 2, xp: 2280, gold: 2600, tokens: 300, rewardTitle: "Hüter der Leerenflamme" },
  { id: "leg_hammer", weapon: "hammer", weaponName: "Hammer der Zitadelle", icon: "🏰", giver: "Festungshauptmann Brann", requiredLevel: 28, essenceCost: 4, title: "Legendär: Hammer der Zitadelle", desc: "Brann gibt den Hammer der Zitadelle nur an Kriegsherren: Gewinne 3 PvP-Kämpfe für die Fraktion (simuliert). Danach bei Brann mit 4 Leerenessenz abgeben.", kind: "pvp", target: "any", count: 3, xp: 2040, gold: 2300, tokens: 320, rewardTitle: "Hammer der Zitadelle" },
];

/** Endgame-Händler: Waren gegen Ehrenmarken / Leerenessenz / Kriegssiegel. */
export interface EndgameVendorItem {
  id: string;
  name: string;
  desc: string;
  icon: string;
  currency: "honor" | "essence" | "seals";
  cost: number;
  item?: string;
  itemCount?: number;
  gearQuality?: number;
  title?: string;
}
export const ENDGAME_VENDOR: EndgameVendorItem[] = [
  { id: "vendor_umbral", name: "25× Umbral-Splitter", desc: "Für die Aufwertung seltener Ausrüstung.", icon: "🌑", currency: "honor", cost: 40, item: "umbralsplitter", itemCount: 25 },
  { id: "vendor_gear_honor", name: "Arena-Ausrüstung", desc: "Hochwertiges Ausrüstungsteil aus der Arena (epische Chance).", icon: "⚔️", currency: "honor", cost: 90, gearQuality: 0.75 },
  { id: "vendor_gear_essence", name: "Leeren-Ausrüstung", desc: "Fast legendäre Ausrüstung aus der Leere.", icon: "🌌", currency: "essence", cost: 4, gearQuality: 0.92 },
  { id: "vendor_gear_seals", name: "Zitadellen-Ausrüstung", desc: "Festungs-Ausrüstung mit hoher Qualität.", icon: "🏰", currency: "seals", cost: 3, gearQuality: 0.82 },
  { id: "vendor_feast", name: "3× Festmahl", desc: "+15 % Schaden und +10 % XP für 6 Minuten.", icon: "🍽️", currency: "honor", cost: 18, item: "festmahl", itemCount: 3 },
  { id: "vendor_material", name: "10× Belagerungsmaterial", desc: "Für Katapulte, Rammböcke und Palisaden.", icon: "🪵", currency: "seals", cost: 1, item: "belagerungsmaterial", itemCount: 10 },
  { id: "vendor_title", name: "Titel „Legende von Auralis“", desc: "Ein Titel für alle, die alles gesehen haben.", icon: "👑", currency: "essence", cost: 8, title: "Legende von Auralis" },
];
export const CURRENCY_NAMES: Record<EndgameVendorItem["currency"], string> = {
  honor: "Ehrenmarken",
  essence: "Leerenessenz",
  seals: "Kriegssiegel",
};

/** Expertise-Meilensteine mit einmaligen Belohnungen. */
export const EXPERTISE_MILESTONES: { expertise: number; gold: number; shards: number; title?: string }[] = [
  { expertise: 250, gold: 800, shards: 15 },
  { expertise: 350, gold: 1600, shards: 30, title: "Meister der Ausrüstung" },
  { expertise: 450, gold: 3000, shards: 55 },
  { expertise: 550, gold: 5000, shards: 90, title: "Legende der Expertise" },
];

export interface StoryQuestDef extends ObjectiveDef {
  chapter: number;
  chapterTitle: string;
  giver: string;
  region: string;
  x: number;
  z: number;
  dialogue: string[];
  recommendedLevel: number;
}

/**
 * Hauptgeschichte in 8 Kapiteln (Stufe 43: mit Zwischenquests je Gebiet, damit
 * keine Dungeon-/Boss-Quest kommt, bevor das Level im Gebiet erreichbar ist).
 * Antagonist: Malachar, der Leerenkönig, der durch die Verderbnis spricht.
 */
const STORY_QUESTS_RAW: StoryQuestDef[] = [
  {
    id: "story1", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Seherin Ylva", region: "Grauwacht", x: 0, z: 72, recommendedLevel: 2,
    title: "Eine Stimme im Traum", desc: "Sprich mit Hauptmannin Mara in Grauwacht. Seit Tagen träumen die Wachen von einer Stimme, die ihren Namen kennt.",
    kind: "visit", target: "stadt", count: 1, xp: 95, gold: 60,
    dialogue: ["Ylva: „Du hast sie auch gehört, nicht wahr? Die Stimme, die aus den Ruinen kommt.“", "Mara: „Drei Wachen sind desertiert. Sie sagten, der Leerenkönig habe sie gerufen.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story1a", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Hauptmannin Mara", region: "Grünwald", x: -72, z: 6, recommendedLevel: 2,
    title: "Wölfe vor den Toren", desc: "Bevor du dich den Ruinen näherst: Erlege 8 Grauwölfe im Grünwald westlich von Grauwacht. So wirst du stärker – Schritt für Schritt.",
    kind: "kill", target: "wolf", count: 8, xp: 140, gold: 60,
    dialogue: ["Mara: „Erst die Wölfe, dann die Ruinen. Wer zu früh nach Karath geht, kommt nicht zurück.“"],
  },
  {
    id: "story1b", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Baumeister Tobin", region: "Grauwacht", x: 8, z: 80, recommendedLevel: 3,
    title: "Holz und Erz für Grauwacht", desc: "Die Palisade und die Schmiede brauchen Material: Sammle 10× Grünholz an den Bäumen im Grünwald (Taste E).",
    kind: "gather", target: "holz", count: 10, xp: 150, gold: 65,
    dialogue: ["Tobin: „Holz! Immer mehr Holz – und du wirst dabei stärker, versprochen.“"],
  },
  {
    id: "story1c", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Hauptmannin Mara", region: "Banditenküste", x: 46, z: 92, recommendedLevel: 5,
    title: "Banditen an der Küste", desc: "Banditen überfallen die Küstenstraße. Vertreibe 6 von ihnen, bevor du dich an die Verdorbenen wagst.",
    kind: "kill", target: "bandit", count: 6, xp: 190, gold: 90,
    dialogue: ["Mara: „Die Küste muss sicher sein, sonst kommt kein Nachschub in die Stadt.“"],
  },
  {
    id: "story1d", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Baumeister Tobin", region: "Grünwald", x: -74, z: 45, recommendedLevel: 6,
    title: "Gift im Grünwald", desc: "Giftspinnen haben sich im südlichen Grünwald eingenistet. Erlege 6 von ihnen – Vorsicht vor ihrem Gift!",
    kind: "kill", target: "spinne", count: 6, xp: 220, gold: 105,
    dialogue: ["Tobin: „Die Spinnen kriechen bis an die Palisade. Mach dem ein Ende!“"],
  },
  {
    id: "story1e", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Schmiedin Edda", region: "Grauwacht", x: 13, z: 62, recommendedLevel: 7,
    title: "Ausrüstung für den Weg", desc: "Ohne gute Ausrüstung überlebst du Karath nicht: Stelle 6 beliebige Gegenstände an einer Station beim Meister her (Info im Menü B).",
    kind: "craft", target: "any", count: 6, xp: 200, gold: 100,
    dialogue: ["Edda: „Heißes Eisen, kaltes Bier – und eine Klinge, die hält, was sie verspricht.“"],
  },
  {
    id: "story2", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Seherin Ylva", region: "Ruinen von Karath", x: -84, z: -84, recommendedLevel: 8,
    title: "Verdorbene von Karath", desc: "Vernichte 6 Verdorbene in den Ruinen von Karath und bringe Ylva ihre Siegel.",
    kind: "kill", target: "verdorben", count: 6, xp: 190, gold: 110, tokens: 30,
    dialogue: ["Ylva: „Die Verdorbenen tragen Malachars Siegel. Er sammelt Seelen wie Münzen.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story2a", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Seherin Ylva", region: "Ruinen von Karath", x: -84, z: -84, recommendedLevel: 9,
    title: "Die Toten von Karath", desc: "Skelette wandeln in den Ruinen. Zerschlage 6 von ihnen und gib ihnen Ruhe.",
    kind: "kill", target: "skelett", count: 6, xp: 260, gold: 130, tokens: 30,
    dialogue: ["Ylva: „Die Toten von Karath finden keine Ruhe, solange die Stimme flüstert.“"],
  },
  {
    id: "story2b", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Seherin Ylva", region: "Ruinen von Karath", x: -88, z: -102, recommendedLevel: 10,
    title: "Der Schamane der Verderbnis", desc: "Ein Verdorbenen-Schamane wirkt dunkle Rituale bei den Ruinen. Beende sein Treiben (2 Schamanen) – danach bist du bereit für das Grab (Level 10).",
    kind: "kill", target: "schamane", count: 2, xp: 300, gold: 160, tokens: 40,
    dialogue: ["Ylva: „Brich sein Ritual. Dann – und erst dann – öffnen wir das Grab.“"],
  },
  {
    id: "story3", chapter: 1, chapterTitle: "Kapitel 1 · Zeichen der Leere", giver: "Hauptmannin Mara", region: "Grab von Karath", x: -84, z: -72, recommendedLevel: 10,
    title: "Das Grab schweigt nicht", desc: "Erst ab Level 10 sinnvoll: Betritt die Expedition „Grab von Karath“ und besiege den Grabwächter. Bist du noch darunter, mache erst die übrigen Quests in Grauwacht & Grünwald (Questlog J → Regionen).",
    kind: "dungeon", target: "karath", count: 1, xp: 390, gold: 240, tokens: 60, gearQuality: 0.35,
    dialogue: ["Mara: „Unter Karath liegt die erste Kammer der Leere. Schließe sie – oder stirb beim Versuch.“"],
  },
  {
    id: "story4", chapter: 2, chapterTitle: "Kapitel 2 · Eis und Nebel", giver: "Eiswächterin Freya", region: "Frostmark", x: -150, z: -185, recommendedLevel: 13,
    title: "Kristalle des Frosts", desc: "Sammle 4 Frostkristalle in der Frostmark. Freya will daraus ein Siegel gegen die Stimme schmieden.",
    kind: "gather", target: "frostkristall", count: 4, xp: 310, gold: 200, tokens: 40,
    dialogue: ["Freya: „Die Kälte hält die Stimme fern. Aber das Eis schmilzt von innen, Reisender.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story4a", chapter: 2, chapterTitle: "Kapitel 2 · Eis und Nebel", giver: "Eiswächterin Freya", region: "Frostmark", x: -160, z: -200, recommendedLevel: 14,
    title: "Frostwölfe der Frostmark", desc: "Bevor du die Frosthöhle betrittst: Erlege 8 Frostwölfe rund um das Lager.",
    kind: "kill", target: "frostwolf", count: 8, xp: 480, gold: 260,
    dialogue: ["Freya: „Die Höhle wartet. Erst müssen die Wölfe weichen, sonst fällt das Lager.“"],
  },
  {
    id: "story4b", chapter: 2, chapterTitle: "Kapitel 2 · Eis und Nebel", giver: "Eiswächterin Freya", region: "Frostmark", x: -150, z: -225, recommendedLevel: 14,
    title: "Knochen im Schnee", desc: "Frostskelette erheben sich nördlich des Lagers. Zerschlage 6 von ihnen, bevor du dich Skarn stellst (Level 15).",
    kind: "kill", target: "frostskelett", count: 6, xp: 520, gold: 290, tokens: 50,
    dialogue: ["Freya: „Skarn war unser Wächter. Jetzt spricht Malachar durch sein Eis.“"],
  },
  {
    id: "story5", chapter: 2, chapterTitle: "Kapitel 2 · Eis und Nebel", giver: "Eiswächterin Freya", region: "Frostmark", x: -168, z: -218, recommendedLevel: 15,
    title: "Skarns Erwachen", desc: "Besiege Skarn, den Frostriesen, in der Frosthöhle der Frostmark.",
    kind: "dungeon", target: "frosthoehle", count: 1, xp: 510, gold: 330, tokens: 80, item: "umbralsplitter", itemCount: 10,
    dialogue: ["Freya: „Skarn war einst unser Wächter. Jetzt spricht Malachar durch sein Eis.“"],
  },
  {
    id: "story6", chapter: 2, chapterTitle: "Kapitel 2 · Eis und Nebel", giver: "Sumpfhexe Morla", region: "Nebelmoor", x: 175, z: 70, recommendedLevel: 14,
    title: "Mondblumen des Moores", desc: "Sammle 3 Mondblumen im Nebelmoor (seltene Kräuter-Knoten). Morla braut daraus einen Trank gegen die Stimme.",
    kind: "gather", target: "mondblume", count: 3, xp: 335, gold: 220, tokens: 45,
    dialogue: ["Morla: „Trink, wenn die Stimme deinen Namen sagt. Dann antwortet dein Blut statt deiner Seele.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story6a", chapter: 2, chapterTitle: "Kapitel 2 · Eis und Nebel", giver: "Sumpfhexe Morla", region: "Nebelmoor", x: 185, z: 75, recommendedLevel: 15,
    title: "Spinnen im Nebel", desc: "Moorspinnen lauern überall im Moor. Erlege 8 von ihnen, bevor du die versunkene Ruine betrittst (Level 16).",
    kind: "kill", target: "moorspinne", count: 8, xp: 540, gold: 300,
    dialogue: ["Morla: „Hihihi … die Spinnen fressen sonst deine Stiefel. Und dich gleich mit.“"],
  },
  {
    id: "story7", chapter: 2, chapterTitle: "Kapitel 2 · Eis und Nebel", giver: "Sumpfhexe Morla", region: "Nebelmoor", x: 204, z: 92, recommendedLevel: 16,
    title: "Die Moorkönigin", desc: "Besiege Vess, die Moorkönigin, in der Versunkenen Ruine im Nebelmoor.",
    kind: "dungeon", target: "moorruine", count: 1, xp: 490, gold: 320, tokens: 80, gearQuality: 0.45,
    dialogue: ["Morla: „Vess hat der Stimme ihr Herz gegeben. Nimm es ihr wieder ab.“"],
  },
  {
    id: "story8", chapter: 3, chapterTitle: "Kapitel 3 · Sand und Sturm", giver: "Kapitänin Runa", region: "Sandmeer", x: 232, z: -58, recommendedLevel: 15,
    title: "Räuber der Oase", desc: "Vertreibe 5 Banditen/Wüstenräuber. Malachars Kult bezahlt sie, die Karawanen zu stoppen.",
    kind: "kill", target: "bandit", count: 5, xp: 420, gold: 300, tokens: 60,
    dialogue: ["Runa: „Kein König, keine Ketten – und erst recht kein Leerenkönig in meiner Wüste!“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story8a", chapter: 3, chapterTitle: "Kapitel 3 · Sand und Sturm", giver: "Kapitänin Runa", region: "Sandmeer", x: 245, z: -75, recommendedLevel: 16,
    title: "Skelette der Dünen", desc: "Wüstenskelette erheben sich aus dem Sand. Zerschlage 6 von ihnen.",
    kind: "kill", target: "skelett", count: 6, xp: 580, gold: 320, tokens: 55,
    dialogue: ["Runa: „Kein König, keine Ketten – und keine Skelette in meiner Wüste!“"],
  },
  {
    id: "story9", chapter: 3, chapterTitle: "Kapitel 3 · Sand und Sturm", giver: "Seherin Ylva", region: "Windhöhe", x: -198, z: -32, recommendedLevel: 16,
    title: "Schamanen der Leere", desc: "Besiege 3 Verdorbenen-Schamanen. Ihre Rituale öffnen Risse in die Leere.",
    kind: "kill", target: "schamane", count: 3, xp: 480, gold: 340, tokens: 70,
    dialogue: ["Ylva: „Jeder Riss macht seine Stimme lauter. Schließe sie, bevor Auralis antwortet.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story9a", chapter: 3, chapterTitle: "Kapitel 3 · Sand und Sturm", giver: "Bergführer Dorn", region: "Windhöhe", x: -204, z: -58, recommendedLevel: 17,
    title: "Der Wächter der Windhöhe", desc: "Ein Elite-Wächter versperrt den Gipfelpfad der Windhöhe. Besiege 1 Elitegegner, bevor du dich einem Weltboss stellst.",
    kind: "kill", target: "elite", count: 1, xp: 700, gold: 420, tokens: 70, gearQuality: 0.45,
    dialogue: ["Dorn: „Der Gipfel gehört dem, der den Wächter schlägt. Viel Erfolg!“"],
  },
  {
    id: "story10", chapter: 3, chapterTitle: "Kapitel 3 · Sand und Sturm", giver: "Hauptmannin Mara", region: "Auralis", x: 34, z: -118, recommendedLevel: 17,
    title: "Der Weltenbrecher", desc: "Besiege einen Weltboss. Malachar nährt sich von ihrem Zorn.",
    kind: "boss", target: "any", count: 1, xp: 660, gold: 500, tokens: 120, item: "umbralsplitter", itemCount: 16,
    dialogue: ["Mara: „Gorath, Hrimnir, Morghul oder Kharun – einer von ihnen trägt sein Mal. Brich es.“"],
  },
  {
    id: "story11", chapter: 4, chapterTitle: "Kapitel 4 · Die Stimme der Leere", giver: "Seherin Ylva", region: "Grauwacht", x: 0, z: 72, recommendedLevel: 18,
    title: "Das Siegel von Auralis", desc: "Stelle 6 Gegenstände her – Ylva webt daraus das Siegel, das Malachar bindet. An Stationen in Grauwacht geht es schneller.",
    kind: "craft", target: "any", count: 6, xp: 540, gold: 400, tokens: 90, rewardTitle: "Siegelträger",
    dialogue: ["Ylva: „Das Siegel braucht die Arbeit vieler Hände. Deine genügen – wenn dein Herz standhält.“"],
  },
  {
    id: "story12", chapter: 4, chapterTitle: "Kapitel 4 · Die Stimme der Leere", giver: "Seherin Ylva", region: "Ruinen von Karath", x: -84, z: -84, recommendedLevel: 19,
    title: "Finale: Malachar, der Leerenkönig", desc: "Stelle dich Malachar in den Ruinen von Karath. Starte das Finale bei Seherin Ylva – Warnzonen, Phasen und Wutphase erwarten dich.",
    kind: "kill", target: "malachar", count: 1, xp: 1440, gold: 1200, tokens: 250, gearQuality: 0.85, item: "umbralsplitter", itemCount: 30, rewardTitle: "Bezwinger der Leere",
    dialogue: ["Malachar: „Komm, kleine Seele. Ich kenne deinen Namen schon lange.“", "Ylva: „Antworte ihm nicht. Kämpfe.“"],
  },
  // ── Stufe 10: Kapitel 5 · Die Pirateninsel ───────────────────────────────
  {
    id: "story13", chapter: 5, chapterTitle: "Kapitel 5 · Die Pirateninsel", giver: "Hafenmeisterin Runa", region: "Sturmhafen (Pirateninsel)", x: -285, z: 228, recommendedLevel: 20,
    title: "Segel nach Sturmhafen", desc: "Die Stimme ist verstummt – doch aus dem Südmeer kommt ein neues Gerücht: Piraten von Sturmhafen überfallen unsere Schiffe. Nimm das Schiff ab Salzhafen (Kai, Taste E) und sieh dir die Pirateninsel an.",
    kind: "visit", target: "pirateninsel", count: 1, xp: 540, gold: 450, tokens: 80,
    dialogue: ["Runa: „Sturmhafen, die Piratenstadt im Südmeer. Wer dorthin segelt, kommt als Held zurück – oder gar nicht.“", "Kapitänin Sable: „Ahoi, Landratte! In Sturmhafen gilt nur ein Gesetz: das des Krakenkapitäns.“"],
  },
  {
    id: "story14", chapter: 5, chapterTitle: "Kapitel 5 · Die Pirateninsel", giver: "Kapitänin Sable", region: "Sturmhafen", x: -330, z: 215, recommendedLevel: 21,
    title: "Meuterei im Piratenlager", desc: "Die Mannschaft des Krakenkapitäns meutert und plündert Sturmhafen. Besiege 6 Piraten im Lager westlich der Stadt.",
    kind: "kill", target: "pirat", count: 6, xp: 780, gold: 650, tokens: 110, item: "piratengold", itemCount: 3,
    dialogue: ["Sable: „Die Meuterer stehlen sogar unsere Dublonen! Zeig ihnen, wer hier das Sagen hat.“"],
  },
  {
    id: "story15", chapter: 5, chapterTitle: "Kapitel 5 · Die Pirateninsel", giver: "Tierhändlerin Marla", region: "Sturmhafen", x: -262, z: 196, recommendedLevel: 21,
    title: "Perlen für den Frieden", desc: "Sammle 3 Südseeperlen an den Perlenbänken vor der Insel (Taste E am Ufer). Marla will damit den Krakenkapitän besänftigen.",
    kind: "gather", target: "perle", count: 3, xp: 720, gold: 600, tokens: 100,
    dialogue: ["Marla: „Perlen besänftigen selbst den Krakenkapitän. Hoffe ich. Sonst hilft nur deine Klinge.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story15a", chapter: 5, chapterTitle: "Kapitel 5 · Die Pirateninsel", giver: "Wirtin Coco", region: "Sturmhafen", x: -300, z: 200, recommendedLevel: 21,
    title: "Kokosnüsse und Ananas", desc: "Die Taverne braucht Nachschub für die Mannschaft: Sammle 8 Kokosnüsse an den Palmen der Insel (Taste E).",
    kind: "gather", target: "kokosnuss", count: 8, xp: 720, gold: 420,
    dialogue: ["Coco: „Rum, Kokosnüsse, gute Laune – so besiegt man Krakenkapitäne!“"],
  },
  {
    id: "story15b", chapter: 5, chapterTitle: "Kapitel 5 · Die Pirateninsel", giver: "Kapitänin Sable", region: "Sturmhafen", x: -290, z: 255, recommendedLevel: 22,
    title: "Inselspinnen", desc: "Inselspinnen nisten in den Palmenhainen. Erlege 6 von ihnen, bevor du dich dem Krakenkapitän stellst.",
    kind: "kill", target: "inselspinne", count: 6, xp: 780, gold: 460, tokens: 70,
    dialogue: ["Sable: „Erst die Spinnen, dann der Kraken. Reihenfolge, Landratte!“"],
  },
  {
    id: "story16", chapter: 5, chapterTitle: "Kapitel 5 · Die Pirateninsel", giver: "Kapitänin Sable", region: "Sturmhafen", x: -238, z: 248, recommendedLevel: 22,
    title: "Finale: Der Krakenkapitän", desc: "Stelle dich dem Krakenkapitän, dem Weltboss der Pirateninsel, in seiner Arena östlich von Sturmhafen. Warnzonen und Phasen erwarten dich!",
    kind: "boss", target: "kraken", count: 1, xp: 1920, gold: 1800, tokens: 300, gearQuality: 0.9, item: "krakenzahn", itemCount: 1, rewardTitle: "Schrecken der Südsee",
    dialogue: ["Krakenkapitän: „Arrr! Wer mein Gold will, füttert die Fische!“", "Sable: „Jetzt gilt's, Held von Auralis. Für Sturmhafen!“"],
  },
  // ── Stufe 11: Kapitel 6 · Die Dschungelinsel ─────────────────────────────
  {
    id: "story17", chapter: 6, chapterTitle: "Kapitel 6 · Die Dschungelinsel", giver: "Hafenmeisterin Runa", region: "Yumara (Dschungelinsel)", x: 235, z: 222, recommendedLevel: 24,
    title: "Segel nach Yumara", desc: "Von der Dschungelinsel Yumara im Südostmeer kommt ein Hilferuf: Die Tempelwächter haben sich gegen die Stadt erhoben. Nimm das Schiff ab Salzhafen (Kai, Taste E, 60 Gold) und sieh dir Yumara an.",
    kind: "visit", target: "dschungel", count: 1, xp: 660, gold: 550, tokens: 90,
    dialogue: ["Runa: „Yumara, die Tempelstadt im Dschungel. Ein uralter Ort – und seit dem Neumond ein gefährlicher.“", "Priesterin Amara: „Willkommen in Yumara, Reisender. Die Sonne hat dich zu uns geschickt – oder das Schicksal.“"],
  },
  {
    id: "story18", chapter: 6, chapterTitle: "Kapitel 6 · Die Dschungelinsel", giver: "Priesterin Amara", region: "Tempelruinen von Yumara", x: 200, z: 240, recommendedLevel: 25,
    title: "Die Wächter sind erwacht", desc: "Die Tempelwächter der Ruinen greifen jeden an, der sich nähert. Besiege 6 von ihnen westlich von Yumara, damit wir den Sonnentempel betreten können.",
    kind: "kill", target: "tempelwaechter", count: 6, xp: 960, gold: 800, tokens: 130, item: "jade", itemCount: 2,
    dialogue: ["Amara: „Sie waren einst unsere Beschützer. Jetzt hören sie auf eine Stimme aus dem Tempelinneren.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story18a", chapter: 6, chapterTitle: "Kapitel 6 · Die Dschungelinsel", giver: "Priesterin Amara", region: "Yumara", x: 235, z: 258, recommendedLevel: 25,
    title: "Jaguare vor den Toren", desc: "Dschungeljaguare jagen unsere Sammler südlich der Stadt. Erlege 6 von ihnen, bevor du den Sonnentempel betrittst (Level 26).",
    kind: "kill", target: "jaguar", count: 6, xp: 900, gold: 540, tokens: 80,
    dialogue: ["Amara: „Die Sonne prüft dich, bevor sie dich in ihren Tempel lässt.“"],
  },
  {
    id: "story18b", chapter: 6, chapterTitle: "Kapitel 6 · Die Dschungelinsel", giver: "Händler Tavo", region: "Yumara", x: 204, z: 232, recommendedLevel: 25,
    title: "Jade aus den Ruinen", desc: "Sammle 5× Yumara-Jade an den Jadesteinen bei den Tempelruinen (Taste E). Vorsicht vor den Tempelwächtern!",
    kind: "gather", target: "jade", count: 5, xp: 880, gold: 560,
    dialogue: ["Tavo: „Jade, Kakao, Orchideen – Yumara macht reich, wer mutig ist!“"],
  },
  {
    id: "story19", chapter: 6, chapterTitle: "Kapitel 6 · Die Dschungelinsel", giver: "Priesterin Amara", region: "Sonnentempel von Yumara", x: 196, z: 252, recommendedLevel: 26,
    title: "Tiefen des Sonnentempels", desc: "Betritt die Expedition „Sonnentempel von Yumara“ in den Tempelruinen und besiege den Hohepriester der Sonne. Die Stimme aus der Tiefe muss verstummen.",
    kind: "dungeon", target: "sonnentempel", count: 1, xp: 1320, gold: 1100, tokens: 180, gearQuality: 0.7, item: "tempelrelikt", itemCount: 1,
    dialogue: ["Amara: „Im Tempel brennt ein Feuer, das nie erlischt. Bring es zum Schweigen – oder es frisst die ganze Insel.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story19a", chapter: 6, chapterTitle: "Kapitel 6 · Die Dschungelinsel", giver: "Priesterin Amara", region: "Tempelruinen von Yumara", x: 206, z: 252, recommendedLevel: 27,
    title: "Hauptmann der Tempelwächter", desc: "Der Hauptmann der Tempelwächter versperrt den Weg zur Sonnenarena. Besiege 6 Tempelwächter, bevor du dich dem Sonnenjaguar stellst.",
    kind: "kill", target: "tempelwaechter", count: 6, xp: 1050, gold: 650, tokens: 100, gearQuality: 0.6,
    dialogue: ["Amara: „Er trägt die Sonnenscheibe und den Zorn der alten Götter.“"],
  },
  {
    id: "story20", chapter: 6, chapterTitle: "Kapitel 6 · Die Dschungelinsel", giver: "Priesterin Amara", region: "Sonnenarena von Yumara", x: 278, z: 262, recommendedLevel: 28,
    title: "Finale: Der Sonnenjaguar", desc: "Der Sonnenjaguar, Weltboss der Dschungelinsel, ist aus der Arena im Südosten erwacht. Stelle dich ihm – Warnzonen und Phasen erwarten dich!",
    kind: "boss", target: "sonnenjaguar", count: 1, xp: 2520, gold: 2400, tokens: 380, gearQuality: 0.95, item: "sonnenscheibe", itemCount: 1, rewardTitle: "Kind der Sonne",
    dialogue: ["Amara: „Er trägt die Sonnenscheibe und den Zorn der alten Götter. Yumara zählt auf dich, Held von Auralis.“"],
  },
  // ── Stufe 13: Kapitel 7 · Krieg der Fraktionen ───────────────────────────
  {
    id: "story21", chapter: 7, chapterTitle: "Kapitel 7 · Krieg der Fraktionen", giver: "Hauptmannin Mara", region: "Festung Sturmwacht", x: 88, z: 14, recommendedLevel: 29,
    title: "Kriegsrat in Grauwacht", desc: "Die drei Fraktionen rüsten zum Krieg um die Festung Sturmwacht. Sprich mit Mara in Grauwacht und nimm am Kriegsrat teil.",
    kind: "visit", target: "stadt", count: 1, xp: 1080, gold: 900, tokens: 150,
    dialogue: ["Mara: „Sonnenbund, Nachtwacht, Sturmklinge – alle wollen die Festung. Wenn wir nicht handeln, brennt Auralis.“", "Ylva: „Die Leere schweigt. Jetzt sprechen die Banner der Menschen.“"],
  },
  {
    id: "story22", chapter: 7, chapterTitle: "Kapitel 7 · Krieg der Fraktionen", giver: "Hauptmannin Mara", region: "Festung Sturmwacht", x: 88, z: 14, recommendedLevel: 30,
    title: "Banner im Wind", desc: "Beweise dich im PvP für deine Fraktion: Gewinne 3 PvP-Kämpfe (Arena, Duell, Außenposten-Rush oder Krieg – Gegner simuliert).",
    kind: "pvp", target: "any", count: 3, xp: 1560, gold: 1300, tokens: 220, item: "ehrenmarke", itemCount: 10,
    dialogue: ["Mara: „Die Arena entscheidet, wessen Banner über Sturmwacht weht. Zeig ihnen, wer du bist.“"],
  },
  {
    id: "story23", chapter: 7, chapterTitle: "Kapitel 7 · Krieg der Fraktionen", giver: "Festungshauptmann Brann", region: "Festung Sturmwacht", x: 88, z: 14, recommendedLevel: 31,
    title: "Belagerung von Sturmwacht", desc: "Der Krieg beginnt: Erkläre im Fraktions-Menü (PvP & Krieg) den Krieg oder starte den Gebietskrieg und erobere die Festung Sturmwacht für deine Fraktion (Verteidiger simuliert).",
    kind: "pvp", target: "any", count: 1, xp: 1920, gold: 1800, tokens: 300, item: "kriegssiegel", itemCount: 1,
    dialogue: ["Brann: „Katapulte bereit, Rammbock vor dem Tor. Heute entscheidet sich der Krieg der Fraktionen!“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story23a", chapter: 7, chapterTitle: "Kapitel 7 · Krieg der Fraktionen", giver: "Festungshauptmann Brann", region: "Festung Sturmwacht", x: 88, z: 14, recommendedLevel: 32,
    title: "Material für die Belagerung", desc: "Brann braucht Holz für Katapulte und Palisaden: Sammle 16× Grünholz oder Hartholz, bevor du dich ans Herz der Leere wagst.",
    kind: "gather", target: "holz", count: 16, xp: 1300, gold: 800, tokens: 120,
    dialogue: ["Brann: „Katapulte bereit, Rammbock vor dem Tor. Heute entscheidet sich der Krieg!“"],
  },
  {
    id: "story24", chapter: 7, chapterTitle: "Kapitel 7 · Krieg der Fraktionen", giver: "Seherin Ylva", region: "Ruinen von Karath", x: -84, z: -84, recommendedLevel: 33,
    title: "Finale: Das Herz der Leere", desc: "Unter Karath schlägt noch immer das Herz der Leere – eine mutierte Expedition ist der einzige Weg hinein. Schließe 1 mutierte Expedition ab (Endgame-Fenster, Taste N).",
    kind: "dungeon", target: "mutiert", count: 1, xp: 3120, gold: 3200, tokens: 450, gearQuality: 0.95, item: "leerenessenz", itemCount: 2, rewardTitle: "Herzbezwinger",
    dialogue: ["Ylva: „Malachar ist fort, doch sein Herz schlägt weiter. Nur die Mutation öffnet den Weg – und nur du kannst ihn gehen.“"],
  },
  // ── Stufe 15: Kapitel 8 · Das Tor von Auralis (Finale der Browser-Stufen) ──
  {
    id: "story25", chapter: 8, chapterTitle: "Kapitel 8 · Das Tor von Auralis", giver: "Seherin Ylva", region: "Grauwacht", x: 0, z: 72, recommendedLevel: 35,
    title: "Nach dem Krieg", desc: "Der Krieg der Fraktionen ist entschieden, das Herz der Leere verstummt. Doch Ylva sieht ein neues Zeichen: ein Tor aus Licht über Grauwacht. Sprich mit Hauptmannin Mara in Grauwacht.",
    kind: "visit", target: "stadt", count: 1, xp: 1440, gold: 1200, tokens: 200,
    dialogue: ["Ylva: „Die Leere schweigt, der Krieg ruht – und über Grauwacht öffnet sich ein Tor, das es nicht geben dürfte.“", "Mara: „Kein Feind, keine Armee. Nur Licht. Und alle drei Fraktionen schauen zu dir.“"],
  },
  {
    id: "story26", chapter: 8, chapterTitle: "Kapitel 8 · Das Tor von Auralis", giver: "Hauptmannin Mara", region: "Auralis", x: 34, z: -118, recommendedLevel: 37,
    title: "Die Wächter des Tors", desc: "Aus dem Tor treten uralte Wächter, die jeden Herausforderer prüfen. Besiege 2 Weltbosse (Standorte auf der Weltkarte, Taste M) und beweise, dass Auralis bereit ist.",
    kind: "boss", target: "any", count: 2, xp: 3120, gold: 2800, tokens: 400, item: "leerenessenz", itemCount: 2,
    dialogue: ["Mara: „Die Wächter wollen keinen Krieg. Sie wollen einen Beweis. Gib ihn ihnen.“"],
  },
  {
    id: "story27", chapter: 8, chapterTitle: "Kapitel 8 · Das Tor von Auralis", giver: "Seherin Ylva", region: "Ruinen von Karath", x: -84, z: -84, recommendedLevel: 39,
    title: "Der letzte Abstieg", desc: "Unter Karath liegt der Schlüssel des Tors. Schließe 2 Expeditionen ab (beliebige Dungeons, Taste L) und bringe die Splitter des Siegels zurück.",
    kind: "dungeon", target: "any", count: 2, xp: 3480, gold: 3200, tokens: 450, item: "umbralsplitter", itemCount: 40,
    dialogue: ["Ylva: „Karath hat uns die Leere gebracht. Karath wird uns auch den Weg hinaus zeigen.“"],
  },
  // Stufe 43: Zwischenquests – erst im Gebiet leveln, dann Dungeon/Boss.
  {
    id: "story27a", chapter: 8, chapterTitle: "Kapitel 8 · Das Tor von Auralis", giver: "Hauptmannin Mara", region: "Grauwacht", x: 0, z: 72, recommendedLevel: 40,
    title: "Die letzten Wächter", desc: "Bevor du durch das Tor trittst: Besiege 1 Weltboss als letzten Beweis vor den Wächtern (Standorte auf der Weltkarte, Taste M).",
    kind: "boss", target: "any", count: 1, xp: 2600, gold: 1800, tokens: 250, gearQuality: 0.8,
    dialogue: ["Mara: „Ganz Auralis steht hinter dir. Geh voran.“"],
  },
  {
    id: "story28", chapter: 8, chapterTitle: "Kapitel 8 · Das Tor von Auralis", giver: "Seherin Ylva", region: "Grauwacht", x: 0, z: 72, recommendedLevel: 40,
    title: "Finale: Das Tor von Auralis", desc: "Das Tor steht offen. Gewinne 3 PvP-Kämpfe (Arena, Duell oder Krieg – Gegner simuliert) als letzter Beweis vor den Wächtern und tritt hindurch: Auralis wartet auf seine nächste Welt.",
    kind: "pvp", target: "any", count: 3, xp: 5400, gold: 6000, tokens: 700, gearQuality: 0.98, item: "leerenessenz", itemCount: 3, rewardTitle: "Torwächter von Auralis",
    dialogue: ["Ylva: „Du hast die Stimme der Leere zum Schweigen gebracht, den Krieg beendet und das Tor geöffnet. Was dahinter liegt, Held, wird größer sein als alles bisher.“", "Mara: „Grauwacht, Sturmhafen, Yumara – ganz Auralis steht hinter dir. Geh voran.“"],
  },
];

/** Tages- und Wochenaufträge (wiederholbar). */
export const STORY_QUESTS: StoryQuestDef[] = scaleXZ(STORY_QUESTS_RAW);
/** Tages- und Wochenaufträge (wiederholbar). */
export const CONTRACTS: (ObjectiveDef & { period: "daily" | "weekly" })[] = [
  { id: "daily_hunt", period: "daily", title: "Tagesjagd", desc: "Besiege heute 12 Gegner.", kind: "kill", target: "any", count: 12, xp: 180, gold: 110, tokens: 25 },
  { id: "daily_gather", period: "daily", title: "Tägliche Ernte", desc: "Sammle heute 14 Rohstoffe.", kind: "gather", target: "any", count: 14, xp: 155, gold: 95 },
  { id: "daily_craft", period: "daily", title: "Handwerk des Tages", desc: "Stelle heute 6 Gegenstände her.", kind: "craft", target: "any", count: 6, xp: 170, gold: 100 },
  { id: "weekly_dungeon", period: "weekly", title: "Expeditions-Woche", desc: "Schließe diese Woche 3 Expeditionen ab.", kind: "dungeon", target: "any", count: 3, xp: 720, gold: 550, item: "umbralsplitter", itemCount: 24 },
  { id: "weekly_boss", period: "weekly", title: "Weltboss-Woche", desc: "Besiege diese Woche 2 Weltbosse.", kind: "boss", target: "any", count: 2, xp: 840, gold: 650, tokens: 140 },
  { id: "weekly_pvp", period: "weekly", title: "Kriegswoche", desc: "Gewinne diese Woche 5 PvP-Kämpfe (simulierte Gegner).", kind: "pvp", target: "any", count: 5, xp: 660, gold: 500, tokens: 160 },
  // Stufe 8: Jagd- und Sammelaufträge für die neuen Regionen
  { id: "daily_hunt_wolves", period: "daily", title: "Jagdauftrag: Wölfe", desc: "Erlege heute 5 Wölfe – jede Wolfsart in Auralis zählt (Grau-, Frost-, Hügel- und Glutwölfe).", kind: "kill", target: "wolf", count: 5, xp: 190, gold: 130, tokens: 25 },
  { id: "daily_harvest", period: "daily", title: "Sammelauftrag: Ernte", desc: "Sammle heute 8× Trauben, Honig oder Kräuter in Rebenhain und der Wildnis.", kind: "gather", target: "trauben", count: 8, xp: 180, gold: 140, item: "wein", itemCount: 1 },
  { id: "weekly_obsidian", period: "weekly", title: "Sammelauftrag: Obsidian", desc: "Baue diese Woche 8× Obsidian in den Aschenlanden ab.", kind: "gather", target: "obsidian", count: 8, xp: 660, gold: 520, tokens: 90 },
  { id: "weekly_glutjagd", period: "weekly", title: "Jagdauftrag: Glutkult", desc: "Besiege diese Woche 6 Glutkultisten oder Aschenskelette in den Aschenlanden.", kind: "kill", target: "glutkultist", count: 6, xp: 720, gold: 560, item: "schwefel", itemCount: 4 },
  // Stufe 11: Dschungelinsel Yumara
  { id: "daily_dschungel", period: "daily", title: "Sammelauftrag: Dschungelernte", desc: "Ernte heute 6× Bananen an den Stauden der Dschungelinsel Yumara (Schiff ab Salzhafen).", kind: "gather", target: "banane", count: 6, xp: 230, gold: 190, item: "kakao", itemCount: 2 },
  { id: "weekly_tempeljagd", period: "weekly", title: "Jagdauftrag: Tempelwächter", desc: "Besiege diese Woche 8 Tempelwächter oder Jaguare auf der Dschungelinsel Yumara.", kind: "kill", target: "tempelwaechter", count: 8, xp: 900, gold: 720, item: "jade", itemCount: 2 },
];

/** Wöchentliche Endgame-Herausforderungen. */
export const WEEKLY_CHALLENGES: ObjectiveDef[] = [
  { id: "wc_mutated", title: "Mutation meistern", desc: "Schließe 1 mutierte Expedition ab (Endgame-Fenster / Dungeonfinder).", kind: "dungeon", target: "mutiert", count: 1, xp: 900, gold: 700, item: "umbralsplitter", itemCount: 35 },
  { id: "wc_elite", title: "Elite-Jagd", desc: "Besiege 6 Elitegegner in Elitegebieten und Expeditionen.", kind: "kill", target: "elite", count: 6, xp: 600, gold: 450, item: "umbralsplitter", itemCount: 18 },
  { id: "wc_weltevent", title: "Held der Wege", desc: "Schließe 1 Welt-Event ab (Karawane, Invasion, Angel-Turnier, Handwerks-Fest oder Saison-Event).", kind: "kill", target: "weltevent", count: 1, xp: 660, gold: 520, item: "umbralsplitter", itemCount: 20 },
  { id: "wc_faction", title: "Für die Fraktion", desc: "Gewinne 4 PvP-Kämpfe für deine Fraktion (simuliert).", kind: "pvp", target: "any", count: 4, xp: 540, gold: 420, tokens: 150 },
  // Stufe 13
  { id: "wc_arena", title: "Arena-Woche", desc: "Gewinne diese Woche 3 PvP-Kämpfe in Arena, Duell oder Rush (simulierte Gegner).", kind: "pvp", target: "any", count: 3, xp: 720, gold: 600, tokens: 160, item: "ehrenmarke", itemCount: 12 },
  { id: "wc_raid", title: "Raid-Woche", desc: "Schließe diese Woche 1 Raid ab (Thron der Leere oder Sturmthron, Gruppe simuliert).", kind: "raid", target: "any", count: 1, xp: 1200, gold: 1200, item: "umbralsplitter", itemCount: 60 },
];

export interface MutationDef {
  id: string;
  name: string;
  desc: string;
  hpMult: number;
  dmgMult: number;
  color: string;
}

export const MUTATIONS: MutationDef[] = [
  { id: "frostbrand", name: "Frostbrand", desc: "Gegner haben +90 % Leben und verlangsamen dich mit ihren Treffern (Frost).", hpMult: 1.9, dmgMult: 1.35, color: "#81d4fa" },
  { id: "leerenfluch", name: "Leerenfluch", desc: "Gegner haben +75 % Leben, +55 % Schaden und wirken öfter Zauber.", hpMult: 1.75, dmgMult: 1.55, color: "#ba68c8" },
  { id: "blutmond", name: "Blutmond", desc: "Gegner haben +110 % Leben und verursachen Blutungen.", hpMult: 2.1, dmgMult: 1.3, color: "#ef5350" },
  { id: "sturmwut", name: "Sturmwut", desc: "Gegner sind schneller, haben +80 % Leben und +45 % Schaden.", hpMult: 1.8, dmgMult: 1.45, color: "#ffb74d" },
];

export function currentMutation(now = new Date()): MutationDef {
  const week = Math.floor(now.getTime() / (7 * 24 * 3600 * 1000));
  return MUTATIONS[Math.abs(week) % MUTATIONS.length] ?? MUTATIONS[0]!;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  metric: string;
  target: number;
  gold: number;
  title?: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "ach_level10", name: "Aufsteiger", desc: "Erreiche Level 10.", metric: "level", target: 10, gold: 200 },
  { id: "ach_level25", name: "Held von Auralis", desc: "Erreiche Level 25.", metric: "level", target: 25, gold: 800, title: "Held von Auralis" },
  { id: "ach_kills100", name: "Monsterjäger", desc: "Besiege 100 Gegner.", metric: "kills", target: 100, gold: 300 },
  { id: "ach_kills500", name: "Schrecken der Wildnis", desc: "Besiege 500 Gegner.", metric: "kills", target: 500, gold: 1200, title: "Schrecken der Wildnis" },
  { id: "ach_dungeon5", name: "Expeditions-Veteran", desc: "Schließe 5 Expeditionen ab.", metric: "dungeons", target: 5, gold: 500 },
  { id: "ach_mutated1", name: "Mutations-Meister", desc: "Schließe 1 mutierte Expedition ab.", metric: "mutated", target: 1, gold: 700, title: "Mutations-Meister" },
  { id: "ach_boss5", name: "Weltboss-Bezwinger", desc: "Besiege 5 Weltbosse.", metric: "bosses", target: 5, gold: 900, title: "Weltboss-Bezwinger" },
  { id: "ach_pvp10", name: "Duellant", desc: "Gewinne 10 PvP-Kämpfe (simuliert).", metric: "pvp", target: 10, gold: 600 },
  { id: "ach_craft100", name: "Meisterhandwerker", desc: "Stelle 100 Gegenstände her.", metric: "crafted", target: 100, gold: 700, title: "Meisterhandwerker" },
  { id: "ach_gather250", name: "Sammler", desc: "Sammle 250 Rohstoffe.", metric: "gathered", target: 250, gold: 600 },
  { id: "ach_story", name: "Die Stimme verstummt", desc: "Besiege Malachar, den Leerenkönig (Hauptgeschichte).", metric: "finale", target: 1, gold: 2000, title: "Bezwinger der Leere" },
  { id: "ach_gear400", name: "Gut gerüstet", desc: "Erreiche Ausrüstungswert 400.", metric: "gearscore", target: 400, gold: 800 },
  { id: "ach_faction", name: "Kriegsfürst", desc: "Erreiche den höchsten Fraktionsrang.", metric: "factionrank", target: 5, gold: 1500, title: "Kriegsfürst" },
  { id: "ach_guildwar", name: "Gildenkrieger", desc: "Gewinne 1 Gildenkrieg (simulierte Gilde).", metric: "guildwars", target: 1, gold: 600 },
  { id: "ach_mount", name: "Beritten", desc: "Kaufe dein erstes Reittier im Stall (Grauwacht oder Salzhafen).", metric: "mounts", target: 1, gold: 250 },
  { id: "ach_events5", name: "Retter der Außenposten", desc: "Schließe 5 dynamische Welt-Events ab.", metric: "events", target: 5, gold: 900, title: "Retter der Außenposten" },
  { id: "ach_raid1", name: "Raid-Pionier", desc: "Schließe den Raid „Thron der Leere“ 1× ab (simulierte Raidgruppe).", metric: "raids", target: 1, gold: 1500, title: "Thronstürmer" },
  { id: "ach_raid5", name: "Leerenbezwinger", desc: "Schließe den Raid „Thron der Leere“ 5× ab.", metric: "raids", target: 5, gold: 3000, title: "Leerenbezwinger" },
  { id: "ach_fish50", name: "Petri Heil", desc: "Fange 50 Fische.", metric: "fishcatches", target: 50, gold: 400 },
  { id: "ach_fishspecies", name: "Fischkenner", desc: "Fange 8 verschiedene Fischarten.", metric: "fishspecies", target: 8, gold: 800, title: "Fischkenner" },
  { id: "ach_fishlvl50", name: "Meisterangler", desc: "Erreiche Angel-Level 50.", metric: "fishlevel", target: 50, gold: 1500, title: "Meisterangler" },
  // Stufe 8: neue Regionen, Schätze, Aussichtspunkte, Sets
  { id: "ach_pyrothar", name: "Herz des Vulkans", desc: "Besiege Pyrothar, den Weltboss der Aschenlande.", metric: "pyrothar", target: 1, gold: 1800, title: "Bezwinger des Vulkans" },
  { id: "ach_treasure3", name: "Schatzjäger", desc: "Öffne 3 versteckte Schatztruhen (Schatzkarten von Elitegegnern und Bossen).", metric: "treasures", target: 3, gold: 900, title: "Schatzjäger" },
  { id: "ach_treasure6", name: "Meister der Karten", desc: "Öffne alle 8 Schatztruhen von Auralis.", metric: "treasures", target: 8, gold: 2500, title: "Meister der Karten" },
  { id: "ach_views4", name: "Weitblick", desc: "Entdecke 4 Aussichtspunkte in Auralis.", metric: "viewpoints", target: 4, gold: 700 },
  { id: "ach_views8", name: "Kenner aller Horizonte", desc: "Entdecke alle 10 Aussichtspunkte.", metric: "viewpoints", target: 10, gold: 1600, title: "Kenner aller Horizonte" },
  { id: "ach_stars6", name: "Sternensammler", desc: "Sammle 6 verborgene Sternensteine.", metric: "starstones", target: 6, gold: 800 },
  { id: "ach_stars12", name: "Hüter der Sterne", desc: "Sammle alle 16 Sternensteine.", metric: "starstones", target: 16, gold: 2000, title: "Hüter der Sterne" },
  { id: "ach_sidequests", name: "Freund der Regionen", desc: "Schließe 8 Nebenquests der Regions-Reihen ab.", metric: "sidequests", target: 8, gold: 1000, title: "Freund der Regionen" },
  { id: "ach_set4", name: "Set-Meister", desc: "Trage 4 Teile eines Ausrüstungs-Sets gleichzeitig.", metric: "setpieces", target: 4, gold: 1200, title: "Set-Meister" },
  // Stufe 9
  { id: "ach_glutkammer", name: "Tief im Vulkan", desc: "Schließe die Glutkammer in den Aschenlanden ab.", metric: "dungeon:glutkammer", target: 1, gold: 1600, title: "Glutbezwinger" },
  { id: "ach_weinkeller", name: "Keller der Ahnen", desc: "Schließe die Weinkeller-Katakomben unter Rebenhain ab.", metric: "dungeon:weinkeller", target: 1, gold: 1200, title: "Kellerwächter" },
  { id: "ach_sturmthron", name: "Sturmthron-Stürmer", desc: "Schließe den Raid „Sturmthron von Veyra“ ab (simulierte Raidgruppe).", metric: "raid:sturmthron", target: 1, gold: 2200, title: "Sturmbezwinger" },
  { id: "ach_guildhall", name: "Zuhause der Gilde", desc: "Betritt die Gildenhalle in Grauwacht.", metric: "guildhall", target: 1, gold: 400 },
  { id: "ach_guildevent", name: "Bannerträger", desc: "Hole 3 Gildenhallen-Event-Belohnungen ab.", metric: "guildevents", target: 3, gold: 1000, title: "Bannerträger" },
  { id: "ach_escort", name: "Karawanenwächter", desc: "Bringe 1 Karawane sicher ans Ziel.", metric: "event:eskorte", target: 1, gold: 900, title: "Karawanenwächter" },
  { id: "ach_fishingcup", name: "Turnierangler", desc: "Gewinne 1 Angel-Turnier.", metric: "event:angelturnier", target: 1, gold: 900, title: "Turnierangler" },
  { id: "ach_craftfest", name: "Festhandwerker", desc: "Schließe 1 Handwerks-Fest ab.", metric: "event:handwerksfest", target: 1, gold: 900, title: "Festhandwerker" },
  { id: "ach_setcomplete", name: "Vollständig gerüstet", desc: "Besitze alle 5 Teile eines Ausrüstungs-Sets.", metric: "setcomplete", target: 1, gold: 1800, title: "Set-Vollender" },
  { id: "ach_mastery", name: "Meister seines Fachs", desc: "Hole 3 Berufs-Meisterschaftsbelohnungen ab.", metric: "masteries", target: 3, gold: 1200, title: "Meister seines Fachs" },
  { id: "ach_collection", name: "Sammler von Auralis", desc: "Hole 3 Sammlungsbelohnungen ab (Fische, Schätze, Aussichtspunkte, Sternensteine).", metric: "collections", target: 3, gold: 1200, title: "Sammler von Auralis" },
  // Stufe 10
  { id: "ach_level40", name: "Legende von Auralis", desc: "Erreiche Level 40.", metric: "level", target: 40, gold: 2500, title: "Legende von Auralis" },
  { id: "ach_kills1000", name: "Albtraum der Wildnis", desc: "Besiege 1000 Gegner.", metric: "kills", target: 1000, gold: 3000, title: "Albtraum der Wildnis" },
  { id: "ach_island", name: "Seefahrer", desc: "Segle mit dem Schiff von Salzhafen zur Pirateninsel Sturmhafen.", metric: "shiptrips", target: 1, gold: 800, title: "Seefahrer" },
  { id: "ach_kraken", name: "Krakenbezwinger", desc: "Besiege den Krakenkapitän, den Weltboss der Pirateninsel.", metric: "kraken", target: 1, gold: 2500, title: "Krakenbezwinger" },
  { id: "ach_pirates25", name: "Piratenjäger", desc: "Besiege 25 Piraten in Sturmhafen.", metric: "pirates", target: 25, gold: 1500, title: "Piratenjäger" },
  { id: "ach_companion", name: "Tierfreund", desc: "Adoptiere deinen ersten Begleiter (Menü → Begleiter).", metric: "companions", target: 1, gold: 500 },
  { id: "ach_companion3", name: "Rudel-Anführer", desc: "Besitze 3 Begleiter.", metric: "companions", target: 3, gold: 1500, title: "Rudel-Anführer" },
  { id: "ach_companionlvl", name: "Beste Freunde", desc: "Bringe einen Begleiter auf Level 10.", metric: "companionlevel", target: 10, gold: 1800, title: "Beste Freunde" },
  { id: "ach_guildrank", name: "Gildenoffizier", desc: "Erreiche Gildenrang 3 (Gildenoffizier) über Gildenquests und Events.", metric: "guildrank", target: 3, gold: 1600, title: "Gildenoffizier" },
  { id: "ach_watchlist", name: "Marktkenner", desc: "Setze 3 Waren auf deine Markt-Merkliste.", metric: "watchlist", target: 3, gold: 600, title: "Marktkenner" },
  { id: "ach_decor", name: "Innenarchitekt", desc: "Platziere 10 Möbel- oder Deko-Stücke in deinem Haus.", metric: "decor", target: 10, gold: 1200, title: "Innenarchitekt" },
  // Stufe 11
  { id: "ach_jungle", name: "Dschungelforscher", desc: "Segle mit dem Schiff von Salzhafen zur Dschungelinsel Yumara.", metric: "jungle", target: 1, gold: 900, title: "Dschungelforscher" },
  { id: "ach_sonnenjaguar", name: "Kind der Sonne", desc: "Besiege den Sonnenjaguar, den Weltboss der Dschungelinsel.", metric: "sonnenjaguar", target: 1, gold: 2800, title: "Kind der Sonne" },
  { id: "ach_sonnentempel", name: "Tiefen des Tempels", desc: "Schließe die Expedition „Sonnentempel von Yumara“ ab.", metric: "dungeon:sonnentempel", target: 1, gold: 2000, title: "Tempelwächter" },
  { id: "ach_mounts4", name: "Stallmeister", desc: "Besitze 4 verschiedene Reittiere (Pferde, Eber, Hirsch, Wolf, Panther).", metric: "mounts", target: 4, gold: 1200, title: "Stallmeister" },
  { id: "ach_race1", name: "Rennreiter", desc: "Schließe 1 Reitrennen ab (Menü → Reittiere).", metric: "races", target: 1, gold: 600 },
  { id: "ach_race5", name: "Champion der Wege", desc: "Schließe 5 Reitrennen ab.", metric: "races", target: 5, gold: 1800, title: "Champion der Wege" },
  { id: "ach_profquests", name: "Meister aller Hände", desc: "Schließe 5 Berufs-Meisterquests ab (Questlog → Aufträge).", metric: "profquests", target: 5, gold: 1600, title: "Meister aller Hände" },
  // Stufe 13
  { id: "ach_arena10", name: "Arena-Kämpfer", desc: "Gewinne 10 Arena-Kämpfe (1v1/3v3/5v5, simuliert).", metric: "arenawins", target: 10, gold: 1800, title: "Arena-Kämpfer" },
  { id: "ach_bounty5", name: "Kopfgeldjäger", desc: "Schließe 5 Kopfgelder auf geflaggte Rivalen ab (simuliert).", metric: "bounties", target: 5, gold: 2000, title: "Kopfgeldjäger" },
  { id: "ach_tournament", name: "Turnier-Champion", desc: "Gewinne ein Duell-Turnier (4 Runden, simulierte Gegner).", metric: "tournaments", target: 1, gold: 2500, title: "Turnier-Champion" },
  { id: "ach_siege", name: "Belagerungsmeister", desc: "Gewinne 3 Gebietskriege um die Festung Sturmwacht.", metric: "sieges", target: 3, gold: 2400, title: "Belagerungsmeister" },
  { id: "ach_fortress", name: "Hüter der Zitadelle", desc: "Baue die Festung Sturmwacht zur Zitadelle aus (Stufe 3).", metric: "fortress", target: 3, gold: 3500, title: "Hüter der Zitadelle" },
  { id: "ach_mutation3", name: "Mutations-Legende", desc: "Schließe eine mutierte Expedition auf Stufe 3 ab (3 Affixe).", metric: "mutationtier", target: 3, gold: 3000, title: "Mutations-Legende" },
  { id: "ach_legendary", name: "Legendärer Waffenträger", desc: "Vollende 1 legendäre Waffenquest (Endgame-Fenster).", metric: "legendary", target: 1, gold: 3000, title: "Legendärer Waffenträger" },
  // Stufe 15: Abschluss der Browser-Stufen
  { id: "ach_level50", name: "Meister von Auralis", desc: "Erreiche Level 50 – ab hier droppen legendäre Sachen.", metric: "level", target: 50, gold: 4000, title: "Meister von Auralis" },
  { id: "ach_level60", name: "Vollendeter Held", desc: "Erreiche Level 60, die Levelgrenze von Auralis.", metric: "level", target: 60, gold: 8000, title: "Vollendeter Held" },
  { id: "ach_story8", name: "Torwächter von Auralis", desc: "Schließe Story-Kapitel 8 „Das Tor von Auralis“ ab (Finale der Browser-Stufen).", metric: "story8", target: 4, gold: 5000, title: "Torwächter von Auralis" },
  { id: "ach_storyall", name: "Chronist von Auralis", desc: "Schließe alle 28 Hauptstory-Quests (Kapitel 1–8) ab.", metric: "storyall", target: 28, gold: 6000, title: "Chronist von Auralis" },
  { id: "ach_achievements25", name: "Erfolgsjäger", desc: "Hole 25 Erfolge ab.", metric: "achievements", target: 25, gold: 2500, title: "Erfolgsjäger" },
  { id: "ach_achievements50", name: "Legende der Chronik", desc: "Hole 50 Erfolge ab.", metric: "achievements", target: 50, gold: 6000, title: "Legende der Chronik" },
  { id: "ach_kills2500", name: "Sturm von Auralis", desc: "Besiege 2500 Gegner.", metric: "kills", target: 2500, gold: 5000, title: "Sturm von Auralis" },
  { id: "ach_dungeon25", name: "Tiefenbezwinger", desc: "Schließe 25 Expeditionen ab.", metric: "dungeons", target: 25, gold: 4000, title: "Tiefenbezwinger" },
];

export function achievementValue(s: GameState, metric: string): number {
  if (metric.startsWith("dungeon:")) return s.dungeonClearsById?.[metric.slice(8)] ?? 0;
  if (metric.startsWith("raid:")) return s.raidClearsById?.[metric.slice(5)] ?? 0;
  if (metric.startsWith("event:")) return s.worldEventClearsById?.[metric.slice(6)] ?? 0;
  switch (metric) {
    case "level": return s.level;
    case "kills": return s.kills;
    case "dungeons": return s.dungeonClears;
    case "mutated": return s.mutatedClears;
    case "bosses": return s.bossKills;
    case "pvp": return s.pvpKills;
    case "crafted": return s.crafted;
    case "gathered": return s.gathered;
    case "finale": return s.storyFinaleKills;
    case "gearscore": return gearScore(s);
    case "factionrank": return s.factionRankLevel;
    case "guildwars": return s.guildWarWins;
    case "mounts": return s.ownedMounts?.length ?? 0;
    case "events": return s.eventsCompleted ?? 0;
    case "raids": return s.raidClears ?? 0;
    case "fishcatches": return s.fishingCatches ?? 0;
    case "fishspecies": return Object.keys(s.fishingSpecies ?? {}).length;
    case "fishlevel": return fishingLevelFromXp(s.fishingXp ?? 0).level;
    case "pyrothar": return s.worldBossKills?.["pyrothar"] ?? 0;
    case "treasures": return s.treasuresDug?.length ?? 0;
    case "viewpoints": return s.viewpointsFound?.length ?? 0;
    case "starstones": return s.starstonesFound?.length ?? 0;
    case "sidequests": return Object.values(s.sideQuestProgress ?? {}).filter((q) => q.claimed).length;
    case "setpieces": return Math.max(0, ...activeSetBonuses(s).map((b) => b.pieces));
    case "guildhall": return s.guildHallVisits ?? 0;
    case "guildevents": return s.guildEventsDone ?? 0;
    case "setcomplete": return GEAR_SETS.filter((set) => setProgress(s, set.id).complete).length;
    case "masteries": return s.professionMasteryClaimed?.length ?? 0;
    case "collections": return s.collectionRewardsClaimed?.length ?? 0;
    case "shiptrips": return s.shipTrips ?? 0;
    case "kraken": return s.worldBossKills?.["kraken"] ?? 0;
    case "pirates": return s.worldBossKills?.["piratenBesiegt"] ?? 0;
    case "companions": return s.ownedCompanions?.length ?? 0;
    case "companionlevel": return Math.max(0, ...Object.values(s.companionXp ?? {}).map((xp) => companionLevel(xp)));
    case "guildrank": return guildRank(s).level;
    case "watchlist": return s.marketWatchlist?.length ?? 0;
    case "decor": return s.placedFurniture?.length ?? 0;
    case "jungle": return s.jungleDiscovered ? 1 : 0;
    case "sonnenjaguar": return s.worldBossKills?.["sonnenjaguar"] ?? 0;
    case "races": return s.mountRacesDone ?? 0;
    case "profquests": return s.professionQuestsDone ?? 0;
    case "arenawins": return Object.values(s.arenaStats ?? {}).reduce((a, x) => a + (x?.wins ?? 0), 0);
    case "bounties": return s.bountiesDone ?? 0;
    case "tournaments": return s.tournamentTitles ?? 0;
    case "sieges": return s.siegeWins ?? 0;
    case "fortress": return s.fortressLevel ?? 0;
    case "mutationtier": return s.highestMutationTier ?? 0;
    case "legendary": return s.legendaryQuestsDone ?? 0;
    case "story8":
      return STORY_QUESTS.filter(
        (q) => q.chapter === 8 && s.storyProgress[q.id]?.claimed,
      ).length;
    case "storyall":
      return STORY_QUESTS.filter((q) => s.storyProgress[q.id]?.claimed).length;
    case "achievements": return s.achievementsClaimed?.length ?? 0;
    default: return 0;
  }
}

export interface SeasonEventDef {
  id: string;
  name: string;
  region: string;
  desc: string;
  objectives: ObjectiveDef[];
}

/** Saisonales Ereignis je Jahreszeit; im Winter das Frostfest in der Frostmark. */
export function currentSeasonEvent(now = new Date()): SeasonEventDef {
  const month = now.getMonth() + 1;
  if (month === 12 || month <= 2) {
    return {
      id: "frostfest", name: "❄️ Frostfest", region: "Frostmark",
      desc: "Die Frostmark feiert das Frostfest: Laternen im Schnee, Frostkristall-Jagd und heiße Mahlzeiten am Lager. Schließe die Festziele ab und hole dir die Belohnungen. Als Welt-Event verteidigst du das Frostfest gegen Frostwölfe.",
      objectives: [
        { id: "season_frost_crystals", title: "Kristalle für die Laternen", desc: "Sammle 6 Frostkristalle in der Frostmark.", kind: "gather", target: "frostkristall", count: 6, xp: 360, gold: 300, item: "festmahl", itemCount: 2 },
        { id: "season_frost_wolves", title: "Wölfe vom Fest fernhalten", desc: "Besiege 5 Frostwölfe.", kind: "kill", target: "frostwolf", count: 5, xp: 420, gold: 350, tokens: 60 },
        { id: "season_frost_dungeon", title: "Die Frosthöhle läutern", desc: "Schließe die Frosthöhle ab.", kind: "dungeon", target: "frosthoehle", count: 1, xp: 600, gold: 500, item: "umbralsplitter", itemCount: 20, rewardTitle: "Freund des Frostfests" },
      ],
    };
  }
  if (month <= 5) {
    return {
      id: "bluetenfest", name: "🌸 Blütenfest", region: "Grünwald & Grauwacht",
      desc: "Grauwacht feiert das Blütenfest. Sammle Kräuter, koche für das Fest und halte die Wege sicher. Als Welt-Event läuft das Blüten-Handwerksfest in Rebenhain.",
      objectives: [
        { id: "season_spring_herbs", title: "Blüten sammeln", desc: "Sammle 12 Heilkräuter.", kind: "gather", target: "kraut", count: 12, xp: 300, gold: 260 },
        { id: "season_spring_craft", title: "Festmahl vorbereiten", desc: "Stelle 8 Gegenstände her.", kind: "craft", target: "any", count: 8, xp: 330, gold: 300, item: "festmahl", itemCount: 2 },
        { id: "season_spring_kills", title: "Wege sichern", desc: "Besiege 15 Gegner.", kind: "kill", target: "any", count: 15, xp: 420, gold: 380, rewardTitle: "Freund des Blütenfests" },
      ],
    };
  }
  if (month <= 8) {
    return {
      id: "sonnenwendfest", name: "☀️ Sonnenwendfest", region: "Grauwacht & Sandmeer",
      desc: "Das Sonnenwendfest ehrt den längsten Tag. Duelle, Jagd und Handwerk unter freiem Himmel. Als Welt-Event findet das Sonnenwend-Angelturnier in Salzhafen statt.",
      objectives: [
        { id: "season_summer_pvp", title: "Fest-Duelle", desc: "Gewinne 3 PvP-Kämpfe (simuliert).", kind: "pvp", target: "any", count: 3, xp: 420, gold: 400, tokens: 80 },
        { id: "season_summer_kills", title: "Sommerjagd", desc: "Besiege 18 Gegner.", kind: "kill", target: "any", count: 18, xp: 450, gold: 420 },
        { id: "season_summer_dungeon", title: "Expedition zum Fest", desc: "Schließe 1 Expedition ab.", kind: "dungeon", target: "any", count: 1, xp: 540, gold: 500, rewardTitle: "Freund des Sonnenwendfests" },
      ],
    };
  }
  return {
    id: "erntefest", name: "🍂 Erntefest", region: "Grauwacht & Nebelmoor",
    desc: "Das Erntefest füllt die Lagerhäuser von Grauwacht. Sammeln, Kochen und die Straßen sichern. Als Welt-Event eskortierst du die Erntekarawane von Rebenhain nach Grauwacht.",
    objectives: [
      { id: "season_autumn_gather", title: "Ernte einbringen", desc: "Sammle 20 Rohstoffe.", kind: "gather", target: "any", count: 20, xp: 360, gold: 340 },
      { id: "season_autumn_craft", title: "Vorratskammer", desc: "Stelle 10 Gegenstände her.", kind: "craft", target: "any", count: 10, xp: 390, gold: 380, item: "festmahl", itemCount: 3 },
      { id: "season_autumn_boss", title: "Festwache", desc: "Besiege 1 Weltboss.", kind: "boss", target: "any", count: 1, xp: 660, gold: 600, rewardTitle: "Freund des Erntefests" },
    ],
  };
}

/** Tages-Schlüssel (lokal) und Wochen-Schlüssel (Montag) für Wiederholbares. */
export function dayKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function weekKey(now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = (d.getDay() + 6) % 7; // Montag = 0
  d.setDate(d.getDate() - day);
  return `w-${dayKey(d)}`;
}
export function seasonKey(now = new Date()): string {
  const ev = currentSeasonEvent(now);
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  return `${ev.id}-${year}`;
}


// ─────────────────────────────────────────────────────────────────────────────
// Stufe 8: Nebenquest-Reihen je Region, Schatzkarten, Aussichtspunkte,
// Sternensteine, Wetter & Jahreszeiten
// ─────────────────────────────────────────────────────────────────────────────

export interface SideQuestDef extends ObjectiveDef {
  /** Regions-Reihe (Ketten laufen je Region nacheinander, Regionen parallel). */
  chain: string;
  chainName: string;
  giver: string;
  /** Wegpunkt-Ziel für Minimap/Weltkarte. */
  x: number;
  z: number;
  recommendedLevel: number;
  /** Stufe 41: Levelbereich des Zielgebiets (Gebietsreise). */
  levelMin?: number;
  levelMax?: number;
}

/** Nebenquest-Reihen je Region (Stufe 8). Reihenfolge = Kettenreihenfolge. */
const SIDE_QUESTS_RAW: SideQuestDef[] = [
  // ── Stufe 23: Gebiets-Questfolge durch alle Gebiete (Levelbereiche) ─────
  // Eine Kette von Grauwacht bis Yumara: Jede Quest spielt im aktuellen
  // Gebiet und schickt dich danach ausdrücklich ins nächste. So steht man
  // nie ohne Ziel da und weiß immer, welches Level das nächste Gebiet hat.
  { id: "route1", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Hauptmannin Mara", title: "Gebiet 1 · Grauwacht (Level 1–10)", desc: "Dein Weg durch Auralis beginnt hier: Erlege 8 Grauwölfe im Grünwald westlich von Grauwacht. Mache danach erst die übrigen Quests in diesem Gebiet (Questlog J → Regionen), bis du das Level fürs nächste Gebiet hast. Dann schickt dich Mara weiter nach Salzhafen & Rebenhain (Level 8–12) – dort wartet Hafenmeisterin Runa mit dem nächsten !.", kind: "kill", target: "wolf", count: 8, xp: 110, gold: 140, x: -72, z: 6, recommendedLevel: 2 },
  { id: "route2", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Hafenmeisterin Runa", title: "Gebiet 2 · Salzhafen & Rebenhain (Level 8–12)", desc: "Rebenräuber überfallen die Karren zwischen Salzhafen und Rebenhain. Vertreibe 8 von ihnen. Mache danach erst die übrigen Quests in diesem Gebiet (Questlog J → Regionen), bis du das Level fürs nächste Gebiet hast. Dann geht es weiter zur Windhöhe & den Eisenzähnen (Level 10–14) – Bergführer Dorn wartet dort mit dem nächsten !.", kind: "kill", target: "rebenraeuber", count: 8, xp: 225, gold: 300, x: -246, z: 20, recommendedLevel: 8 },
  { id: "route3", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Bergführer Dorn", title: "Gebiet 3 · Windhöhe & Eisenzähne (Level 10–14)", desc: "Hochlandwölfe jagen die Sammler auf der Windhöhe. Erlege 8 von ihnen. Mache danach erst die übrigen Quests in diesem Gebiet (Questlog J → Regionen), bis du das Level fürs nächste Gebiet hast. Dann schickt dich Dorn ins Schneegebiet: Frostmark (Level 12–17) im fernen Nordwesten – Eiswächterin Freya hat dort das nächste !.", kind: "kill", target: "hochlandwolf", count: 8, xp: 315, gold: 420, x: -198, z: -32, recommendedLevel: 10 },
  { id: "route4", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Eiswächterin Freya", title: "Gebiet 4 · Frostmark, das Schneegebiet (Level 12–17)", desc: "Frostwölfe bedrohen das Lager in der Frostmark. Erlege 8 von ihnen im Schnee. Mache danach erst die übrigen Quests in diesem Gebiet (Questlog J → Regionen), bis du das Level fürs nächste Gebiet hast. Dann geht es weiter ins Nebelmoor & Sandmeer (Level 13–17) – Sumpfhexe Morla wartet dort mit dem nächsten !.", kind: "kill", target: "frostwolf", count: 8, xp: 420, gold: 560, x: -150, z: -185, recommendedLevel: 12 },
  { id: "route5", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Sumpfhexe Morla", title: "Gebiet 5 · Nebelmoor & Sandmeer (Level 13–17)", desc: "Moorspinnen lauern im Nebel östlich der Festung. Erlege 8 von ihnen. Mache danach erst die übrigen Quests in diesem Gebiet (Questlog J → Regionen), bis du das Level fürs nächste Gebiet hast. Dann schickt dich Morla ins Lavagebiet: Aschenlande (Level 16–21) nördlich des Sandmeers – Aschenwächterin Kaia hat dort das nächste !.", kind: "kill", target: "moorspinne", count: 8, xp: 505, gold: 680, x: 175, z: 70, recommendedLevel: 13 },
  { id: "route6", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Aschenwächterin Kaia", title: "Gebiet 6 · Aschenlande, das Lavagebiet (Level 16–21)", desc: "Glutwölfe mit brennendem Fell jagen unsere Sammler in den Lavafeldern. Erlege 8 von ihnen – pass auf die Lavaflüsse auf! Mache danach erst die übrigen Quests in diesem Gebiet (Questlog J → Regionen), bis du das Level fürs nächste Gebiet hast. Dann geht es per Schiff ab Salzhafen nach Sturmhafen, der Pirateninsel (Level 17–22) – Kapitänin Sable wartet dort mit dem nächsten !.", kind: "kill", target: "glutwolf", count: 8, xp: 665, gold: 900, x: 208, z: -188, recommendedLevel: 16 },
  { id: "route7", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Kapitänin Sable", title: "Gebiet 7 · Sturmhafen, die Pirateninsel (Level 17–22)", desc: "Meuterer des Krakenkapitäns plündern Sturmhafen. Vertreibe 8 Piraten aus ihrem Lager westlich der Stadt. Mache danach erst die übrigen Quests in diesem Gebiet (Questlog J → Regionen), bis du das Level fürs nächste Gebiet hast. Dann segelst du ab Salzhafen nach Yumara, der Dschungelinsel (Level 23–28) – Priesterin Amara hat dort das nächste !.", kind: "kill", target: "pirat", count: 8, xp: 840, gold: 1150, x: -330, z: 215, recommendedLevel: 17 },
  { id: "route8", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Priesterin Amara", title: "Gebiet 8 · Yumara, die Dschungelinsel (Level 23–28)", desc: "Dschungeljaguare jagen die Sammler südlich von Yumara. Erlege 8 von ihnen. Danach geht es in die neuen Nordlande: die Königssteppe (Level 24–32) weit nördlich von Grauwacht, durchs Nordtor hinter der Nordwildnis – Grenzwächterin Alva wartet in der Feste Königsblick mit dem nächsten !.", kind: "kill", target: "jaguar", count: 8, xp: 1120, gold: 1600, gearQuality: 0.7, rewardTitle: "Wanderer von Auralis", x: 235, z: 258, recommendedLevel: 23 },
  // Stufe 54: Gebiet 9 – die neuen Nordlande (Welt physisch größer, Schritt 1)
  { id: "route9", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Grenzwächterin Alva", title: "Gebiet 9 · Königssteppe, die Nordlande (Level 24–32)", desc: "Die Welt ist gewachsen: Nördlich der Nordwildnis liegt die weite Königssteppe – fast so groß wie die bisherige Welt! Reise durchs Nordtor zur Feste Königsblick und erlege 8 Steppenwölfe in der Steppe. Danach warten Spiegelsee, Königsruinen und der Turm der Winde auf dich – und weiter geht es in die Ostlande: die Smaragdlande (Level 28–36) östlich des Sandmeers, durchs Osttor – Waldhüterin Liora wartet in Smaragdwacht mit dem nächsten !.", kind: "kill", target: "steppenwolf", count: 8, xp: 1400, gold: 2000, gearQuality: 0.75, rewardTitle: "Grenzgänger der Nordlande", x: 30, z: -430, recommendedLevel: 24 },
  // Stufe 55: Gebiet 10 – die neuen Ostlande (Welt physisch größer, Schritt 2)
  { id: "route10", chain: "gebietsroute", chainName: "Gebiets-Questfolge", giver: "Waldhüterin Liora", title: "Gebiet 10 · Smaragdlande, die Ostlande (Level 28–36)", desc: "Die Welt ist noch einmal gewachsen: Östlich von Sandmeer, Aschenlande und Nebelmoor liegen die weiten Smaragdlande! Reise durchs Osttor nach Smaragdwacht und erlege 8 Smaragdwölfe im Smaragdwald. Danach warten Smaragdsee, Kristallruinen und der Turm der Morgenröte auf dich – Auralis wächst Schritt für Schritt Richtung New-World-Größe, das nächste Land folgt.", kind: "kill", target: "smaragdwolf", count: 8, xp: 1700, gold: 2400, gearQuality: 0.8, rewardTitle: "Grenzgänger der Ostlande", x: 560, z: -120, recommendedLevel: 28 },
  // ── Stufe 43: Grauwacht & Grünwald – viele Quests VOR dem ersten Dungeon (Level 10) ──
  { id: "sq_grau1", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Fischerin Lina", title: "Fisch für die Stadt", desc: "Die Gasthäuser von Grauwacht brauchen Fisch: Fange 4 Flussbarsche am Stillsee (Angeln am Wasser, Taste Y).", kind: "gather", target: "barsch", count: 4, xp: 150, gold: 60, x: -34, z: -42, recommendedLevel: 3 },
  { id: "sq_grau2", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Wache Bram", title: "Eber auf den Wiesen", desc: "Wildeber wühlen die Wiesen östlich von Grauwacht um. Erlege 6 von ihnen.", kind: "kill", target: "eber", count: 6, xp: 175, gold: 70, x: 26, z: 0, recommendedLevel: 3 },
  { id: "sq_grau3", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Alchemistin Vera", title: "Kräuter für die Alchemie", desc: "Mein Labor braucht Nachschub: Ernte 10× Heilkraut in der Wildnis rund um Grauwacht (Taste E).", kind: "gather", target: "kraut", count: 10, xp: 190, gold: 75, x: -40, z: 20, recommendedLevel: 4 },
  { id: "sq_grau4", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Gerberin Sanna", title: "Leder für die Wache", desc: "Die Stadtwache braucht neue Riemen und Panzer: Häute 6× Rohleder von erlegten Tieren (Kadaver mit E häuten).", kind: "gather", target: "leder", count: 6, xp: 210, gold: 85, x: -60, z: 10, recommendedLevel: 5 },
  { id: "sq_grau5", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Wache Odo", title: "Wegelagerer am Nordweg", desc: "Banditen lauern Reisenden nördlich von Grauwacht auf. Vertreibe 6 von ihnen.", kind: "kill", target: "bandit", count: 6, xp: 240, gold: 100, x: 20, z: -30, recommendedLevel: 6 },
  { id: "sq_grau6", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Sägemeister Hagen", title: "Hartholz für die Sägemühle", desc: "Für gute Bretter brauche ich Hartholz: Fälle 6× Hartholz an den dicken Eichen im Grünwald (Taste E).", kind: "gather", target: "hartholz", count: 6, xp: 260, gold: 110, x: -80, z: 30, recommendedLevel: 7 },
  { id: "sq_grau7", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Bäckerin Pia", title: "Spinnen vor der Stadt", desc: "Giftspinnen kriechen immer näher an die Palisade. Erlege 6 von ihnen im südlichen Grünwald – Vorsicht vor ihrem Gift!", kind: "kill", target: "spinne", count: 6, xp: 285, gold: 120, x: -74, z: 45, recommendedLevel: 8 },
  { id: "sq_grau9", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Wache Bram", title: "Bären im Grünwald", desc: "Grünwald-Bären kommen den Holzfällern zu nahe. Erlege 3 Bären westlich von Grauwacht – sie sind zäh, nimm Tränke mit (Taste 7).", kind: "kill", target: "baer", count: 3, xp: 300, gold: 150, x: -90, z: 26, recommendedLevel: 8 },
  { id: "sq_grau8", chain: "grauwacht", chainName: "Grauwacht & Grünwald", giver: "Greis Anselm", title: "Die Ruinen rufen", desc: "Bevor du dich ins Grab von Karath wagst (Level 10), beweise dich an den Ruinen: Vernichte 6 Verdorbene dort. Danach bist du bereit für die Expedition.", kind: "kill", target: "verdorben", count: 6, xp: 320, gold: 150, tokens: 30, x: -84, z: -84, recommendedLevel: 9 },
  // Rebenhain – Hügelland mit Weinbergen (ab Lv. 7)
  { id: "sq_reben1", chain: "rebenhain", chainName: "Rebenhain", giver: "Winzerin Liese", title: "Willkommen in Rebenhain", desc: "Reise ins Hügelland westlich von Salzhafen und sieh dir das Winzerdorf Rebenhain an. Der Weg führt von Salzhafen nach Westen.", kind: "visit", target: "rebenhain", count: 1, xp: 155, gold: 120, x: -258, z: 52, recommendedLevel: 7 },
  { id: "sq_reben2", chain: "rebenhain", chainName: "Rebenhain", giver: "Winzerin Liese", title: "Traubenlese", desc: "Die Weinlese steht an! Ernte 6× Rebenhain-Trauben an den Weinbergen rund ums Dorf (Taste E).", kind: "gather", target: "trauben", count: 6, xp: 205, gold: 170, item: "wein", itemCount: 1, x: -272, z: 34, recommendedLevel: 7 },
  { id: "sq_reben3", chain: "rebenhain", chainName: "Rebenhain", giver: "Dorfschulze Brambert", title: "Räuber in den Reben", desc: "Rebenräuber stehlen unsere Ernte und überfallen Karren auf dem Hügelweg. Vertreibe 4 von ihnen.", kind: "kill", target: "rebenraeuber", count: 4, xp: 290, gold: 240, tokens: 30, x: -246, z: 20, recommendedLevel: 8 },
  { id: "sq_reben4", chain: "rebenhain", chainName: "Rebenhain", giver: "Imkerin Sanna", title: "Honig fürs Erntefest", desc: "Sammle 4× Hügelhonig an den Bienenstöcken südlich von Rebenhain. Vorsicht, die Bienen sind fleißig – und stolz.", kind: "gather", target: "honig", count: 4, xp: 250, gold: 260, item: "festmahl", itemCount: 2, x: -266, z: 84, recommendedLevel: 8 },
  { id: "sq_reben5", chain: "rebenhain", chainName: "Rebenhain", giver: "Winzerin Liese", title: "Der beste Jahrgang", desc: "Koche und keltere für das Dorffest: Stelle 3 Gegenstände der Kochkunst her (z. B. Rebenhain-Wein aus Trauben).", kind: "craft", target: "kochen", count: 3, xp: 310, gold: 340, gearQuality: 0.35, rewardTitle: "Freund von Rebenhain", x: -258, z: 52, recommendedLevel: 9 },
  // Stufe 43: Rebenhain-Erweiterung (Dungeon erst danach)
  { id: "sq_reben7", chain: "rebenhain", chainName: "Rebenhain", giver: "Bauer Joris", title: "Hügelwölfe im Weinberg", desc: "Hügelwölfe reißen unsere Ziegen zwischen den Reben. Erlege 6 von ihnen.", kind: "kill", target: "huegelwolf", count: 6, xp: 340, gold: 180, x: -240, z: 40, recommendedLevel: 9 },
  { id: "sq_reben8", chain: "rebenhain", chainName: "Rebenhain", giver: "Weinwache Lina", title: "Fässer für die Ernte", desc: "Die Ernte braucht Fässer: Fälle 8× Grünholz oder Hartholz in den Hügeln (Taste E).", kind: "gather", target: "holz", count: 8, xp: 360, gold: 190, x: -250, z: 70, recommendedLevel: 10 },
  { id: "sq_reben9", chain: "rebenhain", chainName: "Rebenhain", giver: "Dorfschulze Brambert", title: "Der Räuberhauptmann", desc: "Bevor du in die Katakomben steigst (Level 13), vertreibe noch 6 Rebenräuber aus den Weinbergen.", kind: "kill", target: "rebenraeuber", count: 6, xp: 430, gold: 240, tokens: 45, x: -270, z: 30, recommendedLevel: 11 },
  { id: "sq_reben10", chain: "rebenhain", chainName: "Rebenhain", giver: "Bauer Joris", title: "Hirsche in den Weinbergen", desc: "Brünftige Hirsche trampeln die Reben nieder. Vertreibe 4 Hirsche rund um Rebenhain – Vorsicht vor dem Geweih!", kind: "kill", target: "hirsch", count: 4, xp: 400, gold: 210, x: -258, z: 40, recommendedLevel: 10 },
  { id: "sq_reben6", chain: "rebenhain", chainName: "Rebenhain", giver: "Dorfschulze Brambert", title: "Die Katakomben unter dem Keller", desc: "Unter dem alten Weinkeller von Rebenhain regt sich etwas Uraltes. Betritt die Weinkeller-Katakomben und besiege den Kellerfürsten.", kind: "dungeon", target: "weinkeller", count: 1, xp: 660, gold: 620, item: "kellerrelikt", itemCount: 1, gearQuality: 0.5, rewardTitle: "Retter von Rebenhain", x: -248, z: 30, recommendedLevel: 12 },
  // ── Stufe 43: Windhöhe & Eisenzähne – eigene Reihe (Level 10–14) ──
  { id: "sq_wind1", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Bergführer Dorn", title: "Willkommen auf der Windhöhe", desc: "Reise aufs Hochland nordwestlich von Grauwacht und sieh dich auf der Windhöhe um. Der Wind pfeift hier oben!", kind: "visit", target: "hochland", count: 1, xp: 280, gold: 140, x: -198, z: -32, recommendedLevel: 10 },
  { id: "sq_wind2", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Bergführer Dorn", title: "Hochlandwölfe", desc: "Hochlandwölfe jagen die Sammler auf den Pfaden. Erlege 8 von ihnen.", kind: "kill", target: "hochlandwolf", count: 8, xp: 360, gold: 190, x: -200, z: -40, recommendedLevel: 11 },
  { id: "sq_wind3", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Bergführer Dorn", title: "Eber der Hochweiden", desc: "Hochlandeber versperren den Weg zu den Silberadern. Erlege 6 von ihnen.", kind: "kill", target: "eber", count: 6, xp: 380, gold: 200, x: -190, z: -45, recommendedLevel: 11 },
  { id: "sq_wind4", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Schmiedin Edda", title: "Silber für die Schmiede", desc: "Auf der Windhöhe und in den Eisenzähnen glitzern Silberadern: Baue 5× Silbererz ab (silbern glänzende Felsen, Taste E).", kind: "gather", target: "silbererz", count: 5, xp: 420, gold: 240, x: -198, z: -32, recommendedLevel: 12 },
  { id: "sq_wind5", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Bergführer Dorn", title: "Erz aus den Eisenzähnen", desc: "Die Bergleute brauchen Hilfe: Baue 10× Eisenerz an den Felsadern der Eisenzähne ab.", kind: "gather", target: "erz", count: 10, xp: 430, gold: 230, x: 80, z: -80, recommendedLevel: 12 },
  { id: "sq_wind6", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Bergführer Dorn", title: "Bergwölfe der Eisenzähne", desc: "Bergwölfe machen die Minenwege unsicher. Erlege 6 Wölfe in den Eisenzähnen nordöstlich von Grauwacht.", kind: "kill", target: "wolf", count: 6, xp: 470, gold: 260, x: 65, z: -70, recommendedLevel: 13 },
  { id: "sq_wind8", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Bergführer Dorn", title: "Felsgolems der Eisenzähne", desc: "Felsgolems sind auf der Windhöhe erwacht und blockieren die Pässe. Zertrümmere 3 Golems – sie sind langsam, aber ihre Schläge sitzen.", kind: "kill", target: "golem", count: 3, xp: 540, gold: 300, x: -214, z: -58, recommendedLevel: 13 },
  { id: "sq_wind7", chain: "windhoehe", chainName: "Windhöhe & Eisenzähne", giver: "Bergführer Dorn", title: "Der Wächter der Windhöhe", desc: "Ein Elite-Wächter versperrt den Gipfelpfad. Besiege 1 Elitegegner auf der Windhöhe – nimm Tränke mit!", kind: "kill", target: "elite", count: 1, xp: 620, gold: 380, tokens: 60, gearQuality: 0.4, x: -204, z: -58, recommendedLevel: 14 },
  // Aschenlande – Vulkanland (ab Lv. 15)
  { id: "sq_asche1", chain: "aschenlande", chainName: "Aschenlande", giver: "Aschenwächterin Kaia", title: "Der Weg in die Asche", desc: "Nördlich des Sandmeers glüht der Vulkan. Reise nach Aschenwacht, dem Außenposten am Fuß des Berges – und pass auf die Lavaflüsse auf!", kind: "visit", target: "aschenlande", count: 1, xp: 420, gold: 350, x: 208, z: -188, recommendedLevel: 15 },
  { id: "sq_asche2", chain: "aschenlande", chainName: "Aschenlande", giver: "Schmied Rurik", title: "Schwarzes Glas", desc: "Baue 5× Obsidian an den schwarzen Felsen der Aschenlande ab. Daraus schmiede ich die Aschenwacht-Rüstung.", kind: "gather", target: "obsidian", count: 5, xp: 480, gold: 420, item: "schwefel", itemCount: 3, x: 196, z: -206, recommendedLevel: 15 },
  { id: "sq_asche3", chain: "aschenlande", chainName: "Aschenlande", giver: "Aschenwächterin Kaia", title: "Glutwölfe", desc: "Glutwölfe mit brennendem Fell jagen unsere Sammler. Erlege 4 von ihnen in den Lavafeldern.", kind: "kill", target: "glutwolf", count: 4, xp: 570, gold: 480, tokens: 60, x: 214, z: -220, recommendedLevel: 16 },
  { id: "sq_asche4", chain: "aschenlande", chainName: "Aschenlande", giver: "Seherin Ylva", title: "Der Glutkult", desc: "Ein Kult betet das Herz des Vulkans an und opfert ihm Reisende. Beende das Treiben von 3 Glutkultisten.", kind: "kill", target: "glutkultist", count: 3, xp: 690, gold: 600, tokens: 80, x: 232, z: -234, recommendedLevel: 17 },
  // Stufe 43: Aschenlande-Erweiterung (Boss/Dungeon erst danach)
  { id: "sq_asche7", chain: "aschenlande", chainName: "Aschenlande", giver: "Schmied Rurik", title: "Schwefel für die Schmiede", desc: "Für meine Esse brauche ich Schwefel: Baue 6× Schwefel an den gelben Felsen der Aschenlande ab (Taste E).", kind: "gather", target: "schwefel", count: 6, xp: 620, gold: 360, x: 220, z: -215, recommendedLevel: 17 },
  { id: "sq_asche8", chain: "aschenlande", chainName: "Aschenlande", giver: "Aschenwächterin Kaia", title: "Aschenskelette", desc: "Aschenskelette wandeln zwischen den Lavaflüssen. Zerschlage 6 von ihnen.", kind: "kill", target: "aschenskelett", count: 6, xp: 700, gold: 410, tokens: 65, x: 240, z: -205, recommendedLevel: 18 },
  { id: "sq_asche9", chain: "aschenlande", chainName: "Aschenlande", giver: "Schmied Rurik", title: "Glutwölfe vor der Schmiede", desc: "Glutwölfe umkreisen Aschenwacht. Erlege 6 von ihnen, bevor du dich an Pyrothar und die Glutkammer wagst (Level 20).", kind: "kill", target: "glutwolf", count: 6, xp: 760, gold: 450, x: 210, z: -225, recommendedLevel: 19 },
  { id: "sq_asche10", chain: "aschenlande", chainName: "Aschenlande", giver: "Schmied Rurik", title: "Lavagolems", desc: "Lavagolems steigen aus den Lavaflüssen und bedrohen die Schmiede. Zertrümmere 3 Lavagolems in den Aschenlanden.", kind: "kill", target: "lavagolem", count: 3, xp: 820, gold: 460, x: 226, z: -234, recommendedLevel: 19 },
  { id: "sq_asche5", chain: "aschenlande", chainName: "Aschenlande", giver: "Aschenwächterin Kaia", title: "Herz des Vulkans", desc: "Pyrothar, das Herz des Vulkans, erwacht am Lavafluss. Stelle dich dem Weltboss der Aschenlande – nimm eine Gruppe mit (simuliert) oder sei sehr gut gerüstet!", kind: "boss", target: "pyrothar", count: 1, xp: 1080, gold: 1000, tokens: 160, gearQuality: 0.65, rewardTitle: "Aschenwächter", x: 242, z: -220, recommendedLevel: 19 },
  { id: "sq_asche6", chain: "aschenlande", chainName: "Aschenlande", giver: "Aschenwächterin Kaia", title: "Die Glutkammer", desc: "Tief im Vulkan hat der Glutkult eine Kammer in den Fels geschlagen. Betritt die Glutkammer und lösche die Flamme ihres Hohepriesters.", kind: "dungeon", target: "glutkammer", count: 1, xp: 1020, gold: 950, item: "glutkern", itemCount: 1, gearQuality: 0.65, rewardTitle: "Flammenlöscher", x: 226, z: -206, recommendedLevel: 18 },
  // Frostmark – Zusatzreihe
  { id: "sq_frost1", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Knochen im Schnee", desc: "Frostskelette erheben sich nördlich des Lagers. Zerschlage 4 von ihnen, bevor der Schneesturm sie verbirgt.", kind: "kill", target: "frostskelett", count: 4, xp: 370, gold: 320, tokens: 40, x: -146, z: -224, recommendedLevel: 13 },
  { id: "sq_frost2", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Kristalle für die Wache", desc: "Sammle 6 Frostkristalle für die Laternen des Lagers – im Schneesturm leuchten sie am hellsten.", kind: "gather", target: "frostkristall", count: 6, xp: 410, gold: 380, item: "frostessenz", itemCount: 1, x: -144, z: -208, recommendedLevel: 13 },
  // Stufe 43: Frostmark-Erweiterung (Frosthöhle erst am Ende, Level 15)
  { id: "sq_frost3", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Holz für die Lagerfeuer", desc: "Ohne Feuer erfriert das Lager: Fälle 10× Grünholz oder Hartholz für unsere Vorräte (Taste E).", kind: "gather", target: "holz", count: 10, xp: 420, gold: 220, x: -150, z: -170, recommendedLevel: 13 },
  { id: "sq_frost4", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Frostwölfe im Schneesturm", desc: "Die Frostwölfe werden dreister. Erlege 8 von ihnen rund um das Lager.", kind: "kill", target: "frostwolf", count: 8, xp: 500, gold: 280, x: -160, z: -200, recommendedLevel: 14 },
  { id: "sq_frost5", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Knochenwache", desc: "Immer mehr Frostskelette erheben sich nördlich des Lagers. Zerschlage 6 von ihnen.", kind: "kill", target: "frostskelett", count: 6, xp: 540, gold: 300, tokens: 50, x: -150, z: -225, recommendedLevel: 14 },
  { id: "sq_frost7", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Eisbären der Frostmark", desc: "Eisbären jagen unsere Sammler im Schnee. Erlege 3 Eisbären in der Frostmark.", kind: "kill", target: "eisbaer", count: 3, xp: 620, gold: 340, x: -160, z: -214, recommendedLevel: 14 },
  { id: "sq_frost8", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Frostgeister im Schneesturm", desc: "Frostgeister heulen um die alten Ruinen und schießen mit Eis. Banne 4 Frostgeister, bevor wir in die Frosthöhle gehen.", kind: "kill", target: "frostgeist", count: 4, xp: 660, gold: 360, x: -150, z: -228, recommendedLevel: 15 },
  { id: "sq_frost6", chain: "frostmark", chainName: "Frostmark", giver: "Eiswächterin Freya", title: "Expedition: Frosthöhle", desc: "Jetzt bist du bereit (Level 15): Betritt die Frosthöhle südwestlich des Lagers und besiege Skarn, den Frostriesen.", kind: "dungeon", target: "frosthoehle", count: 1, xp: 780, gold: 450, tokens: 80, gearQuality: 0.45, x: -168, z: -210, recommendedLevel: 15 },
  // Salzhafen – Zusatzreihe
  { id: "sq_hafen1", chain: "salzhafen", chainName: "Salzhafen", giver: "Hafenmeisterin Runa", title: "Fisch für die Flotte", desc: "Die Schiffe brauchen Proviant: Fange oder sammle 4× Südmeer-Makrelen am Kai von Salzhafen (Angeln mit Y).", kind: "gather", target: "makrele", count: 4, xp: 250, gold: 260, x: -165, z: 100, recommendedLevel: 8 },
  { id: "sq_hafen2", chain: "salzhafen", chainName: "Salzhafen", giver: "Hafenmeisterin Runa", title: "Piraten an der Küste", desc: "Küstenbanditen überfallen unsere Salzkarren östlich von Grauwacht. Vertreibe 5 von ihnen.", kind: "kill", target: "bandit", count: 5, xp: 335, gold: 340, tokens: 45, gearQuality: 0.3, x: 46, z: 92, recommendedLevel: 9 },
  // Stufe 43: Salzhafen-Erweiterung
  { id: "sq_hafen3", chain: "salzhafen", chainName: "Salzhafen", giver: "Salzsiederin Alba", title: "Salz für den Winter", desc: "Die Salzpfannen müssen laufen: Sammle 10× Heilkraut für die Arbeiter und bringe Ordnung in die Vorräte (Taste E).", kind: "gather", target: "kraut", count: 10, xp: 260, gold: 130, x: -148, z: 70, recommendedLevel: 9 },
  { id: "sq_hafen4", chain: "salzhafen", chainName: "Salzhafen", giver: "Stallmeister Jorek", title: "Wölfe auf der Küstenstraße", desc: "Grauwölfe bedrohen die Karren auf der Straße nach Grünau. Erlege 6 Wölfe.", kind: "kill", target: "wolf", count: 6, xp: 300, gold: 150, x: -110, z: 60, recommendedLevel: 9 },
  { id: "sq_hafen5", chain: "salzhafen", chainName: "Salzhafen", giver: "Wirtin Grete", title: "Fischsuppe für die Salzgischt", desc: "Meine Gäste wollen Fischsuppe: Fange 5 Silberfische oder Makrelen am Kai von Salzhafen (Angeln mit Y).", kind: "gather", target: "fisch", count: 5, xp: 320, gold: 170, x: -165, z: 100, recommendedLevel: 10 },
  { id: "sq_hafen6", chain: "salzhafen", chainName: "Salzhafen", giver: "Hafenwache Piet", title: "Schmuggler an der Küste", desc: "Küstenbanditen schmuggeln Waren an unseren Wachen vorbei. Vertreibe 8 Banditen an der Küste.", kind: "kill", target: "bandit", count: 8, xp: 380, gold: 210, tokens: 40, x: 46, z: 92, recommendedLevel: 11 },
  { id: "sq_hafen7", chain: "salzhafen", chainName: "Salzhafen", giver: "Hafenwache Piet", title: "Krabben an der Küste", desc: "Sandkrabben zwicken die Fischer an der Küste östlich von Grauwacht. Erlege 6 Sandkrabben am Strand.", kind: "kill", target: "krabbe", count: 6, xp: 360, gold: 190, x: 52, z: 104, recommendedLevel: 10 },
  // ── Stufe 43: Nebelmoor – eigene Reihe (Level 13–17, Dungeon am Ende) ──
  { id: "sq_moor1", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Willkommen im Moor", desc: "Reise ins Nebelmoor östlich der Festung Sturmwacht und sieh dich um. Der Nebel versteckt uns … hihihi.", kind: "visit", target: "moor", count: 1, xp: 340, gold: 170, x: 175, z: 70, recommendedLevel: 13 },
  { id: "sq_moor2", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Mondblumen für Morla", desc: "Für meinen Trank brauche ich Mondblumen: Ernte 4× Mondblumen an den leuchtenden Kräuter-Knoten im Moor (Taste E).", kind: "gather", target: "mondblume", count: 4, xp: 460, gold: 250, x: 190, z: 80, recommendedLevel: 14 },
  { id: "sq_moor3", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Moorspinnen", desc: "Moorspinnen lauern im Nebel und fressen unsere Sammler. Erlege 8 von ihnen.", kind: "kill", target: "moorspinne", count: 8, xp: 520, gold: 290, x: 185, z: 75, recommendedLevel: 14 },
  { id: "sq_moor4", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Der Moorschamane", desc: "Ein Schamane der Verdorbenen wirkt Rituale im Moor. Beende sein Treiben (2 Schamanen).", kind: "kill", target: "schamane", count: 2, xp: 600, gold: 340, tokens: 55, x: 188, z: 96, recommendedLevel: 15 },
  { id: "sq_moor5", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Kräuter aus dem Sumpf", desc: "Sammle 12× Heilkraut für die Heiler der Festung (Taste E). Pass auf die Spinnen auf!", kind: "gather", target: "kraut", count: 12, xp: 560, gold: 300, x: 170, z: 85, recommendedLevel: 15 },
  { id: "sq_moor7", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Moorschlangen", desc: "Moorschlangen lauern im Schilf und ihr Biss vergiftet. Erlege 6 Moorschlangen im Nebelmoor.", kind: "kill", target: "schlange", count: 6, xp: 620, gold: 330, x: 186, z: 82, recommendedLevel: 15 },
  { id: "sq_moor8", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Moorgeister", desc: "Moorgeister locken Wanderer ins tiefe Wasser. Banne 4 Moorgeister, dann wagen wir uns in die Versunkene Ruine.", kind: "kill", target: "moorgeist", count: 4, xp: 660, gold: 360, x: 192, z: 94, recommendedLevel: 15 },
  { id: "sq_moor6", chain: "nebelmoor", chainName: "Nebelmoor", giver: "Sumpfhexe Morla", title: "Expedition: Versunkene Ruine", desc: "Jetzt bist du bereit (Level 16): In der versunkenen Ruine wartet Vess, die Moorkönigin. Besiege sie in ihrer Tiefe.", kind: "dungeon", target: "moorruine", count: 1, xp: 820, gold: 480, tokens: 80, gearQuality: 0.45, x: 204, z: 92, recommendedLevel: 16 },
  // ── Stufe 43: Sandmeer – eigene Reihe (Level 13–17, Weltboss am Ende) ──
  { id: "sq_sand1", chain: "sandmeer", chainName: "Sandmeer", giver: "Karawanenhändlerin Samira", title: "Willkommen im Sandmeer", desc: "Reise zur Oase im Sandmeer östlich des Nebelmoors und sieh dich um. Wasser und Waren, Reisender!", kind: "visit", target: "wueste", count: 1, xp: 340, gold: 170, x: 232, z: -58, recommendedLevel: 13 },
  { id: "sq_sand2", chain: "sandmeer", chainName: "Sandmeer", giver: "Karawanenhändlerin Samira", title: "Wüstenräuber", desc: "Wüstenräuber überfallen unsere Karawanen. Vertreibe 8 Banditen rund um die Oase.", kind: "kill", target: "bandit", count: 8, xp: 520, gold: 290, x: 250, z: -50, recommendedLevel: 14 },
  { id: "sq_sand3", chain: "sandmeer", chainName: "Sandmeer", giver: "Kapitänin Runa", title: "Skelette im Sand", desc: "Wüstenskelette erheben sich aus den Dünen. Zerschlage 6 von ihnen.", kind: "kill", target: "skelett", count: 6, xp: 560, gold: 310, tokens: 50, x: 245, z: -75, recommendedLevel: 15 },
  { id: "sq_sand4", chain: "sandmeer", chainName: "Sandmeer", giver: "Karawanenhändlerin Samira", title: "Erz für die Karawane", desc: "Die Schmiede der Karawane braucht Erz: Baue 10× Eisenerz an den Felsen am Rand der Wüste ab (Taste E).", kind: "gather", target: "erz", count: 10, xp: 540, gold: 300, x: 240, z: -40, recommendedLevel: 15 },
  { id: "sq_sand5", chain: "sandmeer", chainName: "Sandmeer", giver: "Kapitänin Runa", title: "Fisch aus der Oase", desc: "An der Oase beißen die Fische: Fange 5 Fische im Oasenwasser (Angeln mit Y).", kind: "gather", target: "fisch", count: 5, xp: 580, gold: 330, x: 221, z: -38, recommendedLevel: 16 },
  { id: "sq_sand7", chain: "sandmeer", chainName: "Sandmeer", giver: "Karawanenhändlerin Samira", title: "Skorpione im Sand", desc: "Sandskorpione graben sich an der Karawanenroute ein, ihr Stich vergiftet. Erlege 6 Skorpione im Sandmeer.", kind: "kill", target: "skorpion", count: 6, xp: 640, gold: 350, x: 242, z: -62, recommendedLevel: 16 },
  { id: "sq_sand6", chain: "sandmeer", chainName: "Sandmeer", giver: "Kapitänin Runa", title: "Kharun, der Sandmeer-Tyrann", desc: "Jetzt bist du bereit (Level 17): Kharun, Weltboss des Sandmeers, tyrannisiert die Dünen. Stelle dich ihm – nimm eine Gruppe mit (simuliert)!", kind: "boss", target: "kharun", count: 1, xp: 900, gold: 600, tokens: 120, gearQuality: 0.55, x: 262, z: -86, recommendedLevel: 17 },
  // ── Stufe 10: Sturmhafen (Pirateninsel, ab Lv. 16, Schiff ab Salzhafen) ──
  { id: "sq_pirat1", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Hafenmeisterin Runa", title: "Überfahrt nach Sturmhafen", desc: "Am Kai von Salzhafen wartet das Schiff zur Pirateninsel (Taste E, Überfahrt kostet Gold). Reise nach Sturmhafen und sieh dich um.", kind: "visit", target: "pirateninsel", count: 1, xp: 420, gold: 350, x: -285, z: 228, recommendedLevel: 16 },
  { id: "sq_pirat2", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Wirtin Coco", title: "Kokosnüsse für die Taverne", desc: "Die Taverne „Zum goldenen Anker“ braucht Nachschub: Sammle 6 Kokosnüsse an den Palmen der Insel (Taste E).", kind: "gather", target: "kokosnuss", count: 6, xp: 480, gold: 420, item: "rum", itemCount: 1, x: -300, z: 200, recommendedLevel: 16 },
  { id: "sq_pirat3", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Kapitänin Sable", title: "Meuterer vertreiben", desc: "Meuterer des Krakenkapitäns lagern westlich von Sturmhafen und plündern die Stadt. Vertreibe 5 Piraten.", kind: "kill", target: "pirat", count: 5, xp: 660, gold: 580, tokens: 70, item: "piratengold", itemCount: 2, x: -330, z: 215, recommendedLevel: 17 },
  { id: "sq_pirat4", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Tierhändlerin Marla", title: "Perlenbänke", desc: "Sammle 3 Südseeperlen an den Perlenbänken rund um die Insel (Taste E am Ufer). Vorsicht vor den Piraten!", kind: "gather", target: "perle", count: 3, xp: 600, gold: 650, x: -262, z: 196, recommendedLevel: 17 },
  { id: "sq_pirat5", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Wirtin Coco", title: "Rum für die Mannschaft", desc: "Brenne oder koche 3× für die Mannschaft (z. B. Piratenrum aus Kokosnüssen und Honig).", kind: "craft", target: "kochen", count: 3, xp: 570, gold: 520, gearQuality: 0.5, rewardTitle: "Freund von Sturmhafen", x: -285, z: 228, recommendedLevel: 18 },
  // Stufe 43: Sturmhafen-Erweiterung (Krakenkapitän erst danach)
  { id: "sq_pirat7", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Pirat Finnbart", title: "Inselspinnen", desc: "Inselspinnen nisten in den Palmenhainen. Erlege 6 von ihnen, Landratte!", kind: "kill", target: "inselspinne", count: 6, xp: 680, gold: 400, x: -290, z: 255, recommendedLevel: 18 },
  { id: "sq_pirat8", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Piratin Runa die Rote", title: "Ananas für die Mannschaft", desc: "Die Mannschaft braucht Vitamine: Ernte 6 Insel-Ananas an den Sträuchern der Insel (Taste E).", kind: "gather", target: "ananas", count: 6, xp: 700, gold: 420, x: -285, z: 245, recommendedLevel: 19 },
  { id: "sq_pirat9", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Hafenwache Joris", title: "Strandpiraten", desc: "Strandpiraten plündern die Küsten. Vertreibe 8 Piraten, bevor du dich dem Krakenkapitän stellst (Level 22).", kind: "kill", target: "pirat", count: 8, xp: 800, gold: 500, tokens: 80, x: -270, z: 260, recommendedLevel: 20 },
  { id: "sq_pirat10", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Tierhändlerin Marla", title: "Riesenkrabben am Strand", desc: "Riesenkrabben knacken unsere Boote am Strand von Sturmhafen. Erlege 5 Riesenkrabben – pass auf ihre Scheren auf!", kind: "kill", target: "riesenkrabbe", count: 5, xp: 820, gold: 440, x: -282, z: 250, recommendedLevel: 19 },
  { id: "sq_pirat6", chain: "pirateninsel", chainName: "Sturmhafen", giver: "Kapitänin Sable", title: "Der Krakenkapitän", desc: "Der Krakenkapitän, Weltboss der Pirateninsel, haust in der Arena östlich von Sturmhafen. Besiege ihn – nimm eine Gruppe mit (simuliert) oder sei sehr gut gerüstet!", kind: "boss", target: "kraken", count: 1, xp: 1440, gold: 1400, tokens: 200, gearQuality: 0.8, rewardTitle: "Krakenbezwinger", x: -238, z: 248, recommendedLevel: 20 },
  // ── Stufe 11: Yumara (Dschungelinsel, ab Lv. 20, Schiff ab Salzhafen) ────
  { id: "sq_dschungel1", chain: "dschungel", chainName: "Yumara", giver: "Hafenmeisterin Runa", title: "Überfahrt nach Yumara", desc: "Am Kai von Salzhafen wartet das Schiff zur Dschungelinsel (Taste E, Überfahrt 60 Gold). Reise nach Yumara und sieh dich in der Tempelstadt um.", kind: "visit", target: "dschungel", count: 1, xp: 510, gold: 420, x: 235, z: 222, recommendedLevel: 20 },
  { id: "sq_dschungel2", chain: "dschungel", chainName: "Yumara", giver: "Händler Tavo", title: "Bananen für den Markt", desc: "Der Markt von Yumara braucht Nachschub: Ernte 6 Bananen an den Stauden rund um die Stadt (Taste E).", kind: "gather", target: "banane", count: 6, xp: 570, gold: 500, item: "kakao", itemCount: 2, x: 248, z: 238, recommendedLevel: 20 },
  { id: "sq_dschungel3", chain: "dschungel", chainName: "Yumara", giver: "Priesterin Amara", title: "Jaguare vor den Toren", desc: "Dschungeljaguare jagen unsere Sammler südlich der Stadt. Erlege 4 von ihnen.", kind: "kill", target: "jaguar", count: 4, xp: 750, gold: 650, tokens: 80, item: "pantherfell", itemCount: 1, x: 235, z: 258, recommendedLevel: 21 },
  { id: "sq_dschungel4", chain: "dschungel", chainName: "Yumara", giver: "Händler Tavo", title: "Jade aus den Ruinen", desc: "Sammle 3× Yumara-Jade an den Jadesteinen bei den Tempelruinen im Westen (Taste E). Vorsicht vor den Tempelwächtern!", kind: "gather", target: "jade", count: 3, xp: 720, gold: 780, x: 204, z: 232, recommendedLevel: 22 },
  { id: "sq_dschungel5", chain: "dschungel", chainName: "Yumara", giver: "Priesterin Amara", title: "Opfer für die Sonne", desc: "Bereite ein Opfermahl für das Sonnenfest: Stelle 3 Gegenstände der Kochkunst her (z. B. heiße Schokolade aus Kakao).", kind: "craft", target: "kochen", count: 3, xp: 660, gold: 620, gearQuality: 0.55, rewardTitle: "Freund von Yumara", x: 235, z: 222, recommendedLevel: 22 },
  // Stufe 43: Yumara-Erweiterung (Sonnentempel erst danach)
  { id: "sq_dschungel7", chain: "dschungel", chainName: "Yumara", giver: "Bäuerin Luma", title: "Kakao für Blattheim", desc: "Unser Dorf braucht Kakao: Ernte 6× Kakao an den Sträuchern rund um Yumara (Taste E).", kind: "gather", target: "kakao", count: 6, xp: 820, gold: 480, x: 250, z: 235, recommendedLevel: 23 },
  { id: "sq_dschungel8", chain: "dschungel", chainName: "Yumara", giver: "Tempelwache Kito", title: "Dschungelspinnen", desc: "Dschungelspinnen lauern auf den Tempelpfaden. Erlege 6 von ihnen.", kind: "kill", target: "dschungelspinne", count: 6, xp: 900, gold: 540, tokens: 80, x: 240, z: 275, recommendedLevel: 24 },
  { id: "sq_dschungel9", chain: "dschungel", chainName: "Yumara", giver: "Fischer Ranu", title: "Orchideen für das Fest", desc: "Für das Sonnenfest brauchen wir Orchideen: Ernte 5 Dschungel-Orchideen (Taste E), bevor du den Sonnentempel betrittst (Level 26).", kind: "gather", target: "orchidee", count: 5, xp: 950, gold: 580, x: 235, z: 260, recommendedLevel: 25 },
  { id: "sq_dschungel10", chain: "dschungel", chainName: "Yumara", giver: "Bäuerin Luma", title: "Affen im Dschungel", desc: "Dschungelaffen stehlen die Ernte von Blattheim. Vertreibe 6 Affen rund um die Plantagen von Yumara.", kind: "kill", target: "affe", count: 6, xp: 980, gold: 520, x: 252, z: 256, recommendedLevel: 24 },
  { id: "sq_dschungel11", chain: "dschungel", chainName: "Yumara", giver: "Tempelwache Kito", title: "Riesenschlangen von Yumara", desc: "Riesenschlangen würgen die Wege zum Sonnentempel. Erlege 4 Riesenschlangen im Dschungel – ihr Biss vergiftet.", kind: "kill", target: "riesenschlange", count: 4, xp: 1020, gold: 560, x: 242, z: 268, recommendedLevel: 25 },
  { id: "sq_dschungel6", chain: "dschungel", chainName: "Yumara", giver: "Priesterin Amara", title: "Der Sonnentempel", desc: "Tief in den Ruinen wartet die Expedition „Sonnentempel von Yumara“. Besiege den Hohepriester der Sonne und bringe das Tempelrelikt zurück.", kind: "dungeon", target: "sonnentempel", count: 1, xp: 1260, gold: 1200, item: "tempelrelikt", itemCount: 1, gearQuality: 0.7, rewardTitle: "Tempelwächter von Yumara", x: 196, z: 252, recommendedLevel: 24 },
  // Stufe 13: Krieg der Fraktionen (PvP/Krieg-Nebenquests)
  { id: "sq_krieg1", chain: "krieg", chainName: "Krieg der Fraktionen", giver: "Hauptmannin Mara", title: "Arena-Ruf", desc: "Mara sucht Kämpfer für die Arena: Gewinne 2 PvP-Kämpfe (Arena/Duell/Rush, Gegner simuliert).", kind: "pvp", target: "any", count: 2, xp: 840, gold: 700, tokens: 120, item: "ehrenmarke", itemCount: 8, x: 4, z: 84, recommendedLevel: 20 },
  { id: "sq_krieg2", chain: "krieg", chainName: "Krieg der Fraktionen", giver: "Festungshauptmann Brann", title: "Material für die Belagerung", desc: "Brann braucht Holz für Katapulte und Palisaden: Sammle 12× Grünholz oder Hartholz.", kind: "gather", target: "holz", count: 12, xp: 900, gold: 750, item: "belagerungsmaterial", itemCount: 6, x: 88, z: 14, recommendedLevel: 22 },
  { id: "sq_krieg3", chain: "krieg", chainName: "Krieg der Fraktionen", giver: "Hauptmannin Mara", title: "Kopfgeld der Fraktion", desc: "Ein geflaggter Rivale terrorisiert die Wege: Gewinne 3 PvP-Kämpfe und schließe ein Kopfgeld ab (Fraktions-Menü → PvP & Krieg).", kind: "pvp", target: "any", count: 3, xp: 1140, gold: 1000, tokens: 180, item: "ehrenmarke", itemCount: 12, x: 0, z: 72, recommendedLevel: 24 },
  { id: "sq_krieg4", chain: "krieg", chainName: "Krieg der Fraktionen", giver: "Festungshauptmann Brann", title: "Sturm auf die Festung", desc: "Der große Schlag: Gewinne 2 PvP-Kämpfe im Gebietskrieg oder Außenposten-Rush um Sturmwacht (simuliert).", kind: "pvp", target: "any", count: 2, xp: 1440, gold: 1400, tokens: 240, item: "kriegssiegel", itemCount: 1, gearQuality: 0.7, rewardTitle: "Kriegsheld von Sturmwacht", x: 88, z: 14, recommendedLevel: 26 },
  // ── Stufe 27/41 (Ronny): Abenteuer- + Gebietsreise-Quests bleiben erhalten
  { id: "sq_abenteuer_eskorte", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Hauptmannin Mara", title: "Sicherer Weg für den Karren", desc: "Ein Holzkarren muss von Grauwacht sicher Richtung Salzhafen kommen. Begleite den Karren auf dem Weg nach Südwesten und halte Banditen und Wölfe von ihm fern, bis er sein Ziel erreicht.", kind: "escort", target: "karren", count: 1, xp: 180, gold: 150, item: "heiltrank", itemCount: 2, x: -36, z: 92, recommendedLevel: 5 },
  { id: "sq_abenteuer_raetsel", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Seherin Ylva", title: "Die Runen von Karath", desc: "Drei alte Runensteine stehen zwischen den Ruinen von Karath. Finde alle drei und lies ihre Zeichen – sie verraten, was die Erbauer einst beschützen wollten.", kind: "riddle", target: "runenstein", count: 3, xp: 228, gold: 180, item: "edelstein", itemCount: 1, x: -84, z: -84, recommendedLevel: 6 },
  { id: "sq_abenteuer_erkunden", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Baumeister Tobin", title: "Stillsee entdecken", desc: "Tobin plant einen neuen Steg und braucht einen Blick vom Ufer: Reise zum Stillsee nördlich von Grauwacht und sieh dir den See und sein Ufer an.", kind: "explore", target: "stillsee", count: 1, xp: 252, gold: 200, item: "mahlzeit", itemCount: 2, x: -20, z: -58, recommendedLevel: 7 },
  { id: "sq_abenteuer_wettrennen", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Schmiedin Edda", title: "Eddas Hufeisen-Test", desc: "Edda hat neue Hufeisen geschmiedet und will wissen, ob sie im Galopp halten: Gewinne ein Reitrennen südlich von Grauwacht – die schnellste Runde zählt!", kind: "race", target: "reitrennen", count: 1, xp: 312, gold: 280, item: "lederriemen", itemCount: 2, x: 36, z: 104, recommendedLevel: 8 },
  { id: "sq_abenteuer_verteidigen", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Hauptmannin Mara", title: "Grauwacht hält stand", desc: "Die Verderbnis schickt ihre Scharen gegen die Stadt: Verteidige Grauwacht und überstehe 3 Angriffswellen am Marktplatz, ohne dass die Stadt fällt.", kind: "defend", target: "grauwacht", count: 3, xp: 450, gold: 420, tokens: 60, item: "trophaee", itemCount: 1, x: 0, z: 72, recommendedLevel: 10 },
  { id: "sq_abenteuer_schatzsuche", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Seherin Ylva", title: "Gold unter Wurzeln", desc: "Ylvas Karten zeigen einen vergessenen Schatz im Grünwald westlich von Grauwacht, wo die Wölfe heulen und Moos die Steine küsst. Finde und öffne die Schatztruhe.", kind: "treasure", target: "schatz", count: 1, xp: 510, gold: 500, item: "edelstein", itemCount: 2, x: -88, z: 22, recommendedLevel: 11 },
  { id: "sq_abenteuer_angeln", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Hafenmeisterin Runa", title: "Makrelen für die Kombüse", desc: "Runas Köche brauchen frischen Fisch: Angle 5× Südmeer-Makrelen am Kai von Salzhafen (Angeln mit Y) und bringe den Fang zu Runa.", kind: "gather", target: "makrele", count: 5, xp: 540, gold: 520, item: "festmahl", itemCount: 2, x: -165, z: 100, recommendedLevel: 12 },
  { id: "sq_abenteuer_handwerk", chain: "abenteuer", chainName: "Abenteuer von Auralis", giver: "Winzerin Liese", title: "Festtafel in Rebenhain", desc: "Zum Abschluss deiner Abenteuer lädt Liese zum Fest in Rebenhain: Stelle 3 Gegenstände der Kochkunst her (z. B. Rebenhain-Wein aus Trauben) und decke die Festtafel.", kind: "craft", target: "kochen", count: 3, xp: 660, gold: 650, item: "wein", itemCount: 2, gearQuality: 0.4, rewardTitle: "Abenteurer von Auralis", x: -258, z: 52, recommendedLevel: 14 },
  { id: "sq_gebiet_salzhafen", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Hauptmannin Mara", title: "Der Weg nach Salzhafen", desc: "Grauwacht und der Grauwald (Lv. 1–10) haben dich stark gemacht. Jetzt ruft die Küste: Reise in die Hafenstadt Salzhafen (Lv. 10–14) im Südwesten und melde dich bei Hafenmeisterin Runa.", kind: "visit", target: "salzhafen", count: 1, xp: 390, gold: 320, x: -165, z: 92, recommendedLevel: 10, levelMin: 10, levelMax: 14 },
  { id: "sq_gebiet_rebenhain", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Hafenmeisterin Runa", title: "Weinberge von Rebenhain", desc: "Runa schickt dich weiter ins Hügelland: Reise nach Rebenhain (Lv. 12–16) westlich von Salzhafen und sprich mit Winzerin Liese.", kind: "visit", target: "rebenhain", count: 1, xp: 480, gold: 400, x: -258, z: 52, recommendedLevel: 12, levelMin: 12, levelMax: 16 },
  { id: "sq_gebiet_windhoehe", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Winzerin Liese", title: "Auf die Windhöhe", desc: "Liese kennt den Pass nach Norden: Steige zur Windhöhe (Lv. 14–18) hinauf und melde dich bei Bergführer Dorn am Hochland-Lager.", kind: "visit", target: "hochland", count: 1, xp: 600, gold: 500, x: -198, z: -32, recommendedLevel: 14, levelMin: 14, levelMax: 18 },
  { id: "sq_gebiet_frostmark", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Bergführer Dorn", title: "In die Frostmark", desc: "Dorn warnt vor dem Eis, aber der Weg führt weiter: Reise in die verschneite Frostmark (Lv. 16–21) im Nordwesten und suche Eiswächterin Freya.", kind: "visit", target: "frostmark", count: 1, xp: 750, gold: 620, x: -150, z: -185, recommendedLevel: 16, levelMin: 16, levelMax: 21 },
  { id: "sq_gebiet_sturmwacht", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Eiswächterin Freya", title: "Festung Sturmwacht", desc: "Freya schickt dich zurück in die Mitte des Landes: Die Festung Sturmwacht (Lv. 18–24) braucht jeden Kämpfer. Melde dich bei Festungshauptmann Brann.", kind: "visit", target: "festung", count: 1, xp: 870, gold: 720, x: 88, z: 14, recommendedLevel: 18, levelMin: 18, levelMax: 24 },
  { id: "sq_gebiet_nebelmoor", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Festungshauptmann Brann", title: "Ins Nebelmoor", desc: "Brann hat einen Auftrag im Osten: Reise ins Nebelmoor (Lv. 20–25) und finde Sumpfhexe Morla – pass auf die Irrlichter auf.", kind: "visit", target: "moor", count: 1, xp: 1020, gold: 850, x: 175, z: 70, recommendedLevel: 20, levelMin: 20, levelMax: 25 },
  { id: "sq_gebiet_sandmeer", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Sumpfhexe Morla", title: "Durchs Sandmeer", desc: "Morlas Kräuter wachsen nur in der Hitze: Durchquere das Sandmeer (Lv. 22–27) im Südosten und melde dich bei Kapitänin Runa an der Oase.", kind: "visit", target: "wueste", count: 1, xp: 1200, gold: 1000, x: 232, z: -58, recommendedLevel: 22, levelMin: 22, levelMax: 27 },
  { id: "sq_gebiet_aschenlande", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Kapitänin Runa", title: "Die Aschenlande", desc: "Kapitänin Runa zeigt nach Norden, wo der Himmel glüht: Reise in die Aschenlande (Lv. 25–30) mit ihren Lavafeldern und suche Aschenwächterin Kaia.", kind: "visit", target: "aschenlande", count: 1, xp: 1440, gold: 1200, x: 208, z: -188, recommendedLevel: 25, levelMin: 25, levelMax: 30 },
  { id: "sq_gebiet_pirateninsel", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Aschenwächterin Kaia", title: "Zur Pirateninsel", desc: "Kaia kennt ein Schiff: Fahre ab Salzhafen zur Pirateninsel Sturmhafen (Lv. 28–34) und melde dich bei Kapitänin Sable.", kind: "visit", target: "pirateninsel", count: 1, xp: 1740, gold: 1450, x: -285, z: 228, recommendedLevel: 28, levelMin: 28, levelMax: 34 },
  { id: "sq_gebiet_yumara", chain: "gebietsreise", chainName: "🧭 Gebietsreise · Levelweg", giver: "Kapitänin Sable", title: "Yumara, die Dschungelinsel", desc: "Sables letztes Ziel für dich: Segle nach Yumara (Lv. 32–40), die grüne Dschungelinsel im Südosten, und sprich mit Priesterin Amara. Damit hast du ganz Auralis bereist!", kind: "visit", target: "dschungel", count: 1, xp: 2160, gold: 1800, gearQuality: 0.6, rewardTitle: "Weltreisender von Auralis", x: 235, z: 222, recommendedLevel: 32, levelMin: 32, levelMax: 40 },
  // ── Stufe 54: Königssteppe (Nordlande, Level 24–32) – eigene Reihe ──
  { id: "sq_steppe1", chain: "koenigssteppe", chainName: "Königssteppe (Nordlande)", giver: "Grenzwächterin Alva", title: "Willkommen in den Nordlanden", desc: "Reise durchs Nordtor nördlich der Nordwildnis in die Königssteppe und sieh dich in der Feste Königsblick um. Die Steppe ist riesig – nimm dir Zeit, sie zu erkunden!", kind: "visit", target: "koenigssteppe", count: 1, xp: 900, gold: 700, x: 30, z: -430, recommendedLevel: 24 },
  { id: "sq_steppe2", chain: "koenigssteppe", chainName: "Königssteppe (Nordlande)", giver: "Grenzwächterin Alva", title: "Steppenwölfe", desc: "Steppenwölfe jagen unsere Karawanen auf den weiten Straßen der Königssteppe. Erlege 8 von ihnen.", kind: "kill", target: "steppenwolf", count: 8, xp: 1100, gold: 800, x: 60, z: -480, recommendedLevel: 25 },
  { id: "sq_steppe3", chain: "koenigssteppe", chainName: "Königssteppe (Nordlande)", giver: "Händlerin Fenja", title: "Silber aus der Steppe", desc: "In den Felsen der Königssteppe glitzern Silberadern: Baue 6× Silbererz ab (silbern glänzende Felsen, Taste E).", kind: "gather", target: "silbererz", count: 6, xp: 1150, gold: 850, x: 140, z: -470, recommendedLevel: 26 },
  { id: "sq_steppe4", chain: "koenigssteppe", chainName: "Königssteppe (Nordlande)", giver: "Grenzwächterin Alva", title: "Räuber der Königsstraße", desc: "Steppenräuber überfallen Reisende zwischen Feste und Spiegelsee. Vertreibe 8 von ihnen.", kind: "kill", target: "steppenraeuber", count: 8, xp: 1300, gold: 1000, tokens: 80, x: -60, z: -480, recommendedLevel: 27 },
  { id: "sq_steppe5", chain: "koenigssteppe", chainName: "Königssteppe (Nordlande)", giver: "Schmied Baldur", title: "Knochen der Königsruinen", desc: "In den Königsruinen im Nordosten erheben sich die alten Wachen. Zerschlage 6 Königsskelette.", kind: "kill", target: "koenigsskelett", count: 6, xp: 1500, gold: 1200, tokens: 100, x: 190, z: -610, recommendedLevel: 29 },
  { id: "sq_steppe6", chain: "koenigssteppe", chainName: "Königssteppe (Nordlande)", giver: "Grenzwächterin Alva", title: "Varghul, der Steppenkönig", desc: "Varghul, der Steppenkönig, haust in den Königsruinen und hetzt seine Rudel gegen die Feste. Stelle dich dem Weltboss der Nordlande – nimm eine Gruppe mit (simuliert) oder sei sehr gut gerüstet!", kind: "boss", target: "varghul", count: 1, xp: 2200, gold: 2200, tokens: 200, gearQuality: 0.85, rewardTitle: "Bezwinger des Steppenkönigs", x: 205, z: -625, recommendedLevel: 30 },
  // ── Stufe 55: Smaragdlande (Ostlande, Level 28–36) – eigene Reihe ──
  { id: "sq_smaragd1", chain: "smaragdlande", chainName: "Smaragdlande (Ostlande)", giver: "Waldhüterin Liora", title: "Willkommen in den Ostlanden", desc: "Reise durchs Osttor östlich des Sandmeers in die Smaragdlande und sieh dich in Smaragdwacht um. Der Smaragdwald ist riesig – nimm dir Zeit, ihn zu erkunden!", kind: "visit", target: "smaragdlande", count: 1, xp: 1100, gold: 900, x: 560, z: -120, recommendedLevel: 28 },
  { id: "sq_smaragd2", chain: "smaragdlande", chainName: "Smaragdlande (Ostlande)", giver: "Waldhüterin Liora", title: "Smaragdwölfe", desc: "Smaragdwölfe jagen unsere Karawanen auf den Waldstraßen der Smaragdlande. Erlege 8 von ihnen.", kind: "kill", target: "smaragdwolf", count: 8, xp: 1300, gold: 1000, x: 620, z: -180, recommendedLevel: 29 },
  { id: "sq_smaragd3", chain: "smaragdlande", chainName: "Smaragdlande (Ostlande)", giver: "Händler Corin", title: "Silber aus dem Smaragdwald", desc: "In den Felsen der Smaragdlande glitzern Silberadern: Baue 6× Silbererz ab (silbern glänzende Felsen, Taste E).", kind: "gather", target: "silbererz", count: 6, xp: 1350, gold: 1050, x: 660, z: -180, recommendedLevel: 30 },
  { id: "sq_smaragd4", chain: "smaragdlande", chainName: "Smaragdlande (Ostlande)", giver: "Waldhüterin Liora", title: "Räuber der Oststraße", desc: "Waldläufer-Räuber überfallen Reisende zwischen Osttor und Smaragdwacht. Vertreibe 8 von ihnen.", kind: "kill", target: "waldraeuber", count: 8, xp: 1500, gold: 1200, tokens: 90, x: 460, z: -140, recommendedLevel: 31 },
  { id: "sq_smaragd5", chain: "smaragdlande", chainName: "Smaragdlande (Ostlande)", giver: "Schmiedin Yara", title: "Kristallwächter der Ruinen", desc: "In den Kristallruinen im Nordosten erheben sich die alten Wachen. Zerschlage 6 Kristallwächter.", kind: "kill", target: "kristallwaechter", count: 6, xp: 1750, gold: 1450, tokens: 110, x: 800, z: -320, recommendedLevel: 33 },
  { id: "sq_smaragd6", chain: "smaragdlande", chainName: "Smaragdlande (Ostlande)", giver: "Waldhüterin Liora", title: "Sylvaris, Herz des Smaragdwaldes", desc: "Sylvaris, das Herz des Smaragdwaldes, haust in den Kristallruinen und hetzt seine Rudel gegen Smaragdwacht. Stelle dich dem Weltboss der Ostlande – nimm eine Gruppe mit (simuliert) oder sei sehr gut gerüstet!", kind: "boss", target: "sylvaris", count: 1, xp: 2600, gold: 2600, tokens: 220, gearQuality: 0.9, rewardTitle: "Bezwinger des Smaragdherzens", x: 815, z: -335, recommendedLevel: 34 },
  // ── Stufe 57 (Rainer): „Belebe die Welt mit Quests, ganz große Städte
  // oder so“ – neue Kronenstadt Auralia (größte Oberwelt-Stadt, 176 m
  // Mauerring, 4 Viertel, Rathaus/Markt/Handwerk/Gasthaus/Stall) mit
  // eigener langer Questreihe + Stadtleben-Reihen in Grauwacht,
  // Salzhafen, Königsblick und Smaragdwacht. Alle Questgeber stehen in
  // feindfreien Städten/Dörfern/Quest-Orten (siehe SAFE_ZONES Stufe 57).
  { id: "sq_auralia1", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Bürgermeisterin Aurelia", title: "Die Kronenstadt Auralia", desc: "Nordöstlich von Smaragdwacht, am Ende der Nordstraße, liegt die neue Kronenstadt Auralia – die größte Stadt der Oberwelt mit Stadtmauer, vier Vierteln, Rathaus, Kronenmarkt, Handwerkerviertel, Gasthaus und Stall. Reise hin und sieh dich auf dem Kronenplatz um. In der Stadt bist du sicher: Feinde kommen nicht durch die Tore.", kind: "visit", target: "auralia", count: 1, xp: 1600, gold: 1400, x: 660, z: -440, recommendedLevel: 30 },
  { id: "sq_auralia2", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Bürgermeisterin Aurelia", title: "Viertel der Kronenstadt", desc: "Lerne Auralia kennen: Besuche den Kronenmarkt im Osten, das Handwerkerviertel im Nordwesten und das Rathaus im Norden. Die Schilder an den Straßen zeigen dir den Weg.", kind: "visit", target: "auralia-markt", count: 1, xp: 1650, gold: 1450, x: 706, z: -440, recommendedLevel: 30 },
  { id: "sq_auralia3", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Hauptmann Korvin", title: "Wölfe vor den Toren", desc: "Kronenwölfe streifen um die Straßen südlich der Stadt und jagen unsere Karawanen. Erlege 8 von ihnen – aber erst draußen vor den Toren, in Auralia selbst gibt es keine Feinde.", kind: "kill", target: "kronenwolf", count: 8, xp: 1800, gold: 1550, x: 620, z: -322, recommendedLevel: 31 },
  { id: "sq_auralia4", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Schmiedemeisterin Inka", title: "Silber für die Kronenschmiede", desc: "Die Kronenschmiede im Handwerkerviertel braucht Silber: Baue 8× Silbererz an den silbernen Felsen rund um Auralia ab (Taste E).", kind: "gather", target: "silbererz", count: 8, xp: 1850, gold: 1600, item: "silberbarren", itemCount: 2, x: 560, z: -360, recommendedLevel: 31 },
  { id: "sq_auralia5", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Hauptmann Korvin", title: "Räuber der Kronenstraßen", desc: "Kronenräuber überfallen Reisende auf den Straßen vor den Toren von Auralia. Vertreibe 8 von ihnen, damit Händler und Questgeber wieder sicher in die Stadt kommen.", kind: "kill", target: "kronenraeuber", count: 8, xp: 2000, gold: 1750, tokens: 110, x: 660, z: -318, recommendedLevel: 32 },
  { id: "sq_auralia6", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Händlerin Priya", title: "Waren für den Kronenmarkt", desc: "Der Kronenmarkt braucht frische Ware: Stelle 8 Gegenstände an den Stationen im Handwerkerviertel oder am Markt her (alle Berufe gibt es in Auralia).", kind: "craft", target: "any", count: 8, xp: 2050, gold: 1900, x: 596, z: -470, recommendedLevel: 32 },
  { id: "sq_auralia7", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Bürgermeisterin Aurelia", title: "Audienz im Rathaus", desc: "Komm ins Rathaus im Norden der Stadt – der Rat von Auralia will den Helden sehen, der unsere Straßen sicher gemacht hat.", kind: "visit", target: "auralia-rathaus", count: 1, xp: 2100, gold: 1850, x: 660, z: -486, recommendedLevel: 33 },
  { id: "sq_auralia8", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Hauptmann Korvin", title: "Golems im Smaragdwald", desc: "Smaragdgolems trampeln die Holzfällerwege östlich und nördlich der Stadt nieder. Zerschlage 2 von ihnen.", kind: "kill", target: "smaragdgolem", count: 2, xp: 2300, gold: 2050, tokens: 130, x: 770, z: -500, recommendedLevel: 34 },
  { id: "sq_auralia9", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Schmiedemeisterin Inka", title: "Kristalle der Ruinen", desc: "Für die Krone des Rathauses brauchen wir Kristall: Zerschlage 6 Kristallwächter in den Kristallruinen südöstlich von Auralia und bringe ihre Splitter mit.", kind: "kill", target: "kristallwaechter", count: 6, xp: 2500, gold: 2250, tokens: 150, item: "edelstein", itemCount: 2, x: 800, z: -320, recommendedLevel: 35 },
  { id: "sq_auralia10", chain: "auralia", chainName: "Kronenstadt Auralia", giver: "Bürgermeisterin Aurelia", title: "Ehrenbürger von Auralia", desc: "Du hast Auralia belebt und beschützt: Straßen sicher, Markt voll, Schmiede heiß. Stelle dich noch einmal Sylvaris, dem Herz des Smaragdwaldes, in den Kristallruinen – dann ernennt dich der Rat zum Ehrenbürger der Kronenstadt.", kind: "boss", target: "sylvaris", count: 1, xp: 3200, gold: 3200, tokens: 260, gearQuality: 0.92, rewardTitle: "Ehrenbürger von Auralia", x: 815, z: -335, recommendedLevel: 36 },
  // ── Stufe 57: Stadtleben Grauwacht (neue Questgeberin am Markt) ──
  { id: "sq_leben_grau1", chain: "stadtleben-grauwacht", chainName: "Stadtleben · Grauwacht", giver: "Marktfrau Jette", title: "Markttag in Grauwacht", desc: "Heute ist Markttag! Für meine Stände brauche ich Kräuter: Ernte 8× Heilkraut rund um Grauwacht (Taste E). In der Stadt selbst bist du sicher – Feinde bleiben draußen.", kind: "gather", target: "kraut", count: 8, xp: 120, gold: 90, x: -40, z: 20, recommendedLevel: 3 },
  { id: "sq_leben_grau2", chain: "stadtleben-grauwacht", chainName: "Stadtleben · Grauwacht", giver: "Marktfrau Jette", title: "Holz für die Marktstände", desc: "Die Marktstände wackeln: Fälle 10× Grünholz im Grünwald westlich der Stadt (Taste E).", kind: "gather", target: "holz", count: 10, xp: 150, gold: 110, x: -72, z: 6, recommendedLevel: 4 },
  { id: "sq_leben_grau3", chain: "stadtleben-grauwacht", chainName: "Stadtleben · Grauwacht", giver: "Marktfrau Jette", title: "Wölfe am Waldrand", desc: "Grauwölfe kommen immer näher an die Stadt – noch kommen sie nicht hinein, aber die Sammler trauen sich nicht mehr raus. Erlege 6 Grauwölfe im Grünwald.", kind: "kill", target: "wolf", count: 6, xp: 190, gold: 140, x: -72, z: 6, recommendedLevel: 5 },
  { id: "sq_leben_grau4", chain: "stadtleben-grauwacht", chainName: "Stadtleben · Grauwacht", giver: "Marktfrau Jette", title: "Handgemacht in Grauwacht", desc: "Stelle 5 Gegenstände an einer Station beim Meister her – der Markt kauft alles Handgemachte.", kind: "craft", target: "any", count: 5, xp: 230, gold: 190, x: 0, z: 72, recommendedLevel: 6 },
  { id: "sq_leben_grau5", chain: "stadtleben-grauwacht", chainName: "Stadtleben · Grauwacht", giver: "Marktfrau Jette", title: "Banditen an der Küste", desc: "Küstenbanditen überfallen die Händler auf dem Weg nach Salzhafen. Vertreibe 6 von ihnen an der Banditenküste südöstlich der Stadt.", kind: "kill", target: "bandit", count: 6, xp: 300, gold: 240, x: 46, z: 104, recommendedLevel: 7 },
  { id: "sq_leben_grau6", chain: "stadtleben-grauwacht", chainName: "Stadtleben · Grauwacht", giver: "Marktfrau Jette", title: "Botengang nach Salzhafen", desc: "Bring meine Bestellliste in die Hafenstadt Salzhafen im Westen – die Küstenstraße über Grünau führt dich hin. Dort wartet Fischer Tammo mit neuen Aufgaben.", kind: "visit", target: "salzhafen", count: 1, xp: 340, gold: 280, item: "festmahl", itemCount: 1, x: -165, z: 92, recommendedLevel: 8 },
  // ── Stufe 57: Stadtleben Salzhafen ──
  { id: "sq_leben_hafen1", chain: "stadtleben-salzhafen", chainName: "Stadtleben · Salzhafen", giver: "Fischer Tammo", title: "Netze flicken in Salzhafen", desc: "Meine Netze sind zerrissen und die Boote brauchen Holz: Fälle 8× Grünholz westlich der Hafenstadt (Taste E). Am Kai und in der Stadt bist du sicher.", kind: "gather", target: "holz", count: 8, xp: 320, gold: 260, x: -200, z: 60, recommendedLevel: 9 },
  { id: "sq_leben_hafen2", chain: "stadtleben-salzhafen", chainName: "Stadtleben · Salzhafen", giver: "Fischer Tammo", title: "Kräuter für die Schiffsküche", desc: "Die Schiffsköche zahlen gut für Kräuter: Ernte 10× Heilkraut rund um Salzhafen und Grünau.", kind: "gather", target: "kraut", count: 10, xp: 360, gold: 300, x: -120, z: 40, recommendedLevel: 10 },
  { id: "sq_leben_hafen3", chain: "stadtleben-salzhafen", chainName: "Stadtleben · Salzhafen", giver: "Fischer Tammo", title: "Räuber auf der Rebenstraße", desc: "Rebenräuber überfallen die Karren zwischen Salzhafen und Rebenhain. Vertreibe 6 von ihnen.", kind: "kill", target: "rebenraeuber", count: 6, xp: 430, gold: 360, x: -246, z: 20, recommendedLevel: 11 },
  { id: "sq_leben_hafen4", chain: "stadtleben-salzhafen", chainName: "Stadtleben · Salzhafen", giver: "Fischer Tammo", title: "Ware für den Hafenmarkt", desc: "Stelle 6 Gegenstände an einer Station her – der Hafenmarkt von Salzhafen nimmt alles, was schwimmt oder glänzt.", kind: "craft", target: "any", count: 6, xp: 480, gold: 420, x: -165, z: 92, recommendedLevel: 12 },
  { id: "sq_leben_hafen5", chain: "stadtleben-salzhafen", chainName: "Stadtleben · Salzhafen", giver: "Fischer Tammo", title: "Freund der Hafenstadt", desc: "Die Hafenstadt lebt wieder: Boote heil, Markt voll, Straßen sicher. Erlege noch 6 Hügelwölfe in den Hügeln westlich von Salzhafen, dann bist du hier Ehrenfischer.", kind: "kill", target: "huegelwolf", count: 6, xp: 560, gold: 500, gearQuality: 0.45, rewardTitle: "Freund von Salzhafen", x: -228, z: 36, recommendedLevel: 13 },
  // ── Stufe 57: Stadtleben Feste Königsblick (Nordlande) ──
  { id: "sq_leben_feste1", chain: "stadtleben-koenigsblick", chainName: "Stadtleben · Königsblick", giver: "Bäckerin Signe", title: "Brot für die Feste", desc: "Die Feste Königsblick wächst – jetzt mit Vorstadt vor den Palisaden! Für meine Öfen brauche ich Holz: Fälle 10× Holz in der Steppe (Taste E). In Feste und Vorstadt bist du sicher.", kind: "gather", target: "holz", count: 10, xp: 1150, gold: 950, x: -60, z: -380, recommendedLevel: 25 },
  { id: "sq_leben_feste2", chain: "stadtleben-koenigsblick", chainName: "Stadtleben · Königsblick", giver: "Bäckerin Signe", title: "Kräuter der Königssteppe", desc: "Steppenkraut macht das Brot würzig: Ernte 10× Kräuter in der Königssteppe.", kind: "gather", target: "kraut", count: 10, xp: 1250, gold: 1050, x: -90, z: -450, recommendedLevel: 26 },
  { id: "sq_leben_feste3", chain: "stadtleben-koenigsblick", chainName: "Stadtleben · Königsblick", giver: "Bäckerin Signe", title: "Wölfe um die Vorstadt", desc: "Steppenwölfe schleichen um die neue Vorstadt – hinein kommen sie nicht, aber die Kinder trauen sich nicht zum Brunnen. Erlege 8 Steppenwölfe draußen in der Steppe.", kind: "kill", target: "steppenwolf", count: 8, xp: 1400, gold: 1200, x: 60, z: -480, recommendedLevel: 27 },
  { id: "sq_leben_feste4", chain: "stadtleben-koenigsblick", chainName: "Stadtleben · Königsblick", giver: "Bäckerin Signe", title: "Silber für den Festmarkt", desc: "Der Festmarkt braucht Silberware: Baue 6× Silbererz an den silbernen Felsen der Steppe ab.", kind: "gather", target: "silbererz", count: 6, xp: 1500, gold: 1300, item: "silberbarren", itemCount: 1, x: 140, z: -470, recommendedLevel: 28 },
  { id: "sq_leben_feste5", chain: "stadtleben-koenigsblick", chainName: "Stadtleben · Königsblick", giver: "Bäckerin Signe", title: "Räuber der Oststraße", desc: "Steppenräuber lauern auf der Oststraße Richtung Aschenlande und Auralia. Vertreibe 8 von ihnen, dann ist die Feste wieder ein sicherer, lebendiger Ort.", kind: "kill", target: "steppenraeuber", count: 8, xp: 1700, gold: 1500, gearQuality: 0.7, rewardTitle: "Freund der Feste Königsblick", x: 150, z: -408, recommendedLevel: 29 },
  // ── Stufe 57: Stadtleben Smaragdwacht (Ostlande) ──
  { id: "sq_leben_smaragd1", chain: "stadtleben-smaragdwacht", chainName: "Stadtleben · Smaragdwacht", giver: "Gärtnerin Yuna Ost", title: "Gärten von Smaragdwacht", desc: "Smaragdwacht wächst – jetzt mit Vorstadt vor den Palisaden! Für meine Beete brauche ich Kräuter: Ernte 10× Kräuter im Smaragdwald. In Stadt und Vorstadt bist du sicher.", kind: "gather", target: "kraut", count: 10, xp: 1400, gold: 1150, x: 620, z: -60, recommendedLevel: 29 },
  { id: "sq_leben_smaragd2", chain: "stadtleben-smaragdwacht", chainName: "Stadtleben · Smaragdwacht", giver: "Gärtnerin Yuna Ost", title: "Holz für die Vorstadt", desc: "Die neuen Häuser der Vorstadt brauchen Bauholz: Fälle 10× Holz im Smaragdwald (Taste E).", kind: "gather", target: "holz", count: 10, xp: 1500, gold: 1250, x: 640, z: -300, recommendedLevel: 30 },
  { id: "sq_leben_smaragd3", chain: "stadtleben-smaragdwacht", chainName: "Stadtleben · Smaragdwacht", giver: "Gärtnerin Yuna Ost", title: "Wölfe um die Gärten", desc: "Smaragdwölfe streifen um die Gärten vor der Stadt – hinein kommen sie nicht. Erlege 8 von ihnen draußen im Wald.", kind: "kill", target: "smaragdwolf", count: 8, xp: 1650, gold: 1400, x: 620, z: -180, recommendedLevel: 31 },
  { id: "sq_leben_smaragd4", chain: "stadtleben-smaragdwacht", chainName: "Stadtleben · Smaragdwacht", giver: "Gärtnerin Yuna Ost", title: "Ware für den Waldmarkt", desc: "Stelle 6 Gegenstände an einer Station her – der Waldmarkt von Smaragdwacht kauft Handgemachtes aus dem ganzen Osten.", kind: "craft", target: "any", count: 6, xp: 1750, gold: 1550, x: 560, z: -120, recommendedLevel: 32 },
  { id: "sq_leben_smaragd5", chain: "stadtleben-smaragdwacht", chainName: "Stadtleben · Smaragdwacht", giver: "Gärtnerin Yuna Ost", title: "Straße nach Auralia", desc: "Nördlich von Smaragdwacht liegt die große Kronenstadt Auralia. Waldläufer-Räuber machen die Nordstraße unsicher: Vertreibe 8 von ihnen und reise dann weiter nach Auralia – Bürgermeisterin Aurelia wartet dort mit Arbeit.", kind: "kill", target: "waldraeuber", count: 8, xp: 1950, gold: 1750, gearQuality: 0.75, rewardTitle: "Freund von Smaragdwacht", x: 580, z: -280, recommendedLevel: 33 },
  // ── Stufe 60 (Rainer): Fraktion 2 – Mondlande, Heimat der Nachtwacht ──
  // Eigene große Map im Westen (Schiff ab Salzhafen). Die Kette führt vom
  // Start in Noctara (Level 1) über Silberküste, Mondsee und Schattenmoor
  // bis zu den Leerenruinen und Weltboss Selunara (Level 36).
  { id: "mond1", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Archivarin Selene", title: "Willkommen in Noctara", desc: "Willkommen in Noctara, Hauptstadt der Nachtwacht! Mondwölfe streifen vor den Toren im Mondwald. Erlege 6 von ihnen – in der Stadt bist du sicher, Feinde stehen nur draußen.", kind: "kill", target: "mondwolf", count: 6, xp: 70, gold: 45, x: -900, z: -40, recommendedLevel: 1 },
  { id: "mond2", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Archivarin Selene", title: "Holz für die Laternen", desc: "Noctara ist die Stadt der tausend Laternen. Sammle 8× Holz an den markierten Bäumen im Mondwald (Taste E), damit die Laternenpfähle repariert werden.", kind: "gather", target: "holz", count: 8, xp: 85, gold: 55, x: -900, z: -110, recommendedLevel: 2 },
  { id: "mond3", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Hauptmannin Vespera", title: "Schatten vor dem Osttor", desc: "Schattenläufer der Leere schleichen vor dem Osttor von Noctara. Vertreibe 6 von ihnen auf der Straße nach Silberdorf.", kind: "kill", target: "schattenlaeufer", count: 6, xp: 130, gold: 85, tokens: 15, x: -880, z: 20, recommendedLevel: 4 },
  { id: "mond4", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Dorfälteste Mira Silber", title: "Silberdorf braucht Hilfe", desc: "Reise auf der Oststraße nach Silberdorf. Mondspinnen haben sich in den Wiesen südlich des Dorfs eingenistet – erlege 7 von ihnen.", kind: "kill", target: "mondspinne", count: 7, xp: 190, gold: 130, x: -800, z: 170, recommendedLevel: 6 },
  { id: "mond5", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Hafenmeisterin Ondine Mond", title: "Der Hafen der Nachtwacht", desc: "Weiter nach Mondhafen an der Silberküste! Strandräuber überfallen unsere Fischer südlich des Hafens. Vertreibe 7 von ihnen.", kind: "kill", target: "strandpirat-mond", count: 7, xp: 280, gold: 200, x: -680, z: 140, recommendedLevel: 8 },
  { id: "mond6", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Hafenmeisterin Ondine Mond", title: "Mondblumen fürs Archiv", desc: "Das Archiv von Noctara braucht Mondblumen. Ernte 6× Kraut an den leuchtenden Kräutern der Silberküste und im Mondwald (Taste E).", kind: "gather", target: "kraut", count: 6, xp: 340, gold: 240, x: -760, z: 60, recommendedLevel: 10 },
  { id: "mond7", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Archivarin Selene", title: "Nordstraße zum Mondsee", desc: "Die Nordstraße führt zum Mondsee. Sternenwölfe jagen dort die Reisenden – erlege 8 von ihnen am Seeufer.", kind: "kill", target: "sternenwolf", count: 8, xp: 520, gold: 380, tokens: 25, x: -860, z: -250, recommendedLevel: 13 },
  { id: "mond8", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Seherin Luma", title: "Sternenau in Not", desc: "In Sternenau nördlich des Mondsees warten wir auf dich. Leerengeister spuken in den Sternenwiesen – banne 7 von ihnen.", kind: "kill", target: "leerengestalt", count: 7, xp: 700, gold: 520, x: -1080, z: -400, recommendedLevel: 16 },
  { id: "mond9", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Seherin Luma", title: "Silber der Sternenlande", desc: "Baue 8× Silbererz an den Silberadern rund um Mondsee und Sternenau ab (Taste E) – Noctaras Schmiede zahlt gut dafür.", kind: "gather", target: "silbererz", count: 8, xp: 820, gold: 650, x: -960, z: -330, recommendedLevel: 18 },
  { id: "mond10", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Schattenjägerin Rhea", title: "Ins Schattenmoor", desc: "Westlich von Noctara liegt das Schattenmoor. Moorschatten lauern im Nebel – vernichte 8 von ihnen. Das Schattenlager ist dein sicherer Stützpunkt.", kind: "kill", target: "moorschatten", count: 8, xp: 1050, gold: 800, tokens: 35, x: -1240, z: 90, recommendedLevel: 20 },
  { id: "mond11", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Schattenjägerin Rhea", title: "Die Moorhexe von Schatten", desc: "Eine Schattenhexe führt die Moorschatten an. Erlege 5 Schattenhexen im tiefen Schattenmoor.", kind: "kill", target: "schattenhexe", count: 5, xp: 1250, gold: 980, x: -1280, z: 130, recommendedLevel: 23 },
  { id: "mond12", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Kristallwächterin Aya", title: "Kristallberge", desc: "In den Kristallbergen westlich der Sternenlande wachen Kristallgolems über alte Adern. Zerschlage 6 von ihnen.", kind: "kill", target: "kristallgolem-mond", count: 6, xp: 1550, gold: 1250, gearQuality: 0.7, x: -1290, z: -260, recommendedLevel: 26 },
  { id: "mond13", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Kristallwächterin Aya", title: "Wächter der Leerenruinen", desc: "Die Leerenruinen im fernen Nordwesten erwachen. Leerenwächter patrouillieren zwischen den Säulen – vernichte 8 von ihnen.", kind: "kill", target: "leerenwaechter", count: 8, xp: 1900, gold: 1600, tokens: 50, x: -1260, z: -540, recommendedLevel: 29 },
  { id: "mond14", chain: "mondlande", chainName: "Mondlande · Nachtwacht", giver: "Archivarin Selene", title: "Selunara, Herrin der Mondlande", desc: "Selunara, die Mondkönigin der Leere, thront in der Arena hinter den Leerenruinen. Stelle dich ihr – am besten mit Gruppe. Ihr Fall macht dich zum Helden der Nachtwacht.", kind: "boss", target: "selunara", count: 1, xp: 3200, gold: 3000, tokens: 120, rep: 150, gearQuality: 0.92, rewardTitle: "Held der Mondlande", x: -1330, z: -610, recommendedLevel: 34 },
  // Stadtleben Noctara (parallel zur Mondlande-Kette)
  { id: "sq_leben_noctara1", chain: "stadtleben-noctara", chainName: "Stadtleben · Noctara", giver: "Laternenmeisterin Fia", title: "Tausend Laternen", desc: "Für die Laternen von Noctara brauche ich Holz: Sammle 10× Holz im Mondwald vor den Toren. In der Stadt bist du sicher.", kind: "gather", target: "holz", count: 10, xp: 160, gold: 140, x: -920, z: -90, recommendedLevel: 3 },
  { id: "sq_leben_noctara2", chain: "stadtleben-noctara", chainName: "Stadtleben · Noctara", giver: "Laternenmeisterin Fia", title: "Wölfe vor dem Westtor", desc: "Mondwölfe heulen vor dem Westtor und erschrecken die Händler. Erlege 7 von ihnen draußen vor der Mauer.", kind: "kill", target: "mondwolf", count: 7, xp: 320, gold: 280, x: -1140, z: -40, recommendedLevel: 7 },
  { id: "sq_leben_noctara3", chain: "stadtleben-noctara", chainName: "Stadtleben · Noctara", giver: "Händlerin Liora Mond", title: "Ware für den Mondmarkt", desc: "Stelle 6 Gegenstände an einer Station im Handwerkerviertel von Noctara her – der Mondmarkt kauft Handgemachtes aus den ganzen Mondlanden.", kind: "craft", target: "any", count: 6, xp: 650, gold: 600, x: -1020, z: -40, recommendedLevel: 12 },
  { id: "sq_leben_noctara4", chain: "stadtleben-noctara", chainName: "Stadtleben · Noctara", giver: "Hauptmannin Vespera", title: "Straße nach Mondhafen", desc: "Schattenläufer machen die Oststraße nach Silberdorf und Mondhafen unsicher. Vertreibe 8 von ihnen und halte die Straße offen.", kind: "kill", target: "schattenlaeufer", count: 8, xp: 950, gold: 850, gearQuality: 0.65, rewardTitle: "Freund von Noctara", x: -860, z: 40, recommendedLevel: 15 },
  // ── Stufe 61 (Rainer): Fraktion 2 wird wie Fraktion 1 aufgebaut, aber
  // im eigenen silber-violetten Stil: Dörfer mit Missionen, Kreaturen
  // und eigene Dungeons – keine Kopie von Grauwacht. ──────────────────
  // Dorfleben Silberdorf + Silberhain (Silberküste)
  { id: "sq_silber1", chain: "dorfleben-silberkueste", chainName: "Dorfleben · Silberküste", giver: "Dorfälteste Mira Silber", title: "Silberhirsche in den Wiesen", desc: "Silberhirsche zertrampeln die Gärten südlich von Silberdorf. Vertreibe 6 von ihnen – im Dorf selbst bist du sicher, sie stehen nur draußen in den Wiesen.", kind: "kill", target: "silberhirsch", count: 6, xp: 220, gold: 160, x: -800, z: 190, recommendedLevel: 7 },
  { id: "sq_silber2", chain: "dorfleben-silberkueste", chainName: "Dorfleben · Silberküste", giver: "Fischerin Alba Silber", title: "Krabben von Silberhain", desc: "Nördlich an der Küste liegt unser Fischerdorf Silberhain. Silberkrabben knacken dort die Netze der Fischer – erlege 8 von ihnen in den Wiesen nördlich vor dem Dorf.", kind: "kill", target: "kuestenkrabbe-mond", count: 8, xp: 340, gold: 260, x: -700, z: -130, recommendedLevel: 9 },
  { id: "sq_silber3", chain: "dorfleben-silberkueste", chainName: "Dorfleben · Silberküste", giver: "Fischerin Alba Silber", title: "Holz für die Fischerboote", desc: "Für neue Boote in Silberhain brauche ich Holz: Sammle 10× Holz an den markierten Bäumen im Silberhain-Wald (Taste E).", kind: "gather", target: "holz", count: 10, xp: 420, gold: 340, x: -740, z: -60, recommendedLevel: 10 },
  { id: "sq_silber4", chain: "dorfleben-silberkueste", chainName: "Dorfleben · Silberküste", giver: "Dorfälteste Mira Silber", title: "Mondbären im Mondwald", desc: "Mondbären sind aus dem Mondwald an die Silberküste gewandert und plündern die Vorräte. Erlege 5 von ihnen westlich von Silberdorf.", kind: "kill", target: "mondbaer", count: 5, xp: 620, gold: 520, gearQuality: 0.55, rewardTitle: "Freund der Silberküste", x: -880, z: 90, recommendedLevel: 12 },
  // Hafenleben Mondhafen
  { id: "sq_mondhafen1", chain: "hafenleben-mondhafen", chainName: "Hafenleben · Mondhafen", giver: "Hafenmeisterin Ondine Mond", title: "Der Weg übers Festland", desc: "Merke dir, Reisender: Alle Länder sind ein Festland. Die Weststraße führt bei Silberhain durchs Westgrenzland, und der Mondtunnel südlich vor Noctara geht kostenlos in die Unterstadt. Sieh dir den Mondtunnel an.", kind: "visit", target: "mondbahnhof", count: 1, xp: 420, gold: 340, x: -1020, z: 66, recommendedLevel: 8 },
  { id: "sq_mondhafen2", chain: "hafenleben-mondhafen", chainName: "Hafenleben · Mondhafen", giver: "Hafenmeisterin Ondine Mond", title: "Strandräuber am Kai", desc: "Strandräuber lauern westlich von Mondhafen auf unsere Fischer. Vertreibe 8 von ihnen – im Hafen selbst halten die Wachen alles feindfrei.", kind: "kill", target: "strandpirat-mond", count: 8, xp: 480, gold: 400, x: -720, z: 210, recommendedLevel: 10 },
  { id: "sq_mondhafen3", chain: "hafenleben-mondhafen", chainName: "Hafenleben · Mondhafen", giver: "Lagerverwalter Bram Mond", title: "Ware für den Mondmarkt", desc: "Stelle 5 Gegenstände an der Werkbank in Mondhafen oder Noctara her – der Mondmarkt zahlt für Handgemachtes aus den Mondlanden.", kind: "craft", target: "any", count: 5, xp: 560, gold: 520, x: -640, z: 190, recommendedLevel: 11 },
  // Sternenau & Mondsee
  { id: "sq_sternenau1", chain: "sternenau", chainName: "Sternenau & Mondsee", giver: "Seherin Luma", title: "Schatteneber der Sternenwiesen", desc: "Schatteneber wühlen die Sternenwiesen südlich von Sternenau um. Erlege 7 von ihnen – im Dorf bist du sicher.", kind: "kill", target: "schatteneber", count: 7, xp: 780, gold: 640, x: -1140, z: -300, recommendedLevel: 15 },
  { id: "sq_sternenau2", chain: "sternenau", chainName: "Sternenau & Mondsee", giver: "Wirtin Stella Stern", title: "Mondblumen fürs Gasthaus", desc: "Für mein Gasthaus „Zur Sternenlaterne“ in Sternenau brauche ich Mondblumen: Ernte 8× Kraut an den leuchtenden Kräutern rund um den Mondsee (Taste E).", kind: "gather", target: "kraut", count: 8, xp: 900, gold: 760, x: -980, z: -320, recommendedLevel: 17 },
  // Kristalldorf (Kristallberge)
  { id: "sq_kristall1", chain: "kristalldorf", chainName: "Kristalldorf · Kristallberge", giver: "Bergmeisterin Ilya Kristall", title: "Willkommen im Kristalldorf", desc: "Reise von Noctara nach Westen in die Kristallberge und sieh dir unser Bergdorf Kristalldorf an – violette Kristalle, Laternen und die Kristallschmiede warten.", kind: "visit", target: "kristalldorf", count: 1, xp: 700, gold: 500, x: -1220, z: -180, recommendedLevel: 18 },
  { id: "sq_kristall2", chain: "kristalldorf", chainName: "Kristalldorf · Kristallberge", giver: "Bergmeisterin Ilya Kristall", title: "Kristallspinnen in den Stollen", desc: "Kristallspinnen haben sich in den Außenstollen östlich des Dorfs eingenistet. Erlege 8 von ihnen – im Dorf selbst steht kein Feind.", kind: "kill", target: "kristallspinne", count: 8, xp: 1150, gold: 950, x: -1150, z: -210, recommendedLevel: 21 },
  { id: "sq_kristall3", chain: "kristalldorf", chainName: "Kristalldorf · Kristallberge", giver: "Bergmeisterin Ilya Kristall", title: "Silber für die Kristallschmiede", desc: "Baue 10× Silbererz an den Silberadern der Kristallberge ab (Taste E) – unsere Kristallschmiede macht daraus die Klingen der Nachtwacht.", kind: "gather", target: "silbererz", count: 10, xp: 1300, gold: 1100, x: -1280, z: -230, recommendedLevel: 23 },
  // Eigene Dungeons der Mondlande (Stufe 61)
  { id: "sq_mond_dungeon1", chain: "mond-dungeons", chainName: "Dungeons der Mondlande", giver: "Schattenjägerin Rhea", title: "Katakomben des Schattenmoors", desc: "Unter dem Schattenmoor liegen die Katakomben der ersten Nachtwacht – doch Moorschatten haben sie besetzt. Betritt die Katakomben östlich des Schattenlagers und besiege die Moorhexe Vessara in der Tiefe.", kind: "dungeon", target: "schattenkatakomben", count: 1, xp: 1200, gold: 1000, gearQuality: 0.6, rewardTitle: "Katakomben-Läufer", x: -1120, z: 70, recommendedLevel: 14 },
  { id: "sq_mond_dungeon2", chain: "mond-dungeons", chainName: "Dungeons der Mondlande", giver: "Bergmeisterin Ilya Kristall", title: "Die Kristallminen von Noctara", desc: "Tief in den Kristallminen westlich des Kristalldorfs ist der Kristallwächter erwacht und versiegelt die Adern. Betritt die Minen und zerschlage ihn.", kind: "dungeon", target: "kristallminen", count: 1, xp: 1700, gold: 1450, gearQuality: 0.72, rewardTitle: "Kristallbrecher", x: -1310, z: -250, recommendedLevel: 20 },
  { id: "sq_mond_dungeon3", chain: "mond-dungeons", chainName: "Dungeons der Mondlande", giver: "Archivarin Selene", title: "Das Archiv der Leere", desc: "Unter den Leerenruinen liegt das Archiv der Leere – die verbotenen Schriften der Nachtwacht. Der Leerenarchivar bewacht sie. Betritt das Archiv und bringe die Schriften zurück ans Licht.", kind: "dungeon", target: "archiv-der-leere", count: 1, xp: 2400, gold: 2100, tokens: 60, gearQuality: 0.85, rewardTitle: "Hüter des Archivs", x: -1260, z: -520, recommendedLevel: 28 },
];


// ─────────────────────────────────────────────────────────────────────────────
// Stufe 17: Quest-Marker über NPC-Köpfen, auf Minimap und Weltkarte.
//   available = Quest kann angenommen/gestartet werden  → goldenes „!“
//   ready     = Ziel erreicht, Belohnung abgabebereit   → goldenes „?“
//   active    = Quest läuft bereits                     → graues „?“
// Nur die jeweils aktuelle Quest einer Kette zählt (Story, Nebenquest-Kette,
// Regions-Reihen parallel, legendäre Quest) – nichts wird vorgespammt.
// ─────────────────────────────────────────────────────────────────────────────
export const SIDE_QUESTS: SideQuestDef[] = [
  ...scaleXZ(SIDE_QUESTS_RAW),
  // Stufe 62/63/64: Quest-Ziele sind Rohkoordinaten und werden wie
  // SIDE_QUESTS_RAW auf die 1326-m-Welt skaliert (Marker/Distanz).
  ...scaleXZ<SideQuestDef>([
  // ── Stufe 62 (Rainer): Fraktion 2 viel voller – vier neue
  // Questreihen in den Mondlanden, wie bei Fraktion 1, eigener Stil.
  // Silberküste leben (Silberhain/Silberdorf/Mondhafen, Lv. 5–12)
  { id: "sq62_silber1", chain: "silberkueste-leben", chainName: "Silberküste · Dorfleben", giver: "Kräuterfrau Sanna Silber", title: "Silberhirsche vor den Gärten", desc: "Silberhirsche fressen unsere Gartenbeete südlich von Silberdorf leer. Vertreibe 7 von ihnen – im Dorf selbst bist du sicher, sie stehen nur draußen in den Wiesen.", kind: "kill", target: "silberhirsch", count: 7, xp: 260, gold: 190, x: -800, z: 195, recommendedLevel: 5 },
  { id: "sq62_silber2", chain: "silberkueste-leben", chainName: "Silberküste · Dorfleben", giver: "Kräuterfrau Sanna Silber", title: "Mondblumen für den Heiltrank", desc: "Für meine Heiltränke brauche ich Mondblumen: Ernte 8× Kraut an den leuchtenden Kräutern der Silberküste (Taste E).", kind: "gather", target: "kraut", count: 8, xp: 380, gold: 280, x: -740, z: 40, recommendedLevel: 7 },
  { id: "sq62_silber3", chain: "silberkueste-leben", chainName: "Silberküste · Dorfleben", giver: "Hafenwächterin Livia Mond", title: "Strandräuber am Westkai", desc: "Strandräuber lauern westlich von Mondhafen auf unsere Fischerboote. Vertreibe 8 von ihnen – im Hafen halten unsere Stadtwächter (Level 20) alles feindfrei.", kind: "kill", target: "strandpirat-mond", count: 8, xp: 540, gold: 430, x: -720, z: 210, recommendedLevel: 9 },
  { id: "sq62_silber4", chain: "silberkueste-leben", chainName: "Silberküste · Dorfleben", giver: "Hafenwächterin Livia Mond", title: "Netze, Boote, Mondmarkt", desc: "Stelle 6 Gegenstände an einer Station in Mondhafen oder Noctara her – der Mondmarkt kauft Handgemachtes aus der ganzen Silberküste.", kind: "craft", target: "any", count: 6, xp: 720, gold: 650, x: -640, z: 190, recommendedLevel: 11 },
  { id: "sq62_silber5", chain: "silberkueste-leben", chainName: "Silberküste · Dorfleben", giver: "Kräuterfrau Sanna Silber", title: "Mondspinnen in den Silberwiesen", desc: "Mondspinnen haben sich in den Wiesen zwischen Silberdorf und Silberhain eingenistet. Erlege 8 von ihnen, dann ist die Küstenstraße wieder sicher.", kind: "kill", target: "mondspinne", count: 8, xp: 880, gold: 760, gearQuality: 0.55, rewardTitle: "Freund der Silberküste", x: -760, z: 20, recommendedLevel: 12 },
  // Noctara Archiv & Stadt (Lv. 8–18)
  { id: "sq62_noctara1", chain: "noctara-archiv", chainName: "Noctara · Archiv & Stadt", giver: "Bibliothekarin Noa Mond", title: "Holz für die Archivregale", desc: "Das Archiv von Noctara braucht neue Regale: Sammle 10× Holz an den markierten Bäumen im Mondwald vor den Toren (Taste E). In der Stadt bist du sicher.", kind: "gather", target: "holz", count: 10, xp: 420, gold: 340, x: -900, z: -110, recommendedLevel: 8 },
  { id: "sq62_noctara2", chain: "noctara-archiv", chainName: "Noctara · Archiv & Stadt", giver: "Bibliothekarin Noa Mond", title: "Schatten auf der Oststraße", desc: "Schattenläufer überfallen Händler auf der Oststraße nach Silberdorf. Vertreibe 8 von ihnen und halte die Straße offen.", kind: "kill", target: "schattenlaeufer", count: 8, xp: 680, gold: 560, x: -880, z: 30, recommendedLevel: 11 },
  { id: "sq62_noctara3", chain: "noctara-archiv", chainName: "Noctara · Archiv & Stadt", giver: "Bibliothekarin Noa Mond", title: "Silber für die Mondschmiede", desc: "Baue 8× Silbererz an den Silberadern rund um Mondsee und Sternenau ab (Taste E) – die Mondschmiede macht daraus die Klingen unserer Stadtwächter.", kind: "gather", target: "silbererz", count: 8, xp: 950, gold: 800, x: -960, z: -330, recommendedLevel: 14 },
  { id: "sq62_noctara4", chain: "noctara-archiv", chainName: "Noctara · Archiv & Stadt", giver: "Bibliothekarin Noa Mond", title: "Mondbären vor dem Westtor", desc: "Mondbären plündern die Vorräte westlich von Noctara. Erlege 6 von ihnen draußen vor der Mauer – drinnen halten die Stadtwächter (Level 35) Wache.", kind: "kill", target: "mondbaer", count: 6, xp: 1250, gold: 1050, gearQuality: 0.65, rewardTitle: "Freund des Archivs", x: -1140, z: -10, recommendedLevel: 17 },
  // Mondsee & Sternenau (Lv. 14–23)
  { id: "sq62_mondsee1", chain: "mondsee-leben", chainName: "Mondsee & Sternenau", giver: "Mondsee-Fischerin Runa Stern", title: "Sternenwölfe am Seeufer", desc: "Sternenwölfe jagen unsere Fischer am Mondsee-Ufer. Erlege 8 von ihnen – in Sternenau bist du sicher, sie stehen nur draußen.", kind: "kill", target: "sternenwolf", count: 8, xp: 900, gold: 720, x: -860, z: -260, recommendedLevel: 14 },
  { id: "sq62_mondsee2", chain: "mondsee-leben", chainName: "Mondsee & Sternenau", giver: "Mondsee-Fischerin Runa Stern", title: "Mondblumen rund um den See", desc: "Ernte 10× Kraut an den leuchtenden Mondblumen rund um den Mondsee (Taste E) – Sternenau zahlt gut dafür.", kind: "gather", target: "kraut", count: 10, xp: 1050, gold: 880, x: -980, z: -320, recommendedLevel: 16 },
  { id: "sq62_mondsee3", chain: "mondsee-leben", chainName: "Mondsee & Sternenau", giver: "Mondsee-Fischerin Runa Stern", title: "Schatteneber in den Sternenwiesen", desc: "Schatteneber wühlen die Sternenwiesen südlich von Sternenau um. Erlege 8 von ihnen, bevor sie unsere Felder ruinieren.", kind: "kill", target: "schatteneber", count: 8, xp: 1300, gold: 1100, x: -1140, z: -295, recommendedLevel: 19 },
  { id: "sq62_mondsee4", chain: "mondsee-leben", chainName: "Mondsee & Sternenau", giver: "Mondsee-Fischerin Runa Stern", title: "Leerengestalten in der Nacht", desc: "Leerengestalten spuken nördlich von Sternenau in den Sternenwiesen. Banne 8 von ihnen und bringe Ruhe über den Mondsee.", kind: "kill", target: "leerengestalt", count: 8, xp: 1650, gold: 1400, gearQuality: 0.72, rewardTitle: "Hüter des Mondsees", x: -1080, z: -420, recommendedLevel: 22 },
  // Schattenlande & Kristallberge (Lv. 20–32)
  { id: "sq62_schatten1", chain: "schatten-kristall", chainName: "Schattenlande & Kristallberge", giver: "Moorläuferin Fenja Schatten", title: "Moorschatten im Nebel", desc: "Moorschatten lauern im Nebel des Schattenmoors westlich des Schattenlagers. Vernichte 9 von ihnen – im Lager bist du sicher.", kind: "kill", target: "moorschatten", count: 9, xp: 1500, gold: 1250, x: -1240, z: 90, recommendedLevel: 20 },
  { id: "sq62_schatten2", chain: "schatten-kristall", chainName: "Schattenlande & Kristallberge", giver: "Kristallschleiferin Mira Kristall", title: "Kristallspinnen vor dem Dorf", desc: "Kristallspinnen kriechen aus den Außenstollen östlich von Kristalldorf. Erlege 9 von ihnen – im Dorf halten die Stadtwächter (Level 35) alles feindfrei.", kind: "kill", target: "kristallspinne", count: 9, xp: 1850, gold: 1550, x: -1150, z: -210, recommendedLevel: 23 },
  { id: "sq62_schatten3", chain: "schatten-kristall", chainName: "Schattenlande & Kristallberge", giver: "Kristallschleiferin Mira Kristall", title: "Silberadern der Kristallberge", desc: "Baue 12× Silbererz an den Silberadern der Kristallberge ab (Taste E) – ich schleife daraus die Kristalle für Noctaras Laternen.", kind: "gather", target: "silbererz", count: 12, xp: 2100, gold: 1800, x: -1280, z: -230, recommendedLevel: 26 },
  { id: "sq62_schatten4", chain: "schatten-kristall", chainName: "Schattenlande & Kristallberge", giver: "Moorläuferin Fenja Schatten", title: "Hexen des Schattenmoors", desc: "Schattenhexen führen die Moorschatten an. Erlege 6 von ihnen im tiefen Schattenmoor und brich ihren Bann.", kind: "kill", target: "schattenhexe", count: 6, xp: 2500, gold: 2150, x: -1280, z: 130, recommendedLevel: 28 },
  { id: "sq62_schatten5", chain: "schatten-kristall", chainName: "Schattenlande & Kristallberge", giver: "Kristallschleiferin Mira Kristall", title: "Golems und Leerenwächter", desc: "Kristallgolems bewachen die alten Adern, Leerenwächter die Ruinen im Nordwesten. Zerschlage 7 Kristallgolems – dann ist der Weg in die Leerenruinen offen.", kind: "kill", target: "kristallgolem-mond", count: 7, xp: 3100, gold: 2700, tokens: 60, gearQuality: 0.85, rewardTitle: "Kristallbrecher der Nachtwacht", x: -1290, z: -260, recommendedLevel: 31 },
  // ── Stufe 63 (Rainer): Fraktion 2 mehr Quests, Dörfer, Bauern,
  // voller – vier neue Bauerndörfer mit eigenen Questreihen.
  // Silberacker (Bauerndorf an der Küstenstraße, Lv. 6–13)
  { id: "sq63_silberacker1", chain: "silberacker", chainName: "Silberacker · Bauerndorf", giver: "Dorfschulzin Alva Silber", title: "Willkommen in Silberacker", desc: "Reise von Silberdorf auf der Küstenstraße nach Silberacker, unserem Bauerndorf zwischen Silberdorf und Silberhain. Felder, Schafe und der Dorfteich warten – im Dorf bist du sicher.", kind: "visit", target: "silberacker", count: 1, xp: 320, gold: 240, x: -724, z: 28, recommendedLevel: 6 },
  { id: "sq63_silberacker2", chain: "silberacker", chainName: "Silberacker · Bauerndorf", giver: "Bauer Henning Silber", title: "Hirsche im Silberkorn", desc: "Silberhirsche fressen unser Silberkorn östlich des Dorfs. Vertreibe 7 von ihnen draußen auf den Feldern – im Dorf selbst steht kein Feind.", kind: "kill", target: "silberhirsch", count: 7, xp: 420, gold: 330, x: -660, z: 40, recommendedLevel: 8 },
  { id: "sq63_silberacker3", chain: "silberacker", chainName: "Silberacker · Bauerndorf", giver: "Bäuerin Mira Silber", title: "Fisch für die Erntehelfer", desc: "Unsere Erntehelfer brauchen Fisch: Fange 3 Silberfische am Silberacker-Teich östlich des Dorfs (Angelplatz am Steg, Taste E, Schwimmer beobachten).", kind: "gather", target: "fisch", count: 3, xp: 520, gold: 420, x: -676, z: 8, recommendedLevel: 9 },
  { id: "sq63_silberacker4", chain: "silberacker", chainName: "Silberacker · Bauerndorf", giver: "Dorfschulzin Alva Silber", title: "Spinnen in den Kornfeldern", desc: "Mondspinnen haben sich in den Feldern nördlich von Silberacker eingenistet. Erlege 8 von ihnen, dann ist die Ernte sicher.", kind: "kill", target: "mondspinne", count: 8, xp: 760, gold: 620, gearQuality: 0.55, rewardTitle: "Freund von Silberacker", x: -724, z: -36, recommendedLevel: 12 },
  // Lichterau (Bauerndorf im Mondwald, Lv. 12–19)
  { id: "sq63_lichterau1", chain: "lichterau", chainName: "Lichterau · Mondwiesen", giver: "Dorfschulze Bram Licht", title: "Lichterau im Mondwald", desc: "Südlich des Mondsees, an der Straße von Noctara, liegt unser Bauerndorf Lichterau. Sieh es dir an – Mondwiesen, Felder und der Lichterau-Teich warten.", kind: "visit", target: "lichterau", count: 1, xp: 650, gold: 520, x: -1004, z: -216, recommendedLevel: 12 },
  { id: "sq63_lichterau2", chain: "lichterau", chainName: "Lichterau · Mondwiesen", giver: "Bäuerin Sanna Licht", title: "Wölfe vor den Weiden", desc: "Mondwölfe reißen unsere Schafe auf den Weiden westlich von Lichterau. Erlege 8 von ihnen draußen im Mondwald.", kind: "kill", target: "mondwolf", count: 8, xp: 850, gold: 700, x: -1070, z: -216, recommendedLevel: 14 },
  { id: "sq63_lichterau3", chain: "lichterau", chainName: "Lichterau · Mondwiesen", giver: "Bauer Tam Licht", title: "Holz für Zäune und Scheunen", desc: "Für neue Zäune und die Scheune brauche ich Holz: Sammle 12× Holz an den markierten Bäumen im Mondwald (Taste E).", kind: "gather", target: "holz", count: 12, xp: 980, gold: 820, x: -940, z: -170, recommendedLevel: 16 },
  { id: "sq63_lichterau4", chain: "lichterau", chainName: "Lichterau · Mondwiesen", giver: "Dorfschulze Bram Licht", title: "Bären an den Bienenstöcken", desc: "Mondbären plündern unsere Bienenstöcke östlich von Lichterau. Erlege 6 von ihnen und rette den Honig der Nachtwacht.", kind: "kill", target: "mondbaer", count: 6, xp: 1350, gold: 1120, gearQuality: 0.65, rewardTitle: "Freund von Lichterau", x: -930, z: -230, recommendedLevel: 18 },
  // Moorhof (Bauernhof-Dorf am Schattenmoor, Lv. 16–23)
  { id: "sq63_moorhof1", chain: "moorhof", chainName: "Moorhof · Schattenmoor", giver: "Hofschulzin Fenja Moor", title: "Der Moorhof", desc: "Auf der Südstraße zwischen Silberdorf und Schattenlager liegt der Moorhof, unser Bauerndorf am Rand des Schattenmoors. Reise dorthin und sieh dich um – im Dorf bist du sicher.", kind: "visit", target: "moorhof", count: 1, xp: 950, gold: 780, x: -1084, z: 132, recommendedLevel: 16 },
  { id: "sq63_moorhof2", chain: "moorhof", chainName: "Moorhof · Schattenmoor", giver: "Bauer Odo Moor", title: "Schatten auf den Moorfeldern", desc: "Schattenläufer stehlen unsere Ernte auf den Feldern östlich des Moorhofs. Vertreibe 8 von ihnen.", kind: "kill", target: "schattenlaeufer", count: 8, xp: 1200, gold: 1000, x: -1010, z: 150, recommendedLevel: 18 },
  { id: "sq63_moorhof3", chain: "moorhof", chainName: "Moorhof · Schattenmoor", giver: "Bäuerin Ilse Moor", title: "Aale aus dem Moorhof-Teich", desc: "Im Moorhof-Teich südwestlich des Dorfs beißen Moor-Aale – am besten nachts. Fange 2 Moor-Aale am Angelsteg (Taste E).", kind: "gather", target: "aal", count: 2, xp: 1450, gold: 1200, x: -1128, z: 176, recommendedLevel: 20 },
  { id: "sq63_moorhof4", chain: "moorhof", chainName: "Moorhof · Schattenmoor", giver: "Hofschulzin Fenja Moor", title: "Moorschatten vor dem Hof", desc: "Moorschatten kriechen aus dem Sumpf auf unsere Felder. Vernichte 8 von ihnen westlich des Moorhofs – im Dorf halten die Wachen (Level 20) alles feindfrei.", kind: "kill", target: "moorschatten", count: 8, xp: 1850, gold: 1550, gearQuality: 0.7, rewardTitle: "Freund des Moorhofs", x: -1150, z: 140, recommendedLevel: 22 },
  // Sternenfeld (Bauerndorf in den Sternenlanden, Lv. 20–28)
  { id: "sq63_sternenfeld1", chain: "sternenfeld", chainName: "Sternenfeld · Sternenlande", giver: "Dorfschulzin Yuna Feld", title: "Sternenfeld in den Sternenlanden", desc: "Südöstlich von Sternenau liegt Sternenfeld, unser Bauerndorf unter den Sternen. Reise dorthin – Felder, Schafe und der Sternenfeld-Teich warten.", kind: "visit", target: "sternenfeld", count: 1, xp: 1400, gold: 1150, x: -1004, z: -452, recommendedLevel: 20 },
  { id: "sq63_sternenfeld2", chain: "sternenfeld", chainName: "Sternenfeld · Sternenlande", giver: "Bauer Corin Feld", title: "Eber in den Sternenfeldern", desc: "Schatteneber wühlen unsere Felder nördlich von Sternenfeld um. Erlege 8 von ihnen draußen in den Sternenwiesen.", kind: "kill", target: "schatteneber", count: 8, xp: 1700, gold: 1420, x: -1004, z: -390, recommendedLevel: 22 },
  { id: "sq63_sternenfeld3", chain: "sternenfeld", chainName: "Sternenfeld · Sternenlande", giver: "Bäuerin Alba Feld", title: "Mondblumen fürs Erntefest", desc: "Für unser Erntefest brauche ich Mondblumen: Ernte 12× Kraut an den leuchtenden Kräutern rund um Mondsee und Sternenfeld (Taste E).", kind: "gather", target: "kraut", count: 12, xp: 1950, gold: 1650, x: -980, z: -330, recommendedLevel: 24 },
  { id: "sq63_sternenfeld4", chain: "sternenfeld", chainName: "Sternenfeld · Sternenlande", giver: "Dorfschulzin Yuna Feld", title: "Wölfe und Leerengestalten", desc: "Sternenwölfe jagen unsere Hirten südlich von Sternenfeld. Erlege 9 von ihnen und bringe Ruhe über die Sternenlande.", kind: "kill", target: "sternenwolf", count: 9, xp: 2450, gold: 2100, tokens: 40, gearQuality: 0.78, rewardTitle: "Freund von Sternenfeld", x: -1004, z: -520, recommendedLevel: 27 },
  // Bauernleben in den bestehenden Dörfern (parallel)
  { id: "sq63_bauern1", chain: "bauernleben-mondlande", chainName: "Bauernleben · Mondlande", giver: "Bauer Henning Silber", title: "Ernte für Noctara", desc: "Stelle 8 Gegenstände an einer Werkbank in einem Dorf der Mondlande her – Noctara kauft Handgemachtes von unseren Bauern.", kind: "craft", target: "any", count: 8, xp: 900, gold: 780, x: -724, z: 28, recommendedLevel: 13 },
  { id: "sq63_bauern2", chain: "bauernleben-mondlande", chainName: "Bauernleben · Mondlande", giver: "Bäuerin Sanna Licht", title: "Karpfen fürs Dorfessen", desc: "Fange 3 Karpfen an einem Teich der Mondlande – Silberacker, Lichterau oder Sternenfeld, ganz wie du willst (Angelplatz am Steg).", kind: "gather", target: "karpfen", count: 3, xp: 1250, gold: 1050, x: -1048, z: -252, recommendedLevel: 17 },
  { id: "sq63_bauern3", chain: "bauernleben-mondlande", chainName: "Bauernleben · Mondlande", giver: "Bauer Odo Moor", title: "Sicherer Weg zum Schattenlager", desc: "Moorschatten lauern auf dem Weg vom Moorhof zum Schattenlager. Vernichte 7 von ihnen und halte die Südstraße offen.", kind: "kill", target: "moorschatten", count: 7, xp: 1750, gold: 1480, x: -1140, z: 90, recommendedLevel: 21 },
  { id: "sq63_bauern4", chain: "bauernleben-mondlande", chainName: "Bauernleben · Mondlande", giver: "Bauer Corin Feld", title: "Silber für Pflüge und Sensen", desc: "Baue 10× Silbererz an den Silberadern der Mondlande ab (Taste E) – unsere Schmiede macht daraus Pflüge und Sensen für alle Dörfer.", kind: "gather", target: "silbererz", count: 10, xp: 2200, gold: 1900, gearQuality: 0.72, rewardTitle: "Bauernfreund der Mondlande", x: -960, z: -330, recommendedLevel: 25 },
  // Stufe 64 (Rainer): Fraktion 3 fertig – Sturmlande der Sturmklinge,
  // eigene Map, eigener Stil (rot/Messing, Leuchttürme, Rotwald).
  { id: "sq64_klingen1", chain: "klingenhafen", chainName: "Klingenhafen · Hauptstadt der Sturmklinge", giver: "Kapitänin Mara Sturm", title: "Willkommen in Klingenhafen", desc: "Willkommen in Klingenhafen, Hauptstadt der Sturmklinge in den Sturmlanden! Sieh dir den Klingenplatz an – Markt, Handwerk und Gasthaus warten. In der Stadt bist du sicher, Feinde stehen nur draußen.", kind: "visit", target: "klingenhafen", count: 1, xp: 900, gold: 750, x: -1020, z: 980, recommendedLevel: 18 },
  { id: "sq64_klingen2", chain: "klingenhafen", chainName: "Klingenhafen · Hauptstadt der Sturmklinge", giver: "Hauptmann Korvin Sturm", title: "Segelpiraten vor den Toren", desc: "Segelpiraten lagern draußen vor den Toren von Klingenhafen und überfallen unsere Karawanen. Vertreibe 8 von ihnen in der Wildnis – in der Stadt halten unsere Wachen (Level 35) alles feindfrei.", kind: "kill", target: "segelpirat", count: 8, xp: 1400, gold: 1150, x: -900, z: 980, recommendedLevel: 20 },
  { id: "sq64_klingen3", chain: "klingenhafen", chainName: "Klingenhafen · Hauptstadt der Sturmklinge", giver: "Händlerin Liora Sturm", title: "Waren für den Klingenmarkt", desc: "Der Klingenmarkt braucht Nachschub: Sammle 12× Holz im Rotwald westlich der Stadt (Taste E an den markierten Bäumen).", kind: "gather", target: "holz", count: 12, xp: 1600, gold: 1350, x: -900, z: 860, recommendedLevel: 21 },
  { id: "sq64_klingen4", chain: "klingenhafen", chainName: "Klingenhafen · Hauptstadt der Sturmklinge", giver: "Kapitänin Mara Sturm", title: "Wölfe des Rotwalds", desc: "Rotwölfe machen die Straße nach Rotsegel unsicher. Erlege 8 von ihnen draußen im Rotwald, dann bist du ein Freund von Klingenhafen.", kind: "kill", target: "rotwolf", count: 8, xp: 2100, gold: 1800, gearQuality: 0.68, rewardTitle: "Freund von Klingenhafen", x: -880, z: 900, recommendedLevel: 23 },
  { id: "sq64_rotsegel1", chain: "rotsegel", chainName: "Rotsegel · Fischerdorf", giver: "Dorfschulzin Alva Rot", title: "Das Fischerdorf Rotsegel", desc: "An der Ostküste der Sturmlande liegt Rotsegel, unser Fischerdorf mit roten Segeln. Reise dorthin und sieh dich um – im Dorf bist du sicher.", kind: "visit", target: "rotsegel", count: 1, xp: 320, gold: 240, x: -700, z: 760, recommendedLevel: 6 },
  { id: "sq64_rotsegel2", chain: "rotsegel", chainName: "Rotsegel · Fischerdorf", giver: "Fischer Henning Rot", title: "Krabben am Strand", desc: "Sturmkrabben zwicken unsere Fischer am Strand östlich von Rotsegel. Erlege 7 von ihnen draußen an der Küste.", kind: "kill", target: "sturmkrabbe", count: 7, xp: 420, gold: 330, x: -620, z: 760, recommendedLevel: 8 },
  { id: "sq64_rotsegel3", chain: "rotsegel", chainName: "Rotsegel · Fischerdorf", giver: "Bäuerin Mira Rot", title: "Fisch fürs Dorf", desc: "Fange 3 Fische am Rotsegel-Teich nordöstlich des Dorfs (Angelplatz am Steg, Taste E, Schwimmer beobachten).", kind: "gather", target: "fisch", count: 3, xp: 520, gold: 420, x: -652, z: 724, recommendedLevel: 9 },
  { id: "sq64_rotsegel4", chain: "rotsegel", chainName: "Rotsegel · Fischerdorf", giver: "Dorfschulzin Alva Rot", title: "Wölfe vor den Netzen", desc: "Rotwölfe reißen unsere Netze westlich von Rotsegel. Erlege 8 von ihnen, dann ist das Dorf sicher.", kind: "kill", target: "rotwolf", count: 8, xp: 760, gold: 620, gearQuality: 0.55, rewardTitle: "Freund von Rotsegel", x: -780, z: 760, recommendedLevel: 12 },
  { id: "sq64_sturmacker1", chain: "sturmacker", chainName: "Sturmacker · Bauerndorf", giver: "Dorfschulze Bram Sturm", title: "Das Bauerndorf Sturmacker", desc: "Südlich von Rotsegel liegt Sturmacker, unser Bauerndorf mit Feldern und Schafen. Reise dorthin – im Dorf bist du sicher.", kind: "visit", target: "sturmacker", count: 1, xp: 650, gold: 520, x: -800, z: 1080, recommendedLevel: 12 },
  { id: "sq64_sturmacker2", chain: "sturmacker", chainName: "Sturmacker · Bauerndorf", giver: "Bäuerin Sanna Sturm", title: "Eber im Korn", desc: "Klippeneber wühlen unsere Felder östlich von Sturmacker um. Erlege 8 von ihnen draußen auf den Äckern.", kind: "kill", target: "klippeneber", count: 8, xp: 850, gold: 700, x: -720, z: 1080, recommendedLevel: 14 },
  { id: "sq64_sturmacker3", chain: "sturmacker", chainName: "Sturmacker · Bauerndorf", giver: "Bauer Tam Sturm", title: "Kräuter für die Scheune", desc: "Sammle 12× Kraut an den markierten Pflanzen rund um Sturmacker (Taste E) – für Tee, Salben und die Erntehelfer.", kind: "gather", target: "kraut", count: 12, xp: 980, gold: 820, x: -760, z: 1020, recommendedLevel: 16 },
  { id: "sq64_sturmacker4", chain: "sturmacker", chainName: "Sturmacker · Bauerndorf", giver: "Dorfschulze Bram Sturm", title: "Bären an den Bienenstöcken", desc: "Sturmbären plündern unsere Bienenstöcke westlich von Sturmacker. Erlege 6 von ihnen und rette den Honig.", kind: "kill", target: "sturmbaer", count: 6, xp: 1350, gold: 1120, gearQuality: 0.65, rewardTitle: "Freund von Sturmacker", x: -880, z: 1080, recommendedLevel: 18 },
  { id: "sq64_felsen1", chain: "felsenwacht", chainName: "Felsenwacht · Klippendorf", giver: "Hofschulzin Fenja Fels", title: "Die Felsenwacht", desc: "Im Westen der Sturmlande, an den Klingenbergen, liegt die Felsenwacht. Reise dorthin und sieh dir das Klippendorf an.", kind: "visit", target: "felsenwacht", count: 1, xp: 1200, gold: 1000, x: -1220, z: 1080, recommendedLevel: 22 },
  { id: "sq64_felsen2", chain: "felsenwacht", chainName: "Felsenwacht · Klippendorf", giver: "Bergmann Odo Fels", title: "Silber aus den Klingenbergen", desc: "Baue 10× Silbererz an den Silberadern der Klingenberge ab (Taste E) – unsere Klippenschmiede macht daraus Klingen für die Sturmklinge.", kind: "gather", target: "silbererz", count: 10, xp: 1500, gold: 1300, x: -1300, z: 1240, recommendedLevel: 24 },
  { id: "sq64_felsen3", chain: "felsenwacht", chainName: "Felsenwacht · Klippendorf", giver: "Bäuerin Ilse Fels", title: "Geister in den Wrackruinen", desc: "Wrackgeister spuken in den Wrackruinen im Süden. Vernichte 8 von ihnen draußen bei den Ruinen – im Dorf halten die Wachen (Level 30) alles feindfrei.", kind: "kill", target: "wrackgeist", count: 8, xp: 1900, gold: 1600, x: -1260, z: 1480, recommendedLevel: 26 },
  { id: "sq64_felsen4", chain: "felsenwacht", chainName: "Felsenwacht · Klippendorf", giver: "Hofschulzin Fenja Fels", title: "Piraten am Klingenlager", desc: "Segelpiraten haben sich am Klingenlager nördlich der Felsenwacht festgesetzt. Vertreibe 9 von ihnen.", kind: "kill", target: "segelpirat", count: 9, xp: 2400, gold: 2050, gearQuality: 0.72, rewardTitle: "Freund der Felsenwacht", x: -1180, z: 820, recommendedLevel: 28 },
  { id: "sq64_segel1", chain: "segelhafen", chainName: "Segelhafen · Hafen der Sturmklinge", giver: "Hafenmeisterin Ondra Segel", title: "Der Hafen Segelhafen", desc: "An der Ostküste liegt Segelhafen, unser Hafen mit roten Segeln und Leuchtturm. Reise dorthin – über die Südstraße, schwimmend oder durch den Tunnel in die Tiefenstadt.", kind: "visit", target: "segelhafen", count: 1, xp: 950, gold: 780, x: -640, z: 1180, recommendedLevel: 16 },
  { id: "sq64_segel2", chain: "segelhafen", chainName: "Segelhafen · Hafen der Sturmklinge", giver: "Fischerin Runa Segel", title: "Fisch vom Kai", desc: "Fange 3 Fische am Kai von Segelhafen (Angelplatz am Steg, Taste E, Schwimmer beobachten).", kind: "gather", target: "fisch", count: 3, xp: 1200, gold: 1000, x: -640, z: 1236, recommendedLevel: 18 },
  { id: "sq64_segel3", chain: "segelhafen", chainName: "Segelhafen · Hafen der Sturmklinge", giver: "Hafenmeisterin Ondra Segel", title: "Krabben am Kai", desc: "Sturmkrabben knacken unsere Fässer am Strand südlich von Segelhafen. Erlege 8 von ihnen draußen an der Küste.", kind: "kill", target: "sturmkrabbe", count: 8, xp: 1450, gold: 1200, x: -600, z: 1260, recommendedLevel: 20 },
  { id: "sq64_segel4", chain: "segelhafen", chainName: "Segelhafen · Hafen der Sturmklinge", giver: "Kapitän Corvin Segel", title: "Die Sturmlaterne", desc: "Reise zur Sturmlaterne, unserem Leuchtturm im Süden der Sturmlande, und sieh dir das Sturmmeer von oben an.", kind: "visit", target: "sturmlaterne", count: 1, xp: 1850, gold: 1550, gearQuality: 0.7, rewardTitle: "Freund von Segelhafen", x: -760, z: 1460, recommendedLevel: 22 },
  // Stufe 65 (Rainer): mehr Quests für Fraktion 3 – Mühlenau, Wrackdorf,
  // Klingenlager, Sturmsee, Rotwald, Felsenwacht, Sturmlaterne.
  { id: "sq65_muehlen1", chain: "muehlenau", chainName: "Mühlenau · Windmühlen-Dorf", giver: "Dorfschulzin Yuna Mühle", title: "Das Windmühlen-Dorf Mühlenau", desc: "Südlich von Klingenhafen liegt Mühlenau mit seinen Windmühlen. Reise dorthin – im Dorf bist du sicher, unsere Wachen sind Level 18.", kind: "visit", target: "muehlenau", count: 1, xp: 1100, gold: 900, x: -1004, z: 1240, recommendedLevel: 17 },
  { id: "sq65_muehlen2", chain: "muehlenau", chainName: "Mühlenau · Windmühlen-Dorf", giver: "Müller Corin Mühle", title: "Eber zwischen den Mühlen", desc: "Klippeneber wühlen die Wege rund um Mühlenau um. Erlege 8 von ihnen draußen vor dem Dorf.", kind: "kill", target: "klippeneber", count: 8, xp: 1350, gold: 1100, x: -900, z: 1220, recommendedLevel: 18 },
  { id: "sq65_muehlen3", chain: "muehlenau", chainName: "Mühlenau · Windmühlen-Dorf", giver: "Dorfschulzin Yuna Mühle", title: "Korn für Klingenhafen", desc: "Stelle 8 Gegenstände an einer Werkbank in den Sturmlanden her – Klingenhafen kauft Handgemachtes aus unseren Dörfern.", kind: "craft", target: "any", count: 8, xp: 1600, gold: 1350, gearQuality: 0.66, rewardTitle: "Freund von Mühlenau", x: -1004, z: 1240, recommendedLevel: 19 },
  { id: "sq65_wrack1", chain: "wrackdorf", chainName: "Wrackdorf · Bergungsdorf", giver: "Dorfschulzin Sella Wrack", title: "Das Bergungsdorf Wrackdorf", desc: "Im Südwesten der Sturmlande liegt Wrackdorf, wo wir bergen, was das Sturmmeer hergibt. Reise dorthin – im Dorf bist du sicher.", kind: "visit", target: "wrackdorf", count: 1, xp: 1500, gold: 1250, x: -1140, z: 1400, recommendedLevel: 23 },
  { id: "sq65_wrack2", chain: "wrackdorf", chainName: "Wrackdorf · Bergungsdorf", giver: "Dorfschulzin Sella Wrack", title: "Geister über den Trümmern", desc: "Wrackgeister spuken in den Wrackruinen südlich von Wrackdorf. Vernichte 9 von ihnen draußen bei den Ruinen.", kind: "kill", target: "wrackgeist", count: 9, xp: 2100, gold: 1800, gearQuality: 0.74, rewardTitle: "Freund von Wrackdorf", x: -1260, z: 1480, recommendedLevel: 26 },
  { id: "sq65_lager1", chain: "klingenlager", chainName: "Klingenlager · Übungslager", giver: "Lagerfrau Oda Klinge", title: "Das Klingenlager", desc: "Nordwestlich von Klingenhafen liegt unser Übungslager mit Palisade und Trainingsattrappen. Reise dorthin und sieh es dir an.", kind: "visit", target: "klingenlager", count: 1, xp: 1200, gold: 1000, x: -1180, z: 820, recommendedLevel: 21 },
  { id: "sq65_lager2", chain: "klingenlager", chainName: "Klingenlager · Übungslager", giver: "Lagerfrau Oda Klinge", title: "Piraten vor der Palisade", desc: "Segelpiraten lagern draußen rund ums Klingenlager und überfallen unsere Rekruten. Vertreibe 9 von ihnen.", kind: "kill", target: "segelpirat", count: 9, xp: 1900, gold: 1600, gearQuality: 0.7, rewardTitle: "Freund des Klingenlagers", x: -1100, z: 900, recommendedLevel: 24 },
  { id: "sq65_see1", chain: "sturmsee", chainName: "Sturmsee · Anglersee", giver: "Fischerin Lina Sturmsee", title: "Fisch vom Sturmsee", desc: "Fange 4 Fische am Sturmsee südlich von Mühlenau (Angelplatz am Ufer, Taste E, Schwimmer beobachten: Zucken heißt necken, Verschwinden heißt Biss).", kind: "gather", target: "fisch", count: 4, xp: 1500, gold: 1250, x: -900, z: 1276, recommendedLevel: 19 },
  { id: "sq65_see2", chain: "sturmsee", chainName: "Sturmsee · Anglersee", giver: "Fischerin Lina Sturmsee", title: "Spinnen am Seeufer", desc: "Klippenspinnen nisten rund um den Sturmsee und erschrecken die Angler. Erlege 8 von ihnen draußen am Ufer.", kind: "kill", target: "klippenspinne", count: 8, xp: 1850, gold: 1550, gearQuality: 0.68, rewardTitle: "Freund vom Sturmsee", x: -840, z: 1320, recommendedLevel: 21 },
  { id: "sq65_rotwald1", chain: "rotwald", chainName: "Rotwald · Holzfäller", giver: "Holzfällerin Runa Rotwald", title: "Wölfe zwischen roten Bäumen", desc: "Rotwölfe stören unsere Holzfäller im Rotwald westlich von Klingenhafen. Erlege 9 von ihnen draußen zwischen den Bäumen.", kind: "kill", target: "rotwolf", count: 9, xp: 1700, gold: 1450, x: -900, z: 860, recommendedLevel: 20 },
  { id: "sq65_rotwald2", chain: "rotwald", chainName: "Rotwald · Holzfäller", giver: "Holzfällerin Runa Rotwald", title: "Holz für die Hauptstadt", desc: "Sammle 14× Holz im Rotwald (Taste E an den markierten Bäumen) – Klingenhafen braucht Balken für neue Häuser.", kind: "gather", target: "holz", count: 14, xp: 2000, gold: 1700, gearQuality: 0.7, rewardTitle: "Freund des Rotwalds", x: -880, z: 850, recommendedLevel: 22 },
  { id: "sq65_felsen5", chain: "felsenwacht", chainName: "Felsenwacht · Klippendorf", giver: "Bergfrau Edda Fels", title: "Golems in den Minen", desc: "Klingengolems bewachen die Silberminen in den Klingenbergen. Zerlege 6 von ihnen draußen in den Bergen.", kind: "kill", target: "klingengolem", count: 6, xp: 2600, gold: 2200, gearQuality: 0.78, rewardTitle: "Bergfreund der Felsenwacht", x: -1300, z: 1240, recommendedLevel: 28 },
  { id: "sq65_laterne1", chain: "sturmlaterne", chainName: "Sturmlaterne · Leuchtturm", giver: "Leuchtturmwärter Bram Laterne", title: "Spinnen unter der Laterne", desc: "Klippenspinnen nisten unter der Sturmlaterne und klettern nachts am Turm hoch. Erlege 8 von ihnen draußen an den Klippen.", kind: "kill", target: "klippenspinne", count: 8, xp: 2200, gold: 1850, x: -760, z: 1404, recommendedLevel: 24 },
  { id: "sq65_klingen5", chain: "klingenhafen", chainName: "Klingenhafen · Hauptstadt der Sturmklinge", giver: "Hauptmann Korvin Sturm", title: "Hexen über den Straßen", desc: "Sturmhexen treiben sich auf den Straßen südlich von Klingenhafen herum und verfluchen unsere Karawanen. Vertreibe 6 von ihnen.", kind: "kill", target: "sturmhexe", count: 6, xp: 2400, gold: 2050, tokens: 40, gearQuality: 0.76, rewardTitle: "Klingenwächter", x: -1040, z: 1360, recommendedLevel: 25 },
  ]),
  // Stufe 69: Mitte/Festland-Quests – Edda und Rhea hatten einen
  // Quest-Knopf im Dialog, aber keine Quest. Laufzeit-Koordinaten
  // (Oberwelt roh × WORLD_SCALE, Tiefenstadt x=4000 nie skaliert).
  { id: "sq_mitte1", chain: "mitte-festland", chainName: "Mitte & Festland", giver: "Tunnelwächterin Rhea Sturm", title: "Zur Mitte von Auralis", desc: "Die Länder sind ein Festland, Reisender! Reise von Klingenhafen über Rotsegel und das Mittelland zum Platz der Mitte, wo sich alle drei Grenzen treffen. Dort hütet Tunnelwächterin Edda den Tunnel in die Unterstadt – Frieden, keine Wache greift dich an.", kind: "visit", target: "mitte", count: 1, xp: 600, gold: 450, x: -470 * WORLD_SCALE, z: 470 * WORLD_SCALE, recommendedLevel: 8 },
  { id: "sq_mitte2", chain: "mitte-festland", chainName: "Mitte & Festland", giver: "Tunnelwächterin Edda", title: "Die Unterstadt unter der Mitte", desc: "Willkommen in der Mitte! Unter uns liegt die neutrale Unterstadt, die Tiefenstadt. Geh durch meinen Tunnel hinunter – kostenlos zu Fuß – und sieh dir die Tunnelhalle an. Von dort führen Tunnel zurück zur Mitte, nach Grauwacht, Noctara und Klingenhafen.", kind: "visit", target: "tiefenstadt", count: 1, xp: 650, gold: 500, x: 4000, z: 2355, recommendedLevel: 8 },
  { id: "sq_mitte3", chain: "mitte-festland", chainName: "Mitte & Festland", giver: "Tunnelwächterin Edda", title: "Durchs Westgrenzland", desc: "Ein Festland, drei Länder, klare Grenzen: Reise von der Mitte durchs Mittelland und Westgrenzland, wo die Grenzpfähle die Mondlande vom Sonnenbund-Land trennen. Die Wege sind offen – niemand greift dich an.", kind: "visit", target: "westgrenzland", count: 1, xp: 700, gold: 550, gearQuality: 0.55, rewardTitle: "Wanderer des Festlands", x: -470 * WORLD_SCALE, z: -220 * WORLD_SCALE, recommendedLevel: 10 },
  // Tunnel & Unterstadt (Stufe 67: Zug komplett entfernt)
  { id: "sq_zug1", chain: "tunnel-unterstadt", chainName: "Tunnel & Unterstadt", giver: "Tunnelwächterin Nyra Mond", title: "Der Tunnel durch die Tiefenstadt", desc: "Ich hüte den Mondtunnel: Mondtunnel Noctara ↔ Tiefenstadt, kostenlos zu Fuß – sprich mich an, ich erzähle dir die Geschichte vom Fraktionsland der Nachtwacht und lasse dich durch den Tunnel gehen. Von der Tiefenstadt geht es weiter nach Grauwacht, Klingenhafen und zur Mitte. Sieh dir einmal die Tunnelhalle der neutralen Tiefenstadt an.", kind: "visit", target: "tiefenstadt", count: 1, xp: 400, gold: 300, x: 4000, z: 2355, recommendedLevel: 5 },
  // Stufe 51: Tiefenstadt-Quests (Instanz-Koordinaten, nie skalieren)
  { id: "sq_tiefen1", chain: "tiefenstadt", chainName: "Tiefenstadt", giver: "Tunnelwächterin Mila", title: "Der Tunnel in die Tiefenstadt", desc: "Der große Eingang zur Unterstadt steht mittig am Tunnelplatz in Grauwacht (Südwest, am Hafenweg): Schild „EINGANG UNTERSTADT – HIER REIN (E)“, Bodenpfeile zeigen zur Öffnung, Tunnelwächterin Mila steht direkt daneben. Sprich sie an (E) oder geh durch den Tunnel in die neutrale Tiefenstadt – kostenlos, ohne Zug. Dort ist kein Kampf: Alle Fraktionen sind friedlich.", kind: "visit", target: "tiefenstadt", count: 1, xp: 300, gold: 250, x: -34 * WORLD_SCALE, z: 118 * WORLD_SCALE, recommendedLevel: 5 },
  { id: "sq_tiefen2", chain: "tiefenstadt", chainName: "Tiefenstadt", giver: "Friedenshüterin Alba", title: "Der Friedensplatz", desc: "Willkommen in der Tiefenstadt! Sieh dir den Friedensplatz in der Stadtmitte an – Kristallherz, Brunnen und die Botschaften aller Fraktionen. Hier gilt der Stadtfrieden: Niemand kämpft hier.", kind: "visit", target: "tiefenstadt-friedensplatz", count: 1, xp: 320, gold: 260, x: 4000, z: 2150, recommendedLevel: 5 },
  { id: "sq_tiefen3", chain: "tiefenstadt", chainName: "Tiefenstadt", giver: "Friedenshüterin Alba", title: "Meisterhallen aller Berufe", desc: "Im Norden stehen die Meisterhallen: Alle Berufe für alle Fraktionen gemeinsam, mit dem besten Bonus im Spiel (+50 %). Besuche die Meisterhallen – von der Tunnelhalle im Süden läufst du durch die riesige Stadt nach Norden.", kind: "visit", target: "tiefenstadt-meisterhallen", count: 1, xp: 340, gold: 280, x: 4000, z: 1980, recommendedLevel: 6 },
  { id: "sq_tiefen4", chain: "tiefenstadt", chainName: "Tiefenstadt", giver: "Meisterschmiedin Bruna", title: "Handwerk der Tiefe", desc: "Stelle 3 Gegenstände an einer Station der Meisterhallen her (E an der Station, dann Rezept wählen). Hier arbeiten alle Fraktionen Seite an Seite.", kind: "craft", target: "any", count: 3, xp: 420, gold: 350, x: 3820, z: 1980, recommendedLevel: 6 },
  { id: "sq_tiefen5", chain: "tiefenstadt", chainName: "Tiefenstadt", giver: "Händlerin Aya", title: "Markt der vier Banner", desc: "Besuche den Markt der vier Banner im Osten und die Bank der Tiefenstadt gleich daneben. In der Bank hast du Lagerplätze wie in WoW – aber Zugriff nur dort vor Ort, nie über das Menü.", kind: "visit", target: "tiefenstadt-bank", count: 1, xp: 380, gold: 400, x: 4150, z: 2215, recommendedLevel: 7 },
  { id: "sq_tiefen6", chain: "tiefenstadt", chainName: "Tiefenstadt", giver: "Wirtin Selma", title: "Wohnviertel & Kristallherz", desc: "Sieh dir das Wohnviertel im Westen an und kehre im Gasthaus „Zum Kristallherz“ ein. Mit E an der Tür setzt du es als Respawn. Danach kennst du die Tiefenstadt – draußen bleiben normale Feinde aus Städten/Dörfern draußen, und die Wachen greifen niemanden an (Stufe 62).", kind: "visit", target: "tiefenstadt-wohnviertel", count: 1, xp: 400, gold: 420, gearQuality: 0.5, rewardTitle: "Freund der Tiefenstadt", x: 3850, z: 2185, recommendedLevel: 7 },
  { id: "sq_herz1", chain: "tiefenherz", chainName: "Endgame · Das Tiefenherz", giver: "Friedenshüterin Alba", title: "Das Herz unter der Stadt", desc: "Unter dem Friedensplatz schlägt etwas Altes: Das Tiefenherz. Die Botschaften aller Fraktionen hören es nachts. Besuche die Botschaften am Friedensplatz und höre dir an, was die Botschafter sagen.", kind: "visit", target: "tiefenstadt-botschaften", count: 1, xp: 900, gold: 800, tokens: 100, x: 4000, z: 2150, recommendedLevel: 30 },
  { id: "sq_herz2", chain: "tiefenherz", chainName: "Endgame · Das Tiefenherz", giver: "Arkanmeisterin Yuna", title: "Siegel der vier Banner", desc: "Das Tor zum Tiefenherz öffnet sich nur mit den Siegeln der vier Banner. Stelle 5 Gegenstände in den Meisterhallen her – die Meister aller Fraktionen schmieden die Siegel gemeinsam.", kind: "craft", target: "any", count: 5, xp: 1100, gold: 1000, tokens: 140, x: 4180, z: 1980, recommendedLevel: 34 },
  { id: "sq_herz3", chain: "tiefenherz", chainName: "Endgame · Das Tiefenherz", giver: "Bankierin Odessa", title: "Wächter des Tiefenherzens", desc: "Die Bank verwahrt die alten Pläne der Tiefe. Bereite dich vor: Stelle 3 weitere Gegenstände her (Tränke, Ausrüstung – was du für den Raid brauchst) und lege Wertsachen in der Bank ab. Der Raid „Das Tiefenherz“ ist für 20 Spieler (empfohlen Lv. 40).", kind: "craft", target: "any", count: 3, xp: 1200, gold: 1200, tokens: 160, x: 4150, z: 2215, recommendedLevel: 36 },
  { id: "sq_herz4", chain: "tiefenherz", chainName: "Endgame · Das Tiefenherz", giver: "Friedenshüterin Alba", title: "Der König unter dem Berg", desc: "Endgame: Betritt den riesigen 20er-Raid „Das Tiefenherz“ am Nordtor der Tiefenstadt (Mindestlevel 38, empfohlen Lv. 40, 19 Mitspieler simuliert) und besiege den König unter dem Berg. In der Stadt selbst bleibt Frieden – gekämpft wird nur tief darunter.", kind: "raid", target: "tiefenherz", count: 1, xp: 2500, gold: 3000, tokens: 400, gearQuality: 0.95, rewardTitle: "Königsmörder der Tiefe", x: 4000, z: 1965, recommendedLevel: 38 },
];

export type QuestMarkerState = "available" | "ready" | "active";
export interface QuestMarker {
  giver: string;
  state: QuestMarkerState;
  title: string;
  /** Woher die Quest stammt (für Karten-Tooltip/Dialog). */
  source: string;
  /** Stufe 17: Annahme/Abgabe direkt beim NPC (Dialog mit E). */
  id: string;
  kind: "story" | "side" | "region" | "legendary";
  desc: string;
  progress: number;
  count: number;
  xp: number;
  gold: number;
  tokens?: number;
  rep?: number;
  influence?: number;
  regionId?: string;
  item?: string;
  itemCount?: number;
  gearQuality?: number;
  rewardTitle?: string;
  /** Stufe 43/46: empfohlenes Level (Dialog warnt, wenn man darunter ist). */
  recommendedLevel?: number;
}

export function questMarkersFor(s: GameState): Map<string, QuestMarker> {
  const out = new Map<string, QuestMarker>();
  const rank: Record<QuestMarkerState, number> = { active: 1, available: 2, ready: 3 };
  const add = (marker: QuestMarker) => {
    if (!marker.giver) return;
    const prev = out.get(marker.giver);
    if (!prev || rank[marker.state] > rank[prev.state]) out.set(marker.giver, marker);
  };
  const fromDef = (
    def: ObjectiveDef & { giver: string },
    state: QuestMarkerState,
    source: string,
    kind: QuestMarker["kind"],
    progress: number,
  ): QuestMarker => ({
    giver: def.giver, state, title: def.title, source,
    id: def.id, kind, desc: def.desc, progress, count: def.count,
    xp: def.xp, gold: def.gold, tokens: def.tokens, rep: def.rep,
    influence: def.influence, regionId: def.regionId, item: def.item,
    itemCount: def.itemCount, gearQuality: def.gearQuality,
    rewardTitle: def.rewardTitle,
    recommendedLevel: def.recommendedLevel,
  });
  // Stufe 19: Quests nur beim NPC annehmen/abgeben; Questlog (J) ist reine Übersicht.
  const story = STORY_QUESTS.find((q) => !s.storyProgress[q.id]?.claimed);
  if (story) {
    const st = s.storyProgress[story.id];
    const accepted = st?.periodKey === "accepted";
    add(fromDef(story,
      !accepted ? "available" : (st?.progress ?? 0) >= story.count ? "ready" : "active",
      "Hauptgeschichte", "story", st?.progress ?? 0));
  }
  // Nebenquest-Kette (QUESTS): aktuelle = erste nicht abgeholte Quest.
  const side = QUESTS.find((q) => !s.quests[q.id]?.claimed);
  if (side) {
    const progress = s.quests[side.id]?.progress ?? 0;
    const accepted = s.quests[side.id]?.periodKey === "accepted";
    add(fromDef(side,
      !accepted ? "available" : progress >= side.count ? "ready" : "active",
      "Nebenquest", "side", progress));
  }
  // Regions-Reihen laufen parallel, je Reihe die aktuelle Quest.
  const chains = new Map<string, SideQuestDef[]>();
  for (const q of SIDE_QUESTS) {
    const list = chains.get(q.chain) ?? [];
    list.push(q);
    chains.set(q.chain, list);
  }
  for (const list of chains.values()) {
    const q = list.find((x) => !s.sideQuestProgress[x.id]?.claimed);
    if (!q) continue;
    const progress = s.sideQuestProgress[q.id]?.progress ?? 0;
    const accepted = s.sideQuestProgress[q.id]?.periodKey === "accepted";
    add(fromDef(q,
      !accepted ? "available" : progress >= q.count ? "ready" : "active",
      `Nebenquest · ${q.chainName}`, "region", progress));
  }
  // Legendäre Waffenquest: erst ab dem geforderten Level verfügbar.
  const leg = LEGENDARY_QUESTS.find((q) => !s.legendaryQuestProgress[q.id]?.claimed);
  if (leg && s.level >= leg.requiredLevel) {
    const st = s.legendaryQuestProgress[leg.id];
    const accepted = st?.periodKey === "accepted";
    add(fromDef(leg,
      !accepted ? "available" : (st?.progress ?? 0) >= leg.count ? "ready" : "active",
      "Legendäre Quest", "legendary", st?.progress ?? 0));
  }
  return out;
}

export interface TreasureMapDef {
  id: string;
  title: string;
  region: string;
  /** Rätselhinweis statt genauer Markierung – der Wegpunkt zeigt nur die Region. */
  hint: string;
  /** Ungefähre Region für den Wegpunkt (nicht die Truhe selbst). */
  hintX: number;
  hintZ: number;
  /** Tatsächliche Truhenposition in der Welt. */
  x: number;
  z: number;
  gold: number;
  gearQuality: number;
  item: string;
  itemCount: number;
}

/**
 * Schatzkarten (Stufe 8): fallen von Elitegegnern und Bossen. Die Karte
 * verrät nur Region + Rätsel – die Truhe musst du selbst finden (E).
 */
export const TREASURE_MAPS_RAW: TreasureMapDef[] = [
  { id: "schatz_gruenwald", title: "Karte des Grünwalds", region: "Grünwald", hint: "„Wo die Wölfe heulen und das Moos die Steine küsst, westlich der Stadt, ruht mein Gold unter Wurzeln.“", hintX: -72, hintZ: 6, x: -88, z: 22, gold: 450, gearQuality: 0.3, item: "edelstein", itemCount: 2 },
  { id: "schatz_stillsee", title: "Karte des Stillsees", region: "Stillsee", hint: "„Am stillen Wasser, wo der Silberfisch springt, liegt die Truhe am westlichen Ufer im Schilf.“", hintX: -34, hintZ: -42, x: -52, z: -30, gold: 550, gearQuality: 0.35, item: "goldkarpfen", itemCount: 1 },
  { id: "schatz_karath", title: "Karte von Karath", region: "Ruinen von Karath", hint: "„Zwischen toten Säulen, südlich der Ruinen, bewachen die Verdorbenen, was ich vergrub.“", hintX: -84, hintZ: -84, x: -70, z: -102, gold: 800, gearQuality: 0.45, item: "karathrelikt", itemCount: 1 },
  { id: "schatz_frostmark", title: "Karte der Frostmark", region: "Frostmark", hint: "„Östlich des Lagers, wo der Schnee nie schmilzt, glitzert mehr als nur Eis.“", hintX: -150, hintZ: -185, x: -132, z: -196, gold: 950, gearQuality: 0.5, item: "frostessenz", itemCount: 1 },
  { id: "schatz_sandmeer", title: "Karte des Sandmeers", region: "Sandmeer", hint: "„Südlich der Oase, wo die Dünen wandern, schläft der Schatz der Karawane.“", hintX: 232, hintZ: -58, x: 252, z: -72, gold: 1050, gearQuality: 0.55, item: "edelstein", itemCount: 3 },
  { id: "schatz_aschenlande", title: "Karte der Aschenlande", region: "Aschenlande", hint: "„Westlich des Lavaflusses, im Schatten des Vulkans, liegt, was der Glutkult nie fand.“", hintX: 208, hintZ: -188, x: 214, z: -226, gold: 1500, gearQuality: 0.7, item: "glutkern", itemCount: 1 },
  { id: "schatz_pirateninsel", title: "Karte des Krakenkapitäns", region: "Sturmhafen (Pirateninsel)", hint: "„Wo die Palme sich neigt und der Papagei krächzt, südlich von Sturmhafen, ruht mein Gold im Sand.“", hintX: -285, hintZ: 228, x: -306, z: 272, gold: 2000, gearQuality: 0.8, item: "piratengold", itemCount: 5 },
  { id: "schatz_dschungel", title: "Karte des Sonnentempels", region: "Yumara (Dschungelinsel)", hint: "„Wo die Orchideen blühen und der Jaguar schläft, östlich der Tempelruinen, ruht das Gold der Sonne.“", hintX: 235, hintZ: 240, x: 258, z: 272, gold: 2400, gearQuality: 0.85, item: "jade", itemCount: 3 },
];

export const TREASURE_MAPS: TreasureMapDef[] = TREASURE_MAPS_RAW.map((m) => ({
  ...m, x: m.x * WORLD_SCALE, z: m.z * WORLD_SCALE,
  hintX: m.hintX * WORLD_SCALE, hintZ: m.hintZ * WORLD_SCALE,
}));

export interface ViewpointDef {
  id: string;
  name: string;
  desc: string;
  x: number;
  z: number;
}

/** Aussichtspunkte (Stufe 8): entdecken mit E, +XP und Erfolg. */
export const VIEWPOINTS_RAW: ViewpointDef[] = [
  { id: "aussicht_stillsee", name: "Stillsee-Ufer", desc: "Der See glitzert, Grauwacht raucht in der Ferne.", x: -20, z: -58 },
  { id: "aussicht_eisenzaehne", name: "Eisenzähne", desc: "Von den Bergen siehst du bis zur Festung Sturmwacht.", x: 84, z: -76 },
  { id: "aussicht_frostmark", name: "Frostmark-Höhe", desc: "Schnee, so weit das Auge reicht – und das Lagerfeuer unten.", x: -160, z: -170 },
  { id: "aussicht_salzhafen", name: "Kai von Salzhafen", desc: "Schiffe, Möwen und das weite Südmeer.", x: -165, z: 108 },
  { id: "aussicht_windhoehe", name: "Windhöhe-Gipfel", desc: "Der Wind pfeift, das Hochland liegt dir zu Füßen.", x: -210, z: -52 },
  { id: "aussicht_oase", name: "Oase des Sandmeers", desc: "Grünes Wasser mitten in goldenem Sand.", x: 214, z: -32 },
  { id: "aussicht_rebenhain", name: "Rebenhain-Hügel", desc: "Weinberge, Bauernhöfe und der Weg nach Salzhafen.", x: -270, z: 22 },
  { id: "aussicht_aschenlande", name: "Aschenlande-Rand", desc: "Der Vulkan glüht – Aschenwacht hält die Stellung.", x: 196, z: -168 },
  { id: "aussicht_pirateninsel", name: "Hügel von Sturmhafen", desc: "Palmen, Piratenschiffe und das weite Südmeer – Sturmhafen liegt dir zu Füßen.", x: -318, z: 258 },
  { id: "aussicht_dschungel", name: "Tempelhöhe von Yumara", desc: "Dschungel, Tempelstadt und das glitzernde Südostmeer – Yumara liegt dir zu Füßen.", x: 210, z: 206 },
  { id: "aussicht_koenigsblick", name: "Feste Königsblick", desc: "Die weite Königssteppe liegt dir zu Füßen – bis zu den Schneebergen im fernen Norden.", x: 30, z: -448 },
  { id: "aussicht_spiegelsee", name: "Spiegelsee-Ufer", desc: "Der Spiegelsee glitzert in der Steppe, die Königsruinen ragen im Nordosten.", x: -140, z: -468 },
  { id: "aussicht_smaragdwacht", name: "Smaragdwacht", desc: "Der Smaragdwald liegt dir zu Füßen – bis zur Bergkette am fernen Ostrand.", x: 560, z: -138 },
  { id: "aussicht_smaragdsee", name: "Smaragdsee-Ufer", desc: "Der Smaragdsee glitzert im Wald, die Kristallruinen ragen im Nordosten.", x: 700, z: 82 },
  { id: "aussicht_noctara", name: "Noctara", desc: "Die Stadt der tausend Laternen glitzert im Mondwald – Hauptstadt der Nachtwacht.", x: -1008, z: -28 }, // Stufe 60
  { id: "aussicht_mondsee", name: "Mondsee-Ufer", desc: "Der Mondsee spiegelt den Himmel, Sternenau liegt im Nordwesten.", x: -900, z: -256 }, // Stufe 60
  { id: "aussicht_mondspitze", name: "Mondspitze", desc: "Vom Wachturm siehst du über die ganzen Mondlande bis zu den Leerenruinen.", x: -760, z: -520 }, // Stufe 60
  { id: "aussicht_kristalldorf", name: "Kristalldorf", desc: "Violette Kristalle glitzern über den Dächern des Bergdorfs der Nachtwacht.", x: -1220, z: -196 }, // Stufe 61
  { id: "aussicht_silberhain", name: "Silberhain", desc: "Silberne Birken, Fischerboote und die Weststraße durchs Westgrenzland – ein Festland.", x: -700, z: -96 }, // Stufe 61
  { id: "aussicht_mondbahnhof", name: "Mondtunnel Noctara", desc: "Der Tunnel in die neutrale Tiefenstadt liegt vor den Toren von Noctara – kostenlos zu Fuß, wie Weststraße, Südstraße und der Tunnel in der Mitte.", x: -1020, z: 66 },
];

export const VIEWPOINTS: ViewpointDef[] = scaleXZ(VIEWPOINTS_RAW);

/** Sternensteine (Stufe 8): 12 verborgene Sammelobjekte in der Welt. */
export const STARSTONES_RAW: { id: string; x: number; z: number; hint: string }[] = [
  { id: "stern1", x: -72, z: -20, hint: "Grünwald, nördlich der Wölfe" },
  { id: "stern2", x: 46, z: -60, hint: "Weg zu den Eisenzähnen" },
  { id: "stern3", x: -110, z: -110, hint: "Westlich der Ruinen von Karath" },
  { id: "stern4", x: 120, z: 60, hint: "Südlich von Sturmblick" },
  { id: "stern5", x: -40, z: 110, hint: "Südküste bei Grauwacht" },
  { id: "stern6", x: 200, z: -20, hint: "Zwischen Moor und Sandmeer" },
  { id: "stern7", x: -230, z: -90, hint: "Westlich der Windhöhe" },
  { id: "stern8", x: 90, z: 110, hint: "Banditenküste, östliches Ufer" },
  { id: "stern9", x: -290, z: 80, hint: "Hügelland westlich von Rebenhain" },
  { id: "stern10", x: 180, z: -160, hint: "Auf dem Weg in die Aschenlande" },
  { id: "stern11", x: -150, z: -230, hint: "Tief in der Frostmark" },
  { id: "stern12", x: 260, z: 20, hint: "Östlich des Nebelmoors" },
  { id: "stern13", x: -252, z: 208, hint: "Oststrand der Pirateninsel" },
  { id: "stern14", x: -336, z: 248, hint: "Westlich von Sturmhafen" },
  { id: "stern15", x: 262, z: 200, hint: "Dorf Blattheim auf der Dschungelinsel" },
  { id: "stern16", x: 206, z: 268, hint: "Südlich der Tempelruinen von Yumara" },
  { id: "stern17", x: -140, z: -566, hint: "Südufer des Spiegelsees in der Königssteppe" },
  { id: "stern18", x: 190, z: -596, hint: "Zwischen den Säulen der Königsruinen" },
  { id: "stern19", x: 700, z: -24, hint: "Nordufer des Smaragdsees in den Smaragdlanden" },
  { id: "stern20", x: 800, z: -306, hint: "Zwischen den Kristallen der Kristallruinen" },
];

export const STARSTONES = scaleXZ(STARSTONES_RAW);

/** Jahreszeiten (Stufe 8) – folgen dem echten Kalender wie die Saison-Events. */
export type SeasonId = "fruehling" | "sommer" | "herbst" | "winter";
export const SEASON_LABELS: Record<SeasonId, string> = {
  fruehling: "🌸 Frühling",
  sommer: "☀️ Sommer",
  herbst: "🍂 Herbst",
  winter: "❄️ Winter",
};
export function currentSeason(now = new Date()): SeasonId {
  const month = now.getMonth() + 1;
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "fruehling";
  if (month <= 8) return "sommer";
  return "herbst";
}

/** Wetterarten (Stufe 8) inkl. regionaler Wetterlagen. */
export const WEATHER_TYPES = [
  "Klar", "Bewölkt", "Regen", "Gewitter", "Sturm", "Nebel",
  "Schneefall", "Schneesturm", "Hitze", "Ascheregen",
] as const;
export type WeatherType = (typeof WEATHER_TYPES)[number];

/** Fortschritt eines wiederholbaren Ziels, bei Periodenwechsel zurückgesetzt. */
export function periodProgress(
  record: Record<string, ObjectiveProgress>,
  id: string,
  key: string,
): ObjectiveProgress {
  const existing = record[id];
  if (!existing || existing.periodKey !== key) {
    const fresh: ObjectiveProgress = { progress: 0, claimed: false, periodKey: key };
    record[id] = fresh;
    return fresh;
  }
  return existing;
}

/** Passt ein Spielereignis auf ein Ziel? (kind/target wie in questEvent) */
export function objectiveMatches(def: ObjectiveDef, kind: string, target: string): boolean {
  if (def.kind === "pvp") return kind === "pvp";
  if (def.kind === "boss") return kind === "boss" && (def.target === "any" || def.target === target);
  if (def.kind === "dungeon") return kind === "dungeon" && (def.target === "any" || def.target === target);
  if (def.kind === "raid") return kind === "raid" && (def.target === "any" || def.target === target);
  if (def.kind !== kind) return false;
  return def.target === "any" || def.target === target;
}

/** Umbral-Aufwertung: Kosten und Obergrenze je Seltenheit. */
export function gearUpgradeCap(gear: GearItem): number {
  return [3, 5, 7, 9, 10][gear.rarity] ?? 5;
}
/** Expertise merken: höchster je erhaltener Ausrüstungswert (Endgame). */
export function noteExpertise(s: GameState, gear: GearItem): boolean {
  if (gear.score > (s.expertise ?? 0)) {
    s.expertise = gear.score;
    return true;
  }
  return false;
}

export function gearUpgradeCost(gear: GearItem): number {
  const lvl = gear.upgradeLevel ?? 0;
  return Math.round((6 + lvl * 5) * (1 + gear.rarity * 0.45));
}


export function createCharacter(init: {
  name: string;
  gender: "m" | "w";
  skin: number;
  hair: number;
  hairColor: number;
  faction: FactionId;
  primary: WeaponId;
  secondary: WeaponId;
  faceShape?: number;
  eyeColor?: number;
  beard?: number;
  build?: number;
  heightScale?: number;
  marking?: number;
  outfit?: number;
}): GameState {
  const weapons = {} as Record<WeaponId, { xp: number; level: number }>;
  const weaponSkills = {} as Record<WeaponId, string[]>;
  for (const id of WEAPON_IDS) {
    weapons[id] = { xp: 0, level: 1 };
    weaponSkills[id] = [];
  }
  const professions: Record<string, { xp: number; level: number }> = {};
  for (const id of Object.keys(PROFESSIONS)) professions[id] = { xp: 0, level: 1 };
  const quests: GameState["quests"] = {};
  for (const q of QUESTS) quests[q.id] = { progress: 0, claimed: false };
  const startGear = rollGear(1, -0.4);
  startGear.slot = "brust";
  startGear.name = "Reisender Brustpanzer";
  const s: GameState = {
    version: 2,
    id: `c${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
    name: init.name,
    gender: init.gender,
    skin: init.skin,
    hair: init.hair,
    hairColor: init.hairColor,
    faceShape: init.faceShape ?? 0,
    eyeColor: init.eyeColor ?? 0,
    beard: init.beard ?? 0,
    build: init.build ?? 1,
    heightScale: init.heightScale ?? 1,
    marking: init.marking ?? 0,
    outfit: init.outfit ?? 0,
    faction: init.faction,
    level: 1,
    xp: 0,
    gold: 60,
    factionTokens: 0,
    factionRep: 0,
    pvp: false,
    attrs: { str: 5, dex: 5, int: 5, foc: 5, con: 5 },
    attrPoints: 0,
    hp: 1,
    mana: 1,
    weapons,
    weaponSkills,
    ownedWeapons: [init.primary, init.secondary],
    activeWeapon: init.primary,
    secondaryWeapon: init.secondary,
    inventory: { heiltrank: 3, manatrank: 2, holz: 2 },
    gear: [startGear],
    equipped: { brust: startGear.id },
    professions,
    quests,
    pos: (() => { const sp = factionSpawn(init.faction); return { x: sp.x, z: sp.z }; })(), // Stufe 51: Start in eigener Fraktions-Hauptstadt
    shrines: init.faction === "nachtwacht" ? ["noctara"] : init.faction === "sturmklinge" ? ["klingenhafen"] : ["stadt"], // Stufe 60/64: Start in eigener Hauptstadt
    innRespawn: "",
    houseMarked: false,
    houseTeleportAt: 0,
    innTeleportAt: 0,
    discoveredCells: seedDiscoveryCells([
      init.faction === "nachtwacht"
        ? { x: -1020 * WORLD_SCALE, z: -24 * WORLD_SCALE } // Stufe 60: Noctara
        : init.faction === "sturmklinge"
          ? { x: -1020 * WORLD_SCALE, z: 980 * WORLD_SCALE } // Stufe 64: Klingenhafen
          : { x: 0, z: 72 * WORLD_SCALE },
    ]),
    discoveredPois: init.faction === "nachtwacht" ? ["noctara"] : init.faction === "sturmklinge" ? ["klingenhafen"] : ["stadt"],
    house: false,
    houseOpen: false,
    minimapZoom: 2,
    furniture: 0,
    tools: {},
    marketOrders: [],
    storage: {},
    houseChest: {},
    ownedHouses: [],
    activeHouse: "westtor",
    houseStage: 0,
    placedFurniture: [],
    houseTaxPaidUntil: 0,
    goldEarned: 0,
    goldSpent: 0,
    feesPaid: 0,
    tradesDone: 0,
    houseVisitors: 0,
    simTradesDone: [],
    guild: "",
    territory: "sonnenbund",
    kills: 0,
    gathered: 0,
    crafted: 0,
    deaths: 0,
    bossKills: 0,
    dungeonClears: 0,
    dungeonClearsById: {},
    worldBossKills: {},
    pvpKills: 0,
    pvpDeaths: 0,
    duelWins: 0,
    duelLosses: 0,
    warWins: 0,
    outpostWins: 0,
    outpostLosses: 0,
    pvpRating: 1000,
    pvpZoneControl: {},
    pvpZoneCaptures: 0,
    playSeconds: 0,
    buffSeconds: 0,
    fireplaceBuffSeconds: 0,
    factionRankLevel: 0,
    regionInfluence: defaultRegionInfluence(),
    regionControl: defaultRegionControl(),
    factionChangeCooldownUntil: 0,
    factionQuestProgress: {},
    factionQuestsDone: 0,
    territoryTributeDay: "",
    guildEmblem: "🛡️",
    guildColor: "#c9a24b",
    guildRole: "",
    guildMembers: [],
    guildBankGold: 0,
    guildBankItems: {},
    guildQuestProgress: {},
    guildQuestsDone: 0,
    guildWarTarget: "",
    guildWarScore: 0,
    guildWarEnemyScore: 0,
    guildWarEndsAt: 0,
    guildWarWins: 0,
    guildWarLosses: 0,
    friends: [],
    partyMembers: [],
    storyProgress: {},
    storyFinaleKills: 0,
    contractProgress: {},
    contractsDone: 0,
    expertise: 100,
    mutatedClears: 0,
    mutatedClearsById: {},
    weeklyChallengeProgress: {},
    weeklyChallengesDone: 0,
    seasonProgress: {},
    seasonRewardsClaimed: [],
    achievementsClaimed: [],
    titles: [],
    title: "",
    settings: defaultSettings(),
    ownedMounts: [],
    mountId: "",
    mountName: "",
    mountSaddle: 0,
    eventsCompleted: 0,
    adminCode: "",
    accountName: "",
    accountId: "",
    homeServer: "grauwacht",
    raidClears: 0,
    raidBossKills: 0,
    raidWeeklyWeek: "",
    raidBestMinutes: 0,
    fishingXp: 0,
    fishingCatches: 0,
    fishingSpecies: {},
    fishingRecords: {},
    fishingBait: "keiner",
    sideQuestProgress: {},
    treasureMaps: [],
    treasuresDug: [],
    viewpointsFound: [],
    starstonesFound: [],
    unlockedSkins: ["standard"],
    activeSkin: "standard",
    trackedQuest: "",
    raidClearsById: {},
    raidBossKillsById: {},
    raidWeeklyWeeks: {},
    raidBestMinutesById: {},
    guildHallVisits: 0,
    guildEventsDone: 0,
    guildEventProgress: {},
    worldEventClearsById: {},
    fishingTournamentBest: 0,
    craftingFestBest: 0,
    mutationClearWeek: "",
    mutationRewardClaimedWeek: "",
    professionMasteryClaimed: [],
    collectionRewardsClaimed: [],
    setRewardsClaimed: [],
    ownedCompanions: [],
    activeCompanion: "",
    companionXp: {},
    companionNames: {},
    companionAssists: 0,
    shipTrips: 0,
    pirateIslandDiscovered: false,
    pirateRep: 0,
    guildXp: 0,
    marketWatchlist: [],
    marketAlerts: {},
    jungleDiscovered: false,
    jungleRep: 0,
    mountCare: {},
    mountCareAt: {},
    mountRaceBest: {},
    mountRacesDone: 0,
    professionQuestProgress: {},
    professionQuestsDone: 0,
    professionSpecs: {},
    workshopLevel: 0,
    craftHouse: null,
    craftOrdersDelivered: [],
    craftOrdersDone: 0,
    signatureItems: 0,
    garden: {},
    housePet: "",
    houseVisitorRule: "geschlossen",
    houseContestWeek: "",
    houseContestBest: 0,
    houseContestsDone: 0,
    guildColor2: "#e8dcc0",
    guildBanner: "streifen",
    guildBankRule: "alle",
    guildHallLevel: 0,
    guildRankRewardsClaimed: [],
    caravan: null,
    caravansDone: 0,
    caravanProfit: 0,
    shopStall: null,
    shopStallSales: 0,
    bazaarBought: { day: "", counts: {} },
    arenaStats: {},
    arenaSeasonPoints: 0,
    pvpSeasonKey: "",
    pvpSeasonRewardClaimed: "",
    honorMarks: 0,
    bounty: null,
    bountiesDone: 0,
    bountyGoldEarned: 0,
    tournamentWeek: "",
    tournamentRound: 0,
    tournamentWins: 0,
    tournamentTitles: 0,
    warDeclaration: null,
    warsDeclared: 0,
    siegeWins: 0,
    fortressLevel: 0,
    siegeEngines: {},
    strategyOrdersDone: 0,
    mutationTier: 1,
    highestMutationTier: 0,
    mutationAffixClears: {},
    raidChallengeWeek: "",
    raidChallengeClaimedWeek: "",
    raidChallengeClears: 0,
    legendaryQuestProgress: {},
    legendaryWeapons: [],
    legendaryQuestsDone: 0,
    voidEssence: 0,
    warSeals: 0,
    endgameVendorPurchases: 0,
    expertiseMilestonesClaimed: [],
    tutorialStep: 0,
  };
  s.hp = maxHp(s);
  s.mana = maxMana(s);
  return s;
}

/** Repariert/ergänzt ältere Spielstände defensiv. */
export function normalizeState(raw: unknown): GameState | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as GameState;
  const saveVersion = s.version as number;
  if ((saveVersion !== 1 && saveVersion !== 2) || typeof s.name !== "string") return null;
  // Stufe 30: Welt-Migration v1 -> v2. Alte Weltposition skalieren,
  // Instanz-/Bühnenpositionen (x~4000) nie skalieren (Spawn-Reset unten).
  if (saveVersion === 1) {
    if (s.pos && Number.isFinite(s.pos.x) && Number.isFinite(s.pos.z)
      && s.pos.x <= 340 && s.pos.x >= -380 && s.pos.z >= -340 && s.pos.z <= 335) {
      s.pos = { x: s.pos.x * WORLD_SCALE, z: s.pos.z * WORLD_SCALE };
    }
    s.version = 2;
  }
  // Stufe 59 (Test): Kaputte/fehlende Container dürfen den Charakter
  // nicht mehr abstürzen lassen – defensiv neu anlegen, Fortschritt bleibt.
  const obj59 = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  s.weapons = obj59(s.weapons) as GameState["weapons"];
  s.weaponSkills = obj59(s.weaponSkills) as GameState["weaponSkills"];
  s.professions = obj59(s.professions) as GameState["professions"];
  s.quests = obj59(s.quests) as GameState["quests"];
  s.inventory = obj59(s.inventory) as GameState["inventory"];
  s.storage = obj59(s.storage) as GameState["storage"];
  s.houseChest = obj59(s.houseChest) as GameState["houseChest"];
  s.equipped = obj59(s.equipped) as GameState["equipped"];
  if (!Array.isArray(s.gear)) s.gear = [];
  if (!WEAPON_IDS.includes(s.activeWeapon)) s.activeWeapon = "schwert";
  if (!WEAPON_IDS.includes(s.secondaryWeapon)) s.secondaryWeapon = "bogen";
  if (!FACTIONS[s.faction]) s.faction = "sonnenbund";
  // Gold nie negativ, Inventar nur bekannte Items mit positiver Menge.
  s.gold = Math.max(0, Math.floor(Number.isFinite(s.gold) ? s.gold : 0));
  for (const bag of [s.inventory, s.storage, s.houseChest]) {
    for (const k of Object.keys(bag)) {
      const n = bag[k];
      if (!ITEMS[k] || typeof n !== "number" || !Number.isFinite(n) || n <= 0) delete bag[k];
      else bag[k] = Math.floor(n);
    }
  }
  for (const id of WEAPON_IDS) {
    s.weapons[id] ??= { xp: 0, level: 1 };
    s.weaponSkills[id] ??= [];
  }
  for (const id of Object.keys(PROFESSIONS)) s.professions[id] ??= { xp: 0, level: 1 };
  for (const q of QUESTS) s.quests[q.id] ??= { progress: 0, claimed: false };
  // Stufe-2-Migration: Bestehende Charaktere behalten alle 6 Waffen aus
  // Stufe 1; die 8 neuen gibt es über Markt, Crafting und Beute.
  if (!Array.isArray(s.ownedWeapons)) {
    s.ownedWeapons = ["schwert", "axt", "hammer", "bogen", "feuerstab", "lebensstab"];
  }
  s.ownedWeapons = s.ownedWeapons.filter((id) => WEAPON_IDS.includes(id));
  for (const id of [s.activeWeapon, s.secondaryWeapon]) {
    if (WEAPON_IDS.includes(id) && !s.ownedWeapons.includes(id)) s.ownedWeapons.push(id);
  }
  // Stufe-3-Migration: neue Statistiken defensiv ergänzen, nichts zurücksetzen.
  s.dungeonClearsById ??= {};
  s.worldBossKills ??= {};
  s.pvpKills ??= 0;
  s.pvpDeaths ??= 0;
  s.duelWins ??= 0;
  s.duelLosses ??= 0;
  s.warWins ??= 0;
  s.outpostWins ??= 0;
  s.outpostLosses ??= 0;
  s.pvpRating ??= 1000;
  // Stufe 70: kleine PvP-Zonen – alte Spielstände bekommen leere Werte.
  if (!s.pvpZoneControl || typeof s.pvpZoneControl !== "object") s.pvpZoneControl = {};
  s.pvpZoneCaptures = Math.max(0, Math.floor(s.pvpZoneCaptures ?? 0));
  s.shrines ??= ["stadt"];
  s.innRespawn ??= "";
  s.houseMarked ??= false;
  s.houseTeleportAt = Math.max(0, Math.floor(s.houseTeleportAt ?? 0));
  s.innTeleportAt = Math.max(0, Math.floor(s.innTeleportAt ?? 0));
  s.buffSeconds ??= 0;
  s.fireplaceBuffSeconds ??= 0; // Stufe 27: Kamin-Buff getrennt vom Mahlzeit-Buff
  s.houseOpen ??= false;
  // Stufe-4-Migration: Berufe/Werkzeuge/Markt/Housing defensiv ergänzen.
  s.tools ??= {};
  s.marketOrders ??= [];
  s.storage ??= {};
  s.houseChest ??= {};
  s.placedFurniture ??= [];
  s.houseTaxPaidUntil ??= 0;
  s.goldEarned ??= 0;
  s.goldSpent ??= 0;
  s.feesPaid ??= 0;
  s.tradesDone ??= 0;
  s.houseVisitors ??= 0;
  s.simTradesDone ??= [];
  if (!Array.isArray(s.ownedHouses)) s.ownedHouses = s.house ? ["westtor"] : [];
  s.ownedHouses = s.ownedHouses.filter((id) => HOUSES.some((h) => h.id === id));
  if (s.house && s.ownedHouses.length === 0) s.ownedHouses = ["westtor"];
  s.activeHouse = s.ownedHouses.includes(s.activeHouse) ? s.activeHouse : (s.ownedHouses[0] ?? "westtor");
  s.house = s.ownedHouses.length > 0;
  // Stufe-42/46-Migration: Ausbaustufe von Haus & Lager aus den besessenen
  // Häusern ableiten (größtes Haus = Grundstufe), damit niemand durch das
  // neue System zurückgestuft wird. Lagerinhalt bleibt vollständig erhalten.
  if (typeof s.houseStage !== "number" || !(s.houseStage >= 1)) {
    s.houseStage = s.house
      ? Math.max(...s.ownedHouses.map((id) => houseDef(id).stage))
      : 0;
  }
  s.houseStage = s.house ? Math.max(1, Math.min(4, Math.round(s.houseStage))) : 0;
  // Stufe-5-Migration: Fraktionen/Gilden/Story/Endgame defensiv ergänzen.
  // Bestehender Fortschritt (Level, Ruf, Marken, Gilde, Gebiet) bleibt erhalten.
  if (typeof s.factionRankLevel !== "number") {
    // Rang aus vorhandenem Ruf ableiten, damit niemand zurückgestuft wird.
    s.factionRankLevel = FACTION_RANKS.reduce(
      (best, r) => ((s.factionRep ?? 0) >= r.repRequired ? r.level : best),
      0,
    );
  }
  s.factionRankLevel = Math.max(0, Math.min(FACTION_RANKS.length - 1, Math.round(s.factionRankLevel)));
  if (!s.regionInfluence || typeof s.regionInfluence !== "object") s.regionInfluence = defaultRegionInfluence();
  if (!s.regionControl || typeof s.regionControl !== "object") s.regionControl = defaultRegionControl();
  for (const region of REGIONS) {
    const inf = s.regionInfluence[region.id];
    if (!inf || typeof inf !== "object") {
      s.regionInfluence[region.id] = defaultRegionInfluence()[region.id]!;
    } else {
      for (const fid of Object.keys(FACTIONS) as FactionId[]) inf[fid] = Math.max(0, inf[fid] ?? 20);
    }
    if (!FACTIONS[s.regionControl[region.id] as FactionId]) {
      s.regionControl[region.id] = region.initialHolder;
    }
  }
  // Festung: bisheriges Gebiet (territory) hat Vorrang.
  if (FACTIONS[s.territory as FactionId]) {
    s.regionControl.sturmwacht = s.territory as FactionId;
    const inf = s.regionInfluence.sturmwacht!;
    const holder = s.territory as FactionId;
    inf[holder] = Math.max(inf[holder] ?? 0, ...Object.values(inf), 65);
  } else {
    s.territory = s.regionControl.sturmwacht ?? "sonnenbund";
  }
  s.factionChangeCooldownUntil ??= 0;
  s.factionQuestProgress ??= {};
  s.factionQuestsDone ??= 0;
  s.territoryTributeDay ??= "";
  s.guildEmblem ||= "🛡️";
  s.guildColor ||= FACTIONS[s.faction]?.color ?? "#c9a24b";
  s.guildBankGold ??= 0;
  s.guildBankItems ??= {};
  s.guildQuestProgress ??= {};
  s.guildQuestsDone ??= 0;
  s.guildWarTarget ??= "";
  s.guildWarScore ??= 0;
  s.guildWarEnemyScore ??= 0;
  s.guildWarEndsAt ??= 0;
  s.guildWarWins ??= 0;
  s.guildWarLosses ??= 0;
  if (!Array.isArray(s.friends)) s.friends = [];
  if (!Array.isArray(s.partyMembers)) s.partyMembers = [];
  if (!Array.isArray(s.guildMembers)) s.guildMembers = [];
  if (s.guild && s.guildMembers.length === 0) {
    const simGuild = SIM_GUILDS.find((g) => g.name === s.guild);
    if (simGuild) {
      s.guildMembers = simGuild.members.map((m) => ({ ...m }));
      s.guildEmblem = simGuild.emblem;
      s.guildColor = simGuild.color;
      s.guildRole = s.guildRole || "Mitglied";
    } else {
      // Eigene Gilde aus früheren Stufen: Spieler bleibt Anführer,
      // simulierte Rekruten füllen die Mitgliederliste (ehrlich gekennzeichnet).
      s.guildRole = s.guildRole || "Anführer";
      s.guildMembers = [
        simMember("Kaelith", "Offizier", 18, "Frostmark"),
        simMember("Mirabel", "Mitglied", 16, "Grauwacht"),
        simMember("Dornfels", "Mitglied", 15, "Eisenzähne"),
        simMember("Liora", "Mitglied", 20, "Grauwacht"),
      ];
    }
  }
  if (!s.guild) s.guildRole = "";
  s.storyProgress ??= {};
  s.storyFinaleKills ??= 0;
  s.contractProgress ??= {};
  s.contractsDone ??= 0;
  s.expertise = Math.max(s.expertise ?? 0, gearScore(s));
  s.mutatedClears ??= 0;
  s.mutatedClearsById ??= {};
  s.weeklyChallengeProgress ??= {};
  s.weeklyChallengesDone ??= 0;
  s.seasonProgress ??= {};
  if (!Array.isArray(s.seasonRewardsClaimed)) s.seasonRewardsClaimed = [];
  if (!Array.isArray(s.achievementsClaimed)) s.achievementsClaimed = [];
  if (!Array.isArray(s.titles)) s.titles = [];
  s.title ??= "";
  if (s.title && !s.titles.includes(s.title)) s.titles.push(s.title);
  // Stufe-6-Migration: Einstellungen/Reittiere/Events defensiv ergänzen.
  const defSet = defaultSettings();
  if (!s.settings || typeof s.settings !== "object") s.settings = defSet;
  if (!["niedrig", "mittel", "hoch", "ultra"].includes(s.settings.quality)) s.settings.quality = defSet.quality;
  s.settings.renderer = "webgl"; // Stufe 36: auto/webgpu -> WebGL
  if (!["vulkan", "d3d12", "d3d11", "webgpu"].includes(s.settings.rendererMode)) s.settings.rendererMode = defSet.rendererMode;
  if (!["niedrig", "mittel", "hoch", "ultra"].includes(s.settings.shaderQuality)) s.settings.shaderQuality = defSet.shaderQuality;
  s.settings.gfxShadowSize = [0, 512, 1024, 1536, 2048, 4096].includes(s.settings.gfxShadowSize) ? s.settings.gfxShadowSize : 0;
  s.settings.gfxViewFar = s.settings.gfxViewFar ? Math.max(160, Math.min(700, s.settings.gfxViewFar)) : 0;
  s.settings.gfxPixelRatio = s.settings.gfxPixelRatio ? Math.max(0.5, Math.min(2, s.settings.gfxPixelRatio)) : 0;
  s.settings.gfxAnisotropy = [0, 2, 4, 8, 16].includes(s.settings.gfxAnisotropy) ? s.settings.gfxAnisotropy : 0;
  s.settings.gfxPoolLights = Math.max(-1, Math.min(4, Math.floor(s.settings.gfxPoolLights ?? 0)));
  s.settings.gfxVegetation = s.settings.gfxVegetation !== false;
  s.settings.gfxLightShafts = s.settings.gfxLightShafts !== false;
  s.settings.musicVolume = Math.max(0, Math.min(1, s.settings.musicVolume ?? defSet.musicVolume));
  s.settings.soundVolume = Math.max(0, Math.min(1, s.settings.soundVolume ?? defSet.soundVolume));
  s.settings.muted = !!s.settings.muted;
  s.settings.sensitivity = Math.max(0.4, Math.min(2, s.settings.sensitivity ?? 1));
  s.settings.dayLengthMin = Math.max(45, Math.min(120, s.settings.dayLengthMin ?? 75));
  // Stufe 11: deutsche Sprachausgabe (Standard an, nur bei Dialogstart).
  s.settings.voiceEnabled = s.settings.voiceEnabled !== false;
  s.settings.voiceVolume = Math.max(0, Math.min(1, s.settings.voiceVolume ?? defSet.voiceVolume));
  s.settings.voiceRate = Math.max(0.7, Math.min(1.3, s.settings.voiceRate ?? defSet.voiceRate));
  s.settings.voiceName = typeof s.settings.voiceName === "string" ? s.settings.voiceName.slice(0, 120) : "";
  // Stufe 14: Komfort/Barrierefreiheit defensiv ergänzen (Altstände bleiben).
  s.settings.uiScale = Math.max(0.85, Math.min(1.45, s.settings.uiScale ?? 1));
  s.settings.highContrast = !!s.settings.highContrast;
  s.settings.reduceMotion = !!s.settings.reduceMotion;
  s.settings.showFps = !!s.settings.showFps;
  s.settings.invertY = !!s.settings.invertY;
  s.settings.minimapRotate = !!s.settings.minimapRotate;
  s.settings.showOwnName = s.settings.showOwnName !== false; // Stufe 48: Standard an, abschaltbar
  // Stufe 53: Lade-Radius defensiv ergänzen (Altstände bekommen 300 m).
  s.settings.loadRadius = Math.max(120, Math.min(480, Math.round(s.settings.loadRadius ?? defSet.loadRadius)));
  s.settings.keybinds = sanitizeKeybinds(s.settings.keybinds);
  s.settings.hudLayout = sanitizeHudLayout(s.settings.hudLayout);
  s.tutorialStep = Math.max(0, Math.min(5, Math.floor(s.tutorialStep ?? (s.level > 3 ? 5 : 0))));
  if (!Array.isArray(s.ownedMounts)) s.ownedMounts = [];
  s.ownedMounts = s.ownedMounts.filter((id) => MOUNTS.some((m) => m.id === id));
  if (!s.ownedMounts.includes(s.mountId)) s.mountId = s.ownedMounts[0] ?? "";
  s.mountName = typeof s.mountName === "string" ? s.mountName.slice(0, 24) : "";
  s.mountSaddle = Math.max(0, Math.min(SADDLE_COLORS.length - 1, Math.round(s.mountSaddle ?? 0)));
  s.eventsCompleted ??= 0;
  s.adminCode = typeof s.adminCode === "string" ? s.adminCode.slice(0, 96) : ""; // Hash, kein Klartext
  // Stufe-7-Migration: Account/Server (Vorbereitung) und Raid-Statistik ergänzen.
  s.accountName = typeof s.accountName === "string" ? s.accountName.slice(0, 32) : "";
  s.accountId = typeof s.accountId === "string" ? s.accountId.slice(0, 64) : "";
  s.homeServer = GAME_SERVERS.some((srv) => srv.id === s.homeServer) ? s.homeServer : "grauwacht";
  s.raidClears ??= 0;
  s.raidBossKills ??= 0;
  s.raidWeeklyWeek = typeof s.raidWeeklyWeek === "string" ? s.raidWeeklyWeek : "";
  s.raidBestMinutes ??= 0;
  s.fishingXp ??= 0;
  s.fishingCatches ??= 0;
  if (!s.fishingSpecies || typeof s.fishingSpecies !== "object") s.fishingSpecies = {};
  if (!s.fishingRecords || typeof s.fishingRecords !== "object") s.fishingRecords = {};
  if (typeof s.fishingBait !== "string") s.fishingBait = "keiner";
  // Stufe-8-Migration: Nebenquests/Schätze/Skins defensiv ergänzen.
  if (!s.sideQuestProgress || typeof s.sideQuestProgress !== "object") s.sideQuestProgress = {};
  for (const q of SIDE_QUESTS) s.sideQuestProgress[q.id] ??= { progress: 0, claimed: false };
  const validIds = (list: unknown, defs: { id: string }[]): string[] =>
    Array.isArray(list) ? list.filter((id) => typeof id === "string" && defs.some((d) => d.id === id)) : [];
  s.treasureMaps = validIds(s.treasureMaps, TREASURE_MAPS);
  s.treasuresDug = validIds(s.treasuresDug, TREASURE_MAPS);
  s.viewpointsFound = validIds(s.viewpointsFound, VIEWPOINTS);
  s.starstonesFound = validIds(s.starstonesFound, STARSTONES);
  s.unlockedSkins = validIds(s.unlockedSkins, WEAPON_SKINS);
  if (!s.unlockedSkins.includes("standard")) s.unlockedSkins.unshift("standard");
  s.activeSkin = s.unlockedSkins.includes(s.activeSkin) ? s.activeSkin : "standard";
  s.trackedQuest = typeof s.trackedQuest === "string" ? s.trackedQuest.slice(0, 64) : "";
  // Stufe-9-Migration: alte Raidwerte gehören zum „Thron der Leere“.
  const numRecord = (v: unknown): Record<string, number> => {
    if (!v || typeof v !== "object") return {};
    const out: Record<string, number> = {};
    for (const [k, n] of Object.entries(v as Record<string, unknown>)) {
      if (typeof n === "number" && Number.isFinite(n)) out[k.slice(0, 64)] = Math.max(0, Math.floor(n));
    }
    return out;
  };
  const strRecord = (v: unknown): Record<string, string> => {
    if (!v || typeof v !== "object") return {};
    const out: Record<string, string> = {};
    for (const [k, n] of Object.entries(v as Record<string, unknown>)) {
      if (typeof n === "string") out[k.slice(0, 64)] = n.slice(0, 64);
    }
    return out;
  };
  const strList = (v: unknown): string[] => Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 96)))] : [];
  s.raidClearsById = numRecord(s.raidClearsById);
  s.raidBossKillsById = numRecord(s.raidBossKillsById);
  s.raidWeeklyWeeks = strRecord(s.raidWeeklyWeeks);
  s.raidBestMinutesById = numRecord(s.raidBestMinutesById);
  if ((s.raidClears ?? 0) > 0 && !s.raidClearsById.thron) s.raidClearsById.thron = s.raidClears;
  if ((s.raidBossKills ?? 0) > 0 && !s.raidBossKillsById.thron) s.raidBossKillsById.thron = s.raidBossKills;
  if (s.raidWeeklyWeek && !s.raidWeeklyWeeks.thron) s.raidWeeklyWeeks.thron = s.raidWeeklyWeek;
  if ((s.raidBestMinutes ?? 0) > 0 && !s.raidBestMinutesById.thron) s.raidBestMinutesById.thron = s.raidBestMinutes;
  s.guildHallVisits = Math.max(0, Math.floor(s.guildHallVisits ?? 0));
  s.guildEventsDone = Math.max(0, Math.floor(s.guildEventsDone ?? 0));
  if (!s.guildEventProgress || typeof s.guildEventProgress !== "object") s.guildEventProgress = {};
  for (const def of GUILD_HALL_EVENTS) s.guildEventProgress[def.id] ??= { progress: 0, claimed: false, periodKey: "" };
  s.worldEventClearsById = numRecord(s.worldEventClearsById);
  s.fishingTournamentBest = Math.max(0, Math.floor(s.fishingTournamentBest ?? 0));
  s.craftingFestBest = Math.max(0, Math.floor(s.craftingFestBest ?? 0));
  s.mutationClearWeek = typeof s.mutationClearWeek === "string" ? s.mutationClearWeek : "";
  s.mutationRewardClaimedWeek = typeof s.mutationRewardClaimedWeek === "string" ? s.mutationRewardClaimedWeek : "";
  s.professionMasteryClaimed = strList(s.professionMasteryClaimed);
  s.collectionRewardsClaimed = strList(s.collectionRewardsClaimed);
  s.setRewardsClaimed = strList(s.setRewardsClaimed);
  // Stufe-10-Migration: Begleiter/Insel/Gildenränge/Markt defensiv ergänzen,
  // bestehender Fortschritt bleibt vollständig erhalten.
  s.ownedCompanions = validIds(s.ownedCompanions, COMPANIONS);
  s.activeCompanion = s.ownedCompanions.includes(s.activeCompanion) ? s.activeCompanion : (s.ownedCompanions[0] ?? "");
  s.companionXp = numRecord(s.companionXp);
  s.companionNames = strRecord(s.companionNames);
  s.companionAssists = Math.max(0, Math.floor(s.companionAssists ?? 0));
  s.shipTrips = Math.max(0, Math.floor(s.shipTrips ?? 0));
  s.pirateIslandDiscovered = !!s.pirateIslandDiscovered;
  s.pirateRep = Math.max(0, Math.floor(s.pirateRep ?? 0));
  s.guildXp = Math.max(0, Math.floor(s.guildXp ?? 0));
  s.marketWatchlist = strList(s.marketWatchlist).filter((id) => TRADABLE.includes(id));
  s.marketAlerts = numRecord(s.marketAlerts);
  // Stufe-11-Migration: Dschungel/Reittier-Pflege/Meisterquests defensiv ergänzen.
  s.jungleDiscovered = !!s.jungleDiscovered;
  s.jungleRep = Math.max(0, Math.floor(s.jungleRep ?? 0));
  s.mountCare = numRecord(s.mountCare);
  for (const id of Object.keys(s.mountCare)) s.mountCare[id] = Math.max(0, Math.min(100, s.mountCare[id] ?? 50));
  s.mountCareAt = numRecord(s.mountCareAt);
  s.mountRaceBest = numRecord(s.mountRaceBest);
  s.mountRacesDone = Math.max(0, Math.floor(s.mountRacesDone ?? 0));
  if (!s.professionQuestProgress || typeof s.professionQuestProgress !== "object") s.professionQuestProgress = {};
  for (const def of PROFESSION_QUESTS) s.professionQuestProgress[def.id] ??= { progress: 0, claimed: false, periodKey: "" };
  s.professionQuestsDone = Math.max(0, Math.floor(s.professionQuestsDone ?? 0));
  // Stufe-12-Migration: Berufe/Housing/Gilden/Wirtschaft defensiv ergänzen,
  // bestehender Fortschritt (Häuser, Gilde, Gold, Berufe) bleibt erhalten.
  s.professionSpecs = strRecord(s.professionSpecs);
  for (const [prof, specId] of Object.entries(s.professionSpecs)) {
    if (!PROFESSION_SPECS[prof]?.some((x) => x.id === specId)) delete s.professionSpecs[prof];
  }
  s.workshopLevel = Math.max(0, Math.min(3, Math.floor(s.workshopLevel ?? 0)));
  // Stufe 17: Berufshaus defensiv normalisieren (alte Spielstände ohne Feld).
  if (s.craftHouse && typeof s.craftHouse === "object"
    && CRAFT_PLOTS.some((pl) => pl.id === s.craftHouse!.plotId)
    && CRAFT_HOUSE_PROFESSIONS.some((pr) => pr.id === s.craftHouse!.profession)) {
    const ch = s.craftHouse;
    ch.stage = Math.max(0, Math.min(4, Math.floor(ch.stage ?? 0)));
    if (!["privat", "besucher", "mitarbeiter"].includes(ch.access)) ch.access = "privat";
    if (!ch.storage || typeof ch.storage !== "object") ch.storage = {};
    for (const k of Object.keys(ch.storage)) {
      if (!ITEMS[k] || !(ch.storage[k]! > 0)) delete ch.storage[k];
    }
    if (!Array.isArray(ch.shop)) ch.shop = [];
    ch.shop = ch.shop.filter((o) => o && ITEMS[o.itemId] && o.qty > 0 && o.price > 0).slice(0, 16);
    ch.staff = Math.max(0, Math.min(3, Math.floor(ch.staff ?? 0)));
    // Stufe 18: neue Felder defensiv ergänzen (Stufe-17-Spielstände behalten
    // Grundstück, Stufe, Lager, Stand und Mitarbeiter).
    ch.name = typeof ch.name === "string" ? ch.name.slice(0, 40) : "";
    ch.roofColor = /^#[0-9a-fA-F]{6}$/.test(ch.roofColor ?? "") ? ch.roofColor : "#7a3b2a";
    ch.bannerColor = /^#[0-9a-fA-F]{6}$/.test(ch.bannerColor ?? "") ? ch.bannerColor : "#c9a24b";
    if (!Array.isArray(ch.staffMembers)) ch.staffMembers = [];
    ch.staffMembers = ch.staffMembers
      .filter((m) => m && CRAFT_STAFF_POOL.some((c) => c.id === m.id))
      .slice(0, 3)
      .map((m) => {
        const def = CRAFT_STAFF_POOL.find((c) => c.id === m.id)!;
        return { ...def, hiredAt: typeof m.hiredAt === "number" ? m.hiredAt : Date.now() };
      });
    // Stufe-17-Mitarbeiter (nur Anzahl) in echte Mitglieder überführen.
    while (ch.staffMembers.length < ch.staff) {
      const next = CRAFT_STAFF_POOL.find((c) => !ch.staffMembers.some((m) => m.id === c.id));
      if (!next) break;
      ch.staffMembers.push({ ...next, hiredAt: Date.now() });
    }
    ch.staff = ch.staffMembers.length;
    if (!ch.production || !HOUSE_PRODUCTION.some((r) => r.id === ch.production!.recipeId)
      || typeof ch.production.doneAt !== "number") ch.production = null;
    ch.autoProduce = ch.autoProduce === true;
    ch.lastWageAt = typeof ch.lastWageAt === "number" ? ch.lastWageAt : Date.now();
    ch.reputation = Math.max(0, Math.floor(ch.reputation ?? 0));
    ch.salesGold = Math.max(0, Math.floor(ch.salesGold ?? 0));
    ch.ordersDone = Math.max(0, Math.floor(ch.ordersDone ?? 0));
    ch.upkeepPaidUntil = typeof ch.upkeepPaidUntil === "number"
      ? ch.upkeepPaidUntil : Date.now() + 7 * 24 * 3600 * 1000;
    ch.serverRegistered = ch.serverRegistered === true;
  } else {
    s.craftHouse = null;
  }
  s.craftOrdersDelivered = strList(s.craftOrdersDelivered).slice(-120);
  s.craftOrdersDone = Math.max(0, Math.floor(s.craftOrdersDone ?? 0));
  s.signatureItems = Math.max(0, Math.floor(s.signatureItems ?? 0));
  if (!s.garden || typeof s.garden !== "object") s.garden = {};
  for (const [plot, g] of Object.entries(s.garden)) {
    if (!g || typeof g !== "object" || !cropDef((g as { crop: string }).crop)
      || typeof (g as { readyAt: number }).readyAt !== "number") delete s.garden[plot];
  }
  s.housePet = s.ownedCompanions.includes(s.housePet) ? s.housePet : "";
  if (!["offen", "freunde", "gilde", "geschlossen"].includes(s.houseVisitorRule)) {
    s.houseVisitorRule = s.houseOpen ? "offen" : "geschlossen";
  }
  s.houseOpen = s.houseVisitorRule !== "geschlossen";
  s.houseContestWeek = typeof s.houseContestWeek === "string" ? s.houseContestWeek : "";
  s.houseContestBest = Math.max(0, Math.floor(s.houseContestBest ?? 0));
  s.houseContestsDone = Math.max(0, Math.floor(s.houseContestsDone ?? 0));
  s.guildColor2 = typeof s.guildColor2 === "string" && /^#[0-9a-fA-F]{6}$/.test(s.guildColor2) ? s.guildColor2 : "#e8dcc0";
  s.guildBanner = GUILD_BANNERS.some((b) => b.id === s.guildBanner) ? s.guildBanner : "streifen";
  if (!["alle", "offiziere", "anfuehrer"].includes(s.guildBankRule)) s.guildBankRule = "alle";
  s.guildHallLevel = Math.max(0, Math.min(3, Math.floor(s.guildHallLevel ?? 0)));
  s.guildRankRewardsClaimed = Array.isArray(s.guildRankRewardsClaimed)
    ? [...new Set(s.guildRankRewardsClaimed.filter((n) => typeof n === "number" && n >= 0 && n <= 5))]
    : [];
  if (!s.caravan || typeof s.caravan !== "object" || !caravanRouteDef(s.caravan.routeId)
    || typeof s.caravan.endsAt !== "number") {
    s.caravan = null;
  } else {
    s.caravan.cargoGold = Math.max(0, Math.floor(s.caravan.cargoGold ?? 0));
    s.caravan.notified = !!s.caravan.notified;
  }
  s.caravansDone = Math.max(0, Math.floor(s.caravansDone ?? 0));
  s.caravanProfit = Math.floor(s.caravanProfit ?? 0);
  if (!s.shopStall || typeof s.shopStall !== "object" || !TRADABLE.includes(s.shopStall.item)
    || !(s.shopStall.qty > 0) || !(s.shopStall.price > 0)) {
    s.shopStall = null;
  } else {
    s.shopStall.qty = Math.min(999, Math.floor(s.shopStall.qty));
    s.shopStall.price = Math.min(99999, Math.floor(s.shopStall.price));
  }
  s.shopStallSales = Math.max(0, Math.floor(s.shopStallSales ?? 0));
  if (!s.bazaarBought || typeof s.bazaarBought !== "object" || typeof s.bazaarBought.day !== "string"
    || !s.bazaarBought.counts || typeof s.bazaarBought.counts !== "object") {
    s.bazaarBought = { day: "", counts: {} };
  }
  // Stufe-13-Migration: PvP/Krieg/Endgame defensiv ergänzen, Fortschritt bleibt.
  if (!s.arenaStats || typeof s.arenaStats !== "object") s.arenaStats = {};
  for (const mode of ARENA_MODES) {
    const st = s.arenaStats[mode.id];
    s.arenaStats[mode.id] = {
      wins: Math.max(0, Math.floor(st?.wins ?? 0)),
      losses: Math.max(0, Math.floor(st?.losses ?? 0)),
    };
  }
  s.arenaSeasonPoints = Math.max(0, Math.floor(s.arenaSeasonPoints ?? 0));
  s.pvpSeasonKey = typeof s.pvpSeasonKey === "string" ? s.pvpSeasonKey.slice(0, 16) : "";
  s.pvpSeasonRewardClaimed = typeof s.pvpSeasonRewardClaimed === "string" ? s.pvpSeasonRewardClaimed.slice(0, 32) : "";
  // Saisonwechsel: Punkte der alten Saison verfallen (Belohnung vorher abholen).
  if (s.pvpSeasonKey && s.pvpSeasonKey !== pvpSeasonKey()) s.arenaSeasonPoints = 0;
  s.pvpSeasonKey = pvpSeasonKey();
  s.honorMarks = Math.max(0, Math.floor(s.honorMarks ?? 0));
  if (!s.bounty || typeof s.bounty !== "object" || typeof s.bounty.target !== "string"
    || typeof s.bounty.endsAt !== "number" || s.bounty.endsAt < Date.now()) {
    s.bounty = null;
  } else {
    s.bounty.amount = Math.max(0, Math.floor(s.bounty.amount ?? 0));
    s.bounty.faction = typeof s.bounty.faction === "string" ? s.bounty.faction.slice(0, 40) : "";
    s.bounty.regionId = REGIONS.some((r) => r.id === s.bounty!.regionId) ? s.bounty.regionId : "sturmwacht";
  }
  s.bountiesDone = Math.max(0, Math.floor(s.bountiesDone ?? 0));
  s.bountyGoldEarned = Math.max(0, Math.floor(s.bountyGoldEarned ?? 0));
  s.tournamentWeek = typeof s.tournamentWeek === "string" ? s.tournamentWeek.slice(0, 16) : "";
  s.tournamentRound = s.tournamentWeek === weekKey()
    ? Math.max(0, Math.min(4, Math.floor(s.tournamentRound ?? 0))) : 0;
  s.tournamentWins = Math.max(0, Math.floor(s.tournamentWins ?? 0));
  s.tournamentTitles = Math.max(0, Math.floor(s.tournamentTitles ?? 0));
  if (!s.warDeclaration || typeof s.warDeclaration !== "object"
    || !REGIONS.some((r) => r.id === s.warDeclaration!.regionId)
    || typeof s.warDeclaration.endsAt !== "number" || s.warDeclaration.endsAt < Date.now()) {
    s.warDeclaration = null;
  }
  s.warsDeclared = Math.max(0, Math.floor(s.warsDeclared ?? 0));
  s.siegeWins = Math.max(0, Math.floor(s.siegeWins ?? (s.warWins ?? 0)));
  s.fortressLevel = Math.max(0, Math.min(3, Math.floor(s.fortressLevel ?? 0)));
  s.siegeEngines = numRecord(s.siegeEngines);
  for (const id of Object.keys(s.siegeEngines)) {
    if (!siegeEngineDef(id)) delete s.siegeEngines[id];
    else s.siegeEngines[id] = Math.min(3, s.siegeEngines[id] ?? 0);
  }
  s.strategyOrdersDone = Math.max(0, Math.floor(s.strategyOrdersDone ?? 0));
  s.mutationTier = Math.max(1, Math.min(3, Math.floor(s.mutationTier ?? 1)));
  s.highestMutationTier = Math.max(0, Math.min(3, Math.floor(s.highestMutationTier ?? 0)));
  s.mutationAffixClears = numRecord(s.mutationAffixClears);
  s.raidChallengeWeek = typeof s.raidChallengeWeek === "string" ? s.raidChallengeWeek.slice(0, 16) : "";
  s.raidChallengeClaimedWeek = typeof s.raidChallengeClaimedWeek === "string" ? s.raidChallengeClaimedWeek.slice(0, 16) : "";
  s.raidChallengeClears = Math.max(0, Math.floor(s.raidChallengeClears ?? 0));
  if (!s.legendaryQuestProgress || typeof s.legendaryQuestProgress !== "object") s.legendaryQuestProgress = {};
  for (const def of LEGENDARY_QUESTS) s.legendaryQuestProgress[def.id] ??= { progress: 0, claimed: false, periodKey: "" };
  s.legendaryWeapons = strList(s.legendaryWeapons).filter((id) => LEGENDARY_QUESTS.some((q) => q.id === id));
  s.legendaryQuestsDone = Math.max(s.legendaryWeapons.length, Math.floor(s.legendaryQuestsDone ?? 0));
  s.voidEssence = Math.max(0, Math.floor(s.voidEssence ?? 0));
  s.warSeals = Math.max(0, Math.floor(s.warSeals ?? 0));
  s.endgameVendorPurchases = Math.max(0, Math.floor(s.endgameVendorPurchases ?? 0));
  s.expertiseMilestonesClaimed = Array.isArray(s.expertiseMilestonesClaimed)
    ? [...new Set(s.expertiseMilestonesClaimed.filter((n) => typeof n === "number" && EXPERTISE_MILESTONES.some((m) => m.expertise === n)))]
    : [];
  // Stufe-41-Migration: Karte aufdecken. Altstände: Startgebiet und alle
  // bereits freigeschalteten Schreine gelten als entdeckt, der Rest ist
  // dunkel und wird beim Laufen aufgedeckt. Schrein-Koordinaten roh wie
  // in engine.ts (SHRINE_POINTS), hier skaliert.
  const shrineCoords: Record<string, { x: number; z: number }> = {
    stadt: { x: 0, z: 72 }, festung: { x: 88, z: 14 }, frost: { x: -150, z: -185 },
    moor: { x: 175, z: 70 }, wueste: { x: 232, z: -58 }, hochland: { x: -198, z: -32 },
    salzhafen: { x: -165, z: 92 }, aschenlande: { x: 208, z: -188 },
    rebenhain: { x: -258, z: 52 }, pirateninsel: { x: -285, z: 228 }, dschungel: { x: 235, z: 222 },
    koenigsblick: { x: 30, z: -430 }, spiegelsee: { x: -140, z: -520 },
    smaragdwacht: { x: 560, z: -120 }, smaragdsee: { x: 700, z: 30 },
    noctara: { x: -1008, z: -28 }, mondhafen: { x: -632, z: 182 }, // Stufe 60
    silberdorf: { x: -792, z: 112 }, mondsee: { x: -900, z: -248 },
    sternenau: { x: -1132, z: -352 },
    // Stufe 63/64: Bauerndörfer + Sturmlande
    silberacker: { x: -716, z: 20 }, lichterau: { x: -996, z: -208 },
    moorhof: { x: -1076, z: 124 }, sternenfeld: { x: -996, z: -444 },
    klingenhafen: { x: -1008, z: 992 }, rotsegel: { x: -692, z: 752 },
    sturmacker: { x: -792, z: 1072 }, segelhafen: { x: -632, z: 1172 },
    muehlenau: { x: -996, z: 1232 }, felsenwacht: { x: -1212, z: 1072 },
    wrackdorf: { x: -1132, z: 1392 },
  };
  if (!Array.isArray(s.discoveredCells)) {
    const pts = (s.shrines ?? ["stadt"])
      .map((id) => shrineCoords[id])
      .filter((p): p is { x: number; z: number } => !!p)
      .map((p) => ({ x: p.x * WORLD_SCALE, z: p.z * WORLD_SCALE }));
    s.discoveredCells = seedDiscoveryCells(pts);
  } else {
    s.discoveredCells = sanitizeDiscoveryCells(s.discoveredCells);
    if (s.discoveredCells.length === 0) {
      s.discoveredCells = seedDiscoveryCells([{ x: 0, z: 72 * WORLD_SCALE }]);
    }
  }
  if (!Array.isArray(s.discoveredPois)) {
    // POI-IDs der Schreine entsprechen den Schrein-IDs (stadt, festung, …).
    s.discoveredPois = [...new Set(["stadt", ...(s.shrines ?? [])])];
  } else {
    s.discoveredPois = [...new Set(s.discoveredPois.filter((id) => typeof id === "string" && id.length <= 64))];
    if (!s.discoveredPois.includes("stadt")) s.discoveredPois.push("stadt");
  }
  // Instanz-Koordinaten nie als Weltposition laden (sonst Einsinken/Clamp).
  // Stufe 60/64: Weltgrenzen Mond- + Nord- + Ost- + Sturmlande
  // (roh x −1450…980, z −810…1560). Instanzen x~4000 resetten weiter,
  // verletzte Stände landen in der eigenen Fraktions-Hauptstadt.
  if (!s.pos || !Number.isFinite(s.pos.x) || !Number.isFinite(s.pos.z)
    || s.pos.x > 980 * WORLD_SCALE || s.pos.x < -1450 * WORLD_SCALE
    || s.pos.z < -810 * WORLD_SCALE || s.pos.z > 1560 * WORLD_SCALE) {
    const sp = factionSpawn(s.faction);
    s.pos = { x: sp.x, z: sp.z };
  }
  s.faceShape = Math.max(0, Math.min(3, s.faceShape ?? 0));
  s.eyeColor = Math.max(0, Math.min(5, s.eyeColor ?? 0));
  s.beard = Math.max(0, Math.min(3, s.beard ?? 0));
  s.build = Math.max(0, Math.min(2, s.build ?? 1));
  s.heightScale = Math.max(0.92, Math.min(1.08, s.heightScale ?? 1));
  s.marking = Math.max(0, Math.min(2, s.marking ?? 0));
  s.outfit = Math.max(0, Math.min(5, s.outfit ?? 0));
  s.level = Math.max(1, Math.min(LEVEL_CAP, s.level || 1));
  // Stufe 59 (Test): HP/Mana in gültige Grenzen klemmen
  // (kaputte Stände luden sonst mit 99999 HP oder negativem Leben).
  if (!s.attrs || typeof s.attrs !== "object") s.attrs = { str: 5, dex: 5, int: 5, foc: 5, con: 5 };
  s.hp = Math.max(1, Math.min(maxHp(s), Math.round(Number.isFinite(s.hp) ? s.hp : maxHp(s))));
  s.mana = Math.max(0, Math.min(maxMana(s), Math.round(Number.isFinite(s.mana) ? s.mana : maxMana(s))));
  s.minimapZoom = Math.max(0, Math.min(4, Math.round(s.minimapZoom ?? 2)));
  return s;
}
