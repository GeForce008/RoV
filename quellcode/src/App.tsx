import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
Award,
Backpack,
ChevronLeft,
ChevronRight,
Coins,
Crown,
Eye,
EyeOff,
Flag, Hammer,
HelpCircle,
Handshake,
Home,
Info,
Lock,
Map as MapIcon,
Maximize,
Megaphone,
Menu,
Minimize,
MessageSquare,
Minus,
MousePointer2,
Plus,
Play,
ScrollText,
Server,
Settings,
LayoutGrid,
Monitor,
Keyboard,
Gamepad2,
Shield,
ShoppingBag,
Skull, Swords,
Trash2,
Trophy,
Unlock,
User,
UserPlus,
Users,
Volume2,
VolumeX,
X
} from "lucide-react";
import { api } from "./api";
import { CraftHouseSection } from "./game/CraftHouseSection";
import { MaklerPanel, type Viewing } from "./game/MaklerPanel";
import {
FIREBASE_PROJECT_ID,
firebaseEnsureAccount,
firebaseLogout,
firebaseMirrorCharacter,
firebaseMirrorChat,
firebaseMirrorPresence,
firebaseStatus,
firebaseUid,
firestoreSet,
onFirebaseStatusChange,
} from "./game/firebase";
import { FIELDS } from "./fields";
import { DUNGEONS, Engine, FERRY_PIERS, INNS, POIS, RAIDS, RIVER_PATH, dungeonMinLevel, raidMinLevel, terrainHeight, type DialogState, type DungeonDifficulty, type DungeonId } from "./game/engine";
import { GITHUB_TOKEN_KEY } from "./game/weltOverrides";
import { EDITOR_VERSION, EDITOR_VERSION_NUMMER, hasEditorMarker, isEditorAppLocation, reloadUrlWithCacheBust, weltOverridesInfoText, type WeltOverridesInfo } from "./game/editorBoot";
import { planColliderFix, type ColliderFixBericht } from "./game/colliderEditor";
import { EditorDockPanel, EDITOR_PRESET_LABELS, useEditorLayout, type EditorLayoutPreset, type EditorPanelId } from "./EditorDock";
import { BAUPLAENE, BAUPLAN_KATEGORIEN, bauplanFuerPaletteTyp } from "./game/bauplanKatalog";
import { germanVoices, pickGermanVoice, speakDialog, speakQuest, speakVoiceTest, speechSupported, stopSpeaking } from "./game/speech";
import { STARTBILD_DATA_URI } from "./game/startbild";
import {
  DISCOVERY_CELL, MAP_MAX_X, MAP_MAX_Z, MAP_MIN_X, MAP_MIN_Z,
  discoveryCellAt, discoveryCellKey, isDiscoveredAt,
} from "./game/karte";
import { copyDebugLog, debugDetailed, debugLog, debugLogLineCount, debugLogTarget, downloadDebugLog, setDebugDetailed } from "./game/debuglog";
import {
GAME_VERSION,
LOADING_TIPS,
PRODUCTION_LABEL,
SPONSOR_CONTACT_EMAIL,
SPONSOR_PACKAGES,
SPONSOR_SLOTS,
type SponsorSlot,
} from "./game/sponsors";
import {
ACHIEVEMENTS,
CHARACTER_SLOTS,
COMPANIONS,
companionDef,
companionLevel,
companionXpForNext,
companionBonus,
GUILD_RANKS,
guildRank,
guildRankGoldBonus,
CONTRACTS,
FACTIONS,
GAME_SERVERS,
serverDef,
serverLoad,
FACTION_QUESTS,
FACTION_RANKS,
FACTION_SHOP,
GUILD_COLORS,
GUILD_EMBLEMS,
GUILD_QUESTS,
GUILD_HALL_EVENTS,
LEVEL_CAP,
MOUNTS,
MOUNT_RACES,
mountCareLabel,
PROFESSION_QUESTS,
REGIONS,
REGION_ROUTE,
regionLevelText,
nextRegion,
SADDLE_COLORS,
mountDef,
SIM_GUILDS,
SIM_PLAYERS,
STORY_QUESTS,
WEEKLY_CHALLENGES,
achievementValue,
currentMutation,
currentSeasonEvent,
dayKey,
factionRank,
gearUpgradeCap,
gearUpgradeCost,
heldRegions,
noteExpertise,
periodProgress,
seasonKey,
weekKey,
FURNITURE,
GATHER_PROFESSIONS,
GATHER_TOOLS,
FISH_SPECIES,
FISHING_BAITS,
FISHING_SPOTS,
FISHING_MAX_LEVEL,
fishingLevelFromXp,
HOUSES,
newCraftHouse,
ITEMS,
PROFESSIONS,
PROFESSION_GROUPS, TRADABLE,
WAREHOUSES,
nearestWarehouse,
activeTrophies,
HOUSE_RECIPES,
houseComfort,
houseDef,
priceHistory,
PROFESSION_SPECS,
professionSpec,
WORKSHOP_LEVELS,
workshopDef,
craftHouseBonus,
rareRecipeUnlocked,
dailyCraftOrders,
CROPS,
cropDef,
houseRating,
GUILD_BANNERS,
GUILD_HALL_LEVELS,
guildHallDef,
REGION_MARKETS,
regionTax,
regionalPriceFor,
CATEGORY_NAMES,
CARAVAN_ROUTES,
caravanRouteDef,
regionAt,
ARENA_MODES,
BOUNTY_TARGETS,
CURRENCY_NAMES,
ENDGAME_VENDOR,
EXPERTISE_MILESTONES,
FORTRESS_LEVELS,
LEGENDARY_QUESTS,
PVP_SEASON_RANKS,
SIEGE_ENGINES,
TOURNAMENT_ROUNDS,
fortressDef,
mutationAffixes,
mutationTierFactor,
pvpSeasonKey,
pvpSeasonRank,
weeklyRaidChallenge,
stationBonusAt,
STATION_MASTERS,
nearestStationFor,
nearestServiceNpc,
STALL_NPC_IDS,
COMPANION_NPC_IDS,
serviceNpc,
QUESTS,
RARITY,
SIDE_QUESTS,
TREASURE_MAPS,
VIEWPOINTS,
STARSTONES, WEAPON_SKINS,
activeSetBonuses,
GEAR_SETS,
setProgress,
SET_SLOTS,
PROFESSION_MASTERY_LEVELS,
professionMasteryLevel,
professionMasteryReward,
professionMasteryTitle,
gearSetDef,
weaponSkinDef, RECIPES,
SKILL_NODES,
STATUS_INFO,
armorWeight,
SLOT_NAMES,
WEAPONS,
WEAPON_IDS,
createCharacter,
effectiveAttrs,
gearScore,
maxHp,
maxMana,
maxStamina,
normalizeState,
professionXpForLevel,
rollGear,
weaponXpForLevel,
xpForLevel,
type AttrId,
type GearItem,
type SlotId,
type FactionId,
type ObjectiveDef,
type ObjectiveProgress,
type GameSettings,
type GameState,
type WeaponId,
KEYBIND_LABELS,
DEFAULT_KEYBINDS,
HUD_ELEMENT_LABELS,
defaultHudLayout,
sanitizeHudLayout,
type HudElementId,
type HudElementLayout,
RESERVED_KEYS,
type KeybindId,
WORLD_SCALE,
BAZAAR_STALLS,
NPC_SHOP_RADIUS,
NPC_STANDARD_ITEMS,
NPC_STANDARD_WEAPONS,
npcPotionOffers,
npcPotionTier,
npcShopById,
npcShopDistance,
nearbyNpcShop,
HOUSE_STAGES,
houseStageDef,
houseStageOf,
houseChestUsage,
canStoreInHouseChest,
houseTaxPerWeek,
houseFurnitureSlots,
itemWeightKg,
POTION_EFFECTS,
} from "./game/state";

/** Stufe 22: HUD-Editor – gespeicherte Position/Größe/Sichtbarkeit anwenden. */
function hudStyle(
  settings: GameSettings, id: HudElementId, origin: string,
): React.CSSProperties {
  const l = sanitizeHudLayout(settings.hudLayout)[id];
  return {
    transform: `translate(${l.dx}px, ${l.dy}px) scale(${l.scale})`,
    transformOrigin: origin,
    display: l.visible ? undefined : "none",
  };
}

// Öffentliche Version: Charaktere zusätzlich lokal im Browser speichern,
// damit Auralis auch ohne Server (Download-Link) mit eigenem Charakter läuft.
const LOCAL_CHARS_KEY = "auralis-characters-v1";
interface LocalChar { id: string; name: string; level: number; faction: string; updated_at: string; data: string; accountId?: string; accountName?: string }
function readLocalChars(): LocalChar[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_CHARS_KEY);
    const parsed = raw ? (JSON.parse(raw) as LocalChar[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}
function writeLocalChar(entry: LocalChar) {
  try {
    const list = readLocalChars().filter((c) => c.id !== entry.id);
    list.unshift(entry);
    window.localStorage.setItem(LOCAL_CHARS_KEY, JSON.stringify(list.slice(0, 30)));
  } catch { /* Speicher voll/blockiert – Server bleibt Hauptweg */ }
}
function deleteLocalChar(id: string) {
  try {
    window.localStorage.setItem(LOCAL_CHARS_KEY, JSON.stringify(readLocalChars().filter((c) => c.id !== id)));
  } catch { /* ignorieren */ }
}

// ── Stufe 10: echtes lokales Account-System ────────────────────────────────
// Registrierung/Login mit Prüfung, Passwort nur als gesalzener Hash
// (PBKDF2-SHA256), Charaktere gehören zum Account, Sitzung mit
// „Eingeloggt bleiben“, Abmelden, Passwort ändern, Account löschen.
// Ehrlich: Accounts liegen aktuell lokal auf diesem Gerät (Browser-Speicher),
// bis das echte Server-Backend kommt – dann wandert dieselbe Logik serverseitig
// und funktioniert auf jedem Gerät. Die Download-Version nutzt denselben Code.
const ACCOUNTS_KEY = "auralis-accounts-v1";
const SESSION_KEY = "auralis-session-v1";
interface LocalAccount {
  id: string;
  username: string;
  email: string;
  salt: string;
  hash: string;
  iterations: number;
  algo: string;
  createdAt: number;
  lastLoginAt: number;
  /** "server" = Account+Sitzung auf dem Server, "local" = Download-Version ohne Server. */
  source?: "server" | "local";
  sessionToken?: string;
}
type AuthResult =
  | { ok: true; account: LocalAccount; claimed: number }
  | { ok: false; error: string };

function normId(v: string): string {
  return v.trim().toLowerCase();
}
function readAccounts(): LocalAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as LocalAccount[]) : [];
    return Array.isArray(parsed) ? parsed.filter((a) => a && a.id && a.username && a.hash) : [];
  } catch { return []; }
}
function writeAccounts(list: LocalAccount[]) {
  try { window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list)); } catch { /* Speicher blockiert */ }
}
function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(arr);
  else for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(Math.floor(hex.length / 2));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
  return out;
}
async function hashPassword(password: string, saltHex: string, iterations: number, algo: string): Promise<string> {
  if (algo === "pbkdf2-sha256" && window.crypto?.subtle) {
    const key = await window.crypto.subtle.importKey(
      "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"],
    );
    const bits = await window.crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(saltHex) as BufferSource, iterations },
      key, 256,
    );
    return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Fallback ohne WebCrypto (z. B. unsicherer Kontext): iterierter, gesalzener
  // Hash – niemals Klartext, aber schwächer als PBKDF2.
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const material = `${saltHex}:${password}`;
  for (let round = 0; round < iterations; round++) {
    for (let i = 0; i < material.length; i++) {
      const c = material.charCodeAt(i) + round;
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
  }
  return (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")).repeat(4);
}
function passwordAlgo(): { algo: string; iterations: number } {
  return window.crypto?.subtle
    ? { algo: "pbkdf2-sha256", iterations: 150000 }
    : { algo: "iteriert-lokal", iterations: 20000 };
}
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function verifyAccountPassword(account: LocalAccount, password: string): Promise<boolean> {
  // Leerzeichen am Rand tolerieren (Autofill/Tippfehler): erst wie eingegeben,
  // dann getrimmt prüfen – so funktioniert das korrekte Passwort immer.
  for (const candidate of [password, password.trim()]) {
    const hash = await hashPassword(candidate, account.salt, account.iterations, account.algo);
    if (safeEqual(hash, account.hash)) return true;
    if (candidate === password.trim()) break;
  }
  return false;
}
function findAccount(identifier: string): LocalAccount | null {
  const id = normId(identifier);
  return readAccounts().find((a) => normId(a.username) === id || normId(a.email) === id) ?? null;
}
/** Besitzer eines lokalen Charakters aus Metadaten/Spielstand lesen. */
function localCharOwner(c: LocalChar): { accountId: string; accountName: string } {
  let accountId = c.accountId ?? "";
  let accountName = c.accountName ?? "";
  if (!accountId || !accountName) {
    try {
      const data = JSON.parse(c.data) as { accountId?: string; accountName?: string };
      accountId = accountId || data.accountId || "";
      accountName = accountName || data.accountName || "";
    } catch { /* beschädigter Spielstand */ }
  }
  return { accountId, accountName };
}
function charBelongsToAccount(c: LocalChar, account: LocalAccount): boolean {
  const owner = localCharOwner(c);
  if (owner.accountId) return owner.accountId === account.id;
  const name = normId(owner.accountName);
  if (name && (name === normId(account.username) || name === normId(account.email))) return true;
  // Alt-Charakter ohne Account: gehört Rainer (vor Stufe 10 gab es keine Accounts).
  return normId(account.username) === "rainer" && (name === "" || name === "rainer");
}
/**
 * Alt-Charaktere (vor Stufe 10, ohne Account) nur dem passenden Account
 * zuordnen: gleicher Accountname im Spielstand – oder Rainer, dessen
 * Charakter vor dem Account-System entstanden ist. Kein anderer Account
 * bekommt fremde Alt-Charaktere.
 */
function claimLegacyLocalChars(account: LocalAccount, claimAllUnassigned: boolean): number {
  const list = readLocalChars();
  let claimed = 0;
  let changed = false;
  for (const c of list) {
    const owner = localCharOwner(c);
    if (owner.accountId) continue;
    const name = normId(owner.accountName);
    const mine =
      claimAllUnassigned ||
      (name !== "" && (name === normId(account.username) || name === normId(account.email))) ||
      (normId(account.username) === "rainer" && (name === "" || name === "rainer"));
    if (!mine) continue;
    c.accountId = account.id;
    c.accountName = account.username;
    try {
      const data = JSON.parse(c.data) as Record<string, unknown>;
      data.accountId = account.id;
      data.accountName = account.username;
      c.data = JSON.stringify(data);
    } catch { /* Metadaten reichen für die Zuordnung */ }
    claimed++;
    changed = true;
  }
  if (changed) {
    try { window.localStorage.setItem(LOCAL_CHARS_KEY, JSON.stringify(list)); } catch { /* ignorieren */ }
  }
  return claimed;
}
async function registerLocalAccount(usernameRaw: string, emailRaw: string, password: string): Promise<AuthResult> {
  const username = usernameRaw.trim();
  const email = emailRaw.trim();
  if (username.length < 3 || username.length > 24 || /\s|@/.test(username)) {
    return { ok: false, error: "Benutzername braucht 3–24 Zeichen, ohne Leerzeichen und ohne @." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: "Bitte gib eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de)." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Das Passwort braucht mindestens 6 Zeichen." };
  }
  const accounts = readAccounts();
  if (accounts.some((a) => normId(a.username) === normId(username))) {
    return { ok: false, error: `Der Benutzername „${username}“ ist schon registriert. Bitte einloggen oder anderen Namen wählen.` };
  }
  if (accounts.some((a) => normId(a.email) === normId(email))) {
    return { ok: false, error: `Die E-Mail „${email}“ ist schon registriert. Bitte einloggen oder andere E-Mail wählen.` };
  }
  const { algo, iterations } = passwordAlgo();
  const salt = randomHex(16);
  const account: LocalAccount = {
    id: `acc-${Date.now().toString(36)}-${randomHex(6)}`,
    username,
    email,
    salt,
    hash: await hashPassword(password, salt, iterations, algo),
    iterations,
    algo,
    createdAt: Date.now(),
    lastLoginAt: Date.now(),
  };
  accounts.push(account);
  writeAccounts(accounts);
  const claimed = claimLegacyLocalChars(account, false);
  return { ok: true, account, claimed };
}
async function loginLocalAccount(identifier: string, password: string): Promise<AuthResult> {
  if (!identifier.trim()) {
    return { ok: false, error: "Bitte gib deine E-Mail-Adresse oder deinen Benutzernamen ein." };
  }
  const account = findAccount(identifier);
  if (!account) {
    return { ok: false, error: "Account nicht gefunden – diese E-Mail / dieser Benutzername ist nicht registriert. Bitte zuerst registrieren." };
  }
  if (!(await verifyAccountPassword(account, password))) {
    return { ok: false, error: "Falsches Passwort – bitte prüfe deine Eingabe und versuche es erneut." };
  }
  account.lastLoginAt = Date.now();
  writeAccounts(readAccounts().map((a) => (a.id === account.id ? account : a)));
  const claimed = claimLegacyLocalChars(account, false);
  return { ok: true, account, claimed };
}
/** Server-Account als lokale Ansicht (Passwort-Hash bleibt auf dem Server). */
function serverAccountView(
  account: { id: string; username: string; email: string },
  sessionToken: string,
): LocalAccount {
  return {
    ...account,
    salt: "",
    hash: "",
    iterations: 0,
    algo: "server",
    createdAt: Date.now(),
    lastLoginAt: Date.now(),
    source: "server",
    sessionToken,
  };
}

/**
 * Besitz-Nachweis für Alt-Charaktere: IDs der Charaktere, die lokal auf
 * diesem Gerät gespeichert sind und zum Account passen (oder Rainer).
 * Nur der Besitzer hat sie im Browser-Speicher – ein fremder Account mit
 * selbst gewähltem Namen kann damit keinen Charakter übernehmen.
 */
function legacyCharIdsFor(usernameOrEmail: string): string[] {
  const id = normId(usernameOrEmail);
  return readLocalChars()
    .filter((c) => {
      const owner = localCharOwner(c);
      if (owner.accountId) return false;
      const name = normId(owner.accountName);
      return (
        name === id ||
        (id === "rainer" && (name === "" || name === "rainer"))
      );
    })
    .map((c) => c.id)
    .slice(0, 12);
}

/**
 * Ist ein echter Server erreichbar (Hauptversion) oder läuft die
 * Download-Version ohne Server? Wichtig: Früher fiel die Registrierung bei
 * jedem Server-Fehler still auf einen lokalen Account zurück – der existierte
 * dann nur auf diesem Gerät/in dieser Version, der Login schlug fehl und man
 * musste sich neu registrieren. Jetzt: Server erreichbar = Account kommt
 * immer vom Server; nur ohne Server (Download) lokal.
 */
let serverReachableCache: boolean | null = null;
async function serverReachable(): Promise<boolean> {
  if (serverReachableCache !== null) return serverReachableCache;
  try {
    await api.validateSession({ sessionToken: "" });
    serverReachableCache = true;
  } catch {
    serverReachableCache = false;
  }
  return serverReachableCache;
}

/** Lokale Charaktere eines alten lokalen Accounts auf den Server-Account übertragen. */
function reassignLocalChars(fromAccountId: string, to: LocalAccount): number {
  const list = readLocalChars();
  let moved = 0;
  let changed = false;
  for (const c of list) {
    const owner = localCharOwner(c);
    if (owner.accountId !== fromAccountId) continue;
    c.accountId = to.id;
    c.accountName = to.username;
    try {
      const data = JSON.parse(c.data) as Record<string, unknown>;
      data.accountId = to.id;
      data.accountName = to.username;
      c.data = JSON.stringify(data);
    } catch { /* Metadaten reichen für die Zuordnung */ }
    moved++;
    changed = true;
  }
  if (changed) {
    try { window.localStorage.setItem(LOCAL_CHARS_KEY, JSON.stringify(list)); } catch { /* ignorieren */ }
  }
  return moved;
}

/**
 * Lokalen Account (aus der Download-Version oder einem früheren
 * Server-Ausfall) mit denselben Daten auf den Server übernehmen, damit
 * Login und Charakter dauerhaft funktionieren – kein Neu-Registrieren.
 */
async function migrateLocalAccountToServer(
  local: LocalAccount, password: string,
): Promise<AuthResult> {
  try {
    const res = await api.registerAccount({
      username: local.username,
      email: local.email,
      password: password.trim(),
      legacyCharIds: legacyCharIdsFor(local.username),
    });
    if (!res.ok || !res.account) {
      return {
        ok: false,
        error: `${res.error} Dein lokaler Account auf diesem Gerät bleibt bestehen – melde dich in der Download-Version damit an oder wähle hier „Registrieren“ mit anderen Daten.`,
      };
    }
    const account = serverAccountView(res.account, res.sessionToken);
    const moved = reassignLocalChars(local.id, account);
    const claimedLocal = claimLegacyLocalChars(account, false);
    deleteAccountRecord(local.id);
    return { ok: true, account, claimed: res.claimed + moved + claimedLocal };
  } catch {
    return {
      ok: false,
      error: "Server gerade nicht erreichbar – bitte gleich erneut einloggen. Dein Account und deine Charaktere bleiben gespeichert, du musst dich nicht neu registrieren.",
    };
  }
}

/**
 * Registrierung: In der Hauptversion immer Server-Account (dauerhaft),
 * nur in der Download-Version ohne Server lokal im Browser.
 */
async function registerAccount(
  usernameRaw: string, emailRaw: string, passwordRaw: string,
): Promise<AuthResult> {
  const username = usernameRaw.trim();
  const email = emailRaw.trim();
  const password = passwordRaw.trim();
  if (!(await serverReachable())) {
    return registerLocalAccount(username, email, password);
  }
  try {
    const res = await api.registerAccount({
      username,
      email,
      password,
      legacyCharIds: legacyCharIdsFor(username),
    });
    if (!res.ok || !res.account) return { ok: false, error: res.error };
    const account = serverAccountView(res.account, res.sessionToken);
    // Gibt es auf diesem Gerät noch einen lokalen Account mit denselben
    // Daten, seine Charaktere übernehmen statt sie zu verwaisten.
    const local = findAccount(username) ?? findAccount(email);
    const moved = local ? reassignLocalChars(local.id, account) : 0;
    if (local) deleteAccountRecord(local.id);
    const claimedLocal = claimLegacyLocalChars(account, false);
    return { ok: true, account, claimed: res.claimed + moved + claimedLocal };
  } catch {
    serverReachableCache = null;
    return {
      ok: false,
      error: "Server gerade nicht erreichbar – Registrierung bitte gleich erneut versuchen. Es wurde kein Account angelegt, du verlierst nichts.",
    };
  }
}

/**
 * Login: Groß-/Kleinschreibung und Leerzeichen bei E-Mail/Benutzername
 * egal, Passwort-Leerzeichen am Rand tolerant. Unbekannter Account und
 * falsches Passwort werden klar unterschieden. Ein nur lokaler Account
 * wird automatisch auf den Server übernommen.
 */
async function loginAccount(identifierRaw: string, passwordRaw: string): Promise<AuthResult> {
  const identifier = identifierRaw.trim();
  const password = passwordRaw.trim();
  if (!identifier) {
    return { ok: false, error: "Bitte gib deine E-Mail-Adresse oder deinen Benutzernamen ein." };
  }
  if (!(await serverReachable())) {
    return loginLocalAccount(identifier, passwordRaw);
  }
  try {
    const res = await api.loginAccount({
      identifier,
      password: passwordRaw,
      legacyCharIds: legacyCharIdsFor(identifier),
    });
    if (res.ok && res.account) {
      const account = serverAccountView(res.account, res.sessionToken);
      const local = findAccount(identifier);
      const moved = local && local.id !== account.id
        ? reassignLocalChars(local.id, account) : 0;
      if (local && local.id !== account.id) deleteAccountRecord(local.id);
      const claimedLocal = claimLegacyLocalChars(account, false);
      return { ok: true, account, claimed: res.claimed + moved + claimedLocal };
    }
    // Auf dem Server unbekannt/falsches Passwort – aber lokaler Account da?
    const local = findAccount(identifier);
    if (local) {
      if (await verifyAccountPassword(local, passwordRaw)) {
        // Passwort stimmt lokal: Account dauerhaft auf den Server übernehmen.
        return migrateLocalAccountToServer(local, password);
      }
      return {
        ok: false,
        error: "Falsches Passwort – bitte prüfe deine Eingabe (Auge-Symbol zeigt das Passwort) und versuche es erneut.",
      };
    }
    if (/nicht gefunden|nicht registriert/i.test(res.error)) {
      return {
        ok: false,
        error: "Account nicht gefunden – diese E-Mail / dieser Benutzername ist auf dem Server nicht registriert. Prüfe die Schreibweise oder registriere dich einmal neu. (In der Download-Version registrierte Accounts gelten nur dort lokal auf dem Gerät.)",
      };
    }
    return { ok: false, error: res.error };
  } catch {
    serverReachableCache = null;
    // Server weg: lokaler Account auf diesem Gerät geht trotzdem.
    if (findAccount(identifier)) return loginLocalAccount(identifier, passwordRaw);
    return {
      ok: false,
      error: "Server gerade nicht erreichbar – bitte gleich erneut einloggen. Dein Account bleibt gespeichert, du musst dich nicht neu registrieren.",
    };
  }
}

/** Account löschen: Server-Account serverseitig, lokaler Account lokal. */
async function deleteAccountAny(
  account: LocalAccount, password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (account.source === "server" && account.sessionToken) {
    try {
      const res = await api.deleteAccount({ sessionToken: account.sessionToken, password });
      return res.ok ? { ok: true } : { ok: false, error: res.error };
    } catch {
      return { ok: false, error: "Server nicht erreichbar – Account wurde nicht gelöscht." };
    }
  }
  if (!(await verifyAccountPassword(account, password))) {
    return { ok: false, error: "Falsches Passwort – Account wurde nicht gelöscht." };
  }
  return { ok: true };
}

async function changeAccountPassword(
  account: LocalAccount, currentPassword: string, newPassword: string,
): Promise<{ ok: true; account: LocalAccount } | { ok: false; error: string }> {
  if (account.source === "server" && account.sessionToken) {
    if (newPassword.length < 6) {
      return { ok: false, error: "Das neue Passwort braucht mindestens 6 Zeichen." };
    }
    try {
      const res = await api.changePassword({
        sessionToken: account.sessionToken,
        currentPassword,
        newPassword,
      });
      return res.ok ? { ok: true, account } : { ok: false, error: res.error };
    } catch {
      return { ok: false, error: "Server nicht erreichbar – Passwort wurde nicht geändert." };
    }
  }
  if (!(await verifyAccountPassword(account, currentPassword))) {
    return { ok: false, error: "Das aktuelle Passwort ist falsch." };
  }
  if (newPassword.length < 6) {
    return { ok: false, error: "Das neue Passwort braucht mindestens 6 Zeichen." };
  }
  const { algo, iterations } = passwordAlgo();
  const updated: LocalAccount = { ...account, salt: randomHex(16), algo, iterations, hash: "" };
  updated.hash = await hashPassword(newPassword, updated.salt, iterations, algo);
  writeAccounts(readAccounts().map((a) => (a.id === account.id ? updated : a)));
  return { ok: true, account: updated };
}
function deleteAccountRecord(id: string) {
  writeAccounts(readAccounts().filter((a) => a.id !== id));
}
function writeSession(account: LocalAccount, remember: boolean) {
  const session = {
    accountId: account.id,
    account,
    token: randomHex(16),
    createdAt: Date.now(),
    expiresAt: remember ? Date.now() + 30 * 24 * 3600 * 1000 : 0,
  };
  try {
    if (remember) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      window.sessionStorage.removeItem(SESSION_KEY);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch { /* Speicher blockiert – Sitzung gilt nur für diese Ansicht */ }
}
function clearSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch { /* ignorieren */ }
}
function readSessionAccount(): LocalAccount | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as {
      accountId?: string;
      expiresAt?: number;
      account?: LocalAccount;
    };
    if (!session.accountId) return null;
    if (session.expiresAt && session.expiresAt < Date.now()) {
      clearSession();
      return null;
    }
    if (session.account && session.account.id === session.accountId) {
      return session.account;
    }
    return readAccounts().find((a) => a.id === session.accountId) ?? null;
  } catch { return null; }
}

type Panel =
  | "menu"
  | "charakter"
  | "inventar"
  | "waffen"
  | "crafting"
  | "quests"
  | "markt"
  | "npcshop"
  | "expeditionen"
  | "online"
  | "angeln"
  | "fraktion"
  | "endgame"
  | "haus"
  | "makler"
  | "reittier"
  | "begleiter"
  | "karte"
  | "admin"
  | "barbier"
  | "einstellungen"
  | "hilfe"
  | null;

/**
 * Stufe 47 (Rainer): Menü = nur Info. Dienste (Craften, Markt/Lager,
 * Reittier-Kauf/Rennen, Begleiter, Barbier, Makler) gibt es nur in der
 * Welt bei NPCs/Gebäuden. Engine öffnet Panels mit Kontext:
 * "crafting|Sägewerk", "markt|Händler Bero", "reittier|Stallmeisterin
 * Frieda" … – alles andere (Menü/Tastatur) ist Info-Modus.
 */
interface PanelService { via: "menu" | "world"; context?: string }

interface Toast { id: number; msg: string; color?: string }
interface FloatT { id: number; x: number; y: number; text: string; color: string; big: boolean }
interface ChatMsg { id: number; from: string; text: string; channel: string }

/** Chat-Kanäle wie in echten MMORPGs. „Alle“ ist nur ein Filter. */
type ChatChannelId = "Alle" | "Allgemein" | "Stadt" | "Handel" | "Fraktion" | "Gilde" | "Gruppe" | "Hilfe" | "System";
const CHAT_CHANNELS: ChatChannelId[] = ["Alle", "Allgemein", "Stadt", "Handel", "Fraktion", "Gilde", "Gruppe", "Hilfe", "System"];
const CHAT_COLORS: Record<string, string> = {
  Alle: "#e8dcc0", Allgemein: "#a8e6ff", Stadt: "#ffe9b0", Handel: "#ffd54f",
  Fraktion: "#ffab91", Gilde: "#a5d6a7", Gruppe: "#81d4fa", Hilfe: "#ce93d8", System: "#ffb74d",
};

/**
 * Stufe 46 (Rainer): NPC-Kaufen/-Verkaufen NUR beim NPC, nicht über
 * Menü von überall. Standorte in Rohkoordinaten (780-m-Welt), Spieler-
 * position ist skaliert (WORLD_SCALE) – Vergleich deshalb skaliert.
 * Der Dialog eines Händlers öffnet dieses Panel; fern vom Händler
 * sind Kauf/Verkauf/Waffen/Schnellverkauf gesperrt und ausgeblendet.
 */
const NPC_MERCHANTS: { name: string; x: number; z: number }[] = [
  { name: "Händler Bero", x: -6, z: 66 },
  { name: "Trankhändlerin Mila", x: -56, z: 105.1 },
  { name: "Holzhändler Tam", x: -51, z: 105.1 },
  { name: "Erzhändlerin Sella", x: -46, z: 105.1 },
  { name: "Kräuterfrau Juna", x: -42, z: 105.1 },
  { name: "Fischhändler Oren", x: -34, z: 105.1 },
  { name: "Lederhändlerin Rika", x: -30, z: 105.1 },
  { name: "Vorratshändlerin Bea", x: -25, z: 105.1 },
  { name: "Möbelhändler Kolm", x: -20, z: 105.1 },
  { name: "Karawanenhändlerin Samira", x: 231, z: -45 },
  { name: "Hafenmeisterin Runa", x: -162, z: 78 },
  { name: "Fischhändlerin Nia", x: -158, z: 94 },
  { name: "Pirat Finnbart", x: -288, z: 226 },
  { name: "Händler Tavo", x: 226, z: 218 },
];
function nearbyNpcMerchant(pos: { x: number; z: number }): string | undefined {
  const radius = 14 * WORLD_SCALE;
  let best: string | undefined;
  let bestDist = radius;
  for (const m of NPC_MERCHANTS) {
    const dist = Math.hypot(pos.x - m.x * WORLD_SCALE, pos.z - m.z * WORLD_SCALE);
    if (dist <= bestDist) { best = m.name; bestDist = dist; }
  }
  return best;
}

const ATTR_NAMES: Record<AttrId, string> = {
  str: "Stärke",
  dex: "Geschicklichkeit",
  int: "Intelligenz",
  foc: "Fokus",
  con: "Konstitution",
};
const SKIN_SWATCHES = ["#f2c9a0", "#e0ac82", "#c68642", "#8d5524", "#5c3a21"];
const HAIR_SWATCHES = ["#2b1d12", "#6b4423", "#b07d3c", "#d9c27a", "#9e9e9e", "#7a2e1d"];
const HAIR_STYLES = ["Kurz", "Irokese", "Lang", "Glatze & Bart"];

let uid = 1;

/** Zielkoordinaten der verfolgten Quest/Karte für Wegpunkte (Stufe 8). */
function trackedTarget(s: GameState): { x: number; z: number; label: string } | null {
  const id = s.trackedQuest;
  if (!id) return null;
  const side = SIDE_QUESTS.find((q) => q.id === id);
  if (side) return { x: side.x, z: side.z, label: side.title };
  const map = TREASURE_MAPS.find((m) => m.id === id);
  if (map) return { x: map.hintX, z: map.hintZ, label: `${map.title} (${map.region})` };
  const story = STORY_QUESTS.find((q) => q.id === id);
  if (story) return { x: story.x, z: story.z, label: story.title };
  return null;
}

/** Minimap-Zoomstufen: sichtbarer Radius in Metern (0 = weit … 4 = nah). */
const MINIMAP_RANGES = [150, 105, 72, 46, 30];

/** Stufe 38: Editor als eigene Anwendung (editor.html / ?editor=1).
 * Startet direkt im Welt-Editor, ohne Splash/Menü/Login. Im Spiel öffnet
 * der ESC-Editor-Knopf diese Anwendung in einem neuen Tab. */
export const IS_EDITOR_APP = typeof window !== "undefined" &&
  isEditorAppLocation(window.location.pathname, window.location.search, hasEditorMarker(window, document));

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const queryClient = useQueryClient();

  // Start-Sequenz wie bei Standardspielen: Produktion → Partner → Hauptmenü.
  const [screen, setScreen] = useState<"splash" | "partners" | "menu" | "create" | "loading" | "playing">(IS_EDITOR_APP ? "playing" : "splash");
  const [loading, setLoading] = useState<{ progress: number; tip: string; name: string } | null>(null);
  const [worldLoad, setWorldLoad] = useState<{ percent: number; label: string }>({ percent: 0, label: "Welt wird geladen …" });
  const worldLoadRef = useRef(worldLoad);
  useEffect(() => {
    const onP = (e: Event) => { worldLoadRef.current = (e as CustomEvent).detail; setWorldLoad(worldLoadRef.current); };
    const onR = () => { worldLoadRef.current = { percent: 100, label: "Fertig" }; setWorldLoad(worldLoadRef.current); };
    const onE = (e: Event) => {
      const msg = (e as CustomEvent).detail?.message ?? "Unbekannter Fehler beim Weltbau.";
      if (IS_EDITOR_APP) setEditorBoot({ phase: "fehler", text: `Welt konnte nicht gebaut werden: ${msg}` });
    };
    window.addEventListener("auralis-load-progress", onP);
    window.addEventListener("auralis-world-ready", onR);
    window.addEventListener("auralis-world-error", onE);
    return () => { window.removeEventListener("auralis-load-progress", onP); window.removeEventListener("auralis-world-ready", onR); window.removeEventListener("auralis-world-error", onE); };
  }, []);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [panel, setPanelRaw] = useState<Panel>(null);
  const [panelService, setPanelService] = useState<PanelService>({ via: "menu" });
  // Menü/Tastatur öffnen immer als Info (Stufe 47); nur die Engine
  // (NPC/Station/Gebäude) darf den Dienst-Modus setzen.
  const setPanel = useCallback((next: Panel | ((prev: Panel) => Panel)) => {
    setPanelService({ via: "menu" });
    setPanelRaw(next as Panel);
  }, []);
  const [npcShopId, setNpcShopId] = useState<string>("bero");
  // Stufe 34: Voll-Editor im Spiel (ESC → Editor)
  const [editorActive, setEditorActive] = useState(false);
  // Stufe 39: sichtbarer Editor-Boot-Status + Live-Daten-Stand.
  const [editorBoot, setEditorBoot] = useState<{ phase: "laden" | "fehler" | "bereit"; text: string }>(
    { phase: "laden", text: "Editor startet … Welt wird gebaut (ohne Login/Menü)." });
  const [liveStand, setLiveStand] = useState<WeltOverridesInfo | null>(null);
  const [liveBusy, setLiveBusy] = useState(false);
  const [editorInfo, setEditorInfo] = useState<ReturnType<Engine["getEditorInfo"]>>({
    camX: 0, camY: 0, camZ: 0, camYaw: 0, draftSavedAt: null, draftRestoredAt: null, selectedName: null, selectedId: null, selectedCount: 0, changeCount: 0,
    objectCount: 0, speed: 26, tool: "verschieben", brushMode: "heben",
    brushSize: 18, brushStrength: 1.6, snap: false, snapSize: 1,
    placeTyp: "baum", ghostFrei: true, canUndo: false, canRedo: false, terrainCells: 0,
    roadDraftPoints: 0, roadDraftWidth: 4.5, roadDraftPaved: false, selected: null, showColliders: true, colliderCount: 0, colliderAssigned: 0, selectedColliderCount: 0,
    colliderChangeCount: 0, editorVersion: EDITOR_VERSION, gameVersion: GAME_VERSION,
    selectedCollider: null, selectedColliderActive: false, selectedObjectColliders: [],
    colliderSelectionCount: 0, orphanColliderCount: 0,
    texturen: [], bodenPatches: 0, eigenBauplaene: [], selectedTextur: null,
    selectedPolygon: { streckX: 1, streckY: 1, streckZ: 1, neigungX: 0, neigungZ: 0, verdrehungGrad: 0, woelbung: 0, ecken: Array.from({ length: 8 }, () => ({ dx: 0, dy: 0, dz: 0 })) },
  });
  // Editor v1.4: eigene Texturen + Polygon-Editor
  const [texturAktivId, setTexturAktivId] = useState("");
  const [texturWiederholung, setTexturWiederholung] = useState(2);
  const [texturDrehung, setTexturDrehung] = useState(0);
  const [bodenRadius, setBodenRadius] = useState(8);
  const [texturStatus, setTexturStatus] = useState("");
  const [eigenName, setEigenName] = useState("");
  const [editorListOpen, setEditorListOpen] = useState(false);
  const [editorHelpOpen, setEditorHelpOpen] = useState(false);
  // Editor v1.9 QoL: Tasten-Hilfe unten rechts, ein-/ausklappbar, gemerkt.
  const [tastenHilfeOffen, setTastenHilfeOffen] = useState(() => { try { return localStorage.getItem("auralis-editor-tastenhilfe") !== "zu"; } catch { return true; } });
  const tastenHilfeToggle = () => setTastenHilfeOffen((v) => { try { localStorage.setItem("auralis-editor-tastenhilfe", v ? "zu" : "offen"); } catch { /* egal */ } return !v; });
  const [editorHelpSettingsOpen, setEditorHelpSettingsOpen] = useState(false);
  const [editorPanelsOpen, setEditorPanelsOpen] = useState(true);
  // Editor v1.5: modulares Docking-Layout (Panels ziehen/resizen/Presets,
  // gespeichert in localStorage – siehe EditorDock.tsx).
  const editorLayout = useEditorLayout();
  const [editorMenu, setEditorMenu] = useState<string | null>(null);
  // Editor v1.6.1: Dropdown-Menüs schließen per Esc / Klick daneben.
  useEffect(() => {
    if (!editorMenu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setEditorMenu(null); };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-editor-menu]")) setEditorMenu(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [editorMenu]);
  const [editorListQuery, setEditorListQuery] = useState("");
  const [editorListTyp, setEditorListTyp] = useState("alle");
  // Stufe 41: Verwaiste Kollision (Liste/Filter/Mehrfachauswahl)
  const [editorOrphanOpen, setEditorOrphanOpen] = useState(false);
  // Editor v1.3: Bauplan-Katalog (Kategorien, Suche, 3D-Vorschau)
  const [bauplanOpen, setBauplanOpen] = useState(false);
  const [bauplanKategorie, setBauplanKategorie] = useState<string>("Häuser");
  const [bauplanSuche, setBauplanSuche] = useState("");
  const [bauplanSeite, setBauplanSeite] = useState(0);
  const [bauplanThumbs, setBauplanThumbs] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!bauplanOpen) return;
    const eng = engineRef.current;
    if (!eng) return;
    const fehlend = BAUPLAENE.filter((plan) =>
      (bauplanSuche.trim() || plan.kategorie === bauplanKategorie)
      && !(plan.id in bauplanThumbs));
    if (fehlend.length === 0) return;
    let abgebrochen = false;
    const timer = window.setTimeout(() => {
      const neu: Record<string, string> = {};
      for (const plan of fehlend.slice(0, 10)) {
        if (abgebrochen) break;
        neu[plan.id] = eng.bauplanThumbnail(plan.id);
      }
      if (!abgebrochen) setBauplanThumbs((alt) => ({ ...alt, ...neu }));
    }, 30);
    return () => { abgebrochen = true; window.clearTimeout(timer); };
  }, [bauplanOpen, bauplanKategorie, bauplanSuche, bauplanThumbs]);
  const [editorOrphanQuery, setEditorOrphanQuery] = useState("");
  // Editor v1.2: Auto-Kollision-Fix – Analyse/Vorschau-Dialog.
  // Löschen (verwaist/doppelt) ist Opt-in, Standard aus (sicher).
  const [colliderFixBericht, setColliderFixBericht] = useState<ColliderFixBericht | null>(null);
  const [colliderFixVerwaisteLoeschen, setColliderFixVerwaisteLoeschen] = useState(false);
  const [colliderFixDoppelteLoeschen, setColliderFixDoppelteLoeschen] = useState(false);
  // Stufe 35: Veröffentlichen-Dialog (Token nur lokal in localStorage)
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishToken, setPublishToken] = useState("");
  const [liveEmail, setLiveEmail] = useState(() => { try { return localStorage.getItem("auralis-live-email") ?? ""; } catch { return ""; } });
  const [livePass, setLivePass] = useState("");
  const [publishBusy, setPublishBusy] = useState(false);
  const [publishStatus, setPublishStatus] = useState<{ ok: boolean; text: string; url?: string } | null>(null);
  const [tokenGespeichert, setTokenGespeichert] = useState(() => {
    try { return !!localStorage.getItem(GITHUB_TOKEN_KEY); } catch { return false; }
  });
  const editorListResult = useMemo(() => {
    const eng = engineRef.current;
    if (!editorActive || !editorListOpen || !eng) return { total: 0, rows: [] as ReturnType<Engine["editorListObjects"]>["rows"] };
    return eng.editorListObjects(editorListQuery, editorListTyp, 120);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorActive, editorListOpen, editorListQuery, editorListTyp, editorInfo.changeCount]);
  const editorOrphanResult = useMemo(() => {
    const eng = engineRef.current;
    if (!editorActive || !editorOrphanOpen || !eng)
      return { total: 0, rows: [] as ReturnType<Engine["editorListOrphanColliders"]>["rows"] };
    return eng.editorListOrphanColliders(editorOrphanQuery, 120);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorActive, editorOrphanOpen, editorOrphanQuery, editorInfo.changeCount, editorInfo.colliderSelectionCount, editorInfo.orphanColliderCount]);
  // Stufe 25: F7 löst die Maus bewusst – das darf kein ESC-Menü auslösen.
  const escMenuSuppressRef = useRef(0);
  // Stufe 26 Bugfix Spiegel/Barbier: Die Vorschau-Bühne steht weit außerhalb
  // der Welt (Engine: PREVIEW_STAGE 1500/1260) und die Engine schreibt die
  // Bühnen-Position jeden Frame in state.pos. Ohne Rückkehrpunkt würde
  // setPreviewMode(false) den Spieler genau dorthin (ins Wasser) setzen und
  // Autosave/Presence würden die Bühnen-Position sogar speichern/melden.
  // Darum: echte Position VOR dem Öffnen merken, beim Schließen (ESC, X,
  // Kategorie-Wechsel, Hotkey – alles läuft über den Vorschau-Effekt unten)
  // in state.pos zurückschreiben, BEVOR die Vorschau endet.
  const barbierReturnPosRef = useRef<{ x: number; z: number } | null>(null);
  // Stufe 21: laufende Haus-Besichtigung (Maklerhaus) + Kauf läuft gerade
  const [viewing, setViewing] = useState<Viewing | null>(null);
  const [viewingBusy, setViewingBusy] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastQueueRef = useRef<Toast[]>([]);
  const toastSeenRef = useRef<Map<string, number>>(new Map());
  const [lootWindow, setLootWindow] = useState<{ title: string; entries: { icon: string; name: string; detail: string; color: string; count: number }[] } | null>(null);
  const lootTimerRef = useRef<number | null>(null);
  // Stufe 17: Belohnungs-Fenster bei Questabgabe (ein Fenster, kein Spam)
  const [rewardWindow, setRewardWindow] = useState<{ title: string; entries: { icon: string; name: string; detail: string; color: string; count: number }[] } | null>(null);
  const rewardTimerRef = useRef<number | null>(null);
  const showReward = useCallback((title: string, entries: { icon: string; name: string; detail: string; color: string; count: number }[]) => {
    setRewardWindow({ title, entries });
    if (rewardTimerRef.current) window.clearTimeout(rewardTimerRef.current);
    rewardTimerRef.current = window.setTimeout(() => setRewardWindow(null), 5000); // Stufe 30: klein links mittig, 5 s
  }, []);
  const [floats, setFloats] = useState<FloatT[]>([]);
  const [chat, setChat] = useState<ChatMsg[]>([
    { id: 0, from: "System", text: "Willkommen in Auralis! Erstelle einen Charakter oder spiele mit einem gespeicherten weiter.", channel: "System" },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatOpen, setChatOpen] = useState(() => typeof window === "undefined" || window.innerWidth >= 640);
  const [chatChannel, setChatChannel] = useState<ChatChannelId>("Alle");
  const [chatUnread, setChatUnread] = useState<Record<string, number>>({});
  const chatChannelRef = useRef<ChatChannelId>("Alle");
  const chatOpenRef = useRef(typeof window === "undefined" || window.innerWidth >= 640);
  const [hurtKey, setHurtKey] = useState(0);
  const [dead, setDead] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [quality, setQuality] = useState(true);
  const [sensitivity, setSensitivity] = useState(1);
  const [sprint, setSprint] = useState(false);
  const [mouseActive, setMouseActive] = useState(false);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [transitionLabel, setTransitionLabel] = useState<string | null>(null);
  const [minimapZoom, setMinimapZoom] = useState(2);
  const minimapZoomRef = useRef(2);
  const [, setTick] = useState(0);
  const [saveNote, setSaveNote] = useState("");

  // Charaktererstellung
  const [draftName, setDraftName] = useState("Rainer");
  const [draftGender, setDraftGender] = useState<"m" | "w">("m");
  const [draftSkin, setDraftSkin] = useState(1);
  const [draftHair, setDraftHair] = useState(0);
  const [draftHairColor, setDraftHairColor] = useState(1);
  const [draftAppearance, setDraftAppearance] = useState<Omit<AppearanceValues, "gender" | "skin" | "hair" | "hairColor">>({
    faceShape: 0, eyeColor: 0, beard: 0, build: 1, heightScale: 1, marking: 0, outfit: 0,
  });
  // Stufe 10: eingeloggter lokaler Account (Sitzung bleibt gespeichert)
  const [currentAccount, setCurrentAccount] = useState<LocalAccount | null>(() => readSessionAccount());
  const pendingAccountRef = useRef("");
  const pendingAccountIdRef = useRef("");
  const pendingServerRef = useRef("grauwacht");
  const currentAccountRef = useRef<LocalAccount | null>(currentAccount);
  useEffect(() => {
    currentAccountRef.current = currentAccount;
  }, [currentAccount]);
  // Server-Sitzung beim Start prüfen (abgelaufen = abmelden mit Meldung)
  useEffect(() => {
    if (IS_EDITOR_APP) return; // Editor: kein Login/Session-Check
    const account = currentAccountRef.current;
    if (!account || account.source !== "server" || !account.sessionToken) return;
    let alive = true;
    void api
      .validateSession({ sessionToken: account.sessionToken })
      .then((res) => {
        if (!alive) return;
        if (!res.ok) {
          clearSession();
          setCurrentAccount(null);
          addToast("Deine Sitzung ist abgelaufen – bitte neu einloggen. Deine Charaktere bleiben auf deinem Account, du musst dich nicht neu registrieren.", "#ffb74d");
        } else {
          // Eingeloggt bleiben: Sitzung bei jedem Start um 30 Tage verlängern.
          try {
            const raw = window.localStorage.getItem(SESSION_KEY);
            if (raw) writeSession(account, true);
          } catch { /* Speicher blockiert */ }
        }
      })
      .catch(() => { /* offline: Sitzung lokal weiter nutzen */ });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [draftFaction, setDraftFaction] = useState<FactionId>("sonnenbund");
  const [draftPrimary, setDraftPrimary] = useState<WeaponId>("schwert");
  const [draftSecondary, setDraftSecondary] = useState<WeaponId>("bogen");
  const [nameError, setNameError] = useState("");

  const characters = useQuery({
    enabled: !IS_EDITOR_APP, // Editor braucht keine Charaktere/Login
    queryKey: ["characters", currentAccount?.id ?? "abgemeldet"],
    queryFn: async () => {
      // Ohne Login keine Charaktere – jeder Account sieht nur seine eigenen.
      if (!currentAccount) return { characters: [] };
      const local = readLocalChars()
        .filter((c) => charBelongsToAccount(c, currentAccount))
        .map(({ data: _data, accountId: _aid, accountName: _an, ...rest }) => rest);
      try {
        const res = await api.listCharacters({
          sessionToken: currentAccount.sessionToken ?? "",
        });
        const byId = new Map(local.map((c) => [c.id, c]));
        for (const c of res.characters) {
          const existing = byId.get(c.id);
          if (!existing || c.updated_at > existing.updated_at) byId.set(c.id, c);
        }
        return {
          characters: [...byId.values()].sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
        };
      } catch {
        // Download-Version ohne Server: lokale Charaktere des Accounts.
        return { characters: local };
      }
    },
  });

  // Start-Sequenz automatisch weiterblättern (jederzeit per Klick/Taste überspringbar).
  useEffect(() => {
    if (screen !== "splash" && screen !== "partners") return;
    const ms = screen === "splash" ? 3600 : 5600;
    const t = setTimeout(() => setScreen(screen === "splash" ? "partners" : "menu"), ms);
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "Space") e.preventDefault();
      setScreen(screen === "splash" ? "partners" : "menu");
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [screen]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      addToast("Vollbild wurde vom Browser blockiert – bitte erneut versuchen oder F11 drücken.", "#ef9a9a");
    }
  }

  const addToast = useCallback((msg: string, color?: string) => {
    const nowMs = Date.now();
    const seen = toastSeenRef.current.get(msg) ?? 0;
    if (nowMs - seen < 9000) return; // keine Wiederholungen spammen
    toastSeenRef.current.set(msg, nowMs);
    const toast: Toast = { id: uid++, msg, color };
    const important = color === "#ef9a9a" || color === "#ffe082" || color === "#ffb74d";
    setToasts((t) => {
      if (t.length < 2) {
        setTimeout(() => {
          setToasts((cur) => {
            const next = cur.filter((x) => x.id !== toast.id);
            const queued = toastQueueRef.current.shift();
            if (queued) {
              setTimeout(() => setToasts((c2) => c2.filter((x) => x.id !== queued.id)), 5000);
              return [...next, queued];
            }
            return next;
          });
        }, 5000); // Stufe 30: Meldungen 5 s, klein links mittig
        return [...t, toast];
      }
      // Warteschlange: Wichtiges vorn, Rest hinten, max. 4 wartend
      if (important) toastQueueRef.current.unshift(toast);
      else toastQueueRef.current.push(toast);
      toastQueueRef.current = toastQueueRef.current.slice(0, 4);
      return t;
    });
  }, []);

  const addChat = useCallback((from: string, text: string, channel: string) => {
    const id = uid++;
    // Alte Kanalnamen auf die neuen Kanäle abbilden
    const ch = channel === "Welt" || channel === "NPC" ? "Allgemein" : channel;
    let duplicate = false;
    setChat((c) => {
      const last = c[c.length - 1];
      if (last && last.from === from && last.text === text) { duplicate = true; return c; }
      return [...c.slice(-59), { id, from, text, channel: ch }];
    });
    if (duplicate) return;
    const active = chatChannelRef.current;
    if (active !== "Alle" && active !== ch) {
      setChatUnread((u) => ({ ...u, [ch]: (u[ch] ?? 0) + 1 }));
    } else if (!chatOpenRef.current) {
      setChatUnread((u) => ({ ...u, [ch]: (u[ch] ?? 0) + 1 }));
    }
  }, []);

  const selectChatChannel = useCallback((c: ChatChannelId) => {
    chatChannelRef.current = c;
    setChatChannel(c);
    setChatUnread((u) => {
      if (c === "Alle") return {};
      const next = { ...u };
      delete next[c];
      return next;
    });
  }, []);

  const saveNow = useCallback(async (quiet = true) => {
    if (IS_EDITOR_APP) return; // Editor darf nie einen Vorschau-Charakter speichern
    const engine = engineRef.current;
    if (!engine || engine.editorActive) return;
    const s = engine.state;
    // Stufe 26: Während Spiegel/Barbier steht state.pos auf der Vorschau-
    // Bühne (Engine-Frame-Update) – gespeichert wird der Rückkehrpunkt,
    // nie die Bühne. Sonst lädt der Charakter nach Reload im Wasser.
    if (barbierReturnPosRef.current) s.pos = { ...barbierReturnPosRef.current };
    const account = currentAccountRef.current;
    const payload = {
      id: s.id,
      name: s.name,
      level: s.level,
      faction: s.faction,
      sessionToken:
        account && account.id === s.accountId ? (account.sessionToken ?? "") : "",
      data: JSON.stringify(s),
    };
    // Immer auch lokal sichern (öffentliche Version ohne Server)
    writeLocalChar({
      id: payload.id,
      name: payload.name,
      level: payload.level,
      faction: payload.faction,
      data: payload.data,
      accountId: s.accountId,
      accountName: s.accountName,
      updated_at: new Date().toISOString(),
    });
    // Stufe 18: Spielstand zusätzlich nach Firestore spiegeln (best effort).
    if (Date.now() - lastFirebaseMirrorAt > 20_000) {
      lastFirebaseMirrorAt = Date.now();
      firebaseMirrorCharacter(payload.id, payload.name, payload.level, payload.data);
    }
    try {
      await api.saveCharacter(payload);
      if (!quiet) setSaveNote(`Gespeichert um ${new Date().toLocaleTimeString("de-DE")}`);
    } catch {
      if (!quiet) setSaveNote(`Lokal im Browser gespeichert um ${new Date().toLocaleTimeString("de-DE")}`);
    }
  }, []);

  // ── Stufe 21: Besichtigung (Maklerhaus) ─────────────────────────────────
  // Start: Rückkehrpunkt = aktuelle Position (dort, wo angenommen wurde),
  // Ziel wird mit Lichtstrahl + Karten-Marker markiert. Kauf/Abbruch
  // teleportiert sauber dorthin zurück – kein Festhängen, kein Goldverlust
  // bei Fehlern (Server-Claim zuerst, dann erst Gold abziehen).
  const startViewing = useCallback((v: Omit<Viewing, "returnX" | "returnZ">) => {
    const eng = engineRef.current;
    if (!eng) return;
    const here = eng.getMapData();
    const full: Viewing = { ...v, returnX: here.x, returnZ: here.z };
    setViewing(full);
    eng.setViewingMarker(v.x, v.z, v.name);
    if (v.teleported) {
      eng.clearModes();
      eng.teleportTo(v.x, v.z, `Besichtigung: ${v.name}`);
      addToast(
        `🔍 Besichtigung: ${v.name} (${v.price} Gold). Schau dich um – unten entscheidest du: Kaufen oder Nicht kaufen. Danach geht es zurück zum Maklerhaus.`,
        "#ffe082",
      );
    } else {
      addToast(
        `🚶 Besichtigung: ${v.name} (${v.price} Gold) ist mit goldenem Lichtstrahl und auf der Karte markiert. Lauf hin – unten kannst du jederzeit kaufen, hinzoomen oder abbrechen.`,
        "#ffe082",
      );
    }
    setTick((tick) => tick + 1);
  }, [addToast]);

  const endViewing = useCallback((backToMakler: boolean, message?: string) => {
    const eng = engineRef.current;
    setViewing((current) => {
      if (eng && current) {
        eng.setViewingMarker(0, 0, null);
        if (backToMakler) {
          eng.clearModes();
          eng.teleportTo(current.returnX, current.returnZ, "Maklerhaus");
        }
      }
      return null;
    });
    if (message) addToast(message, "#a5d6a7");
    setTick((tick) => tick + 1);
  }, [addToast]);

  const buyViewing = useCallback(async () => {
    const eng = engineRef.current;
    if (!eng || !viewing || viewingBusy) return;
    const s = eng.state;
    if (s.gold < viewing.price) {
      addToast(
        `${viewing.name} kostet ${viewing.price} Gold – dir fehlen ${viewing.price - s.gold}. Die Besichtigung läuft weiter, du kannst abbrechen und wirst zum Makler zurückgebracht.`,
        "#ef9a9a",
      );
      return;
    }
    setViewingBusy(true);
    // Snapshot für vollständigen Rollback: Schlägt nach Gold-Abzug/
    // Besitz-Eintrag etwas fehl, wird alles zurückgesetzt (inkl.
    // Server-Reservierung), damit die Meldung „kein Gold abgezogen“ stimmt.
    const snapshot = {
      gold: s.gold,
      goldSpent: s.goldSpent,
      ownedHouses: [...s.ownedHouses],
      house: s.house,
      activeHouse: s.activeHouse,
      houseTaxPaidUntil: s.houseTaxPaidUntil,
      craftHouse: s.craftHouse,
    };
    let claimedOnServer = false;
    let claimToken = "";
    try {
      if (viewing.kind === "haus") {
        if (s.ownedHouses.includes(viewing.id)) {
          addToast(`${viewing.name} gehört schon dir.`, "#ffb74d");
          endViewing(true);
          return;
        }
        s.gold -= viewing.price;
        s.goldSpent += viewing.price;
        s.ownedHouses.push(viewing.id);
        s.house = true;
        s.activeHouse = viewing.id;
        s.houseTaxPaidUntil = Date.now() + 7 * 24 * 3600 * 1000;
        eng.syncHouseVisuals();
        eng.sound("levelup");
        await saveNow();
        endViewing(
          true,
          `🏠 Gekauft: ${viewing.name} gehört jetzt dir! Erste Woche Steuern inklusive. Maklerin Freya hat dich zurück zum Maklerhaus gebracht – dein Zuhause richtest du in „Haus & Wohnen“ ein.`,
        );
      } else {
        if (s.craftHouse) {
          addToast("Du hast schon ein Berufshaus-Grundstück – erst verkaufen, dann neu kaufen.", "#ffb74d");
          return;
        }
        const account = readSessionAccount();
        const token = account?.source === "server" ? (account.sessionToken ?? "") : "";
        if (token) {
          const res = await api.claimCraftPlot({
            sessionToken: token,
            plotId: viewing.id,
            charName: s.name,
            profession: viewing.profession,
          });
          if (!res.ok) {
            addToast(
              `${res.error || "Grundstück konnte nicht beansprucht werden."} Kein Gold abgezogen – die Besichtigung läuft weiter.`,
              "#ef9a9a",
            );
            return;
          }
          claimedOnServer = true;
          claimToken = token;
        }
        s.gold -= viewing.price;
        s.goldSpent += viewing.price;
        s.craftHouse = newCraftHouse(viewing.id, viewing.profession);
        s.craftHouse.serverRegistered = !!token;
        eng.refreshCraftHouse();
        eng.sound("levelup");
        await saveNow();
        endViewing(
          true,
          token
            ? `🏭 Gekauft: ${viewing.name} ist serverseitig auf deinen Account eingetragen! Maklerin Freya hat dich zurück zum Maklerhaus gebracht – baue deine Werkstatt in „Haus & Wohnen“.`
            : `🏭 Gekauft: ${viewing.name} gehört dir (lokal, Download-Version)! Maklerin Freya hat dich zurück zum Maklerhaus gebracht – baue deine Werkstatt in „Haus & Wohnen“.`,
        );
      }
    } catch {
      // Vollständiger Rollback auf den Stand vor dem Kauf.
      s.gold = snapshot.gold;
      s.goldSpent = snapshot.goldSpent;
      s.ownedHouses = snapshot.ownedHouses;
      s.house = snapshot.house;
      s.activeHouse = snapshot.activeHouse;
      s.houseTaxPaidUntil = snapshot.houseTaxPaidUntil;
      s.craftHouse = snapshot.craftHouse;
      eng.syncHouseVisuals();
      eng.refreshCraftHouse();
      if (claimedOnServer && claimToken) {
        try {
          await api.releaseCraftPlot({ sessionToken: claimToken });
        } catch { /* Reservierung bleibt sonst serverseitig – Verkauf in „Haus & Wohnen“ gibt sie frei */ }
      }
      addToast(
        "Kauf fehlgeschlagen und vollständig zurückgerollt – kein Gold abgezogen, kein Besitz eingetragen. Die Besichtigung läuft weiter.",
        "#ef9a9a",
      );
    } finally {
      setViewingBusy(false);
      setTick((tick) => tick + 1);
    }
  }, [viewing, viewingBusy, addToast, endViewing, saveNow]);

  // Engine einmalig erzeugen (Menü-Vorschau läuft sofort)
  useEffect(() => {
    if (!canvasRef.current || engineRef.current) return;
    const preview = createCharacter({
      name: "Rainer", gender: "m", skin: 1, hair: 0, hairColor: 1,
      faction: "sonnenbund", primary: "schwert", secondary: "bogen",
    });
    preview.pos = { x: 18 * WORLD_SCALE, z: 32 * WORLD_SCALE };
    let engine: Engine;
    try {
      engine = new Engine(canvasRef.current, preview, {
      float: (x, y, text, color, big) => {
        const id = uid++;
        setFloats((f) => [...f.slice(-24), { id, x, y, text, color, big }]);
        setTimeout(() => setFloats((f) => f.filter((v) => v.id !== id)), 1150);
      },
      toast: (msg, color) => addToast(msg, color),
      onReward: (title, entries) => showReward(title, entries),
      onLoot: (title, entries) => {
        setLootWindow({ title, entries });
        if (lootTimerRef.current) window.clearTimeout(lootTimerRef.current);
        lootTimerRef.current = window.setTimeout(() => setLootWindow(null), 8000);
      },
      chat: (from, text, channel) => addChat(from, text, channel),
      openPanel: (p) => {
        if (IS_EDITOR_APP) return;
        // Stufe 46/47: "npcshop:<id>" nur aus dem Händler-Dialog;
        // "<panel>|<Station/NPC>" = Dienst in der Welt, sonst Info.
        if (p.startsWith("npcshop:")) {
          setNpcShopId(p.slice("npcshop:".length));
          setPanelService({ via: "world", context: "Händler" });
          setPanelRaw("npcshop");
        } else if (p.includes("|")) {
          const [id, context] = p.split("|", 2);
          setPanelService({ via: "world", context });
          setPanelRaw(id as Panel);
        } else {
          setPanelService({ via: "menu" });
          setPanelRaw(p as Panel);
        }
      },
      onDeath: () => {
        setDead(true);
        setTimeout(() => setDead(false), 1700);
      },
      onHurt: () => setHurtKey((k) => k + 1),
      onMouseMode: (active) => setMouseActive(active),
      onTransition: (label) => setTransitionLabel(label),
      onDialog: (d) => {
        if (IS_EDITOR_APP) return; // kein NPC-Dialog über dem Editor
        setDialog(d);
        const eng = engineRef.current;
        if (eng) {
          eng.setUiOpen(d !== null);
          if (d) eng.exitMouseMode();
        }
        // Stufe 11: NPC-Dialog auf Deutsch vorlesen (nur bei Dialogstart /
        // neuer Zeile, kein Chat-/Toast-Spam). Schließen stoppt sofort.
        if (d && eng && !d.voiceSkip) speakDialog(d.npcName, d.voiceText ?? d.text, eng.state.settings);
        else stopSpeaking();
      },
      });
    } catch (err) {
      // Stufe 39: WebGL-/Engine-Fehler sichtbar statt leerer Seite.
      const msg = err instanceof Error ? err.message : String(err);
      if (IS_EDITOR_APP) setEditorBoot({ phase: "fehler", text: `Grafik/Engine konnte nicht starten: ${msg}` });
      else addToast(`Grafik konnte nicht gestartet werden: ${msg}`, "#ef9a9a");
      return;
    }
    engine.menuMode = !IS_EDITOR_APP;
    engineRef.current = engine;
    try { engine.start(); }
    catch (err) {
      if (IS_EDITOR_APP) setEditorBoot({ phase: "fehler", text: `Engine-Start fehlgeschlagen: ${err instanceof Error ? err.message : String(err)}` });
      else throw err;
    }
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [addToast, addChat, showReward]);

  // HUD-Takt + Minimap + Autosave
  useEffect(() => {
    const iv = setInterval(() => {
      setTick((t) => t + 1);
      drawMinimap();
    }, 200);
    const saveIv = setInterval(() => {
      if (!IS_EDITOR_APP && engineRef.current && !engineRef.current.menuMode && !engineRef.current.editorActive) void saveNow();
    }, 9000);
    return () => {
      clearInterval(iv);
      clearInterval(saveIv);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveNow]);

  // Vorschau-Bühne: Menü/Erstellung zeigen den Helden groß auf freiem Podest,
  // Barbier ebenso (Panel rechts, Held links daneben).
  // Stufe 26 Bugfix: Barbier öffnen/schließen darf die Spielerposition nie
  // ändern. Beim Öffnen die echte Position (getMapData = player.position)
  // merken – nur wenn noch keine Vorschau läuft, sonst wäre es die Bühne –,
  // beim Schließen erst state.pos auf den Rückkehrpunkt setzen und dann
  // setPreviewMode(false): Die Engine stellt den Spieler exakt dorthin
  // (kein Teleport/Respawn, kein Sound/Partikel wie bei teleportTo).
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (IS_EDITOR_APP) {
      // Stufe 39: Vorschau-Bühne darf im Editor nie wieder angehen
      // (früher schaltete das Weltbau-Ende sie ein, Boot-Intervall aus).
      if (eng.previewMode) eng.setPreviewMode(false);
      eng.menuMode = false;
      eng.setUiOpen(false);
      return;
    }
    if (screen === "playing") {
      if (panel === "barbier") {
        if (!barbierReturnPosRef.current && !eng.previewMode) {
          const here = eng.getMapData();
          barbierReturnPosRef.current = { x: here.x, z: here.z };
        }
        eng.setPreviewMode(true, "left");
      } else if (eng.previewMode) {
        if (barbierReturnPosRef.current) {
          eng.state.pos = { ...barbierReturnPosRef.current };
          barbierReturnPosRef.current = null;
        }
        eng.setPreviewMode(false);
      } else {
        // Keine Vorschau aktiv (z. B. neuer Charakter per startGame):
        // ein alter Rückkehrpunkt darf nie auf einen anderen Charakter wirken.
        barbierReturnPosRef.current = null;
      }
    } else if (screen !== "loading") {
      if (screen === "create") { eng.setPreviewMode(true, "right"); updateDraft({}); }
      else eng.setPreviewMode(true, "right", true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, panel]);

  // Stufe 4: Handelsaufträge ausführen (simulierte Gegenpartei) +
  // simulierte Hausbesucher bei offener Tür – ehrlich gekennzeichnet.
  useEffect(() => {
    const iv = setInterval(() => {
      const eng = engineRef.current;
      if (IS_EDITOR_APP || !eng || eng.menuMode || eng.editorActive) return;
      const st = eng.state;
      let changed = false;
      const now = Date.now();
      st.marketOrders = st.marketOrders.filter((order) => {
        const price = regionalPriceFor(order.item, regionAt(st.pos.x, st.pos.z).id, now);
        if (order.kind === "sell" && price >= order.price) {
          const gross = order.price * order.qty;
          const fee = Math.round(gross * 0.05);
          st.gold += gross - fee;
          st.goldEarned += gross - fee;
          st.feesPaid += fee;
          st.tradesDone++;
          addToast(`📈 Verkaufsauftrag ausgeführt: ${order.qty}× ${ITEMS[order.item]?.name} für ${gross - fee} Gold (simulierter Käufer, Gebühr ${fee}).`, "#a5d6a7");
          changed = true;
          return false;
        }
        if (order.kind === "buy" && price <= order.price) {
          eng.addItem(order.item, order.qty);
          st.tradesDone++;
          addToast(`📉 Kaufauftrag ausgeführt: ${order.qty}× ${ITEMS[order.item]?.name} für ${order.price * order.qty} Gold (simulierter Verkäufer).`, "#a8e6ff");
          changed = true;
          return false;
        }
        return true;
      });
      // Stufe 12: Besucher nach Regel (offen/Freunde/Gilde), ehrlich simuliert.
      const visitorPool = st.houseVisitorRule === "freunde"
        ? st.friends
        : st.houseVisitorRule === "gilde"
          ? st.guildMembers.map((m) => m.name)
          : st.houseVisitorRule === "offen"
            ? ["Kaelith", "Mirabel", "Sturmbart", "Nyxara", "Fenn"]
            : [];
      const visitorChance = st.houseVisitorRule === "offen" ? 0.16
        : visitorPool.length > 0 ? 0.09 : 0;
      if (st.house && st.houseOpen && visitorChance > 0 && Math.random() < visitorChance) {
        st.houseVisitors++;
        const who = visitorPool[Math.floor(Math.random() * visitorPool.length)] ?? "Kaelith";
        const ruleText = st.houseVisitorRule === "freunde" ? "Freunde-Regel"
          : st.houseVisitorRule === "gilde" ? "Gilden-Regel" : "offene Tür";
        addToast(`🏠 ${who} (simulierter Spieler) besichtigt dein Haus (${ruleText}). Besucher gesamt: ${st.houseVisitors}`, "#cfe0d4");
        changed = true;
      }
      // Stufe 12: Spielerladen-Stand – simulierte Käufer kaufen ab und zu 1 Stück.
      if (st.shopStall && st.shopStall.qty > 0 && Math.random() < 0.4) {
        const stall = st.shopStall;
        const fee = Math.round(stall.price * regionTax(regionAt(st.pos.x, st.pos.z).id));
        st.gold += stall.price - fee;
        st.goldEarned += stall.price - fee;
        st.feesPaid += fee;
        st.tradesDone++;
        st.shopStallSales++;
        stall.qty--;
        addToast(`🛒 Dein Ladenstand: 1× ${ITEMS[stall.item]?.name} für ${stall.price - fee} Gold verkauft (simulierter Käufer, Steuer ${fee}). Noch ${stall.qty} Stück im Stand.`, "#a5d6a7");
        if (stall.qty <= 0) st.shopStall = null;
        changed = true;
      }
      // Stufe 12: Karawane angekommen – einmalig melden, Abholung im Markt-Menü.
      if (st.caravan && !st.caravan.notified && now >= st.caravan.endsAt) {
        st.caravan.notified = true;
        const route = caravanRouteDef(st.caravan.routeId);
        addToast(`🐴 Deine Karawane (${route?.name ?? "Handelsroute"}) ist angekommen! Erlös im Markt-Menü (Taste M) abholen.`, "#ffe082");
        changed = true;
      }
      if (changed) {
        void saveNow();
        setTick((x) => x + 1);
      }
    }, 15000);
    return () => clearInterval(iv);
  }, [addToast, saveNow]);

  // Stufe 33/39: Editor starten/verlassen + Info-Leiste aktuell halten.
  // Fehler werden sichtbar (editorBoot), nie still geschluckt.
  const startEditor = useCallback((): boolean => {
    if (!IS_EDITOR_APP) {
      // Stufe 46.2 (Ronny): Kein Editor im Spiel – Welt bearbeiten nur
      // über die Desktop-Editor-App, sonst kann jeder die Map ändern.
      return false;
    }
    const eng = engineRef.current;
    if (!eng) { setEditorBoot({ phase: "laden", text: "Editor startet … Engine wird erzeugt." }); return false; }
    if (!eng.worldReady) {
      setEditorBoot(eng.worldLoadError
        ? { phase: "fehler", text: `Welt konnte nicht gebaut werden: ${eng.worldLoadError}` }
        : { phase: "laden", text: "Editor startet … Welt wird gebaut (ohne Login/Menü)." });
      return false;
    }
    try {
      setPanel(null);
      setDialog(null);
      eng.setUiOpen(false);
      eng.exitMouseMode();
      eng.startEditor();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setEditorBoot({ phase: "fehler", text: `Editor-Start fehlgeschlagen: ${msg}` });
      addToast(`⚠️ Editor-Start fehlgeschlagen: ${msg}`, "#ef9a9a");
      return false;
    }
    setEditorActive(eng.editorActive);
    setLiveStand(eng.weltOverridesStand);
    if (eng.editorActive) {
      setEditorBoot({ phase: "bereit", text: "Editor bereit." });
      canvasRef.current?.focus();
      return true;
    }
    setEditorBoot({ phase: "fehler", text: "Editor ist nicht gestartet (Engine meldet editorActive=false). Bitte „Editor neu laden“ drücken." });
    return false;
  }, [addToast]);
  const stopEditor = useCallback(() => {
    if (IS_EDITOR_APP) {
      // Editor-App: Esc/Verlassen darf nicht ins Spiel/HUD/Login fallen.
      addToast("🛠️ Du bist in der Editor-Anwendung – sie bleibt im Editor. Zum Neustart oben „Editor neu starten“.", "#ffe082");
      return;
    }
    const eng = engineRef.current;
    eng?.stopEditor();
    setEditorActive(false);
    eng?.setUiOpen(false);
  }, [addToast]);
  const reloadEditorPage = useCallback(() => {
    const eng = engineRef.current;
    const changes = eng?.editorActive ? eng.getEditorInfo().changeCount : 0;
    if (changes > 0 && !window.confirm(`Editor neu laden? ${changes} nicht veröffentlichte Änderung(en) sind als Entwurf gesichert und werden automatisch wiederhergestellt.`)) return;
    window.location.replace(reloadUrlWithCacheBust(window.location.href));
  }, []);
  const reloadLiveData = useCallback(async () => {
    const eng = engineRef.current;
    if (!eng || liveBusy) return;
    const changes = eng.editorActive ? eng.getEditorInfo().changeCount : 0;
    if (changes > 0 && !window.confirm(`⚠️ Live-Daten neu laden? Deine ${changes} nicht veröffentlichten Änderung(en) werden dadurch auf den Live-Stand zurückgesetzt! Sie bleiben nur als Entwurf gesichert und kommen beim nächsten Editor-Start zurück. Wirklich neu laden?`)) return;
    setLiveBusy(true);
    try {
      const info = await eng.reloadLiveWeltOverrides();
      setLiveStand(info);
      setEditorInfo(eng.getEditorInfo());
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      addToast(`⚠️ Live-Daten neu laden fehlgeschlagen: ${msg}`, "#ef9a9a");
    } finally { setLiveBusy(false); }
  }, [addToast, liveBusy]);
  // Stufe 39: Editor-Anwendung startet Editor automatisch + zuverlässig:
  // sofort bei auralis-world-ready, sonst Intervall; Fehler/Timeout sichtbar
  // mit Retry statt endlosem Intervall ohne Rückmeldung (Stufe 38).
  useEffect(() => {
    if (!IS_EDITOR_APP) return;
    const startedAt = Date.now();
    let done = false;
    const tryStart = () => {
      if (done) return;
      const eng = engineRef.current;
      if (eng?.editorActive) { done = true; setEditorActive(true); setLiveStand(eng.weltOverridesStand); setEditorBoot({ phase: "bereit", text: "Editor bereit." }); return; }
      if (eng?.worldLoadError) { setEditorBoot({ phase: "fehler", text: `Welt konnte nicht gebaut werden: ${eng.worldLoadError}` }); return; }
      if (eng?.worldReady) { if (startEditor()) done = true; return; }
      if (Date.now() - startedAt > 60_000) {
        setEditorBoot({ phase: "fehler", text: "Welt ist nach 60 Sekunden noch nicht bereit. Bitte „Editor neu laden“ drücken – wenn es wieder hängt, Debug-Log (F9) schicken." });
      }
    };
    tryStart();
    const iv = window.setInterval(tryStart, 250);
    window.addEventListener("auralis-world-ready", tryStart);
    return () => { window.clearInterval(iv); window.removeEventListener("auralis-world-ready", tryStart); };
  }, [startEditor]);
  useEffect(() => {
    if (!editorActive) return;
    const iv = window.setInterval(() => {
      const eng = engineRef.current;
      if (eng) { setEditorInfo(eng.getEditorInfo()); setLiveStand(eng.weltOverridesStand); }
    }, 250);
    return () => window.clearInterval(iv);
  }, [editorActive]);

  const prevPanelRef = useRef<Panel>(null);
  const prevDialogRef = useRef<DialogState | null>(null);
  useEffect(() => {
    const eng = engineRef.current;
    if (eng && !IS_EDITOR_APP && !eng.editorActive && dialog === null && prevDialogRef.current !== null && screen === "playing" && panel === null) {
      eng.setUiOpen(false);
      eng.requestMouseMode();
    }
    prevDialogRef.current = dialog;
  }, [dialog, panel, screen]);
  useEffect(() => {
    const eng = engineRef.current;
    eng?.setUiOpen(!IS_EDITOR_APP && !eng.editorActive && (panel !== null || dialog !== null));
    // Panel geschlossen = zurück ins Spiel: Maus-Modus wieder an,
    // damit die Kamera sofort wieder der Maus folgt.
    if (eng && !IS_EDITOR_APP && !eng.editorActive && panel === null && prevPanelRef.current !== null && screen === "playing") {
      eng.requestMouseMode();
    }
    prevPanelRef.current = panel;
  }, [panel, screen, dialog]);

  function changeMinimapZoom(next: number) {
    const zoom = Math.max(0, Math.min(MINIMAP_RANGES.length - 1, next));
    minimapZoomRef.current = zoom;
    setMinimapZoom(zoom);
    const eng = engineRef.current;
    if (eng && !eng.menuMode) {
      eng.state.minimapZoom = zoom;
      void saveNow();
    }
    drawMinimap();
  }

  // Panel-Tastaturkürzel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        // Esc schließt das Menü auch aus Such-/Eingabefeldern heraus.
        if (e.key.toLowerCase() === "escape" && screen === "playing" && panel) {
          target.blur();
          setPanel(null);
        }
        return;
      }
      if (screen !== "playing") return;
      const k = e.key.toLowerCase();
      // Stufe 33: Im Editor gehört die Tastatur der Engine (WASD/C/Strg),
      // nur Esc verlässt den Editor zurück ins Spiel.
      if (editorActive || IS_EDITOR_APP) {
        if (k === "escape" && editorActive && !IS_EDITOR_APP) {
          const consumed = (window as unknown as { __auralisEditorEscConsumed?: number }).__auralisEditorEscConsumed ?? 0;
          if (Date.now() - consumed > 120) stopEditor();
        }
        return; // Editor-App: keine Spiel-Hotkeys/Panels/Menü
      }
      if (k === "f7") {
        // F7: Maus-Modus verlassen (Cursor frei) bzw. wieder hinein
        e.preventDefault();
        const eng = engineRef.current;
        if (!eng) return;
        if (eng.mouseModeActive) {
          escMenuSuppressRef.current = Date.now() + 900;
          eng.exitMouseMode();
        }
        else {
          setPanel(null);
          eng.setUiOpen(false);
          eng.requestMouseMode();
        }
      }
      else if (k === "+" || k === "=") changeMinimapZoom(minimapZoomRef.current + 1);
      else if (k === "-" || k === "_") changeMinimapZoom(minimapZoomRef.current - 1);
      else if (k === "escape") {
        // Stufe 25: Esc öffnet direkt das Menü (Pause), Esc schließt es wieder.
        // Im echten Pointer Lock schluckt der Browser die Esc-Taste selbst –
        // dann öffnet der pointerlockchange-Effekt unten das Menü.
        if (panel) setPanel(null);
        else if (!dialog) setPanel("menu");
      }
      else if (k === "i") setPanel((p) => (p === "inventar" ? null : "inventar"));
      else if (k === "j") setPanel((p) => (p === "quests" ? null : "quests")); // Stufe 19: J = Questlog (nur Übersicht), Q = Ausweichen
      else if (k === "m") setPanel((p) => (p === "karte" ? null : "karte"));
      else if (k === "c") setPanel((p) => (p === "charakter" ? null : "charakter"));
      else if (k === "b") setPanel((p) => (p === "crafting" ? null : "crafting"));
      else if (k === "p") setPanel((p) => (p === "waffen" ? null : "waffen"));
      else if (k === "l") setPanel((p) => (p === "expeditionen" ? null : "expeditionen"));
      else if (k === "o") setPanel((p) => (p === "online" ? null : "online"));
      else if (k === "y") setPanel((p) => (p === "angeln" ? null : "angeln"));
      else if (k === "n") setPanel((p) => (p === "endgame" ? null : "endgame"));
      else if (k === "u") setPanel((p) => (p === "reittier" ? null : "reittier"));
      else if (k === "k") setPanel((p) => (p === "begleiter" ? null : "begleiter"));
      else if (k === "z") {
        // Stufe 42: Z = Haus & Hauslager (Lager selbst nur im Haus drinnen).
        setPanel((p) => (p === "haus" ? null : "haus"));
        if (panel !== "haus") {
          window.setTimeout(() => document.getElementById("hauslager-bereich")?.scrollIntoView({ block: "start" }), 60);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, panel, dialog, editorActive, stopEditor]);

  // Stufe 25: Esc im Pointer Lock erreicht die Seite nicht (Browser beendet
  // die Fixierung selbst). Verlust der Fixierung im Spiel = Pause-Menü öffnen,
  // außer F7/Panel/Dialog/Tod haben die Maus bewusst freigegeben.
  useEffect(() => {
    const onLockChange = () => {
      if (document.pointerLockElement) return;
      if (IS_EDITOR_APP || editorActive || screen !== "playing" || panel || dialog || dead || !mouseActive) return;
      if (Date.now() < escMenuSuppressRef.current) return;
      setPanel("menu");
    };
    document.addEventListener("pointerlockchange", onLockChange);
    return () => document.removeEventListener("pointerlockchange", onLockChange);
  }, [screen, panel, dialog, dead, mouseActive, editorActive]);

  const engine = engineRef.current;
  const s: GameState | null = engine?.state ?? null;

  function drawMinimap() {
    const cv = minimapRef.current;
    const eng = engineRef.current;
    if (!cv || !eng || eng.menuMode) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const W = cv.width; // interne Auflösung (2× Anzeigegröße = scharf)
    const C = W / 2;
    const data = eng.getMapData((MINIMAP_RANGES[minimapZoomRef.current] ?? 72) * 1.6 + 20);
    if (data.inHouseInstance) {
      // Grundriss der Innenraum-Instanz statt Weltkarte
      const cx = 1500;
      const cz = -420;
      // Stufe 49: Grundriss wächst mit der Ausbaustufe von Haus & Lager.
      const hs = houseStageDef(houseStageOf(eng.state) || 1).interiorScale;
      const s = (W * 0.86) / (36 * hs);
      const mx = (x: number) => C + (x - cx) * s;
      const mz = (z: number) => C + (z - cz) * s;
      g.clearRect(0, 0, W, W);
      g.save();
      g.beginPath();
      g.arc(C, C, C - 2, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = "rgba(38,30,22,0.97)";
      g.fillRect(0, 0, W, W);
      g.fillStyle = "rgba(122,86,54,0.85)";
      g.fillRect(mx(cx - 17 * hs), mz(cz - 13 * hs), 34 * hs * s, 26 * hs * s);
      g.strokeStyle = "#e8dcc0";
      g.lineWidth = 5;
      g.strokeRect(mx(cx - 17 * hs), mz(cz - 13 * hs), 34 * hs * s, 26 * hs * s);
      g.lineWidth = 3.5;
      g.strokeStyle = "rgba(232,220,192,0.75)";
      // Stufe 49: Grundriss exakt wie gebaut – Trennwände fest bei
      // x = ±6, Querwände bei z = 0 (West) und z = 2 (Ost), nur die
      // Außenwände wachsen mit der Stufe.
      for (const px of [-6, 6]) {
        g.beginPath();
        g.moveTo(mx(cx + px), mz(cz - 13 * hs));
        g.lineTo(mx(cx + px), mz(cz + 13 * hs));
        g.stroke();
      }
      g.beginPath();
      g.moveTo(mx(cx - 17 * hs), mz(cz));
      g.lineTo(mx(cx - 6), mz(cz));
      g.moveTo(mx(cx + 6), mz(cz + 2));
      g.lineTo(mx(cx + 17 * hs), mz(cz + 2));
      g.stroke();
      const westCx = (-17 * hs - 6) / 2;
      const eastCx = (6 + 17 * hs) / 2;
      g.font = "30px sans-serif";
      g.textAlign = "center";
      g.fillText("🔥", mx(cx), mz(cz - 13 * hs + 2) + 10);
      g.fillText("🍳", mx(cx + westCx), mz(cz - 6.5 * hs) + 10);
      g.fillText("🛏️", mx(cx + eastCx), mz(cz - 6.5 * hs) + 10);
      g.fillText("🧰", mx(cx + westCx), mz(cz + 6.5 * hs) + 10);
      g.fillText("📚", mx(cx + eastCx), mz(cz + 6.5 * hs) + 10);
      g.fillText("🚪", mx(cx), mz(cz + 13 * hs - 1) + 8);
      g.restore();
      drawPlayerArrow(g, mx(data.x), mz(data.z), -data.yaw, 1.15);
      g.strokeStyle = "rgba(201,162,75,0.95)";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(C, C, C - 3, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "#ffe9b0";
      g.font = "bold 21px Georgia, serif";
      g.textAlign = "center";
      g.fillText(`Dein Haus · Stufe ${houseStageOf(eng.state)}/4`, C, 32);
      return;
    }
    if (data.inGuildHall) {
      const cx = data.guildHallCenter.x;
      const cz = data.guildHallCenter.z;
      const sc = (W * 0.9) / 52;
      const mx = (x: number) => C + (x - cx) * sc;
      const mz = (z: number) => C + (z - cz) * sc;
      g.clearRect(0, 0, W, W);
      g.save();
      g.beginPath();
      g.arc(C, C, C - 2, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = "rgba(30,26,20,0.97)";
      g.fillRect(0, 0, W, W);
      g.fillStyle = "rgba(107,82,54,0.9)";
      g.fillRect(mx(cx - 23), mz(cz - 17), 46 * sc, 34 * sc);
      g.strokeStyle = "#e8dcc0";
      g.lineWidth = 4;
      g.strokeRect(mx(cx - 23), mz(cz - 17), 46 * sc, 34 * sc);
      g.fillStyle = "rgba(74,53,32,0.95)";
      g.fillRect(mx(cx - 9), mz(cz - 2), 18 * sc, 4.4 * sc);
      g.font = "27px sans-serif";
      g.textAlign = "center";
      g.fillText("🔥", mx(cx), mz(cz - 14) + 9);
      g.fillText("💰", mx(cx - 20), mz(cz) + 9);
      g.fillText("🏆", mx(cx + 20), mz(cz) + 9);
      g.fillText("📜", mx(cx + 14), mz(cz + 13) + 9);
      g.fillText("🚪", mx(cx), mz(cz + 15) + 8);
      g.restore();
      drawPlayerArrow(g, mx(data.x), mz(data.z), -data.yaw, 1.15);
      g.strokeStyle = "rgba(201,162,75,0.95)";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(C, C, C - 3, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "#ffe9b0";
      g.font = "bold 20px Georgia, serif";
      g.textAlign = "center";
      g.fillText("Gildenhalle", C, 30);
      return;
    }
    if ((data.inDungeon && data.dungeonCenter) || (data.inRaid && data.raidCenter)) {
      // Dungeon-Grundriss: Räume, Tore, Gegner, Spieler
      const center = (data.inRaid ? data.raidCenter : data.dungeonCenter)!;
      const cx = center.x;
      const cz = center.z;
      const sc = (W * 0.9) / (data.inRaid ? 158 : 100);
      const mx = (x: number) => C + (x - cx) * sc;
      const mz = (z: number) => C + (z - cz) * sc;
      g.clearRect(0, 0, W, W);
      g.save();
      g.beginPath();
      g.arc(C, C, C - 2, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = "rgba(22,26,24,0.97)";
      g.fillRect(0, 0, W, W);
      g.fillStyle = "rgba(90,84,76,0.85)";
      g.fillRect(mx(cx - 31), mz(cz - 48), 62 * sc, 96 * sc);
      g.strokeStyle = "#e8dcc0";
      g.lineWidth = 4;
      g.strokeRect(mx(cx - 31), mz(cz - 48), 62 * sc, 96 * sc);
      g.lineWidth = 3;
      g.strokeStyle = "rgba(232,220,192,0.8)";
      for (const gz of [16, -6, -26]) {
        g.beginPath();
        g.moveTo(mx(cx - 31), mz(cz + gz));
        g.lineTo(mx(cx - 3.5), mz(cz + gz));
        g.moveTo(mx(cx + 3.5), mz(cz + gz));
        g.lineTo(mx(cx + 31), mz(cz + gz));
        g.stroke();
      }
      g.font = "26px sans-serif";
      g.textAlign = "center";
      g.fillText("🚪", mx(cx), mz(cz + 43) + 8);
      g.fillText("💎", mx(cx + 8), mz(cz - 42) + 8);
      g.fillText("🔮", mx(cx - 13), mz(cz - 16) + 8);
      g.fillText("🔮", mx(cx + 13), mz(cz - 16) + 8);
      for (const e of data.dungeonEnemies) {
        g.fillStyle = e.boss ? "#ff7043" : "#ef5350";
        g.strokeStyle = "#ffffff";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(mx(e.x), mz(e.z), e.boss ? 10 : 6, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
      drawPlayerArrow(g, mx(data.x), mz(data.z), -data.yaw, 1.15);
      g.strokeStyle = "rgba(201,162,75,0.95)";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(C, C, C - 3, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "#ffe9b0";
      g.font = "bold 20px Georgia, serif";
      g.textAlign = "center";
      g.fillText(data.inRaid ? "Raid" : "Expedition", C, 30);
      return;
    }
    const range = MINIMAP_RANGES[minimapZoomRef.current] ?? 72;
    const scale = C / range; // Pixel pro Meter
    // Stufe 17: Minimap optional rotierend (Blickrichtung oben, Einstellung)
    // oder Norden oben. Koordinaten werden mathematisch rotiert, damit
    // Beschriftungen aufrecht bleiben und der Kompass immer stimmt.
    const rotateMap = !!eng.state.settings.minimapRotate;
    const cosY = Math.cos(data.yaw);
    const sinY = Math.sin(data.yaw);
    const px = (x: number, z = data.z) => {
      const dx = (x - data.x) * scale;
      const dz = (z - data.z) * scale;
      return rotateMap ? C + dx * cosY - dz * sinY : C + dx;
    };
    const pz = (z: number, x = data.x) => {
      const dx = (x - data.x) * scale;
      const dz = (z - data.z) * scale;
      return rotateMap ? C + dx * sinY + dz * cosY : C + dz;
    };
    const P = (x: number, z: number): [number, number] => [px(x, z), pz(z, x)];
    const inside = (x: number, y: number, m = 10) =>
      x > m && x < W - m && y > m && y < W - m;
    g.clearRect(0, 0, W, W);
    g.save();
    g.beginPath();
    g.arc(C, C, C - 2, 0, Math.PI * 2);
    g.clip();
    // Stufe 41: echtes Gelände wie auf der großen Karte (gecachtes
    // Terrain-Bild) statt handgemalter Biome/Wasserflächen – kein
    // Wasser mehr, wo in der Welt Erde ist.
    g.fillStyle = "rgba(18,74,99,0.98)";
    g.fillRect(0, 0, W, W);
    {
      const img = terrainMapCanvasImage();
      if (img && img.complete && img.naturalWidth > 0) {
        g.save();
        g.translate(C, C);
        if (rotateMap) g.rotate(data.yaw);
        const mapWm = MAP_MAX_X - MAP_MIN_X;
        const mapHm = MAP_MAX_Z - MAP_MIN_Z;
        const cxm = (MAP_MIN_X + MAP_MAX_X) / 2;
        const czm = (MAP_MIN_Z + MAP_MAX_Z) / 2;
        g.drawImage(
          img,
          (cxm - data.x) * scale - (mapWm * scale) / 2,
          (czm - data.z) * scale - (mapHm * scale) / 2,
          mapWm * scale,
          mapHm * scale,
        );
        g.restore();
      }
    }
    // Stufe 41: Karte aufdecken – unerforschte Zellen dunkel, aber unter
    // allen Markern (Quest-!/? bleiben immer sichtbar, s. u.).
    {
      const cells = eng.state.discoveredCells ?? [];
      const known = discoverySet(cells);
      const view = range * 1.45;
      const minC = discoveryCellAt(data.x - view, data.z - view);
      const maxC = discoveryCellAt(data.x + view, data.z + view);
      g.fillStyle = "rgba(6,8,12,0.9)";
      for (let cx = minC.cx; cx <= maxC.cx; cx++) {
        for (let cz = minC.cz; cz <= maxC.cz; cz++) {
          if (known.has(discoveryCellKey(cx, cz))) continue;
          const x0 = MAP_MIN_X + cx * DISCOVERY_CELL;
          const z0 = MAP_MIN_Z + cz * DISCOVERY_CELL;
          const corners: [number, number][] = [
            P(x0, z0), P(x0 + DISCOVERY_CELL, z0),
            P(x0 + DISCOVERY_CELL, z0 + DISCOVERY_CELL), P(x0, z0 + DISCOVERY_CELL),
          ];
          g.beginPath();
          corners.forEach(([qx, qy], idx) => {
            if (idx === 0) g.moveTo(qx, qy); else g.lineTo(qx, qy);
          });
          g.closePath();
          g.fill();
        }
      }
    }
    // Entfernungsringe (halbe / volle Reichweite)
    g.strokeStyle = "rgba(232,220,192,0.22)";
    g.lineWidth = 1.5;
    for (const r of [C * 0.5, C * 0.97]) {
      g.beginPath();
      g.arc(C, C, r, 0, Math.PI * 2);
      g.stroke();
    }
    // Sammelknoten
    for (const n of data.nodes) {
      const [x, y] = P(n.x, n.z);
      if (!inside(x, y, 4)) continue;
      g.fillStyle = n.kind === "erz" ? "#ffb74d" : n.kind === "kraut" ? "#a5d6a7" : "#dce775";
      g.strokeStyle = "rgba(0,0,0,0.65)";
      g.lineWidth = 1.4;
      g.beginPath();
      g.rect(x - 4, y - 4, 8, 8);
      g.fill();
      g.stroke();
    }
    // Orte mit Symbol; Name dazu, wenn nah herangezoomt
    g.textAlign = "center";
    for (const poi of POIS) {
      // Stufe 41: Städte/Dungeons/Sehenswürdigkeiten erst nach Entdecken.
      if (!(eng.state.discoveredPois ?? []).includes(poi.id)) continue;
      const [x, y] = P(poi.x, poi.z);
      if (!inside(x, y, 16)) continue;
      g.font = "26px sans-serif";
      g.fillText(poi.icon, x, y + 9);
      if (range <= 72) {
        g.font = "bold 17px Georgia, serif";
        g.lineWidth = 4;
        g.strokeStyle = "rgba(0,0,0,0.8)";
        const short = poi.name.replace(/ \(.*\)$/, "");
        g.strokeText(short, x, y + 30);
        g.fillStyle = "#ffe9b0";
        g.fillText(short, x, y + 30);
      }
    }
    // Stufe 5: Wegpunkt der aktiven Hauptgeschichte (am Rand, wenn weit weg)
    {
      const story = STORY_QUESTS.find((q) => !eng.state.storyProgress[q.id]?.claimed);
      if (story) {
        let [x, y] = P(story.x, story.z);
        const dx = x - C;
        const dy = y - C;
        const dist = Math.hypot(dx, dy);
        const maxR = C - 34;
        if (dist > maxR && dist > 0) {
          x = C + (dx / dist) * maxR;
          y = C + (dy / dist) * maxR;
        }
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.fillStyle = "#ba68c8";
        g.strokeStyle = "#ffffff";
        g.lineWidth = 3;
        g.fillRect(-13, -13, 26, 26);
        g.strokeRect(-13, -13, 26, 26);
        g.restore();
        g.fillStyle = "#ffffff";
        g.font = "bold 24px Georgia, serif";
        g.textAlign = "center";
        g.fillText("!", x, y + 8);
      }
    }
    // Stufe 8: Wegpunkt der verfolgten Quest (goldenes ◆, am Rand wenn weit)
    {
      const target = trackedTarget(eng.state);
      if (target) {
        let [x, y] = P(target.x, target.z);
        const dx = x - C;
        const dy = y - C;
        const dist = Math.hypot(dx, dy);
        const maxR = C - 34;
        if (dist > maxR && dist > 0) {
          x = C + (dx / dist) * maxR;
          y = C + (dy / dist) * maxR;
        }
        g.save();
        g.translate(x, y);
        g.rotate(Math.PI / 4);
        g.fillStyle = "#c9a24b";
        g.strokeStyle = "#ffffff";
        g.lineWidth = 3;
        g.fillRect(-12, -12, 24, 24);
        g.strokeRect(-12, -12, 24, 24);
        g.restore();
        g.fillStyle = "#1a1408";
        g.font = "bold 22px Georgia, serif";
        g.textAlign = "center";
        g.fillText("?", x, y + 8);
      }
    }
    // Stufe 21: Besichtigungs-Marker des Maklers (🏠, am Rand wenn weit)
    if (data.viewingMarker) {
      let [x, y] = P(data.viewingMarker.x, data.viewingMarker.z);
      const dx = x - C;
      const dy = y - C;
      const dist = Math.hypot(dx, dy);
      const maxR = C - 36;
      if (dist > maxR && dist > 0) {
        x = C + (dx / dist) * maxR;
        y = C + (dy / dist) * maxR;
      }
      g.fillStyle = "#ffd54f";
      g.strokeStyle = "#ffffff";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, 19, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.font = "24px sans-serif";
      g.textAlign = "center";
      g.fillText("🏠", x, y + 8);
    }
    // Stufe 6: Welt-Event-Markierung (am Rand, wenn weit weg)
    if (data.worldEvent) {
      let [x, y] = P(data.worldEvent.x, data.worldEvent.z);
      const dx = x - C;
      const dy = y - C;
      const dist = Math.hypot(dx, dy);
      const maxR = C - 36;
      if (dist > maxR && dist > 0) {
        x = C + (dx / dist) * maxR;
        y = C + (dy / dist) * maxR;
      }
      g.fillStyle = "#ffb74d";
      g.strokeStyle = "#ffffff";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, 17, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.font = "bold 26px Georgia, serif";
      g.textAlign = "center";
      g.fillStyle = "#1a1408";
      g.fillText("⚔", x, y + 9);
    }
    // Eigenes Haus: Tür offen = grüner Ring, geschlossen = roter Ring.
    // Stufe 43/46: Markiert = goldenes 🏠 mit Puls-Ring + Beschriftung,
    // am Minimap-Rand sichtbar, wenn das Haus weiter weg ist.
    {
      let [x, y] = P(data.house.x, data.house.z);
      const marked = data.house.owned && data.house.marked;
      if (marked && !inside(x, y, 30)) {
        const dx = x - C; const dy = y - C;
        const dist = Math.hypot(dx, dy) || 1;
        const maxR = C - 38;
        x = C + (dx / dist) * maxR;
        y = C + (dy / dist) * maxR;
      }
      if (inside(x, y, 16)) {
        if (marked) {
          const pulse = 24 + Math.sin(Date.now() / 280) * 4;
          g.fillStyle = "#ffd54f"; g.strokeStyle = "#ffffff"; g.lineWidth = 3.5;
          g.beginPath(); g.arc(x, y, pulse, 0, Math.PI * 2); g.fill(); g.stroke();
          g.font = "30px sans-serif"; g.textAlign = "center";
          g.fillText("🏠", x, y + 11);
          g.font = "bold 16px Georgia, serif"; g.lineWidth = 4;
          g.strokeStyle = "rgba(0,0,0,0.85)";
          g.strokeText("Dein Haus", x, y - 32);
          g.fillStyle = "#ffe082"; g.fillText("Dein Haus", x, y - 32);
        } else {
          g.font = "28px sans-serif"; g.textAlign = "center";
          g.fillText("🏠", x, y + 10);
          if (data.house.owned) {
            g.strokeStyle = data.house.open ? "#66bb6a" : "#ef5350";
            g.lineWidth = 4;
            g.beginPath(); g.arc(x, y, 21, 0, Math.PI * 2); g.stroke();
          }
        }
      }
    }
    // Stufe 43/46: Fährstege auf der Minimap (⛵ + Ziel, wenn nah genug)
    {
      g.textAlign = "center";
      for (const pier of FERRY_PIERS) {
        const [x, y] = P(pier.x, pier.z);
        if (!inside(x, y, 16)) continue;
        g.fillStyle = "#2471a3"; g.strokeStyle = "#ffffff"; g.lineWidth = 3;
        g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.fill(); g.stroke();
        g.font = "24px sans-serif";
        g.fillText("⛵", x, y + 8);
        if (range <= 80) {
          g.font = "bold 15px Georgia, serif"; g.lineWidth = 4;
          g.strokeStyle = "rgba(0,0,0,0.85)";
          const label = `nach ${pier.to}`;
          g.strokeText(label, x, y + 34);
          g.fillStyle = "#a8e6ff"; g.fillText(label, x, y + 34);
        }
      }
    }
    // Stufe 16: Angelstellen auf der Minimap (🎣 offen, 🔒 Level fehlt)
    {
      const fishLvl = fishingLevelFromXp(eng.state.fishingXp).level;
      g.textAlign = "center";
      for (const spot of FISHING_SPOTS) {
        if (!isDiscoveredAt(eng.state.discoveredCells, spot.x, spot.z)) continue;
        const [x, y] = P(spot.x, spot.z);
        if (!inside(x, y, 14)) continue;
        g.font = "24px sans-serif";
        g.fillText(fishLvl >= spot.reqLevel ? "🎣" : "🔒", x, y + 8);
        if (range <= 46) {
          g.font = "bold 15px Georgia, serif";
          g.lineWidth = 4;
          g.strokeStyle = "rgba(0,0,0,0.8)";
          const label = `${spot.name} ★${spot.tier}`;
          g.strokeText(label, x, y + 28);
          g.fillStyle = fishLvl >= spot.reqLevel ? "#a8e6ff" : "#ffcc80";
          g.fillText(label, x, y + 28);
        }
      }
    }
    // Stufe 16: echte Mitspieler auf der Minimap (grün mit Name)
    for (const rp of data.remotePlayers) {
      const [x, y] = P(rp.x, rp.z);
      if (!inside(x, y, 8)) continue;
      g.fillStyle = "#66bb6a";
      g.strokeStyle = "#ffffff";
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(x, y, 8, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.font = "bold 16px Georgia, serif";
      g.textAlign = "center";
      g.lineWidth = 4;
      g.strokeStyle = "rgba(0,0,0,0.8)";
      g.strokeText(rp.name, x, y - 14);
      g.fillStyle = "#a5d6a7";
      g.fillText(rp.name, x, y - 14);
    }
    // NPCs / Mitspieler – Stufe 17: Quest-Zeichen (! verfügbar, ? abgabe-
    // bereit gold, ? läuft grau) direkt über dem NPC-Punkt
    for (const n of data.npcs) {
      const [x, y] = P(n.x, n.z);
      if (!inside(x, y, 5)) continue;
      // Stufe 47: Dienst-NPCs gold & größer auf der Minimap
      const isService = ["markt", "reittier", "begleiter", "barbier", "makler", "crafting"].includes(n.panel);
      g.fillStyle = n.sim ? "#a8e6ff" : isService ? "#ffd54f" : "#e8dcc0";
      g.strokeStyle = "rgba(0,0,0,0.7)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, isService ? 6.5 : 5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      if (n.markerState) {
        const gold = n.markerState !== "active";
        g.font = `bold ${gold ? 30 : 22}px Georgia, serif`;
        g.textAlign = "center";
        g.lineWidth = 5;
        g.strokeStyle = "rgba(0,0,0,0.85)";
        const sign = n.markerState === "available" ? "!" : "?";
        g.strokeText(sign, x, y - 12);
        g.fillStyle = gold ? "#ffd54f" : "#b0bec5";
        g.fillText(sign, x, y - 12);
      }
    }
    // Stufe 17: Gruppenmitglieder (blau mit Name) – Dungeon/Raid/Außenposten
    for (const mate of data.partyMembers) {
      const [x, y] = P(mate.x, mate.z);
      if (!inside(x, y, 8)) continue;
      g.fillStyle = "#42a5f5";
      g.strokeStyle = "#ffffff";
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(x, y, 8, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.font = "bold 16px Georgia, serif";
      g.textAlign = "center";
      g.lineWidth = 4;
      g.strokeStyle = "rgba(0,0,0,0.8)";
      g.strokeText(mate.name, x, y - 14);
      g.fillStyle = "#a8e6ff";
      g.fillText(mate.name, x, y - 14);
    }
    // Gegner
    for (const e of data.enemies) {
      const [x, y] = P(e.x, e.z);
      if (!inside(x, y, 6)) continue;
      g.fillStyle = e.boss ? "#ff7043" : "#ef5350";
      g.strokeStyle = "#ffffff";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, e.boss ? 10 : 6.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.restore();
    // Stufe 41: großer goldener Spieler-Pfeil, Spitze = Blickrichtung
    // (rotierende Karte: immer oben), dunkler Rand + Schatten.
    drawPlayerArrow(g, C, C, rotateMap ? 0 : -data.yaw, 1.3);
    // Rahmen + Himmelsrichtungen
    g.strokeStyle = "rgba(201,162,75,0.95)";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(C, C, C - 3, 0, Math.PI * 2);
    g.stroke();
    // Kompass: Buchstaben wandern mit der Rotation, N zeigt echtes Norden
    const compass = (dx: number, dz: number): [number, number] => {
      const r = C - 26;
      return rotateMap
        ? [C + (dx * cosY - dz * sinY) * r, C + (dx * sinY + dz * cosY) * r + 8]
        : [C + dx * r, C + dz * r + 8];
    };
    g.textAlign = "center";
    g.font = "bold 24px Georgia, serif";
    g.lineWidth = 5;
    g.strokeStyle = "rgba(0,0,0,0.75)";
    const [nx, ny] = compass(0, -1);
    g.strokeText("N", nx, ny);
    g.fillStyle = "#ffd54f";
    g.fillText("N", nx, ny);
    g.font = "bold 19px Georgia, serif";
    g.fillStyle = "rgba(232,220,192,0.85)";
    for (const [letter, dx, dz] of [["S", 0, 1], ["W", -1, 0], ["O", 1, 0]] as const) {
      const [lx, ly] = compass(dx, dz);
      g.strokeText(letter, lx, ly);
      g.fillText(letter, lx, ly);
    }
  }

  function startGame(state: GameState) {
    const eng = engineRef.current;
    if (!eng) return;
    // Stufe 26: Rückkehrpunkt gehört zum vorherigen Charakter – verwerfen,
    // damit er nie Position/Save des neu geladenen Charakters überschreibt.
    barbierReturnPosRef.current = null;
    // Stufe 26 Rettung: Spielstände, die der Barbier-Bug schon mit der
    // Bühnen-Position (1500/1260) gespeichert hat, landen sonst für immer
    // im Wasser – auf den Grauwacht-Spawn zurücksetzen. Echte Instanzen
    // (Haus/Gilde/Dungeons) liegen bei x=1500, aber anderen z-Werten.
    if (Math.abs(state.pos.x - 1500) < 20 && Math.abs(state.pos.z - 1260) < 20) {
      state.pos = { x: 0, z: 79 * WORLD_SCALE };
    }
    applyDeviceMenuSettings(state as unknown as { settings: Record<string, unknown> });
    eng.state = state;
    eng.setPreviewMode(false);
    eng.menuMode = true; // während des Ladebildschirms noch Menü-Kamera
    eng.clearModes();
    eng.stamina = maxStamina(state);
    eng.refreshAppearance();
    eng.syncHouseVisuals(true);
    eng.mounted = false;
    eng.applySettings();
    eng.refreshMountVisual();
    setSoundOn(!state.settings.muted);
    setQuality(state.settings.quality === "hoch" || state.settings.quality === "ultra");
    setSensitivity(state.settings.sensitivity);
    minimapZoomRef.current = state.minimapZoom;
    setMinimapZoom(state.minimapZoom);
    eng.teleportTo(state.pos.x, state.pos.z);
    eng.unlockAudio();
    setPanel(null);
    // Ladebildschirm wie bei Standardspielen: Fortschrittsbalken + Tipp,
    // danach startet das Spiel mit aktivem Maus-Modus.
    const tip = LOADING_TIPS[state.level % LOADING_TIPS.length] ?? LOADING_TIPS[0];
    // v4.8.2 (Ronny): Welt erst jetzt bauen – Charakter + Server sind
    // gewählt. War sie schon gebaut (erneutes Betreten), geht es sofort.
    void eng.ensureWorldBuilt();
    setLoading({ progress: eng.worldReady ? 100 : 0, tip, name: state.name });
    setScreen("loading");
    const loadStarted = performance.now();
    debugLog("LADEN", `Welt betreten: ${state.name} Lv${state.level} pos=${Math.round(state.pos.x)},${Math.round(state.pos.z)} weltBereit=${eng.worldReady}`);
    // Stufe 37: echter Fortschritt – warten bis Weltbau fertig ist,
    // statt Fake-Balken. Ist die Welt schon da, geht es sofort los.
    const stepLoading = () => {
      const elapsed = performance.now() - loadStarted;
      // v4.8.2: echter Phasen-Fortschritt aus dem Weltbau, kein Zeit-Fake.
      const progress = eng.worldReady ? 100 : Math.min(99, worldLoadRef.current.percent);
      setLoading({ progress: Math.floor(progress), tip: eng.worldReady ? tip : `Welt lädt … ${worldLoadRef.current.label}`, name: state.name });
      if (!eng.worldReady) {
        requestAnimationFrame(stepLoading);
        return;
      }
      debugLog("LADEN", `Welt betreten fertig nach ${Math.round(elapsed)}ms`);
      eng.teleportTo(state.pos.x, state.pos.z);
      eng.snapCameraToPlayer(); // v4.8.2: kein Fade-in-Flug von der Bühne
      eng.menuMode = false;
      setLoading(null);
      setScreen("playing");
      eng.setUiOpen(false);
      // Maus-Modus direkt beim Spielstart (Kamera folgt der Maus).
      // Geht das nicht (z. B. nach Laden ohne Klick), hilft ein Klick ins Spiel.
      eng.requestMouseMode();
      addChat("System", `${state.name} betritt Auralis. Viel Erfolg, ${FACTIONS[state.faction].name}!`, "System");
      addToast(`Willkommen in Auralis, ${state.name}! Maus aktiv: Kamera folgt der Maus – F7 gibt den Cursor frei.`, "#ffe082");
      void saveNow();
    };
    requestAnimationFrame(stepLoading);
  }

  const loadMutation = useMutation({
    mutationFn: async (vars: { id: string; account: LocalAccount; server: string }) => {
      try {
        const res = await api.loadCharacter({ id: vars.id, sessionToken: vars.account.sessionToken ?? "" });
        if (res.data) return { res, vars };
      } catch { /* lokaler Fallback unten */ }
      const local = readLocalChars().find(
        (c) => c.id === vars.id && charBelongsToAccount(c, vars.account),
      );
      return { res: { data: local?.data ?? null }, vars };
    },
    onSuccess: ({ res, vars }) => {
      if (!res.data) {
        addToast("Spielstand nicht gefunden oder gehört zu einem anderen Account.", "#ef9a9a");
        return;
      }
      try {
        const parsed = normalizeState(JSON.parse(res.data));
        if (!parsed) throw new Error("invalid");
        if (parsed.accountId && parsed.accountId !== vars.account.id) {
          addToast("Dieser Charakter gehört zu einem anderen Account.", "#ef9a9a");
          return;
        }
        parsed.accountId = vars.account.id;
        parsed.accountName = vars.account.username;
        parsed.homeServer = vars.server;
        startGame(parsed);
      } catch {
        addToast("Spielstand beschädigt – bitte neuen Charakter erstellen.", "#ef9a9a");
      }
    },
    onError: () => addToast("Laden fehlgeschlagen.", "#ef9a9a"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (vars: { id: string; sessionToken: string }) => {
      deleteLocalChar(vars.id);
      try { return await api.deleteCharacter(vars); } catch { return { ok: true }; }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["characters"] });
      addToast("Charakter gelöscht.");
    },
    onError: () => addToast("Löschen fehlgeschlagen.", "#ef9a9a"),
  });

  function updateDraft(patch: Partial<AppearanceValues & { faction: FactionId; primary: WeaponId; secondary: WeaponId; name: string }>) {
    if (patch.gender !== undefined) setDraftGender(patch.gender);
    if (patch.skin !== undefined) setDraftSkin(patch.skin);
    if (patch.hair !== undefined) setDraftHair(patch.hair);
    if (patch.hairColor !== undefined) setDraftHairColor(patch.hairColor);
    if (patch.faction !== undefined) setDraftFaction(patch.faction);
    if (patch.primary !== undefined) setDraftPrimary(patch.primary);
    if (patch.secondary !== undefined) setDraftSecondary(patch.secondary);
    if (patch.name !== undefined) setDraftName(patch.name);
    const appearancePatch: Partial<typeof draftAppearance> = {};
    for (const k of ["faceShape", "eyeColor", "beard", "build", "heightScale", "marking", "outfit"] as const) {
      if (patch[k] !== undefined) appearancePatch[k] = patch[k];
    }
    if (Object.keys(appearancePatch).length) setDraftAppearance((a) => ({ ...a, ...appearancePatch }));
    const eng = engineRef.current;
    if (eng && eng.previewMode) {
      Object.assign(eng.state, {
        gender: patch.gender ?? draftGender,
        skin: patch.skin ?? draftSkin,
        hair: patch.hair ?? draftHair,
        hairColor: patch.hairColor ?? draftHairColor,
        faction: patch.faction ?? draftFaction,
        activeWeapon: patch.primary ?? draftPrimary,
        name: (patch.name ?? draftName).trim() || "Reisender",
        ...draftAppearance,
        ...appearancePatch,
      });
      eng.refreshAppearance();
    }
  }

  function createAndStart() {
    const name = draftName.trim();
    if (name.length < 2) {
      setNameError("Bitte gib einen Namen mit mindestens 2 Zeichen ein.");
      return;
    }
    setNameError("");
    const state = createCharacter({
      name,
      gender: draftGender,
      skin: draftSkin,
      hair: draftHair,
      hairColor: draftHairColor,
      faction: draftFaction,
      primary: draftPrimary,
      secondary: draftSecondary === draftPrimary ? "bogen" : draftSecondary,
      ...draftAppearance,
    });
    if (!currentAccount) {
      addToast("Bitte zuerst einloggen oder registrieren – Charaktere gehören zu deinem Account.", "#ef9a9a");
      setScreen("menu");
      return;
    }
    state.accountId = currentAccount.id;
    state.accountName = currentAccount.username;
    state.homeServer = pendingServerRef.current;
    startGame(state);
  }

  function backToMenu() {
    void saveNow();
    const eng = engineRef.current;
    if (eng) {
      eng.exitMouseMode();
      eng.clearModes();
      eng.menuMode = true;
      eng.setPreviewMode(true, "right", true);
    }
    setScreen("menu");
    setPanel(null);
    void queryClient.invalidateQueries({ queryKey: ["characters"] });
  }

  /**
   * Stufe 16: „Spiel verlassen“ – speichert Charakter/Fortschritt, meldet
   * die Anwesenheit und (auf Wunsch) die Sitzung sauber ab und kehrt zum
   * Hauptmenü/Login zurück. Funktioniert auf PC und Handy.
   */
  async function leaveGame(logout: boolean) {
    const eng = engineRef.current;
    const account = currentAccountRef.current;
    // Fortschritt zuerst sichern (Server + lokal), dann erst verlassen.
    await saveNow();
    if (account?.source === "server" && account.sessionToken) {
      try {
        await api.presenceOffline({ sessionToken: account.sessionToken });
      } catch { /* offline: Anwesenheit läuft von selbst ab */ }
      if (logout) {
        try {
          await api.logoutAccount({ sessionToken: account.sessionToken });
        } catch { /* Sitzung lokal trotzdem beenden */ }
      }
    }
    if (eng) {
      eng.exitMouseMode();
      eng.clearModes();
      eng.setRemotePlayers([]);
      eng.menuMode = true;
      eng.setPreviewMode(true, "right", true);
    }
    setPanel(null);
    setDialog(null);
    if (logout) {
      clearSession();
      pendingAccountRef.current = "";
      pendingAccountIdRef.current = "";
      setCurrentAccount(null);
      addToast("Spiel verlassen und abgemeldet. Dein Fortschritt ist gespeichert – bis bald in Auralis!", "#cfe0d4");
    } else {
      addToast("Spiel verlassen. Fortschritt gespeichert – du bleibst eingeloggt.", "#cfe0d4");
    }
    setScreen("menu");
    void queryClient.invalidateQueries({ queryKey: ["characters"] });
  }

  // Simulierte Mitspieler schreiben passend in die Kanäle (ehrlich gekennzeichnet).
  useEffect(() => {
    if (screen !== "playing") return;
    const pool: [string, string, string][] = [
      ["Händlerin Vessa (simuliert)", "VK: Eisenerz x40, nur 6 Gold/Stück – am Markt von Grauwacht!", "Handel"],
      ["Sturmbart (simuliert)", "Suche Heiltränke, zahle gut. Einfach anschreiben!", "Handel"],
      ["Nyxara (simuliert)", "VK seltene Waffe AW 320+, Preis VB im Handelskanal.", "Handel"],
      ["Matrose Finn (simuliert)", "In Salzhafen liegt ein neues Schiff im Hafen, schaut es euch an!", "Stadt"],
      ["Bäuerin Liese (simuliert)", "In Grünau ist heute Markttag, frisches Brot für alle!", "Stadt"],
      ["Wache Bram (simuliert)", "Grauwacht ist sicher. Meldet Verdächtige bei der Wache.", "Stadt"],
      ["Kaelith (simuliert)", "Fraktion: Festung Sturmwacht braucht Verteidiger!", "Fraktion"],
      ["Mirabel (simuliert)", "Wir holen uns die Frostmark zurück, wer ist dabei?", "Fraktion"],
      ["Neuling Tom (simuliert)", "Wie steige ich aufs Pferd? Hilfe!", "Hilfe"],
      ["Mentorin Sanna (simuliert)", "Tipp: Taste T ruft dein Pferd, Shift = Galopp. Stall in Grauwacht & Salzhafen.", "Hilfe"],
      ["Mentorin Sanna (simuliert)", "Tipp: Mit M öffnest du die Vollbild-Weltkarte, Schreine geben Schnellreise.", "Hilfe"],
      ["Kaelith (simuliert)", "Jemand Lust auf Grab von Karath? Gruppe sucht DPS.", "Allgemein"],
      ["Liora (simuliert)", "o7 an alle in Auralis!", "Allgemein"],
      ["Brann (simuliert)", "Der Weltboss in den Eisenzähnen ist wieder da, Vorsicht!", "Allgemein"],
    ];
    let alive = true;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (!alive) return;
        const [from, text, channel] = pool[Math.floor(Math.random() * pool.length)] ?? pool[0]!;
        addChat(from, text, channel);
        schedule();
      }, 38000 + Math.random() * 40000);
    };
    schedule();
    return () => { alive = false; window.clearTimeout(timer); };
  }, [screen, addChat]);

  // ── Stufe 15: echter Server-Chat + Anwesenheit ──────────────────────────
  // Nachrichten werden auf dem Server gespeichert und alle 6 Sekunden
  // abgerufen (asynchron, kein Echtzeit-Chatserver). Simulierte Mitspieler
  // bleiben als „(simuliert)“ gekennzeichnet, echte Spieler nicht.
  const lastServerChatIdRef = useRef(0);
  useEffect(() => {
    if (screen !== "playing") return;
    let alive = true;
    const poll = async () => {
      const account = currentAccountRef.current;
      const eng = engineRef.current;
      if (!account || account.source !== "server" || !account.sessionToken || !eng) return;
      try {
        const res = await api.listChatMessages({
          sessionToken: account.sessionToken,
          afterId: lastServerChatIdRef.current,
        });
        if (!alive || !res.ok) return;
        for (const m of res.messages) {
          if (!m.mine) addChat(m.charName, m.text, m.channel);
        }
        if (res.lastId > lastServerChatIdRef.current) {
          lastServerChatIdRef.current = res.lastId;
        }
      } catch { /* offline: Chat bleibt lokal/simuliert */ }
    };
    // Stufe 16 Multiplayer: Position/Blickrichtung/Aussehen alle 2,5 s an
    // den Server melden und andere Spieler abrufen – sie erscheinen dann
    // sichtbar in der Welt (Interpolation in der Engine). Ehrlich: Abruf
    // statt Echtzeit-Server, Kampf/Gegner bleiben lokal simuliert.
    const heartbeat = async () => {
      const account = currentAccountRef.current;
      const eng = engineRef.current;
      if (!account || account.source !== "server" || !account.sessionToken || !eng) return;
      // Stufe 26: Im Barbier steht state.pos auf der Vorschau-Bühne –
      // gemeldet wird der Rückkehrpunkt, sonst sehen andere den Spieler
      // weit draußen im Wasser.
      const presencePos = barbierReturnPosRef.current ?? eng.state.pos;
      try {
        await api.presenceHeartbeat({
          sessionToken: account.sessionToken,
          charName: eng.state.name,
          level: eng.state.level,
          zone: eng.zoneName ?? "",
          x: Math.round(presencePos.x * 10) / 10,
          z: Math.round(presencePos.z * 10) / 10,
          yaw: Math.round(eng.playerYaw() * 100) / 100,
          faction: eng.state.faction,
          appearance: JSON.stringify({
            skin: eng.state.skin,
            hair: eng.state.hair,
            hairColor: eng.state.hairColor,
            gender: eng.state.gender,
            outfit: eng.state.outfit,
            weapon: eng.state.activeWeapon,
          }),
        });
        if (Date.now() - lastFirebasePresenceAt > 15_000) {
          lastFirebasePresenceAt = Date.now();
          firebaseMirrorPresence({
            charName: eng.state.name,
            level: eng.state.level,
            zone: eng.zoneName ?? "",
            x: Math.round(presencePos.x * 10) / 10,
            z: Math.round(presencePos.z * 10) / 10,
          });
        }
        const res = await api.listOnlinePlayers({
          sessionToken: account.sessionToken,
        });
        if (alive && res.ok) eng.setRemotePlayers(res.players);
      } catch { /* offline: keine Mitspieler sichtbar */ }
    };
    void poll();
    void heartbeat();
    const pollIv = window.setInterval(() => void poll(), 6000);
    const heartIv = window.setInterval(() => void heartbeat(), 2500);
    return () => {
      alive = false;
      window.clearInterval(pollIv);
      window.clearInterval(heartIv);
      engineRef.current?.setRemotePlayers([]);
    };
  }, [screen, addChat]);

  function sendChat() {
    const text = chatInput.trim();
    if (!text || !s) return;
    setChatInput("");
    if (chatChannel === "Gilde" && !s.guild) {
      addToast("Du bist in keiner Gilde – tritt im Menü „Fraktionen, Gilden & PvP“ einer Gilde bei oder gründe eine.", "#ef9a9a");
      return;
    }
    const target = chatChannel === "Alle" || chatChannel === "System" ? "Allgemein" : chatChannel;
    addChat(s.name, text, target);
    firebaseMirrorChat(target, s.name, text);
    // Stufe 15: Nachricht echt auf dem Server speichern (andere Spieler
    // sehen sie im selben Kanal). Ohne Server-Account bleibt sie lokal.
    {
      const account = currentAccountRef.current;
      if (account?.source === "server" && account.sessionToken) {
        const charName = s.name;
        void api
          .postChatMessage({
            sessionToken: account.sessionToken,
            charName,
            channel: target,
            text: text.slice(0, 240),
          })
          .then((res) => {
            // Nicht auf die eigene ID springen: Nachrichten anderer Spieler
            // mit kleinerer ID würden sonst übersprungen. Der nächste Abruf
            // holt alles ab dem alten Stand und filtert eigene aus.
            if (!res.ok && res.error) {
              addToast(`Chat: ${res.error}`, "#ffb74d");
            }
          })
          .catch(() => { /* offline: Nachricht nur lokal */ });
      }
    }
    const guildReplies: [string, string][] = [
      ["Kaelith (simuliert)", "Bin dabei! Treffen wir uns an der Festung?"],
      ["Mirabel (simuliert)", "Ich bringe Heiltränke mit. o7"],
      ["Liora (simuliert)", "Gildenziel läuft – noch ein paar Gegner!"],
      ["Brann (simuliert)", "Ich tanke, ihr macht Schaden. Wie immer."],
    ];
    const partyReplies: [string, string][] = [
      ["Brann (Tank, simuliert)", "Ich halte die Gegner von dir fern."],
      ["Liora (Heilerin, simuliert)", "Bleib in meiner Nähe, ich heile dich."],
      ["Kaelith (DPS, simuliert)", "Ziel markiert – Feuer frei!"],
    ];
    const worldReplies: [string, string][] = [
      ["Kaelith (simuliert)", "Hey! Kommst du mit ins Grab von Karath?"],
      ["Mirabel (simuliert)", "o7 Willkommen in Auralis!"],
      ["Sturmbart (simuliert)", "Gute Jagd da draußen!"],
      ["Nyxara (simuliert)", "Die Ruinen warten … pass auf die Verdorbenen auf."],
    ];
    const tradeReplies: [string, string][] = [
      ["Händlerin Vessa (simuliert)", "Interesse! Treffen wir uns an der Handelsstation in Grauwacht."],
      ["Sturmbart (simuliert)", "Was ist dein bester Preis?"],
    ];
    const helpReplies: [string, string][] = [
      ["Mentorin Sanna (simuliert)", "Gern: Menü oben rechts öffnet alle Fenster, M = Weltkarte, T = Pferd."],
      ["Kaelith (simuliert)", "Schau ins Hilfe-Menü, da steht die ganze Steuerung."],
    ];
    const replies = target === "Gilde" ? guildReplies
      : target === "Gruppe" ? partyReplies
      : target === "Handel" ? tradeReplies
      : target === "Hilfe" ? helpReplies
      : worldReplies;
    // Simulierte Antworten nur noch manchmal (kein Spam, Stufe 14/15).
    if (Math.random() < 0.45) {
      const [from, reply] = replies[Math.floor(Math.random() * replies.length)] ?? replies[0]!;
      setTimeout(() => addChat(from, reply, target), 1400);
    }
  }

  // ── Aktionen aus Panels ───────────────────────────────────────────────────
  function craft(recipeId: string, qty = 1) {
    const eng = engineRef.current;
    if (!eng || !s) return;
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    // Stufe 47 (Rainer): Craften nur an der passenden Station beim
    // Meister (Holz → Sägewerk, Edelsteine → Juwelierin …), nicht im
    // Menü. Außenposten-Werkbank zählt für alle Rezepte.
    if (stationBonusAt(s.pos.x, s.pos.z, recipe.station).bonus <= 0) {
      const near = nearestStationFor(s.pos.x, s.pos.z, recipe.station);
      addToast(
        `🔨 „${recipe.name}“ stellst du an der Station her: ${recipe.station} bei ${STATION_MASTERS[recipe.station] ?? recipe.station}` +
        (near ? ` – nächste Station: ${near.station.place}, ${Math.round(near.dist)} m entfernt.` : ".") +
        " Im Menü steht nur die Info.",
        "#ffb74d",
      );
      return;
    }
    const profLevel = s.professions[recipe.profession]?.level ?? 1;
    if (!rareRecipeUnlocked(s, recipe)) {
      addToast(`⭐ Seltenes Rezept „${recipe.name}“ ist noch nicht erlernt: ${recipe.rareUnlock?.label}.`, "#ef9a9a");
      return;
    }
    if (recipe.minLevel && profLevel < recipe.minLevel) {
      addToast(`„${recipe.name}“ braucht ${PROFESSIONS[recipe.profession]} Level ${recipe.minLevel} (du: ${profLevel}).`, "#ef9a9a");
      return;
    }
    if (recipe.weapon && s.ownedWeapons.includes(recipe.weapon)) {
      addToast(`${WEAPONS[recipe.weapon].name} besitzt du bereits.`, "#ef9a9a");
      return;
    }
    if (recipe.skinId && s.unlockedSkins.includes(recipe.skinId)) {
      addToast(`Waffen-Skin „${weaponSkinDef(recipe.skinId).name}“ besitzt du bereits.`, "#ef9a9a");
      return;
    }
    const times = recipe.weapon || recipe.gearKind || recipe.skinId ? 1 : Math.max(1, Math.min(20, qty));
    for (const [item, count] of Object.entries(recipe.needs)) {
      if ((s.inventory[item] ?? 0) < count * times) {
        addToast(`Dir fehlt ${ITEMS[item]?.name ?? item} (${s.inventory[item] ?? 0}/${count * times}).`, "#ef9a9a");
        return;
      }
    }
    for (const [item, count] of Object.entries(recipe.needs)) {
      s.inventory[item] = (s.inventory[item] ?? 0) - count * times;
    }
    // Stations-Bonus: passende Station in Grauwacht (+35 %) oder Außenposten (+20 %)
    const station = stationBonusAt(s.pos.x, s.pos.z, recipe.station);
    // Stufe 12: Spezialisierung, Werkstatt und Gilden-Werkstatt-Raum wirken mit.
    const spec = professionSpec(s, recipe.profession);
    const workshop = workshopDef(s);
    const guildWorkshopBonus = s.guild && (s.guildHallLevel ?? 0) >= 1 ? 0.15 : 0;
    const specXpBonus = spec?.effect === "xp" ? 0.3 : 0;
    // Stufe 17: Persönliches Berufshaus wirkt mit (voll im eigenen Beruf).
    const houseBonus = craftHouseBonus(s, recipe.profession);
    eng.gainProfessionXp(recipe.profession, Math.round(
      recipe.xp * times * (1 + station.bonus + workshop.xpBonus + guildWorkshopBonus + specXpBonus + houseBonus.xp),
    ));
    s.crafted += times;
    eng.questEvent("craft", "any", times);
    eng.questEvent("craft", recipe.profession, times);
    eng.onCrafted(times);
    // Spezialisierung „sparsam“: Chance, 1× Material zurückzuerhalten.
    if (spec?.effect === "sparsam" && Math.random() < 0.3) {
      const firstMat = Object.keys(recipe.needs)[0];
      if (firstMat) {
        eng.addItem(firstMat, 1);
        addToast(`♻️ ${spec.name}: 1× ${ITEMS[firstMat]?.name ?? firstMat} gespart und zurückerhalten.`, "#a5d6a7");
      }
    }
    // Kritisches Handwerk: Chance steigt mit Berufslevel, Spezialisierung, Werkstatt
    const critChance = 0.04 + profLevel * 0.006
      + (spec?.effect === "qualitaet" ? 0.06 : 0)
      + ((s.workshopLevel ?? 0) >= 3 ? 0.05 : 0);
    const critCraft = Math.random() < critChance;
    // Spezialisierung „ertrag“: Chance auf ein zusätzliches Stück.
    const specExtra = spec?.effect === "ertrag" && Math.random() < 0.35;
    if (recipe.skinId) {
      s.unlockedSkins.push(recipe.skinId);
      s.activeSkin = recipe.skinId;
      eng.refreshWeaponSkin();
      addToast(`✨ Waffen-Skin hergestellt & aktiviert: „${weaponSkinDef(recipe.skinId).name}“! Wechsel im Waffen-Menü (P).`, "#ba68c8");
      eng.sound("levelup");
    } else if (recipe.weapon) {
      s.ownedWeapons.push(recipe.weapon);
      addToast(`⚔ Waffe hergestellt: ${WEAPONS[recipe.weapon].name}! Im Waffen-Menü (P) ausrüsten.`, "#a8e6ff");
      eng.sound("levelup");
    } else if (recipe.gearKind) {
      // Qualität steigt mit Handwerkslevel, Rezept, Station, Spezialisierung, Werkstatt
      const quality = (recipe.quality ?? 0) + profLevel * 0.022 + station.bonus * 0.35
        + workshop.qualityBonus + houseBonus.quality
        + (spec?.effect === "qualitaet" ? 0.18 : 0)
        + (specExtra ? 0.08 : 0)
        + (critCraft ? 0.3 : 0);
      const gear = rollGear(s.level, quality, recipe.setId);
      if (recipe.gearKind === "jewelry") {
        gear.slot = Math.random() < 0.5 ? "ring" : "amulett";
        gear.name = `${gear.name.split("-")[0]}-${SLOT_NAMES[gear.slot]}`;
      } else if (recipe.gearKind === "armor" && (gear.slot === "ring" || gear.slot === "amulett")) {
        gear.slot = "brust";
        gear.name = `${gear.name.split("-")[0]}-Brustpanzer`;
      }
      // Stufe 12: Qualitätsstufe und Signatur des Handwerkers.
      gear.craftQuality = critCraft ? "Meisterwerk"
        : profLevel >= 25 ? "Meisterstück"
        : profLevel >= 10 ? "Feine Arbeit" : "Handarbeit";
      const signed = critCraft || spec?.effect === "qualitaet" || (s.workshopLevel ?? 0) >= 2;
      if (signed) {
        gear.maker = s.name;
        s.signatureItems = (s.signatureItems ?? 0) + 1;
      }
      s.gear.push(gear);
      noteExpertise(s, gear);
      addToast(
        `${critCraft ? "✨ Kritisches Handwerk! " : ""}Hergestellt: ${gear.name} (AW ${gear.score}, ${RARITY[gear.rarity]?.name}, +${gear.bonus} ${ATTR_NAMES[gear.attr]}, ${gear.perk}) · ${gear.craftQuality}${gear.maker ? ` · Signatur: ${gear.maker}` : ""}`,
        "#ffb74d",
      );
    } else {
      const extraPerItem = (critCraft ? 1 : 0) + (specExtra ? 1 : 0);
      for (const [item, count] of Object.entries(recipe.gives)) {
        eng.addItem(item, count * times + extraPerItem * count);
      }
      const givesText = Object.entries(recipe.gives)
        .map(([item, count]) => `${count * times + extraPerItem * count}× ${ITEMS[item]?.name ?? item}`)
        .join(", ");
      addToast(
        `${critCraft ? "✨ Kritisches Handwerk! " : ""}${specExtra ? `🌟 ${spec?.name}: Zusatzertrag! ` : ""}Hergestellt: ${givesText}${station.bonus ? ` (Bonus: ${station.label})` : ""}`,
        "#a5d6a7",
      );
    }
    eng.sound("pickup");
    void saveNow();
    setTick((t) => t + 1);
  }

  /** Stufe 12: Preis am Markt der Region, in der du gerade bist. */
  function marketPrice(item: string): number {
    const regionId = s ? regionAt(s.pos.x, s.pos.z).id : "grauwacht";
    return regionalPriceFor(item, regionId, Date.now());
  }
  function marketTax(): number {
    return s ? regionTax(regionAt(s.pos.x, s.pos.z).id) : 0.05;
  }

  /** Kaufpreis pro Stück inkl. regionaler Handelssteuer. */
  function buyUnitPrice(item: string): number {
    return Math.ceil(marketPrice(item) * 1.13 * (1 + marketTax()));
  }
  /** Verkaufserlös pro Stück nach regionaler Handelssteuer. */
  function sellUnitPrice(item: string): number {
    return Math.max(1, Math.floor(marketPrice(item) * 0.88 * (1 - marketTax())));
  }

  function buyItem(item: string, qty = 1) {
    if (!s || !engine) return;
    if (!nearbyNpcMerchant(s.pos)) { addToast("🛒 Kein Händler in der Nähe – Kaufen geht nur direkt beim NPC (E am Stand), nicht über Menü.", "#ffb74d"); return; }
    // Stufe 43/46: NPCs verkaufen nur Standard-Sachen – Gutes über
    // Spieler/Auktionshaus/Crafting.
    if (!(NPC_STANDARD_ITEMS as readonly string[]).includes(item)) {
      addToast(`🏛️ ${ITEMS[item]?.name ?? item} gibt es nicht beim NPC – nur über Spielerhandel, Auktionshaus oder Crafting.`, "#ffb74d");
      return;
    }
    const unit = buyUnitPrice(item);
    const total = unit * qty;
    if (s.gold < total) {
      addToast(`Nicht genug Gold! ${qty}× ${ITEMS[item]?.name} kosten ${total} Gold.`, "#ef9a9a");
      return;
    }
    const fee = Math.round(total * marketTax());
    s.gold -= total;
    s.goldSpent += total;
    s.feesPaid += fee;
    s.tradesDone++;
    engine.addItem(item, qty);
    engine.sound("pickup");
    addToast(`Gekauft: ${qty}× ${ITEMS[item]?.name} für ${total} Gold (inkl. ${fee} Gebühr).`);
    void saveNow();
    setTick((t) => t + 1);
  }

  function sellItem(item: string, qty = 1) {
    if (!s || !engine) return;
    if (!nearbyNpcMerchant(s.pos)) { addToast("🛒 Kein Händler in der Nähe – Verkaufen geht nur direkt beim NPC (E am Stand), nicht über Menü.", "#ffb74d"); return; }
    const have = s.inventory[item] ?? 0;
    const n = Math.min(qty, have);
    if (n <= 0) return;
    const unit = sellUnitPrice(item);
    const total = unit * n;
    const fee = Math.max(0, Math.round(marketPrice(item) * 0.88) * n - total);
    s.inventory[item] = have - n;
    s.gold += total;
    s.goldEarned += total;
    s.feesPaid += fee;
    s.tradesDone++;
    engine.sound("pickup");
    addToast(`Verkauft: ${n}× ${ITEMS[item]?.name} für ${total} Gold (Gebühr ${fee}).`);
    void saveNow();
    setTick((t) => t + 1);
  }

  function buyWeapon(id: WeaponId) {
    if (!s || !engine) return;
    if (!nearbyNpcMerchant(s.pos)) { addToast("🛒 Kein Händler in der Nähe – Waffen-Kauf geht nur direkt beim NPC (E am Stand), nicht über Menü.", "#ffb74d"); return; }
    const def = WEAPONS[id];
    if (!(NPC_STANDARD_WEAPONS as readonly string[]).includes(id)) {
      addToast(`🏛️ ${def.name} ist keine Standard-Waffe – stelle sie per Crafting her, finde sie als Drop oder kaufe sie von Spielern im Auktionshaus.`, "#ffb74d");
      return;
    }
    if (s.ownedWeapons.includes(id)) {
      addToast(`${def.name} besitzt du bereits.`, "#ef9a9a");
      return;
    }
    if (s.gold < def.price) {
      addToast(`${def.name} kostet ${def.price} Gold – dir fehlen ${def.price - s.gold}.`, "#ef9a9a");
      return;
    }
    s.gold -= def.price;
    s.goldSpent += def.price;
    s.tradesDone++;
    s.ownedWeapons.push(id);
    engine.sound("levelup");
    addToast(`⚔ Gekauft: ${def.name} für ${def.price} Gold! Im Waffen-Menü (P) ausrüsten.`, "#a8e6ff");
    void saveNow();
    setTick((t) => t + 1);
  }

  function claimQuest(questId: string) {
    if (!s || !engine) return;
    const q = QUESTS.find((x) => x.id === questId);
    const st = s.quests[questId];
    if (!q || !st || st.claimed || st.progress < q.count) return;
    st.claimed = true;
    s.gold += q.gold;
    if (q.tokens) s.factionTokens += q.tokens;
    s.factionRep += 15;
    engine.gainXp(q.xp);
    engine.sound("levelup");
    showReward(`Quest abgeschlossen: ${q.title}`, [
      { icon: "⭐", name: "Erfahrung", detail: "", color: "#ffe082", count: q.xp },
      { icon: "🪙", name: "Gold", detail: "", color: "#ffd54f", count: q.gold },
      ...(q.tokens ? [{ icon: "🎖️", name: "Fraktionsmarken", detail: "", color: "#a8e6ff", count: q.tokens }] : []),
      { icon: "❤️", name: "Fraktionsruf", detail: "", color: "#ef9a9a", count: 15 },
    ]);
    void saveNow();
    setTick((t) => t + 1);
  }

  const clockLabel = engine
    ? `${String(Math.floor(engine.clock)).padStart(2, "0")}:${String(Math.floor((engine.clock % 1) * 60)).padStart(2, "0")}`
    : "--:--";
  const activeQuest = s
    ? QUESTS.find((q) => {
        const st = s.quests[q.id];
        return st && !st.claimed;
      })
    : undefined;
  const activeStory = s
    ? STORY_QUESTS.find((q) => !s.storyProgress[q.id]?.claimed)
    : undefined;

  return (
    <div className={`no-select fixed inset-0 overflow-hidden bg-[#101613] text-[#e8dcc0] ${screen === "playing" && s?.settings.highContrast ? "high-contrast" : ""} ${screen === "playing" && s?.settings.reduceMotion ? "reduce-motion" : ""}`}>
      <canvas ref={canvasRef} tabIndex={0} className="absolute inset-0 h-full w-full touch-none outline-none" aria-label={IS_EDITOR_APP ? "3D-Welt-Editor von Auralis" : "3D-Spielwelt von Auralis"} />
      {IS_EDITOR_APP && !editorActive && (
        <div className="absolute inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" role="status" aria-label="Editor startet">
          <div className="plate w-[min(94vw,560px)] rounded-2xl p-5 text-center">
            <div className="game-font mb-2 text-2xl font-black text-[#ffe082]">🛠️ Auralis Welt-Editor v{EDITOR_VERSION_NUMMER} ({EDITOR_VERSION})</div>
            <div className="mb-1 text-sm text-[#e8dcc0]">{editorBoot.text}</div>
            {editorBoot.phase === "laden" && (
              <>
                <div className="mb-2 text-sm text-[#9db8a4]">{worldLoad.label} · {worldLoad.percent}%</div>
                <div className="h-3 overflow-hidden rounded bg-black/50"><div className="h-full bg-[#c9a24b] transition-all" style={{ width: `${worldLoad.percent}%` }} /></div>
                <div className="mt-2 text-xs text-[#9db8a4]">Eigene Editor-Version, unabhängig vom Spiel ({GAME_VERSION}). Kein Login, keine Cloud, kein HUD – nur Live-Weltdaten von GitHub Pages, Veröffentlichen schreibt nur welt-overrides.json zurück.</div>
              </>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn-gold min-h-11 rounded-lg px-4 text-sm font-black" onClick={reloadEditorPage}>
                🔄 Editor neu laden
              </button>
              {editorBoot.phase === "fehler" && (
                <button type="button" className="btn-dark min-h-11 rounded-lg px-4 text-sm font-bold" onClick={() => { if (!startEditor()) reloadEditorPage(); }}>
                  ▶️ Editor-Start erneut versuchen
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {!IS_EDITOR_APP && screen === "loading" && worldLoad.percent < 100 && (
        <div className="absolute inset-x-0 bottom-0 z-50 flex justify-center pb-6" role="status" aria-label="Welt lädt">
          <div className="plate w-[min(92vw,520px)] rounded-xl p-4">
            <div className="game-font mb-1 text-base font-bold text-[#ffe082]">🌍 Welt wird geladen … {worldLoad.percent}%</div>
            <div className="mb-2 text-sm text-[#e8dcc0]">{worldLoad.label}</div>
            <div className="h-3 overflow-hidden rounded bg-black/50"><div className="h-full bg-[#c9a24b] transition-all" style={{ width: `${worldLoad.percent}%` }} /></div>
            <div className="mt-1 text-xs text-[#9db8a4]">Jede Phase wird im Debug-Log mit Dauer aufgeschrieben (auralis-debug.log).</div>
          </div>
        </div>
      )}

      {/* Schadenszahlen */}
      {!panel && !dialog && floats.map((f) => (
        <div
          key={f.id}
          className="float-text absolute z-30 font-bold"
          style={{
            left: f.x, top: f.y, color: f.color,
            fontSize: f.big ? 26 : 17,
            fontFamily: "Georgia, serif",
          }}
        >
          {f.text}
        </div>
      ))}
      {hurtKey > 0 && <div key={hurtKey} className="hurt-flash absolute inset-0 z-20" />}

      {/* Toasts */}
      {/* Stufe 27: Meldungen dezent links mittig statt Bildschirmmitte */}
      {!panel && !dialog && (
      <div className="pointer-events-none absolute left-2 top-1/2 z-30 flex w-[min(72vw,300px)] -translate-y-1/2 flex-col items-start gap-1 sm:left-3">
        {toasts.map((t) => (
          <div key={t.id} className="plate-soft toast-in rounded-md px-2.5 py-1 text-left text-xs opacity-90" style={{ color: t.color ?? "#e8dcc0" }}>
            {t.msg}
          </div>
        ))}
      </div>
      )}

      {/* Loot-Fenster nach dem Öffnen einer Truhe */}
      {!IS_EDITOR_APP && lootWindow && screen === "playing" && (
        <div className="plate toast-in absolute bottom-[384px] right-2 z-40 w-[min(78vw,300px)] rounded-xl p-3 sm:bottom-48 sm:right-4" role="status" aria-label={`Beute: ${lootWindow.title}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="game-font text-sm font-bold text-[#ffe082]">🎁 {lootWindow.title}</div>
            <button
              type="button"
              aria-label="Loot-Fenster schließen"
              className="btn-dark min-h-8 min-w-8 rounded-md px-2 text-sm"
              onClick={() => setLootWindow(null)}
            >✕</button>
          </div>
          <ul className="mt-2 flex flex-col gap-1">
            {lootWindow.entries.map((e, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                <span aria-hidden="true">{e.icon}</span>
                <span className="font-semibold" style={{ color: e.color }}>{e.name}</span>
                {e.detail && <span className="text-xs text-[#9db3a8]">{e.detail}</span>}
                <span className="ml-auto font-bold text-[#e8dcc0]">×{e.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Stufe 30 (Ronny): Quest-/Belohnungs-Meldung klein links mittig
          über den Toasts, verschwindet nach 5 s – kein großes Fenster
          unten in der Mitte mehr. */}
      {!IS_EDITOR_APP && rewardWindow && screen === "playing" && (
        <div className="plate-soft toast-in absolute left-2 top-[36%] z-[65] w-[min(72vw,300px)] rounded-md px-2.5 py-1.5 text-left opacity-95 sm:left-3" role="status" aria-label={`Belohnung: ${rewardWindow.title}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="text-xs font-bold text-[#ffe082]">🎉 {rewardWindow.title}</div>
            <button
              type="button"
              aria-label="Meldung schließen"
              className="btn-dark min-h-6 min-w-6 shrink-0 rounded px-1 text-[11px]"
              onClick={() => setRewardWindow(null)}
            >✕</button>
          </div>
          <ul className="mt-0.5 flex flex-col">
            {rewardWindow.entries.map((e, i) => (
              <li key={i} className="flex items-center gap-1.5 text-xs">
                <span aria-hidden="true">{e.icon}</span>
                <span className="font-semibold" style={{ color: e.color }}>{e.name}</span>
                {e.detail && <span className="text-[11px] text-[#9db3a8]">{e.detail}</span>}
                <span className="ml-auto font-bold text-[#e8dcc0]">+{e.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* NPC-Dialog mit Antwortmöglichkeiten */}
      {!IS_EDITOR_APP && dialog && screen === "playing" && (
        <div className="absolute inset-x-0 bottom-0 z-[70] flex justify-center px-2 pb-safe sm:px-4" role="dialog" aria-label={`Gespräch mit ${dialog.npcName}`}>
          <div className="plate toast-in mb-2 w-[min(96vw,620px)] rounded-xl p-4">
            <div className="flex items-baseline justify-between gap-2">
              <div className="game-font text-lg font-bold text-[#ffe082]">{dialog.npcName}</div>
              <div className="text-xs text-[#9db3a8]">{dialog.role}</div>
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[#e8dcc0]">{dialog.text}</p>
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                aria-label="Dialogtext auf Deutsch vorlesen"
                className="btn-dark flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-bold"
                onClick={() => {
                  const eng = engineRef.current;
                  if (!eng) return;
                  // Stufe 48: Bei einer Quest die Quest vorlesen,
                  // nicht denselben Begrüßungsspruch nochmal.
                  if (dialog.voiceQuest) speakQuest(dialog.voiceQuest.giver, dialog.voiceQuest.title, dialog.voiceQuest.desc);
                  else speakDialog(dialog.npcName, dialog.voiceText ?? dialog.text, eng.state.settings, { force: true });
                }}
              >
                <Volume2 size={14} /> 🔊 Vorlesen
              </button>
              <button
                type="button"
                aria-label="Sprachausgabe stoppen"
                className="btn-dark flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-bold"
                onClick={() => stopSpeaking()}
              >
                <VolumeX size={14} /> Stopp
              </button>
              <span className="flex items-center text-[11px] text-[#9db3a8]">Deutsche Sprachausgabe · in Hilfe → Einstellungen wählbar</span>
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
              {dialog.options.map((opt, i) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-label={`Antwort ${i + 1}: ${opt.label}`}
                  className="btn-dark min-h-11 rounded-lg px-3 py-2 text-left text-sm"
                  onClick={() => engineRef.current?.chooseDialogOption(opt.id)}
                >
                  <span className="mr-2 font-bold text-[#c9a24b]">{i + 1}.</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lade-/Übergangseffekt beim Teleport (Haus-Instanz) */}
      <div
        aria-hidden={!transitionLabel}
        className="pointer-events-none absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black transition-opacity duration-500"
        style={{ opacity: transitionLabel ? 1 : 0 }}
      >
        {transitionLabel && (
          <>
            <Home size={44} className="animate-pulse text-[#c9a24b]" />
            <div className="game-font mt-3 text-xl font-bold text-[#e8dcc0]">{transitionLabel}</div>
            <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-[#2a3a33]">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-[#c9a24b]" />
            </div>
          </>
        )}
      </div>

      {screen === "splash" && <SplashScreen onNext={() => setScreen("partners")} />}

      {screen === "partners" && <PartnersScreen onNext={() => setScreen("menu")} />}

      {screen === "loading" && loading && <LoadingScreen loading={loading} />}

      {screen === "menu" && (
        <MenuScreen
          characters={characters.data?.characters ?? []}
          loading={characters.isPending}
          playLoading={loadMutation.isPending}
          isFullscreen={isFullscreen}
          account={currentAccount}
          onToggleFullscreen={() => void toggleFullscreen()}
          onShowPartners={() => setScreen("partners")}
          onAuth={(account, remember) => {
            writeSession(account, remember);
            pendingAccountRef.current = account.username;
            pendingAccountIdRef.current = account.id;
            setCurrentAccount(account);
            void queryClient.invalidateQueries({ queryKey: ["characters"] });
          }}
          onLogout={() => {
            if (currentAccount?.source === "server" && currentAccount.sessionToken) {
              void api.logoutAccount({ sessionToken: currentAccount.sessionToken }).catch(() => undefined);
            }
            clearSession();
            firebaseLogout();
            pendingAccountRef.current = "";
            pendingAccountIdRef.current = "";
            setCurrentAccount(null);
            void queryClient.invalidateQueries({ queryKey: ["characters"] });
            addToast("Abgemeldet. Deine Charaktere bleiben auf deinem Account gespeichert.", "#cfe0d4");
          }}
          onDeleteAccount={async (account) => {
            const ids = new Set<string>([
              ...(characters.data?.characters ?? []).map((c) => c.id),
              ...readLocalChars().filter((c) => charBelongsToAccount(c, account)).map((c) => c.id),
            ]);
            for (const id of ids) {
              deleteLocalChar(id);
              try { await api.deleteCharacter({ id, sessionToken: account.sessionToken ?? "" }); } catch { /* lokal schon gelöscht */ }
            }
            deleteAccountRecord(account.id);
            clearSession();
            pendingAccountRef.current = "";
            pendingAccountIdRef.current = "";
            setCurrentAccount(null);
            void queryClient.invalidateQueries({ queryKey: ["characters"] });
            addToast(`Account „${account.username}“ und seine Charaktere wurden gelöscht.`, "#ffb74d");
          }}
          onPlay={(id, server) => {
            if (currentAccount) loadMutation.mutate({ id, account: currentAccount, server });
          }}
          onDelete={(id) => deleteMutation.mutate({ id, sessionToken: currentAccount?.sessionToken ?? "" })}
          onCreate={(server) => {
            pendingServerRef.current = server;
            setScreen("create");
          }}
        />
      )}

      {screen === "create" && (
        <CreateScreen
          name={draftName}
          nameError={nameError}
          gender={draftGender}
          skin={draftSkin}
          hair={draftHair}
          hairColor={draftHairColor}
          appearance={draftAppearance}
          onPreview={(yawDelta, distDelta) => {
            const eng = engineRef.current;
            if (!eng) return;
            eng.previewYaw += yawDelta;
            if (distDelta !== undefined) {
              eng.previewDist = Math.max(3.4, Math.min(8, eng.previewDist + distDelta));
            }
          }}
          faction={draftFaction}
          primary={draftPrimary}
          secondary={draftSecondary}
          onChange={updateDraft}
          onStart={createAndStart}
          onBack={() => setScreen("menu")}
        />
      )}

      {screen === "playing" && s && engine && (
        <>
          {/* HUD (Minimap, Menü-Button, Leisten) verschwindet komplett,
              sobald ein Panel, die Karte oder ein Dialog offen ist. */}
          {!IS_EDITOR_APP && !panel && !dialog && !editorActive && (
          <Hud
            s={s}
            engine={engine}
            clockLabel={clockLabel}
            activeQuest={activeQuest}
            activeStory={activeStory}
            minimapRef={minimapRef}
            panel={panel}
            setPanel={setPanel}
            chat={chat}
            chatOpen={chatOpen}
            setChatOpen={(v) => {
              chatOpenRef.current = v;
              setChatOpen(v);
              if (v) setChatUnread({});
            }}
            chatInput={chatInput}
            setChatInput={setChatInput}
            sendChat={sendChat}
            chatChannel={chatChannel}
            setChatChannel={selectChatChannel}
            chatUnread={chatUnread}
            sprint={sprint}
            setSprint={(v) => {
              setSprint(v);
              engine.setSprintToggle(v);
            }}
            minimapZoom={minimapZoom}
            onMinimapZoom={changeMinimapZoom}
            mouseActive={mouseActive}
            onSaveTutorial={() => void saveNow()}
            onLeaveGame={(logout) => void leaveGame(logout)}
            onResetCharacter={() => { if (engine.resetCharacter()) void saveNow(); }}
          />
          )}
          {/* Stufe 21: Besichtigungs-Banner (Maklerhaus) – Kauf/Abbruch
              bringt den Spieler sauber zurück zum Makler. */}
          {!IS_EDITOR_APP && viewing && !panel && !dialog && (() => {
            const here = engine.getMapData();
            const dist = Math.round(Math.hypot(viewing.x - here.x, viewing.z - here.z));
            const near = dist <= 25;
            return (
              <div
                className="plate absolute bottom-[168px] left-1/2 z-40 w-[min(94vw,560px)] -translate-x-1/2 rounded-xl px-3 py-2.5 sm:bottom-[184px]"
                role="region"
                aria-label={`Besichtigung: ${viewing.name}, ${viewing.price} Gold, ${dist} Meter entfernt`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="game-font text-sm font-bold text-[#ffe082]">
                    🔍 Besichtigung: {viewing.name}
                  </span>
                  <span className="text-xs font-bold text-[#cfe0d4]">
                    {viewing.price} Gold · {near ? "du bist da" : `${dist} m entfernt`} · dein Gold: {s.gold}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={viewingBusy}
                    aria-label={`${viewing.name} kaufen für ${viewing.price} Gold und zurück zum Maklerhaus`}
                    className="btn-gold min-h-11 flex-1 rounded-md px-3 text-sm font-bold disabled:opacity-50"
                    onClick={() => void buyViewing()}
                  >
                    {viewingBusy ? "Kauf läuft …" : `✅ Kaufen (${viewing.price} Gold)`}
                  </button>
                  {!near && (
                    <button
                      type="button"
                      aria-label={`Zu ${viewing.name} hinzoomen`}
                      className="btn-dark min-h-11 flex-1 rounded-md px-3 text-sm font-bold"
                      onClick={() => {
                        engine.clearModes();
                        engine.teleportTo(viewing.x, viewing.z, `Besichtigung: ${viewing.name}`);
                        setViewing({ ...viewing, teleported: true });
                      }}
                    >
                      🔍 Hinzoomen
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={viewingBusy}
                    aria-label="Nicht kaufen und zurück zum Maklerhaus teleportieren"
                    className="btn-dark min-h-11 flex-1 rounded-md px-3 text-sm font-bold disabled:opacity-50"
                    onClick={() =>
                      endViewing(true, `Besichtigung abgebrochen – Maklerin Freya hat dich zurück zum Maklerhaus gebracht. ${viewing.name} bleibt im Angebot.`)
                    }
                  >
                    ↩️ Nicht kaufen – zurück zum Makler
                  </button>
                  <button
                    type="button"
                    disabled={viewingBusy}
                    aria-label="Besichtigung beenden und hier bleiben"
                    className="btn-dark min-h-11 rounded-md px-3 text-sm disabled:opacity-50"
                    onClick={() => endViewing(false, "Besichtigung beendet – du bleibst hier. Das Angebot findest du weiter im Maklerhaus.")}
                  >
                    Hier bleiben
                  </button>
                </div>
              </div>
            );
          })()}
          {/* Fadenkreuz im Maus-Modus */}
          {!IS_EDITOR_APP && mouseActive && !panel && !dialog && !editorActive && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
              <div className="h-1.5 w-1.5 rounded-full bg-white/90 shadow-[0_0_6px_rgba(0,0,0,0.9)]" />
            </div>
          )}
          {/* Sichtbare Rückmeldung: Maus-Modus aktiv (Desktop) */}
          {!IS_EDITOR_APP && mouseActive && !panel && !dialog && !editorActive && (
            <div
              className="plate-soft pointer-events-none absolute left-3 top-[176px] z-30 hidden items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold text-[#a5d6a7] sm:flex"
              role="status"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#66bb6a] shadow-[0_0_8px_rgba(102,187,106,0.9)]" />
              Maus fixiert – Kamera folgt der Maus · F7 zum Lösen
            </div>
          )}
          {/* Hinweis, wenn der Cursor frei ist (Desktop) */}
          {!IS_EDITOR_APP && !mouseActive && !panel && !dialog && !editorActive && (
            <button
              type="button"
              className="plate-soft absolute left-3 top-[176px] z-30 hidden items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold text-[#ffe082] sm:flex"
              onClick={() => engine.requestMouseMode()}
            >
              <MousePointer2 size={13} />
              Klick ins Spiel, um die Maus zu fixieren · F7 = Cursor frei
            </button>
          )}
          {!IS_EDITOR_APP && panel === "barbier" && (
            <PreviewDragArea
              className="absolute left-0 top-0 z-[55] h-[36dvh] w-full cursor-grab touch-none active:cursor-grabbing sm:h-full sm:w-[calc(100%-460px)]"
              onPreview={(yawDelta, distDelta) => {
                engine.previewYaw += yawDelta;
                if (distDelta !== undefined) {
                  engine.previewDist = Math.max(3.4, Math.min(8, engine.previewDist + distDelta));
                }
              }}
            />
          )}
          {/* Stufe 34: Voll-Editor – oben Export/Import/Verlassen,
              links Werkzeuge/Pinsel/Palette, rechts Liste + Auswahl */}
          {editorActive && (
            <>
              {/* Editor v1.6.1: KEIN overflow-hidden/backdrop-blur hier –
                  beides klemmte die Dropdowns ein (fixed wurde relativ zur
                  Leiste + weggeschnitten, Klick änderte nur die Farbe). */}
              <div className="absolute inset-x-0 top-0 z-[80] flex h-[52px] items-center gap-1.5 whitespace-nowrap border-b border-[#8a743f]/70 bg-[#0d1214] px-2.5 shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
                <span className="game-font shrink-0 text-base font-bold text-[#ffe082]">🛠️ Welt-Editor v{EDITOR_VERSION_NUMMER}</span>
                {([["datei","Datei"],["ansicht","Ansicht"],["werkzeuge","Werkzeuge"],["layout","Layout"],["hilfe","Hilfe"]] as [string,string][]).map(([id,label]) => (
                  <div key={id} className="relative shrink-0" data-editor-menu={id}>
                    <button type="button" aria-haspopup="menu" aria-expanded={editorMenu===id} className={`min-h-9 rounded-lg px-3 text-sm font-bold ${editorMenu===id?"btn-gold":"btn-dark"}`}
                      onClick={() => setEditorMenu(editorMenu===id?null:id)}>{label} ▾</button>
                    {editorMenu===id && (
                      <div className="absolute left-0 top-[calc(100%+6px)] z-[95] max-h-[calc(100vh-70px)] w-[300px] overflow-y-auto whitespace-normal rounded-xl border border-[#c9a24b]/60 bg-[#101812] p-2 shadow-2xl" role="menu" aria-label={`Editor-Menü ${label}`}>
                        {id==="datei" && (<>
                          <button type="button" className="btn-dark mb-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold disabled:opacity-40" disabled={liveBusy} onClick={() => { setEditorMenu(null); void reloadLiveData(); }}>{liveBusy?"⏳ Live-Daten laden …":"🔄 Live-Daten neu laden"}</button>
                          <button type="button" className="btn-dark mb-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold" onClick={() => { setEditorMenu(null); if (window.confirm("Entwurf verwerfen und Live-Stand laden? Nicht veröffentlichte Änderungen gehen verloren.")) void engine.editorDiscardDraftAndReloadLive(); }}>🗑️ Entwurf verwerfen, Live laden</button>
                          <label className="btn-dark mb-1 flex min-h-10 w-full cursor-pointer items-center rounded-lg px-3 text-sm font-bold">📂 Import (JSON)
                            <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => {
                              const file=e.target.files?.[0]; e.target.value=""; setEditorMenu(null); if(!file) return;
                              void file.text().then((text)=>{ const res=engine.importEditorExport(text);
                                addToast(res.ok?`📂 Import fertig: ${res.applied} Objekte, ${res.terrain} Terrain, ${res.wege} Wege, ${res.kollision} Kollision.`:`⚠️ Import fehlgeschlagen: ${res.fehler[0]??"unbekannt"}`,res.ok?"#a5d6a7":"#ef9a9a"); });
                            }} /></label>
                          <button type="button" className="btn-dark mb-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold" onClick={() => { setEditorMenu(null); engine.downloadEditorExport(); }}>💾 Nur Export (Backup)</button>
                          <button type="button" className="btn-gold mb-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-black" onClick={() => { setEditorMenu(null); setPublishStatus(null); setPublishOpen(true); }}>🚀 Speichern &amp; Veröffentlichen</button>
                          <button type="button" className="btn-dark min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold" onClick={reloadEditorPage}>🔄 Editor neu starten</button>
                        </>)}
                        {id==="ansicht" && (<>
                          <button type="button" className="btn-dark mb-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold" onClick={() => engine.editorToggleColliders?.()}>🧱 Kollision {(editorInfo as any).showColliders===false?"aus":"an"}</button>
                          <button type="button" className="btn-dark min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold" onClick={() => setEditorPanelsOpen(v=>!v)}>{editorPanelsOpen?"Module ausblenden":"Module einblenden"}</button>
                          <div className="mt-2 px-1 text-[11px] leading-snug text-[#9db3a8]">Spiel: {GAME_VERSION}<br/>🌍 {weltOverridesInfoText(liveStand)}</div>
                        </>)}
                        {id==="werkzeuge" && (<>
                          <button type="button" className="btn-dark mb-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold" onClick={() => { setEditorMenu(null); setColliderFixVerwaisteLoeschen(false); setColliderFixDoppelteLoeschen(false); setColliderFixBericht(engine.editorAnalyzeColliderFix()); }}>🔧 Kollision automatisch reparieren</button>
                          <button type="button" className="btn-dark mb-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold disabled:opacity-40" disabled={!editorInfo.canUndo} onClick={() => engine.editorUndoAction()}>↩ Rückgängig</button>
                          <button type="button" className="btn-dark min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold disabled:opacity-40" disabled={!editorInfo.canRedo} onClick={() => engine.editorRedoAction()}>↪ Wiederholen</button>
                        </>)}
                        {id==="layout" && (<>
                          <div className="mb-2 text-[11px] font-black uppercase tracking-wider text-[#ffe082]">Layout-Preset</div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(Object.keys(EDITOR_PRESET_LABELS) as EditorLayoutPreset[]).map((name) => (
                              <button key={name} type="button" className={`min-h-9 rounded-lg px-2 text-xs font-bold ${editorLayout.preset===name?"btn-gold":"btn-dark"}`}
                                onClick={() => { editorLayout.applyPreset(name); setEditorPanelsOpen(true); }}>{EDITOR_PRESET_LABELS[name]}</button>
                            ))}
                          </div>
                          <div className="mb-1 mt-3 text-[11px] font-black uppercase tracking-wider text-[#ffe082]">Module anzeigen</div>
                          {([["werkzeuge","🛠️ Werkzeuge"],["bauen","📐 Bauen & Terrain"],["bearbeiten","🎨 Bearbeiten"],["objekte","📋 Objekte & Kollision"]] as [EditorPanelId,string][]).map(([pid,label2]) => (
                            <label key={pid} className="flex min-h-8 cursor-pointer items-center gap-2 text-xs font-bold">
                              <input type="checkbox" checked={!editorLayout.layout[pid].hidden}
                                onChange={(e) => { editorLayout.update(pid,{hidden:!e.target.checked}); if(e.target.checked) setEditorPanelsOpen(true); }} />
                              {label2}<span className="ml-auto text-[10px] font-normal text-[#9db3a8]">{editorLayout.layout[pid].dock==="left"?"links":editorLayout.layout[pid].dock==="right"?"rechts":"frei"}</span>
                            </label>
                          ))}
                          <p className="mt-2 text-[11px] leading-snug text-[#9db3a8]">Panels an Kopfzeile ziehen: Rand = andocken, Mitte = frei. Kanten = Größe. Layout wird gespeichert.</p>
                          <button type="button" className="btn-dark mt-2 min-h-9 w-full rounded-lg text-xs font-bold" onClick={() => { editorLayout.resetLayout(); setEditorPanelsOpen(true); }}>↺ Layout zurücksetzen</button>
                        </>)}
                        {id==="hilfe" && (
                          <button type="button" className="btn-dark min-h-10 w-full rounded-lg px-3 text-left text-sm font-bold" onClick={() => { setEditorMenu(null); setEditorHelpOpen(true); }}>❓ Editor-Hilfe öffnen</button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                <span className="min-w-0 flex-1 truncate text-xs font-bold text-[#cfe0d4]">
                  {editorInfo.objectCount.toLocaleString("de-DE")} Objekte · {editorInfo.changeCount} Änderungen{(editorInfo as any).draftSavedAt?` · 💾 Entwurf ${new Date((editorInfo as any).draftSavedAt).toLocaleTimeString("de-DE")}`:""}{editorInfo.selectedName?` · ${editorInfo.selectedName}`:""}
                </span>
                <button type="button" data-bauplan-button="kopfleiste" className="btn-gold min-h-9 shrink-0 rounded-lg px-4 text-sm font-black"
                  onClick={() => { setEditorMenu(null); setBauplanSeite(0); setBauplanOpen(true); }}>📐 Baupläne</button>
                  {engine.editorDungeonList().map(d=>(<button key={d.id} type="button" className="btn-dark min-h-10 rounded-lg px-2 text-xs font-bold" onClick={()=>engine.editorJumpToDungeon(d.id)}>🏰 {d.name}</button>))}
                <button type="button" className="btn-gold min-h-9 shrink-0 rounded-lg px-4 text-sm font-black"
                  onClick={() => { setPublishStatus(null); setPublishOpen(true); }}>🚀 Veröffentlichen</button>
              </div>

                {/* Editor v1.8.2: Bauplan-Fenster auf oberster Ebene + Portal an document.body – das Dock-Panel hat
                    overflow-hidden + backdrop-blur und wuerde ein fixed-Fenster
                    sonst auf Panelbreite quetschen/abschneiden (Ronnys Screenshot). */}
                {bauplanOpen && createPortal(
                  <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Bauplan-Katalog" data-bauplan-fenster="portal">
                    <div className="flex max-h-[92dvh] w-[min(1100px,94vw)] min-w-[min(900px,94vw)] flex-col rounded-2xl border border-[#c9a24b]/60 bg-[#101812] p-5 shadow-2xl">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="game-font text-xl font-black text-[#ffe082]">📐 Bauplan-Katalog</span>
                        <span className="text-xs text-[#9db3a8]">Vorschau wie im Spiel – erst nach Klick in die Welt wird gebaut.</span>
                        <button type="button" className="btn-dark ml-auto min-h-9 rounded-lg px-3 text-xs font-bold"
                          onClick={() => setBauplanOpen(false)}>✕ Schließen</button>
                      </div>
                      <input
                        type="search" value={bauplanSuche} placeholder="🔎 Bauplan suchen (z. B. Fischerhaus, Tanne, Brunnen) …"
                        className="mb-2 min-h-10 w-full rounded-lg border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8f0e8]"
                        onChange={(e) => { setBauplanSuche(e.target.value); setBauplanSeite(0); }}
                      />
                      <div className="mb-2 flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
                        {BAUPLAN_KATEGORIEN.map((kat) => (
                          <button key={kat} type="button"
                            className={`min-h-9 shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-bold ${bauplanKategorie === kat && !bauplanSuche.trim() ? "btn-gold" : "btn-dark"}`}
                            onClick={() => { setBauplanKategorie(kat); setBauplanSuche(""); setBauplanSeite(0); }}
                          >{kat}</button>
                        ))}
                      </div>
                      {(() => {
                        const gefiltert = BAUPLAENE.filter((plan) => bauplanSuche.trim()
                          ? `${plan.name} ${plan.kategorie} ${plan.beschreibung}`.toLowerCase().includes(bauplanSuche.trim().toLowerCase())
                          : plan.kategorie === bauplanKategorie);
                        const seiten = Math.max(1, Math.ceil(gefiltert.length / 4));
                        const seite = Math.min(bauplanSeite, seiten - 1);
                        return (<>
                      <div className="grid grid-cols-4 gap-3" data-bauplan-seite={seite}>
                        {gefiltert.slice(seite * 4, seite * 4 + 4)
                          .map((plan) => (
                            <button key={plan.id} type="button"
                              className={`overflow-hidden rounded-xl border text-left ${editorInfo.placeTyp === plan.id ? "border-[#ffd54f] bg-[#2a2410]" : "border-[#3a4a42] bg-black/50"}`}
                              onClick={() => { engine.setEditorPlaceTyp(plan.id); setBauplanOpen(false); }}
                            >
                              {bauplanThumbs[plan.id]
                                ? <img src={bauplanThumbs[plan.id]} alt={`Vorschau ${plan.name}`} className="h-44 w-full object-cover" />
                                : <div className="flex h-44 w-full items-center justify-center bg-[#87b5cc] text-xs font-bold text-[#234]">3D-Vorschau lädt …</div>}
                              <div className="p-2">
                                <div className="text-[13px] font-black text-[#ffe082]">{plan.name}</div>
                                <div className="text-[11px] font-bold text-[#cfe0d4]">{plan.groesse}</div>
                                <div className="text-[11px] leading-snug text-[#9db3a8]">{plan.beschreibung}</div>
                              </div>
                            </button>
                          ))}
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <button type="button" className="btn-dark min-h-10 rounded-lg px-4 text-sm font-black disabled:opacity-40"
                          disabled={seite <= 0} onClick={() => setBauplanSeite(seite - 1)}>← Zurück</button>
                        <span className="flex-1 text-center text-xs font-bold text-[#9db3a8]">Seite {seite + 1} von {seiten} · {gefiltert.length} Baupläne</span>
                        <button type="button" className="btn-gold min-h-10 rounded-lg px-4 text-sm font-black disabled:opacity-40"
                          disabled={seite >= seiten - 1} onClick={() => setBauplanSeite(seite + 1)}>Weiter →</button>
                      </div>
                      </>); })()}
                      <p className="mt-2 text-[11px] text-[#9db3a8]">
                        Nach der Wahl folgt ein halbtransparenter Bauplan (Ghost) der Maus: grün = frei, rot = Kollision/Wasser.
                        R drehen, +/− Größe, Klick setzt mit fester Kollision, Esc bricht ab.
                      </p>
                    </div>
                  </div>, document.body)}
              {editorHelpOpen && (
                <div className="absolute inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" onClick={() => setEditorHelpOpen(false)}>
                  <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#c9a24b]/50 bg-[#101812] p-5 text-[#e8dcc0]" onClick={(e)=>e.stopPropagation()}>
                    <div className="mb-3 text-xl font-black text-[#ffe082]">❓ Editor-Hilfe</div>
                    <ul className="space-y-2 text-sm leading-relaxed">
                      <li><b>Layout (Editor v1.5):</b> Jedes Modul (Werkzeuge/Bauen/Bearbeiten/Objekte) an der Kopfzeile ziehen – linker/rechter Rand dockt an, Mitte schwebt frei. Kanten unten/rechts ziehen die Größe, ▾ klappt ein, ✕ blendet aus. Oben „🧩 Layout“: Presets Standard/Mapping/Kollision/Bauen, Module ein-/ausblenden, Reset. Dein Layout wird gespeichert.</li>
                      <li><b>Fliegen:</b> WASD · <b>Leertaste hoch</b> · <b>Strg runter</b> (C geht auch) · Shift schnell · rechte Maustaste umsehen · Mausrad Zoom rein/raus · Numpad +/− Kamera-Tempo ({editorInfo.speed} m/s)</li>
                      <li><b>Objekte:</b> anklicken, linke Maustaste gedrückt halten und schieben. R drehen, +/− Größe, Entf löschen, Strg+D duplizieren.</li>
                      <li><b>Kollision ({EDITOR_VERSION}):</b> 🧱-Knopf oben zeigt Kollisions-Boxen/Zylinder (rot = gehört zu Objekt, orange = Auswahl, gelb = aktiv, hellorange = verwaist). Werkzeug <b>🧱 Kollision (7)</b> wählen, dann Collider anklicken und ziehen, R drehen, +/− Größe, Bild↑/↓ Höhe, Entf löschen, Strg+D duplizieren. Maße auch links im Kollision-Panel per Regler.</li>
                      <li><b>Verankerung:</b> Haus-/Mauer-/Tor-Collider wandern beim Schieben/Drehen/Skalieren des Objekts mit. Feinjustierung bleibt relativ zum Objekt, „Kollision ans Objekt zurücksetzen“ stellt den Standard wieder her.</li>
                      <li><b>Verwaiste Kollision:</b> rechts Liste öffnen, anspringen, per Häkchen mehrere auswählen und löschen. Neue Box-/Zylinder-Collider über die Palette setzen.</li>
                      <li><b>🔧 Kollision automatisch reparieren ({EDITOR_VERSION}):</b> oben in der Leiste. Zeigt erst einen Bericht (falsch sitzend / fehlend / verwaist / doppelt), löscht nur mit Häkchen und ist ein einziger Undo-Schritt (Strg+Z).</li>
                      <li><b>🖼️ Eigene Texturen ({EDITOR_VERSION}):</b> Links Bild importieren (PNG/JPG/WebP, max. 900 KB – wird verkleinert gespeichert), in der Bibliothek wählen, Wiederholung/Drehung einstellen, dann „Auf Auswahl“ (Haus/Mauer/Objekt) oder „Auf Boden“ (runder Bereich um Auswahl/Kamera, Radius einstellbar). Entfernen geht jederzeit, Export/Veröffentlichen nimmt Texturen mit.</li>
                      <li><b>🔷 Polygon-Editor (Taste 8):</b> Objekt auswählen (Baum/Felsen/Haus), Werkzeug Polygon: türkise Eckpunkte ziehen oder links Regler für Streckung/Neigung/Verdrehung/Wölbung. „Als eigenen Bauplan speichern“ merkt sich Form + Textur.</li>
                      <li><b>Stufe 44 im Editor:</b> Bauplan-Katalog, Kategorie „Stufe 44“: Basarstand, Auktionshaus, große Gildenhalle, Fährsteg, Kapitän/Wirtin/Basar-Händler, Reitrennen-Ring, Schildtafel, Brunnen mit Wasser.</li>
                      <li><b>Versionen:</b> Editor {EDITOR_VERSION} ist unabhängig vom Spiel ({GAME_VERSION}). Der Editor holt nur Live-Weltdaten und veröffentlicht nur welt-overrides.json zurück – kein Login, keine Cloud.</li>
                      <li><b>Terrain:</b> Werkzeug Terrain wählen, Pinsel malen. <b>Setzen:</b> 📐 Bauplan-Katalog öffnen, Haus/Baum/Felsen mit 3D-Vorschau wählen, Ghost folgt der Maus (grün = frei, rot = Kollision/Wasser), R drehen, +/− Größe, Klick setzt, Esc bricht ab.</li>
                      <li><b>Fertig?</b> 🚀 Speichern &amp; Veröffentlichen – Backup-Datei + Welt direkt für alle live.</li>
                    </ul>
                    <button type="button" className="btn-gold mt-4 min-h-11 w-full rounded-lg font-black" onClick={() => setEditorHelpSettingsOpen(!editorHelpSettingsOpen)}>⚙️ Einstellungen – Steuerung anpassen</button>
                    {editorHelpSettingsOpen && (
                      <div className="mt-3 rounded-xl border border-[#c9a24b]/50 bg-black/50 p-3 text-sm leading-relaxed">
                        <label className="block font-bold">Kamera-Tempo: {editorInfo.speed} m/s
                          <input type="range" min={4} max={160} step={1} className="w-full" value={editorInfo.speed} onChange={(ev) => engine.setEditorSpeed(Number(ev.target.value))} />
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button type="button" className="btn-dark min-h-10 rounded-lg font-bold" onClick={() => engine.setEditorSpeed(Math.max(4, editorInfo.speed * 0.8))}>Numpad − langsamer</button>
                          <button type="button" className="btn-dark min-h-10 rounded-lg font-bold" onClick={() => engine.setEditorSpeed(Math.min(160, editorInfo.speed * 1.25))}>Numpad + schneller</button>
                        </div>
                        <p className="mt-2 text-[#9db3a8]">Mausrad: rein-/rauszoomen · WASD fliegen · Leertaste hoch · Strg runter · Shift schnell · rechte Maus umsehen · F anspringen · 7 Kollision-Werkzeug · R drehen · Entf löschen · Strg+D duplizieren · Strg+Z rückgängig.</p>
                      </div>
                    )}
                    <button type="button" className="btn-dark mt-2 min-h-11 w-full rounded-lg font-black" onClick={() => setEditorHelpOpen(false)}>Schließen</button>
                  </div>
                </div>
              )}
              {/* Editor v1.5: Dock-Spalten + freie Ebene. Gedockte Module
                  stehen in eigenen Spalten zwischen Kopf- (52px) und
                  Statusleiste (34px) – nichts lappt mehr übereinander. */}
              <div className={`pointer-events-none absolute inset-x-0 bottom-[34px] top-[52px] z-[70] ${editorPanelsOpen ? "flex" : "hidden"} items-stretch justify-between gap-2 p-2`}>
                <div id="editor-dock-left" className="flex min-h-0 max-w-[46vw] flex-col items-start gap-2 overflow-y-auto overscroll-contain pr-0.5" />
                <div id="editor-dock-right" className="flex min-h-0 max-w-[46vw] flex-col items-end gap-2 overflow-y-auto overscroll-contain pl-0.5" />
              </div>
              <div id="editor-dock-float" className={`pointer-events-none absolute inset-0 z-[75] ${editorPanelsOpen ? "" : "hidden"}`} />
              {/* Modul: Werkzeuge */}
              <EditorDockPanel id="werkzeuge" title="Werkzeuge" icon="🛠️" layout={editorLayout.layout.werkzeuge} onChange={(patch) => editorLayout.update("werkzeuge", patch)}>
                <div className="text-[11px] font-bold text-[#9db3a8]">Werkzeug wählen – Tasten 1–8 gehen auch.</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {([
                    ["auswahl", "🖱️ Auswahl"], ["verschieben", "✋ Schieben"],
                    ["drehen", "🔄 Drehen"], ["skalieren", "↔️ Größe"],
                    ["terrain", "⛰️ Terrain"], ["setzen", "➕ Setzen"],
                    ["kollision", "🧱 Kollision"], ["polygon", "🔷 Polygon"],
                  ] as const).map(([tool, label]) => (
                    <button
                      key={tool}
                      type="button"
                      className={`min-h-10 rounded-lg px-2 text-xs font-bold ${editorInfo.tool === tool ? "btn-gold" : "btn-dark"}`}
                      onClick={() => engine.setEditorTool(tool)}
                    >{label}</button>
                  ))}
                </div>
                <button type="button" className={`min-h-11 rounded-lg px-2 text-sm font-black ${editorInfo.tool === "setzen" && editorInfo.placeTyp === "weg" ? "btn-gold" : "btn-dark"}`}
                  onClick={() => engine.setEditorPlaceTyp("weg")}>🛣️ Wege platzieren</button>
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={editorInfo.snap}
                    onChange={(e) => engine.setEditorSnap(e.target.checked, editorInfo.snapSize)}
                  />
                  Raster fangen (Snap)
                  <select
                    className="ml-auto rounded bg-[#1c2620] px-1 py-1 text-xs"
                    value={editorInfo.snapSize}
                    onChange={(e) => engine.setEditorSnap(editorInfo.snap, Number(e.target.value))}
                  >
                    <option value={0.5}>0,5 m</option>
                    <option value={1}>1 m</option>
                    <option value={2}>2 m</option>
                    <option value={5}>5 m</option>
                  </select>
                </label>

              </EditorDockPanel>
              {/* Modul: Bauen & Terrain */}
              <EditorDockPanel id="bauen" title="Bauen" icon="📐" layout={editorLayout.layout.bauen} onChange={(patch) => editorLayout.update("bauen", patch)}>
                <div className="text-[11px] font-black uppercase tracking-wider text-[#ffe082]">⛰️ Terrain-Pinsel</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    ["heben", "⬆ Heben"], ["senken", "⬇ Senken"], ["glaetten", "〰 Glätten"],
                    ["abflachen", "▬ Flach"], ["berg", "🏔 Berg"], ["tal", "🕳 Tal"],
                  ] as const).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      className={`min-h-9 rounded-lg px-1 text-[11px] font-bold ${editorInfo.tool === "terrain" && editorInfo.brushMode === mode ? "btn-gold" : "btn-dark"}`}
                      onClick={() => { engine.setEditorTool("terrain"); engine.setEditorBrush(mode, editorInfo.brushSize, editorInfo.brushStrength); }}
                    >{label}</button>
                  ))}
                </div>
                <label className="text-xs font-bold">
                  Pinselgröße: {editorInfo.brushSize} m
                  <input
                    type="range" min={3} max={90} step={1} value={editorInfo.brushSize}
                    className="w-full"
                    onChange={(e) => engine.setEditorBrush(editorInfo.brushMode, Number(e.target.value), editorInfo.brushStrength)}
                  />
                </label>
                <label className="text-xs font-bold">
                  Stärke: {editorInfo.brushStrength.toFixed(1)}
                  <input
                    type="range" min={0.2} max={8} step={0.2} value={editorInfo.brushStrength}
                    className="w-full"
                    onChange={(e) => engine.setEditorBrush(editorInfo.brushMode, editorInfo.brushSize, Number(e.target.value))}
                  />
                </label>
                <p className="text-[11px] leading-snug text-[#9db3a8]">
                  Terrain-Werkzeug wählen, dann mit gedrückter linker Maustaste über das Gelände malen. „Flach“ ebnet auf die Höhe des ersten Klicks.
                </p>

                <div className="mt-1 text-[11px] font-black uppercase tracking-wider text-[#ffe082]">Neu setzen (Bauplan-Katalog)</div>
                <p className="text-[11px] leading-snug text-[#9db3a8]">Baupläne oben in der Kopfleiste: <b className="text-[#ffe082]">📐 Baupläne</b> öffnet das große Fenster.</p>
                {(() => {
                  const plan = bauplanFuerPaletteTyp(editorInfo.placeTyp);
                  return plan && editorInfo.tool === "setzen" ? (
                    <div className={`rounded-lg border p-2 text-[11px] leading-snug ${editorInfo.ghostFrei ? "border-[#66bb6a]/60 bg-[#1b2e1b]/80" : "border-[#ef5350]/70 bg-[#2e1b1b]/80"}`}>
                      <b className="text-[#ffe082]">{plan.name}</b> · {plan.groesse}<br />
                      {editorInfo.ghostFrei ? "🟢 Platz frei – klicken zum Setzen." : "🔴 Da steht schon was / Wasser – trotzdem setzen geht per Klick."}<br />
                      <span className="text-[#9db3a8]">Ghost folgt der Maus · R drehen · +/− Größe · Esc abbrechen</span>
                    </div>
                  ) : null;
                })()}
                <div className="mt-1 text-[11px] font-black uppercase tracking-wider text-[#ffe082]">🛣️ Wege</div>
                <button type="button" className={`min-h-11 rounded-lg px-2 text-sm font-black ${editorInfo.tool === "setzen" && editorInfo.placeTyp === "weg" ? "btn-gold" : "btn-dark"}`}
                  onClick={() => engine.setEditorPlaceTyp("weg")}>🛣️ Neuen Weg platzieren</button>
                <label className="text-xs font-bold">Wegbreite: {editorInfo.roadDraftWidth} m
                  <input type="range" min={1.5} max={16} step={0.5} value={editorInfo.roadDraftWidth} className="w-full"
                    onChange={(e) => engine.editorSetRoadDraft(Number(e.target.value), editorInfo.roadDraftPaved)} />
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" className={`min-h-9 rounded-lg text-xs font-bold ${!editorInfo.roadDraftPaved ? "btn-gold" : "btn-dark"}`}
                    onClick={() => engine.editorSetRoadDraft(editorInfo.roadDraftWidth, false)}>🌱 Erdweg</button>
                  <button type="button" className={`min-h-9 rounded-lg text-xs font-bold ${editorInfo.roadDraftPaved ? "btn-gold" : "btn-dark"}`}
                    onClick={() => engine.editorSetRoadDraft(editorInfo.roadDraftWidth, true)}>🧱 Pflaster</button>
                </div>
                <p className="text-[11px] leading-snug text-[#9db3a8]">Punkte in der Welt klicken (Polylinie), dann „Weg fertig“ oder Enter. Esc bricht ab.</p>
                {editorInfo.roadDraftPoints > 0 && (
                  <div className="flex gap-1.5">
                    <button type="button" className="btn-gold min-h-10 flex-1 rounded-lg text-xs font-black" onClick={() => engine.editorFinishRoad()}>
                      ✓ Weg fertig ({editorInfo.roadDraftPoints} Punkte)
                    </button>
                    <button type="button" className="btn-dark min-h-10 rounded-lg px-2 text-xs font-bold" onClick={() => engine.editorCancelDraft()}>
                      Abbrechen
                    </button>
                  </div>
                )}
                <p className="text-[11px] leading-snug text-[#9db3a8]">
                  Bauplan im Katalog wählen, Ghost in der Welt positionieren und klicken. Weg: mehrere Punkte klicken, dann „Weg fertig“ oder Enter.
                  Box-/Zylinder-Collider sind eigenständige Kollision ohne Objekt.
                </p>


              </EditorDockPanel>
              {/* Modul: Bearbeiten (Texturen, Polygon, Kollision, Auswahl) */}
              <EditorDockPanel id="bearbeiten" title="Bearbeiten" icon="🎨" layout={editorLayout.layout.bearbeiten} onChange={(patch) => editorLayout.update("bearbeiten", patch)}>
                {/* Editor v1.4: eigene Texturen */}
                <div className="text-[11px] font-black uppercase tracking-wider text-[#ffe082]">🖼️ Eigene Texturen</div>
                <label className="btn-dark flex min-h-10 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-bold">
                  📁 Bild importieren …
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]; e.target.value = "";
                      if (!file) return;
                      const img = new Image();
                      const url = URL.createObjectURL(file);
                      img.onload = () => {
                        // Verkleinern auf max. 1024 px + JPEG, damit Export klein bleibt
                        const skala = Math.min(1, 1024 / Math.max(img.width, img.height));
                        const canvas = document.createElement("canvas");
                        canvas.width = Math.max(1, Math.round(img.width * skala));
                        canvas.height = Math.max(1, Math.round(img.height * skala));
                        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
                        URL.revokeObjectURL(url);
                        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
                        const res = engine.editorTexturImport(file.name.replace(/\.[^.]+$/, ""), dataUrl, canvas.width, canvas.height);
                        setTexturStatus(res.message);
                        if (res.ok && res.id) setTexturAktivId(res.id);
                      };
                      img.onerror = () => setTexturStatus("Bild konnte nicht gelesen werden.");
                      img.src = url;
                    }} />
                </label>
                {texturStatus && <p className="text-[11px] leading-snug text-[#ffe082]">{texturStatus}</p>}
                {editorInfo.texturen.length > 0 && (
                  <div className="grid grid-cols-3 gap-1.5">
                    {editorInfo.texturen.map((t) => (
                      <button key={t.id} type="button" title={`${t.name} (${t.breite}×${t.hoehe})`}
                        className={`overflow-hidden rounded-lg border ${texturAktivId === t.id ? "border-[#ffd54f]" : "border-[#3a4a42]"}`}
                        onClick={() => setTexturAktivId(t.id)}>
                        <img src={t.dataUrl} alt={t.name} className="h-12 w-full object-cover" />
                        <span className="block truncate px-1 text-[10px] font-bold">{t.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                <label className="text-xs font-bold">Wiederholung: {texturWiederholung}×
                  <input type="range" min={0.5} max={16} step={0.5} value={texturWiederholung} className="w-full"
                    onChange={(e) => setTexturWiederholung(Number(e.target.value))} />
                </label>
                <label className="text-xs font-bold">Drehung: {texturDrehung}°
                  <input type="range" min={0} max={360} step={15} value={texturDrehung} className="w-full"
                    onChange={(e) => setTexturDrehung(Number(e.target.value))} />
                </label>
                <label className="text-xs font-bold">Boden-Radius: {bodenRadius} m
                  <input type="range" min={2} max={40} step={1} value={bodenRadius} className="w-full"
                    onChange={(e) => setBodenRadius(Number(e.target.value))} />
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" className="btn-gold min-h-10 rounded-lg text-xs font-black" disabled={!texturAktivId}
                    onClick={() => engine.editorTexturAufAuswahl({ texturId: texturAktivId, wiederholung: texturWiederholung, drehungGrad: texturDrehung, ziel: "objekt" })}>
                    Auf Auswahl</button>
                  <button type="button" className="btn-gold min-h-10 rounded-lg text-xs font-black" disabled={!texturAktivId}
                    onClick={() => engine.editorBodenTexturSetzen({ texturId: texturAktivId, wiederholung: texturWiederholung, drehungGrad: texturDrehung, ziel: "boden", radius: bodenRadius })}>
                    Auf Boden</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                    onClick={() => engine.editorTexturAufAuswahl(null)}>Textur von Auswahl weg</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                    onClick={() => engine.editorBodenTexturenEntfernen()}>Boden-Texturen weg ({editorInfo.bodenPatches})</button>
                </div>
                {texturAktivId && (
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                    onClick={() => { engine.editorTexturLoeschen(texturAktivId); setTexturAktivId(""); }}>
                    🗑️ Gewählte Textur aus Bibliothek löschen</button>
                )}

                {/* Editor v1.4: Polygon-Editor */}
                <div className="mt-1 text-[11px] font-black uppercase tracking-wider text-[#ffe082]">🔷 Polygon-Editor (8)</div>
                <p className="text-[11px] leading-snug text-[#9db3a8]">
                  Objekt auswählen, Werkzeug 🔷 Polygon: türkise Eckpunkte ziehen. Oder Regler:
                </p>
                {([
                  ["streckX", "Breite strecken", 0.2, 3, 0.05],
                  ["streckY", "Höhe strecken", 0.2, 3, 0.05],
                  ["streckZ", "Tiefe strecken", 0.2, 3, 0.05],
                  ["neigungX", "Neigung seitlich", -1, 1, 0.05],
                  ["neigungZ", "Neigung vor/zurück", -1, 1, 0.05],
                  ["verdrehungGrad", "Verdrehung °", -180, 180, 5],
                  ["woelbung", "Wölbung", -0.9, 2, 0.05],
                ] as const).map(([feld, label, min, max, step]) => (
                  <label key={feld} className="text-xs font-bold">
                    {label}: {Number(editorInfo.selectedPolygon[feld]).toFixed(2)}
                    <input type="range" min={min} max={max} step={step} className="w-full"
                      value={editorInfo.selectedPolygon[feld]}
                      onChange={(e) => engine.editorPolygonSetzen({ [feld]: Number(e.target.value) })} />
                  </label>
                ))}
                <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                  onClick={() => engine.editorPolygonZuruecksetzen()}>↩ Form zurücksetzen</button>
                <div className="flex gap-1.5">
                  <input type="text" value={eigenName} placeholder="Name eigener Bauplan"
                    className="min-h-10 min-w-0 flex-1 rounded-lg border border-[#3a4a42] bg-black/60 px-2 text-xs"
                    onChange={(e) => setEigenName(e.target.value)} />
                  <button type="button" className="btn-gold min-h-10 rounded-lg px-2 text-xs font-black"
                    onClick={() => { const r = engine.editorEigenBauplanSpeichern(eigenName || "Eigener Bauplan"); setTexturStatus(r.message); }}>
                    📐 Speichern</button>
                </div>
                {editorInfo.eigenBauplaene.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold text-[#9db3a8]">Eigene Baupläne (Klick = an Kamera setzen):</span>
                    {editorInfo.eigenBauplaene.map((e) => (
                      <button key={e.id} type="button" className="btn-dark min-h-9 rounded-lg px-2 text-left text-[11px] font-bold"
                        onClick={() => engine.editorEigenBauplanSetzen(e.id)}>📐 {e.name}</button>
                    ))}
                  </div>
                )}

                {/* Stufe 41: Kollision-Panel (Maße, Besitzer, Aktionen) */}
                <div className="mt-1 text-[11px] font-black uppercase tracking-wider text-[#ffe082]">
                  🧱 Kollision{editorInfo.selectedCollider ? ` · ${editorInfo.selectedCollider.kind === "box" ? "Box" : "Zylinder"}` : ""}
                </div>
                <div className="mb-1 grid grid-cols-2 gap-1.5">
                  <button type="button" className="btn-gold min-h-10 rounded-lg text-[11px] font-black" onClick={() => engine.editorCreateCollider("box")}>➕ Box-Kollision erstellen</button>
                  <button type="button" className="btn-gold min-h-10 rounded-lg text-[11px] font-black" onClick={() => engine.editorCreateCollider("circle")}>➕ Zylinder-Kollision erstellen</button>
                </div>
                <p className="mb-1 text-[11px] leading-snug text-[#9db3a8]">Neue Kollision erscheint vor der Kamera und ist sofort ausgewählt: ziehen, R drehen, Länge/Breite/Höhe unten per Slider oder Zahl, Entf löschen, Strg+D duplizieren.</p>
                {editorInfo.selectedCollider ? (
                  <div className="rounded-lg border border-[#c9a24b]/50 bg-black/50 p-2 text-[11px] leading-relaxed">
                    <div className="font-black text-[#ffe082]">
                      {editorInfo.selectedCollider.kind === "box" ? "Box-Collider" : "Zylinder-Collider"}
                      {editorInfo.selectedCollider.verwaist ? " · verwaist (kein Besitzer)" : ""}
                      {editorInfo.selectedCollider.neu ? " · neu gesetzt" : ""}
                      {editorInfo.selectedCollider.auto ? " · automatisch ergänzt" : ""}
                      {editorInfo.selectedCollider.geaendert ? " · geändert ●" : ""}
                    </div>
                    <div className="text-[#9db3a8]">
                      {editorInfo.selectedCollider.besitzerName
                        ? `Besitzer: ${editorInfo.selectedCollider.besitzerName} – wandert mit dem Objekt, Feinjustierung bleibt relativ.`
                        : "Eigenständig/verwaist – steht für sich, Export nimmt ihn mit."}
                      <br />{editorInfo.selectedCollider.id}
                      {editorInfo.selectedColliderActive
                        ? " · aktiv (Ziehen/R/+/−/Entf wirken auf den Collider)"
                        : " · „Collider bearbeiten“ aktiviert Ziehen/R/+/−/Entf"}
                    </div>
                    {editorInfo.selectedObjectColliders.length > 1 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {editorInfo.selectedObjectColliders.map((col, i) => (
                          <button
                            key={col.id}
                            type="button"
                            className={`min-h-8 rounded-lg px-2 text-[11px] font-bold ${editorInfo.selectedCollider?.id === col.id ? "btn-gold" : "btn-dark"}`}
                            onClick={() => engine.editorSelectCollider(col.id, { tool: true })}
                            title={col.id}
                          >{i + 1}. {col.kind === "box" ? "Box" : "Zylinder"}{col.geaendert ? " ●" : ""}</button>
                        ))}
                      </div>
                    )}
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      {([["x", "X"], ["z", "Z"]] as const).map(([field, label]) => (
                        <label key={field} className="font-bold">
                          {label} (m)
                          <input
                            type="number" step={0.5}
                            defaultValue={editorInfo.selectedCollider![field] ?? 1}
                            key={`${editorInfo.selectedCollider!.id}-${field}-${editorInfo.selectedCollider![field]}`}
                            className="w-full rounded bg-[#1c2620] px-1 py-1 text-xs"
                            onBlur={(e) => {
                              const v = Number(e.target.value);
                              if (Number.isFinite(v)) engine.editorSetSelectedCollider({ [field]: v });
                            }}
                          />
                        </label>
                      ))}
                    </div>
                    {editorInfo.selectedCollider.kind === "box" && (
                      <>
                        <label className="mt-1 block font-bold">
                          Breite: {editorInfo.selectedCollider.breite} m
                          <input type="range" min={0.2} max={30} step={0.1} className="w-full"
                            value={editorInfo.selectedCollider.breite ?? 1}
                            onChange={(e) => engine.editorSetSelectedCollider({ breite: Number(e.target.value) })} />
                        </label>
                        <label className="block font-bold">
                          Länge: {editorInfo.selectedCollider.tiefe} m
                          <input type="range" min={0.2} max={30} step={0.1} className="w-full"
                            value={editorInfo.selectedCollider.tiefe ?? 1}
                            onChange={(e) => engine.editorSetSelectedCollider({ tiefe: Number(e.target.value) })} />
                        </label>
                        <div className="grid grid-cols-3 gap-1">
                          {([["breite","Breite"],["tiefe","Länge"],["hoehe","Höhe"]] as const).map(([field,label]) => (
                            <label key={field} className="font-bold">{label} (m)
                              <input type="number" min={0.2} max={60} step={0.1} className="w-full rounded bg-[#1c2620] px-1 py-1 text-xs"
                                defaultValue={editorInfo.selectedCollider![field] ?? 1} key={`${editorInfo.selectedCollider!.id}-${field}-${editorInfo.selectedCollider![field]}`}
                                onBlur={(ev) => { const v = Number(ev.target.value); if (Number.isFinite(v) && v > 0) engine.editorSetSelectedCollider({ [field]: v }); }} />
                            </label>
                          ))}
                        </div>
                        <label className="block font-bold">
                          Rotation: {editorInfo.selectedCollider.rotationDeg}°
                          <input type="range" min={-180} max={180} step={1} className="w-full"
                            value={Math.max(-180, Math.min(180, editorInfo.selectedCollider.rotationDeg))}
                            onChange={(e) => engine.editorSetSelectedCollider({ rotationDeg: Number(e.target.value) })} />
                        </label>
                      </>
                    )}
                    {editorInfo.selectedCollider.kind === "circle" && (
                      <label className="mt-1 block font-bold">
                        Radius: {editorInfo.selectedCollider.radius} m
                        <input type="range" min={0.1} max={20} step={0.1} className="w-full"
                          value={editorInfo.selectedCollider.radius ?? 1}
                          onChange={(e) => engine.editorSetSelectedCollider({ radius: Number(e.target.value) })} />
                      </label>
                    )}
                    {editorInfo.selectedCollider.kind === "circle" && (
                      <div className="grid grid-cols-2 gap-1">
                        {([["radius","Radius"],["hoehe","Höhe"]] as const).map(([field,label]) => (
                          <label key={field} className="font-bold">{label} (m)
                            <input type="number" min={0.1} max={60} step={0.1} className="w-full rounded bg-[#1c2620] px-1 py-1 text-xs"
                              defaultValue={editorInfo.selectedCollider![field] ?? 1} key={`${editorInfo.selectedCollider!.id}-${field}-${editorInfo.selectedCollider![field]}`}
                              onBlur={(ev) => { const v = Number(ev.target.value); if (Number.isFinite(v) && v > 0) engine.editorSetSelectedCollider({ [field]: v }); }} />
                          </label>
                        ))}
                      </div>
                    )}
                    <label className="block font-bold">
                      Höhe: {editorInfo.selectedCollider.hoehe} m
                      <input type="range" min={0.2} max={20} step={0.1} className="w-full"
                        value={editorInfo.selectedCollider.hoehe}
                        onChange={(e) => engine.editorSetSelectedCollider({ hoehe: Number(e.target.value) })} />
                    </label>
                    <div className="mt-1 grid grid-cols-2 gap-1.5">
                      <button type="button" className="btn-gold min-h-9 rounded-lg text-[11px] font-black"
                        onClick={() => editorInfo.selectedCollider && engine.editorSelectCollider(editorInfo.selectedCollider.id, { tool: true })}>
                        🧱 Collider bearbeiten
                      </button>
                      <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                        onClick={() => editorInfo.selectedCollider && engine.editorJumpToCollider(editorInfo.selectedCollider.id)}>
                        🎯 Anspringen
                      </button>
                      <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40"
                        disabled={!editorInfo.selectedCollider.besitzerId}
                        onClick={() => engine.editorResetSelectedCollider()}>
                        ↩ Kollision ans Objekt zurücksetzen
                      </button>
                      <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                        onClick={() => engine.editorDuplicateSelectedColliders()}>
                        ⧉ Collider duplizieren
                      </button>
                      <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                        onClick={() => engine.editorRotateSelectedCollider(1)}>
                        ↻ Drehen (R)
                      </button>
                      <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold"
                        onClick={() => engine.editorDeleteSelectedColliders()}>
                        🗑 Collider löschen (Entf)
                      </button>
                    </div>
                    <p className="mt-1 text-[#9db3a8]">
                      Ziehen im Kollision-Werkzeug (7), Shift+Klick = mehrere.
                      Gelöschte Collider bleiben nach Export/Veröffentlichen gelöscht.
                    </p>
                  </div>
                ) : (
                  <p className="rounded-lg border border-[#3a4a42] bg-black/50 p-2 text-[11px] leading-snug text-[#9db3a8]">
                    Kein Collider ausgewählt. Objekt anklicken (zeigt seine Kollision)
                    oder Werkzeug <b>🧱 Kollision (7)</b> wählen und eine rote/hellorange
                    Box bzw. einen Zylinder anklicken. Verwaiste stehen rechts in der Liste.
                  </p>
                )}

                <div className="mt-1 text-[11px] font-black uppercase tracking-wider text-[#ffe082]">Auswahl bearbeiten</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorRotateSelected(-1)}>↺ Drehen</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorRotateSelected(1)}>↻ Drehen</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorDuplicateSelected()}>⧉ Kopie</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorScaleSelected(1.15)}>＋ Größer</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorScaleSelected(1 / 1.15)}>－ Kleiner</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorDeleteSelected()}>🗑 Löschen</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorHeightSelected(0.5)}>⬆ Höhe</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorHeightSelected(-0.5)}>⬇ Höhe</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={!editorInfo.selectedId} onClick={() => editorInfo.selectedId && engine.editorJumpTo(editorInfo.selectedId)}>🎯 Anspringen</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold disabled:opacity-40" disabled={editorInfo.selectedCount === 0} onClick={() => engine.editorCopySelected()} title="Auswahl/Dorf kopieren (Strg+C) – inkl. NPC-Spawns, Quests, Wege, Kollision">⧉ Kopieren</button>
                  <button type="button" className="btn-dark min-h-9 rounded-lg text-[11px] font-bold" onClick={() => engine.editorPasteClipboard()} title="Kopiertes an Kamera-Position einsetzen (Strg+V)">📋 Einfügen</button>
                </div>
                {editorInfo.selected && (
                  <div className="rounded-lg border border-[#3a4a42] bg-black/50 p-2 text-[11px] leading-relaxed">
                    <div className="font-black text-[#ffe082]">{editorInfo.selected.name}</div>
                    <div className="text-[#9db3a8]">{editorInfo.selected.typ} · {editorInfo.selected.id}</div>
                    <div className="mt-1 grid grid-cols-4 gap-1">
                      {(["x", "z", "rotDeg", "scale"] as const).map((field) => (
                        <label key={field} className="font-bold">
                          {field === "rotDeg" ? "Dreh°" : field === "scale" ? "Größe" : field.toUpperCase()}
                          <input
                            type="number"
                            step={field === "scale" ? 0.1 : 1}
                            defaultValue={editorInfo.selected![field]}
                            key={`${editorInfo.selected!.id}-${field}-${editorInfo.selected![field]}`}
                            className="w-full rounded bg-[#1c2620] px-1 py-1 text-xs"
                            onBlur={(e) => {
                              const v = Number(e.target.value);
                              if (!Number.isFinite(v)) return;
                              engine.editorSetSelectedTransform({ [field]: v });
                            }}
                          />
                        </label>
                      ))}
                    </div>
                    {editorInfo.selected.radius !== null && (
                      <label className="mt-1 block font-bold">
                        Radius: {editorInfo.selected.radius} m
                        <input
                          type="range" min={2} max={160} step={1} value={editorInfo.selected.radius}
                          className="w-full"
                          onChange={(e) => engine.editorSetSelectedRadius(Number(e.target.value))}
                        />
                      </label>
                    )}
                    {editorInfo.selected.isRoad && (
                      <div className="mt-1">
                        <label className="block font-bold">
                          Wegbreite: {editorInfo.selected.roadWidth} m · {editorInfo.selected.roadPoints} Wegpunkte
                          <input
                            type="range" min={1.5} max={16} step={0.5} value={editorInfo.selected.roadWidth ?? 4.5}
                            className="w-full"
                            onChange={(e) => engine.editorSetRoadWidth(Number(e.target.value))}
                          />
                        </label>
                        <div className="mt-1 flex gap-1.5">
                          <button type="button" className="btn-dark min-h-8 flex-1 rounded-lg text-[11px] font-bold" onClick={() => engine.editorAddWaypoint()}>＋ Wegpunkt</button>
                          <button type="button" className="btn-dark min-h-8 flex-1 rounded-lg text-[11px] font-bold" onClick={() => engine.editorDeleteWaypoint()}>－ Wegpunkt</button>
                        </div>
                        <div className="mt-1 grid grid-cols-2 gap-1.5">
                          <button type="button" className={`min-h-8 rounded-lg text-[11px] font-bold ${!editorInfo.selected.roadPaved ? "btn-gold" : "btn-dark"}`} onClick={() => engine.editorSetRoadPaved(false)}>🌱 Erdweg</button>
                          <button type="button" className={`min-h-8 rounded-lg text-[11px] font-bold ${editorInfo.selected.roadPaved ? "btn-gold" : "btn-dark"}`} onClick={() => engine.editorSetRoadPaved(true)}>🧱 Pflaster</button>
                        </div>
                        <p className="mt-1 text-[#9db3a8]">Gelbe Kugeln = Wegpunkte, einfach ziehen. Löschen: Entf.</p>
                      </div>
                    )}
                  </div>
                )}
              </EditorDockPanel>

              {/* Modul: Objekte & Kollision (Liste, Suche, Verwaiste) */}
              <EditorDockPanel id="objekte" title="Objekte" icon="📋" layout={editorLayout.layout.objekte} onChange={(patch) => editorLayout.update("objekte", patch)}>
                <button
                  type="button"
                  className="btn-dark min-h-9 rounded-lg text-xs font-black"
                  onClick={() => setEditorListOpen((v) => !v)}
                >
                  {editorListOpen ? "▾" : "▸"} Objektliste · Suche · Anspringen
                </button>
                {editorListOpen && (
                  <>
                    <input
                      type="search"
                      placeholder="Suchen: Name, Typ oder ID …"
                      value={editorListQuery}
                      onChange={(e) => setEditorListQuery(e.target.value)}
                      className="min-h-10 rounded-lg bg-[#1c2620] px-2 text-sm"
                    />
                    <select
                      value={editorListTyp}
                      onChange={(e) => setEditorListTyp(e.target.value)}
                      className="min-h-10 rounded-lg bg-[#1c2620] px-2 text-sm"
                    >
                      <option value="alle">Alle Typen</option>
                      {["haus", "spielerhaus", "mauer", "palisade", "tor", "turm", "weg", "platz", "steg",
                        "baum", "felsen", "deko", "gras", "blume", "schilf", "npc", "gegner", "knoten",
                        "station", "schrein", "ort", "region", "safezone", "dungeon-eingang", "raid-eingang",
                        "angelstelle", "schatz", "grundstueck", "aussichtspunkt", "sternenstein", "berg", "teich",
                      ].map((typ) => (
                        <option key={typ} value={typ}>{typ}</option>
                      ))}
                    </select>
                    <div className="text-[11px] text-[#9db3a8]">
                      {editorListResult.total.toLocaleString("de-DE")} Treffer, nächste zuerst
                      {editorListResult.total > editorListResult.rows.length ? ` (zeige ${editorListResult.rows.length})` : ""}
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                      {editorListResult.rows.map((row) => (
                        <button
                          key={row.id}
                          type="button"
                          className={`mb-1 flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[11px] font-bold ${editorInfo.selectedId === row.id ? "btn-gold" : "btn-dark"} ${row.deleted ? "opacity-45 line-through" : ""}`}
                          onClick={() => engine.editorJumpTo(row.id)}
                          title={`${row.id} · ${row.x}/${row.z}`}
                        >
                          <span className="min-w-0 flex-1 truncate">{row.changed ? "● " : ""}{row.name}</span>
                          <span className="shrink-0 text-[#9db3a8]">{row.typ} · {row.dist} m</span>
                        </button>
                      ))}
                      {editorListResult.rows.length === 0 && (
                        <p className="p-2 text-xs text-[#9db3a8]">Nichts gefunden – Suche oder Typ ändern.</p>
                      )}
                    </div>
                  </>
                )}
                {/* Stufe 41: Verwaiste Kollision */}
                <button
                  type="button"
                  className="btn-dark min-h-9 rounded-lg text-xs font-black"
                  onClick={() => setEditorOrphanOpen((v) => !v)}
                >
                  {editorOrphanOpen ? "▾" : "▸"} 🧱 Verwaiste Kollision ({editorInfo.orphanColliderCount.toLocaleString("de-DE")})
                </button>
                {editorOrphanOpen && (
                  <>
                    <input
                      type="search"
                      placeholder="Filter: ID, box/circle oder X/Z …"
                      value={editorOrphanQuery}
                      onChange={(e) => setEditorOrphanQuery(e.target.value)}
                      className="min-h-10 rounded-lg bg-[#1c2620] px-2 text-sm"
                    />
                    <div className="text-[11px] text-[#9db3a8]">
                      Hellorange, kein Besitzer – potenzielle unsichtbare Wände.
                      {" "}{editorOrphanResult.total.toLocaleString("de-DE")} Treffer, nächste zuerst
                      {editorOrphanResult.total > editorOrphanResult.rows.length ? ` (zeige ${editorOrphanResult.rows.length})` : ""}.
                      Häkchen = Mehrfachauswahl, Zeile klicken = anspringen + bearbeiten.
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        className="btn-dark min-h-9 flex-1 rounded-lg text-[11px] font-bold disabled:opacity-40"
                        disabled={editorInfo.colliderSelectionCount === 0}
                        onClick={() => engine.editorDeleteSelectedColliders()}
                      >🗑 Ausgewählte löschen ({editorInfo.colliderSelectionCount})</button>
                      <button
                        type="button"
                        className="btn-dark min-h-9 rounded-lg px-2 text-[11px] font-bold disabled:opacity-40"
                        disabled={editorInfo.colliderSelectionCount === 0}
                        onClick={() => engine.editorClearColliderSelection()}
                      >Auswahl leeren</button>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                      {editorOrphanResult.rows.map((row) => (
                        <div
                          key={row.id}
                          className={`mb-1 flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[11px] font-bold ${editorInfo.selectedCollider?.id === row.id ? "btn-gold" : "btn-dark"}`}
                        >
                          <input
                            type="checkbox"
                            checked={row.ausgewaehlt}
                            onChange={() => engine.editorToggleColliderSelection(row.id)}
                            aria-label={`Collider ${row.id} auswählen`}
                          />
                          <button
                            type="button"
                            className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                            onClick={() => engine.editorSelectCollider(row.id, { jump: true, tool: true })}
                            title={`${row.id} · ${row.x}/${row.z} – anspringen und bearbeiten`}
                          >
                            <span className="min-w-0 flex-1 truncate">
                              {row.geaendert ? "● " : ""}{row.kind === "box" ? "Box" : "Zylinder"}
                              {" "}{row.kind === "box" ? `${row.breite}×${row.tiefe} m` : `r=${row.radius} m`}
                              {" "}· {row.x}/{row.z}
                            </span>
                            <span className="shrink-0 text-[#9db3a8]">{row.dist} m</span>
                          </button>
                        </div>
                      ))}
                      {editorOrphanResult.rows.length === 0 && (
                        <p className="p-2 text-xs text-[#9db3a8]">Keine verwaisten Collider gefunden – Filter ändern oder alles zugeordnet. 🎉</p>
                      )}
                    </div>
                  </>
                )}
                <div className="rounded-lg border border-[#3a4a42] bg-black/50 p-2 text-[11px] leading-relaxed text-[#9db3a8]">
                  <span className="font-black text-[#ffe082]">So geht's:</span> Werkzeug wählen, Objekt anklicken und ziehen.
                  Mauern, Tore, Wege, Bäume, Felsen, Deko, Orte, SafeZones (grüner Ring = Radius) und Regionen sind alle editierbar.
                  Kollision: Werkzeug 🧱 Kollision (7), Collider anklicken/ziehen, Maße links, Verwaiste oben in der Liste.
                  Fertig? Oben <b>🚀 Speichern &amp; Veröffentlichen</b> drücken – Backup-Datei wird gespeichert und die Welt direkt für alle veröffentlicht.
                </div>
              </EditorDockPanel>
              {/* Editor v1.9 QoL: kontextabhängige Tasten-Hilfe unten rechts.
                  Zeigt nur, was zum aktuellen Werkzeug / zur Auswahl passt,
                  plus Schnellaktionen als klickbare Knöpfe. */}
              {(() => {
                const tool = editorInfo.tool;
                const sel = editorInfo.selectedCount > 0;
                const col = !!editorInfo.selectedCollider;
                const titel = col ? "🧱 Kollision ausgewählt"
                  : sel ? `🎯 ${editorInfo.selectedName ?? "Objekt"}${editorInfo.selectedCount > 1 ? ` (+${editorInfo.selectedCount - 1})` : ""}`
                  : tool === "setzen" && editorInfo.placeTyp === "weg" ? `🛣️ Weg platzieren (${editorInfo.roadDraftPoints} Punkte)`
                  : tool === "setzen" ? "➕ Bauplan setzen"
                  : tool === "terrain" ? "⛰️ Terrain-Pinsel"
                  : tool === "kollision" ? "🧱 Kollision-Werkzeug"
                  : tool === "polygon" ? "🔷 Polygon-Werkzeug"
                  : "🛠️ Editor";
                const tasten: [string, string][] = [
                  ["WASD", "fliegen"], ["Leertaste / Strg", "hoch / runter"],
                  ["Rechte Maus", "umsehen"], ["Mausrad", "zoomen"], ["Numpad +/−", "Tempo"],
                ];
                if (tool === "setzen" && editorInfo.placeTyp === "weg") tasten.push(["Linksklick", "Wegpunkt setzen"], ["Enter", "Weg fertig"], ["Esc", "abbrechen"]);
                else if (tool === "setzen") tasten.push(["Linksklick", "setzen"], ["R", "drehen"], ["+/−", "Größe"], ["Esc", "abbrechen"]);
                else if (tool === "terrain") tasten.push(["Linksklick halten", "pinseln"], ["Shift", "umkehren"], ["1–8", "Werkzeug wechseln"]);
                else if (tool === "polygon") tasten.push(["Eckpunkte ziehen", "formen"], ["Strg+Z", "rückgängig"]);
                else if (col) tasten.push(["Ziehen", "verschieben"], ["R", "drehen"], ["Bild ↑/↓", "Höhe"], ["Entf", "löschen"], ["Strg+D", "duplizieren"]);
                else if (sel) tasten.push(["Ziehen", "verschieben"], ["R", "drehen"], ["+/−", "Größe"], ["Bild ↑/↓", "Höhe"], ["F", "anspringen"], ["Entf", "löschen"], ["Strg+D", "Kopie"], ["Strg+C / Strg+V", "Dorf kopieren / einsetzen"], ["Shift+Klick", "Mehrfachauswahl"]);
                else tasten.push(["Linksklick", "Objekt wählen"], ["Shift+Klick", "Mehrfachauswahl"], ["Strg+V", "Kopiertes einsetzen"], ["1–8", "Werkzeug"], ["F", "Auswahl anspringen"]);
                tasten.push(["Strg+Z / Strg+Y", "rückgängig / wiederholen"]);
                return (
                  <div className="absolute bottom-[42px] right-2 z-[72] w-[248px] max-w-[70vw] rounded-xl border border-[#8a743f]/70 bg-[#0d1214]/92 text-[11px] text-[#cfe3d4] shadow-2xl backdrop-blur-md">
                    <button type="button" onClick={tastenHilfeToggle} className="flex min-h-9 w-full items-center gap-2 rounded-t-xl px-3 text-left font-black text-[#ffe082]" title="Tasten-Hilfe ein-/ausklappen">
                      <span className="min-w-0 flex-1 truncate">{titel}</span>
                      <span>{tastenHilfeOffen ? "▾" : "⌨️ ▸"}</span>
                    </button>
                    {tastenHilfeOffen && (
                      <div className="px-3 pb-2.5">
                        <div className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
                          {tasten.map(([taste, was]) => (
                            <div key={taste} className="contents">
                              <kbd className="rounded border border-[#3a4a42] bg-black/60 px-1.5 py-0.5 text-center font-bold text-[#ffe082]">{taste}</kbd>
                              <span className="self-center">{was}</span>
                            </div>
                          ))}
                        </div>
                        {sel && !col && (
                          <div className="mt-2 grid grid-cols-4 gap-1">
                            <button type="button" className="btn-dark min-h-8 rounded-lg font-bold" onClick={() => engine.editorRotateSelected(1)} title="Drehen (R)">↻</button>
                            <button type="button" className="btn-dark min-h-8 rounded-lg font-bold" onClick={() => engine.editorDuplicateSelected()} title="Kopie (Strg+D)">⧉</button>
                            <button type="button" className="btn-dark min-h-8 rounded-lg font-bold" onClick={() => editorInfo.selectedId && engine.editorJumpTo(editorInfo.selectedId)} title="Anspringen (F)">🎯</button>
                            <button type="button" className="btn-dark min-h-8 rounded-lg font-bold" onClick={() => engine.editorDeleteSelected()} title="Löschen (Entf)">🗑</button>
                          </div>
                        )}
                        <div className="mt-2 grid grid-cols-3 gap-1">
                          <button type="button" className="btn-dark min-h-8 rounded-lg font-bold disabled:opacity-40" disabled={!editorInfo.canUndo} onClick={() => engine.editorUndoAction()} title="Rückgängig (Strg+Z)">↩ Undo</button>
                          <button type="button" className="btn-dark min-h-8 rounded-lg font-bold disabled:opacity-40" disabled={!editorInfo.canRedo} onClick={() => engine.editorRedoAction()} title="Wiederholen (Strg+Y)">↪ Redo</button>
                          <button type="button" className={`min-h-8 rounded-lg font-bold ${editorInfo.snap ? "btn-gold" : "btn-dark"}`} onClick={() => engine.setEditorSnap(!editorInfo.snap, editorInfo.snapSize)} title="Raster fangen an/aus">🧲 Snap</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
              {/* Editor v1.5: Statusleiste unten – Werkzeug, Auswahl, Hilfe */}
              <div className="absolute inset-x-0 bottom-0 z-[70] flex h-[34px] items-center gap-3 overflow-hidden whitespace-nowrap border-t border-[#8a743f]/60 bg-[#0d1214]/95 px-3 text-[11px] font-bold text-[#9db3a8] backdrop-blur-md [&>*]:shrink-0">
                <span className="text-[#ffe082]">🛠️ {editorInfo.tool}</span>
                <span>{editorInfo.selectedName ? `Auswahl: ${editorInfo.selectedName}${editorInfo.selectedCount > 1 ? ` (+${editorInfo.selectedCount - 1})` : ""}` : "Keine Auswahl"}</span>
                <span>{editorInfo.changeCount} Änderungen</span>
                <span>Tempo {editorInfo.speed} m/s</span>
                <span className="text-[#a8e6ff]">📍 Kamera X {(editorInfo as any).camX} · Y {(editorInfo as any).camY} · Z {(editorInfo as any).camZ} · Blick {(editorInfo as any).camYaw}°{editorInfo.selected ? ` · Auswahl X ${editorInfo.selected.x} · Z ${editorInfo.selected.z}` : ""}</span>
                <span className="hidden md:inline">WASD fliegen · Leertaste hoch · Strg runter · rechte Maustaste umsehen · R drehen · Entf löschen · Strg+Z rückgängig</span>
                <span className="ml-auto hidden lg:inline">Module an der Kopfzeile ziehen · 🧩 Layout = Presets/Reset</span>
              </div>

              {/* Editor v1.2: Auto-Kollision-Fix – Analyse/Vorschau.
                  Erst Bericht + Häkchen, angewendet wird nur nach
                  Bestätigung, als ein Undo-Schritt. */}
              {colliderFixBericht && (() => {
                const bericht = colliderFixBericht;
                const plan = planColliderFix(bericht, {
                  verwaisteLoeschen: colliderFixVerwaisteLoeschen,
                  doppelteLoeschen: colliderFixDoppelteLoeschen,
                });
                const beispiel = (text: string, key: string, jump?: () => void) => (
                  <button
                    key={key} type="button"
                    className="btn-dark block w-full truncate rounded-lg px-2 py-1 text-left text-[11px] font-bold"
                    title={jump ? `${text} – anspringen (Dialog schließt)` : text}
                    onClick={() => { if (jump) { setColliderFixBericht(null); jump(); } }}
                  >{text}</button>
                );
                return (
                  <div className="absolute inset-0 z-[85] flex items-center justify-center bg-black/70 p-3">
                    <div className="max-h-[92dvh] w-full max-w-[620px] overflow-y-auto rounded-2xl border border-[#c9a24b]/60 bg-[#101711] p-5 text-[#e6f0e8] shadow-2xl">
                      <div className="game-font text-xl font-black text-[#ffe082]">🔧 Kollision automatisch reparieren</div>
                      <p className="mt-2 text-sm leading-relaxed">
                        Analyse fertig – <b>noch nichts geändert</b>. {bericht.offenGesamt.toLocaleString("de-DE")} offene Punkte gefunden.
                        Erst mit „Reparatur anwenden“ passiert etwas, und zwar als <b>ein Undo-Schritt</b> (Strg+Z macht alles rückgängig).
                        Export und Veröffentlichen laufen danach wie gehabt oben (nur welt-overrides.json), der Änderungs-Zähler oben zählt mit.
                      </p>

                      <div className="mt-4 rounded-xl border border-[#3a4a42] bg-black/50 p-3">
                        <div className="font-black text-[#ffe082]">↩ Falsch sitzend: {bericht.falschSitzend.length.toLocaleString("de-DE")} Collider</div>
                        <p className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
                          Sitzen deutlich neben ihrem Objekt (über 0,75 m, Maß über 30 % daneben oder über 15° verdreht)
                          und werden ans Objekt zurückgesetzt. Kleine Feinjustierung bleibt unangetastet. Zeile anklicken = anspringen.
                        </p>
                        <div className="mt-2 space-y-1">
                          {bericht.falschSitzend.slice(0, 6).map((f) => beispiel(
                            `${f.besitzerName ?? f.id} · ${f.abstand} m daneben · ${f.x}/${f.z}`,
                            `falsch-${f.id}`,
                            () => engine.editorSelectCollider(f.id, { jump: true, tool: true })))}
                          {bericht.falschSitzend.length > 6 && (
                            <div className="text-[11px] text-[#9db3a8]">… und {(bericht.falschSitzend.length - 6).toLocaleString("de-DE")} weitere</div>
                          )}
                          {bericht.falschSitzend.length === 0 && <div className="text-xs text-[#9db3a8]">Keine – alles sitzt am Objekt. 🎉</div>}
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-[#3a4a42] bg-black/50 p-3">
                        <div className="font-black text-[#ffe082]">➕ Fehlende Kollision: {bericht.fehlend.length.toLocaleString("de-DE")} Objekte</div>
                        <p className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
                          Häuser, Mauern/Palisaden und Tore ohne (genug) Kollision bekommen passende Collider ergänzt
                          (Haus-Wände mit Türöffnung, Mauer-Segment, Tor mit zwei Pfosten und freiem Durchgang).
                          Gelöschte Besitzer-Collider werden stattdessen wiederhergestellt.
                        </p>
                        <div className="mt-2 space-y-1">
                          {bericht.fehlend.slice(0, 6).map((f) => beispiel(
                            `${f.name} (${f.typ}) · ${f.liveCollider}/${f.mindestAnzahl} Collider · ${f.modus === "wiederherstellen" ? "wiederherstellen" : "ergänzen"}`,
                            `fehlend-${f.objectId}`,
                            () => engine.editorJumpTo(f.objectId)))}
                          {bericht.fehlend.length > 6 && (
                            <div className="text-[11px] text-[#9db3a8]">… und {(bericht.fehlend.length - 6).toLocaleString("de-DE")} weitere</div>
                          )}
                          {bericht.fehlend.length === 0 && <div className="text-xs text-[#9db3a8]">Keine – Häuser, Mauern und Tore haben Kollision. 🎉</div>}
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-[#3a4a42] bg-black/50 p-3">
                        <label className="flex cursor-pointer items-start gap-2 font-black text-[#ffe082]">
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={colliderFixVerwaisteLoeschen}
                            onChange={(e) => setColliderFixVerwaisteLoeschen(e.target.checked)}
                          />
                          🗑 Verwaiste/herumliegende Collider löschen: {bericht.verwaist.length.toLocaleString("de-DE")}
                        </label>
                        <p className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
                          Kein Besitzer (oder Besitzer gelöscht) – potenzielle unsichtbare Wände. <b>Standard aus</b>, nur mit Häkchen löschen.
                          Eigenständig neu gesetzte Collider ({bericht.eigenstaendig.toLocaleString("de-DE")}) zählen nicht als verwaist und bleiben immer.
                          {" "}
                          <button type="button" className="font-bold text-[#ffe082] underline"
                            onClick={() => { setColliderFixBericht(null); setEditorOrphanOpen(true); }}>
                            Verwaiste in der Liste ansehen
                          </button>
                        </p>
                        <div className="mt-2 space-y-1">
                          {bericht.verwaist.slice(0, 6).map((v) => beispiel(
                            `${v.id} · ${v.x}/${v.z}${v.grund === "besitzer-geloescht" ? ` · Besitzer gelöscht (${v.besitzerName ?? "?"})` : ""}`,
                            `verwaist-${v.id}`,
                            () => engine.editorSelectCollider(v.id, { jump: true, tool: true })))}
                          {bericht.verwaist.length > 6 && (
                            <div className="text-[11px] text-[#9db3a8]">… und {(bericht.verwaist.length - 6).toLocaleString("de-DE")} weitere</div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-[#3a4a42] bg-black/50 p-3">
                        <label className="flex cursor-pointer items-start gap-2 font-black text-[#ffe082]">
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={colliderFixDoppelteLoeschen}
                            onChange={(e) => setColliderFixDoppelteLoeschen(e.target.checked)}
                          />
                          🗑 Doppelte Collider entfernen: {bericht.doppelt.length.toLocaleString("de-DE")}
                        </label>
                        <p className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
                          Praktisch deckungsgleich übereinander. Behalten wird der Collider mit Besitzer/Original. <b>Standard aus</b>, nur mit Häkchen löschen.
                        </p>
                        <div className="mt-2 space-y-1">
                          {bericht.doppelt.slice(0, 6).map((d) => beispiel(
                            `${d.id} doppelt zu ${d.behaltenId} · ${d.x}/${d.z}${d.besitzerName ? ` · ${d.besitzerName}` : ""}`,
                            `doppelt-${d.id}`,
                            () => engine.editorSelectCollider(d.id, { jump: true, tool: true })))}
                          {bericht.doppelt.length > 6 && (
                            <div className="text-[11px] text-[#9db3a8]">… und {(bericht.doppelt.length - 6).toLocaleString("de-DE")} weitere</div>
                          )}
                        </div>
                      </div>

                      {bericht.bewusstGeloeschtUebersprungen > 0 && (
                        <p className="mt-3 text-xs leading-relaxed text-[#9db3a8]">
                          {bericht.bewusstGeloeschtUebersprungen.toLocaleString("de-DE")} Objekte haben einzelne bewusst gelöschte Collider,
                          aber genug übrige Kollision – die bleiben gelöscht und werden nicht angefasst.
                        </p>
                      )}
                      <p className="mt-3 rounded-xl border border-[#66bb6a]/50 bg-[#66bb6a]/10 p-3 text-sm font-bold leading-relaxed">
                        Ausgewählt: {plan.gesamt.toLocaleString("de-DE")} Aktionen
                        {" "}({plan.resetIds.length} ans Objekt zurück, {plan.restoreIds.length} wiederherstellen,
                        {" "}{plan.ergaenzenObjectIds.length} Objekte ergänzen, {plan.deleteIds.length} löschen).
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-gold min-h-11 flex-1 rounded-lg px-4 text-sm font-black disabled:opacity-40"
                          disabled={plan.gesamt === 0}
                          onClick={() => {
                            engine.editorApplyColliderFix({
                              verwaisteLoeschen: colliderFixVerwaisteLoeschen,
                              doppelteLoeschen: colliderFixDoppelteLoeschen,
                            });
                            setColliderFixBericht(null);
                            setEditorInfo(engine.getEditorInfo());
                          }}
                        >
                          🔧 Reparatur anwenden ({plan.gesamt.toLocaleString("de-DE")})
                        </button>
                        <button type="button" className="btn-dark min-h-11 rounded-lg px-4 text-sm font-bold"
                          onClick={() => setColliderFixBericht(null)}>
                          Abbrechen (nichts ändern)
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {publishOpen && (
                <div className="absolute inset-0 z-[80] flex items-center justify-center bg-black/70 p-3">
                  <div className="max-h-[92dvh] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-[#c9a24b]/60 bg-[#101711] p-5 text-[#e6f0e8] shadow-2xl">
                    <div className="game-font text-xl font-black text-[#ffe082]">🚀 Welt veröffentlichen</div>
                    <div className="mt-3 rounded-xl border border-[#8a743f]/60 bg-black/50 p-3 text-sm leading-relaxed">
                      <b className="text-[#ffe082]">Stand:</b> {editorInfo.changeCount} Objekt-Änderungen
                      {editorInfo.colliderChangeCount > 0 ? ` (davon ${editorInfo.colliderChangeCount} Kollision)` : ""}
                      {editorInfo.terrainCells > 0 ? ` · ${editorInfo.terrainCells} Terrain-Zellen` : ""} in dieser Editor-Sitzung.<br />
                      <b className="text-[#ffe082]">Live-Basis:</b> {weltOverridesInfoText(liveStand)}
                      {(!liveStand || liveStand.fehler || !liveStand.live) && (
                        <div className="mt-1 font-bold text-[#ef9a9a]">
                          ⚠️ Achtung: Live-Daten nicht frisch von GitHub Pages geladen – Basis könnte veraltet sein.
                          Beim Veröffentlichen wird trotzdem mit der aktuellen Live-Datei gemerged (nichts wird überschrieben),
                          besser vorher „🔄 Live-Daten neu laden“ drücken.
                        </div>
                      )}
                      <div className="mt-1 text-[#9db3a8]">
                        Veröffentlichen merged objektweise mit dem aktuellen Live-Stand – ihr könnt parallel an verschiedenen Dörfern arbeiten, beide Änderungen bleiben drin. Nur dasselbe Objekt von beiden geändert = deine Version gewinnt mit Warnung.
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed">
                      Deine Änderungen werden als <b>welt-overrides.json</b> direkt ins GitHub-Repo
                      <b> GeForce008/RoV</b> hochgeladen und sind dann für <b>alle Spieler</b> sichtbar –
                      inklusive aller Collider-Änderungen (neu/geändert/gelöscht, auch verwaiste).
                      Nur diese eine Datei wird zurückgeschrieben; der Editor ({EDITOR_VERSION}) ist
                      unabhängig vom Spiel ({GAME_VERSION}), ohne Login/Cloud/HUD.
                      Zusätzlich wird die Exportdatei als Backup auf deinem PC gespeichert.
                    </p>
                    <div className="mt-3 rounded-xl border border-[#66bb6a]/60 bg-[#66bb6a]/10 p-3 text-sm leading-relaxed">
                      <b className="text-[#a5d6a7]">⚡ Sofort live – ohne GitHub-Token</b>
                      <p className="mt-1 text-[#cfe3d4]">Einmalig mit deinem Auralis-Account anmelden (E-Mail + Passwort wie im Spiel). Danach bleibt die Anmeldung auf diesem Gerät – Veröffentlichen geht dann mit einem Klick und Spieler laden die Map automatisch neu.</p>
                      <label className="mt-2 block font-bold">E-Mail
                        <input type="email" autoComplete="username" value={liveEmail} onChange={(e) => setLiveEmail(e.target.value)} placeholder="deine@email.de" className="mt-1 min-h-11 w-full rounded-lg bg-[#1c2620] px-3 text-sm" />
                      </label>
                      <label className="mt-2 block font-bold">Passwort (leer lassen, wenn schon angemeldet)
                        <input type="password" autoComplete="current-password" value={livePass} onChange={(e) => setLivePass(e.target.value)} placeholder="••••••••" className="mt-1 min-h-11 w-full rounded-lg bg-[#1c2620] px-3 text-sm" />
                      </label>
                      <button type="button" disabled={publishBusy} className="btn-gold mt-3 min-h-11 w-full rounded-lg px-4 text-sm font-black disabled:opacity-40"
                        onClick={() => {
                          try { localStorage.setItem("auralis-live-email", liveEmail.trim()); } catch { /* ignore */ }
                          setPublishBusy(true); setPublishStatus(null);
                          void engine.publishEditorLive(liveEmail, livePass).then((res) => {
                            setPublishBusy(false); setLivePass("");
                            setPublishStatus({ ok: res.ok, text: res.message });
                          });
                        }}>
                        {publishBusy ? "⏳ Wird veröffentlicht …" : "⚡ Sofort live veröffentlichen"}
                      </button>
                    </div>
                    <p className="mt-3 text-xs text-[#9db3a8]">Alternativ weiter per GitHub-Token (Backup-Datei im Repo):</p>
                    {!tokenGespeichert && (
                      <div className="mt-3 rounded-xl border border-[#3a4a42] bg-black/50 p-3 text-sm leading-relaxed">
                        <b className="text-[#ffe082]">Einmalig: GitHub-Token erstellen</b>
                        <ol className="ml-5 mt-1 list-decimal space-y-1">
                          <li>Öffne <b>github.com/settings/tokens</b> (eingeloggt als GeForce008)</li>
                          <li><b>Generate new token → Fine-grained token</b></li>
                          <li>Name z. B. „Auralis Editor“, Ablaufzeit wählen</li>
                          <li>Repository access: <b>Only select repositories → GeForce008/RoV</b></li>
                          <li>Permissions → Repository permissions → <b>Contents: Read and write</b></li>
                          <li>Token erzeugen, kopieren und hier unten einfügen</li>
                        </ol>
                        <p className="mt-2 text-[#9db3a8]">
                          Der Token wird nur auf diesem Gerät gespeichert (Browser/Launcher),
                          nie ins Spiel, Repo oder die Exportdatei geschrieben.
                        </p>
                      </div>
                    )}
                    <label className="mt-4 block text-sm font-bold">
                      GitHub-Token {tokenGespeichert ? "(auf diesem Gerät gespeichert – leer lassen zum Weiterverwenden)" : ""}
                      <input
                        type="password"
                        autoComplete="off"
                        placeholder={tokenGespeichert ? "•••••••• (gespeichert)" : "github_pat_… hier einfügen"}
                        value={publishToken}
                        onChange={(e) => setPublishToken(e.target.value)}
                        className="mt-1 min-h-11 w-full rounded-lg bg-[#1c2620] px-3 text-sm"
                      />
                    </label>
                    {publishStatus && (
                      <div className={`mt-3 rounded-xl border p-3 text-sm leading-relaxed ${publishStatus.ok ? "border-[#66bb6a]/60 bg-[#66bb6a]/10" : "border-[#ef5350]/60 bg-[#ef5350]/10"}`}>
                        {publishStatus.text}
                        {publishStatus.url && (
                          <> <a className="font-bold text-[#ffe082] underline" href={publishStatus.url} target="_blank" rel="noreferrer">Commit auf GitHub ansehen</a></>
                        )}
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={publishBusy}
                        className="btn-gold min-h-11 flex-1 rounded-lg px-4 text-sm font-black disabled:opacity-40"
                        onClick={() => {
                          const token = publishToken.trim() || (() => { try { return localStorage.getItem(GITHUB_TOKEN_KEY) ?? ""; } catch { return ""; } })();
                          if (!token) { setPublishStatus({ ok: false, text: "Bitte zuerst den GitHub-Token einfügen (Anleitung oben)." }); return; }
                          try { localStorage.setItem(GITHUB_TOKEN_KEY, token); setTokenGespeichert(true); } catch { /* ignore */ }
                          setPublishBusy(true);
                          setPublishStatus(null);
                          void engine.publishEditorToGithub(token).then((res) => {
                            setPublishBusy(false);
                            setPublishToken("");
                            setPublishStatus({ ok: res.ok, text: res.message, url: res.commitUrl });
                          });
                        }}
                      >
                        {publishBusy ? "⏳ Wird hochgeladen …" : "🚀 Jetzt veröffentlichen"}
                      </button>
                      <button type="button" className="btn-dark min-h-11 rounded-lg px-4 text-sm font-bold" onClick={() => setPublishOpen(false)}>
                        Schließen
                      </button>
                      {tokenGespeichert && (
                        <button
                          type="button"
                          className="btn-dark min-h-11 rounded-lg px-3 text-sm font-bold"
                          onClick={() => {
                            try { localStorage.removeItem(GITHUB_TOKEN_KEY); } catch { /* ignore */ }
                            setTokenGespeichert(false);
                            setPublishToken("");
                            setPublishStatus({ ok: true, text: "Token auf diesem Gerät vergessen. Beim nächsten Veröffentlichen neu einfügen." });
                          }}
                        >
                          Token vergessen
                        </button>
                      )}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#9db3a8]">
                      Nach dem Hochladen braucht GitHub Pages kurz (meist unter einer Minute).
                      Dann Update-Button drücken oder Spiel neu starten – alle sehen die neue Welt.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
          {!IS_EDITOR_APP && panel && (
            <PanelSheet
              panel={panel}
              service={panelService}
              npcShopId={npcShopId}
              close={() => setPanel(null)}
              setPanel={setPanel}
              onLeaveGame={(logout) => void leaveGame(logout)}
              s={s}
              engine={engine}
              craft={craft}
              marketPrice={marketPrice}
              buyItem={buyItem}
              sellItem={sellItem}
              buyWeapon={buyWeapon}
              claimQuest={claimQuest}
              showReward={showReward}
              addToast={addToast}
              saveNow={() => void saveNow(false)}
              saveNote={saveNote}
              soundOn={soundOn}
              setSoundOn={(v) => {
                setSoundOn(v);
                s.settings.muted = !v;
                engine.applySettings();
                void saveNow();
              }}
              quality={quality}
              setQuality={(v) => {
                setQuality(v);
                s.settings.quality = v ? "hoch" : "niedrig";
                engine.applySettings();
                void saveNow();
              }}
              sensitivity={sensitivity}
              setSensitivity={(v) => {
                setSensitivity(v);
                s.settings.sensitivity = v;
                engine.applySettings();
              }}
              settings={s.settings}
              updateSettings={(patch) => {
                Object.assign(s.settings, patch);
                // Stufe 31: Renderer-Wahl geräteweit spiegeln (Engine startet
                // im Menü vor dem Charakter-Load) – wirksam ab nächstem Start.
                if (patch.renderer) {
                  try { window.localStorage.setItem("auralis-renderer-v1", patch.renderer); } catch { /* ignorieren */ }
                }
                if (patch.voiceEnabled === false || patch.muted === true) stopSpeaking();
                engine.applySettings();
                setSoundOn(!s.settings.muted);
                setQuality(s.settings.quality === "hoch" || s.settings.quality === "ultra");
                setSensitivity(s.settings.sensitivity);
                setTick((t) => t + 1);
                void saveNow();
              }}
              backToMenu={backToMenu}
              refresh={() => setTick((t) => t + 1)}
              adminLog={(text) => addChat("System", text, "System")}
              onStartViewing={startViewing}
            />
          )}
          {!IS_EDITOR_APP && dead && (
            <div className="absolute inset-0 z-[80] flex items-center justify-center bg-black/70">
              <div className="text-center">
                <div className="game-font text-4xl font-bold text-red-300">Du bist gefallen</div>
                <div className="mt-2 text-[#9db3a8]">Die Gezeiten von Auralis tragen dich zum nächsten entdeckten Schrein … Deine Ausrüstung bleibt bei dir.</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Start-Sequenz, Sponsoren & Hauptmenü
// ─────────────────────────────────────────────────────────────────────────────

/** Ein Sponsorenplatz: echtes Logo, sobald in sponsors.ts eingetragen, sonst Platzhalter. */
function SponsorCard({ slot, large = false }: { slot: SponsorSlot; large?: boolean }) {
  const inner = (
    <>
      <div
        className={`flex w-full items-center justify-center rounded-lg border border-dashed bg-black/35 px-3 text-center ${
          large ? "min-h-28" : "min-h-16 sm:min-h-20"
        }`}
        style={{ borderColor: `${slot.accent}88` }}
      >
        {slot.logoUrl ? (
          <span className="flex flex-col items-center gap-1.5 py-1">
            <img
              src={slot.logoUrl}
              alt={`Logo: ${slot.headline}`}
              className={`${large ? "h-24 w-24" : "h-16 w-16 sm:h-20 sm:w-20"} rounded-full border-2 object-cover`}
              style={{ borderColor: slot.accent }}
            />
            <span className={`game-font font-bold text-[#e8dcc0] ${large ? "text-2xl" : "text-base sm:text-lg"}`}>
              {slot.headline}
            </span>
          </span>
        ) : (
          <span className="flex flex-col items-center gap-1.5 py-2">
            <Megaphone size={large ? 30 : 24} style={{ color: slot.accent }} aria-hidden="true" />
            <span className={`game-font font-bold text-[#e8dcc0] ${large ? "text-xl" : "text-sm sm:text-base"}`}>{slot.headline}</span>
          </span>
        )}
      </div>
      <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: slot.accent }}>
        {slot.tier}
      </div>
      <p className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{slot.subline}</p>
    </>
  );
  const cls = "plate-soft block w-full rounded-xl p-3 text-left";
  if (!slot.linkUrl) return <div className={cls}>{inner}</div>;
  return (
    <div className={cls}>
      <a
        href={slot.linkUrl}
        target="_blank"
        rel="noreferrer"
        className="block"
        aria-label={`Sponsor: ${slot.headline} – YouTube-Kanal öffnen`}
      >
        {inner}
      </a>
      <a
        href={slot.linkUrl}
        target="_blank"
        rel="noreferrer"
        className="btn-gold mt-2 flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-bold"
        aria-label={`${slot.headline} auf YouTube öffnen`}
      >
        ▶ {slot.headline} auf YouTube
      </a>
      {slot.secondLinkUrl && (
        <a
          href={slot.secondLinkUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1.5 flex min-h-8 items-center justify-center rounded-md px-3 text-xs text-[#9db3a8] underline"
          aria-label={`${slot.secondLinkLabel ?? "Weiterer Link"}: ${slot.headline}`}
        >
          {slot.secondLinkLabel ?? "Weiterer Link"}
        </a>
      )}
    </div>
  );
}

/** Stufe 7: Sponsoren-Mappe – was Sponsoren bekommen, Logo-Plätze und Pakete. */
function SponsorInfoModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-2 pb-safe sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Sponsoren-Mappe von Auralis">
      <div className="plate toast-in max-h-[92dvh] w-[min(96vw,680px)] overflow-y-auto rounded-xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="game-font flex items-center gap-2 text-2xl font-bold text-[#ffe082]">
              <Handshake size={24} className="text-[#c9a24b]" /> Sponsoren-Mappe
            </div>
            <div className="mt-0.5 text-sm text-[#9db3a8]">Auralis · {PRODUCTION_LABEL} · {GAME_VERSION}</div>
          </div>
          <button type="button" aria-label="Sponsoren-Mappe schließen" className="btn-dark flex h-10 w-10 shrink-0 items-center justify-center rounded-md" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-[#e8dcc0]">
          Auralis ist ein wachsendes Open-World-MMORPG mit eigener Welt, Hauptgeschichte, Gilden,
          Expeditionen und Raid – gebaut in Ausbaustufen, jede Stufe ein sichtbares Update.
          Ihre Marke begleitet jeden Spieler von Anfang an: sichtbar, aber nie störend.
          Werbung erscheint nur beim Start und in den Menüs, niemals mitten im Kampf.
        </p>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">Was Sponsoren bekommen</div>
        <ul className="mt-1.5 flex flex-col gap-1.5 text-sm leading-relaxed text-[#cfe0d4]">
          <li className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2"><span className="font-bold text-[#ffe082]">Logo-Plätze:</span> Ihr Logo auf der Partner-Seite nach dem Startbildschirm „{PRODUCTION_LABEL}“ – bei jedem Spielstart, für jeden Spieler.</li>
          <li className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2"><span className="font-bold text-[#ffe082]">Werbefenster:</span> rotierendes Sponsorenfenster im Hauptmenü neben Login und Charakterauswahl, mit Werbetext und Link zu Ihrer Seite.</li>
          <li className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2"><span className="font-bold text-[#ffe082]">Nennung:</span> als Partner in den Credits, im Hilfe-Menü und in dieser Sponsoren-Mappe.</li>
          <li className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2"><span className="font-bold text-[#ffe082]">Wachstum inklusive:</span> Jede neue Ausbaustufe (Multiplayer-Backend, UE5-Version) vergrößert die Reichweite Ihrer Plätze – Bestandssponsoren behalten ihre Position.</li>
        </ul>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">Pakete (Preise auf Anfrage)</div>
        <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
          {SPONSOR_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-lg border bg-black/30 p-3"
              style={{ borderColor: `${pkg.accent}99` }}
            >
              <div className="game-font font-bold" style={{ color: pkg.accent }}>{pkg.name}</div>
              <div className="mt-0.5 text-xs font-bold text-[#9db3a8]">{pkg.priceNote}</div>
              <ul className="mt-2 flex flex-col gap-1.5 text-[13px] leading-snug text-[#cfe0d4]">
                {pkg.perks.map((perk) => (
                  <li key={perk} className="flex gap-1.5">
                    <span style={{ color: pkg.accent }}>◆</span>
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">Freie Plätze im Spiel</div>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {SPONSOR_SLOTS.map((slot) => (
            <div key={slot.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
              <span className="font-bold" style={{ color: slot.accent }}>{slot.tier}</span>
              <span className="block text-xs text-[#9db3a8]">{slot.logoUrl ? slot.headline : "Frei – hier könnte Ihr Logo stehen"}</span>
            </div>
          ))}
        </div>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">So geht es</div>
        <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-[#cfe0d4]">
          <li>Kontakt aufnehmen und Wunschplatz nennen (Hauptsponsor, Partner oder Unterstützer).</li>
          <li>Logo und Werbetext liefern – wir setzen sie in die Sponsorenplätze ein.</li>
          <li>Ab dem nächsten Start sehen alle Spieler Ihre Marke in Auralis.</li>
        </ol>
        <div className="mt-4 rounded-lg border border-[#c9a24b]/50 bg-black/40 px-3 py-2.5 text-sm">
          <span className="font-bold text-[#ffe082]">Kontakt für Sponsoring: </span>
          {SPONSOR_CONTACT_EMAIL ? (
            <a href={`mailto:${SPONSOR_CONTACT_EMAIL}`} className="font-bold text-[#a8e6ff] underline">{SPONSOR_CONTACT_EMAIL}</a>
          ) : (
            <span className="text-[#cfe0d4]">[E-Mail-Adresse wird hier eingetragen]</span>
          )}
        </div>
        <button type="button" className="btn-gold game-font mt-4 min-h-11 w-full rounded-lg text-base" onClick={onClose}>
          Verstanden
        </button>
      </div>
    </div>
  );
}

/**
 * Festes Werbe-/Sponsorenfenster mit rotierenden Plätzen.
 * Steht im Hauptmenü und im Hilfe-Menü – nie als Popup im Gameplay.
 */
function SponsorWindow({ compact = false }: { compact?: boolean }) {
  const [index, setIndex] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  useEffect(() => {
    const iv = window.setInterval(() => setIndex((i) => (i + 1) % SPONSOR_SLOTS.length), 4200);
    return () => window.clearInterval(iv);
  }, []);
  const slot = SPONSOR_SLOTS[index % SPONSOR_SLOTS.length] ?? SPONSOR_SLOTS[0];
  return (
    <aside aria-label="Sponsorenfenster" className="plate rounded-xl p-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="game-font flex items-center gap-2 text-base font-bold text-[#c9a24b]">
          <Megaphone size={18} /> Sponsorenfenster
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Vorherige Sponsoren-Anzeige"
            className="btn-dark flex h-9 w-9 items-center justify-center rounded-md"
            onClick={() => setIndex((i) => (i - 1 + SPONSOR_SLOTS.length) % SPONSOR_SLOTS.length)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            aria-label="Nächste Sponsoren-Anzeige"
            className="btn-dark flex h-9 w-9 items-center justify-center rounded-md"
            onClick={() => setIndex((i) => (i + 1) % SPONSOR_SLOTS.length)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div key={slot.id} className="toast-in">
        <SponsorCard slot={slot} large={!compact} />
      </div>
      <div className="mt-2.5 flex items-center justify-center gap-1.5" aria-hidden="true">
        {SPONSOR_SLOTS.map((s, i) => (
          <span key={s.id} className="h-1.5 rounded-full transition-all" style={{ width: i === index ? 18 : 7, background: i === index ? "#c9a24b" : "#3a4a42" }} />
        ))}
      </div>
      <button
        type="button"
        className="btn-gold game-font mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-base"
        onClick={() => setShowInfo(true)}
      >
        <Handshake size={19} /> Sponsoren-Mappe ansehen
      </button>
      <div className="mt-2 text-center text-[11px] leading-relaxed text-[#7d9489]">
        Werbung nur im Menü – nie mitten im Spiel.
      </div>
      {showInfo && <SponsorInfoModal onClose={() => setShowInfo(false)} />}
    </aside>
  );
}

/** Anleitung: Auralis als Anwendung installieren / Desktop-Verknüpfung (Windows + Chrome). */
function InstallModal({ onClose }: { onClose: () => void }) {
  const [promptEvent, setPromptEvent] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [tried, setTried] = useState(false);
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-2 pb-safe sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Auralis als Anwendung installieren">
      <div className="plate toast-in max-h-[92dvh] w-[min(96vw,560px)] overflow-y-auto rounded-xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="game-font text-2xl font-bold text-[#ffe082]">⬇ Als Anwendung installieren</div>
            <div className="mt-0.5 text-sm text-[#9db3a8]">Auralis · {PRODUCTION_LABEL} · {GAME_VERSION}</div>
          </div>
          <button type="button" aria-label="Installations-Anleitung schließen" className="btn-dark flex h-10 w-10 shrink-0 items-center justify-center rounded-md" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-[#e8dcc0]">
          So startest du Auralis wie ein echtes Spiel vom Desktop – mit eigenem Symbol,
          im eigenen Fenster und auf Wunsch im Vollbild. Dein Spielstand und alle
          Updates bleiben dabei erhalten, weil Auralis weiter aus der App geladen wird.
        </p>
        <button
          type="button"
          className="btn-gold mt-4 min-h-12 w-full rounded-lg text-base"
          onClick={async () => {
            setTried(true);
            if (promptEvent) {
              try { await promptEvent.prompt(); } catch { /* Anleitung unten gilt */ }
            }
          }}
        >
          Jetzt installieren
        </button>
        {tried && !promptEvent && (
          <p className="mt-2 rounded-lg border border-[#c9a24b]/50 bg-black/40 px-3 py-2 text-sm leading-relaxed text-[#ffe082]">
            Ehrlich: Aus diesem eingebetteten Fenster kann der Browser die Installation
            nicht direkt starten. Mit den Schritten unten bekommst du Auralis trotzdem
            als App auf deinen Desktop – das dauert keine Minute.
          </p>
        )}
        <div className="game-font mt-4 font-bold text-[#c9a24b]">Windows + Chrome (empfohlen)</div>
        <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#cfe0d4]">
          <li>Öffne Auralis in <b>Google Chrome</b> auf deinem PC.</li>
          <li>Klicke oben rechts auf das <b>⋮-Menü</b> (drei Punkte).</li>
          <li>Wähle <b>„Speichern und teilen“ → „Verknüpfung erstellen …“</b> (in älteren Chrome-Versionen: „Apps“ → „Diese Website als App installieren“).</li>
          <li>Setze den Haken bei <b>„Als Fenster öffnen“</b> und klicke auf <b>Erstellen</b>.</li>
          <li>Fertig: Auf dem Desktop liegt jetzt das <b>Auralis-Symbol</b> – Doppelklick startet das Spiel im eigenen Fenster. Im Spiel dann auf <b>Vollbild</b> klicken.</li>
        </ol>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">Alternativ: Microsoft Edge</div>
        <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#cfe0d4]">
          <li>Auralis in Edge öffnen, oben rechts <b>…-Menü</b>.</li>
          <li><b>„Apps“ → „Diese Website als App installieren“</b> wählen und bestätigen.</li>
          <li>Danach startet Auralis über Startmenü/Desktop wie ein installiertes Programm.</li>
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-[#9db3a8]">
          Die spätere Unreal-Engine-5-Version wird eine echte .exe zum Installieren.
          Bis dahin ist die App-Verknüpfung der schnellste Weg – Spielstand, Charakter
          und alle Stufen bleiben unverändert erhalten.
        </p>
      </div>
    </div>
  );
}

function CreditsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-2 pb-safe sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Credits von Auralis">
      <div className="plate toast-in max-h-[92dvh] w-[min(96vw,520px)] overflow-y-auto rounded-xl p-5 text-center">
        <div className="flex justify-end">
          <button type="button" aria-label="Credits schließen" className="btn-dark flex h-10 w-10 items-center justify-center rounded-md" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <Swords size={40} className="mx-auto text-[#c9a24b]" aria-hidden="true" />
        <div className="game-font mt-2 text-4xl font-bold tracking-[0.16em] text-[#e8dcc0]">AURALIS</div>
        <div className="game-font mt-1 italic text-[#c9a24b]">Eine neue Welt wartet auf deine Klinge</div>
        <div className="mx-auto my-4 h-px w-40 bg-[#c9a24b]/60" />
        <div className="text-sm text-[#9db3a8]">Produktion</div>
        <div className="game-font text-2xl font-bold text-[#ffe082]">Boses</div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-left text-sm">
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="text-[11px] text-[#9db3a8]">Version</div>
            <div className="font-bold">{GAME_VERSION}</div>
          </div>
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="text-[11px] text-[#9db3a8]">Welt</div>
            <div className="font-bold">Grauwacht &amp; die fünf Regionen</div>
          </div>
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="text-[11px] text-[#9db3a8]">Waffen</div>
            <div className="font-bold">14 Waffen mit Skilltrees</div>
          </div>
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="text-[11px] text-[#9db3a8]">Partner</div>
            <div className="font-bold">Plätze frei – siehe Sponsorenfenster</div>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#cfe0d4]">
          {PRODUCTION_LABEL}. Alle Namen, Karten und Inhalte von Auralis sind eigenständig.
          Danke an alle Spieler – und an die Partner, die diese Welt mit möglich machen.
        </p>
        <button type="button" className="btn-gold game-font mt-4 min-h-11 w-full rounded-lg text-base" onClick={onClose}>
          Zurück ins Hauptmenü
        </button>
      </div>
    </div>
  );
}

/** Erster Startbildschirm (Stufe 50, Rainer): neues Startbild statt leerem
 * Standard – Grauwacht/Marktplatz, Berge, Held mit Schwert & Schild,
 * „AURALIS“ + „Produktion von Boses“ im Bild. Der echte Weiter-Knopf liegt
 * exakt auf der Plakette im Bild (Position aus der Bildgeometrie gerechnet,
 * damit er bei jedem Seitenverhältnis deckungsgleich sitzt). Backup des
 * Standard-Startbilds: GitHub-Branch backup/stufe-49. */
function SplashScreen({ onNext }: { onNext: () => void }) {
  return (
    <div
      className="absolute inset-0 z-40 cursor-pointer overflow-hidden bg-[#0b100e] text-center"
      onClick={onNext}
      role="presentation"
    >
      <img
        src={STARTBILD_DATA_URI}
        alt="Auralis – Produktion von Boses. Grauwacht mit Marktplatz und Fachwerkhäusern bei Sonnenaufgang, Berge und Schloss dahinter, ein Held mit Schwert und Schild blickt über die Stadt."
        className="splash-in absolute inset-0 h-full w-full object-cover object-center"
        draggable={false}
      />
      <h1 className="sr-only">Auralis – {PRODUCTION_LABEL}</h1>
      <button
        type="button"
        aria-label="Weiter zu den Partnern"
        className="game-font absolute left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-[#e0bc63]/90 bg-[linear-gradient(180deg,rgba(16,28,48,0.97),rgba(7,13,26,0.98))] font-bold text-[#ffe9a8] shadow-[0_0_34px_rgba(224,188,99,0.45),inset_0_1px_0_rgba(255,233,168,0.35)] outline-none transition hover:brightness-125 focus-visible:ring-4 focus-visible:ring-[#ffe082]"
        style={{
          top: "calc(50% + max(15.5dvh, 8.72vw))",
          width: "min(92vw, max(34.5vw, 61dvh))",
          height: "max(52px, 9dvh, 5.1vw)",
          clipPath:
            "polygon(4% 0, 96% 0, 100% 50%, 96% 100%, 4% 100%, 0 50%)",
          fontSize: "clamp(24px, 4.6dvh, 52px)",
          textShadow: "0 2px 14px rgba(0,0,0,0.9)",
        }}
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
      >
        Weiter
      </button>
      <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-3 py-1 text-xs text-[#e8dcc0] backdrop-blur-sm">
        Klicken oder Taste drücken zum Überspringen
      </div>
      <div className="absolute bottom-4 left-4 z-10 rounded bg-black/55 px-2 py-1 pb-safe text-xs font-bold text-[#e8dcc0] backdrop-blur-sm">{GAME_VERSION}</div>
      <div className="absolute bottom-4 right-4 z-10 hidden rounded bg-black/55 px-2 py-1 pb-safe text-xs text-[#e8dcc0] backdrop-blur-sm sm:block">{PRODUCTION_LABEL}</div>
    </div>
  );
}

/** Zweiter Startbildschirm: Unsere Partner (Sponsoren-Plätze). */
function PartnersScreen({ onNext }: { onNext: () => void }) {
  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-[radial-gradient(ellipse_at_top,rgba(26,36,32,0.55)_0%,rgba(0,0,0,0.9)_80%)] pb-safe pt-safe">
      <div className="mx-auto flex min-h-full w-[min(96vw,980px)] flex-col items-center justify-center px-3 py-8 text-center">
        <div className="game-font flex items-center gap-2.5 text-4xl font-bold tracking-wide text-[#e8dcc0] sm:text-5xl" style={{ textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>
          <Award size={38} className="text-[#c9a24b]" aria-hidden="true" /> Unsere Partner
        </div>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#cfe0d4]">
          {PRODUCTION_LABEL} dankt allen Partnern, die Auralis möglich machen.
          Vielen Dank an unsere Partner – weitere Plätze sind noch frei.
        </p>
        <div className="mt-6 grid w-full grid-cols-2 gap-3 lg:grid-cols-3">
          {SPONSOR_SLOTS.map((slot) => (
            <SponsorCard key={slot.id} slot={slot} />
          ))}
        </div>
        <button type="button" className="btn-gold game-font mt-7 min-h-12 shrink-0 rounded-lg px-8 text-lg shadow-[0_8px_28px_rgba(0,0,0,0.65)]" onClick={onNext}>
          Zum Hauptmenü
        </button>
        <div className="mt-3 text-xs text-[#9db3a8]">Taste drücken zum Überspringen · Sponsor werden: im Hauptmenü</div>
        <div className="mt-5 text-xs font-bold text-[#7d9489]">{GAME_VERSION} · {PRODUCTION_LABEL}</div>
      </div>
    </div>
  );
}

/** Ladebildschirm beim Spielstart mit Fortschrittsbalken und Tipp. */
function LoadingScreen({ loading }: { loading: { progress: number; tip: string; name: string } }) {
  const label =
    loading.progress < 35
      ? "Die Welt von Auralis wird geladen …"
      : loading.progress < 72
        ? `${loading.name} wird vorbereitet …`
        : "Grauwacht erwacht …";
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-end bg-[#070b09] px-4 pb-safe pt-safe" role="status" aria-label={`Lädt: ${loading.progress} Prozent`}>
      <div className="w-[min(94vw,620px)] pb-10 text-center">
        <div className="game-font text-4xl font-bold tracking-[0.18em] text-[#e8dcc0]" style={{ textShadow: "0 4px 24px rgba(0,0,0,0.95)" }}>
          AURALIS
        </div>
        <div className="game-font mt-1 text-base font-bold text-[#c9a24b]">{PRODUCTION_LABEL}</div>
        <div className="mt-7 flex items-end justify-between text-sm">
          <span className="font-bold text-[#e8dcc0]">{label}</span>
          <span className="game-font text-lg font-bold text-[#ffe082]">{loading.progress} %</span>
        </div>
        <div className="mt-1.5 h-3.5 overflow-hidden rounded-full border border-[#c9a24b]/60 bg-black/60" aria-hidden="true">
          <div
            className="loading-bar h-full rounded-full bg-gradient-to-r from-[#8a6a24] via-[#e0bc63] to-[#ffe082] transition-[width] duration-150 ease-out"
            style={{ width: `${loading.progress}%` }}
          />
        </div>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#cfe0d4]">{loading.tip}</p>
        <div className="mt-5 text-xs font-bold text-[#7d9489]">{GAME_VERSION}</div>
      </div>
    </div>
  );
}

/** Passwortfeld mit Auge-Symbol zum Anzeigen/Verstecken. */
function PasswordInput(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  className: string;
  fieldProps?: Record<string, unknown>;
  onEnter?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="relative block">
      <input
        aria-label={props.label}
        type={visible ? "text" : "password"}
        value={props.value}
        {...props.fieldProps}
        onChange={(e) => props.onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && props.onEnter) props.onEnter();
        }}
        className={`${props.className} pr-12`}
        autoComplete={props.autoComplete}
      />
      <button
        type="button"
        aria-label={visible ? `${props.label} verstecken` : `${props.label} anzeigen`}
        aria-pressed={visible}
        title={visible ? "Passwort verstecken" : "Passwort anzeigen"}
        className="absolute right-1 top-1/2 flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-md text-[#c9a24b]"
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </span>
  );
}

// ── Hauptmenü neu (v4.7.2, Ronny): Account → Charakter → Server ──────────
// Kein Account = erst Anmelde-Maske. Serverauswahl erst NACH Charakter.
// Hilfe / Einstellungen (inkl. Steuerung + Account) / Über uns als Fenster.
const DEVICE_KEYBINDS_KEY = "auralis-hauptmenue-keybinds-v1";
const DEVICE_SETTINGS_KEY = "auralis-hauptmenue-settings-v1";
function readDeviceKeybinds(): Record<KeybindId, string> | null {
  try {
    const raw = localStorage.getItem(DEVICE_KEYBINDS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, string>;
    const out = { ...DEFAULT_KEYBINDS };
    for (const id of Object.keys(DEFAULT_KEYBINDS) as KeybindId[]) {
      const k = (parsed[id] ?? "").toLowerCase();
      if (/^[a-z0-9]$/.test(k) && !RESERVED_KEYS.has(k)) out[id] = k;
    }
    return out;
  } catch { return null; }
}
function readDeviceSettings(): { muted?: boolean; sensitivity?: number; uiScale?: number } | null {
  try {
    const raw = localStorage.getItem(DEVICE_SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
/** Im Hauptmenü gesetzte Steuerung/Einstellungen einmalig auf den Charakter anwenden. */
function applyDeviceMenuSettings(state: { settings: Record<string, unknown> }) {
  const kb = readDeviceKeybinds();
  if (kb) { state.settings.keybinds = kb; try { localStorage.removeItem(DEVICE_KEYBINDS_KEY); } catch { /* egal */ } }
  const ds = readDeviceSettings();
  if (ds) {
    if (typeof ds.muted === "boolean") state.settings.muted = ds.muted;
    if (typeof ds.sensitivity === "number") state.settings.sensitivity = ds.sensitivity;
    if (typeof ds.uiScale === "number") state.settings.uiScale = ds.uiScale;
    try { localStorage.removeItem(DEVICE_SETTINGS_KEY); } catch { /* egal */ }
  }
}

const CHANGELOG_AKTUELL: { titel: string; punkte: string[] }[] = [
  {
    titel: "v5.2.1 – Koordinaten, Konfetti raus, Performance",
    punkte: [
      "📍 Koordinaten immer sichtbar: oben bei Zone/Uhr stehen jetzt X/Y/Z und Blickwinkel – Screenshot schicken reicht, dann weiß jeder genau, wo du stehst. Im Editor zeigt die Statusleiste unten Kamera-Koordinaten, Blickwinkel und Auswahl-Position.",
      "🎉 Konfetti entfernt: Schmetterlings-Rechtecke, fallende Blätter und Pollen-Partikel sind raus – Natur bleibt, Silvester nicht. Wetter (Regen/Schnee) und Schornsteinrauch bleiben.",
      "⚡ Performance ohne Grafikverlust: Detail-Vegetation (Gras/Blumen/Farne) wird jenseits von 140 m nicht mehr gezeichnet (dort subpixel-klein), Instanz-Chunks feiner geschnitten. Schärfe, Sichtweite, Texturen und Schatten unverändert – keine automatische Qualitätsstufe.",
    ],
  },
  {
    titel: "Stufe 52 / v5.2 – Landschaft von Fraktion 1 wie New World",
    punkte: [
      "🌿 Die Landschaft von Fraktion 1 ist neu und viel dichter: Blumenwiesen mit Lupinen, hohes Gras, Farne und Büsche, dichtere Laub- und Tannenwälder, Felsen mit Moos, Zäune an Wegen und Weiden, Laternen und blaue Banner mit Gold-Kompass an Toren und Brücke.",
      "Kisten, Fässer, Karren und Heuballen beleben die Straßen, Schornsteinrauch steigt über den Städten, Schmetterlinge flattern über den Wiesen, mehr Vögel und Rehe sind unterwegs – und am Horizont steht eine ferne Schneeberg-Kette. Sattere Wiesen-Farben und mehr Wolken dazu.",
      "Alles instanziiert gebaut, damit es nicht ruckelt (Detail-Layer geht auf Grafik „niedrig“ aus); Wege, Türen, Plätze und Wasser bleiben frei, Bäume/Felsen/Zäune/Laternen/Karren haben echte Kollision. Die Tiefenstadt aus Stufe 51 bleibt: Zug ab Grauwacht, alle Berufe, Bank nur vor Ort, 20er-Raid „Das Tiefenherz“. Ehrlich: Mitspieler sind weiter simuliert, neue NPCs noch nicht eigens vertont.",
    ],
  },
  {
    titel: "Stufe 51 / v5.1 – Neutrale Tiefenstadt (480 × 480 m)",
    punkte: [
      "🕊️ Die neutrale Tiefenstadt ist da: Vom neuen Tiefenbahnhof in Grauwacht (Südwest, Schaffnerin Mila) fährt die Tiefenbahn kostenlos in die größte Stadt von Auralis – 480 × 480 m, über viermal so groß wie Grauwacht, voll dekoriert mit über 70 Häusern, schönen Plätzen, Brunnen, Statuen, Kristallen und Laternen. Dort ist kein Kampf und es gibt nur freundliche NPCs: alle Fraktionen gemeinsam.",
      "Meisterhallen mit allen Berufen (+50 %) im Norden, Markt der vier Banner und Bank mit Lagerplätzen (nur vor Ort, niemals über das Menü) im Osten, Wohnviertel mit Gasthaus/Barbier/Makler, Tiefenstall und Begleiterhaus im Westen, vier Botschaften am Friedensplatz (vierte noch versiegelt), Hauptbahnhof und innerstädtische Tiefenbahn im Süden.",
      "Kleine Tiefenstadt-Quests plus Endgame-Kette „Das Tiefenherz“ und riesiger 20er-Raid unter der Stadt (Mindestlevel 38, empfohlen Lv. 40, 19 Mitspieler simuliert, Endboss: König unter dem Berg).",
      "Draußen gilt: Nur deine eigene Hauptstadt und die Tiefenstadt sind sicher – fremde Fraktionsstädte warnen dich und beschießen dich dann mit Stadtwachen und Verteidigern (simuliert). Neue Charaktere starten in ihrer eigenen Fraktions-Hauptstadt. Ehrlich: Mitspieler sind weiter simuliert, neue NPCs noch nicht eigens vertont.",
    ],
  },
  {
    titel: "Stufe 50 / v5.0 – Neues Startbild",
    punkte: [
      "Neuer Startbildschirm statt leer und dunkel: Grauwacht mit Marktplatz und Fachwerkhäusern bei Sonnenaufgang, Berge und Schloss dahinter, dein Held groß rechts mit Schwert und Schild, Mitte groß „AURALIS“ und „Produktion von Boses“, Weiter-Knopf genau auf der Plakette. Backup vom alten Standard liegt bereit (Branch backup/stufe-49) – gefällt es dir nicht, machen wir wieder Standard.",
    ],
  },
  {
    titel: "Stufe 49 / v4.9 – Tasche groß, Haus exakt, Dungeon-Teleporter",
    punkte: [
      "Charakter-Fenster neu sortiert: oben die große Charakter-Show mit breiten Plätzen, darunter über die volle Breite die Tasche mit AW-Unterschied unter jedem Teil – nichts mehr gequetscht oder abgeschnitten.",
      "Haus-Innenraum wird je Ausbaustufe exakt neu gebaut statt skaliert: Außen- und Trennwände stoßen bündig aneinander, Boden/Decke enden exakt an der Wand, Möbel stehen bündig und jede Kollision sitzt genau auf der sichtbaren Wand – keine versetzten oder unsichtbaren Wände, kein zweiter Raum daneben. Minimap-Grundriss passt exakt zum gebauten Haus.",
      "Am Dungeon- und Raid-Ende steht hinter dem Endboss ein Teleporter, der dich genau dorthin zurückbringt, wo du reingegangen bist (Welt-Portal oder Grauwacht).",
    ],
  },
  {
    titel: "v4.8.1–v4.8.3 – Mauern, Festung, Ladebildschirm",
    punkte: [
      "Handwerksviertel-Mauern und Festung Sturmwacht neu (editor-bearbeitbar), Editor v1.8.5. Welt wird erst beim Betreten gebaut, echter Ladebildschirm mit Fortschritt, 3D bleibt aus, bis die Welt fertig ist.",
    ],
  },
  {
    titel: "Stufe 48 / v4.8 – Rainers 9 Fixes",
    punkte: [
      "Zeitrennen im Stall startet auch ohne vorheriges Aufsitzen – du wirst automatisch aufs Reittier gesetzt. Tasche im Charakter-Fenster vollständig sichtbar, nichts mehr abgeschnitten.",
      "Eigenen Namen in den Einstellungen abschaltbar. Haus-Erweiterung komplett: Decke, Licht in jedem Raum, keine schwarzen/unsichtbaren Wände. Karten-Pfeile auf Minimap und M-Karte deutlich kleiner.",
      "NPCs grüßen nur einmal bei 10 m (5 Min. Pause), Quest-Annahme liest die Quest vor. Basar-Schild genau mittig bei den Basar-NPCs, beidseitig lesbar.",
      "Angeln wie in New World: Schwimmer antäuschen, verschwindet beim Biss, ziehen, Linksklick halten/einholen, Spannung beachten. Deutsche Sprachausgabe: automatisch beste Stimme, „Stimme testen“ immer hörbar.",
    ],
  },
  {
    titel: "Stufe 47 / v4.7 – Dienste in der Welt, Menü nur Info",
    punkte: [
      "Craften nur an Stationen bei den Meistern, Markt & Lager bei Händler Bero / Lagerverwalterin Greta, Reittiere & Rennen im Stall (Frieda, Grauwacht), Begleiter bei Jäger Wulfhart, Barbierhaus mit Lotta, Häuser nur bei Maklerin Freya.",
      "Kein Kauf-Cap beim NPC-Händler (×1/×10/×50), Rennen-Spawn behoben, „Charakter zurücksetzen“ (10 m) im Menü, NPCs grüßen nur beim Näherkommen und sind besser sichtbar.",
      "Sprachausgabe (499 Zeilen) und Cloud-Konten bleiben erhalten; neue NPCs sind noch nicht eigens vertont.",
    ],
  },
  {
    titel: "v4.7.1 – Menüoberfläche Medieval",
    punkte: ["ESC-Menü mit Kategorien-Spalte links statt Scroll-Leisten, dunkler Medieval-Look mit Messing-Rahmen."],
  },
  {
    titel: "v4.7.2 – Hauptmenü & Login neu",
    punkte: ["Ablauf Account → Charakter → Server, Hilfe-/Einstellungen-/Über-uns-Fenster, Steuerung mit Tastatur-Grafik direkt im Hauptmenü einstellbar."],
  },
];

function MenuModal(props: { titel: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-3" role="dialog" aria-modal="true" aria-label={props.titel} onClick={props.onClose}>
      <div className={`plate max-h-[92dvh] w-full overflow-y-auto rounded-2xl p-5 ${props.wide ? "max-w-3xl" : "max-w-xl"}`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="game-font text-xl font-bold text-[#ffe082]">◆ {props.titel} ◆</div>
          <button type="button" aria-label="Fenster schließen" className="btn-dark flex min-h-10 w-10 items-center justify-center rounded-lg" onClick={props.onClose}><X size={18} /></button>
        </div>
        {props.children}
      </div>
    </div>,
    document.body,
  );
}

function HilfeFenster({ onClose }: { onClose: () => void }) {
  return (
    <MenuModal titel="Hilfe" onClose={onClose} wide>
      <div className="text-sm leading-relaxed text-[#cfe0d4]">
        <p><b className="text-[#ffe082]">{GAME_VERSION}</b> · {PRODUCTION_LABEL}</p>
        <p className="mt-2">Open-World-MMORPG: Hauptgeschichte gegen Malachar, den Leerenkönig, 3 Fraktionen mit Gebietskontrolle, Gilden mit begehbarer Gildenhalle, 14 Waffen, 6 Expeditionen (auch mutiert), 3 Raids (inkl. 20er-Raid „Das Tiefenherz“ in der neutralen Tiefenstadt), Welt-Events, Weltbosse und Endgame – mit gespeichertem Fortschritt pro Account.</p>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">So geht es los (Tutorial)</div>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          <li>Account anmelden oder registrieren – Charaktere gehören zu deinem Account.</li>
          <li>Charakter auswählen oder neu erstellen, danach Server wählen und starten.</li>
          <li>Quests nur beim NPC annehmen/abgeben: goldenes ! / ? über dem Kopf, <b>E</b> drücken. Questlog auf <b>J</b> ist nur Übersicht.</li>
          <li>Dienste gibt es in der Welt bei den NPCs (Stall, Barbier, Maklerin, Händler, Meister) – das ESC-Menü ist nur Info.</li>
          <li>Steuerung jederzeit unter <b>Einstellungen → Steuerung</b> hier im Hauptmenü oder im Spiel ändern.</li>
        </ol>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">Was du aktuell machen kannst</div>
        <p className="mt-1">Hauptstory & Gebiets-Quests, Dungeons/Expeditionen/Raids, Angeln ★1–★5, Haus & Lager in 4 Stufen, Reiten ab Level 20 + Reitrennen, Fährstege, Basar mit 8 Ständen, Gilden, Fraktionskrieg und Endgame. Ehrlich: Mitspieler/Kampf sind simuliert, echtes Echtzeit-Multiplayer kommt mit dem Dedicated Server.</p>
        <div className="game-font mt-4 font-bold text-[#c9a24b]">Aktueller Changelog</div>
        {CHANGELOG_AKTUELL.map((c) => (
          <div key={c.titel} className="mt-2 rounded-lg border border-[#c9a24b]/50 bg-black/30 px-3 py-2">
            <b className="text-[#ffe082]">{c.titel}</b>
            <ul className="mt-1 list-disc space-y-1 pl-5">{c.punkte.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ))}
      </div>
    </MenuModal>
  );
}

const KEYBOARD_ROWS = ["1234567890", "qwertzuiop", "asdfghjkl", "yxcvbnm"];
function SteuerungEditor() {
  const [kb, setKb] = useState<Record<KeybindId, string>>(() => readDeviceKeybinds() ?? { ...DEFAULT_KEYBINDS });
  const [capturing, setCapturing] = useState<KeybindId | null>(null);
  const [msg, setMsg] = useState("");
  function assign(id: KeybindId, key: string) {
    if (!/^[a-z0-9]$/.test(key) || RESERVED_KEYS.has(key)) { setMsg(`Taste „${key.toUpperCase()}“ ist reserviert (Bewegung/Menüs).`); return; }
    const clash = (Object.keys(kb) as KeybindId[]).find((x) => x !== id && kb[x] === key);
    if (clash) { setMsg(`Taste „${key.toUpperCase()}“ ist schon für „${KEYBIND_LABELS[clash]}“ belegt.`); return; }
    const next = { ...kb, [id]: key };
    setKb(next); setCapturing(null);
    try { localStorage.setItem(DEVICE_KEYBINDS_KEY, JSON.stringify(next)); } catch { /* egal */ }
    setMsg(`„${KEYBIND_LABELS[id]}“ liegt jetzt auf ${key.toUpperCase()} – wird beim Spielstart übernommen.`);
  }
  useEffect(() => {
    if (!capturing) return undefined;
    const onKey = (e: KeyboardEvent) => { e.preventDefault(); if (e.key !== "Escape") assign(capturing, e.key.toLowerCase()); else setCapturing(null); };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capturing, kb]);
  const boundBy = new Map(Object.entries(kb).map(([id, k]) => [k, id as KeybindId]));
  return (
    <div>
      <p className="text-sm text-[#cfe0d4]">Aktion anklicken, dann Taste drücken – oder direkt auf eine Taste in der Tastatur-Grafik klicken. Gold = belegt, grau = reserviert (WASD/Menüs).</p>
      <div className="mt-3 space-y-1.5" aria-label="Tastatur-Grafik">
        {KEYBOARD_ROWS.map((row, ri) => (
          <div key={row} className="flex justify-center gap-1.5" style={{ paddingLeft: ri * 14 }}>
            {row.split("").map((k) => {
              const bound = boundBy.get(k);
              const reserved = RESERVED_KEYS.has(k);
              return (
                <button key={k} type="button" disabled={!capturing || reserved}
                  aria-label={`Taste ${k.toUpperCase()}${bound ? `, belegt für ${KEYBIND_LABELS[bound]}` : reserved ? ", reserviert" : ""}`}
                  title={bound ? KEYBIND_LABELS[bound] : reserved ? "Reserviert" : k.toUpperCase()}
                  className={`flex h-11 w-10 items-center justify-center rounded-md border text-sm font-bold ${bound ? "border-[#c9a24b] bg-[#c9a24b]/25 text-[#ffe082]" : reserved ? "border-[#2a3a33] bg-black/40 text-[#5f7268]" : "border-[#3a4a42] bg-black/30 text-[#cfe0d4]"} ${capturing && !reserved ? "cursor-pointer hover:border-[#ffe082]" : ""}`}
                  onClick={() => capturing && assign(capturing, k)}>
                  {k.toUpperCase()}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center gap-1.5 pt-1 text-[11px] text-[#9db3a8]">
          <span className="rounded-md border border-[#2a3a33] bg-black/40 px-6 py-2">Leertaste = Ausweichen</span>
          <span className="rounded-md border border-[#2a3a33] bg-black/40 px-4 py-2">Esc = Menü</span>
          <span className="rounded-md border border-[#2a3a33] bg-black/40 px-4 py-2">Maus = Kamera</span>
        </div>
      </div>
      <div className="mt-4 space-y-1.5">
        {(Object.keys(KEYBIND_LABELS) as KeybindId[]).map((id) => (
          <div key={id} className="flex items-center justify-between gap-3 rounded-md bg-black/30 px-3 py-1.5 text-sm">
            <span className="text-[#cfe0d4]">{KEYBIND_LABELS[id]}</span>
            <button type="button" aria-pressed={capturing === id}
              className={`${capturing === id ? "btn-gold" : "btn-dark"} min-h-9 min-w-24 rounded-md px-3 text-xs font-bold`}
              onClick={() => { setCapturing(capturing === id ? null : id); setMsg(""); }}>
              {capturing === id ? "Taste drücken …" : `Taste ${kb[id].toUpperCase()} ändern`}
            </button>
          </div>
        ))}
      </div>
      {msg && <div className="mt-2 rounded-md bg-black/40 px-3 py-2 text-sm font-bold text-[#ffe0b2]" role="status">{msg}</div>}
      <button type="button" className="btn-dark mt-3 min-h-10 rounded-md px-4 text-sm font-bold"
        onClick={() => { setKb({ ...DEFAULT_KEYBINDS }); try { localStorage.setItem(DEVICE_KEYBINDS_KEY, JSON.stringify(DEFAULT_KEYBINDS)); } catch { /* egal */ } setMsg("Standard-Belegung wiederhergestellt."); }}>
        Standard-Belegung
      </button>
      <p className="mt-3 text-xs leading-relaxed text-[#9db3a8]">Feste Tasten: WASD bewegen · Maus Kamera · Linksklick Angriff · rechte Maustaste Blocken · Leertaste Ausweichen · Shift Sprint · 1–3 Fähigkeiten · I Inventar · J Questlog · M Karte · C Charakter · Esc Menü. Handy: Joystick + Buttons.</p>
    </div>
  );
}

function MenuScreen(props: {
  characters: { id: string; name: string; level: number; faction: string; updated_at: string }[];
  loading: boolean;
  playLoading: boolean;
  isFullscreen: boolean;
  account: LocalAccount | null;
  onToggleFullscreen: () => void;
  onShowPartners: () => void;
  onAuth: (account: LocalAccount, remember: boolean) => void;
  onLogout: () => void;
  onDeleteAccount: (account: LocalAccount) => Promise<void>;
  onPlay: (id: string, server: string) => void;
  onDelete: (id: string) => void;
  onCreate: (server: string) => void;
}) {
  const account = props.account;
  const [step, setStep] = useState<"account" | "charakter" | "server">(account ? "charakter" : "account");
  const [selectedChar, setSelectedChar] = useState<string | null>(null);
  const [pendingCreate, setPendingCreate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [fenster, setFenster] = useState<"hilfe" | "einstellungen" | "ueber" | null>(null);
  const [settingsTab, setSettingsTab] = useState<"allgemein" | "steuerung" | "account">("allgemein");
  const [showCredits, setShowCredits] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [identifier, setIdentifier] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [remember, setRemember] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [serverId, setServerId] = useState("grauwacht");
  const [showPwChange, setShowPwChange] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPw2, setNewPw2] = useState("");
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [deletePw, setDeletePw] = useState("");
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [devSettings, setDevSettings] = useState(() => readDeviceSettings() ?? {});
  const selectedServer = serverDef(serverId);
  const selectedLoad = serverLoad(selectedServer);
  const char = props.characters.find((c) => c.id === selectedChar) ?? null;

  useEffect(() => { if (!account) { setStep("account"); setSelectedChar(null); setPendingCreate(false); } }, [account]);

  async function submitAuth() {
    if (authBusy) return;
    setAuthError(""); setAuthNotice("");
    if (authMode === "register" && password.trim() !== password2.trim()) { setAuthError("Die beiden Passwörter stimmen nicht überein – bitte gleich eingeben."); return; }
    setAuthBusy(true);
    try {
      const result = authMode === "register" ? await registerAccount(username, email, password) : await loginAccount(identifier, password);
      if (!result.ok) { setAuthError(result.error); return; }
      void firebaseEnsureAccount(result.account.email, password, result.account.username);
      setPassword(""); setPassword2("");
      props.onAuth(result.account, remember);
      setAuthNotice(authMode === "register" ? `Account „${result.account.username}“ erstellt und eingeloggt.` : `Willkommen zurück, ${result.account.username}!`);
      setStep("charakter");
    } catch { setAuthError("Anmeldung fehlgeschlagen – bitte erneut versuchen."); }
    finally { setAuthBusy(false); }
  }
  async function submitPasswordChange() {
    if (!account || authBusy) return;
    setAuthError(""); setAuthNotice("");
    if (newPw.trim() !== newPw2.trim()) { setAuthError("Die beiden neuen Passwörter stimmen nicht überein."); return; }
    setAuthBusy(true);
    try {
      const result = await changeAccountPassword(account, currentPw, newPw);
      if (!result.ok) { setAuthError(result.error); return; }
      props.onAuth(result.account, remember);
      setCurrentPw(""); setNewPw(""); setNewPw2(""); setShowPwChange(false);
      setAuthNotice("Passwort geändert. Ab jetzt gilt nur noch das neue Passwort.");
    } finally { setAuthBusy(false); }
  }
  async function submitDeleteAccount() {
    if (!account || authBusy) return;
    setAuthError(""); setAuthNotice("");
    if (!deleteConfirmed) { setAuthError("Bitte bestätige mit dem Häkchen, dass Account und Charaktere gelöscht werden sollen."); return; }
    setAuthBusy(true);
    try {
      const deletion = await deleteAccountAny(account, deletePw);
      if (!deletion.ok) { setAuthError(deletion.error); return; }
      await props.onDeleteAccount(account);
      setDeletePw(""); setDeleteConfirmed(false); setShowDeleteAccount(false); setFenster(null);
      setAuthNotice("Account gelöscht. Du kannst dich jederzeit neu registrieren.");
    } finally { setAuthBusy(false); }
  }
  function saveDevSettings(patch: Record<string, unknown>) {
    const next = { ...devSettings, ...patch };
    setDevSettings(next);
    try { localStorage.setItem(DEVICE_SETTINGS_KEY, JSON.stringify(next)); } catch { /* egal */ }
  }

  const inputClass = "mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-3 text-base text-[#e8dcc0] outline-none focus:border-[#c9a24b]";
  const steps: { id: typeof step; label: string }[] = [
    { id: "account", label: "1 · Account" },
    { id: "charakter", label: "2 · Charakter" },
    { id: "server", label: "3 · Server" },
  ];

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-gradient-to-t from-black/85 via-black/25 to-transparent pb-safe">
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col px-3 pb-6 pt-6 sm:px-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="game-font text-5xl font-bold tracking-[0.14em] text-[#e8dcc0] sm:text-6xl" style={{ textShadow: "0 4px 24px rgba(0,0,0,0.9)" }}>AURALIS</div>
            <div className="game-font mt-1 text-lg italic text-[#c9a24b]">Eine neue Welt wartet auf deine Klinge</div>
            <div className="mt-1 text-sm font-bold text-[#ffe082]">{GAME_VERSION} · {PRODUCTION_LABEL}</div>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Hauptmenü">
            <button type="button" className="btn-dark flex min-h-11 items-center gap-2 rounded-lg px-4 font-bold" onClick={() => setFenster("hilfe")}><HelpCircle size={18} /> Hilfe</button>
            <button type="button" className="btn-dark flex min-h-11 items-center gap-2 rounded-lg px-4 font-bold" onClick={() => setFenster("einstellungen")}><Settings size={18} /> Einstellungen</button>
            <button type="button" className="btn-dark flex min-h-11 items-center gap-2 rounded-lg px-4 font-bold" onClick={() => setFenster("ueber")}><Info size={18} /> Über uns</button>
          </nav>
        </div>

        <div className="plate mt-4 rounded-xl border-2 border-[#c9a24b] px-4 py-3 shadow-[0_0_28px_rgba(201,162,75,0.35)]" role="note" aria-label="Aktueller Changelog v5.2.1">
          <div className="game-font text-lg font-bold text-[#ffe082]">✦ NEU: {CHANGELOG_AKTUELL[0]!.titel} ✦</div>
          <p className="mt-1 text-sm leading-relaxed text-[#e8dcc0]">{CHANGELOG_AKTUELL[0]!.punkte[0]}</p>
          <button type="button" className="btn-gold mt-2 min-h-9 rounded-md px-3 text-xs font-bold" onClick={() => setFenster("hilfe")}>Ganzen Changelog in der Hilfe lesen</button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" aria-label="Ablauf">
          {steps.map((s) => {
            const erreichbar = s.id === "account" || (s.id === "charakter" && !!account) || (s.id === "server" && !!account && (!!char || pendingCreate));
            return (
              <button key={s.id} type="button" disabled={!erreichbar} aria-current={step === s.id ? "step" : undefined}
                className={`${step === s.id ? "btn-gold" : "btn-dark"} min-h-11 flex-1 rounded-lg px-3 font-bold disabled:opacity-40`}
                onClick={() => erreichbar && setStep(s.id)}>{s.label}</button>
            );
          })}
        </div>

        {authError && <div className="mt-3 rounded-md bg-red-900/50 px-3 py-2 text-sm font-bold text-red-100" role="alert">{authError}</div>}
        {authNotice && <div className="mt-3 rounded-md bg-green-900/50 px-3 py-2 text-sm font-bold text-green-100" role="status">{authNotice}</div>}

        <div className="plate mx-auto mt-4 w-full max-w-2xl rounded-xl p-5">
          {step === "account" && !account && (
            <div>
              <div className="game-font mb-3 flex items-center gap-2 text-lg font-bold text-[#c9a24b]"><User size={20} /> Erst Account anmelden</div>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Login oder Registrierung">
                <button type="button" aria-pressed={authMode === "login"} className={`${authMode === "login" ? "btn-gold" : "btn-dark"} min-h-11 rounded-md font-bold`} onClick={() => { setAuthMode("login"); setAuthError(""); }}>Einloggen</button>
                <button type="button" aria-pressed={authMode === "register"} className={`${authMode === "register" ? "btn-gold" : "btn-dark"} min-h-11 rounded-md font-bold`} onClick={() => { setAuthMode("register"); setAuthError(""); }}>Registrieren</button>
              </div>
              {authMode === "register" ? (
                <>
                  <label className="mt-3 block text-sm"><span className="font-bold text-[#cfe0d4]">Benutzername</span>
                    <input aria-label="Benutzername" value={username} {...FIELDS.registerAccount.username} onChange={(e) => setUsername(e.target.value)} className={inputClass} autoComplete="username" placeholder="z. B. Rainer" /></label>
                  <label className="mt-2 block text-sm"><span className="font-bold text-[#cfe0d4]">E-Mail-Adresse</span>
                    <input aria-label="E-Mail-Adresse" type="email" value={email} {...FIELDS.registerAccount.email} onChange={(e) => setEmail(e.target.value)} className={inputClass} autoComplete="email" placeholder="name@beispiel.de" /></label>
                </>
              ) : (
                <label className="mt-3 block text-sm"><span className="font-bold text-[#cfe0d4]">E-Mail-Adresse oder Benutzername</span>
                  <input aria-label="E-Mail-Adresse oder Benutzername" value={identifier} {...FIELDS.loginAccount.identifier} onChange={(e) => setIdentifier(e.target.value)} className={inputClass} autoComplete="username" placeholder="name@beispiel.de oder Benutzername" /></label>
              )}
              <label className="mt-2 block text-sm"><span className="font-bold text-[#cfe0d4]">Passwort</span>
                <PasswordInput label="Passwort" value={password} fieldProps={{ ...FIELDS.registerAccount.password }} onChange={setPassword} onEnter={() => { if (authMode === "login") void submitAuth(); }} className={inputClass} autoComplete={authMode === "register" ? "new-password" : "current-password"} /></label>
              {authMode === "register" && (
                <label className="mt-2 block text-sm"><span className="font-bold text-[#cfe0d4]">Passwort wiederholen</span>
                  <PasswordInput label="Passwort wiederholen" value={password2} fieldProps={{ ...FIELDS.registerAccount.password }} onChange={setPassword2} onEnter={() => void submitAuth()} className={inputClass} autoComplete="new-password" /></label>
              )}
              <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#cfe0d4]">
                <input type="checkbox" aria-label="Eingeloggt bleiben" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 accent-[#c9a24b]" />
                Eingeloggt bleiben (30 Tage auf diesem Gerät)
              </label>
              <button type="button" disabled={authBusy} className="btn-gold game-font mt-1 min-h-12 w-full rounded-lg text-lg disabled:opacity-50" onClick={() => void submitAuth()}>
                {authBusy ? "Bitte warten …" : authMode === "login" ? "Einloggen & Charakter wählen" : "Account erstellen & Charakter wählen"}
              </button>
              <p className="mt-2 text-xs leading-relaxed text-[#9db3a8]">Passwort nur als gesalzener Hash, nie Klartext. Charaktere gehören zu deinem Account – ein anderer Account sieht andere Charaktere. Danach geht es zur Charakterauswahl, erst dann zur Serverauswahl.</p>
            </div>
          )}

          {step === "account" && account && (
            <div className="text-center">
              <div className="game-font text-lg font-bold text-[#c9a24b]">Eingeloggt als {account.username}</div>
              <p className="mt-1 text-sm text-[#9db3a8]">{account.email} · {account.source === "server" ? "Server-Account" : "Account lokal auf diesem Gerät"} · Account-Einstellungen findest du unter Einstellungen → Account.</p>
              <button type="button" className="btn-gold game-font mt-4 min-h-12 w-full rounded-lg text-lg" onClick={() => setStep("charakter")}>Weiter zur Charakterauswahl</button>
            </div>
          )}

          {step === "charakter" && account && (
            <div>
              <div className="game-font mb-1 text-lg font-bold text-[#c9a24b]">Charakter auswählen ({props.characters.length}/{CHARACTER_SLOTS})</div>
              <p className="mb-3 text-sm text-[#9db3a8]">Erst Charakter, danach Server – so wie es sich gehört, {account.username}.</p>
              {props.loading && <div className="py-3 text-sm text-[#9db3a8]">Spielstände werden geladen …</div>}
              <div className="flex flex-col gap-2">
                {Array.from({ length: CHARACTER_SLOTS }, (_, slot) => {
                  const c = props.characters[slot];
                  if (!c) return (
                    <button key={`empty-${slot}`} type="button" aria-pressed={pendingCreate}
                      aria-label={`Freier Charakterplatz ${slot + 1}: neuen Charakter erstellen`}
                      className={`${pendingCreate ? "btn-gold" : "btn-dark"} flex min-h-14 items-center gap-2 rounded-lg border-dashed px-3 text-left`}
                      onClick={() => { setPendingCreate(true); setSelectedChar(null); }}>
                      <UserPlus size={20} /><span><b>Freier Platz {slot + 1} – neuer Charakter</b><span className="block text-xs opacity-80">Erstellen, danach Server wählen</span></span>
                    </button>
                  );
                  const active = selectedChar === c.id;
                  return (
                    <div key={c.id} className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${active ? "border-[#c9a24b] bg-[#c9a24b]/15" : "border-[#3a4a42] bg-black/30"}`}>
                      <button type="button" aria-pressed={active} aria-label={`Charakter ${c.name} auswählen`} className="min-w-0 flex-1 text-left"
                        onClick={() => { setSelectedChar(c.id); setPendingCreate(false); }}>
                        <span className="block truncate font-bold text-[#e8dcc0]"><span className="mr-1.5 rounded bg-[#2a3a33] px-1.5 py-0.5 text-[11px] text-[#9db3a8]">Platz {slot + 1}</span>{c.name} {active ? "◆ ausgewählt" : ""}</span>
                        <span className="block text-xs text-[#9db3a8]">Level {c.level} · {FACTIONS[c.faction as FactionId]?.name ?? c.faction} · {new Date(c.updated_at).toLocaleDateString("de-DE")}</span>
                      </button>
                      {confirmDelete === c.id ? (
                        <>
                          <button type="button" className="btn-dark min-h-9 rounded-md px-2 text-xs" onClick={() => setConfirmDelete(null)}>Abbrechen</button>
                          <button type="button" className="min-h-9 rounded-md bg-red-900 px-2 text-xs font-bold text-red-100" onClick={() => { props.onDelete(c.id); setConfirmDelete(null); if (selectedChar === c.id) setSelectedChar(null); }}>Wirklich löschen</button>
                        </>
                      ) : (
                        <button type="button" aria-label={`${c.name} löschen`} className="btn-dark flex min-h-10 w-10 items-center justify-center rounded-md" onClick={() => setConfirmDelete(c.id)}><Trash2 size={16} /></button>
                      )}
                    </div>
                  );
                })}
              </div>
              <button type="button" disabled={!char && !pendingCreate} className="btn-gold game-font mt-4 min-h-12 w-full rounded-lg text-lg disabled:opacity-40" onClick={() => setStep("server")}>
                {char ? `Mit ${char.name} weiter zur Serverauswahl` : pendingCreate ? "Neuen Charakter erstellen – weiter zur Serverauswahl" : "Bitte erst Charakter auswählen"}
              </button>
            </div>
          )}

          {step === "server" && account && (char || pendingCreate) && (
            <div>
              <div className="game-font mb-1 flex items-center gap-2 text-lg font-bold text-[#c9a24b]"><Server size={20} /> Serverauswahl</div>
              <p className="mb-3 text-sm text-[#9db3a8]">{char ? `Charakter: ${char.name} (Level ${char.level})` : "Neuer Charakter wird erstellt"} · Auslastung & Warteschlange simuliert.</p>
              <div className="flex flex-col gap-2" role="radiogroup" aria-label="Server wählen">
                {GAME_SERVERS.map((srv) => {
                  const st = serverLoad(srv);
                  const active = srv.id === serverId;
                  return (
                    <button key={srv.id} type="button" role="radio" aria-checked={active}
                      aria-label={`Server ${srv.name}, ${srv.kind}, Auslastung ${st.label} ${st.load} Prozent${st.queue > 0 ? `, Warteschlange ${st.queue}` : ""}`}
                      className={`rounded-lg border px-3 py-2 text-left ${active ? "border-[#c9a24b] bg-[#c9a24b]/10" : "border-[#3a4a42] bg-black/30"}`}
                      onClick={() => setServerId(srv.id)}>
                      <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-bold text-[#e8dcc0]">{srv.name} <span className="rounded bg-[#2a3a33] px-1.5 py-0.5 text-[11px] font-bold text-[#a8e6ff]">{srv.kind}</span></span>
                        <span className="text-xs text-[#9db3a8]">{srv.region} · {st.label} ({st.load} %){st.queue > 0 ? <span className="font-bold text-[#ffb74d]"> · Warteschlange: {st.queue}</span> : ""}</span>
                      </span>
                      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-black/60" aria-hidden="true">
                        <span className="block h-full rounded-full" style={{ width: `${st.load}%`, background: st.load >= 90 ? "#e53935" : st.load >= 70 ? "#ffb74d" : "#66bb6a" }} />
                      </span>
                      <span className="mt-1 block text-xs text-[#9db3a8]">{srv.desc}</span>
                    </button>
                  );
                })}
              </div>
              {selectedLoad.queue > 0 && <div className="mt-2 rounded-md bg-[#ffb74d]/15 px-3 py-2 text-xs text-[#ffe0b2]">Server {selectedServer.name} ist voll – simulierte Warteschlange: {selectedLoad.queue}. In der Vorschau darfst du trotzdem direkt spielen.</div>}
              <div className="mt-4 flex gap-2">
                <button type="button" className="btn-dark min-h-12 flex-1 rounded-lg font-bold" onClick={() => setStep("charakter")}>Zurück zum Charakter</button>
                <button type="button" disabled={props.playLoading} className="btn-gold game-font flex min-h-12 flex-[2] items-center justify-center gap-2 rounded-lg text-lg disabled:opacity-50"
                  onClick={() => char ? props.onPlay(char.id, serverId) : props.onCreate(serverId)}>
                  <Play size={19} /> {props.playLoading ? "Lädt …" : char ? `Auf ${selectedServer.name} spielen` : `Charakter auf ${selectedServer.name} erstellen`}
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="mt-3 text-center text-xs text-[#7d9489]">{GAME_VERSION} · {PRODUCTION_LABEL} · Hilfe, Einstellungen & Über uns oben rechts</div>
      </div>

      {fenster === "hilfe" && <HilfeFenster onClose={() => setFenster(null)} />}
      {fenster === "einstellungen" && (
        <MenuModal titel="Einstellungen" onClose={() => setFenster(null)} wide>
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Einstellungen Bereiche">
            {([["allgemein", "Allgemein"], ["steuerung", "Steuerung"], ...(account ? [["account", "Account"] as const] : [])] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={settingsTab === id}
                className={`${settingsTab === id ? "btn-gold" : "btn-dark"} min-h-11 flex-1 rounded-lg px-3 font-bold`}
                onClick={() => setSettingsTab(id)}>{label}</button>
            ))}
          </div>
          {settingsTab === "allgemein" && (
            <div className="space-y-3 text-sm text-[#cfe0d4]">
              <p>Diese Einstellungen werden beim Spielstart auf deinen Charakter übernommen. Grafik, Audio und mehr gibt es zusätzlich im Spiel unter ESC → Einstellungen.</p>
              <button type="button" aria-pressed={!!devSettings.muted} className="btn-dark flex min-h-11 w-full items-center justify-center gap-2 rounded-lg font-bold" onClick={() => saveDevSettings({ muted: !devSettings.muted })}>
                {devSettings.muted ? <VolumeX size={17} /> : <Volume2 size={17} />} Ton: {devSettings.muted ? "Stumm" : "An"}
              </button>
              <label className="block font-bold">Mausempfindlichkeit: {(devSettings.sensitivity ?? 1).toFixed(1)}
                <input aria-label="Mausempfindlichkeit" type="range" min={0.4} max={2} step={0.1} value={devSettings.sensitivity ?? 1} onChange={(e) => saveDevSettings({ sensitivity: Number(e.target.value) })} className="mt-1 w-full accent-[#c9a24b]" /></label>
              <label className="block font-bold">UI-Größe: {Math.round((devSettings.uiScale ?? 1) * 100)} %
                <input aria-label="UI-Größe" type="range" min={0.85} max={1.45} step={0.05} value={devSettings.uiScale ?? 1} onChange={(e) => saveDevSettings({ uiScale: Number(e.target.value) })} className="mt-1 w-full accent-[#c9a24b]" /></label>
              <button type="button" aria-pressed={props.isFullscreen} className="btn-dark flex min-h-11 w-full items-center justify-center gap-2 rounded-lg font-bold" onClick={props.onToggleFullscreen}>
                {props.isFullscreen ? <Minimize size={17} /> : <Maximize size={17} />} {props.isFullscreen ? "Fenster" : "Vollbild"}
              </button>
            </div>
          )}
          {settingsTab === "steuerung" && <SteuerungEditor />}
          {settingsTab === "account" && account && (
            <div className="text-sm text-[#cfe0d4]">
              <p>Eingeloggt als <b className="text-[#ffe082]">{account.username}</b> · {account.email} · {account.source === "server" ? "Server-Account" : "Account lokal auf diesem Gerät"}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-dark min-h-11 flex-1 rounded-lg font-bold" onClick={() => { props.onLogout(); setFenster(null); setAuthNotice("Abgemeldet. Melde dich mit E-Mail/Benutzername und Passwort wieder an."); }}>Abmelden</button>
                <button type="button" aria-expanded={showPwChange} className="btn-dark min-h-11 flex-1 rounded-lg font-bold" onClick={() => { setShowPwChange((v) => !v); setShowDeleteAccount(false); }}>Passwort ändern</button>
                <button type="button" aria-expanded={showDeleteAccount} className="min-h-11 flex-1 rounded-lg border border-red-900 bg-red-950/60 font-bold text-red-200" onClick={() => { setShowDeleteAccount((v) => !v); setShowPwChange(false); }}>Account löschen</button>
              </div>
              {showPwChange && (
                <div className="mt-3 rounded-lg border border-[#3a4a42] bg-black/30 p-3">
                  <label className="block"><span className="font-bold">Aktuelles Passwort</span>
                    <PasswordInput label="Aktuelles Passwort" value={currentPw} fieldProps={{ ...FIELDS.changePassword.currentPassword }} onChange={setCurrentPw} className={inputClass} autoComplete="current-password" /></label>
                  <label className="mt-2 block"><span className="font-bold">Neues Passwort</span>
                    <PasswordInput label="Neues Passwort" value={newPw} fieldProps={{ ...FIELDS.changePassword.newPassword }} onChange={setNewPw} className={inputClass} autoComplete="new-password" /></label>
                  <label className="mt-2 block"><span className="font-bold">Neues Passwort wiederholen</span>
                    <PasswordInput label="Neues Passwort wiederholen" value={newPw2} fieldProps={{ ...FIELDS.changePassword.newPassword }} onChange={setNewPw2} className={inputClass} autoComplete="new-password" /></label>
                  <button type="button" disabled={authBusy} className="btn-gold mt-3 min-h-11 w-full rounded-md font-bold disabled:opacity-50" onClick={() => void submitPasswordChange()}>{authBusy ? "Bitte warten …" : "Passwort ändern"}</button>
                </div>
              )}
              {showDeleteAccount && (
                <div className="mt-3 rounded-lg border border-red-900 bg-red-950/40 p-3">
                  <div className="font-bold text-red-200">Account „{account.username}“ wirklich löschen? Alle Charaktere werden endgültig gelöscht.</div>
                  <label className="mt-2 block"><span className="font-bold">Passwort zur Bestätigung</span>
                    <PasswordInput label="Passwort zur Löschbestätigung" value={deletePw} fieldProps={{ ...FIELDS.deleteAccount.password }} onChange={setDeletePw} className={inputClass} autoComplete="current-password" /></label>
                  <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-red-100">
                    <input type="checkbox" aria-label="Löschung von Account und Charakteren bestätigen" checked={deleteConfirmed} onChange={(e) => setDeleteConfirmed(e.target.checked)} className="h-5 w-5 accent-red-500" />
                    Ja, Account und alle seine Charaktere endgültig löschen
                  </label>
                  <button type="button" disabled={authBusy} className="mt-1 min-h-11 w-full rounded-md bg-red-900 font-bold text-red-100 disabled:opacity-50" onClick={() => void submitDeleteAccount()}>{authBusy ? "Bitte warten …" : "Account endgültig löschen"}</button>
                </div>
              )}
            </div>
          )}
        </MenuModal>
      )}
      {fenster === "ueber" && (
        <MenuModal titel="Über uns" onClose={() => setFenster(null)} wide>
          <p className="text-sm leading-relaxed text-[#cfe0d4]"><b className="text-[#ffe082]">{PRODUCTION_LABEL}</b> · {GAME_VERSION}. Alle Namen, Karten und Inhalte von Auralis sind eigenständig. Danke an alle Spieler und Partner.</p>
          <div className="mt-4"><SponsorWindow /></div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" className="btn-gold col-span-2 min-h-12 rounded-lg font-bold" onClick={() => setShowInstall(true)}>⬇ Als Anwendung installieren</button>
            <button type="button" className="btn-dark flex min-h-11 items-center justify-center gap-2 rounded-lg font-bold" onClick={() => { setFenster(null); props.onShowPartners(); }}><Handshake size={17} /> Unsere Partner</button>
            <button type="button" aria-pressed={props.isFullscreen} className="btn-dark flex min-h-11 items-center justify-center gap-2 rounded-lg font-bold" onClick={props.onToggleFullscreen}>{props.isFullscreen ? <Minimize size={17} /> : <Maximize size={17} />} {props.isFullscreen ? "Fenster" : "Vollbild"}</button>
            <button type="button" className="btn-dark col-span-2 flex min-h-11 items-center justify-center gap-2 rounded-lg font-bold" onClick={() => setShowCredits(true)}><Award size={17} /> Credits</button>
          </div>
        </MenuModal>
      )}
      {showCredits && <CreditsModal onClose={() => setShowCredits(false)} />}
      {showInstall && <InstallModal onClose={() => setShowInstall(false)} />}
    </div>
  );
}


const EYE_SWATCHES = ["#4a3220", "#2e5a3c", "#2a4a7a", "#6a7a7a", "#7a4a1a", "#3a3a3a"];
const OUTFIT_SWATCHES = ["#3d4a42", "#5a2e2e", "#2e3a5a", "#4a3a1a", "#2e4a3a", "#3a2a4a"];
const FACE_SHAPES = ["Oval", "Kantig", "Rund", "Schmal"];
const BEARD_STYLES = ["Kein Bart", "Kurz", "Vollbart", "Ziegenbart"];
const BUILD_STYLES = ["Schlank", "Athletisch", "Kräftig"];
const MARKING_STYLES = ["Keine", "Narbe", "Tattoo"];

interface AppearanceValues {
  gender: "m" | "w"; skin: number; hair: number; hairColor: number;
  faceShape: number; eyeColor: number; beard: number; build: number;
  heightScale: number; marking: number; outfit: number;
}

/** Gemeinsamer Aussehen-Editor für Charaktererstellung und Barbier. */
function AppearanceEditor({ values, onChange }: {
  values: AppearanceValues;
  onChange: (patch: Partial<AppearanceValues>) => void;
}) {
  const group = (label: string, options: string[], value: number, set: (v: number) => void) => (
    <div className="mt-4">
      <div className="text-sm font-bold text-[#c9a24b]">{label}</div>
      <div className="mt-1 flex flex-wrap gap-2">
        {options.map((o, i) => (
          <button key={o} type="button" aria-pressed={value === i}
            className={`${value === i ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-3 text-sm`}
            onClick={() => set(i)}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
  const swatches = (label: string, colors: string[], value: number, set: (v: number) => void) => (
    <div className="mt-4">
      <div className="text-sm font-bold text-[#c9a24b]">{label}</div>
      <div className="mt-1 flex flex-wrap gap-2">
        {colors.map((c, i) => (
          <button key={c} type="button" aria-label={`${label} ${i + 1}`} aria-pressed={value === i}
            className="h-10 w-10 rounded-full border-2"
            style={{ background: c, borderColor: value === i ? "#c9a24b" : "#3a4a42" }}
            onClick={() => set(i)} />
        ))}
      </div>
    </div>
  );
  return (
    <div>
      <div className="mt-4 text-sm font-bold text-[#c9a24b]">Geschlecht</div>
      <div className="mt-1 flex gap-2">
        {([["m", "Männlich"], ["w", "Weiblich"]] as const).map(([g, label]) => (
          <button key={g} type="button" aria-pressed={values.gender === g}
            className={`${values.gender === g ? "btn-gold" : "btn-dark"} min-h-10 flex-1 rounded-md`}
            onClick={() => onChange({ gender: g })}>
            {label}
          </button>
        ))}
      </div>
      {swatches("Hautfarbe", SKIN_SWATCHES, values.skin, (v) => onChange({ skin: v }))}
      {group("Gesichtsform", FACE_SHAPES, values.faceShape, (v) => onChange({ faceShape: v }))}
      {swatches("Augenfarbe", EYE_SWATCHES, values.eyeColor, (v) => onChange({ eyeColor: v }))}
      {group("Frisur", HAIR_STYLES, values.hair, (v) => onChange({ hair: v }))}
      {swatches("Haarfarbe", HAIR_SWATCHES, values.hairColor, (v) => onChange({ hairColor: v }))}
      {group("Bart", BEARD_STYLES, values.beard, (v) => onChange({ beard: v }))}
      {group("Körperbau", BUILD_STYLES, values.build, (v) => onChange({ build: v }))}
      <label className="mt-4 block text-sm font-bold text-[#c9a24b]">
        Größe: {Math.round(values.heightScale * 178)} cm
        <input aria-label="Körpergröße" type="range" min={0.92} max={1.08} step={0.01}
          value={values.heightScale}
          onChange={(e) => onChange({ heightScale: Number(e.target.value) })}
          className="mt-1 w-full accent-[#c9a24b]" />
      </label>
      {group("Narben / Tattoos", MARKING_STYLES, values.marking, (v) => onChange({ marking: v }))}
      {swatches("Start-Outfit / Rüstungsfarbe", OUTFIT_SWATCHES, values.outfit, (v) => onChange({ outfit: v }))}
    </div>
  );
}

/** Spiegel & Barbier: Aussehen jederzeit ändern (kostenlos in Grauwacht). */
function BarberPanel(props: PanelProps) {
  const { s, engine } = props;
  const values: AppearanceValues = {
    gender: s.gender, skin: s.skin, hair: s.hair, hairColor: s.hairColor,
    faceShape: s.faceShape ?? 0, eyeColor: s.eyeColor ?? 0, beard: s.beard ?? 0,
    build: s.build ?? 1, heightScale: s.heightScale ?? 1, marking: s.marking ?? 0,
    outfit: s.outfit ?? 0,
  };
  return (
    <div>
      <p className="text-sm leading-relaxed text-[#cfe0d4]">
        🪞 Spiegel & Barbier: Dein Held steht groß auf der Vorschau-Bühne – ziehen dreht ihn, Mausrad zoomt. Ändere Frisur, Bart, Gesicht und Outfit –
        dein Charakter <b>{s.name}</b> bleibt mit Level, Ausrüstung und Fortschritt erhalten.
        Änderungen wirken sofort und werden gespeichert.
      </p>
      <AppearanceEditor
        values={values}
        onChange={(patch) => {
          Object.assign(s, patch);
          engine.refreshAppearance();
          props.refresh();
          props.saveNow();
        }}
      />
    </div>
  );
}

/** Ziehen = Held drehen, Mausrad = zoomen (Vorschau-Bühne). */
function PreviewDragArea({ className, onPreview }: {
  className: string;
  onPreview: (yawDelta: number, distDelta?: number) => void;
}) {
  const dragRef = useRef<{ id: number; x: number } | null>(null);
  return (
    <div
      className={className}
      role="img"
      aria-label="3D-Vorschau deines Charakters. Ziehen zum Drehen, Mausrad zum Zoomen."
      onPointerDown={(e) => {
        dragRef.current = { id: e.pointerId, x: e.clientX };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current;
        if (!drag || drag.id !== e.pointerId) return;
        onPreview((e.clientX - drag.x) * 0.012);
        drag.x = e.clientX;
      }}
      onPointerUp={() => { dragRef.current = null; }}
      onPointerCancel={() => { dragRef.current = null; }}
      onWheel={(e) => onPreview(0, e.deltaY > 0 ? 0.45 : -0.45)}
    >
      <div className="plate-soft pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold text-[#ffe082]">
        ⟲ Ziehen: drehen · Mausrad: zoomen
      </div>
    </div>
  );
}

function CreateScreen(props: {
  name: string;
  nameError: string;
  gender: "m" | "w";
  skin: number;
  hair: number;
  hairColor: number;
  appearance: Omit<AppearanceValues, "gender" | "skin" | "hair" | "hairColor">;
  onPreview: (yawDelta: number, dist?: number) => void;
  faction: FactionId;
  primary: WeaponId;
  secondary: WeaponId;
  onChange: (patch: Record<string, unknown>) => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const change = props.onChange as (patch: Partial<AppearanceValues> & {
    faction?: FactionId; primary?: WeaponId; secondary?: WeaponId; name?: string;
  }) => void;
  const zoomRef = useRef(5);
  return (
    <div className="absolute inset-0 z-40 flex flex-col overflow-hidden pb-safe sm:block">
      <PreviewDragArea
        className="relative h-[34dvh] w-full shrink-0 cursor-grab touch-none active:cursor-grabbing sm:absolute sm:inset-y-0 sm:left-[520px] sm:right-0 sm:h-auto sm:w-auto"
        onPreview={props.onPreview}
      />
      <div className="scroll-thin min-h-0 w-full flex-1 overflow-y-auto bg-gradient-to-b from-black/75 via-black/85 to-black/90 px-4 pb-8 pt-5 sm:h-full sm:w-[520px] sm:bg-gradient-to-r sm:from-black/88 sm:via-black/70 sm:to-black/35 sm:pt-8">
        <div className="game-font text-3xl font-bold">Charakter erstellen</div>
        <div className="mt-1 text-sm text-[#9db3a8]">Dein Held steht groß auf der Vorschau-Bühne – jede Änderung siehst du sofort. Ziehen dreht ihn, Mausrad zoomt.</div>

        <label htmlFor="char-name" className="mt-5 block text-sm font-bold text-[#c9a24b]">Name</label>
        <input
          id="char-name"
          value={props.name}
          maxLength={24}
          onChange={(e) => change({ name: e.target.value })}
          className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/50 px-3 text-base text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
          placeholder="Name deines Helden"
        />
        {props.nameError && <div className="mt-1 text-sm text-red-300">{props.nameError}</div>}

        <AppearanceEditor
          values={{ gender: props.gender, skin: props.skin, hair: props.hair, hairColor: props.hairColor, ...props.appearance }}
          onChange={(patch) => change(patch)}
        />
        <div className="mt-4 rounded-lg border border-[#3a4a42] bg-black/35 p-3">
          <div className="text-sm font-bold text-[#c9a24b]">Live-Vorschau</div>
          <div className="mt-2 flex items-center gap-2">
            <button type="button" aria-label="Vorschau nach links drehen" className="btn-dark min-h-10 flex-1 rounded-md text-sm" onClick={() => props.onPreview(-0.6)}>⟲ Drehen</button>
            <button type="button" aria-label="Vorschau nach rechts drehen" className="btn-dark min-h-10 flex-1 rounded-md text-sm" onClick={() => props.onPreview(0.6)}>Drehen ⟳</button>
          </div>
          <label className="mt-2 block text-xs text-[#9db3a8]">
            Zoom der Vorschau
            <input aria-label="Zoom der Vorschau" type="range" min={3.4} max={8} step={0.2} defaultValue={5}
              onChange={(e) => {
                const v = Number(e.target.value);
                props.onPreview(0, v - zoomRef.current);
                zoomRef.current = v;
              }}
              className="mt-1 w-full accent-[#c9a24b]" />
          </label>
        </div>

        <div className="mt-5 text-sm font-bold text-[#c9a24b]">Fraktion</div>
        <div className="mt-1 flex flex-col gap-2">
          {(Object.keys(FACTIONS) as FactionId[]).map((fid) => {
            const f = FACTIONS[fid];
            const active = props.faction === fid;
            return (
              <button
                key={fid}
                type="button"
                aria-pressed={active}
                className="rounded-lg border p-3 text-left"
                style={{
                  borderColor: active ? f.color : "#3a4a42",
                  background: active ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.35)",
                }}
                onClick={() => change({ faction: fid })}
              >
                <span className="game-font font-bold" style={{ color: f.color }}>{f.name}</span>
                <span className="ml-2 text-xs italic text-[#9db3a8]">„{f.motto}“</span>
                <span className="mt-1 block text-xs leading-relaxed text-[#cfe0d4]">{f.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 text-sm font-bold text-[#c9a24b]">Startwaffen (Wechsel mit X)</div>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {WEAPON_IDS.map((wid) => {
            const w = WEAPONS[wid];
            const isPrimary = props.primary === wid;
            const isSecondary = props.secondary === wid;
            return (
              <button
                key={wid}
                type="button"
                aria-pressed={isPrimary || isSecondary}
                className="rounded-lg border p-2.5 text-left"
                style={{
                  borderColor: isPrimary ? "#c9a24b" : isSecondary ? "#7fe7d2" : "#3a4a42",
                  background: "rgba(0,0,0,0.4)",
                }}
                onClick={() => {
                  if (isPrimary) return;
                  if (isSecondary) change({ primary: wid, secondary: props.primary });
                  else change({ secondary: wid });
                }}
              >
                <span className="text-sm font-bold" style={{ color: w.color }}>{w.name}</span>
                <span className="block text-[11px] text-[#9db3a8]">
                  {isPrimary ? "Primärwaffe" : isSecondary ? "Zweitwaffe" : w.kind === "melee" ? "Nahkampf" : w.kind === "ranged" ? "Fernkampf" : "Magie"}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-1 text-xs text-[#9db3a8]">Tippen wählt die Zweitwaffe. Deine zwei Startwaffen gehören dir – die übrigen 12 der 14 Waffenarten bekommst du am Markt, per Crafting oder als Beute von Elitegegnern.</div>

        <div className="mt-6 flex gap-2">
          <button type="button" className="btn-dark min-h-12 rounded-lg px-4" onClick={props.onBack}>
            Zurück
          </button>
          <button type="button" className="btn-gold game-font min-h-12 flex-1 rounded-lg text-lg" onClick={props.onStart}>
            Abenteuer beginnen
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HUD
// ─────────────────────────────────────────────────────────────────────────────

function Bar(props: { value: number; max: number; color: string; label: string; height?: number }) {
  const pct = Math.max(0, Math.min(100, (props.value / Math.max(1, props.max)) * 100));
  return (
    <div className="relative w-full overflow-hidden rounded-sm bg-black/65" style={{ height: props.height ?? 14 }}>
      <div
        className="h-full transition-[width] duration-150"
        style={{ width: `${pct}%`, background: `linear-gradient(180deg, ${props.color}, ${props.color}99)` }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-[12px] font-black tracking-wide text-white" style={{ textShadow: "0 1px 3px #000, 0 0 6px rgba(0,0,0,0.8)" }}>
        {props.label}
      </div>
    </div>
  );
}

let lastFirebaseMirrorAt = 0;
let lastFirebasePresenceAt = 0;

function Hud(props: {
  s: GameState;
  engine: Engine;
  clockLabel: string;
  activeQuest: (typeof QUESTS)[number] | undefined;
  activeStory: (typeof STORY_QUESTS)[number] | undefined;
  minimapRef: React.RefObject<HTMLCanvasElement | null>;
  panel: Panel;
  setPanel: (p: Panel) => void;
  chat: ChatMsg[];
  chatOpen: boolean;
  setChatOpen: (v: boolean) => void;
  chatInput: string;
  setChatInput: (v: string) => void;
  sendChat: () => void;
  chatChannel: ChatChannelId;
  setChatChannel: (c: ChatChannelId) => void;
  chatUnread: Record<string, number>;
  sprint: boolean;
  setSprint: (v: boolean) => void;
  minimapZoom: number;
  onMinimapZoom: (zoom: number) => void;
  mouseActive: boolean;
  onSaveTutorial: () => void;
  onLeaveGame: (logout: boolean) => void;
  onResetCharacter: () => void;
}) {
  // Raid/Dungeon: Gruppenliste kompakt, per Knopf einklappbar (Standard: zu,
  // damit das Spielfeld frei bleibt – nur Zusammenfassung sichtbar).
  const [partyListOpen, setPartyListOpen] = useState(false);
  const [questTrackerOpen, setQuestTrackerOpen] = useState(true);
  // Stufe 28.2: F9-Diagnose (GPU, Draw Calls, Dreiecke, PixelRatio,
  // Qualitätsstufe, CPU- vs. Render-Zeit) + Debug-Log-Download.
  const [diagOpen, setDiagOpen] = useState(false);
  // v5.2.2: F1 = Grafikoptionen komplett (Renderer DX11/DX12/Vulkan/
  // WebGPU-Test, Shader-Qualität, alle Detailwerte, Shader neu
  // kompilieren, Detail-Log-Snapshot).
  const [gfxOpen, setGfxOpen] = useState(false);
  const [gfxMsg, setGfxMsg] = useState("");
  const [, setGfxTick] = useState(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F9") {
        e.preventDefault();
        setDiagOpen((v) => !v);
      }
      if (e.key === "F1") {
        e.preventDefault();
        setGfxOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const { s, engine } = props;
  const hp = maxHp(s);
  const mana = maxMana(s);
  const stam = maxStamina(s);
  const weapon = WEAPONS[s.activeWeapon];
  const channelColors = CHAT_COLORS;
  const visibleChat = props.chat
    .filter((m) => props.chatChannel === "Alle" || m.channel === props.chatChannel)
    .slice(-7);
  const totalUnread = Object.values(props.chatUnread).reduce((a, b) => a + b, 0);
  const [, setTutorialTick] = useState(0);
  const tutorialSteps = [
    "Willkommen in Auralis! Bewege dich mit WASD (Handy: Joystick), die Kamera folgt der Maus. Esc öffnet das Menü (Pause), F7 gibt den Cursor frei.",
    "Klicke ins Spiel, um die Maus zu fixieren. Linksklick = Angriff, rechte Maustaste gehalten = Blocken, Leertaste = Ausweichen, Aktionsleiste unten: 1–4 Kampf, 7 Heil, 8 Mana, 9 Reiten. J = Questlog (nur Übersicht).",
    "Mit E sprichst du mit NPCs, sammelst Rohstoffe, öffnest Truhen und angelst – Angeln geht nur direkt am Wasser.",
    "Esc (oder der Menü-Button oben rechts) öffnet das Menü mit Tabs: Charakter, Inventar (I), Fähigkeiten, Quests (J), Karte (M) und Einstellungen. Kaufen, Craften, Markt & Lager gibt es nur bei NPCs/Gebäuden in der Welt – goldener Ring = Dienst. Festgesteckt? Menü → Charakter zurücksetzen.",
    "Quests nimmst du nur bei NPCs mit ! über dem Kopf an und gibst sie bei ? ab. Questlog (J) ist nur Übersicht. Viel Erfolg!",
  ];
  const tutorialStep = s.tutorialStep ?? 5;
  return (
    <>
      {tutorialStep < 5 && (
        <div className="plate absolute bottom-[384px] left-2 z-40 w-[min(86vw,340px)] rounded-xl p-3 sm:bottom-48 sm:left-4" role="status" aria-label="Tutorial">
          <div className="game-font text-sm font-bold text-[#ffe082]">🎓 Tutorial {tutorialStep + 1}/5</div>
          <p className="mt-1 text-sm leading-relaxed text-[#e8dcc0]">{tutorialSteps[tutorialStep]}</p>
          <div className="mt-2 flex gap-2">
            <button type="button" className="btn-gold min-h-10 flex-1 rounded-md px-3 text-sm"
              onClick={() => { s.tutorialStep = tutorialStep + 1; setTutorialTick((v) => v + 1); props.onSaveTutorial(); }}>
              {tutorialStep >= 4 ? "Los geht's!" : "Weiter"}
            </button>
            <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-sm"
              onClick={() => { s.tutorialStep = 5; setTutorialTick((v) => v + 1); props.onSaveTutorial(); }}>
              Überspringen
            </button>
          </div>
        </div>
      )}
      {/* Stufe 20: Oben links nur noch Name + Level als kleine Pille.
          Leben/Mana/Ausdauer/XP sitzen unten mittig bei der Aktionsleiste,
          Attributpunkte stehen im Menü (Charakter & Attribute). */}
      <div className="plate-soft absolute left-2 top-2 z-30 max-w-[46vw] rounded-full px-2.5 py-1 pt-safe sm:left-3 sm:top-3" style={{ zoom: s.settings.uiScale ?? 1, ...hudStyle(s.settings, "name", "top left") }} aria-label={`${s.name}, Level ${s.level}`}>
        <span className="game-font truncate align-middle text-sm font-bold">{s.name}</span>
        <span className="ml-1.5 align-middle text-xs font-bold text-[#c9a24b]">Lv. {s.level}</span>
      </div>

      {diagOpen && (() => {
        const d = engine.getDiagnostics();
        const row = (label: string, value: string) => (
          <div key={label} className="flex justify-between gap-3">
            <span className="text-[#9db8a4]">{label}</span>
            <span className="text-right font-semibold text-[#e8f2e4]">{value}</span>
          </div>
        );
        return (
          <div className="plate absolute left-2 top-14 z-40 w-[min(88vw,360px)] rounded-xl p-3 font-mono text-[11px] leading-relaxed sm:left-3" role="status" aria-label="F9-Diagnose">
            <div className="game-font mb-1 text-sm font-bold text-[#ffe082]">🔧 Diagnose (F9 schließt)</div>
            {d.softwareRenderer && (
              <div className="mb-1 rounded bg-[#7a1a12] px-2 py-1 font-sans text-xs font-bold text-white">
                ⚠ Software-Renderer aktiv (SwiftShader/llvmpipe) – keine echte Grafikkarte! Grafikkarten-Treiber / Browser-Hardwarebeschleunigung prüfen.
              </div>
            )}
            {row("FPS", `${d.fps} (Frame ${d.frameMs.toFixed(1)} ms)`)}
            {row("CPU Update / Render", `${d.updateMs.toFixed(1)} ms / ${d.renderMs.toFixed(1)} ms`)}
            {row("Renderer", `${d.renderer} (Einstellung: ${d.rendererSetting})`)}
            {row("GPU", d.gpu)}
            {row("Draw Calls", String(d.drawCalls))}
            {row("Dreiecke", d.triangles.toLocaleString("de-DE"))}
            {row("PixelRatio / Canvas", `${d.pixelRatio.toFixed(2)} · ${d.canvasWidth}×${d.canvasHeight}`)}
            {row("Qualität", d.quality)}
            {row("Sichtweite / Schatten", `${d.viewFar} m / ${d.shadowSize ? `${d.shadowSize}px` : "aus"}`)}
            {row("Pool-Lichter", String(d.poolLights))}
            {row("Objekte / Instanz-Chunks", `${d.sceneObjects} / ${d.instancedChunks}`)}
            {row("Geometrien / Texturen / Shader", `${d.geometries} / ${d.textures} / ${d.programs}`)}
            {row("Zone / Position", `${d.zone} · ${d.posX}, ${d.posZ}`)}
            <div className="mt-2 font-sans text-[11px] text-[#cfe0d4]">
              Debug-Log: {debugLogTarget()} · {debugLogLineCount()} Zeilen
            </div>
            <button type="button" className="btn-gold mt-1 min-h-9 w-full rounded-md px-3 font-sans text-sm"
              onClick={() => downloadDebugLog()}>
              ⬇️ Debug-Log herunterladen (auralis-debug.log)
            </button>
            <div className="mt-1 flex gap-1">
              <button type="button" className="btn-dark min-h-9 flex-1 rounded-md px-2 font-sans text-sm" onClick={() => void copyDebugLog()}>📋 Log kopieren</button>
              <button type="button" className="btn-dark min-h-9 flex-1 rounded-md px-2 font-sans text-sm" onClick={() => setDebugDetailed(!debugDetailed())}>{debugDetailed() ? "Detail-Log: AN" : "Detail-Log: AUS"}</button>
            </div>
          </div>
        );
      })()}


      {gfxOpen && (() => {
        const set = s.settings;
        const d = engine.getDiagnostics();
        const apply = (patch: Partial<GameSettings>, msg?: string) => {
          Object.assign(set, patch);
          engine.applySettings();
          engine.logGraphicsSnapshot("F1-Aenderung");
          props.onSaveTutorial();
          setGfxTick((v) => v + 1);
          if (msg) setGfxMsg(msg);
        };
        const btn = (active: boolean) => `${active ? "btn-gold" : "btn-dark"} min-h-9 rounded-md px-2 text-xs font-bold`;
        const label = (t: string) => <div className="mt-2 font-bold text-[#e8dcc0]">{t}</div>;
        const setRendererMode = async (mode: GameSettings["rendererMode"]) => {
          apply({ rendererMode: mode });
          if (mode === "webgpu") { setGfxMsg(await engine.testWebGPU()); return; }
          try {
            const r = await fetch("/__auralis/renderer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode }) });
            setGfxMsg(r.ok
              ? `Renderer ${mode.toUpperCase()} gespeichert – wirkt nach Neustart der PC-App (ANGLE-Backend wird beim Start gewählt).`
              : "Renderer gespeichert, aber PC-App nicht erreicht – wirkt nur in der Desktop-App nach Neustart.");
          } catch {
            setGfxMsg("Renderer gespeichert – im Browser ohne Wirkung, in der PC-App nach Neustart aktiv.");
          }
        };
        return (
          <div className="plate absolute right-2 top-14 z-40 max-h-[86vh] w-[min(92vw,400px)] overflow-y-auto rounded-xl p-3 text-sm sm:right-3" role="dialog" aria-label="F1 Grafikoptionen">
            <div className="game-font text-base font-bold text-[#ffe082]">🎛️ Grafikoptionen (F1 schließt)</div>
            <div className="mt-1 text-xs text-[#cfe0d4]">
              Läuft: {d.renderer} · GPU: {d.gpu} · {d.fps} FPS · {d.drawCalls} Draw Calls · {d.triangles.toLocaleString("de-DE")} Dreiecke
            </div>
            {label("Renderer / Grafik-API (PC-App, nach Neustart)")}
            <div className="mt-1 grid grid-cols-4 gap-1.5" role="group" aria-label="Renderer wählen">
              {([["vulkan", "Vulkan"], ["d3d12", "DirectX 12"], ["d3d11", "DirectX 11"], ["webgpu", "WebGPU-Test"]] as const).map(([m, t]) => (
                <button key={m} type="button" aria-pressed={set.rendererMode === m} className={btn(set.rendererMode === m)}
                  onClick={() => void setRendererMode(m)}>{t}</button>
              ))}
            </div>
            <div className="mt-1 text-xs text-[#9db3a8]">
              Vulkan = Standard (weniger Draw-Call-Overhead) · DirectX 12 = D3D11 auf DX12-Runtime ·
              DirectX 11 = alter Pfad · WebGPU nur Test (Adapter prüfen, Spiel bleibt WebGL).
              Schwarz/schlechter? Anderen Modus wählen und PC-App neu starten.
            </div>
            {label("Grafikqualität")}
            <div className="mt-1 grid grid-cols-4 gap-1.5">
              {(["niedrig", "mittel", "hoch", "ultra"] as const).map((q) => (
                <button key={q} type="button" aria-pressed={set.quality === q} className={`${btn(set.quality === q)} capitalize`}
                  onClick={() => apply({ quality: q })}>{q}</button>
              ))}
            </div>
            {label("Shader-Qualität (Schattenfilter, Texturschärfe, Lichter)")}
            <div className="mt-1 grid grid-cols-4 gap-1.5">
              {(["niedrig", "mittel", "hoch", "ultra"] as const).map((q) => (
                <button key={q} type="button" aria-pressed={set.shaderQuality === q} className={`${btn(set.shaderQuality === q)} capitalize`}
                  onClick={() => apply({ shaderQuality: q })}>{q}</button>
              ))}
            </div>
            {label(`Sichtweite: ${set.gfxViewFar ? `${set.gfxViewFar} m` : `Auto (${d.viewFar} m)`}`)}
            <input aria-label="Sichtweite" type="range" min={0} max={700} step={20} value={set.gfxViewFar}
              onChange={(e) => apply({ gfxViewFar: Number(e.target.value) })} className="w-full accent-[#c9a24b]" />
            {label(`Schärfe / PixelRatio: ${set.gfxPixelRatio ? set.gfxPixelRatio.toFixed(2) : `Auto (${d.pixelRatio.toFixed(2)})`}`)}
            <input aria-label="PixelRatio" type="range" min={0} max={2} step={0.05} value={set.gfxPixelRatio}
              onChange={(e) => apply({ gfxPixelRatio: Number(e.target.value) })} className="w-full accent-[#c9a24b]" />
            {label("Schattenauflösung")}
            <div className="mt-1 grid grid-cols-3 gap-1.5">
              {[0, 1024, 1536, 2048, 4096].map((v) => (
                <button key={v} type="button" aria-pressed={set.gfxShadowSize === v} className={btn(set.gfxShadowSize === v)}
                  onClick={() => apply({ gfxShadowSize: v })}>{v === 0 ? "Auto" : `${v}px`}</button>
              ))}
            </div>
            {label("Textur-Anisotropie")}
            <div className="mt-1 grid grid-cols-5 gap-1.5">
              {[0, 2, 4, 8, 16].map((v) => (
                <button key={v} type="button" aria-pressed={set.gfxAnisotropy === v} className={btn(set.gfxAnisotropy === v)}
                  onClick={() => apply({ gfxAnisotropy: v })}>{v === 0 ? "Auto" : `${v}×`}</button>
              ))}
            </div>
            {label(`Pool-Lichter: ${set.gfxPoolLights === 0 ? `Auto (${d.poolLights})` : set.gfxPoolLights < 0 ? "Aus" : set.gfxPoolLights}`)}
            <input aria-label="Pool-Lichter" type="range" min={-1} max={14} step={1} value={set.gfxPoolLights}
              onChange={(e) => apply({ gfxPoolLights: Number(e.target.value) })} className="w-full accent-[#c9a24b]" />
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button type="button" aria-pressed={set.gfxVegetation} className={btn(set.gfxVegetation)}
                onClick={() => apply({ gfxVegetation: !set.gfxVegetation })}>🌿 Detail-Vegetation: {set.gfxVegetation ? "An" : "Aus"}</button>
              <button type="button" aria-pressed={set.gfxLightShafts} className={btn(set.gfxLightShafts)}
                onClick={() => apply({ gfxLightShafts: !set.gfxLightShafts })}>☀️ Lichtschächte: {set.gfxLightShafts ? "An" : "Aus"}</button>
              <button type="button" aria-pressed={set.showFps} className={btn(set.showFps)}
                onClick={() => apply({ showFps: !set.showFps })}>FPS-Anzeige: {set.showFps ? "An" : "Aus"}</button>
              <button type="button" className={btn(false)}
                onClick={() => { engine.logGraphicsSnapshot("F1-manuell"); setGfxMsg("Detail-Snapshot ins Debug-Log geschrieben (auralis-debug.log)."); }}>
                📋 Detail-Log schreiben</button>
            </div>
            <button type="button" className="btn-gold mt-2 min-h-11 w-full rounded-md px-3 font-bold"
              onClick={() => { const r = engine.recompileShaders(); setGfxMsg(`Shader neu kompiliert: ${r.materials} Materialien, ${r.programs} Programme, ${r.ms} ms. Details im Log.`); }}>
              🔥 Shader neu kompilieren
            </button>
            {gfxMsg && <div className="mt-2 rounded bg-black/40 px-2 py-1.5 text-xs text-[#ffe9b0]" role="status">{gfxMsg}</div>}
            <div className="mt-2 text-[11px] text-[#9db3a8]">
              Jede Änderung landet sehr detailliert im Debug-Log (GPU, Modus, FPS, Draw Calls,
              alle Einstellungen) – Log schicken reicht zur Diagnose. F9 = Diagnose-Anzeige.
            </div>
          </div>
        );
      })()}

      {/* Zone / Uhr / Wetter oben Mitte */}
      <div className="pointer-events-none absolute left-2 top-12 z-20 w-[min(56vw,320px)] text-left sm:left-1/2 sm:top-2 sm:w-auto sm:-translate-x-1/2 sm:text-center pt-safe" style={hudStyle(s.settings, "zone", "top center")}>
        <div className="game-font text-base font-bold sm:text-lg" style={{ textShadow: "0 2px 8px #000" }}>
          {engine.zoneName}
          {s.pos.x <= 340 * WORLD_SCALE && (
            <span className="ml-2 align-middle text-xs font-bold text-[#ffd54f]">
              {regionLevelText(regionAt(s.pos.x, s.pos.z))}
              {nextRegion(regionAt(s.pos.x, s.pos.z).id)
                ? ` · weiter: ${nextRegion(regionAt(s.pos.x, s.pos.z).id)!.name.split(" (")[0]} ${regionLevelText(nextRegion(regionAt(s.pos.x, s.pos.z).id)!)}`
                : ""}
            </span>
          )}
          {engine.inSafeZone && <span className="ml-2 align-middle text-xs font-semibold text-[#9fe8b0]">🛡️ Sichere Zone</span>}
        </div>
        <div className="text-xs text-[#cfe0d4]" style={{ textShadow: "0 1px 4px #000" }}>
          {props.clockLabel} Uhr · {engine.weather} · {engine.seasonLabel}
          {(() => { const k = engine.getCoordinates(); return <span className="ml-2 font-bold text-[#a8e6ff]">📍 X {k.x} · Y {k.y} · Z {k.z} · Blick {k.yaw}°</span>; })()}
          {s.settings.showFps ? ` · ${engine.fps} FPS` : ""}
          {s.buffSeconds > 0 ? ` · 🍽️ ${Math.ceil(s.buffSeconds / 60)} Min.` : ""}{s.fireplaceBuffSeconds > 0 ? ` · 🔥 Kamin-Buff ${Math.ceil(s.fireplaceBuffSeconds / 60)} Min.` : ""}
        </div>
        {engine.bossBar && (
          <div className="plate-soft mx-auto mt-2 w-[min(80vw,420px)] rounded-lg p-2">
            <div className="game-font mb-1 text-sm font-bold text-[#ffb74d]">
              {engine.bossBar.name} · Phase {engine.bossBar.phase}
              {engine.bossBar.enraged ? " · WUTPHASE!" : ""}
            </div>
            <Bar value={engine.bossBar.hp} max={engine.bossBar.maxHp} color="#b84a32" label={`${Math.ceil(engine.bossBar.hp)} / ${engine.bossBar.maxHp} · ${Math.round((engine.bossBar.hp / engine.bossBar.maxHp) * 100)} %`} height={18} />
            {engine.bossBar.cast && (
              <div className="mt-1">
                <div className="mb-0.5 text-[11px] font-bold text-[#ce93d8]">
                  ⚠ Wirkt {engine.bossBar.cast} – 3 Treffer zum Unterbrechen!
                </div>
                <Bar value={engine.bossBar.castFrac * 100} max={100} color="#7a5fd0" label="" height={8} />
              </div>
            )}
          </div>
        )}
        {engine.dungeonHud && (
          <div className="plate-soft pointer-events-auto mx-auto mt-2 w-[min(84vw,400px)] rounded-lg px-2.5 py-1.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <div className="game-font min-w-0 truncate text-[13px] font-bold text-[#ffe082]">
                ⚔ {engine.dungeonHud.name} · {engine.dungeonHud.difficulty}
              </div>
              {engine.partyHud.length > 0 && (
                <button
                  type="button"
                  aria-expanded={partyListOpen}
                  aria-label={partyListOpen ? "Gruppenliste einklappen" : "Gruppenliste anzeigen"}
                  className="btn-dark flex min-h-8 shrink-0 items-center gap-1 rounded-md px-2 text-[11px] font-bold"
                  onClick={() => setPartyListOpen((v) => !v)}
                >
                  <Users size={13} />
                  {engine.partyHud.length + 1} Spieler · Ø {Math.round(
                    (engine.partyHud.reduce((a, m) => a + m.hpFrac, 0) / engine.partyHud.length) * 100,
                  )} % {partyListOpen ? "▲" : "▼"}
                </button>
              )}
            </div>
            <div className="truncate text-[11px] text-[#cfe0d4]" title={engine.dungeonHud.objective}>
              Ziel: {engine.dungeonHud.objective}
            </div>
            {engine.partyHud.length > 0 && !partyListOpen && (
              <div className="mt-1 flex flex-wrap gap-1" aria-label="Gruppe kompakt">
                {engine.partyHud.map((m) => (
                  <span
                    key={m.name}
                    title={`${m.name} (${m.role}, simuliert) ${Math.round(m.hpFrac * 100)} %`}
                    className="flex items-center gap-1 rounded bg-black/45 px-1.5 py-0.5 text-[10px] font-bold"
                    style={{ color: m.hpFrac <= 0 ? "#ef9a9a" : m.hpFrac < 0.35 ? "#ffb74d" : "#a8e6ff" }}
                  >
                    {m.role === "Tank" ? "🛡️" : m.role === "Heiler" ? "✚" : "⚔"}
                    {m.name.split(" ")[0]} {Math.round(m.hpFrac * 100)}%
                  </span>
                ))}
              </div>
            )}
            {engine.partyHud.length > 0 && partyListOpen && (
              <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] text-[#a8e6ff]">
                {engine.partyHud.map((m) => (
                  <span key={m.name} className="truncate">
                    {m.role === "Tank" ? "🛡️" : m.role === "Heiler" ? "✚" : "⚔"} {m.name} ({m.role}) {Math.round(m.hpFrac * 100)} %
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        {engine.outpostHud && (
          <div className="plate-soft mx-auto mt-2 w-[min(84vw,440px)] rounded-lg p-2">
            <div className="mb-1 text-xs font-bold text-[#ffb74d]">
              Außenposten-Rush: Du {engine.outpostHud.score} : {engine.outpostHud.enemyScore} Gegner (Ziel 100)
            </div>
            <Bar value={engine.outpostHud.score} max={100} color="#66bb6a" label={engine.outpostHud.points} height={13} />
          </div>
        )}
        {engine.fishingHud && (
          <div className="plate-soft pointer-events-auto mx-auto mt-2 w-[min(84vw,420px)] rounded-lg p-2.5">
            <div className="game-font mb-1.5 text-sm font-bold text-[#a8e6ff]">{engine.fishingHud.label}</div>
            {engine.fishingHud.phase === "reel" ? (
              <>
                <div className="mb-0.5 flex justify-between text-[11px] font-bold text-[#a5d6a7]">
                  <span>🐟 Einholen</span><span>{Math.round((engine.fishingHud.progress ?? 0) * 100)} %</span>
                </div>
                <div className="relative h-4 overflow-hidden rounded bg-black/60">
                  <div className="absolute inset-y-0 left-0 bg-[#66bb6a]" style={{ width: `${(engine.fishingHud.progress ?? 0) * 100}%` }} />
                </div>
                <div className="mb-0.5 mt-1.5 flex justify-between text-[11px] font-bold text-[#ffcc80]">
                  <span>🧵 Schnur-Spannung</span>
                  <span>{(engine.fishingHud.tension ?? 0) > 0.82 ? "⚠ fast gerissen – loslassen!" : engine.fishingHud.fighting ? "💢 Fisch kämpft!" : "ok"}</span>
                </div>
                <div className="relative h-3 overflow-hidden rounded bg-black/60">
                  <div className="absolute inset-y-0 right-0 bg-[#c62828]/80" style={{ width: "18%" }} />
                  <div className="absolute inset-y-0 left-0 bg-[#ffb74d]" style={{ width: `${Math.min(100, (engine.fishingHud.tension ?? 0) * 100)}%` }} />
                </div>
              </>
            ) : engine.fishingHud.phase === "bite" ? (
              <div className="relative h-3 overflow-hidden rounded bg-black/60">
                <div className="absolute inset-y-0 left-0 bg-[#ffe082]" style={{ width: `${engine.fishingHud.meter * 100}%` }} />
              </div>
            ) : (
              <div className="text-xs text-[#9db3a8]">👀 Zucken = Fisch täuscht an · Schwimmer verschwindet = BISS</div>
            )}
            <button
              type="button"
              className="btn-gold mt-2 min-h-11 w-full touch-none rounded-md text-sm select-none"
              onPointerDown={(e) => {
                e.preventDefault();
                if (engine.fishingHud?.phase === "reel") engine.reelHeld = true;
                else engine.interact();
                if (engine.fishingHud?.phase === "bite") engine.reelHeld = true;
              }}
              onPointerUp={() => { engine.reelHeld = false; }}
              onPointerLeave={() => { engine.reelHeld = false; }}
              onPointerCancel={() => { engine.reelHeld = false; }}
              onContextMenu={(e) => e.preventDefault()}
            >
              {engine.fishingHud.phase === "bite"
                ? "🎣 Ziehen! (oder Linksklick)"
                : engine.fishingHud.phase === "reel"
                  ? "🎣 Halten zum Einholen – bei Kampf loslassen"
                  : "🎣 Einholen (abbrechen)"}
            </button>
          </div>
        )}
        {engine.swimming && (
          <div className="plate-soft mx-auto mt-2 w-[min(84vw,420px)] rounded-lg p-2">
            <div className="mb-1 text-xs font-bold text-[#a8e6ff]">
              🏊 {engine.diving ? "Tauchen – Leertaste zum Auftauchen" : "Schwimmen – V tauchen · Shift schneller"}
            </div>
            <Bar value={engine.airFrac * 100} max={100} color={engine.airFrac < 0.3 ? "#ef5350" : "#4fc3f7"} label={`Luft ${Math.round(engine.airFrac * 100)} %`} height={12} />
          </div>
        )}
        {engine.diving && <div className="pointer-events-none fixed inset-0 -z-0 bg-[#0e4a5a]/35" aria-hidden="true" />}
        {engine.duelHud && (
          <div className="plate-soft mx-auto mt-2 w-[min(70vw,320px)] rounded-lg p-2 text-sm font-bold text-[#ffb74d]">
            ⚔ {engine.duelHud}
          </div>
        )}
        {engine.arenaHud && (
          <div className="plate-soft mx-auto mt-2 w-[min(80vw,420px)] rounded-lg p-2 text-sm font-bold text-[#ffb74d]" role="status">
            {engine.arenaHud}
          </div>
        )}
        {!engine.bossBar && engine.target && (
          <div className="plate-soft mx-auto mt-2 w-[min(60vw,280px)] rounded-lg p-1.5">
            <div className="mb-0.5 text-xs font-bold text-red-200">
              {engine.target.name} · Lv. {engine.target.level}
            </div>
            <Bar value={engine.target.hp} max={engine.target.maxHp} color="#c0392b" label={`${Math.ceil(engine.target.hp)} / ${engine.target.maxHp}`} height={11} />
          </div>
        )}
        {engine.worldEventHud && !engine.inDungeon && !engine.inRaid && (
          <button
            type="button"
            className="plate-soft mx-auto mt-2 block w-[min(84vw,440px)] rounded-lg p-2 text-left"
            onClick={() => props.setPanel("karte")}
            aria-label={`Welt-Event: ${engine.worldEventHud.title}. ${engine.worldEventHud.desc} Ziel: ${engine.worldEventHud.objective}. Fortschritt: ${engine.worldEventHud.progress}. Weltkarte öffnen.`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="game-font text-sm font-bold text-[#ffb74d]">{engine.worldEventHud.title}</span>
              <span className="text-xs font-bold text-[#ffe082]">
                ⏱ {Math.floor(engine.worldEventHud.secondsLeft / 60)}:{String(engine.worldEventHud.secondsLeft % 60).padStart(2, "0")}
              </span>
            </div>
            <div className="text-xs leading-snug text-[#cfe0d4]">
              {engine.worldEventHud.objective} · <b>{engine.worldEventHud.progress}</b> ·{" "}
              {Math.round(Math.hypot(engine.worldEventHud.x - s.pos.x, engine.worldEventHud.z - s.pos.z))} m (⚔ Minimap)
            </div>
          </button>
        )}
        {engine.raceHud && (
          <div className="plate-soft mx-auto mt-2 w-[min(84vw,440px)] rounded-lg p-2" role="status" aria-label={`Reitrennen ${engine.raceHud.title}, Kontrollpunkt ${engine.raceHud.checkpoint} von ${engine.raceHud.total - 1}, ${Math.round(engine.raceHud.seconds)} Sekunden`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="game-font text-sm font-bold text-[#ffe082]">🏁 {engine.raceHud.title}</span>
              <span className="text-xs font-bold text-[#a5d6a7]">⏱ {engine.raceHud.seconds.toFixed(1)} s</span>
            </div>
            <div className="text-xs leading-snug text-[#cfe0d4]">
              Ring {engine.raceHud.checkpoint}/{engine.raceHud.total - 1} · Platz <b>{engine.raceHud.place ?? "–"}/4</b> · Nächster Ring: <b>{engine.raceHud.label}</b> · Shift = Galopp
            </div>
          </div>
        )}
        {engine.warActive && (
          <div className="plate-soft mx-auto mt-2 w-[min(80vw,420px)] rounded-lg p-2">
            <div className="mb-1 text-xs font-bold text-[#ffb74d]">Gebietskrieg: Festung erobern</div>
            <Bar value={engine.warProgress * 100} max={100} color="#c9a24b" label={`${Math.floor(engine.warProgress * 100)} %`} height={12} />
          </div>
        )}
      </div>

      {/* Minimap (groß, zoombar) + Währungen + EIN Menü-Icon oben rechts */}
      <div className="absolute right-2 top-2 z-[45] flex flex-col items-end gap-1.5 pt-safe sm:right-3 sm:top-3">
        <div className="flex flex-col items-end gap-1.5" style={hudStyle(s.settings, "minimap", "top right")}>
        <div
          className="relative"
          onWheel={(e) => {
            // Mausrad über der Minimap zoomt die Karte, nicht die Kamera
            props.onMinimapZoom(props.minimapZoom + (e.deltaY < 0 ? 1 : -1));
          }}
        >
          <canvas
            ref={props.minimapRef}
            width={336}
            height={336}
            className="h-[156px] w-[156px] rounded-full shadow-[0_6px_24px_rgba(0,0,0,0.55)] sm:h-[210px] sm:w-[210px]"
            aria-label={`Minimap, Zoomstufe ${props.minimapZoom + 1} von ${MINIMAP_RANGES.length}, Reichweite ${MINIMAP_RANGES[props.minimapZoom]} Meter`}
          />
          <button
            type="button"
            aria-label="Minimap herauszoomen (mehr Umgebung sehen)"
            title="Herauszoomen (−)"
            disabled={props.minimapZoom <= 0}
            className="btn-dark absolute bottom-1 left-1 flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-40"
            onClick={() => props.onMinimapZoom(props.minimapZoom - 1)}
          >
            <Minus size={17} />
          </button>
          <button
            type="button"
            aria-label="Minimap heranzoomen (Details sehen)"
            title="Heranzoomen (+)"
            disabled={props.minimapZoom >= MINIMAP_RANGES.length - 1}
            className="btn-dark absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-40"
            onClick={() => props.onMinimapZoom(props.minimapZoom + 1)}
          >
            <Plus size={17} />
          </button>
          <div className="plate-soft pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11px] font-bold text-[#ffe082]">
            {MINIMAP_RANGES[props.minimapZoom]} m
          </div>
        </div>
        <div className="plate-soft flex items-center gap-3 rounded-md px-2 py-1 text-xs font-bold">
          <span className="flex items-center gap-1 text-[#ffe082]"><Coins size={13} /> {s.gold}</span>
          <span className="text-[#a8e6ff]">◆ {s.factionTokens}</span>
          <span className="text-[#9db3a8]">AW {gearScore(s)}</span>
        </div>
        </div>
        {/* Stufe 25: Menü-Button öffnet direkt das Tab-Menü (wie Esc) */}
        <div className="relative" style={hudStyle(s.settings, "menu", "top right")}>
          <button
            type="button"
            aria-label="Menü öffnen (Esc): Charakter, Inventar, Quests, Karte, Einstellungen und mehr"
            className="btn-dark flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-bold"
            onClick={() => props.setPanel("menu")}
          >
            <Menu size={20} />
            Menü
            <span className="rounded border border-[#3a4a42] bg-black/40 px-1.5 py-0.5 text-[11px] text-[#9db3a8]">Esc</span>
            {s.attrPoints > 0 && (
              <span className="rounded-full bg-[#c9a24b] px-2 py-0.5 text-[11px] font-bold text-[#1a1408]">
                {s.attrPoints} Attributpunkte
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Quest-Tracker links: Hauptgeschichte zuerst, dann Nebenquest */}
      {(props.activeStory || props.activeQuest) && !engine.inDungeon && !engine.inRaid && (
        <div className="absolute right-2 top-[205px] z-20 w-[min(58vw,238px)] sm:right-3 sm:top-[292px]" style={hudStyle(s.settings, "quests", "top right")}>
          <button
            type="button"
            aria-expanded={questTrackerOpen}
            aria-label={questTrackerOpen ? "Questanzeige einklappen" : "Questanzeige ausklappen"}
            className="btn-dark mb-1 flex min-h-8 items-center gap-1.5 rounded-md px-2 text-[11px] font-bold"
            onClick={() => setQuestTrackerOpen((v) => !v)}
          >
            <ScrollText size={13} /> Quests (J) {questTrackerOpen ? "▲" : "▼"}
          </button>
          {questTrackerOpen && (
        <button
          type="button"
          aria-label="Questlog öffnen (nur Übersicht, Taste J)"
          className="plate-soft block w-full rounded-lg p-2 text-left"
          onClick={() => props.setPanel("quests")}
        >
          {props.activeStory ? (
            <>
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#ba68c8]">📖 {props.activeStory.chapterTitle}</div>
              <div className="game-font text-sm font-bold text-[#ffe082]">{props.activeStory.title}</div>
              <div className="mt-0.5 text-xs leading-snug text-[#cfe0d4]">{props.activeStory.desc}</div>
              <div className="mt-1 text-xs font-bold text-[#c9a24b]">
                {s.storyProgress[props.activeStory.id]?.periodKey === "accepted"
                  ? `${s.storyProgress[props.activeStory.id]?.progress ?? 0} / ${props.activeStory.count}${(s.storyProgress[props.activeStory.id]?.progress ?? 0) >= props.activeStory.count ? ` – zurück zu ${props.activeStory.giver} (?)!` : ""}`
                  : `Bei ${props.activeStory.giver} (!) annehmen · J = Übersicht`}
                {" · "}◆ {props.activeStory.region} ({Math.round(Math.hypot(props.activeStory.x - s.pos.x, props.activeStory.z - s.pos.z))} m)
              </div>
            </>
          ) : props.activeQuest ? (
            <>
              <div className="game-font text-sm font-bold text-[#ffe082]">{props.activeQuest.title}</div>
              <div className="mt-0.5 text-xs leading-snug text-[#cfe0d4]">{props.activeQuest.desc}</div>
              <div className="mt-1 text-xs font-bold text-[#c9a24b]">
                {(s.quests[props.activeQuest.id]?.progress ?? 0)} / {props.activeQuest.count}
                {(s.quests[props.activeQuest.id]?.progress ?? 0) >= props.activeQuest.count ? ` – zurück zu ${props.activeQuest.giver} (?)!` : s.quests[props.activeQuest.id]?.periodKey !== "accepted" ? ` – bei ${props.activeQuest.giver} (!) annehmen` : ""}
              </div>
            </>
          ) : null}
        </button>
          )}
        </div>
      )}

      {/* Chat unten links – Kanäle wie in echten MMORPGs, ein-/ausklappbar */}
      <div className="absolute bottom-[384px] left-2 z-30 w-[min(78vw,340px)] sm:bottom-3 sm:left-3" style={hudStyle(s.settings, "chat", "bottom left")}>
        <button
          type="button"
          aria-label={props.chatOpen ? "Chat einklappen" : "Chat ausklappen"}
          aria-expanded={props.chatOpen}
          className="btn-dark relative mb-1 flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-bold"
          onClick={() => props.setChatOpen(!props.chatOpen)}
        >
          <MessageSquare size={15} /> Chat
          {!props.chatOpen && totalUnread > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c0392b] px-1 text-[11px] font-bold text-white">
              {totalUnread}
            </span>
          )}
        </button>
        {props.chatOpen && (
          <div>
            <div className="plate-soft max-h-[128px] overflow-hidden rounded-lg p-2 text-xs leading-relaxed" aria-live="polite">
              {visibleChat.length === 0 ? (
                <div className="text-[#9db3a8]">Keine Nachrichten in diesem Kanal.</div>
              ) : visibleChat.map((m) => (
                <div key={m.id} className="break-words">
                  <span className="font-bold" style={{ color: channelColors[m.channel] ?? "#e8dcc0" }}>
                    [{m.channel}] {m.from}:
                  </span>{" "}
                  <span className="text-[#e8f0e8]">{m.text}</span>
                </div>
              ))}
            </div>
            <div className="mt-1 flex flex-wrap gap-1" role="tablist" aria-label="Chat-Kanal wählen">
              {CHAT_CHANNELS.map((channel) => {
                const unread = props.chatUnread[channel] ?? 0;
                return (
                  <button
                    key={channel}
                    type="button"
                    role="tab"
                    aria-selected={props.chatChannel === channel}
                    aria-label={`Chat-Kanal ${channel}${unread ? `, ${unread} ungelesen` : ""}`}
                    className={`${props.chatChannel === channel ? "btn-gold" : "btn-dark"} relative min-h-8 rounded-md px-2 text-[11px] font-bold`}
                    style={props.chatChannel === channel ? undefined : { color: CHAT_COLORS[channel] }}
                    onClick={() => props.setChatChannel(channel)}
                  >
                    {channel}
                    {unread > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c0392b] px-0.5 text-[10px] font-bold text-white">
                        {unread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-1 flex gap-1">
              <input
                aria-label="Chatnachricht"
                value={props.chatInput}
                maxLength={160}
                onFocus={() => {
                  engine.exitMouseMode();
                  engine.clearKeys();
                }}
                onChange={(e) => props.setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") props.sendChat();
                  if (e.key === "Tab") {
                    e.preventDefault();
                    const idx = CHAT_CHANNELS.indexOf(props.chatChannel);
                    const next = CHAT_CHANNELS[(idx + (e.shiftKey ? CHAT_CHANNELS.length - 1 : 1)) % CHAT_CHANNELS.length] ?? "Alle";
                    props.setChatChannel(next);
                  }
                }}
                placeholder={`Nachricht an ${props.chatChannel === "Alle" || props.chatChannel === "System" ? "Allgemein" : props.chatChannel} … (Tab = Kanal wechseln)`}
                className="min-h-10 min-w-0 flex-1 rounded-md border border-[#3a4a42] bg-black/60 px-2 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
              />
              <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-sm" onClick={props.sendChat}>
                Senden
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Joystick (Touch) */}
      <Joystick engine={engine} />

      {/* Fähigkeitenleiste unten Mitte */}
      <div className="absolute bottom-2 left-1/2 z-30 -translate-x-1/2 pb-safe sm:bottom-3" style={hudStyle(s.settings, "actionbar", "bottom center")}>
        {engine.interactLabel && (
          <button
            type="button"
            className="btn-gold mx-auto mb-2 block min-h-11 rounded-lg px-4 text-sm"
            onClick={() => engine.interact()}
          >
            E · {engine.interactLabel}
          </button>
        )}
        {engine.channel > 0 && (
          <div className="mx-auto mb-2 w-48">
            <Bar value={engine.channel * 100} max={100} color="#a5d6a7" label="Sammeln …" height={12} />
          </div>
        )}
        {/* Stufe 20: Spielerbalken + WoW-Aktionsleiste unten mittig.
            Leben, Mana, Ausdauer und XP direkt über den Fähigkeiten (1–9),
            oben links bleibt frei. */}
        <div className="plate-soft mx-auto w-[min(97vw,680px)] rounded-xl p-1.5" aria-label="Spielerbalken und Aktionsleiste" style={{ zoom: s.settings.uiScale ?? 1 }}>
          <div className="mb-1 flex items-baseline justify-between gap-2 px-0.5">
            <span className="game-font min-w-0 truncate text-sm font-bold">
              {s.name}{s.title ? <span className="ml-1 text-xs text-[#ffe082]">· {s.title}</span> : null}
              <span className="ml-1.5 text-[11px] font-semibold" style={{ color: FACTIONS[s.faction].color }}>
                {FACTIONS[s.faction].name}{s.guild ? ` · ${s.guildEmblem} ${s.guild}` : ""}{s.pvp ? " · PvP" : ""}
              </span>
            </span>
            <span className="shrink-0 text-xs font-bold text-[#c9a24b]">Lv. {s.level}</span>
          </div>
          <div className="flex flex-col gap-1 px-0.5" aria-label="Leben, Mana, Ausdauer und Erfahrung">
            <Bar value={s.hp} max={hp} color="#c0392b" label={`Leben ${Math.ceil(s.hp)} / ${hp}`} height={19} />
            <div className="grid grid-cols-2 gap-1">
              <Bar value={s.mana} max={mana} color="#2471a3" label={`Mana ${Math.floor(s.mana)} / ${mana}`} height={15} />
              <Bar value={engine.stamina} max={stam} color="#229954" label="Ausdauer" height={15} />
            </div>
            <Bar value={s.xp} max={s.level >= LEVEL_CAP ? 1000 : xpForLevel(s.level)} color="#c9a24b"
              label={s.level >= LEVEL_CAP ? `Endgame XP ${s.xp} / 1000 → Umbral-Splitter` : `XP ${s.xp} / ${xpForLevel(s.level)}`} height={12} />
          </div>
          {engine.statusText && (
            <div className="mx-0.5 mt-1 rounded bg-red-900/50 px-1.5 py-0.5 text-[11px] font-bold text-red-100" role="status">
              ⚠ {engine.statusText}
            </div>
          )}
          <div className="mt-1.5 flex flex-wrap items-end justify-center gap-1 sm:gap-1.5">
            <button
              type="button"
              aria-label={`Waffe wechseln (aktuell ${weapon.name}, Zweitwaffe ${WEAPONS[s.secondaryWeapon].name}, Taste X)`}
              title="Waffenwechsel (X)"
              className="btn-dark relative flex h-12 w-12 flex-col items-center justify-center overflow-hidden rounded-lg sm:h-16 sm:w-16"
              onClick={() => engine.swapWeapon()}
            >
              <span className="absolute left-1 top-0.5 text-[11px] font-black text-[#ffe082]" style={{ textShadow: "0 1px 3px #000" }}>X</span>
              <Swords size={22} style={{ color: weapon.color }} />
              <span className="max-w-full truncate px-0.5 text-[11px] font-bold leading-tight">{weapon.name}</span>
            </button>
            {weapon.abilities.map((ab, i) => {
              const remain = Math.max(0, (engine.cooldowns[`${s.activeWeapon}-${i}`] ?? 0) - engine.now);
              return (
                <button
                  key={ab.name}
                  type="button"
                  aria-label={`Fähigkeit ${i + 1}: ${ab.name}. ${ab.desc}${remain > 0 ? ` Abklingzeit ${remain.toFixed(0)} Sekunden.` : ""}`}
                  title={`${ab.name} (${i + 1}) – ${ab.desc}`}
                  className="btn-dark relative flex h-12 w-12 flex-col items-center justify-center overflow-hidden rounded-lg sm:h-16 sm:w-16"
                  onClick={() => engine.ability(i)}
                >
                  <span className="absolute left-1 top-0.5 z-10 text-[11px] font-black text-[#ffe082]" style={{ textShadow: "0 1px 3px #000" }}>{i + 1}</span>
                  <span className="text-xl font-bold sm:text-2xl" style={{ color: ab.color }}>✦</span>
                  <span className="max-w-full truncate px-0.5 text-[11px] font-bold leading-tight">{ab.name.split(" ")[0]}</span>
                  {remain > 0 && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/72 text-lg font-bold text-white">
                      {remain.toFixed(0)}
                    </span>
                  )}
                </button>
              );
            })}
            {engine.inHouseInstance && s.house && (
              <button type="button" aria-label="Hauslager öffnen (Taste Z)"
                className="plate-soft absolute bottom-[300px] left-1/2 z-20 min-h-11 -translate-x-1/2 rounded-full px-4 text-sm font-bold text-[#ffe082] sm:bottom-[220px]"
                onClick={() => { props.setPanel("haus"); window.setTimeout(() => document.getElementById("hauslager-bereich")?.scrollIntoView({ behavior: "smooth", block: "start" }), 90); }}>
                🧰 Taste <span className="rounded border border-[#c9a24b] bg-black/50 px-1.5 py-0.5">Z</span> = Hauslager öffnen
              </button>
            )}
            {/* Stufe 22: Kein Block-Slot (Taste 5) und kein Dodge-Slot
                (Taste 6) mehr – Blocken = rechte Maustaste gehalten,
                Ausweichen = Leertaste. Heil/Mana mit neuen Icons. */}
            {([
              { key: "4", icon: <span className="text-xl leading-none sm:text-2xl">⚔️</span>, label: "Schwer", aria: "Schwerer Angriff (Taste 4)", cd: 0, fn: () => engine.attack(true) },
              { key: "7", icon: <PotionIcon kind="heal" size={34} />, label: `Heil ×${Object.entries(POTION_EFFECTS).filter(([, e]) => e.kind === "heal").reduce((a, [id]) => a + (s.inventory[id] ?? 0), 0)}`, aria: "Stärksten Heiltrank trinken (Taste 7 oder H), Abklingzeit 12 Sekunden", cd: Math.max(0, engine.healPotionCdUntil - engine.now), fn: () => engine.useBestPotion("heal") },
              { key: "8", icon: <PotionIcon kind="mana" size={34} />, label: `Mana ×${Object.entries(POTION_EFFECTS).filter(([, e]) => e.kind === "mana").reduce((a, [id]) => a + (s.inventory[id] ?? 0), 0)}`, aria: "Stärksten Manatrank trinken (Taste 8 oder G), Abklingzeit 12 Sekunden", cd: Math.max(0, engine.manaPotionCdUntil - engine.now), fn: () => engine.useBestPotion("mana") },
              { key: "9", icon: <span className="text-xl leading-none sm:text-2xl">🐴</span>, label: engine.mounted ? "Ab" : "Reiten", aria: engine.mounted ? "Absteigen (Taste 9)" : "Aufsteigen (Taste 9, Reiten ab Level 20)", cd: 0, fn: () => engine.toggleMount() },
            ] as const).map((slot) => (
              <button
                key={slot.key}
                type="button"
                aria-label={(slot.cd ?? 0) > 0 ? `${slot.aria}. Abklingzeit noch ${Math.ceil(slot.cd ?? 0)} Sekunden.` : slot.aria}
                title={(slot.cd ?? 0) > 0 ? `Abklingzeit: noch ${Math.ceil(slot.cd ?? 0)} s` : slot.aria}
                className="btn-dark relative flex h-12 w-12 flex-col items-center justify-center overflow-hidden rounded-lg sm:h-16 sm:w-16"
                onClick={slot.fn}
              >
                <span className="absolute left-1 top-0.5 z-10 text-[11px] font-black text-[#ffe082]" style={{ textShadow: "0 1px 3px #000" }}>{slot.key}</span>
                {/* Stufe 43/46: Trank-Abklingzeit sichtbar – dunkler Balken + Sekunden. */}
                {(slot.cd ?? 0) > 0 && (
                  <>
                    <span className="absolute inset-x-0 top-0 bg-black/75" style={{ height: `${Math.min(100, ((slot.cd ?? 0) / 12) * 100)}%` }} aria-hidden="true" />
                    <span className="absolute inset-0 flex items-center justify-center text-xl font-black text-white" style={{ textShadow: "0 2px 5px #000" }}>{Math.ceil(slot.cd ?? 0)}</span>
                  </>
                )}
                {slot.icon}
                <span className="mt-0.5 text-[11px] font-bold leading-tight">{slot.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Kampf-Buttons rechts (Touch) */}
      <div className="absolute bottom-[256px] right-2 z-30 flex flex-col items-end gap-2 pb-safe sm:bottom-24 sm:right-3" style={hudStyle(s.settings, "touch", "bottom right")}>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label={engine.mounted ? "Vom Pferd absteigen (Taste T)" : s.mountId ? "Aufs Pferd aufsteigen (Taste T)" : "Reittier kaufen (Stall)"}
            aria-pressed={engine.mounted}
            className={`${engine.mounted ? "btn-gold" : "btn-dark"} h-11 w-11 rounded-full text-base`}
            onClick={() => engine.toggleMount()}
          >
            🐴
          </button>
          <button
            type="button"
            aria-label="Sprinten umschalten"
            aria-pressed={props.sprint}
            className={`${props.sprint ? "btn-gold" : "btn-dark"} h-11 w-11 rounded-full text-xs font-bold`}
            onClick={() => props.setSprint(!props.sprint)}
          >
            Sprint
          </button>
          <button
            type="button"
            aria-label="Blocken (gedrückt halten)"
            className="btn-dark flex h-11 w-11 items-center justify-center rounded-full"
            onPointerDown={() => { engine.blocking = true; }}
            onPointerUp={() => { engine.blocking = false; }}
            onPointerLeave={() => { engine.blocking = false; }}
          >
            <Shield size={19} />
          </button>
          <button
            type="button"
            aria-label="Ausweichen"
            className="btn-dark h-11 w-11 rounded-full text-xs font-bold"
            onClick={() => engine.dodge()}
          >
            Dodge
          </button>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="button"
            aria-label="Schwerer Angriff"
            className="btn-dark h-14 w-14 rounded-full text-xs font-bold"
            onClick={() => engine.attack(true)}
          >
            Schwer
          </button>
          <button
            type="button"
            aria-label="Leichter Angriff"
            className="btn-gold h-[72px] w-[72px] rounded-full text-sm"
            onClick={() => engine.attack(false)}
          >
            Angriff
          </button>
        </div>
      </div>
    </>
  );
}

function Joystick({ engine }: { engine: Engine }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeId = useRef<number | null>(null);

  function handle(e: React.PointerEvent) {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = (e.clientX - cx) / (rect.width / 2);
    let dy = (e.clientY - cy) / (rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    setKnob({ x: dx * 34, y: dy * 34 });
    engine.setJoystick(dx, dy);
  }

  return (
    <div
      ref={baseRef}
      role="slider"
      aria-label="Bewegungs-Joystick"
      aria-valuemin={-1}
      aria-valuemax={1}
      aria-valuenow={0}
      className="plate-soft absolute bottom-[256px] left-3 z-30 h-[118px] w-[118px] touch-none rounded-full pb-safe sm:hidden"
      onPointerDown={(e) => {
        activeId.current = e.pointerId;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        handle(e);
      }}
      onPointerMove={(e) => {
        if (activeId.current === e.pointerId) handle(e);
      }}
      onPointerUp={() => {
        activeId.current = null;
        setKnob({ x: 0, y: 0 });
        engine.setJoystick(0, 0);
      }}
      onPointerCancel={() => {
        activeId.current = null;
        setKnob({ x: 0, y: 0 });
        engine.setJoystick(0, 0);
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 h-12 w-12 rounded-full border border-[#c9a24b]/70 bg-[#2a3a33]/90"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Panels
// ─────────────────────────────────────────────────────────────────────────────

const PANEL_TITLES: Record<Exclude<Panel, null>, string> = {
  menu: "Menü – Übersicht",
  charakter: "Charakter & Attribute",
  inventar: "Inventar & Ausrüstung",
  waffen: "Fähigkeiten – Waffen & Skilltrees",
  crafting: "Berufe & Crafting",
  quests: "Questlog",
  markt: "Handelsstation & Lagerhäuser",
  npcshop: "🛒 Händler-Shop (nur hier beim NPC)",
  expeditionen: "Expeditionen, Raid, Bosse & Elitegebiete",
  online: "Online – Gruppenfinder, Freunde & Gilden",
  angeln: "🎣 Angeln & Schwimmen",
  fraktion: "Fraktionen, Gilden, PvP & Krieg",
  endgame: "Endgame, legendäre Waffen & Erfolge",
  haus: "Haus & Wohnen",
  makler: "🏠 Maklerhaus – Häuser kaufen",
  reittier: "Reittiere & Stall",
  begleiter: "🐾 Begleiter & Haustiere",
  karte: "Weltkarte von Auralis",
  einstellungen: "Einstellungen",
  hilfe: "Hilfe & Roadmap",
  admin: "👑 Admin-Modus (Rainer)",
  barbier: "🪞 Spiegel & Barbier",
};

// ── Stufe 25: Menü-Kategorien ───────────────────────────────────────────────
// Alle Bereiche an einem Ort: oben Haupt-Tabs, darunter die Kategorien.
// Esc öffnet diese Übersicht (Pause), Esc/I/J/M/C … bleiben wie bisher.
interface MenuItem {
  id: Exclude<Panel, null>;
  label: string;
  desc: string;
  key?: string;
  icon: React.ReactNode;
}
const MENU_GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: "Mein Held",
    items: [
      { id: "menu", label: "Übersicht", desc: "Pause – alle Bereiche auf einen Blick", key: "Esc", icon: <LayoutGrid size={19} /> },
      { id: "charakter", label: "Charakter", desc: "Figur, Ausrüstung, Werte & Attribute", key: "C", icon: <User size={19} /> },
      { id: "inventar", label: "Inventar", desc: "Taschen, Ausrüstung, Gewicht & Verkaufen", key: "I", icon: <Backpack size={19} /> },
      { id: "waffen", label: "Fähigkeiten", desc: "Waffen, Skilltrees & aktive Fähigkeiten", key: "P", icon: <Swords size={19} /> },
      { id: "quests", label: "Quests", desc: "Questlog – nur Übersicht, Abgabe beim NPC", key: "J", icon: <ScrollText size={19} /> },
      { id: "karte", label: "Karte", desc: "Live-Weltkarte mit Filtern & Schnellreise", key: "M", icon: <MapIcon size={19} /> },
    ],
  },
  {
    // Stufe 47 (Rainer): Menü = nur Info, Dienste bei NPCs/Gebäuden in
    // der Welt. Maklerhaus und Barbier sind aus dem Menü raus – die
    // gibt es nur als Haus mit NPC (Freya bzw. Lotta).
    title: "Berufe & Dienste",
    items: [
      { id: "crafting", label: "Berufe", desc: "Rezepte ansehen – Craften nur an Stationen bei den Meistern", key: "B", icon: <Hammer size={19} /> },
      { id: "markt", label: "Markt & Lager", desc: "Preise ansehen – Markt & Lager nur bei Bero/Greta (Lagerhaus)", icon: <ShoppingBag size={19} /> },
      { id: "haus", label: "Haus & Wohnen", desc: "Eigenes Haus, Möbel & Lagertruhe – Kauf bei Maklerin Freya", icon: <Home size={19} /> },
      { id: "reittier", label: "Reittiere", desc: "Ansehen – Kauf & Rennen nur im Stall (Frieda)", key: "U", icon: <span className="text-[17px] leading-none">🐴</span> },
      { id: "begleiter", label: "Begleiter", desc: "Ansehen – Begleiter bei Jäger Wulfhart im Jägerhaus", key: "K", icon: <span className="text-[17px] leading-none">🐾</span> },
    ],
  },
  {
    title: "Welt & Leute",
    items: [
      { id: "angeln", label: "Angeln", desc: "Angelstellen, Level & Schwimmen", key: "Y", icon: <span className="text-[17px] leading-none">🎣</span> },
      { id: "online", label: "Online", desc: "Gruppenfinder, Freunde & Gilden", key: "O", icon: <Users size={19} /> },
      { id: "fraktion", label: "Fraktion & PvP", desc: "Fraktionen, Gilden, Krieg & Duelle", icon: <Flag size={19} /> },
      { id: "expeditionen", label: "Expeditionen", desc: "Dungeons, Raid & Weltbosse", key: "L", icon: <Skull size={19} /> },
      { id: "endgame", label: "Endgame", desc: "Erfolge, Titel & legendäre Waffen", key: "N", icon: <Trophy size={19} /> },
    ],
  },
  {
    title: "System",
    items: [
      { id: "einstellungen", label: "Einstellungen", desc: "Grafik · Audio · Steuerung · Spiel", icon: <Settings size={19} /> },
      { id: "hilfe", label: "Hilfe", desc: "Steuerung, Tipps & Roadmap", icon: <HelpCircle size={19} /> },
      { id: "admin", label: "Admin-Modus", desc: "Nur mit eigenem Admin-Code", icon: <span className="text-[17px] leading-none">👑</span> },
    ],
  },
];
const MENU_MAIN_IDS: Exclude<Panel, null>[] = [
  "menu", "charakter", "inventar", "waffen", "quests", "karte", "einstellungen", "hilfe",
];

/** Stufe 47: Wegweiser, wenn ein Dienst ohne NPC geöffnet wurde. */
function ServiceInfoPanel(props: { s: GameState; serviceId: string; text: string }) {
  const npc = serviceNpc(props.serviceId);
  const dist = npc ? Math.round(Math.hypot(props.s.pos.x - npc.x, props.s.pos.z - npc.z)) : null;
  return (
    <div className="plate-soft rounded-xl p-4" role="note">
      <div className="game-font text-base font-bold text-[#ffe082]">{npc?.title ?? "Dienst in der Welt"}</div>
      <p className="mt-1.5 text-sm leading-relaxed text-[#e8dcc0]">{props.text}</p>
      {npc && (
        <p className="mt-2 text-sm text-[#cfe0d4]">
          📍 <b>{npc.npc}</b> · {npc.place}
          {dist !== null ? ` · ${dist} m von dir entfernt` : ""} – geh hin und sprich mit E.
        </p>
      )}
    </div>
  );
}

function PanelSheet(props: {
  panel: Exclude<Panel, null>;
  service: PanelService;
  npcShopId: string;
  close: () => void;
  setPanel: (p: Panel) => void;
  onLeaveGame: (logout: boolean) => void;
  s: GameState;
  engine: Engine;
  craft: (id: string, qty?: number) => void;
  marketPrice: (item: string) => number;
  buyItem: (item: string, qty?: number) => void;
  sellItem: (item: string, qty?: number) => void;
  buyWeapon: (id: WeaponId) => void;
  claimQuest: (id: string) => void;
  showReward: (title: string, entries: { icon: string; name: string; detail: string; color: string; count: number }[]) => void;
  addToast: (msg: string, color?: string) => void;
  saveNow: () => void;
  saveNote: string;
  soundOn: boolean;
  setSoundOn: (v: boolean) => void;
  quality: boolean;
  setQuality: (v: boolean) => void;
  sensitivity: number;
  setSensitivity: (v: number) => void;
  settings: GameSettings;
  updateSettings: (patch: Partial<GameSettings>) => void;
  backToMenu: () => void;
  refresh: () => void;
  adminLog: (text: string) => void;
  onStartViewing: (v: Omit<Viewing, "returnX" | "returnZ">) => void;
}) {
  const { s, engine } = props;
  const isMap = props.panel === "karte";
  const isBarber = props.panel === "barbier";
  // Breite Bereiche (Charakter/Inventar/Karte/Menü) nutzen die volle Schale,
  // Text-Bereiche bleiben in lesbarer Spaltenbreite.
  const wide = ["menu", "charakter", "inventar", "karte", "einstellungen"].includes(props.panel);
  const tabBtn = (item: MenuItem, main: boolean) => {
    const active = props.panel === item.id;
    return (
      <button
        key={item.id}
        type="button"
        role="tab"
        aria-selected={active}
        aria-label={item.key ? `${item.label} (Taste ${item.key})` : item.label}
        title={item.desc}
        onClick={() => props.setPanel(item.id)}
        className={`menu-side-btn ${active ? "menu-side-btn-active" : ""} ${main ? "menu-side-btn-main" : ""}`}
      >
        <span className={`menu-side-icon ${active ? "" : "text-[#c9a24b]"}`}>{item.icon}</span>
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        {item.id === "charakter" && s.attrPoints > 0 && (
          <span className="rounded-full bg-[#c9a24b] px-1.5 py-0.5 text-[10px] font-black text-[#1a1408]">
            {s.attrPoints}
          </span>
        )}
        {item.key && (
          <span className={`menu-key ${active ? "menu-key-active" : ""}`}>
            {item.key}
          </span>
        )}
      </button>
    );
  };
  return (
    <div
      style={{ zoom: props.settings.uiScale ?? 1 }}
      className={isBarber
        ? "absolute inset-x-0 bottom-0 top-[36dvh] z-[60] flex flex-col sm:inset-y-0 sm:left-auto sm:right-0 sm:top-0 sm:w-[460px] sm:pt-safe"
        : "menu-backdrop absolute inset-0 z-[60] flex items-stretch justify-center sm:p-3"}
      role="dialog"
      aria-modal="true"
      aria-label={`Menü: ${PANEL_TITLES[props.panel]}`}
    >
      <div className={`plate menu-shell flex min-h-0 w-full flex-1 flex-col overflow-hidden ${isBarber ? "rounded-l-xl" : "max-w-[1280px] sm:rounded-2xl"}`}>
        {/* Kopf: Pause + Bereich + Held + Weiter */}
        <div className="flex items-center gap-3 border-b border-[#c9a24b]/30 px-3 py-2.5 sm:px-5">
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#9db3a8]">
              ◆ Pause · Auralis-Menü ◆
            </div>
            <div className="game-font truncate text-xl font-bold leading-tight text-[#ffe082] sm:text-2xl">
              {PANEL_TITLES[props.panel]}
            </div>
          </div>
          <div className="hidden shrink-0 items-center gap-2 text-xs font-bold md:flex" aria-label={`${s.name}, Level ${s.level}, ${s.gold} Gold, Ausrüstungswert ${gearScore(s)}`}>
            <span className="rounded-full border border-[#3a4a42] bg-black/40 px-2.5 py-1">
              {s.name} · Lv. {s.level}
            </span>
            <span className="flex items-center gap-1 rounded-full border border-[#3a4a42] bg-black/40 px-2.5 py-1 text-[#ffe082]">
              <Coins size={13} /> {s.gold}
            </span>
            <span className="rounded-full border border-[#3a4a42] bg-black/40 px-2.5 py-1 text-[#9db3a8]">
              AW {gearScore(s)}
            </span>
          </div>
          <button
            type="button"
            aria-label="Menü schließen und weiterspielen (Esc)"
            className="btn-gold flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm sm:px-4"
            onClick={props.close}
          >
            <Play size={17} />
            <span className="hidden sm:inline">Weiter</span>
            <span className="rounded border border-black/30 px-1.5 py-0.5 text-[10px] font-black">Esc</span>
          </button>
        </div>

        {/* v4.7.1: Kategorien-Spalte links statt zwei Scroll-Leisten. */}
        <div className="menu-body">
        {!isBarber && (<nav className="menu-side" role="tablist" aria-label="Menü-Kategorien">
          {MENU_GROUPS.map((group) => (
            <div key={group.title} className="menu-group">
              <div className="menu-group-title"><span aria-hidden="true">◆</span> {group.title} <span aria-hidden="true">◆</span></div>
              <div className="menu-group-items">
                {group.items.map((item) => tabBtn(item, MENU_MAIN_IDS.includes(item.id)))}
              </div>
            </div>
          ))}
          <div className="menu-side-note">Dienste wie Kaufen &amp; Craften gibt es bei den NPCs in der Welt.</div>
        </nav>)}

        {/* Inhalt */}
        <div className={isMap
          ? "menu-content flex min-h-0 flex-1 flex-col px-3 py-3 sm:px-5"
          : "menu-content scroll-thin min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-3 pb-safe sm:px-5"}>
          <div className={wide || isMap ? "flex min-h-0 flex-1 flex-col" : "mx-auto w-full max-w-[920px]"}>
            {props.panel === "menu" && <MenuHomePanel {...props} />}
            {props.panel === "charakter" && <CharacterPanel {...props} />}
            {props.panel === "inventar" && <InventoryPanel {...props} />}
            {props.panel === "waffen" && <WeaponsPanel {...props} />}
            {props.panel === "crafting" && <CraftingPanel {...props} />}
            {props.panel === "quests" && <QuestsPanel {...props} />}
            {props.panel === "markt" && <MarketPanel {...props} />}
            {props.panel === "npcshop" && <NpcShopPanel {...props} />}
            {props.panel === "expeditionen" && <ExpeditionsPanel {...props} />}
            {props.panel === "online" && <OnlinePanel {...props} />}
            {props.panel === "angeln" && <FishingPanel {...props} />}
            {props.panel === "fraktion" && <FactionPanel {...props} />}
            {props.panel === "endgame" && <EndgamePanel {...props} />}
            {props.panel === "haus" && <HousePanel {...props} />}
            {props.panel === "makler" && props.service.via !== "world" && (
              <ServiceInfoPanel s={props.s} serviceId="makler-grauwacht"
                text="Häuser und Grundstücke kaufst du nicht im Menü, sondern bei Maklerin Freya im Maklerhaus – mit Besichtigung und Rücktransport." />
            )}
            {props.panel === "makler" && props.service.via === "world" && (
              <MaklerPanel
                s={props.s}
                engine={props.engine}
                addToast={props.addToast}
                close={props.close}
                token={readSessionAccount()?.source === "server" ? (readSessionAccount()?.sessionToken ?? "") : ""}
                onStartViewing={props.onStartViewing}
              />
            )}
            {props.panel === "reittier" && <MountPanel {...props} />}
            {props.panel === "begleiter" && <CompanionPanel {...props} />}
            {props.panel === "karte" && <MapPanel {...props} />}
            {props.panel === "einstellungen" && <SettingsPanel {...props} />}
            {props.panel === "hilfe" && <HelpPanel {...props} />}
            {props.panel === "admin" && <AdminPanel {...props} />}
            {props.panel === "barbier" && props.service.via === "world" && <BarberPanel {...props} />}
            {props.panel === "barbier" && props.service.via !== "world" && (
              <ServiceInfoPanel s={props.s} serviceId="barbier-grauwacht"
                text="Aussehen ändern geht nur im Barbierhaus bei Barbierin Lotta vor dem Spiegel – nicht im Menü." />
            )}
          </div>
        </div>
        </div>

        {/* Fuß: Speichern / Hauptmenü, immer erreichbar */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#3a4a42] bg-black/30 px-3 py-2 sm:px-5">
          <span className="min-w-0 flex-1 truncate text-[11px] text-[#9db3a8]">
            {s.name} · Level {s.level} · {Math.floor(s.playSeconds / 60)} Min. Spielzeit · Fortschritt wird automatisch gespeichert.
            {props.saveNote ? ` ${props.saveNote}` : ""}
          </span>
          <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-sm" onClick={props.saveNow}>
            Jetzt speichern
          </button>
          <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-sm" onClick={props.backToMenu}>
            Zum Hauptmenü
          </button>
        </div>
      </div>
      <span className="hidden">{engine.zoneName}</span>
    </div>
  );
}

/** Stufe 25: ESC-Übersicht – alle Kategorien als Karten + Verlassen. */
function MenuHomePanel(props: PanelProps) {
  const { s } = props;
  const [confirmLeave, setConfirmLeave] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#c9a24b]/40 bg-black/30 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="game-font text-lg font-bold text-[#ffe082]">
            {s.name}{s.title ? ` · ${s.title}` : ""} · Level {s.level}
          </div>
          <div className="text-sm text-[#cfe0d4]">
            <span style={{ color: FACTIONS[s.faction].color }}>{FACTIONS[s.faction].name}</span>
            {" · "}AW {gearScore(s)} · {s.gold} Gold · {props.engine.zoneName}
            {s.attrPoints > 0 && (
              <span className="ml-2 rounded-full bg-[#c9a24b] px-2 py-0.5 text-[11px] font-bold text-[#1a1408]">
                {s.attrPoints} Attributpunkte frei (Charakter)
              </span>
            )}
          </div>
        </div>
        <button type="button" className="btn-gold flex min-h-12 items-center gap-2 rounded-lg px-5 text-base" onClick={props.close}>
          <Play size={19} /> Weiterspielen
        </button>
      </div>

      {MENU_GROUPS.map((group) => (
        <div key={group.title} className="mt-5">
          <div className="text-[11px] font-black uppercase tracking-[0.2em] text-[#c9a24b]">{group.title}</div>
          <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
            {group.items.filter((item) => item.id !== "menu").map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.key ? `${item.label} öffnen (Taste ${item.key})` : `${item.label} öffnen`}
                className="menu-card"
                onClick={() => props.setPanel(item.id)}
              >
                <span className="flex items-center gap-2 text-[#c9a24b]">
                  {item.icon}
                  <span className="game-font min-w-0 flex-1 truncate text-left text-[15px] font-bold text-[#e8dcc0]">
                    {item.label}
                  </span>
                  {item.key && (
                    <span className="shrink-0 rounded border border-[#3a4a42] bg-black/40 px-1.5 py-0.5 text-[10px] font-bold text-[#9db3a8]">
                      {item.key}
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-left text-xs leading-snug text-[#9db3a8]">{item.desc}</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Stufe 47 (Rainer): Festgesteckt? 10 m zurück auf freien Boden */}
      <div className="mt-6 rounded-xl border border-[#c9a24b]/50 bg-black/30 px-4 py-3 text-sm leading-relaxed text-[#cfe0d4]">
        ℹ️ Im Menü steht nur Info. Kaufen, Craften, Markt &amp; Lager,
        Reittiere, Begleiter, Barbier und Makler gibt es bei den NPCs und
        Gebäuden in der Welt (goldener Ring = Dienst).
        <button
          type="button"
          aria-label="Charakter zurücksetzen – 10 Meter zurück auf freien Boden, falls du feststeckst"
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#c9a24b]/70 bg-[#3a2f14]/80 px-3 text-sm font-bold text-[#ffe082] active:bg-[#4a3d1a] sm:w-auto sm:px-6"
          onClick={() => { if (props.engine.resetCharacter()) { props.saveNow(); props.refresh(); props.close(); } }}
        >
          ↩️ Charakter zurücksetzen (10 m)
        </button>
      </div>

      {/* Spiel verlassen (aus dem alten HUD-Dropdown hierher gezogen) */}
      <div className="mt-6 border-t border-[#3a4a42] pt-4">
        {!confirmLeave ? (
          <button
            type="button"
            aria-label="Spiel verlassen (Fortschritt wird gespeichert)"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#ef5350]/60 bg-[#4a1f1f]/80 px-3 text-sm font-bold text-[#ffcdd2] active:bg-[#6a2a2a] sm:w-auto sm:px-6"
            onClick={() => setConfirmLeave(true)}
          >
            🚪 Spiel verlassen
          </button>
        ) : (
          <div className="max-w-[560px] rounded-xl border border-[#ef5350]/50 bg-black/40 p-3" role="alertdialog" aria-label="Spiel verlassen bestätigen">
            <div className="game-font font-bold text-[#ffe082]">Spiel wirklich verlassen?</div>
            <div className="mt-0.5 text-xs text-[#cfe0d4]">Dein Fortschritt wird vorher gespeichert.</div>
            <div className="mt-2 flex flex-col gap-1.5">
              <button
                type="button"
                aria-label="Ja, speichern, abmelden und Spiel verlassen"
                className="flex min-h-11 items-center justify-center rounded-lg border border-[#ef5350]/70 bg-[#7a2a2a] px-3 text-sm font-bold text-white active:bg-[#9a3535]"
                onClick={() => props.onLeaveGame(true)}
              >
                Ja – speichern, abmelden &amp; verlassen
              </button>
              <button
                type="button"
                aria-label="Zum Hauptmenü, eingeloggt bleiben"
                className="btn-dark flex min-h-10 items-center justify-center rounded-lg px-3 text-[13px] font-bold"
                onClick={() => props.onLeaveGame(false)}
              >
                Nur zum Hauptmenü (eingeloggt bleiben)
              </button>
              <button
                type="button"
                aria-label="Abbrechen und weiterspielen"
                className="flex min-h-10 items-center justify-center rounded-lg px-3 text-[13px] font-bold text-[#9db3a8] active:bg-[#2a3a33]"
                onClick={() => setConfirmLeave(false)}
              >
                Abbrechen – weiterspielen
              </button>
            </div>
          </div>
        )}
        <div className="mt-3 text-[11px] leading-relaxed text-[#9db3a8]">
          Tasten: <b className="text-[#ffe082]">Esc</b> Menü auf/zu · <b className="text-[#ffe082]">I</b> Inventar ·{" "}
          <b className="text-[#ffe082]">C</b> Charakter · <b className="text-[#ffe082]">J</b> Quests ·{" "}
          <b className="text-[#ffe082]">M</b> Karte · <b className="text-[#ffe082]">P</b> Fähigkeiten ·{" "}
          <b className="text-[#ffe082]">F7</b> Cursor frei (ohne Menü). Im Spiel folgt die Kamera der Maus.
        </div>
      </div>
    </div>
  );
}

type SettingsSection = "grafik" | "audio" | "steuerung" | "spiel";
const SETTINGS_SECTIONS: { id: SettingsSection; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: "grafik", label: "Grafik", desc: "Qualität, UI-Größe, HUD-Editor, Kontrast & FPS", icon: <Monitor size={18} /> },
  { id: "audio", label: "Audio", desc: "Musik, Sound & deutsche Sprachausgabe", icon: <Volume2 size={18} /> },
  { id: "steuerung", label: "Steuerung", desc: "Tastenbelegung, Maus & Tastenübersicht", icon: <Keyboard size={18} /> },
  { id: "spiel", label: "Spiel", desc: "Tag-Nacht, Minimap, Tutorial & Welt-Events", icon: <Gamepad2 size={18} /> },
];

/** Stufe 25: Einstellungen mit Unterkategorien (Inhalte aus HelpPanel). */
function SettingsPanel(props: PanelProps) {
  const [section, setSection] = useState<SettingsSection>("grafik");
  const active = SETTINGS_SECTIONS.find((x) => x.id === section)!;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Einstellungs-Kategorien">
        {SETTINGS_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            role="tab"
            aria-selected={section === sec.id}
            className={`menu-tab menu-tab-main ${section === sec.id ? "menu-tab-active" : ""}`}
            onClick={() => setSection(sec.id)}
          >
            <span className={section === sec.id ? "" : "text-[#c9a24b]"}>{sec.icon}</span>
            {sec.label}
          </button>
        ))}
      </div>
      <div className="mt-2 text-sm text-[#9db3a8]">{active.desc} – Änderungen wirken sofort und werden gespeichert.</div>
      <div className="mt-3 max-w-[760px]">
        <HelpPanel {...props} settingsSection={section} />
      </div>
    </div>
  );
}

type PanelProps = Parameters<typeof PanelSheet>[0];


// ── Stufe 5: gemeinsame Ziel-/Belohnungs-Logik ──────────────────────────────

/** Fortschritt eines wiederholbaren Ziels anzeigen (abgelaufen = 0). */
function objectiveState(
  record: Record<string, ObjectiveProgress>,
  def: ObjectiveDef,
  key: string,
): ObjectiveProgress {
  const st = record[def.id];
  if (!st || st.periodKey !== key) return { progress: 0, claimed: false, periodKey: key };
  return st;
}

function rewardText(def: ObjectiveDef): string {
  const parts = [`${def.xp} XP`, `${def.gold} Gold`];
  if (def.tokens) parts.push(`${def.tokens} Marken`);
  if (def.rep) parts.push(`${def.rep} Ruf`);
  if (def.item) parts.push(`${def.itemCount ?? 1}× ${ITEMS[def.item]?.name ?? def.item}`);
  if (def.gearQuality !== undefined) parts.push("Ausrüstung");
  if (def.rewardTitle) parts.push(`Titel „${def.rewardTitle}“`);
  return parts.join(" · ");
}

/** Belohnung eines Ziels auszahlen (XP, Gold, Marken, Ruf, Einfluss, Item, Ausrüstung, Titel). */
function grantObjectiveReward(props: PanelProps, def: ObjectiveDef, label: string) {
  const { s, engine } = props;
  s.gold += def.gold;
  s.goldEarned += def.gold;
  if (def.tokens) s.factionTokens += def.tokens;
  if (def.rep) s.factionRep += def.rep;
  if (def.influence) engine.addInfluence(def.regionId ?? "sturmwacht", def.influence);
  if (def.item) engine.addItem(def.item, def.itemCount ?? 1);
  let gearText = "";
  let gear: ReturnType<typeof rollGear> | null = null;
  if (def.gearQuality !== undefined) {
    gear = rollGear(s.level, def.gearQuality);
    s.gear.push(gear);
    noteExpertise(s, gear);
    gearText = ` Ausrüstung: ${gear.name} (AW ${gear.score}).`;
  }
  if (def.rewardTitle && !s.titles.includes(def.rewardTitle)) {
    s.titles.push(def.rewardTitle);
    if (!s.title) s.title = def.rewardTitle;
  }
  engine.gainXp(def.xp);
  engine.sound("levelup");
  void gearText;
  // Stufe 17: Belohnungs-Fenster statt Toast-Spam
  const entries: { icon: string; name: string; detail: string; color: string; count: number }[] = [
    { icon: "⭐", name: "Erfahrung", detail: "", color: "#ffe082", count: def.xp },
    { icon: "🪙", name: "Gold", detail: "", color: "#ffd54f", count: def.gold },
  ];
  if (def.tokens) entries.push({ icon: "🎖️", name: "Fraktionsmarken", detail: "", color: "#a8e6ff", count: def.tokens });
  if (def.rep) entries.push({ icon: "❤️", name: "Fraktionsruf", detail: "", color: "#ef9a9a", count: def.rep });
  if (def.influence) entries.push({ icon: "🚩", name: "Gebietseinfluss", detail: "", color: "#a5d6a7", count: def.influence });
  if (def.item) {
    const itemDef = ITEMS[def.item];
    entries.push({
      icon: itemDef?.icon ?? "🎁",
      name: itemDef?.name ?? def.item,
      detail: "",
      color: "#e8dcc0",
      count: def.itemCount ?? 1,
    });
  }
  if (gear) {
    entries.push({
      icon: "⚔️",
      name: gear.name,
      detail: `${RARITY[gear.rarity]?.name ?? ""} · AW ${gear.score}`,
      color: RARITY[gear.rarity]?.color ?? "#e8dcc0",
      count: 1,
    });
  }
  if (def.rewardTitle) entries.push({ icon: "🏆", name: `Titel „${def.rewardTitle}“`, detail: "Neu", color: "#ffe082", count: 1 });
  props.showReward(`${label}: ${def.title}`, entries);
}

/** Wiederholbares Ziel abholen, wenn Fortschritt vollständig ist. */
function claimObjective(
  props: PanelProps,
  def: ObjectiveDef,
  record: Record<string, ObjectiveProgress>,
  key: string,
  label: string,
  onClaim?: () => void,
) {
  const st = periodProgress(record, def.id, key);
  if (st.claimed || st.progress < def.count) {
    props.addToast(`„${def.title}“ ist noch nicht fertig (${st.progress}/${def.count}).`, "#ef9a9a");
    return;
  }
  st.claimed = true;
  grantObjectiveReward(props, def, label);
  onClaim?.();
  props.saveNow();
  props.refresh();
}

/** Ziel-Karte (nur Übersicht, Belohnung automatisch). */
function ObjectiveCard(props: {
  def: ObjectiveDef;
  state: ObjectiveProgress;
  accent?: string;
  onClaim: () => void;
  extra?: React.ReactNode;
}) {
  const { def, state } = props;
  const done = state.progress >= def.count;
  return (
    <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="game-font font-bold" style={{ color: props.accent ?? "#ffe082" }}>{def.title}</div>
        <div className="shrink-0 text-xs text-[#9db3a8]">{state.progress} / {def.count}</div>
      </div>
      <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{def.desc}</div>
      <div className="mt-1.5">
        <Bar value={state.progress} max={def.count} color={props.accent ?? "#c9a24b"} label={`${state.progress} / ${def.count}`} height={12} />
      </div>
      <div className="mt-1 text-xs text-[#9db3a8]">Belohnung: {rewardText(def)}</div>
      {props.extra}
      {done && !state.claimed && (
        <div className="mt-1 text-xs font-bold text-[#ffe082]">✓ Fertig – Belohnung wird automatisch gutgeschrieben.</div>
      )}
      {state.claimed && <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Belohnung erhalten – wiederholt sich im nächsten Zeitraum</div>}
    </div>
  );
}

// ── Stufe 20: Charakteransicht mit Ausrüstungsplätzen ─────────────────────
// Jedes Teil hat ein eigenes Icon (Form je Platz, Farbe je Set/Seltenheit,
// Edelstein-Variante je Gegenstand), Sets teilen Farbe + Emblem. Teile lassen
// sich per Ziehen (Desktop) oder Antippen + „Anlegen“ (Handy) in die Plätze
// ziehen; die Figur in der Mitte trägt die angelegten Farben.

function gearIconColor(gear: GearItem): string {
  return gearSetDef(gear.setId)?.color ?? RARITY[gear.rarity]?.color ?? "#b0bec5";
}

function SlotGlyph({ slot, color }: { slot: SlotId; color: string }) {
  const dark = "#141a17";
  switch (slot) {
    case "kopf":
      return (<><path d="M14 34 L14 22 Q14 8 25 8 Q36 8 36 22 L36 34 L30 34 L30 24 L20 24 L20 34 Z" fill={color} stroke={dark} strokeWidth="1.6" /><rect x="23" y="6" width="4" height="8" rx="2" fill={color} stroke={dark} /></>);
    case "brust":
      return (<><path d="M16 8 L21 12 L29 12 L34 8 L38 16 L34 19 L34 40 L16 40 L16 19 L12 16 Z" fill={color} stroke={dark} strokeWidth="1.6" /><path d="M25 14 L25 38" stroke={dark} strokeWidth="1.6" /><circle cx="25" cy="22" r="3.4" fill="#ffe082" stroke={dark} /></>);
    case "haende":
      return (<><path d="M15 40 L15 20 Q15 14 19 14 L19 10 Q19 7 22 7 Q25 7 25 10 L25 14 Q29 12 31 16 L35 24 Q37 28 34 31 L31 34 L31 40 Z" fill={color} stroke={dark} strokeWidth="1.6" /><rect x="14" y="38" width="18" height="5" rx="1.5" fill={color} stroke={dark} /></>);
    case "beine":
      return (<><path d="M16 6 L34 6 L35 42 L28 42 L25 20 L22 42 L15 42 Z" fill={color} stroke={dark} strokeWidth="1.6" /><rect x="15" y="6" width="20" height="5" fill={dark} opacity="0.35" /></>);
    case "fuesse":
      return (<><path d="M16 6 L26 6 L26 30 L38 34 Q41 35 41 39 L41 42 L16 42 Z" fill={color} stroke={dark} strokeWidth="1.6" /><rect x="15" y="39" width="27" height="4" rx="1.5" fill={dark} opacity="0.45" /></>);
    case "ring":
      return (<><circle cx="25" cy="30" r="11" fill="none" stroke={color} strokeWidth="5" /><path d="M25 6 L31 14 L25 20 L19 14 Z" fill="#ffe082" stroke={dark} strokeWidth="1.4" /></>);
    case "amulett":
      return (<><path d="M12 6 Q25 26 38 6" fill="none" stroke={color} strokeWidth="2.6" /><path d="M25 20 L32 29 L25 42 L18 29 Z" fill={color} stroke={dark} strokeWidth="1.6" /><circle cx="25" cy="29" r="3" fill="#ffe082" /></>);
  }
}

function GearIcon({ gear, size = 46 }: { gear: GearItem; size?: number }) {
  const set = gearSetDef(gear.setId);
  const color = gearIconColor(gear);
  // Eigene Variante je Gegenstand: Edelsteinform/-farbe aus der ID abgeleitet.
  const hash = [...gear.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const gemColors = ["#ffe082", "#81d4fa", "#ef9a9a", "#a5d6a7", "#ce93d8"];
  const gem = gemColors[hash % gemColors.length]!;
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-lg"
      style={{
        width: size, height: size,
        background: `radial-gradient(circle at 35% 30%, ${color}55, #101613 78%)`,
        border: `2px solid ${color}`,
        boxShadow: gear.rarity >= 3 ? `0 0 10px ${color}88` : undefined,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 50 50" width={size - 8} height={size - 8}>
        <SlotGlyph slot={gear.slot} color={color} />
        {hash % 3 === 0
          ? <circle cx="41" cy="9" r="3.2" fill={gem} stroke="#141a17" />
          : hash % 3 === 1
            ? <path d="M41 4 L45 9 L41 14 L37 9 Z" fill={gem} stroke="#141a17" />
            : <path d="M41 4 L42.6 7.6 L46.5 8 L43.5 10.6 L44.4 14.4 L41 12.2 L37.6 14.4 L38.5 10.6 L35.5 8 L39.4 7.6 Z" fill={gem} stroke="#141a17" strokeWidth="0.7" />}
      </svg>
      {set && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-black text-[#141a17]" style={{ background: set.color }} title={`${set.name}-Set`}>
          {set.name[0]}
        </span>
      )}
      {(gear.upgradeLevel ?? 0) > 0 && (
        <span className="absolute -bottom-1 -right-1 rounded bg-[#c9a24b] px-1 text-[9px] font-black text-[#141a17]">+{gear.upgradeLevel}</span>
      )}
    </span>
  );
}

function WeaponGlyph({ id, color }: { id: WeaponId; color: string }) {
  const dark = "#141a17";
  if (id === "bogen") return <path d="M16 5 Q38 25 16 45" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />;
  if (id === "axt") return (<><path d="M20 44 L34 10" stroke="#8a6a4a" strokeWidth="4" strokeLinecap="round" /><path d="M30 6 Q44 10 42 24 Q34 18 28 20 Z" fill={color} stroke={dark} /></>);
  if (id === "hammer") return (<><path d="M22 45 L30 20" stroke="#8a6a4a" strokeWidth="4" strokeLinecap="round" /><rect x="18" y="6" width="24" height="13" rx="2" fill={color} stroke={dark} /></>);
  if (id === "speer") return (<><path d="M14 46 L34 16" stroke="#8a6a4a" strokeWidth="3.6" strokeLinecap="round" /><path d="M34 4 L40 16 L30 18 Z" fill={color} stroke={dark} /></>);
  if (id === "donnerbuechse") return (<><path d="M8 36 L34 18 L38 23 L16 40 Z" fill={color} stroke={dark} /><rect x="6" y="36" width="12" height="6" rx="2" transform="rotate(-32 12 39)" fill="#8a6a4a" /></>);
  if (id.includes("stab") || id === "leerenhandschuh") return (<><path d="M18 46 L30 16" stroke="#6b4a2f" strokeWidth="3.6" strokeLinecap="round" /><circle cx="32" cy="11" r="7" fill={color} stroke={dark} /><circle cx="32" cy="11" r="2.6" fill="#ffe082" /></>);
  if (id === "rapier") return (<><path d="M14 40 L30 12 L34 16 L20 42 Z" fill={color} stroke={dark} /><path d="M36 40 L24 16 L20 20 L30 42 Z" fill={color} stroke={dark} opacity="0.75" /></>);
  return (<><path d="M14 38 L36 10 L40 14 L20 40 Z" fill={color} stroke={dark} /><path d="M12 34 L18 40" stroke="#c9a24b" strokeWidth="4" strokeLinecap="round" /><path d="M10 42 L15 37" stroke="#6b4a2f" strokeWidth="4" strokeLinecap="round" /></>);
}

function WeaponIcon({ id, size = 46 }: { id: WeaponId; size?: number }) {
  const color = WEAPONS[id].color;
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center rounded-lg" style={{ width: size, height: size, background: `radial-gradient(circle at 35% 30%, ${color}55, #101613 78%)`, border: `2px solid ${color}` }} aria-hidden="true">
      <svg viewBox="0 0 50 50" width={size - 8} height={size - 8}><WeaponGlyph id={id} color={color} /></svg>
    </span>
  );
}

/** Stufe 22: Klare, schöne Trank-Icons (statt Emoji): roter Heilflakon
 *  mit weißem Kreuz, blauer Manaflakon mit Stern/Tropfen. Groß, mit
 *  Kontur, Glanz und Leuchten – auch klein sofort erkennbar. */
function PotionIcon({ kind, size = 34 }: { kind: "heal" | "mana"; size?: number }) {
  const heal = kind === "heal";
  const liquid = heal ? "#e53935" : "#1e88e5";
  const liquidLight = heal ? "#ff8a80" : "#82cfff";
  const glow = heal ? "#ff5252" : "#40a6ff";
  return (
    <svg viewBox="0 0 50 50" width={size} height={size} aria-hidden="true" style={{ filter: `drop-shadow(0 0 5px ${glow}aa)` }}>
      <defs>
        <linearGradient id={`potion-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={liquidLight} />
          <stop offset="45%" stopColor={liquid} />
          <stop offset="100%" stopColor={heal ? "#8e1414" : "#0d47a1"} />
        </linearGradient>
      </defs>
      {/* Korken + Hals */}
      <rect x="20" y="2.5" width="10" height="6" rx="2" fill="#c99a5b" stroke="#141a17" strokeWidth="1.6" />
      <path d="M21 8 L21 15 Q21 18 17.5 21 L29 21 Q25 18 25 15 L25 8 Z" fill="#bfe3ea" fillOpacity="0.55" stroke="#141a17" strokeWidth="1.6" transform="translate(2 0)" />
      {/* Flakon-Körper */}
      <path d="M19 17 Q10 23 10 33 Q10 46 25 46 Q40 46 40 33 Q40 23 31 17 Z" fill={`url(#potion-${kind})`} stroke="#141a17" strokeWidth="2" />
      {/* Flüssigkeits-Oberfläche + Blasen */}
      <ellipse cx="25" cy="24" rx="11.5" ry="3.2" fill={liquidLight} opacity="0.85" />
      <circle cx="18" cy="36" r="2.1" fill="#ffffff" opacity="0.55" />
      <circle cx="32.5" cy="31" r="1.6" fill="#ffffff" opacity="0.5" />
      <circle cx="29" cy="40" r="1.3" fill="#ffffff" opacity="0.45" />
      {/* Glanzstreifen */}
      <path d="M15.5 27 Q14 35 17.5 41" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
      {heal ? (
        /* Weißes Heil-Kreuz mit dunkler Kontur */
        <path d="M22 27 L28 27 L28 31.5 L32.5 31.5 L32.5 37.5 L28 37.5 L28 42 L22 42 L22 37.5 L17.5 37.5 L17.5 31.5 L22 31.5 Z"
          fill="#ffffff" stroke="#5d0d0d" strokeWidth="1.4" strokeLinejoin="round" transform="translate(0 -1.5)" />
      ) : (
        /* Weißer Mana-Stern + Tropfen */
        <>
          <path d="M25 26 L27.2 32.8 L34 32.8 L28.6 36.8 L30.6 43.5 L25 39.6 L19.4 43.5 L21.4 36.8 L16 32.8 L22.8 32.8 Z"
            fill="#ffffff" stroke="#0a2f5e" strokeWidth="1.4" strokeLinejoin="round" transform="translate(0 -1.5)" />
          <path d="M38 12 Q41 16.5 41 19 Q41 22 38 22 Q35 22 35 19 Q35 16.5 38 12 Z" fill="#82cfff" stroke="#0a2f5e" strokeWidth="1.2" />
          <path d="M11 9 L12 12.5 L15.5 13.5 L12 14.5 L11 18 L10 14.5 L6.5 13.5 L10 12.5 Z" fill="#cfeaff" />
        </>
      )}
    </svg>
  );
}

function CharacterDoll({ s, engine, addToast, refresh }: { s: GameState; engine: Engine; addToast: (msg: string, color?: string) => void; refresh: () => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [weaponPick, setWeaponPick] = useState<"active" | "secondary" | null>(null);
  const selected = s.gear.find((g) => g.id === selectedId) ?? null;
  const bagGear = [...s.gear]
    .filter((g) => s.equipped[g.slot] !== g.id)
    .sort((a, b) => b.score - a.score);
  const equip = (gear: GearItem) => {
    s.equipped[gear.slot] = gear.id;
    engine.sound("pickup");
    addToast(`${gear.name} angelegt (${SLOT_NAMES[gear.slot]}). Neuer Ausrüstungswert: ${gearScore(s)}`, "#a5d6a7");
    setSelectedId(null);
    refresh();
  };
  const unequip = (slot: SlotId) => {
    const gear = s.gear.find((g) => g.id === s.equipped[slot]);
    delete s.equipped[slot];
    if (gear) addToast(`${gear.name} abgelegt – liegt jetzt in der Tasche.`);
    refresh();
  };
  const setWeapon = (which: "active" | "secondary", id: WeaponId) => {
    if (which === "active") {
      if (s.secondaryWeapon === id) s.secondaryWeapon = s.activeWeapon;
      s.activeWeapon = id;
    } else {
      if (s.activeWeapon === id) s.activeWeapon = s.secondaryWeapon;
      s.secondaryWeapon = id;
    }
    engine.sound("pickup");
    addToast(`${WEAPONS[id].name} als ${which === "active" ? "Hauptwaffe" : "Nebenwaffe"} angelegt.`, "#a5d6a7");
    setWeaponPick(null);
    refresh();
  };
  const slotBox = (slot: SlotId) => {
    const gear = s.gear.find((g) => g.id === s.equipped[slot]);
    const set = gearSetDef(gear?.setId);
    const dropOk = selected?.slot === slot;
    return (
      <div
        key={slot}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const g = s.gear.find((x) => x.id === e.dataTransfer.getData("text/auralis-gear"));
          if (g && g.slot === slot) equip(g);
          else if (g) addToast(`${g.name} passt nicht auf ${SLOT_NAMES[slot]} – es gehört auf ${SLOT_NAMES[g.slot]}.`, "#ef9a9a");
        }}
        className={`flex min-h-[72px] items-center gap-3 rounded-lg border px-3 py-2.5 ${dropOk ? "border-[#ffe082] bg-[#3a3418]/70" : "border-[#3a4a42] bg-black/30"}`}
      >
        {gear ? <GearIcon gear={gear} size={52} /> : (
          <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-[#3a4a42] bg-black/40" aria-hidden="true">
            <svg viewBox="0 0 50 50" width="40" height="40" opacity="0.45"><SlotGlyph slot={slot} color="#9db3a8" /></svg>
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#9db3a8]">{SLOT_NAMES[slot]}{set ? <span style={{ color: set.color }}> · {set.name}</span> : ""}</div>
          {gear ? (
            <>
              <div className="break-words text-sm font-bold leading-snug" style={{ color: RARITY[gear.rarity]?.color }}>{gear.name}{(gear.upgradeLevel ?? 0) > 0 ? ` +${gear.upgradeLevel}` : ""}</div>
              <div className="text-[10px] text-[#9db3a8]">AW {gear.score} · +{gear.bonus} {ATTR_NAMES[gear.attr]}</div>
            </>
          ) : <div className="text-xs text-[#7d9489]">Leer – Teil hierher ziehen</div>}
        </div>
        {gear && (
          <button type="button" aria-label={`${gear.name} ablegen`} className="btn-dark min-h-8 shrink-0 rounded-md px-2 text-[11px]" onClick={() => unequip(slot)}>
            Ablegen
          </button>
        )}
      </div>
    );
  };
  const weaponBox = (which: "active" | "secondary") => {
    const id = which === "active" ? s.activeWeapon : s.secondaryWeapon;
    return (
      <div
        key={which}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const wid = e.dataTransfer.getData("text/auralis-weapon") as WeaponId;
          if (wid && s.ownedWeapons.includes(wid)) setWeapon(which, wid);
        }}
        className="flex min-h-[72px] items-center gap-3 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5"
      >
        <WeaponIcon id={id} size={52} />
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#9db3a8]">{which === "active" ? "Hauptwaffe" : "Nebenwaffe"}</div>
          <div className="break-words text-sm font-bold leading-snug" style={{ color: WEAPONS[id].color }}>{WEAPONS[id].name}</div>
          <div className="text-[10px] text-[#9db3a8]">Waffenlevel {s.weapons[id].level} · Schaden {WEAPONS[id].damage}</div>
        </div>
        <button type="button" className="btn-dark min-h-8 shrink-0 rounded-md px-2 text-[11px]" aria-expanded={weaponPick === which} onClick={() => setWeaponPick(weaponPick === which ? null : which)}>
          Wechseln
        </button>
      </div>
    );
  };
  // Figur trägt die Farben der angelegten Teile (Set-Farbe vor Seltenheit).
  const worn = (slot: SlotId, fallback: string) => {
    const g = s.gear.find((x) => x.id === s.equipped[slot]);
    return g ? gearIconColor(g) : fallback;
  };
  const skin = SKIN_SWATCHES[s.skin] ?? SKIN_SWATCHES[0]!;
  const hair = HAIR_SWATCHES[s.hairColor] ?? HAIR_SWATCHES[0]!;
  const currentForSelected = selected ? s.gear.find((g) => g.id === s.equipped[selected.slot]) : undefined;
  return (
    <div className="mt-3 rounded-xl border border-[#c9a24b]/40 bg-black/25 p-3">
      <div className="game-font font-bold text-[#c9a24b]">Charakteransicht · Ausrüstung (AW {gearScore(s)})</div>
      <div className="mt-1 text-xs text-[#9db3a8]">Teile aus der Tasche unten anklicken legt sie sofort an, Darüberfahren vergleicht mit dem angelegten Teil, Ziehen auf einen Platz geht auch. Set-Teile haben gleiche Farbe und Set-Emblem.</div>
      {/* Stufe 49 (Rainer): Nichts quetschen. Oben die Charakter-Show
          (Plätze links/rechts, Figur in der Mitte, alles breit und
          lesbar), darunter über die volle Breite die Tasche. */}
      <div className="mt-3 flex min-w-0 flex-col gap-4 min-[900px]:grid min-[900px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[900px]:items-start">
        <div className="order-2 flex min-w-0 flex-col gap-2 min-[900px]:order-1">
          {slotBox("kopf")}{slotBox("brust")}{slotBox("haende")}{slotBox("ring")}
        </div>
        <div className="menu-hero-stage order-1 flex min-w-0 flex-col items-center rounded-2xl px-3 py-3 min-[900px]:order-2">
          <svg viewBox="0 0 120 240" className="h-60 w-auto max-w-[60vw] min-[900px]:h-[min(52dvh,440px)] min-[900px]:max-w-[36vw]" role="img" aria-label={`${s.name} mit angelegter Ausrüstung`}>
            <ellipse cx="60" cy="228" rx="34" ry="7" fill="#000" opacity="0.45" />
            {/* Beine & Stiefel */}
            <path d="M46 128 L56 128 L54 200 L44 200 Z" fill={worn("beine", "#4a4238")} stroke="#141a17" />
            <path d="M64 128 L74 128 L76 200 L66 200 Z" fill={worn("beine", "#4a4238")} stroke="#141a17" />
            <path d="M42 200 L56 200 L56 214 L38 214 Q38 204 42 200 Z" fill={worn("fuesse", "#3a2e22")} stroke="#141a17" />
            <path d="M64 200 L78 200 Q82 204 82 214 L64 214 Z" fill={worn("fuesse", "#3a2e22")} stroke="#141a17" />
            {/* Arme & Handschuhe */}
            <path d="M34 66 L24 118 L34 122 L42 78 Z" fill={worn("brust", "#5a4a3a")} stroke="#141a17" />
            <path d="M86 66 L96 118 L86 122 L78 78 Z" fill={worn("brust", "#5a4a3a")} stroke="#141a17" />
            <circle cx="29" cy="126" r="8" fill={worn("haende", skin)} stroke="#141a17" />
            <circle cx="91" cy="126" r="8" fill={worn("haende", skin)} stroke="#141a17" />
            {/* Brustpanzer */}
            <path d="M38 58 L82 58 L78 132 L42 132 Z" fill={worn("brust", "#5a4a3a")} stroke="#141a17" strokeWidth="1.6" />
            <path d="M60 62 L60 128" stroke="#141a17" strokeWidth="1.6" opacity="0.55" />
            <rect x="42" y="124" width="36" height="8" fill="#2b2118" />
            {/* Amulett */}
            <path d="M48 60 Q60 78 72 60" fill="none" stroke={worn("amulett", "#c9a24b")} strokeWidth="2.4" />
            <path d="M60 74 L66 83 L60 94 L54 83 Z" fill={worn("amulett", "#c9a24b")} stroke="#141a17" />
            {/* Kopf, Haar, Helm */}
            <circle cx="60" cy="36" r="17" fill={skin} stroke="#141a17" />
            {s.hair !== 3 && <path d="M43 34 Q44 16 60 15 Q76 16 77 34 Q68 24 60 24 Q52 24 43 34 Z" fill={hair} />}
            {s.beard > 0 && <path d="M48 44 Q60 62 72 44 Q70 58 60 60 Q50 58 48 44 Z" fill={hair} opacity="0.9" />}
            <circle cx="54" cy="37" r="1.8" fill="#141a17" /><circle cx="66" cy="37" r="1.8" fill="#141a17" />
            {s.equipped.kopf && (<><path d="M42 32 Q43 12 60 11 Q77 12 78 32 L70 32 L70 24 L50 24 L50 32 Z" fill={worn("kopf", "#8a8f94")} stroke="#141a17" strokeWidth="1.6" /><rect x="57" y="4" width="6" height="10" rx="3" fill={worn("kopf", "#8a8f94")} stroke="#141a17" /></>)}
            {/* Hauptwaffe in der rechten Hand */}
            <g transform="translate(84,96) rotate(24) scale(1.15)"><WeaponGlyph id={s.activeWeapon} color={WEAPONS[s.activeWeapon].color} /></g>
          </svg>
          <div className="game-font text-center text-sm font-bold text-[#e8dcc0]">{s.name}</div>
          <div className="text-center text-[11px] text-[#9db3a8]">Level {s.level} · {FACTIONS[s.faction].name}</div>
        </div>
        <div className="order-3 flex min-w-0 flex-col gap-2">
          {slotBox("amulett")}{slotBox("beine")}{slotBox("fuesse")}
          {weaponBox("active")}{weaponBox("secondary")}
        </div>
      </div>

      {/* Tasche darunter, volle Breite: Klick rüstet aus, Hover/Fokus vergleicht */}
      <div className="game-font mt-5 border-t border-[#c9a24b]/30 pt-4 text-lg font-bold text-[#c9a24b]">🎒 Tasche – zum Ausrüsten ({bagGear.length} Teile)</div>
      <div className="mt-0.5 text-xs text-[#9db3a8]">Klick = sofort anlegen · Zahl unter jedem Teil = AW-Unterschied zum angelegten Teil · alle Teile vollständig sichtbar, nichts gequetscht oder abgeschnitten</div>
      {bagGear.length === 0 && <div className="mt-1 text-sm text-[#9db3a8]">Keine weiteren Teile. Beute von Gegnern oder selbst geschmiedete Teile erscheinen hier mit eigenem Icon.</div>}
      <div className="mt-3 grid max-w-full grid-cols-[repeat(auto-fill,minmax(78px,1fr))] gap-2.5">
        {bagGear.map((gear) => {
          const wornGear = s.gear.find((g) => g.id === s.equipped[gear.slot]);
          const delta = wornGear ? gear.score - wornGear.score : null;
          return (
          <button
            key={gear.id}
            type="button"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/auralis-gear", gear.id)}
            aria-label={`${gear.name}, ${SLOT_NAMES[gear.slot]}, AW ${gear.score}${delta !== null ? `, ${delta >= 0 ? "+" : ""}${delta} gegenüber ${wornGear!.name}` : ", Platz leer"} – klicken zum Anlegen`}
            title={`${gear.name} · ${SLOT_NAMES[gear.slot]} · AW ${gear.score} · +${gear.bonus} ${ATTR_NAMES[gear.attr]} – Klick legt an`}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border border-[#3a4a42]/70 bg-black/25 px-1 py-2 ${selectedId === gear.id ? "ring-2 ring-[#ffe082]" : ""}`}
            onMouseEnter={() => setSelectedId(gear.id)}
            onFocus={() => setSelectedId(gear.id)}
            onClick={() => equip(gear)}
          >
            <GearIcon gear={gear} size={54} />
            <span className="text-[11px] font-bold leading-none" style={{ color: delta === null ? "#ffe082" : delta >= 0 ? "#81c784" : "#ef9a9a" }}>
              {delta === null ? "Platz leer" : `${delta >= 0 ? "+" : ""}${delta} AW`}
            </span>
            <span className="max-w-full truncate text-[10px] leading-none text-[#9db3a8]">{SLOT_NAMES[gear.slot]}</span>
          </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-3 rounded-lg border border-[#ffe082]/60 bg-black/40 px-3 py-2">
          <div className="flex items-center gap-3">
            <GearIcon gear={selected} size={52} />
            <div className="min-w-0 flex-1">
              <div className="font-bold" style={{ color: RARITY[selected.rarity]?.color }}>
                {selected.name}{(selected.upgradeLevel ?? 0) > 0 ? ` +${selected.upgradeLevel}` : ""}
                <span className="ml-1 text-[11px] text-[#9db3a8]">({RARITY[selected.rarity]?.name})</span>
                {gearSetDef(selected.setId) && <span className="ml-1 rounded px-1 text-[10px] font-bold text-[#141a17]" style={{ background: gearSetDef(selected.setId)!.color }}>{gearSetDef(selected.setId)!.name}-Set</span>}
              </div>
              <div className="text-[11px] text-[#9db3a8]">{SLOT_NAMES[selected.slot]} · AW {selected.score} · +{selected.bonus} {ATTR_NAMES[selected.attr]} · {selected.perk}{selected.maker ? ` · ✍️ ${selected.maker}` : ""}</div>
              <div className="text-[11px] font-bold" style={{ color: !currentForSelected || selected.score >= currentForSelected.score ? "#81c784" : "#ef9a9a" }}>
                {currentForSelected
                  ? `Vergleich mit ${currentForSelected.name}: AW ${selected.score - currentForSelected.score >= 0 ? "+" : ""}${selected.score - currentForSelected.score}${currentForSelected.attr === selected.attr ? ` · ${ATTR_NAMES[selected.attr]} ${selected.bonus - currentForSelected.bonus >= 0 ? "+" : ""}${selected.bonus - currentForSelected.bonus}` : ` · wechselt zu +${selected.bonus} ${ATTR_NAMES[selected.attr]}`}`
                  : "Platz ist leer – direkt anlegen!"}
              </div>
            </div>
            <button type="button" className="btn-gold min-h-11 shrink-0 rounded-md px-3 text-sm" onClick={() => equip(selected)}>
              Anlegen
            </button>
          </div>
        </div>
      )}

      {weaponPick && (
        <div className="mt-3 rounded-lg border border-[#3a4a42] bg-black/30 p-2">
          <div className="text-xs font-bold text-[#c9a24b]">{weaponPick === "active" ? "Hauptwaffe" : "Nebenwaffe"} wählen (ziehen oder antippen)</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {s.ownedWeapons.map((id) => (
              <button
                key={id}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/auralis-weapon", id)}
                aria-label={`${WEAPONS[id].name} als ${weaponPick === "active" ? "Hauptwaffe" : "Nebenwaffe"} anlegen`}
                className="flex items-center gap-1.5 rounded-lg border border-[#3a4a42] bg-black/40 px-2 py-1 text-xs"
                onClick={() => setWeapon(weaponPick, id)}
              >
                <WeaponIcon id={id} size={34} /> {WEAPONS[id].name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sets: gleiche Farbe/Emblem, Fortschritt und Boni */}
      <div className="game-font mt-4 font-bold text-[#c9a24b]">Ausrüstungs-Sets</div>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {GEAR_SETS.map((set) => {
          const prog = setProgress(s, set.id);
          const bonus = activeSetBonuses(s).find((b) => b.def.id === set.id);
          return (
            <div key={set.id} className="rounded-lg border bg-black/30 px-3 py-2" style={{ borderColor: `${set.color}88` }}>
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-black text-[#141a17]" style={{ background: set.color }}>{set.name[0]}</span>
                <span className="font-bold" style={{ color: set.color }}>{set.name}-Set</span>
                <span className="ml-auto text-[11px] text-[#9db3a8]">{prog.equippedPieces} angelegt · {prog.ownedSlots.length}/5 besessen</span>
              </div>
              <div className="mt-1.5 flex gap-1.5">
                {SET_SLOTS.map((slot) => {
                  const piece = s.gear.find((g) => g.setId === set.id && g.slot === slot);
                  const isEquipped = piece && s.equipped[slot] === piece.id;
                  return piece ? (
                    <button key={slot} type="button" aria-label={`${piece.name} ${isEquipped ? "ist angelegt" : "anlegen"}`} title={`${piece.name}${isEquipped ? " (angelegt)" : ""}`} draggable onDragStart={(e) => e.dataTransfer.setData("text/auralis-gear", piece.id)} onClick={() => (isEquipped ? setSelectedId(piece.id) : equip(piece))} className={isEquipped ? "rounded-lg ring-2 ring-[#ffe082]" : "rounded-lg opacity-80"}>
                      <GearIcon gear={piece} size={38} />
                    </button>
                  ) : (
                    <span key={slot} title={`${SLOT_NAMES[slot]} fehlt`} className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border-2 border-dashed opacity-50" style={{ borderColor: set.color }}>
                      <svg viewBox="0 0 50 50" width="28" height="28"><SlotGlyph slot={slot} color={set.color} /></svg>
                    </span>
                  );
                })}
              </div>
              <div className="mt-1 text-[11px] leading-snug text-[#9db3a8]">
                2 Teile: +{set.bonus2} {ATTR_NAMES[set.attr]} · 4 Teile: +{set.bonus4} {ATTR_NAMES[set.attr]}
                {bonus && bonus.bonus > 0 ? <span className="font-bold" style={{ color: set.color }}> · aktiv: +{bonus.bonus}</span> : ""}
                <br />Quelle: {set.source}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

function CharacterPanel({ s, engine, addToast, refresh }: PanelProps) {
  const attrs = effectiveAttrs(s);
  const stats: [string, string][] = [
    ["Leben", `${Math.ceil(s.hp)} / ${maxHp(s)}`],
    ["Mana", `${Math.floor(s.mana)} / ${maxMana(s)}`],
    ["Ausdauer", `${maxStamina(s)}`],
    ["Ausrüstungswert", `${gearScore(s)}`],
    ["Rüstung", `${armorWeight(s).label} (Ausweichen: ${armorWeight(s).dodgeCost} Ausdauer)`],
    ["Waffen im Besitz", `${s.ownedWeapons.length} von 14`],
    ["Gold", `${s.gold}`],
    ["Fraktionsmarken", `${s.factionTokens}`],
    ["Fraktionsrang", `${factionRank(s).name} (Ruf ${s.factionRep})`],
    ["Expertise", `${s.expertise}`],
    ["Umbral-Splitter", `${s.inventory.umbralsplitter ?? 0}`],
    ["Hauptgeschichte", `${STORY_QUESTS.filter((q) => s.storyProgress[q.id]?.claimed).length} / ${STORY_QUESTS.length} Quests`],
    ["Erfolge / Titel", `${s.achievementsClaimed.length} Erfolge${s.title ? ` · ${s.title}` : ""}`],
    ["Gegner besiegt", `${s.kills}`],
    ["Weltboss-Siege", `${s.bossKills}`],
    ["Expeditionen", `${s.dungeonClears} (Karath ${s.dungeonClearsById.karath ?? 0} · Frost ${s.dungeonClearsById.frosthoehle ?? 0} · Moor ${s.dungeonClearsById.moorruine ?? 0})`],
    ["PvP-Wertung", `${s.pvpRating}`],
    ["PvP-Siege / Tode", `${s.pvpKills} / ${s.pvpDeaths}`],
    ["Duelle (S/N)", `${s.duelWins} / ${s.duelLosses}`],
    ["Außenposten (S/N)", `${s.outpostWins} / ${s.outpostLosses}`],
    ["Gebietskrieg-Siege", `${s.warWins}`],
    ["Arena (S/N)", `${Object.values(s.arenaStats).reduce((n, x) => n + x.wins, 0)} / ${Object.values(s.arenaStats).reduce((n, x) => n + x.losses, 0)}`],
    ["PvP-Saison", `${pvpSeasonRank(s.arenaSeasonPoints)?.name ?? "Ohne Rang"} · ${s.arenaSeasonPoints} Punkte`],
    ["Ehrenmarken / Leerenessenz", `${s.honorMarks} / ${s.voidEssence}`],
    ["Kriegssiegel / Festung", `${s.warSeals} · ${fortressDef(s).name}`],
    ["Kopfgelder / Turnier-Titel", `${s.bountiesDone} / ${s.tournamentTitles}`],
    ["Legendäre Waffen", `${s.legendaryQuestsDone} / ${LEGENDARY_QUESTS.length}`],
    ["Mutationsstufe (beste)", `${s.highestMutationTier || "–"} / 3`],
    ["Tode", `${s.deaths}`],
  ];
  return (
    <div>
      <div className="text-sm text-[#cfe0d4]">
        {s.name}{s.title ? ` · ${s.title}` : ""} · Level {s.level} / {LEVEL_CAP} · <span style={{ color: FACTIONS[s.faction].color }}>{FACTIONS[s.faction].name} ({factionRank(s).name})</span>
        {s.guild ? ` · Gilde: ${s.guildEmblem} ${s.guild} (${s.guildRole})` : ""}
      </div>
      <CharacterDoll s={s} engine={engine} addToast={addToast} refresh={refresh} />
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="text-[11px] text-[#9db3a8]">{k}</div>
            <div className="font-bold">{v}</div>
          </div>
        ))}
      </div>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">
        Attribute {s.attrPoints > 0 ? `· ${s.attrPoints} Punkte verfügbar` : ""}
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {(Object.keys(ATTR_NAMES) as AttrId[]).map((attr) => (
          <div key={attr} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="flex-1">
              <div className="text-sm font-bold">{ATTR_NAMES[attr]}</div>
              <div className="text-[11px] text-[#9db3a8]">
                {attr === "str" && "Schaden mit Schwert, Axt & Hammer"}
                {attr === "dex" && "Bogenschaden, Kritchance & Ausdauer"}
                {attr === "int" && "Feuerstab-Schaden & Mana"}
                {attr === "foc" && "Lebensstab-Schaden, Heilung & Mana"}
                {attr === "con" && "Maximales Leben"}
              </div>
            </div>
            <div className="text-lg font-bold">
              {attrs[attr]}
              {attrs[attr] !== s.attrs[attr] && <span className="text-xs text-[#81c784]"> ({s.attrs[attr]}+{attrs[attr] - s.attrs[attr]})</span>}
            </div>
            <button
              type="button"
              aria-label={`${ATTR_NAMES[attr]} erhöhen`}
              disabled={s.attrPoints <= 0}
              className="btn-gold h-10 w-10 rounded-md text-lg disabled:opacity-35"
              onClick={() => {
                if (s.attrPoints <= 0) return;
                s.attrPoints--;
                s.attrs[attr]++;
                refresh();
              }}
            >
              +
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn-dark mt-3 min-h-11 w-full rounded-md text-sm"
        onClick={() => {
          if (s.gold < 100) {
            addToast("Respezialisierung kostet 100 Gold.", "#ef9a9a");
            return;
          }
          const spent = (Object.values(s.attrs) as number[]).reduce((a, b) => a + b, 0) - 25;
          s.gold -= 100;
          s.attrPoints += spent;
          s.attrs = { str: 5, dex: 5, int: 5, foc: 5, con: 5 };
          addToast("Attribute zurückgesetzt. Verteile deine Punkte neu!", "#ffe082");
          refresh();
        }}
      >
        Attribute zurücksetzen (100 Gold)
      </button>
    </div>
  );
}

/**
 * Stufe 22: Inventar-Fenster wie in New World (Taste I): links Ausrüstung
 * + Charakterwerte, rechts die Taschen als Raster mit allen Gegenständen,
 * Suche/Filter/Sortierung, Gewicht & Traglast, Ziehen zum Ausrüsten,
 * Verkaufen oder Wegwerfen (Handy: antippen + Buttons).
 */
function InventoryPanel({ s, engine, addToast, refresh, sellItem }: PanelProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"alle" | "ausruestung" | "material" | "verbrauch" | "set">("alle");
  const [sort, setSort] = useState<"score" | "name" | "rarity" | "weight">("score");
  const [selected, setSelected] = useState<string>(""); // "gear:<id>" | "item:<id>"
  const [dragOver, setDragOver] = useState<string>("");
  const consumables = ["heiltrank", "grossheiltrank", "manatrank", "mahlzeit", "festmahl", "wein", "rum"];
  const query = search.trim().toLowerCase();
  const items = Object.entries(s.inventory).filter(([, n]) => n > 0);

  // Gewicht (kg): Ausrüstung je Platz, Gegenstände je Art – wie NW-Traglast.
  const gearWeight = (g: GearItem) =>
    ({ kopf: 2.4, brust: 7.5, haende: 1.2, beine: 4.6, fuesse: 1.8, ring: 0.1, amulett: 0.2 }[g.slot] ?? 2)
    * (1 + g.rarity * 0.08);
  const itemWeight = (id: string) => {
    if (consumables.includes(id)) return 0.4;
    if (/holz|stamm|brett/.test(id)) return 1.6;
    if (/erz|barren|stein|kristall/.test(id)) return 2.2;
    if (/leder|fell|stoff|faser/.test(id)) return 0.7;
    if (/fisch|fleisch|mahlzeit/.test(id)) return 0.9;
    return Math.max(0.1, Math.min(3, (ITEMS[id]?.value ?? 5) / 40));
  };
  const totalWeight =
    s.gear.reduce((sum, g) => sum + gearWeight(g), 0)
    + items.reduce((sum, [id, n]) => sum + itemWeight(id) * n, 0);
  const attrs = effectiveAttrs(s);
  const capacity = 120 + s.level * 4 + attrs.str * 2 + attrs.con;
  const overWeight = totalWeight > capacity;

  const gearVisible = [...s.gear]
    .filter((g) => filter === "alle" || filter === "ausruestung" || (filter === "set" && g.setId))
    .filter((g) => !query || `${g.name} ${SLOT_NAMES[g.slot]} ${gearSetDef(g.setId)?.name ?? ""}`.toLowerCase().includes(query))
    .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name)
      : sort === "rarity" ? b.rarity - a.rarity || b.score - a.score
      : sort === "weight" ? gearWeight(b) - gearWeight(a)
      : b.score - a.score);
  const itemsVisible = items
    .filter(([id]) => filter === "alle" || filter === "material" || (filter === "verbrauch" && consumables.includes(id)))
    .filter(([id]) => !query || (ITEMS[id]?.name ?? id).toLowerCase().includes(query))
    .sort((a, b) => sort === "name"
      ? (ITEMS[a[0]]?.name ?? a[0]).localeCompare(ITEMS[b[0]]?.name ?? b[0])
      : sort === "weight" ? itemWeight(b[0]) * b[1] - itemWeight(a[0]) * a[1]
      : (ITEMS[b[0]]?.value ?? 0) - (ITEMS[a[0]]?.value ?? 0));
  const setBonuses = activeSetBonuses(s);

  const equipGear = (gear: GearItem) => {
    s.equipped[gear.slot] = gear.id;
    engine.sound("pickup");
    addToast(`${gear.name} angelegt. Neuer Ausrüstungswert: ${gearScore(s)}`, "#a5d6a7");
    refresh();
  };
  const sellGear = (gear: GearItem) => {
    if (!nearbyNpcMerchant(s.pos)) { addToast("🛒 Verkaufen geht nur beim Händler-NPC – geh an einen Stand und sprich ihn mit E an.", "#ffb74d"); return; }
    if (s.equipped[gear.slot] === gear.id) { addToast("Angelegte Ausrüstung erst ablegen, dann verkaufen.", "#ef9a9a"); return; }
    const price = Math.round(gear.score * 0.22);
    s.gold += price;
    s.gear = s.gear.filter((g) => g.id !== gear.id);
    setSelected("");
    addToast(`${gear.name} für ${price} Gold verkauft.`);
    refresh();
  };
  const dropGear = (gear: GearItem) => {
    if (s.equipped[gear.slot] === gear.id) { addToast("Angelegte Ausrüstung erst ablegen, dann wegwerfen.", "#ef9a9a"); return; }
    s.gear = s.gear.filter((g) => g.id !== gear.id);
    setSelected("");
    addToast(`${gear.name} weggeworfen.`, "#ffb74d");
    refresh();
  };
  const dropItem = (id: string) => {
    if ((s.inventory[id] ?? 0) <= 0) return;
    s.inventory[id] = (s.inventory[id] ?? 0) - 1;
    addToast(`1× ${ITEMS[id]?.name ?? id} weggeworfen.`, "#ffb74d");
    refresh();
  };
  /** Ziehen: Datenformat "gear:<id>" / "item:<id>". */
  const onDropZone = (zone: string) => (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver("");
    const data = e.dataTransfer.getData("text/plain");
    const [kind, id] = [data.slice(0, data.indexOf(":")), data.slice(data.indexOf(":") + 1)];
    if (kind === "gear") {
      const gear = s.gear.find((g) => g.id === id);
      if (!gear) return;
      if (zone === "sell") sellGear(gear);
      else if (zone === "drop") dropGear(gear);
      else if (zone === `slot:${gear.slot}`) equipGear(gear);
      else addToast(`${gear.name} gehört auf den Platz „${SLOT_NAMES[gear.slot]}“.`, "#ffb74d");
    } else if (kind === "item" && id) {
      if (zone === "sell") sellItem(id, 1);
      else if (zone === "drop") dropItem(id);
    }
  };
  const zoneProps = (zone: string) => ({
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setDragOver(zone); },
    onDragLeave: () => setDragOver((z) => (z === zone ? "" : z)),
    onDrop: onDropZone(zone),
  });

  const selGear = selected.startsWith("gear:") ? s.gear.find((g) => g.id === selected.slice(5)) : undefined;
  const selItemId = selected.startsWith("item:") ? selected.slice(5) : "";
  const selItem = selItemId ? ITEMS[selItemId] : undefined;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="game-font font-bold text-[#ffe082]">🎒 Taschen</span>
        <span className="text-[#cfe0d4]">Taste <b className="text-[#ffe082]">I</b> öffnet/schließt das Inventar</span>
        <span className="ml-auto font-bold text-[#ffe082]">🪙 {s.gold} Gold</span>
      </div>
      {/* Traglast wie in New World */}
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2" aria-label={`Traglast ${totalWeight.toFixed(1)} von ${capacity} Kilogramm`}>
        <div className="flex justify-between text-xs font-bold">
          <span className={overWeight ? "text-[#ef9a9a]" : "text-[#cfe0d4]"}>
            ⚖️ Traglast {totalWeight.toFixed(1)} / {capacity} kg{overWeight ? " – ÜBERLADEN! Verkaufe oder wirf etwas weg." : ""}
          </span>
          <span className="text-[#9db3a8]">+ durch Level, Stärke & Konstitution</span>
        </div>
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-black/60">
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(100, (totalWeight / capacity) * 100)}%`,
              background: overWeight ? "#c0392b" : totalWeight / capacity > 0.85 ? "#e67e22" : "#c9a24b",
            }}
          />
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[300px_1fr]">
        {/* Links: Ausrüstung + Werte (wie NW-Charakterleiste) */}
        <div>
          <div className="game-font font-bold text-[#c9a24b]">Ausrüstung (AW {gearScore(s)})</div>
          <div className="mt-1 text-[11px] text-[#9db3a8]">Ausrüstung aus den Taschen hierher ziehen zum Anlegen.</div>
          <div className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-1">
            {(Object.keys(SLOT_NAMES) as (keyof typeof SLOT_NAMES)[]).map((slot) => {
              const gear = s.gear.find((g) => g.id === s.equipped[slot]);
              const set = gearSetDef(gear?.setId);
              const zone = `slot:${slot}`;
              return (
                <div
                  key={slot}
                  {...zoneProps(zone)}
                  className="flex items-center gap-2 rounded-lg border bg-black/30 px-2.5 py-2"
                  style={{ borderColor: dragOver === zone ? "#ffe082" : "#3a4a42" }}
                  aria-label={`Ausrüstungsplatz ${SLOT_NAMES[slot]}${gear ? `: ${gear.name}` : ": leer"}`}
                >
                  {gear ? <GearIcon gear={gear} size={40} /> : <span className="flex h-10 w-10 items-center justify-center rounded-md bg-black/50 text-lg text-[#7d9489]">·</span>}
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#9db3a8]">{SLOT_NAMES[slot]}{set ? <span style={{ color: set.color }}> · {set.name}-Set</span> : ""}</div>
                    {gear ? (
                      <>
                        <div className="truncate text-sm font-bold" style={{ color: RARITY[gear.rarity]?.color }}>{gear.name}{(gear.upgradeLevel ?? 0) > 0 ? ` +${gear.upgradeLevel}` : ""}</div>
                        <div className="text-[11px] text-[#9db3a8]">AW {gear.score} · +{gear.bonus} {ATTR_NAMES[gear.attr]} · {gearWeight(gear).toFixed(1)} kg</div>
                      </>
                    ) : (
                      <div className="text-sm text-[#7d9489]">Leer – Teil hierher ziehen</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-xs text-[#cfe0d4]" aria-label="Charakterwerte">
            <span>❤️ Leben: <b>{Math.ceil(s.hp)} / {maxHp(s)}</b></span>
            <span>🔵 Mana: <b>{Math.floor(s.mana)} / {maxMana(s)}</b></span>
            {(Object.keys(ATTR_NAMES) as AttrId[]).map((a) => (
              <span key={a}>{ATTR_NAMES[a]}: <b>{attrs[a]}</b></span>
            ))}
            <span>Ausrüstungswert: <b>{gearScore(s)}</b></span>
          </div>
          {setBonuses.length > 0 && (
            <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-xs leading-relaxed">
              <span className="game-font font-bold text-[#c9a24b]">Set-Boni: </span>
              {setBonuses.map(({ def, pieces, bonus }) => (
                <span key={def.id} className="mr-2" style={{ color: def.color }}>
                  {def.name} {pieces}/4{bonus > 0 ? ` (+${bonus} ${ATTR_NAMES[def.attr]} aktiv)` : ` (ab 2 Teilen +${def.bonus2} ${ATTR_NAMES[def.attr]})`}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Rechts: Taschen-Raster mit allem */}
        <div>
          <div className="flex flex-col gap-2">
            <input
              aria-label="Inventar suchen"
              className="min-h-11 rounded-md border border-[#3a4a42] bg-black/40 px-3 text-sm text-[#e8dcc0]"
              placeholder="Inventar suchen … (Name, Set, Platz)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Inventar filtern">
              {([
                ["alle", "Alle"],
                ["ausruestung", "Ausrüstung"],
                ["set", "Set-Teile"],
                ["material", "Materialien"],
                ["verbrauch", "Verbrauch"],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  className={`${filter === id ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-2.5 text-xs font-bold`}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </button>
              ))}
              <select
                aria-label="Inventar sortieren"
                className="min-h-10 flex-1 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-xs text-[#e8dcc0]"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
              >
                <option value="score">Sortierung: Wert/AW</option>
                <option value="rarity">Sortierung: Seltenheit</option>
                <option value="weight">Sortierung: Gewicht</option>
                <option value="name">Sortierung: Name</option>
              </select>
            </div>
          </div>

          <div className="game-font mt-3 font-bold text-[#c9a24b]">
            Taschen-Inhalt ({gearVisible.length + itemsVisible.length} Stapel · {s.gear.length} Ausrüstungsteile · {items.reduce((n, [, c]) => n + c, 0)} Gegenstände)
          </div>
          {gearVisible.length + itemsVisible.length === 0 && (
            <div className="mt-1 text-sm text-[#9db3a8]">Nichts für diese Auswahl – sammle Holz, Erz und Kräuter in der Welt (E) oder besiege Gegner.</div>
          )}
          <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6" role="list" aria-label="Alle Gegenstände in den Taschen">
            {gearVisible.map((gear) => {
              const equipped = s.equipped[gear.slot] === gear.id;
              const key = `gear:${gear.id}`;
              return (
                <button
                  key={gear.id}
                  type="button"
                  role="listitem"
                  draggable={!equipped}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", key)}
                  onClick={() => setSelected(key)}
                  aria-pressed={selected === key}
                  aria-label={`${gear.name}, ${SLOT_NAMES[gear.slot]}, AW ${gear.score}${equipped ? ", angelegt" : ""}. Antippen für Details, ziehen zum Anlegen, Verkaufen oder Wegwerfen.`}
                  title={`${gear.name} · ${SLOT_NAMES[gear.slot]} · AW ${gear.score} · +${gear.bonus} ${ATTR_NAMES[gear.attr]} · ${gear.perk} · ${gearWeight(gear).toFixed(1)} kg`}
                  className="relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg border bg-black/35 p-1"
                  style={{
                    borderColor: selected === key ? "#ffe082" : RARITY[gear.rarity]?.color ?? "#3a4a42",
                    borderWidth: selected === key ? 2 : 1,
                    opacity: equipped ? 0.75 : 1,
                  }}
                >
                  <GearIcon gear={gear} size={38} />
                  <span className="w-full truncate text-center text-[10px] font-bold leading-tight" style={{ color: RARITY[gear.rarity]?.color }}>
                    {gear.name}
                  </span>
                  <span className="text-[9px] leading-none text-[#9db3a8]">AW {gear.score} · {gearWeight(gear).toFixed(1)} kg</span>
                  {equipped && <span className="absolute right-0.5 top-0.5 rounded bg-[#2a4a3a] px-1 text-[9px] font-bold text-[#a5d6a7]">An</span>}
                </button>
              );
            })}
            {itemsVisible.map(([id, count]) => {
              const item = ITEMS[id];
              if (!item) return null;
              const key = `item:${id}`;
              return (
                <button
                  key={id}
                  type="button"
                  role="listitem"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", key)}
                  onClick={() => setSelected(key)}
                  aria-pressed={selected === key}
                  aria-label={`${item.name}, ${count} Stück. Antippen für Details, ziehen zum Verkaufen oder Wegwerfen.`}
                  title={`${item.name} × ${count} · ${item.desc} · ${(itemWeight(id) * count).toFixed(1)} kg · Wert ${item.value} Gold/Stück`}
                  className="relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg border bg-black/35 p-1"
                  style={{ borderColor: selected === key ? "#ffe082" : "#3a4a42", borderWidth: selected === key ? 2 : 1 }}
                >
                  {id === "heiltrank" || id === "grossheiltrank"
                    ? <PotionIcon kind="heal" size={34} />
                    : id === "manatrank"
                      ? <PotionIcon kind="mana" size={34} />
                      : <span className="text-[30px] leading-none">{item.icon}</span>}
                  <span className="w-full truncate text-center text-[10px] font-bold leading-tight text-[#e8dcc0]">{item.name}</span>
                  <span className="text-[9px] leading-none text-[#9db3a8]">{(itemWeight(id) * count).toFixed(1)} kg</span>
                  <span className="absolute bottom-0.5 right-1 text-[11px] font-black text-[#ffe082]" style={{ textShadow: "0 1px 3px #000" }}>×{count}</span>
                </button>
              );
            })}
          </div>

          {/* Detail + Aktionen zum ausgewählten Gegenstand */}
          {(selGear || selItem) && (
            <div className="mt-2 rounded-lg border border-[#c9a24b]/60 bg-black/40 px-3 py-2" role="status" aria-label="Ausgewählter Gegenstand">
              {selGear && (() => {
                const equipped = s.equipped[selGear.slot] === selGear.id;
                const current = s.gear.find((g) => g.id === s.equipped[selGear.slot]);
                const set = gearSetDef(selGear.setId);
                return (
                  <>
                    <div className="text-sm font-bold" style={{ color: RARITY[selGear.rarity]?.color }}>
                      {selGear.name}{(selGear.upgradeLevel ?? 0) > 0 ? ` +${selGear.upgradeLevel}` : ""}
                      <span className="ml-1 text-[11px] text-[#9db3a8]">({RARITY[selGear.rarity]?.name})</span>
                      {set && <span className="ml-1 rounded px-1 text-[10px] font-bold text-[#1a1408]" style={{ background: set.color }}>{set.name}-Set</span>}
                    </div>
                    <div className="text-[11px] text-[#9db3a8]">
                      {SLOT_NAMES[selGear.slot]} · AW {selGear.score} · +{selGear.bonus} {ATTR_NAMES[selGear.attr]} · {selGear.perk}
                      {selGear.craftQuality ? ` · ${selGear.craftQuality}` : ""}{selGear.maker ? ` · ✍️ ${selGear.maker}` : ""}
                      {" "}· {gearWeight(selGear).toFixed(1)} kg · Verkauf {Math.round(selGear.score * 0.22)} Gold
                    </div>
                    {!equipped && current && (
                      <div className="text-[11px] font-bold" style={{ color: selGear.score - current.score >= 0 ? "#81c784" : "#ef9a9a" }}>
                        Vergleich mit {current.name}: AW {selGear.score - current.score >= 0 ? "+" : ""}{selGear.score - current.score}
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {equipped
                        ? <span className="rounded bg-[#2a4a3a] px-2 py-1.5 text-xs font-bold text-[#a5d6a7]">Angelegt</span>
                        : <button type="button" className="btn-gold min-h-10 rounded-md px-3 text-xs font-bold" onClick={() => equipGear(selGear)}>Anlegen</button>}
                      {!equipped && (
                        <>
                          <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-xs font-bold" onClick={() => sellGear(selGear)}>
                            Verkaufen ({Math.round(selGear.score * 0.22)} Gold)
                          </button>
                          <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-xs font-bold" onClick={() => dropGear(selGear)}>
                            Wegwerfen
                          </button>
                        </>
                      )}
                    </div>
                  </>
                );
              })()}
              {selItem && (
                <>
                  <div className="text-sm font-bold text-[#e8dcc0]">
                    {selItem.icon} {selItem.name} <span className="text-[#c9a24b]">× {s.inventory[selItemId] ?? 0}</span>
                  </div>
                  <div className="text-[11px] text-[#9db3a8]">
                    {selItem.desc} · {(itemWeight(selItemId) * (s.inventory[selItemId] ?? 0)).toFixed(1)} kg gesamt · Wert {selItem.value} Gold/Stück
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {consumables.includes(selItemId) && (
                      <button
                        type="button"
                        className="btn-gold min-h-10 rounded-md px-3 text-xs font-bold"
                        onClick={() => {
                          engine.usePotion(selItemId as "heiltrank" | "grossheiltrank" | "manatrank" | "mahlzeit" | "festmahl" | "wein" | "rum");
                          refresh();
                        }}
                      >
                        Benutzen
                      </button>
                    )}
                    <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-xs font-bold" onClick={() => sellItem(selItemId, 1)}>
                      1× verkaufen
                    </button>
                    <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-xs font-bold" onClick={() => sellItem(selItemId, s.inventory[selItemId] ?? 0)}>
                      Alle verkaufen
                    </button>
                    <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-xs font-bold" onClick={() => dropItem(selItemId)}>
                      1× wegwerfen
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Zieh-Ziele: Verkaufen / Wegwerfen */}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div
              {...zoneProps("sell")}
              className="rounded-lg border border-dashed px-3 py-3 text-center text-sm font-bold text-[#ffe082]"
              style={{ borderColor: dragOver === "sell" ? "#ffe082" : "#8a6a24", background: dragOver === "sell" ? "rgba(201,162,75,0.18)" : "rgba(0,0,0,0.3)" }}
              aria-label="Hierher ziehen zum Verkaufen"
            >
              🪙 Hierher ziehen: Verkaufen
            </div>
            <div
              {...zoneProps("drop")}
              className="rounded-lg border border-dashed px-3 py-3 text-center text-sm font-bold text-[#ef9a9a]"
              style={{ borderColor: dragOver === "drop" ? "#ef9a9a" : "#7a3b2a", background: dragOver === "drop" ? "rgba(192,57,43,0.18)" : "rgba(0,0,0,0.3)" }}
              aria-label="Hierher ziehen zum Wegwerfen"
            >
              🗑️ Hierher ziehen: Wegwerfen
            </div>
          </div>
          <div className="mt-1.5 text-[11px] leading-relaxed text-[#9db3a8]">
            Wie in New World: Alles in den Taschen auf einen Blick. Ausrüstung auf den
            passenden Platz links ziehen = anlegen, auf „Verkaufen“/„Wegwerfen“ ziehen =
            loswerden. Auf dem Handy: Gegenstand antippen, dann Button wählen.
          </div>
        </div>
      </div>
    </div>
  );
}

function WeaponsPanel({ s, engine, addToast, refresh, buyWeapon }: PanelProps) {
  const [selected, setSelected] = useState<WeaponId>(s.activeWeapon);
  const w = WEAPONS[selected];
  const prog = s.weapons[selected];
  const spent = s.weaponSkills[selected].length;
  const points = Math.max(0, prog.level - 1 - spent);
  const owned = s.ownedWeapons.includes(selected);
  const attrs = effectiveAttrs(s);
  const statusInfo = STATUS_INFO[w.status];
  const kindName = (k: string) => (k === "melee" ? "Nahkampf" : k === "ranged" ? "Fernkampf" : "Magie");
  return (
    <div>
      <div className="text-sm text-[#cfe0d4]">
        Alle <span className="font-bold text-[#ffe082]">14 Waffenarten</span> von Auralis: Jede levelt durch
        Benutzung (bis Waffenlevel 20), hat zwei Skilltrees und drei aktive Fähigkeiten (Tasten 1–3).
        Du besitzt <span className="font-bold text-[#ffe082]">{s.ownedWeapons.length} von 14</span> – fehlende
        Waffen gibt es am Markt, per Crafting oder als Beute von Elitegegnern und Bossen.
      </div>
      <div className="game-font mt-4 font-bold text-[#c9a24b]">Waffen-Skin (optisch)</div>
      <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Waffen-Skin wählen">
        {WEAPON_SKINS.map((skin) => {
          const owned = s.unlockedSkins.includes(skin.id);
          const active = s.activeSkin === skin.id;
          return (
            <button
              key={skin.id}
              type="button"
              aria-pressed={active}
              aria-label={`Skin ${skin.name}${owned ? "" : " – noch nicht freigeschaltet"}`}
              title={skin.desc}
              className={`${active ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-2.5 text-xs font-bold`}
              style={{ opacity: owned ? 1 : 0.55 }}
              onClick={() => {
                if (!owned) {
                  addToast(`Skin „${skin.name}“ noch nicht freigeschaltet: ${skin.desc} Rezepte im Crafting, Leerenfluch von Weltbossen/Raid, Goldglanz ab 3 Schätzen.`, "#ef9a9a");
                  return;
                }
                s.activeSkin = skin.id;
                engine.refreshWeaponSkin();
                engine.sound("chime");
                addToast(`Waffen-Skin aktiv: „${skin.name}“.`, "#ba68c8");
                refresh();
              }}
            >
              {owned ? "" : "🔒 "}{skin.name}
            </button>
          );
        })}
      </div>
      <div className="mt-1 text-[11px] text-[#9db3a8]">{weaponSkinDef(s.activeSkin).desc}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {WEAPON_IDS.map((wid) => {
          const def = WEAPONS[wid];
          const p = s.weapons[wid];
          const active = s.activeWeapon === wid;
          const secondary = s.secondaryWeapon === wid;
          const has = s.ownedWeapons.includes(wid);
          return (
            <button
              key={wid}
              type="button"
              aria-pressed={selected === wid}
              aria-label={`${def.name}, Waffenlevel ${p.level}${has ? "" : `, noch nicht im Besitz, ${def.price} Gold am Markt`}`}
              className="rounded-lg border p-2.5 text-left"
              style={{
                borderColor: selected === wid ? "#c9a24b" : "#3a4a42",
                background: "rgba(0,0,0,0.3)",
                opacity: has ? 1 : 0.62,
              }}
              onClick={() => setSelected(wid)}
            >
              <div className="text-sm font-bold" style={{ color: def.color }}>
                {has ? "" : "🔒 "}{def.name}
              </div>
              <div className="text-[11px] text-[#9db3a8]">
                {has ? `Waffenlevel ${p.level}` : `${def.price} Gold · Markt/Crafting/Beute`} · {kindName(def.kind)}
                {active ? " · Aktiv" : secondary ? " · Zweitwaffe" : ""}
              </div>
              <div className="mt-1">
                <Bar
                  value={p.level >= 20 ? 1 : p.xp}
                  max={p.level >= 20 ? 1 : weaponXpForLevel(p.level)}
                  color="#64b5f6"
                  label={p.level >= 20 ? "MAX" : `${p.xp} / ${weaponXpForLevel(p.level)} XP`}
                  height={9}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="game-font mt-5 text-lg font-bold" style={{ color: w.color }}>{w.name}</div>
      <div className="text-sm text-[#cfe0d4]">{w.desc}</div>
      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-xs text-[#cfe0d4]">
        <span>Schaden: <b>{w.damage}</b>{w.pellets > 1 ? ` × ${w.pellets} Kugeln` : ""}</span>
        <span>Tempo: <b>{w.speed}/s</b></span>
        <span>Reichweite: <b>{w.range} m</b></span>
        <span>Kritchance: <b>{Math.round(w.crit * 100)} %</b></span>
        <span>Blocken: <b>{Math.round(w.block * 100)} %</b> Minderung</span>
        <span>Schwerer Angriff: <b>{Math.round(w.heavyMult * 100)} %</b></span>
        <span className="col-span-2">
          Skaliert mit <b style={{ color: "#ffe082" }}>{ATTR_NAMES[w.attr]}</b> ({attrs[w.attr]})
          {w.attr2 ? <> und <b style={{ color: "#ffe082" }}>{ATTR_NAMES[w.attr2]}</b> ({attrs[w.attr2]})</> : null}
          {" "}· Waffenlevel {prog.level} gibt +{(prog.level - 1) * 2} % Schaden
        </span>
        <span className="col-span-2">
          Treffer lösen <b style={{ color: statusInfo.color }}>{statusInfo.name}</b> aus
          ({Math.round(w.statusChance * 100)} % Chance) – {statusInfo.desc}.
        </span>
        <span className="col-span-2 text-[#9db3a8]">
          Leichte Kombo: {w.combo.map((c) => `${Math.round(c * 100)} %`).join(" → ")}
        </span>
      </div>
      {owned ? (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="btn-gold min-h-11 flex-1 rounded-md text-sm"
            onClick={() => {
              engine.setWeapon(selected, "primary");
              addToast(`${w.name} ist jetzt deine Primärwaffe.`, "#a8e6ff");
              refresh();
            }}
          >
            Als Primärwaffe
          </button>
          <button
            type="button"
            className="btn-dark min-h-11 flex-1 rounded-md text-sm"
            onClick={() => {
              engine.setWeapon(selected, "secondary");
              addToast(`${w.name} ist jetzt deine Zweitwaffe (Wechsel mit X).`, "#a8e6ff");
              refresh();
            }}
          >
            Als Zweitwaffe
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn-gold mt-3 min-h-11 w-full rounded-md text-sm"
          onClick={() => buyWeapon(selected)}
        >
          {w.name} am Markt kaufen ({w.price} Gold · du hast {s.gold})
        </button>
      )}

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Fähigkeiten (Tasten 1 · 2 · 3)</div>
      <div className="mt-2 flex flex-col gap-2">
        {w.abilities.map((ab, i) => (
          <div key={ab.name} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="text-sm font-bold" style={{ color: ab.color }}>{i + 1} · {ab.name}</div>
            <div className="text-xs text-[#cfe0d4]">{ab.desc}</div>
            <div className="text-[11px] text-[#9db3a8]">
              Abklingzeit {ab.cd}s{ab.mana ? ` · ${ab.mana} Mana` : ""}{ab.mult ? ` · ${Math.round(ab.mult * 100)} % Schaden` : ""}
              {ab.status ? <> · löst <span style={{ color: STATUS_INFO[ab.status].color }}>{STATUS_INFO[ab.status].name}</span> aus</> : null}
            </div>
          </div>
        ))}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">
        Skilltrees {points > 0 ? `· ${points} Punkt(e) verfügbar` : `· ${spent} Punkt(e) vergeben`}
      </div>
      <div className="mt-1 text-xs text-[#9db3a8]">
        Pro Waffenlevel gibt es 1 Skillpunkt (max. 19). Punkte kannst du auf beide Bäume verteilen.
      </div>
      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {([0, 1] as const).map((tree) => (
          <div key={tree}>
            <div className="mb-1.5 text-sm font-bold text-[#ffe082]">{w.trees[tree]}</div>
            <div className="flex flex-col gap-1.5">
              {SKILL_NODES.filter((n) => n.tree === tree).map((node) => {
                const nodeOwned = s.weaponSkills[selected].includes(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={nodeOwned}
                    disabled={nodeOwned || points <= 0}
                    className="rounded-lg border p-2.5 text-left disabled:opacity-100"
                    style={{
                      borderColor: nodeOwned ? "#c9a24b" : "#3a4a42",
                      background: nodeOwned ? "rgba(201,162,75,0.16)" : "rgba(0,0,0,0.3)",
                      opacity: !nodeOwned && points <= 0 ? 0.55 : 1,
                    }}
                    onClick={() => {
                      if (nodeOwned || points <= 0) return;
                      s.weaponSkills[selected] = [...s.weaponSkills[selected], node.id];
                      engine.sound("chime");
                      addToast(`Fähigkeit erlernt: ${node.name} (${w.name})`, "#ffe082");
                      refresh();
                    }}
                  >
                    <span className="text-sm font-bold">{nodeOwned ? "✓ " : ""}{node.name}</span>
                    <span className="block text-[11px] text-[#9db3a8]">{node.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn-dark mt-3 min-h-11 w-full rounded-md text-sm"
        onClick={() => {
          if (spent === 0) {
            addToast("Keine Punkte vergeben – nichts zurückzusetzen.");
            return;
          }
          if (s.gold < 50) {
            addToast("Respezialisierung kostet 50 Gold.", "#ef9a9a");
            return;
          }
          s.gold -= 50;
          s.weaponSkills[selected] = [];
          addToast(`Skilltrees von ${w.name} zurückgesetzt.`, "#ffe082");
          refresh();
        }}
      >
        Skilltrees zurücksetzen (50 Gold)
      </button>
    </div>
  );
}

function CraftingPanel({ s, craft, addToast, saveNow, refresh, engine, service }: PanelProps) {
  // Stufe 47 (Rainer): Menü = nur Info. Craften nur an der Station
  // beim Meister (Holz → Sägewerk, Edelsteine/Erz → Juwelierin …).
  const stationContext = service.via === "world" ? service.context : undefined;
  const [showAllRecipes, setShowAllRecipes] = useState(false);
  const atStation = (recipe: (typeof RECIPES)[number]) =>
    stationBonusAt(s.pos.x, s.pos.z, recipe.station).bonus > 0;
  const [search, setSearch] = useState("");
  const [onlyCraftable, setOnlyCraftable] = useState(false);
  const [profFilter, setProfFilter] = useState("alle");
  const canMake = (recipe: (typeof RECIPES)[number]) => {
    const lvl = s.professions[recipe.profession]?.level ?? 1;
    if (!rareRecipeUnlocked(s, recipe)) return false;
    if (recipe.minLevel && lvl < recipe.minLevel) return false;
    if (recipe.weapon && s.ownedWeapons.includes(recipe.weapon)) return false;
    return Object.entries(recipe.needs).every(([item, n]) => (s.inventory[item] ?? 0) >= n);
  };
  const maxTimes = (recipe: (typeof RECIPES)[number]) =>
    Math.min(
      20,
      ...Object.entries(recipe.needs).map(([item, n]) => Math.floor((s.inventory[item] ?? 0) / n)),
    );
  const visible = RECIPES.filter((recipe) => {
    if (stationContext && !showAllRecipes && stationContext !== "Außenposten-Werkbank" && recipe.station !== stationContext) return false;
    if (profFilter !== "alle" && recipe.profession !== profFilter) return false;
    if (onlyCraftable && !canMake(recipe)) return false;
    if (search && !`${recipe.name} ${PROFESSIONS[recipe.profession]} ${recipe.station}`.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  return (
    <div>
      <div className="mb-2 rounded-lg border border-[#c9a24b]/60 bg-black/35 px-3 py-2 text-sm leading-relaxed text-[#e8dcc0]" role="note">
        {stationContext ? (
          <>🔨 <b>Du bist an der Station: {stationContext}</b> bei {STATION_MASTERS[stationContext] ?? stationContext}.
          Hier kannst du die Rezepte dieser Station herstellen.</>
        ) : (
          <>ℹ️ <b>Berufe &amp; Crafting ist im Menü nur Info.</b> Hergestellt wird wie in New World
          an den Stationen bei den Meistern: Holz beim Sägemeister, Edelsteine &amp; Erz-Schmuck bei der
          Juwelierin, Eisen am Schmelzofen/Schmiede, Leder bei der Gerberin … Geh zur Station und drücke E.</>
        )}
      </div>
      {stationContext && (
        <button type="button" aria-pressed={showAllRecipes}
          className={`${showAllRecipes ? "btn-gold" : "btn-dark"} mb-2 min-h-10 w-full rounded-md px-3 text-sm font-bold`}
          onClick={() => setShowAllRecipes((v) => !v)}>
          {showAllRecipes ? `Nur Rezepte von ${stationContext} zeigen` : "Alle Rezepte anzeigen (andere Stationen nur Info)"}
        </button>
      )}
      <div className="text-sm leading-relaxed text-[#cfe0d4]">
        Sammle Rohstoffe in der Welt (Bergbau, Holzfällen, Ernten, Häuten, Angeln mit Timing-Minispiel),
        veredle sie und stelle Ausrüstung, Tränke, Buff-Food und Möbel her. An der passenden Station in
        Grauwacht gibt es <span className="font-bold text-[#ffe082]">+35 % Berufs-XP</span> und bessere
        Qualität, an Außenposten +20 %. Qualität und Krit-Chance steigen mit deinem Handwerkslevel.
        <span className="font-bold text-[#ffe082]"> Neu in Stufe 12:</span> Spezialisierungen ab
        Berufslevel 10, eigene Werkstatt, Auftragsbrett, Qualitätsstufen mit Signatur und
        seltene Rezepte (⭐) aus Dungeons und von Weltbossen.
      </div>


      {/* Stufe 12: Werkstatt-Upgrades */}
      <div className="game-font mt-4 font-bold text-[#c9a24b]">🔨 Deine Werkstatt: {workshopDef(s).name}</div>
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
        <div className="text-xs leading-relaxed text-[#cfe0d4]">
          {workshopDef(s).desc} Signatur-Items bisher: <b className="text-[#ffe082]">{s.signatureItems}</b> ·
          Handwerker-Aufträge erledigt: <b className="text-[#ffe082]">{s.craftOrdersDone}</b>
        </div>
        {WORKSHOP_LEVELS.filter((w) => w.level > (s.workshopLevel ?? 0)).slice(0, 1).map((next) => (
          <div key={next.level} className="mt-2">
            <div className="text-xs text-[#9db3a8]">
              Ausbau auf <b className="text-[#ffe082]">{next.name}</b>: {next.desc}
              <br />
              Kosten: {next.gold} Gold
              {Object.entries(next.needs).map(([item, n]) => (
                <span key={item} style={{ color: (s.inventory[item] ?? 0) >= n ? "#a5d6a7" : "#ef9a9a" }}>
                  {" "}· {n}× {ITEMS[item]?.icon} {ITEMS[item]?.name} ({s.inventory[item] ?? 0}/{n})
                </span>
              ))}
            </div>
            {service.via !== "world" ? (
              <div className="mt-2 rounded-md bg-black/35 px-2.5 py-2 text-xs font-bold text-[#ffe082]">
                ℹ️ Ausbau nur an einer Handwerks-Station beim Meister – im Menü nur Info.
              </div>
            ) : (
            <button
              type="button"
              aria-label={`Werkstatt auf ${next.name} ausbauen`}
              className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold"
              onClick={() => {
                if (s.gold < next.gold) {
                  addToast(`Ausbau kostet ${next.gold} Gold – dir fehlen ${next.gold - s.gold}.`, "#ef9a9a");
                  return;
                }
                for (const [item, n] of Object.entries(next.needs)) {
                  if ((s.inventory[item] ?? 0) < n) {
                    addToast(`Dir fehlt ${ITEMS[item]?.name} (${s.inventory[item] ?? 0}/${n}).`, "#ef9a9a");
                    return;
                  }
                }
                s.gold -= next.gold;
                s.goldSpent += next.gold;
                for (const [item, n] of Object.entries(next.needs)) {
                  s.inventory[item] = (s.inventory[item] ?? 0) - n;
                }
                s.workshopLevel = next.level;
                engine.sound("levelup");
                addToast(`🔨 Werkstatt ausgebaut: ${next.name}! ${next.desc}`, "#ffe082");
                saveNow();
                refresh();
              }}
            >
              Auf {next.name} ausbauen ({next.gold} Gold + Material)
            </button>
            )}
          </div>
        ))}
        {(s.workshopLevel ?? 0) >= 3 && (
          <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Meisterwerkstatt – höchste Ausbaustufe erreicht.</div>
        )}
      </div>

      {/* Stufe 12: Auftragsbrett für Handwerker */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">📌 Auftragsbrett für Handwerker (heute)</div>
      <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
        NPCs aus ganz Auralis suchen Handwerker: Liefere die Ware aus deinem Inventar und
        erhalte Gold plus Berufs-XP. Jeden Tag hängen neue Aufträge am Brett.
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {dailyCraftOrders(dayKey()).map((order) => {
          const key = `${dayKey()}:${order.id}`;
          const delivered = s.craftOrdersDelivered.includes(key);
          const have = s.inventory[order.item] ?? 0;
          return (
            <div key={order.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-bold text-[#ffe082]">{order.qty}× {ITEMS[order.item]?.icon} {ITEMS[order.item]?.name}</span>
                <span className="text-xs text-[#9db3a8]">für {order.npc}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#9db3a8]">
                Beruf: {PROFESSIONS[order.profession]} · Belohnung: {order.gold} Gold + {order.xp} Berufs-XP ·
                Bestand: <span style={{ color: have >= order.qty ? "#a5d6a7" : "#ef9a9a" }}>{have}/{order.qty}</span>
              </div>
              {service.via !== "world" ? (
                <div className="mt-2 rounded-md bg-black/35 px-2.5 py-2 text-xs font-bold text-[#ffe082]">
                  ℹ️ Liefern nur an einer Handwerks-Station beim Meister – im Menü nur Info.
                </div>
              ) : (
              <button
                type="button"
                aria-label={`Auftrag liefern: ${order.qty} mal ${ITEMS[order.item]?.name} an ${order.npc}`}
                disabled={delivered}
                className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold disabled:opacity-35"
                onClick={() => {
                  if ((s.inventory[order.item] ?? 0) < order.qty) {
                    addToast(`Dir fehlen ${order.qty - (s.inventory[order.item] ?? 0)}× ${ITEMS[order.item]?.name} für diesen Auftrag. Stelle sie her oder kaufe sie am Markt.`, "#ef9a9a");
                    return;
                  }
                  s.inventory[order.item] = (s.inventory[order.item] ?? 0) - order.qty;
                  s.gold += order.gold;
                  s.goldEarned += order.gold;
                  s.craftOrdersDelivered = [...s.craftOrdersDelivered, key].slice(-120);
                  s.craftOrdersDone++;
                  engine.gainProfessionXp(order.profession, order.xp);
                  engine.sound("levelup");
                  addToast(`📌 Auftrag erfüllt: ${order.qty}× ${ITEMS[order.item]?.name} an ${order.npc} geliefert – ${order.gold} Gold + ${order.xp} ${PROFESSIONS[order.profession]}-XP!`, "#a5d6a7");
                  saveNow();
                  refresh();
                }}
              >
                {delivered ? "✓ Geliefert – morgen gibt es neue Aufträge" : `Liefern (${order.qty}× ${ITEMS[order.item]?.name} → ${order.gold} Gold)`}
              </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="game-font mt-4 font-bold text-[#c9a24b]">Berufe & Werkzeuge</div>
      {PROFESSION_GROUPS.map((group) => (
        <div key={group.name} className="mt-2">
          <div className="text-xs font-bold uppercase tracking-wide text-[#9db3a8]">{group.name}</div>
          <div className="mt-1 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            {group.ids.map((id) => {
              const p = s.professions[id] ?? { xp: 0, level: 1 };
              const isGather = GATHER_PROFESSIONS.includes(id);
              const toolTier = s.tools[id] ?? 0;
              const tools = GATHER_TOOLS[id];
              const nextTool = isGather && tools ? tools[toolTier + 1] : undefined;
              return (
                <div key={id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold">{PROFESSIONS[id]}</span>
                    <span className="text-[#c9a24b]">Lv. {p.level}</span>
                  </div>
                  <div className="mt-1">
                    <Bar value={p.xp} max={professionXpForLevel(p.level)} color="#81c784" label={`${p.xp} / ${professionXpForLevel(p.level)}`} height={9} />
                  </div>
                  {isGather && tools && (
                    <div className="mt-1.5 text-[11px] text-[#9db3a8]">
                      Werkzeug: <span className="text-[#e8dcc0]">{tools[toolTier]?.name}</span> (Stufe {toolTier}/3)
                      <div>Ertrag & seltene Funde steigen mit Level und Werkzeug.</div>
                      {nextTool && service.via !== "world" && (
                        <div className="mt-1.5 rounded-md bg-black/35 px-2 py-1.5 text-[11px] font-bold text-[#ffe082]">
                          ℹ️ {nextTool.name} ({nextTool.price} Gold) kaufst du beim Meister an der Station.
                        </div>
                      )}
                      {nextTool && service.via === "world" && (
                        <button
                          type="button"
                          aria-label={`${nextTool.name} kaufen für ${nextTool.price} Gold`}
                          className="btn-dark mt-1.5 min-h-9 w-full rounded-md px-2 text-xs"
                          onClick={() => {
                            if (s.gold < nextTool.price) {
                              addToast(`${nextTool.name} kostet ${nextTool.price} Gold – dir fehlen ${nextTool.price - s.gold}.`, "#ef9a9a");
                              return;
                            }
                            s.gold -= nextTool.price;
                            s.goldSpent += nextTool.price;
                            s.tools[id] = toolTier + 1;
                            engine.sound("levelup");
                            addToast(`Neues Werkzeug: ${nextTool.name}! Mehr Ertrag, schneller sammeln, seltenere Funde.`, "#a5d6a7");
                            saveNow();
                            refresh();
                          }}
                        >
                          {nextTool.name} kaufen ({nextTool.price} Gold)
                        </button>
                      )}
                    </div>
                  )}
                  {!isGather && (
                    <div className="mt-1 text-[11px] text-[#9db3a8]">
                      Qualität +{Math.round(p.level * 2.2)} % · Krit-Handwerk {Math.round(4 + p.level * 0.6)} %
                      {p.level >= 25 ? " · Meisterstück-Qualität" : p.level >= 10 ? " · Feine Arbeit" : ""}
                    </div>
                  )}
                  {!isGather && PROFESSION_SPECS[id] && (
                    <div className="mt-1.5">
                      {p.level < 10 ? (
                        <div className="text-[11px] text-[#9db3a8]">
                          ⭐ Spezialisierung ab {PROFESSIONS[id]} Level 10 (du: {p.level}):
                          {PROFESSION_SPECS[id]!.map((sp) => sp.name).join(" oder ")}.
                        </div>
                      ) : (
                        <>
                          <div className="text-[11px] font-bold text-[#ffe082]">
                            ⭐ Spezialisierung: {professionSpec(s, id)?.name ?? "noch keine gewählt"}
                          </div>
                          <div className="mt-1 flex flex-col gap-1">
                            {PROFESSION_SPECS[id]!.map((sp) => {
                              const active = s.professionSpecs[id] === sp.id;
                              return (
                                <button
                                  key={sp.id}
                                  type="button"
                                  aria-pressed={active}
                                  aria-label={`Spezialisierung ${sp.name} für ${PROFESSIONS[id]} wählen`}
                                  className={`${active ? "btn-gold" : "btn-dark"} min-h-9 rounded-md px-2 text-left text-[11px] font-bold`}
                                  onClick={() => {
                                    if (active) return;
                                    const changing = Boolean(s.professionSpecs[id]);
                                    if (changing && s.gold < 200) {
                                      addToast("Spezialisierung wechseln kostet 200 Gold.", "#ef9a9a");
                                      return;
                                    }
                                    if (changing) { s.gold -= 200; s.goldSpent += 200; }
                                    s.professionSpecs[id] = sp.id;
                                    engine.sound("levelup");
                                    addToast(`⭐ ${PROFESSIONS[id]}: Spezialisierung „${sp.name}“ ${changing ? "gewechselt (200 Gold)" : "gewählt"}! ${sp.desc}`, "#ffe082");
                                    saveNow();
                                    refresh();
                                  }}
                                >
                                  {active ? "✓ " : ""}{sp.name} – {sp.desc}
                                  {!active && s.professionSpecs[id] ? " (Wechsel: 200 Gold)" : ""}
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Rezeptbuch ({visible.length} von {RECIPES.length})</div>
      <div className="mt-2 flex flex-col gap-2">
        <input
          aria-label="Rezepte suchen"
          className="min-h-11 rounded-md border border-[#3a4a42] bg-black/40 px-3 text-sm text-[#e8dcc0]"
          placeholder="Rezept, Beruf oder Station suchen …"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-2">
          <select
            aria-label="Beruf filtern"
            className="min-h-11 flex-1 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
            value={profFilter}
            onChange={(e) => setProfFilter(e.target.value)}
          >
            <option value="alle">Alle Berufe</option>
            {Object.entries(PROFESSIONS).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
          <button
            type="button"
            aria-pressed={onlyCraftable}
            className={`${onlyCraftable ? "btn-gold" : "btn-dark"} min-h-11 shrink-0 rounded-md px-3 text-sm font-bold`}
            onClick={() => setOnlyCraftable((v) => !v)}
          >
            Nur herstellbar
          </button>
        </div>
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {visible.map((recipe) => {
          const lvl = s.professions[recipe.profession]?.level ?? 1;
          const rareLocked = !rareRecipeUnlocked(s, recipe);
          const locked = Boolean(recipe.minLevel && lvl < recipe.minLevel) || rareLocked;
          const weaponOwned = recipe.weapon ? s.ownedWeapons.includes(recipe.weapon) : false;
          const makeable = canMake(recipe);
          const station = stationBonusAt(s.pos.x, s.pos.z, recipe.station);
          const max = makeable ? maxTimes(recipe) : 0;
          return (
            <div key={recipe.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2" style={{ opacity: locked ? 0.65 : 1 }}>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold">
                    {recipe.name}
                    {rareLocked && <span className="ml-2 text-xs text-[#ffb74d]">⭐ Seltenes Rezept – erst: {recipe.rareUnlock?.label}</span>}
                    {!rareLocked && recipe.rareUnlock && <span className="ml-2 text-xs text-[#81c784]">⭐ Seltenes Rezept erlernt</span>}
                    {recipe.minLevel && lvl < recipe.minLevel && <span className="ml-2 text-xs text-[#ef9a9a]">🔒 {PROFESSIONS[recipe.profession]} Lv. {recipe.minLevel}</span>}
                  </div>
                  <div className="text-[11px] text-[#9db3a8]">
                    {PROFESSIONS[recipe.profession]} (Lv. {lvl}) · {recipe.station}
                    {station.bonus ? ` · ✅ Stations-Bonus +${Math.round(station.bonus * 100)} % XP` : ""} · {recipe.xp} XP
                  </div>
                  <div className="text-[11px] text-[#cfe0d4]">{recipe.desc}</div>
                  <div className="mt-0.5 text-[11px]">
                    {Object.entries(recipe.needs).map(([item, n]) => (
                      <span key={item} className="mr-2" style={{ color: (s.inventory[item] ?? 0) >= n ? "#a5d6a7" : "#ef9a9a" }}>
                        {ITEMS[item]?.icon} {ITEMS[item]?.name} {s.inventory[item] ?? 0}/{n}
                      </span>
                    ))}
                    {Object.keys(recipe.gives).length > 0 && (
                      <span className="text-[#ffe082]">
                        → {Object.entries(recipe.gives).map(([item, n]) => `${n}× ${ITEMS[item]?.name ?? item}`).join(", ")}
                      </span>
                    )}
                    {recipe.gearKind && <span className="text-[#ffe082]">→ Ausrüstung (AW/Seltenheit/Perk nach Level)</span>}
                  </div>
                </div>
              </div>
              {!atStation(recipe) ? (
                <div className="mt-2 rounded-md bg-black/35 px-2.5 py-2 text-xs leading-relaxed text-[#ffe082]">
                  🔨 Herstellen an: <b>{recipe.station}</b> bei {STATION_MASTERS[recipe.station] ?? recipe.station}
                  {(() => { const n = nearestStationFor(s.pos.x, s.pos.z, recipe.station); return n ? ` · nächste Station: ${n.station.place}, ${Math.round(n.dist)} m` : ""; })()}
                  {" "}– hingehen und E drücken. Im Menü nur Info.
                </div>
              ) : (
              <div className="mt-2 flex gap-1.5">
                <button
                  type="button"
                  aria-label={`${recipe.name} herstellen`}
                  disabled={!makeable}
                  className="btn-gold min-h-10 flex-1 rounded-md px-2 text-sm font-bold disabled:opacity-35"
                  onClick={() => craft(recipe.id, 1)}
                >
                  {weaponOwned ? "Im Besitz" : rareLocked ? "⭐ Rezept nicht erlernt" : locked ? "Gesperrt" : "Herstellen ×1"}
                </button>
                {!recipe.weapon && !recipe.gearKind && (
                  <>
                    <button
                      type="button"
                      aria-label={`${recipe.name} fünfmal herstellen`}
                      disabled={max < 5}
                      className="btn-dark min-h-10 rounded-md px-2.5 text-sm disabled:opacity-35"
                      onClick={() => craft(recipe.id, 5)}
                    >
                      ×5
                    </button>
                    <button
                      type="button"
                      aria-label={`${recipe.name} maximal herstellen`}
                      disabled={max < 2}
                      className="btn-dark min-h-10 rounded-md px-2.5 text-sm disabled:opacity-35"
                      onClick={() => craft(recipe.id, max)}
                    >
                      Max ×{Math.max(0, max)}
                    </button>
                  </>
                )}
              </div>
              )}
            </div>
          );
        })}
        {visible.length === 0 && (
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-3 text-sm text-[#9db3a8]">
            Keine Rezepte gefunden. Sammle Rohstoffe oder lockere den Filter.
          </div>
        )}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Stationen & Meister (hier wird gecraftet)</div>
      <div className="mt-1.5 flex flex-col gap-1.5">
        {Object.entries(STATION_MASTERS).map(([name, master]) => {
          const n = nearestStationFor(s.pos.x, s.pos.z, name);
          return (
            <div key={name} className="rounded-md border border-[#3a4a42] bg-black/30 px-2.5 py-1.5 text-xs leading-relaxed">
              <b className="text-[#ffe082]">🔨 {name}</b> · {master}
              {n ? <span className="text-[#9db3a8]"> · nächste: {n.station.place}, {Math.round(n.dist)} m</span> : null}
            </div>
          );
        })}
      </div>
      <div className="mt-2 text-xs leading-relaxed text-[#9db3a8]">
        Seltene Rohstoffe: Silbererz (silberne Adern in Eisenzähnen/Windhöhe), Hartholz (alte Eichen),
        Mondblumen (Nebelmoor/Ruinen), Flachs (Wiesen), Dickes Leder (große Tiere), Goldkarpfen
        (perfekter Anhieb beim Angeln). Sammelknoten erscheinen nach kurzer Zeit wieder.
      </div>
    </div>
  );
}

function QuestsPanel(props: PanelProps) {
  const { s, addToast, refresh, saveNow } = props;
  const [tab, setTab] = useState<"story" | "auftraege" | "neben" | "regionen" | "schaetze">("story");
  const activeStoryIndex = STORY_QUESTS.findIndex((q) => !s.storyProgress[q.id]?.claimed);
  const today = dayKey();
  const week = weekKey();
  return (
    <div>
      <div className="mb-2 rounded-lg border border-[#c9a24b]/60 bg-black/35 px-3 py-2 text-sm leading-relaxed text-[#e8dcc0]" role="note">
        📜 <b>Questlog (J) ist nur Übersicht.</b> Quests nimmst du ausschließlich bei NPCs mit
        goldenem <b className="text-[#ffe082]">!</b> über dem Kopf an (E drücken) und gibst sie bei
        <b className="text-[#ffe082]"> ?</b> beim selben NPC ab. Hier siehst du nur Ziele, Fortschritt und Belohnungen.
      </div>
      <div className="flex gap-1.5" role="group" aria-label="Questlog-Bereich wählen">
        {([
          ["story", "📖 Story"],
          ["auftraege", "Aufträge"],
          ["neben", "Nebenquests"],
          ["regionen", "🌋 Regionen"],
          ["schaetze", "🗺️ Schätze"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            aria-label={id === "story" ? "Hauptgeschichte" : id === "auftraege" ? "Tages- und Wochenaufträge" : id === "neben" ? "Nebenquests" : id === "regionen" ? "Nebenquest-Reihen je Region" : "Schatzkarten, Aussichtspunkte und Sternensteine"}
            className={`${tab === id ? "btn-gold" : "btn-dark"} min-h-10 min-w-0 flex-1 rounded-md px-1 text-[11px] font-bold sm:text-sm`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "story" && (
        <div className="mt-3">
          <div className="rounded-lg border border-[#7a5fd0]/60 bg-black/30 p-3 text-sm leading-relaxed text-[#cfe0d4]">
            <span className="game-font font-bold text-[#ce93d8]">Die Stimme der Leere</span> – Malachar,
            der Leerenkönig, spricht durch die Verderbnis zu den Menschen von Auralis. Reise durch
            Grauwacht, Frostmark, Nebelmoor, Sandmeer und Windhöhe und stelle dich ihm im Finale.
            Der violette Wegpunkt <span className="font-bold text-[#ce93d8]">◆ !</span> auf Minimap und
            Weltkarte zeigt dein Ziel.
            {activeStoryIndex === -1 && (
              <span className="mt-1 block font-bold text-[#ffe082]">
                🏆 Hauptgeschichte abgeschlossen – Malachar ist besiegt! Endgame-Ziele warten im Menü (N).
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {STORY_QUESTS.map((q, i) => {
              const st = s.storyProgress[q.id] ?? { progress: 0, claimed: false, periodKey: "" };
              const locked = activeStoryIndex !== -1 && i > activeStoryIndex;
              const active = i === activeStoryIndex;
              const accepted = st.periodKey === "accepted";
              const done = st.progress >= q.count;
              const distance = Math.round(Math.hypot(q.x - s.pos.x, q.z - s.pos.z));
              return (
                <div
                  key={q.id}
                  className="rounded-lg border bg-black/30 px-3 py-2.5"
                  style={{ borderColor: active ? "#ba68c8" : "#3a4a42", opacity: locked ? 0.55 : 1 }}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#ba68c8]">{q.chapterTitle}</div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="game-font font-bold text-[#ffe082]">{q.title}</div>
                    <div className="shrink-0 text-xs text-[#9db3a8]">{q.giver}</div>
                  </div>
                  <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">
                    {locked ? "Schließe zuerst die vorherige Hauptquest ab." : q.desc}
                  </div>
                  {!locked && !st.claimed && (
                    <div className="mt-1.5 rounded-md bg-[#241a38]/70 px-2.5 py-1.5 text-xs italic leading-relaxed text-[#d8c8f0]">
                      {q.dialogue.map((line) => (
                        <div key={line}>{line}</div>
                      ))}
                      <button
                        type="button"
                        aria-label={`Story-Dialog „${q.title}“ auf Deutsch vorlesen`}
                        className="btn-dark mt-1.5 flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-bold not-italic"
                        onClick={() => speakQuest(q.giver, q.title, q.desc, q.dialogue)}
                      >
                        <Volume2 size={13} /> 🔊 Dialog vorlesen
                      </button>
                    </div>
                  )}
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1">
                      <Bar value={st.progress} max={q.count} color="#ba68c8" label={`${st.progress} / ${q.count}`} height={12} />
                    </div>
                    <div className="shrink-0 text-xs text-[#9db3a8]">
                      ◆ {q.region} · {distance} m · empfohlen Lv. {q.recommendedLevel}
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-[#9db3a8]">Belohnung: {rewardText(q)}</div>
                  {active && !accepted && !st.claimed && (
                    <div className="mt-2 rounded-md bg-[#241a38]/80 px-3 py-2 text-sm font-bold text-[#ffe082]">
                      ❗ Bei {q.giver} annehmen – goldenes ! über dem Kopf, mit E ansprechen.
                    </div>
                  )}
                  {active && accepted && q.id === "story12" && !done && (
                    <div className="mt-2 rounded-md bg-[#241a38]/80 px-3 py-2 text-sm font-bold text-[#ffe082]">
                      ⚔ Finale bei Seherin Ylva starten – sprich sie mit E an.
                    </div>
                  )}
                  {active && accepted && done && !st.claimed && (
                    <div className="mt-2 rounded-md bg-[#241a38]/80 px-3 py-2 text-sm font-bold text-[#ffe082]">
                      ❓ Fertig! Zurück zu {q.giver} (?) und Belohnung bei ihr/ihm abholen.
                    </div>
                  )}
                  {st.claimed && <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Abgeschlossen</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "auftraege" && (
        <div className="mt-3 flex flex-col gap-2">
          <div className="text-sm text-[#cfe0d4]">
            Wiederholbare Aufträge (keine NPC-Quests): Tagesaufträge setzen sich jeden Tag zurück,
            Wochenaufträge jeden Montag. Belohnungen werden bei Abschluss automatisch gutgeschrieben.
            Abgeschlossene Aufträge bisher: <b className="text-[#ffe082]">{s.contractsDone}</b>
          </div>
          {CONTRACTS.map((def) => {
            const key = def.period === "daily" ? today : week;
            return (
              <ObjectiveCard
                key={def.id}
                def={def}
                state={objectiveState(s.contractProgress, def, key)}
                accent={def.period === "daily" ? "#81c784" : "#64b5f6"}
                onClaim={() =>
                  claimObjective(props, def, s.contractProgress, key, def.period === "daily" ? "Tagesauftrag" : "Wochenauftrag", () => {
                    s.contractsDone++;
                  })
                }
              />
            );
          })}
          <div className="game-font mt-3 font-bold text-[#c9a24b]">Fraktionsquests (täglich)</div>
          <div className="text-xs text-[#9db3a8]">
            Geben Marken, Ruf und Einfluss für deine Fraktion – Details und Laden im Menü
            „Fraktionen, Gilden &amp; PvP“.
          </div>
          {FACTION_QUESTS.map((def) => (
            <ObjectiveCard
              key={def.id}
              def={def}
              state={objectiveState(s.factionQuestProgress, def, today)}
              accent={FACTIONS[s.faction].color}
              onClaim={() =>
                claimObjective(props, def, s.factionQuestProgress, today, "Fraktionsquest", () => {
                  s.factionQuestsDone++;
                })
              }
            />
          ))}
          <div className="game-font mt-3 font-bold text-[#c9a24b]">🏆 Berufs-Meisterquests (Stufe 11)</div>
          <div className="text-xs text-[#9db3a8]">
            Einmalige Meisterprüfung je Beruf ab Berufslevel 5. Fortschritt zählt schon vorher,
            die Belohnung kommt automatisch, sobald Ziel und Level 5 erreicht sind. Abgeschlossene Meisterquests:{" "}
            <b className="text-[#ffe082]">{s.professionQuestsDone} / {PROFESSION_QUESTS.length}</b>
          </div>
          {PROFESSION_QUESTS.map((def) => {
            const st = s.professionQuestProgress[def.id] ?? { progress: 0, claimed: false, periodKey: "" };
            const profLevel = s.professions[def.profession]?.level ?? 1;
            const levelOk = profLevel >= def.requiredLevel;
            const done = st.progress >= def.count;
            return (
              <div key={def.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="game-font font-bold text-[#ffe082]">{def.title}</div>
                  <div className="shrink-0 text-xs text-[#9db3a8]">{st.progress} / {def.count}</div>
                </div>
                <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{def.desc}</div>
                <div className="mt-1.5">
                  <Bar value={st.progress} max={def.count} color="#ffd54f" label={`${st.progress} / ${def.count}`} height={12} />
                </div>
                <div className="mt-1 text-xs text-[#9db3a8]">
                  Beruf: {PROFESSIONS[def.profession] ?? def.profession} · dein Level {profLevel} / benötigt {def.requiredLevel}
                  {" "}· Belohnung: {rewardText(def)}
                </div>
                {st.claimed ? (
                  <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Meisterprüfung bestanden – Belohnung erhalten</div>
                ) : done && levelOk ? (
                  <div className="mt-1 text-xs font-bold text-[#ffe082]">✓ Fertig – Belohnung wird automatisch gutgeschrieben.</div>
                ) : done ? (
                  <div className="mt-1 text-xs font-bold text-[#ffb74d]">
                    Ziel erreicht – bringe {PROFESSIONS[def.profession] ?? def.profession} auf Level {def.requiredLevel}, dann kommt die Belohnung automatisch.
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {tab === "neben" && (
        <div className="mt-3 flex flex-col gap-2">
          {QUESTS.map((q, i) => {
            const st = s.quests[q.id] ?? { progress: 0, claimed: false };
            const done = st.progress >= q.count;
            const locked = i > 0 && !(s.quests[QUESTS[i - 1]!.id]?.claimed ?? false);
            return (
              <div
                key={q.id}
                className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5"
                style={{ opacity: locked ? 0.55 : 1 }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="game-font font-bold text-[#ffe082]">{q.title}</div>
                  <div className="shrink-0 text-xs text-[#9db3a8]">{q.giver}</div>
                </div>
                <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{locked ? "Schließe zuerst die vorherige Quest ab." : q.desc}</div>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1">
                    <Bar value={st.progress} max={q.count} color="#c9a24b" label={`${st.progress} / ${q.count}`} height={12} />
                  </div>
                  <div className="shrink-0 text-xs text-[#9db3a8]">
                    {q.xp} XP · {q.gold} Gold{q.tokens ? ` · ${q.tokens} Marken` : ""}
                  </div>
                </div>
                {!locked && !st.claimed && (
                  <div className="mt-2 rounded-md bg-black/40 px-3 py-2 text-xs font-bold text-[#ffe082]">
                    {done && st.periodKey === "accepted"
                      ? `❓ Fertig! Zurück zu ${q.giver} (?) und Belohnung beim NPC abholen.`
                      : st.periodKey === "accepted"
                        ? `Quest läuft – Abgabe später bei ${q.giver} (?).`
                        : `❗ Bei ${q.giver} (!) annehmen – mit E ansprechen.`}
                  </div>
                )}
                {st.claimed && <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Abgeschlossen</div>}
              </div>
            );
          })}
        </div>
      )}

      {tab === "regionen" && (
        <div className="mt-3 flex flex-col gap-3">
          <div className="text-sm leading-relaxed text-[#cfe0d4]">
            Nebenquest-Reihen je Region – jede Reihe läuft nacheinander, die Regionen kannst du
            parallel spielen. Mache erst die Quests in einem Gebiet fertig, bis du das Level für
            Dungeon und nächstes Gebiet hast – Leveln dauert jetzt länger, dafür gibt es mehr
            Quests pro Gebiet und weniger Erfahrung pro Quest. Mit <b className="text-[#ffe082]">◆ Verfolgen</b> setzt du einen
            goldenen Wegpunkt auf Minimap und Weltkarte.
          </div>
          {/* Stufe 41: Gebiets-Levelweg auf einen Blick */}
          <div className="rounded-lg border border-[#c9a24b]/50 bg-black/30 px-3 py-2">
            <div className="game-font font-bold text-[#c9a24b]">🧭 Gebietsreise · Levelweg</div>
            <div className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">
              Start in Grauwacht/Grauwald (Lv. 1–10), danach schickt dich die Questreihe
              „Gebietsreise“ immer ins nächste Gebiet:
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {REGION_ROUTE.map((id, i) => {
                const region = REGIONS.find((r) => r.id === id)!;
                const found = isDiscoveredAt(s.discoveredCells, region.x, region.z);
                return (
                  <span
                    key={id}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${found ? "bg-[#c9a24b]/25 text-[#ffe082]" : "bg-black/50 text-[#9db3a8]"}`}
                  >
                    {i + 1}. {found ? region.name.split(" (")[0] : "???"} · {regionLevelText(region)}
                  </span>
                );
              })}
            </div>
          </div>
          {[...new Set(SIDE_QUESTS.map((q) => q.chain))].map((chain) => {
            const list = SIDE_QUESTS.filter((q) => q.chain === chain);
            const activeIdx = list.findIndex((q) => !s.sideQuestProgress[q.id]?.claimed);
            return (
              <div key={chain}>
                <div className="game-font font-bold text-[#c9a24b]">
                  {list[0]?.chainName} <span className="text-xs text-[#9db3a8]">({list.filter((q) => s.sideQuestProgress[q.id]?.claimed).length}/{list.length} abgeschlossen)</span>
                </div>
                <div className="mt-1.5 flex flex-col gap-2">
                  {list.map((q, i) => {
                    const st = s.sideQuestProgress[q.id] ?? { progress: 0, claimed: false };
                    const locked = activeIdx !== -1 && i > activeIdx;
                    const active = i === activeIdx;
                    const done = st.progress >= q.count;
                    const distance = Math.round(Math.hypot(q.x - s.pos.x, q.z - s.pos.z));
                    const tracked = s.trackedQuest === q.id;
                    return (
                      <div
                        key={q.id}
                        className="rounded-lg border bg-black/30 px-3 py-2.5"
                        style={{ borderColor: active ? "#c9a24b" : "#3a4a42", opacity: locked ? 0.55 : 1 }}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="game-font font-bold text-[#ffe082]">{q.title}</div>
                          <div className="shrink-0 text-xs text-[#9db3a8]">{q.giver}</div>
                        </div>
                        <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">
                          {locked ? "Schließe zuerst die vorherige Quest dieser Reihe ab." : q.desc}
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1">
                            <Bar value={st.progress} max={q.count} color="#c9a24b" label={`${st.progress} / ${q.count}`} height={12} />
                          </div>
                          <div className="shrink-0 text-xs text-[#9db3a8]">◆ {distance} m · empfohlen Lv. {q.recommendedLevel}{q.levelMin ? ` · Gebiet Lv. ${q.levelMin}–${q.levelMax}` : ""}</div>
                        </div>
                        <div className="mt-1 text-xs text-[#9db3a8]">Belohnung: {rewardText(q)}</div>
                        {active && !st.claimed && (
                          <div className="mt-2 flex gap-2">
                            <button
                              type="button"
                              aria-pressed={tracked}
                              className={`${tracked ? "btn-gold" : "btn-dark"} min-h-10 flex-1 rounded-md text-xs font-bold`}
                              onClick={() => {
                                s.trackedQuest = tracked ? "" : q.id;
                                addToast(tracked ? "Wegpunkt entfernt." : `◆ Wegpunkt gesetzt: „${q.title}“ (${distance} m) – goldenes ◆ auf Minimap & Weltkarte.`, "#ffe082");
                                saveNow();
                                refresh();
                              }}
                            >
                              {tracked ? "◆ Wird verfolgt" : "◆ Verfolgen"}
                            </button>
                            {done && st.periodKey === "accepted" && (
                              <div className="flex min-h-10 flex-1 items-center rounded-md bg-black/40 px-2 text-xs font-bold text-[#ffe082]">
                                ❓ Zurück zu {q.giver} (?)
                              </div>
                            )}
                            {st.periodKey !== "accepted" && (
                              <div className="flex min-h-10 flex-1 items-center rounded-md bg-black/40 px-2 text-xs font-bold text-[#ffe082]">
                                ❗ Bei {q.giver} (!) annehmen
                              </div>
                            )}
                          </div>
                        )}
                        {st.claimed && <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Abgeschlossen</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "schaetze" && (
        <div className="mt-3 flex flex-col gap-3">
          <div className="text-sm leading-relaxed text-[#cfe0d4]">
            Schatzkarten fallen von <b className="text-[#ffe082]">Elitegegnern und Bossen</b>. Sie verraten
            nur Region und Rätsel – die Truhe musst du selbst finden und mit E öffnen.
            Gefunden: <b className="text-[#ffe082]">{s.treasureMaps.length}/{TREASURE_MAPS.length} Karten</b> ·{" "}
            <b className="text-[#ffe082]">{s.treasuresDug.length}/{TREASURE_MAPS.length} Truhen</b> geöffnet.
          </div>
          {TREASURE_MAPS.map((map) => {
            const found = s.treasureMaps.includes(map.id);
            const dug = s.treasuresDug.includes(map.id);
            const tracked = s.trackedQuest === map.id;
            const distance = Math.round(Math.hypot(map.hintX - s.pos.x, map.hintZ - s.pos.z));
            return (
              <div key={map.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5" style={{ opacity: found ? 1 : 0.6 }}>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="game-font font-bold text-[#ffe082]">🗺️ {found ? map.title : "Unbekannte Schatzkarte"}</div>
                  <div className="shrink-0 text-xs text-[#9db3a8]">{found ? map.region : "???"}</div>
                </div>
                <div className="mt-0.5 text-sm italic leading-snug text-[#cfe0d4]">
                  {found ? map.hint : "Besiege Elitegegner und Bosse – sie tragen Schatzkarten bei sich."}
                </div>
                {found && !dug && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 text-xs text-[#9db3a8]">◆ Region {distance} m entfernt · Belohnung: {map.gold} Gold + Ausrüstung</div>
                    <button
                      type="button"
                      aria-pressed={tracked}
                      className={`${tracked ? "btn-gold" : "btn-dark"} min-h-10 shrink-0 rounded-md px-3 text-xs font-bold`}
                      onClick={() => {
                        s.trackedQuest = tracked ? "" : map.id;
                        addToast(tracked ? "Wegpunkt entfernt." : `◆ Wegpunkt zur Region gesetzt: ${map.region}. Die genaue Truhe verrät nur das Rätsel!`, "#ffe082");
                        saveNow();
                        refresh();
                      }}
                    >
                      {tracked ? "◆ Verfolgt" : "◆ Verfolgen"}
                    </button>
                  </div>
                )}
                {dug && <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Truhe geöffnet</div>}
              </div>
            );
          })}
          <div>
            <div className="game-font font-bold text-[#c9a24b]">
              🔭 Aussichtspunkte ({s.viewpointsFound.length}/{VIEWPOINTS.length})
            </div>
            <div className="mt-1.5 grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
              {VIEWPOINTS.map((vp) => {
                const found = s.viewpointsFound.includes(vp.id);
                return (
                  <div key={vp.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-2.5 py-2 text-xs" style={{ opacity: found ? 1 : 0.65 }}>
                    <span className="font-bold" style={{ color: found ? "#a8e6ff" : "#9db3a8" }}>{found ? "🔭" : "❔"} {found ? vp.name : "Noch nicht entdeckt"}</span>
                    <div className="text-[#9db3a8]">{found ? vp.desc : `${Math.round(Math.hypot(vp.x - s.pos.x, vp.z - s.pos.z))} m von hier – folge den goldenen Markierungen in der Welt.`}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <div className="game-font font-bold text-[#c9a24b]">
              ✨ Sternensteine ({s.starstonesFound.length}/{STARSTONES.length})
            </div>
            <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
              Zwölf leuchtende Sternensteine sind in Auralis verborgen. Hinweise zu den noch fehlenden:
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {STARSTONES.map((stone, i) => {
                const found = s.starstonesFound.includes(stone.id);
                return (
                  <span
                    key={stone.id}
                    className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                    style={{ background: found ? "#2a4a3a" : "rgba(0,0,0,0.4)", color: found ? "#a5d6a7" : "#9db3a8", border: "1px solid #3a4a42" }}
                    title={found ? "Gefunden" : stone.hint}
                  >
                    {found ? "✨" : "☆"} {i + 1}{found ? "" : `: ${stone.hint}`}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-xs leading-relaxed text-[#9db3a8]">
            Ausrüstungs-Sets: <b className="text-[#ff7043]">Aschenwacht</b> (+Stärke),{" "}
            <b className="text-[#9ccc65]">Rebenhain</b> (+Geschicklichkeit),{" "}
            <b className="text-[#81d4fa]">Frostmark</b> (+Konstitution) – Bonus ab 2 und 4 Teilen,
            als seltene Beute oder per Crafting. Waffen-Skins gibt es im Waffen-Menü (P).
          </div>
        </div>
      )}
    </div>
  );
}

// ── Stufe 15: Markt-Angebote echter Spieler ────────────────────────────────
function ServerMarketSection(props: PanelProps) {
  const { s, engine, addToast, saveNow, refresh, marketPrice } = props;
  // Stufe 47 (Rainer): Im Menü nur ansehen – kaufen/einstellen nur
  // beim Händler/Lager-NPC. Stornieren/Auszahlung bleibt Rückabwicklung.
  const infoMode = props.service.via !== "world";
  const queryClient = useQueryClient();
  const account = readSessionAccount();
  const token =
    account?.source === "server" ? (account.sessionToken ?? "") : "";
  const [item, setItem] = useState("eisenerz");
  const [qty, setQty] = useState(5);
  const [price, setPrice] = useState(0);
  const [busy, setBusy] = useState(false);

  const market = useQuery({
    queryKey: ["server-market", token],
    enabled: !!token,
    refetchInterval: 20000,
    queryFn: async () => api.listMarketListings({ sessionToken: token }),
  });
  const reload = () => {
    void queryClient.invalidateQueries({ queryKey: ["server-market"] });
    void queryClient.invalidateQueries({ queryKey: ["online-hub"] });
  };
  const owned = Object.entries(s.inventory)
    .filter(([id, n]) => n > 0 && ITEMS[id])
    .sort((a, b) => (ITEMS[a[0]]?.name ?? a[0]).localeCompare(ITEMS[b[0]]?.name ?? b[0]));
  const effectiveItem = owned.some(([id]) => id === item) ? item : (owned[0]?.[0] ?? "");
  const effectivePrice = price > 0 ? price : (effectiveItem ? marketPrice(effectiveItem) : 1);

  if (!token) {
    return (
      <div className="mt-4 rounded-lg border border-[#ffb74d]/50 bg-black/30 p-3 text-sm leading-relaxed text-[#cfe0d4]">
        <b className="text-[#ffb74d]">🌐 Angebote echter Spieler</b> gibt es in der
        Hauptversion mit Server-Account. In der Download-Version ohne Server ist die
        Gegenpartei ehrlich simuliert (siehe unten).
      </div>
    );
  }

  const createListing = async () => {
    if (infoMode) { addToast("ℹ️ Angebote einstellen geht nur beim Händler/Lager-NPC – im Menü nur Info.", "#ffb74d"); return; }
    if (busy || !effectiveItem) return;
    const count = Math.max(1, Math.min(999, Math.floor(qty) || 1));
    const unit = Math.max(1, Math.min(1_000_000, Math.floor(effectivePrice) || 1));
    if ((s.inventory[effectiveItem] ?? 0) < count) {
      addToast(`Du hast nur ${s.inventory[effectiveItem] ?? 0}× ${ITEMS[effectiveItem]?.name}.`, "#ef9a9a");
      return;
    }
    setBusy(true);
    // Ware zuerst aus dem Inventar nehmen, bei Fehler zurückgeben.
    s.inventory[effectiveItem] = (s.inventory[effectiveItem] ?? 0) - count;
    try {
      const res = await api.createMarketListing({
        sessionToken: token,
        sellerChar: s.name,
        itemId: effectiveItem,
        itemName: ITEMS[effectiveItem]?.name ?? effectiveItem,
        qty: count,
        price: unit,
      });
      if (res.ok) {
        addToast(
          `🌐 Angebot veröffentlicht: ${count}× ${ITEMS[effectiveItem]?.name} für je ${unit} Gold – echte Spieler können es jetzt kaufen.`,
          "#a5d6a7",
        );
        engine.sound("pickup");
        saveNow();
        refresh();
        reload();
      } else {
        engine.addItem(effectiveItem, count);
        addToast(res.error || "Angebot konnte nicht erstellt werden.", "#ef9a9a");
        refresh();
      }
    } catch {
      engine.addItem(effectiveItem, count);
      addToast("Server nicht erreichbar – Ware zurück ins Inventar gelegt.", "#ef9a9a");
      refresh();
    } finally {
      setBusy(false);
    }
  };

  const buyListing = async (id: string, total: number) => {
    if (infoMode) { addToast("ℹ️ Kaufen geht nur beim Händler/Lager-NPC – im Menü nur Info.", "#ffb74d"); return; }
    if (busy) return;
    if (s.gold < total) {
      addToast(`Dafür brauchst du ${total} Gold – du hast ${s.gold}.`, "#ef9a9a");
      return;
    }
    setBusy(true);
    try {
      const res = await api.buyMarketListing({
        sessionToken: token,
        id,
        buyerChar: s.name,
      });
      if (res.ok) {
        s.gold -= res.total;
        s.goldSpent += res.total;
        s.tradesDone += 1;
        engine.addItem(res.itemId, res.qty);
        addToast(
          `🌐 Gekauft von echtem Spieler: ${res.qty}× ${res.itemName} für ${res.total} Gold.`,
          "#a5d6a7",
        );
        engine.sound("pickup");
        saveNow();
        refresh();
        reload();
      } else {
        addToast(res.error || "Kauf fehlgeschlagen.", "#ef9a9a");
        reload();
      }
    } catch {
      addToast("Server nicht erreichbar – Kauf nicht ausgeführt.", "#ef9a9a");
    } finally {
      setBusy(false);
    }
  };

  const cancelListing = async (id: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await api.cancelMarketListing({ sessionToken: token, id });
      if (res.ok) {
        engine.addItem(res.itemId, res.qty);
        addToast(
          `Angebot zurückgenommen: ${res.qty}× ${ITEMS[res.itemId]?.name ?? res.itemId} zurück ins Inventar.`,
          "#a8e6ff",
        );
        saveNow();
        refresh();
        reload();
      } else {
        addToast(res.error || "Zurücknehmen fehlgeschlagen.", "#ef9a9a");
        reload();
      }
    } catch {
      addToast("Server nicht erreichbar.", "#ef9a9a");
    } finally {
      setBusy(false);
    }
  };

  const claimPayout = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await api.claimMarketPayout({ sessionToken: token });
      if (res.ok && res.gold > 0) {
        s.gold += res.gold;
        s.goldEarned += res.gold;
        addToast(
          `💰 Auszahlung abgeholt: +${res.gold} Gold aus ${res.sales} Verkauf/Verkäufen an echte Spieler (5 % Marktgebühr abgezogen).`,
          "#ffe082",
        );
        engine.sound("levelup");
        saveNow();
        refresh();
        reload();
      } else {
        addToast(res.error || "Keine offene Auszahlung.", "#ffb74d");
        reload();
      }
    } catch {
      addToast("Server nicht erreichbar – Auszahlung bleibt offen.", "#ef9a9a");
    } finally {
      setBusy(false);
    }
  };

  const data = market.data;
  return (
    <div className="mt-4 rounded-lg border border-[#66bb6a]/50 bg-black/30 p-3">
      <div className="game-font font-bold text-[#a5d6a7]">
        🌐 Angebote echter Spieler (Stufe 15)
      </div>
      <div className="mt-1 text-sm leading-relaxed text-[#cfe0d4]">
        Diese Angebote kommen von anderen Accounts. Kauf ist endgültig (kein
        Doppelkauf möglich), Verkäufer holen ihre Auszahlung hier ab (5 % Gebühr).
        Die simulierten Kurse und Aufträge weiter unten bleiben als Ergänzung.
      </div>
      {market.isLoading && (
        <div className="mt-2 text-sm text-[#9db3a8]" role="status">Lade echte Angebote …</div>
      )}
      {market.isError && (
        <div className="mt-2 text-sm text-[#ef9a9a]" role="alert">
          Server nicht erreichbar.{" "}
          <button type="button" className="btn-dark ml-1 min-h-9 rounded-md px-3 text-xs" onClick={reload}>
            Erneut versuchen
          </button>
        </div>
      )}
      {data?.ok && (
        <>
          {data.payoutGold > 0 && (
            <button
              type="button"
              disabled={busy}
              className="btn-gold mt-3 min-h-11 w-full rounded-md text-sm disabled:opacity-40"
              onClick={() => void claimPayout()}
            >
              💰 Auszahlung abholen: {data.payoutGold} Gold ({data.soldCount} Verkauf/Verkäufe)
            </button>
          )}
          <div className="mt-3 flex flex-col gap-1.5">
            {data.listings.length === 0 && (
              <div className="text-sm text-[#9db3a8]">
                Gerade keine echten Angebote – stelle unten das erste ein.
              </div>
            )}
            {data.listings.map((l: any) => (
              <div
                key={l.id}
                className={`flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                  l.mine ? "border-[#c9a24b]/70 bg-[#c9a24b]/10" : "border-[#3a4a42] bg-black/30"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <b className="text-[#e8dcc0]">
                    {ITEMS[l.itemId]?.icon ?? "📦"} {l.qty}× {l.itemName}
                  </b>{" "}
                  <span className="text-xs text-[#9db3a8]">
                    je {l.price} Gold · gesamt {l.price * l.qty} Gold · von {l.sellerChar}
                    {l.sellerUsername ? ` (Account ${l.sellerUsername})` : ""}
                    {l.mine ? " · dein Angebot" : ""}
                  </span>
                </span>
                {l.mine ? (
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-dark min-h-9 shrink-0 rounded-md px-3 text-xs disabled:opacity-40"
                    onClick={() => void cancelListing(l.id)}
                  >
                    Zurücknehmen
                  </button>
                ) : infoMode ? (
                  <span className="shrink-0 rounded-md border border-[#ffb74d]/40 px-2.5 py-2 text-[11px] font-bold text-[#ffcc80]">
                    ℹ️ Kauf beim Händler/Lager-NPC
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busy || s.gold < l.price * l.qty}
                    className="btn-gold min-h-9 shrink-0 rounded-md px-3 text-xs disabled:opacity-40"
                    onClick={() => void buyListing(l.id, l.price * l.qty)}
                  >
                    Kaufen ({l.price * l.qty} Gold)
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-[#3a4a42] pt-3">
            <div className="text-sm font-bold text-[#e8dcc0]">Eigenes Angebot einstellen</div>
            {infoMode ? (
              <div className="mt-1 rounded-md bg-black/35 px-2.5 py-2 text-xs font-bold text-[#ffe082]">
                ℹ️ Einstellen nur beim Händler Bero (Marktplatz) oder bei Lagerverwalterin Greta
                (Lagerhaus Grauwacht) – im Menü siehst du nur die Angebote.
              </div>
            ) : (<>
            {owned.length === 0 ? (
              <div className="mt-1 text-sm text-[#9db3a8]">
                Du hast keine Waren im Inventar – sammle oder stelle erst etwas her.
              </div>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                <select
                  aria-label="Ware für das eigene Angebot"
                  value={effectiveItem}
                  onChange={(e) => {
                    setItem(e.target.value);
                    setPrice(0);
                  }}
                  className="min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
                >
                  {owned.map(([id, n]) => (
                    <option key={id} value={id}>
                      {ITEMS[id]?.icon} {ITEMS[id]?.name} (du hast {n}, Marktkurs {marketPrice(id)} Gold)
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-[#9db3a8]">
                    Menge
                    <input
                      aria-label="Menge des Angebots"
                      type="number"
                      min={1}
                      max={999}
                      value={qty}
                      onChange={(e) => setQty(Number(e.target.value))}
                      className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
                    />
                  </label>
                  <label className="text-xs text-[#9db3a8]">
                    Preis pro Stück (Gold)
                    <input
                      aria-label="Preis pro Stück in Gold"
                      type="number"
                      min={1}
                      max={1000000}
                      value={effectivePrice}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={busy || !effectiveItem}
                  className="btn-gold min-h-11 rounded-md text-sm disabled:opacity-40"
                  onClick={() => void createListing()}
                >
                  Angebot veröffentlichen
                </button>
                <div className="text-xs text-[#9db3a8]">
                  Die Ware wird sofort aus deinem Inventar genommen und liegt im
                  Angebot, bis sie verkauft wird oder du sie zurücknimmst.
                </div>
              </div>
            )}
            </>)}
          </div>
        </>
      )}
      {data && !data.ok && (
        <div className="mt-2 text-sm text-[#ffb74d]">{data.error}</div>
      )}
    </div>
  );
}

function NpcShopPanel(props: PanelProps) {
  const { s, marketPrice, buyItem, sellItem, buyWeapon, addToast, saveNow, refresh, engine, close } = props;
  const shop = npcShopById(props.npcShopId);
  const [search, setSearch] = useState("");
  const [confirmQuickSell, setConfirmQuickSell] = useState(false);
  const now = Date.now();
  const currentRegion = regionAt(s.pos.x, s.pos.z);
  const taxHere = regionTax(currentRegion.id);
  void now;
  if (!shop) {
    return (
      <div className="text-sm leading-relaxed text-[#ffb74d]">
        Kein Händler ausgewählt. Geh zu einem Händler oder Basarstand und
        sprich ihn mit <b>E</b> an – nur dort kannst du kaufen und verkaufen.
      </div>
    );
  }
  const dist = npcShopDistance(shop, s.pos);
  const near = dist <= NPC_SHOP_RADIUS;
  const stall = shop.stallId ? BAZAAR_STALLS.find((b) => b.id === shop.stallId) : undefined;
  const tradable = TRADABLE.filter((id) =>
    !search || (ITEMS[id]?.name ?? id).toLowerCase().includes(search.toLowerCase()),
  );
  const tooFar = () => {
    addToast(`🛒 Du bist zu weit weg von ${shop.npc} (${Math.round(dist)} m) – geh zurück an den Stand, dann geht der Handel wieder.`, "#ffb74d");
  };
  return (
    <div>
      <div className="rounded-xl border border-[#c9a24b]/60 bg-black/30 p-3">
        <div className="game-font text-base font-bold text-[#ffe082]">🛒 {shop.npc}</div>
        <div className="mt-0.5 text-xs text-[#9db3a8]">
          {shop.title} · {near ? `Du stehst am Stand (${Math.max(1, Math.round(dist))} m)` : `Zu weit weg (${Math.round(dist)} m) – Handel gesperrt`}
          {" "}· Dein Gold: <b className="text-[#ffe082]">🪙 {s.gold}</b> · Steuer {Math.round(taxHere * 100)} %
        </div>
        <div className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">
          Nur Standard-Sachen, <b className="text-[#ffe082]">ohne Kauf-Cap – so viel du willst</b>,
          nur dein Gold begrenzt dich. Etwas teurer als bei Spielern
          oder per Crafting. Gute und seltene Sachen gibt es über{" "}
          <b className="text-[#a5d6a7]">Spielerhandel / Auktionshaus</b> oder{" "}
          <b className="text-[#a5d6a7]">Crafting</b>, nicht beim NPC.
        </div>
        {!near && (
          <button type="button" className="btn-dark mt-2 min-h-11 w-full rounded-md text-sm font-bold" onClick={close}>
            Shop schließen – zurück zum Händler laufen
          </button>
        )}
      </div>

      {stall && (
        <>
          <div className="game-font mt-4 font-bold text-[#c9a24b]">
            {stall.icon} {stall.title} · kein Kauf-Cap (+{Math.round((stall.markup - 1) * 100)} % Basar)
          </div>
          {stall.id === "traenke" && (
            <div className="mt-1 text-xs text-[#9db3a8]">
              Trank-Stufe {npcPotionTier(currentRegion.id)}/4 für {currentRegion.name} – höheres Gebiet = bessere NPC-Tränke, Crafting bleibt am stärksten.
            </div>
          )}
          <div className="mt-2 flex flex-col gap-1.5">
            {(stall.id === "traenke" ? npcPotionOffers(currentRegion.id) : stall.offers).map((offer) => {
              const item = ITEMS[offer.item];
              const price = Math.ceil(marketPrice(offer.item) * stall.markup * (1 + taxHere));
              const buy = (qty: number) => {
                if (!near) { tooFar(); return; }
                const total = price * qty;
                if (s.gold < total) {
                  addToast(`Nicht genug Gold! ${qty}× ${item?.name} kosten ${total} Gold (du hast ${s.gold}).`, "#ef9a9a");
                  return;
                }
                s.gold -= total;
                s.goldSpent += total;
                s.tradesDone++;
                engine.addItem(offer.item, qty);
                engine.sound("pickup");
                addToast(`🏺 Kauf bei ${stall.npc}: ${qty}× ${item?.name} für ${total} Gold. Kein Cap – kauf so viel du willst!`);
                saveNow();
                refresh();
              };
              return (
                <div key={offer.item} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 font-bold">{item?.icon} {item?.name}</span>
                    <span className="shrink-0 text-[11px] text-[#9db3a8]">{price} Gold/Stück · du hast {s.inventory[offer.item] ?? 0}</span>
                  </div>
                  <div className="mt-1.5 flex gap-1.5">
                    {[1, 10, 50].map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        aria-label={`${qty} mal ${item?.name} bei ${stall.npc} kaufen für ${price * qty} Gold, ohne Kauf-Cap`}
                        disabled={!near || s.gold < price * qty}
                        className={`${qty === 1 ? "btn-gold" : "btn-dark"} min-h-10 flex-1 rounded-md px-2 text-xs font-bold disabled:opacity-35`}
                        onClick={() => buy(qty)}
                      >
                        Kaufen ×{qty} ({price * qty})
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {!stall && (
        <>
          <div className="game-font mt-4 font-bold text-[#c9a24b]">🛒 Standardwaren von {shop.npc}</div>
          <input
            aria-label="Waren suchen"
            className="mt-2 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-3 text-sm text-[#e8dcc0]"
            placeholder="Ware suchen …"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="mt-2 flex flex-col gap-2">
            {tradable.map((id) => {
              const item = ITEMS[id]!;
              const price = marketPrice(id);
              const have = s.inventory[id] ?? 0;
              const npcStandard = (NPC_STANDARD_ITEMS as readonly string[]).includes(id);
              return (
                <div key={id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="text-sm font-bold">{item.icon} {item.name} <span className="text-[#9db3a8]">× {have}</span></div>
                  <div className="text-[11px] text-[#9db3a8]">
                    Kurs {price} Gold · {npcStandard ? `Kauf ${Math.ceil(price * 1.13 * (1 + taxHere))}` : "🏛️ nur Spieler/Auktionshaus/Crafting"} · Verkauf {Math.max(1, Math.floor(price * 0.88 * (1 - taxHere)))}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {npcStandard ? (<>
                      <button type="button" aria-label={`${item.name} bei ${shop.npc} kaufen`} disabled={!near} className="btn-dark min-h-9 flex-1 rounded-md px-2 text-xs disabled:opacity-35" onClick={() => (near ? buyItem(id, 1) : tooFar())}>
                        Kaufen ×1
                      </button>
                      <button type="button" aria-label={`${item.name} zehnmal bei ${shop.npc} kaufen`} disabled={!near} className="btn-dark min-h-9 rounded-md px-2 text-xs disabled:opacity-35" onClick={() => (near ? buyItem(id, 10) : tooFar())}>
                        ×10
                      </button>
                      <button type="button" aria-label={`${item.name} fünfzigmal bei ${shop.npc} kaufen, ohne Kauf-Cap`} disabled={!near} className="btn-dark min-h-9 rounded-md px-2 text-xs disabled:opacity-35" onClick={() => (near ? buyItem(id, 50) : tooFar())}>
                        ×50
                      </button>
                    </>) : (
                      <span className="flex min-h-9 flex-1 items-center rounded-md border border-[#ffb74d]/40 px-2 text-[11px] text-[#ffcc80]">
                        🏛️ Kein NPC-Verkauf – Spieler / Auktionshaus / Crafting
                      </span>
                    )}
                    <button type="button" aria-label={`${item.name} an ${shop.npc} verkaufen`} disabled={!near || have <= 0} className="btn-gold min-h-9 flex-1 rounded-md px-2 text-xs font-bold disabled:opacity-35" onClick={() => (near ? sellItem(id, 1) : tooFar())}>
                      Verkaufen ×1
                    </button>
                    <button type="button" aria-label={`Alle ${item.name} an ${shop.npc} verkaufen`} disabled={!near || have <= 0} className="btn-dark min-h-9 rounded-md px-2 text-xs disabled:opacity-35" onClick={() => (near ? sellItem(id, have) : tooFar())}>
                      Alle
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="game-font mt-5 font-bold text-[#c9a24b]">
            ⚔️ Standard-Waffen bei {shop.npc} ({s.ownedWeapons.length} von 14 im Besitz)
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {WEAPON_IDS.map((wid) => {
              const def = WEAPONS[wid];
              const has = s.ownedWeapons.includes(wid);
              return (
                <div key={wid} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold" style={{ color: def.color }}>{def.name}</div>
                    <div className="text-[11px] text-[#9db3a8]">
                      Schaden {def.damage} · Reichweite {def.range} m{has ? " · im Besitz" : ""}
                    </div>
                  </div>
                  {(NPC_STANDARD_WEAPONS as readonly string[]).includes(wid) ? (
                    <button
                      type="button"
                      aria-label={`${def.name} bei ${shop.npc} kaufen für ${def.price} Gold`}
                      disabled={!near || has}
                      className="btn-gold min-h-10 shrink-0 rounded-md px-2.5 text-xs font-bold disabled:opacity-35"
                      onClick={() => (near ? buyWeapon(wid) : tooFar())}
                    >
                      {has ? "Im Besitz" : `Kaufen ${def.price}`}
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-md border border-[#ffb74d]/40 px-2 py-2 text-[11px] text-[#ffcc80]">
                      {has ? "Im Besitz" : "🏛️ Crafting / Auktionshaus"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Verkaufen an diesen NPC (auch am Basarstand) */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">⚡ An {shop.npc} verkaufen (Kleinkram)</div>
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
        {(() => {
          const candidates = Object.entries(s.inventory).filter(([id, n]) =>
            n > 0 && TRADABLE.includes(id) && (ITEMS[id]?.value ?? 99) <= 7 && (ITEMS[id]?.value ?? 0) > 0 && !id.startsWith("koeder_"),
          );
          const totalUnits = candidates.reduce((a, [, n]) => a + n, 0);
          const proceeds = candidates.reduce(
            (a, [id, n]) => a + Math.max(1, Math.floor(marketPrice(id) * 0.88 * (1 - taxHere))) * n, 0,
          );
          if (candidates.length === 0) {
            return <div className="text-xs text-[#9db3a8]">Kein Kleinkram im Inventar (Rohstoffe mit Wert ≤ 7 Gold).</div>;
          }
          return (
            <>
              <div className="text-xs leading-relaxed text-[#cfe0d4]">
                {candidates.map(([id, n]) => `${n}× ${ITEMS[id]?.icon} ${ITEMS[id]?.name}`).join(" · ")}
              </div>
              <div className="mt-1 text-xs text-[#9db3a8]">
                {totalUnits} Stück für ca. <b className="text-[#ffe082]">{proceeds} Gold</b> nach Gebühr. Wertvolleres bleibt im Inventar.
              </div>
              {confirmQuickSell ? (
                <div className="mt-2 flex gap-2">
                  <button type="button" className="btn-dark min-h-11 flex-1 rounded-md text-sm" onClick={() => setConfirmQuickSell(false)}>
                    Abbrechen
                  </button>
                  <button
                    type="button"
                    disabled={!near}
                    className="btn-gold min-h-11 flex-1 rounded-md text-sm font-bold disabled:opacity-35"
                    onClick={() => {
                      if (!near) { tooFar(); return; }
                      let earned = 0;
                      let units = 0;
                      for (const [id, n] of candidates) {
                        const unit = Math.max(1, Math.floor(marketPrice(id) * 0.88 * (1 - taxHere)));
                        s.inventory[id] = 0;
                        earned += unit * n;
                        units += n;
                      }
                      s.gold += earned;
                      s.goldEarned += earned;
                      s.tradesDone++;
                      engine.sound("pickup");
                      setConfirmQuickSell(false);
                      addToast(`⚡ Verkauf an ${shop.npc}: ${units} Stück Kleinkram für ${earned} Gold.`, "#a5d6a7");
                      saveNow();
                      refresh();
                    }}
                  >
                    Wirklich alles verkaufen ({proceeds} Gold)
                  </button>
                </div>
              ) : (
                <button type="button" disabled={!near} className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold disabled:opacity-35" onClick={() => (near ? setConfirmQuickSell(true) : tooFar())}>
                  ⚡ Kleinkram an {shop.npc} verkaufen (ca. {proceeds} Gold)
                </button>
              )}
            </>
          );
        })()}
      </div>
      {stall && (
        <div className="mt-3 text-xs leading-relaxed text-[#9db3a8]">
          Andere Waren gibt es an den anderen Basarständen vor der Markthalle –
          jeder Stand hat seinen eigenen Händler, einfach hingehen und mit E ansprechen.
          Standardwaren und Waffen verkauft Händler Bero am Marktplatz.
        </div>
      )}
    </div>
  );
}


function MarketPanel(props: PanelProps) {
  const { s, marketPrice, addToast, saveNow, refresh, engine } = props;
  // Stufe 47 (Rainer): Markt & Lager nur beim NPC (Händler Bero /
  // Lagerverwalterin Greta u. a.). Im Menü: Preise, Statistik, eigene
  // Aufträge/Angebote und Lagerinhalte nur ansehen.
  const infoMode = props.service.via !== "world";
  const [tab, setTab] = useState<"spieler" | "statistik" | "lager">(
    /Greta|Bram|Bank|Odessa/.test(props.service.context ?? "") ? "lager" : "spieler",
  );
  const [watchPick, setWatchPick] = useState("erz");
  const [alertDrafts, setAlertDrafts] = useState<Record<string, string>>({});
  const [warehouse, setWarehouse] = useState(() =>
    /Bank|Odessa/.test(props.service.context ?? "")
      ? "tiefenstadt"
      : nearestWarehouse(s.pos).dist <= 20
        ? nearestWarehouse(s.pos).warehouse.id
        : "grauwacht",
  );
  const [orderItem, setOrderItem] = useState("erz");
  const [orderKind, setOrderKind] = useState<"buy" | "sell">("sell");
  const [orderQty, setOrderQty] = useState(5);
  const [orderPrice, setOrderPrice] = useState(0);
  const [stallItem, setStallItem] = useState("eisenbarren");
  const [stallQty, setStallQty] = useState(5);
  const [stallPrice, setStallPrice] = useState(0);
  const now = Date.now();
  const currentRegion = regionAt(s.pos.x, s.pos.z);
  const taxHere = regionTax(currentRegion.id);
  const movers = (() => {
    const changes = TRADABLE.map((id) => {
      const hist = priceHistory(id, now);
      const first = hist[0] ?? 1;
      const last = hist[hist.length - 1] ?? first;
      return { id, pct: Math.round(((last - first) / Math.max(1, first)) * 100) };
    }).sort((a, b) => b.pct - a.pct);
    return { up: changes.slice(0, 3).filter((c) => c.pct > 0), down: changes.slice(-3).reverse().filter((c) => c.pct < 0) };
  })();
  const dayKey = new Date(now).toISOString().slice(0, 10);
  // Simulierte Spieler-Angebote (täglich neu, ehrlich gekennzeichnet)
  const simOffers = (() => {
    const names = ["Kaelith", "Mirabel", "Sturmbart", "Nyxara", "Fenn", "Lira"];
    const pool = ["eisenbarren", "holzbrett", "heiltrank", "lederriemen", "stoff", "stahlbarren", "frostkristall", "silberbarren"];
    let seed = dayKey.split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 7);
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 4 }, (_, i) => {
      const item = pool[Math.floor(rnd() * pool.length)] ?? "erz";
      const qty = 2 + Math.floor(rnd() * 6);
      const unit = Math.max(1, Math.round(marketPrice(item) * (0.82 + rnd() * 0.3)));
      return { id: `${dayKey}-${i}`, seller: names[Math.floor(rnd() * names.length)] ?? "Kaelith", item, qty, unit };
    });
  })();
  // Stufe 51 (Rainer): Lager/Bank nur vor Ort – kein Fernzugriff, kein Menü.
  const localWarehouse = nearestWarehouse(s.pos);
  const atWarehouse = !infoMode && localWarehouse.dist <= 20;
  const canUseStorage = atWarehouse && warehouse === localWarehouse.warehouse.id;
  const storageHere = s.storage[warehouse] ?? {};
  const depositable = Object.entries(s.inventory).filter(([, n]) => n > 0);
  const storedItems = Object.entries(storageHere).filter(([, n]) => n > 0);

  function createOrder() {
    if (infoMode) { addToast("ℹ️ Aufträge erstellen geht nur beim Händler/Lager-NPC – im Menü nur Info.", "#ffb74d"); return; }
    const qty = Math.max(1, Math.min(999, Math.floor(orderQty) || 1));
    const price = Math.max(1, Math.floor(orderPrice) || marketPrice(orderItem));
    if (orderKind === "sell") {
      if ((s.inventory[orderItem] ?? 0) < qty) {
        addToast(`Du hast nur ${s.inventory[orderItem] ?? 0}× ${ITEMS[orderItem]?.name} – Verkaufsauftrag braucht ${qty}.`, "#ef9a9a");
        return;
      }
      s.inventory[orderItem] = (s.inventory[orderItem] ?? 0) - qty;
    } else {
      const reserve = price * qty;
      if (s.gold < reserve) {
        addToast(`Kaufauftrag reserviert ${reserve} Gold – du hast ${s.gold}.`, "#ef9a9a");
        return;
      }
      s.gold -= reserve;
      s.goldSpent += reserve;
    }
    s.marketOrders.push({
      id: `o${Date.now().toString(36)}${Math.floor(Math.random() * 1e5).toString(36)}`,
      kind: orderKind, item: orderItem, qty, price, createdAt: Date.now(),
    });
    engine.sound("pickup");
    addToast(
      orderKind === "sell"
        ? `Verkaufsauftrag erstellt: ${qty}× ${ITEMS[orderItem]?.name} für je ${price} Gold. Ausführung, sobald der Kurs erreicht ist (simulierter Käufer).`
        : `Kaufauftrag erstellt: ${qty}× ${ITEMS[orderItem]?.name} für je ${price} Gold (Gold reserviert, simulierter Verkäufer).`,
      "#a8e6ff",
    );
    saveNow();
    refresh();
  }

  function cancelOrder(orderId: string) {
    const order = s.marketOrders.find((o) => o.id === orderId);
    if (!order) return;
    if (order.kind === "sell") {
      engine.addItem(order.item, order.qty);
      addToast(`Auftrag storniert: ${order.qty}× ${ITEMS[order.item]?.name} zurück ins Inventar.`);
    } else {
      s.gold += order.price * order.qty;
      s.goldSpent = Math.max(0, s.goldSpent - order.price * order.qty);
      addToast(`Auftrag storniert: ${order.price * order.qty} Gold zurück.`);
    }
    s.marketOrders = s.marketOrders.filter((o) => o.id !== orderId);
    saveNow();
    refresh();
  }

  return (
    <div>
      {/* Stufe 46 (Rainer): Kein NPC-Kauf im Menü – Händler nur am Stand (E beim NPC). */}
      <div className="rounded-lg border border-[#ffb74d]/50 bg-black/30 px-3 py-2 text-xs leading-relaxed text-[#ffcc80]">
        {infoMode ? (
          <>ℹ️ <b>Markt &amp; Lager ist im Menü nur Info.</b> Kaufen, Verkaufen, Aufträge,
          Karawanen, Ladenstand und Ein-/Auslagern gibt es nur bei den NPCs:{" "}
          <b>Händler Bero</b> am Marktplatz und <b>Lagerverwalterin Greta</b> im Lagerhaus
          (Grauwacht Ostseite) – hingehen und mit <b>E</b> ansprechen. NPC-Waren ohne Kauf-Cap
          gibt es direkt an den Ständen.</>
        ) : (
          <>🛒 <b>Du bist bei {props.service.context ?? "einem Händler"}.</b> Hier geht der ganze
          Handel: Spielermarkt, Aufträge, Karawanen, Ladenstand und Lagerhäuser.</>
        )}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5" role="tablist" aria-label="Markt-Bereiche">
        {([
          ["spieler", "🤝 Spielermarkt"],
          ["statistik", "📊 Statistik"],
          ["lager", "🧰 Lager"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-label={`Markt-Bereich ${label}`}
            className={`min-h-11 rounded-lg px-1 text-xs font-bold ${tab === id ? "btn-gold" : "btn-dark"}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
        <span className="text-[#9db3a8]">Dein Gold</span>
        <span className="font-bold text-[#ffe082]">🪙 {s.gold}</span>
        <span className="text-[#9db3a8]">{currentRegion.name} · Steuer {Math.round(taxHere * 100)} %</span>
      </div>
      {tab === "spieler" && (<>
      <div className="mt-3 text-sm leading-relaxed text-[#cfe0d4]">
        Angebote <span className="font-bold text-[#a8e6ff]">echter Spieler</span>, Aufträge,
        Karawanen und dein Ladenstand. Bei Aufträgen und simulierten Angeboten ist die
        Gegenpartei ehrlich <span className="font-bold text-[#a8e6ff]">simuliert</span>.
      </div>
      <ServerMarketSection {...props} />
      </>)}
      {tab === "statistik" && (<>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        {[
          ["Dein Gold", `${s.gold}`],
          ["Verdient (Handel)", `${s.goldEarned}`],
          ["Ausgegeben (Handel)", `${s.goldSpent}`],
          ["Gebühren gezahlt", `${s.feesPaid}`],
          ["Handelsgeschäfte", `${s.tradesDone}`],
          ["Offene Aufträge", `${s.marketOrders.length}`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="text-[11px] text-[#9db3a8]">{label}</div>
            <div className="font-bold text-[#ffe082]">{value}</div>
          </div>
        ))}
      </div>
      {/* Stufe 12: Regionaler Markt + Statistiken (Statistik-Tab) */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🗺️ Regionaler Markt: {currentRegion.name}</div>
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
        <div className="text-xs leading-relaxed text-[#cfe0d4]">
          {REGION_MARKETS[currentRegion.id]?.note ?? "Ausgeglichene Preise."}{" "}
          Du handelst zu den Preisen der Region, in der du gerade bist – kaufe günstig ein
          und verkaufe anderswo teurer. Handelssteuer hier:{" "}
          <b className="text-[#ffe082]">{Math.round(taxHere * 100)} %</b>.
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] min-[420px]:grid-cols-3">
          {(Object.keys(CATEGORY_NAMES) as (keyof typeof CATEGORY_NAMES)[]).map((cat) => {
            const mod = REGION_MARKETS[currentRegion.id]?.mods[cat] ?? 1;
            return (
              <div key={cat} className="rounded-md border border-[#3a4a42] bg-black/30 px-2 py-1.5">
                <div className="text-[#9db3a8]">{CATEGORY_NAMES[cat]}</div>
                <div className="font-bold" style={{ color: mod < 1 ? "#81c784" : mod > 1 ? "#ef9a9a" : "#e8dcc0" }}>
                  {mod < 1 ? `▼ ${Math.round((1 - mod) * 100)} % günstiger` : mod > 1 ? `▲ ${Math.round((mod - 1) * 100)} % teurer` : "Normalpreis"}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 text-[11px] leading-relaxed text-[#9db3a8]">
          Steuern je Gebiet: {REGIONS.map((r) => `${r.name.split(" (")[0]} ${Math.round(regionTax(r.id) * 100)} %`).join(" · ")}
        </div>
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">📊 Markt-Statistiken</div>
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
        <div className="grid grid-cols-2 gap-2 text-xs min-[420px]:grid-cols-3">
          {[
            ["Handelsbilanz", `${s.goldEarned - s.goldSpent >= 0 ? "+" : ""}${s.goldEarned - s.goldSpent} Gold`],
            ["Karawanen", `${s.caravansDone} (Gewinn ${s.caravanProfit >= 0 ? "+" : ""}${s.caravanProfit})`],
            ["Ladenstand-Verkäufe", `${s.shopStallSales}`],
            ["Handwerker-Aufträge", `${s.craftOrdersDone}`],
            ["Signatur-Items", `${s.signatureItems}`],
            ["Ø Gebühr/Geschäft", s.tradesDone > 0 ? `${Math.round(s.feesPaid / s.tradesDone)} Gold` : "–"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md border border-[#3a4a42] bg-black/30 px-2 py-1.5">
              <div className="text-[11px] text-[#9db3a8]">{label}</div>
              <div className="font-bold text-[#ffe082]">{value}</div>
            </div>
          ))}
        </div>
        <div className="mt-2 text-xs leading-relaxed text-[#cfe0d4]">
          <b className="text-[#81c784]">Größte Gewinner (6 Std.):</b>{" "}
          {movers.up.map((m) => `${ITEMS[m.id]?.icon} ${ITEMS[m.id]?.name} +${m.pct} %`).join(" · ") || "–"}
          <br />
          <b className="text-[#ef9a9a]">Größte Verlierer (6 Std.):</b>{" "}
          {movers.down.map((m) => `${ITEMS[m.id]?.icon} ${ITEMS[m.id]?.name} ${m.pct} %`).join(" · ") || "–"}
        </div>
      </div>

      </>)}
      {tab === "spieler" && (<>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🐴 Karawanen-Handelsrouten</div>
      <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
        Stelle eine Ladung zusammen und schicke sie auf die Route: Einsatz und Ware werden
        sofort fällig, nach der Reisezeit holst du den Erlös hier ab. Überfälle kosten einen
        Teil der Ladung – Risiko und Belohnung stehen bei jeder Route.
      </div>
      {s.caravan ? (
        <div className="mt-2 rounded-lg border border-[#c9a24b]/70 bg-black/30 p-3 text-sm">
          {(() => {
            const route = caravanRouteDef(s.caravan.routeId);
            const remaining = Math.max(0, Math.ceil((s.caravan.endsAt - now) / 1000));
            return (
              <>
                <div className="font-bold text-[#ffe082]">
                  🐴 {route?.name}: {route?.from} → {route?.to}
                </div>
                <div className="mt-0.5 text-xs text-[#cfe0d4]">
                  Ladung: {route?.qty}× {route ? ITEMS[route.item]?.name : ""} · Einsatz {s.caravan.cargoGold} Gold ·
                  möglicher Erlös {route?.rewardGold} Gold · Risiko {route ? Math.round(route.risk * 100) : 0} %
                </div>
                {remaining > 0 ? (
                  <div className="mt-1 text-xs text-[#9db3a8]">
                    Unterwegs … Ankunft in ca. {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")} Minuten.
                    Du kannst derweil normal weiterspielen – ich melde mich bei Ankunft.
                  </div>
                ) : infoMode ? (
                  <div className="mt-2 rounded-md bg-black/35 px-2.5 py-2 text-xs font-bold text-[#ffe082]">
                    ℹ️ Erlös abholen bei Händler Bero oder Lagerverwalterin Greta.
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold"
                    onClick={() => {
                      if (!route) return;
                      const ambushed = Math.random() < route.risk;
                      const payout = ambushed ? Math.round(route.rewardGold * 0.35) : route.rewardGold;
                      s.gold += payout;
                      s.goldEarned += payout;
                      s.caravansDone++;
                      s.caravanProfit += payout - route.cargoGold;
                      s.tradesDone++;
                      s.caravan = null;
                      engine.sound(ambushed ? "hurt" : "levelup");
                      addToast(
                        ambushed
                          ? `⚔️ Überfall auf der ${route.name}! Nur ein Teil der Ladung kam an: ${payout} Gold Erlös (Einsatz ${route.cargoGold}).`
                          : `🐴 Karawane sicher angekommen: ${payout} Gold Erlös auf der ${route.name} (Gewinn ${payout - route.cargoGold} Gold)!`,
                        ambushed ? "#ffb74d" : "#a5d6a7",
                      );
                      saveNow();
                      refresh();
                    }}
                  >
                    Erlös abholen (Karawane angekommen)
                  </button>
                )}
              </>
            );
          })()}
        </div>
      ) : (
        <div className="mt-2 flex flex-col gap-2">
          {CARAVAN_ROUTES.map((route) => {
            const have = s.inventory[route.item] ?? 0;
            const canStart = have >= route.qty && s.gold >= route.cargoGold;
            return (
              <div key={route.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bold text-[#ffe082]">🐴 {route.name}</span>
                  <span className="text-xs text-[#9db3a8]">{route.from} → {route.to} · {Math.round(route.durationSec / 60)} Min.</span>
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-[#cfe0d4]">{route.desc}</div>
                <div className="mt-1 text-[11px] text-[#9db3a8]">
                  Ladung: <span style={{ color: have >= route.qty ? "#a5d6a7" : "#ef9a9a" }}>{route.qty}× {ITEMS[route.item]?.icon} {ITEMS[route.item]?.name} (du: {have})</span>
                  {" "}· Einsatz {route.cargoGold} Gold · Erlös {route.rewardGold} Gold · Überfall-Risiko {Math.round(route.risk * 100)} %
                </div>
                {infoMode ? (
                  <div className="mt-2 rounded-md bg-black/35 px-2.5 py-2 text-xs font-bold text-[#ffe082]">
                    ℹ️ Karawane starten bei Händler Bero oder Lagerverwalterin Greta.
                  </div>
                ) : (
                <button
                  type="button"
                  aria-label={`Karawane ${route.name} starten`}
                  disabled={!canStart}
                  className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold disabled:opacity-35"
                  onClick={() => {
                    if ((s.inventory[route.item] ?? 0) < route.qty) {
                      addToast(`Dir fehlen ${route.qty - (s.inventory[route.item] ?? 0)}× ${ITEMS[route.item]?.name} für die Ladung.`, "#ef9a9a");
                      return;
                    }
                    if (s.gold < route.cargoGold) {
                      addToast(`Einsatz kostet ${route.cargoGold} Gold – dir fehlen ${route.cargoGold - s.gold}.`, "#ef9a9a");
                      return;
                    }
                    s.inventory[route.item] = (s.inventory[route.item] ?? 0) - route.qty;
                    s.gold -= route.cargoGold;
                    s.goldSpent += route.cargoGold;
                    s.caravan = { routeId: route.id, endsAt: Date.now() + route.durationSec * 1000, cargoGold: route.cargoGold, notified: false };
                    engine.sound("pickup");
                    addToast(`🐴 Karawane gestartet: ${route.name} (${route.from} → ${route.to}). Ankunft in ca. ${Math.round(route.durationSec / 60)} Minuten – Erlös dann hier abholen.`, "#ffe082");
                    saveNow();
                    refresh();
                  }}
                >
                  Karawane starten ({route.qty}× {ITEMS[route.item]?.name} + {route.cargoGold} Gold)
                </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="game-font mt-5 font-bold text-[#c9a24b]">🛒 Dein Spielerladen-Stand (simuliert)</div>
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
        {s.shopStall ? (
          <>
            <div className="text-xs leading-relaxed text-[#cfe0d4]">
              Dein Stand verkauft <b>{s.shopStall.qty}× {ITEMS[s.shopStall.item]?.icon} {ITEMS[s.shopStall.item]?.name}</b> zu
              je <b className="text-[#ffe082]">{s.shopStall.price} Gold</b> (Kurs hier: {marketPrice(s.shopStall.item)}).
              Simulierte Käufer kaufen ab und zu ein Stück – Steuer {Math.round(taxHere * 100)} % wird abgezogen.
              Verkäufe bisher: {s.shopStallSales}.
            </div>
            <button
              type="button"
              className="btn-dark mt-2 min-h-10 w-full rounded-md text-sm"
              onClick={() => {
                engine.addItem(s.shopStall!.item, s.shopStall!.qty);
                addToast(`Stand abgebaut: ${s.shopStall!.qty}× ${ITEMS[s.shopStall!.item]?.name} zurück ins Inventar.`);
                s.shopStall = null;
                saveNow();
                refresh();
              }}
            >
              Stand abbauen (Ware zurück ins Inventar)
            </button>
          </>
        ) : (
          <>
            <div className="text-xs leading-relaxed text-[#9db3a8]">
              Stelle eigene Ware in deinen Ladenstand und lege den Preis selbst fest.
              Simulierte Käufer kaufen über die Zeit – ehrlich gekennzeichnet, echte
              Spielerläden kommen mit dem Multiplayer-Backend.
            </div>
            {infoMode ? (
              <div className="mt-2 rounded-md bg-black/35 px-2.5 py-2 text-xs font-bold text-[#ffe082]">
                ℹ️ Ladenstand eröffnen bei Händler Bero oder Lagerverwalterin Greta.
              </div>
            ) : (
            <div className="mt-2 flex flex-col gap-2">
              <select
                aria-label="Ware für den Ladenstand wählen"
                className="min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
                value={stallItem}
                onChange={(e) => { setStallItem(e.target.value); setStallPrice(marketPrice(e.target.value)); }}
              >
                {TRADABLE.map((id) => (
                  <option key={id} value={id}>{ITEMS[id]?.icon} {ITEMS[id]?.name} (Kurs {marketPrice(id)}, Bestand {s.inventory[id] ?? 0})</option>
                ))}
              </select>
              <div className="flex gap-2">
                <label className="flex-1 text-xs text-[#9db3a8]">
                  Menge
                  <input
                    aria-label="Menge für den Ladenstand"
                    type="number" min={1} max={99}
                    className="mt-0.5 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
                    value={stallQty}
                    onChange={(e) => setStallQty(Math.max(1, Math.min(99, Math.floor(Number(e.target.value)) || 1)))}
                  />
                </label>
                <label className="flex-1 text-xs text-[#9db3a8]">
                  Preis je Stück (Kurs {marketPrice(stallItem)})
                  <input
                    aria-label="Preis je Stück im Ladenstand"
                    type="number" min={1}
                    className="mt-0.5 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
                    value={stallPrice || marketPrice(stallItem)}
                    onChange={(e) => setStallPrice(Math.max(1, Math.floor(Number(e.target.value)) || 1))}
                  />
                </label>
              </div>
              <button
                type="button"
                className="btn-gold min-h-11 w-full rounded-md text-sm font-bold"
                onClick={() => {
                  const qty = Math.max(1, Math.min(99, stallQty));
                  const price = Math.max(1, stallPrice || marketPrice(stallItem));
                  if ((s.inventory[stallItem] ?? 0) < qty) {
                    addToast(`Du hast nur ${s.inventory[stallItem] ?? 0}× ${ITEMS[stallItem]?.name} – der Stand braucht ${qty}.`, "#ef9a9a");
                    return;
                  }
                  s.inventory[stallItem] = (s.inventory[stallItem] ?? 0) - qty;
                  s.shopStall = { item: stallItem, qty, price };
                  engine.sound("pickup");
                  addToast(`🛒 Ladenstand eröffnet: ${qty}× ${ITEMS[stallItem]?.name} zu je ${price} Gold (simulierte Käufer).`, "#ffe082");
                  saveNow();
                  refresh();
                }}
              >
                Stand eröffnen ({stallQty}× {ITEMS[stallItem]?.name} zu je {stallPrice || marketPrice(stallItem)} Gold)
              </button>
            </div>
            )}
          </>
        )}
      </div>

      </>)}
      {tab === "statistik" && (<>
      {/* Stufe 10: Markt-Komfort – Merkliste & Preisalarme (Statistik-Tab) */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">⭐ Merkliste & Preisalarme</div>
      <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3">
        <div className="flex gap-2">
          <select
            aria-label="Ware für Merkliste wählen"
            className="min-h-11 min-w-0 flex-1 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
            value={watchPick}
            onChange={(e) => setWatchPick(e.target.value)}
          >
            {TRADABLE.map((id) => (
              <option key={id} value={id}>{ITEMS[id]?.icon} {ITEMS[id]?.name} (Kurs {marketPrice(id)})</option>
            ))}
          </select>
          <button
            type="button"
            className="btn-dark min-h-11 shrink-0 rounded-md px-3 text-sm font-bold"
            onClick={() => {
              if (s.marketWatchlist.includes(watchPick)) {
                addToast(`${ITEMS[watchPick]?.name} steht schon auf deiner Merkliste.`, "#ffb74d");
                return;
              }
              s.marketWatchlist = [...s.marketWatchlist, watchPick];
              addToast(`⭐ ${ITEMS[watchPick]?.name} auf die Merkliste gesetzt (Kurs ${marketPrice(watchPick)} Gold).`, "#ffe082");
              saveNow();
              refresh();
            }}
          >
            ⭐ Merken
          </button>
        </div>
        {s.marketWatchlist.length === 0 ? (
          <div className="mt-2 text-xs text-[#9db3a8]">
            Noch keine Ware gemerkt. Setze Waren auf die Merkliste und lege einen Zielpreis fest –
            sobald der Kurs darunter fällt, zeigt die Merkliste „Ziel erreicht“.
          </div>
        ) : (
          <div className="mt-2 flex flex-col gap-2">
            {s.marketWatchlist.map((id) => {
              const price = marketPrice(id);
              const target = s.marketAlerts[id] ?? 0;
              const reached = target > 0 && price <= target;
              return (
                <div key={id} className={`rounded-lg border px-3 py-2 text-sm ${reached ? "border-[#66bb6a]/70 bg-green-950/30" : "border-[#3a4a42] bg-black/30"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="min-w-0 flex-1">
                      <b>{ITEMS[id]?.icon} {ITEMS[id]?.name}</b>
                      <span className="block text-[11px] text-[#9db3a8]">
                        Kurs {price} Gold · Bestand {s.inventory[id] ?? 0}
                        {target > 0 ? ` · Zielpreis ${target} Gold` : " · kein Preisalarm"}
                      </span>
                    </span>
                    {reached && (
                      <span className="rounded-full bg-green-900 px-2 py-0.5 text-[11px] font-bold text-green-100">
                        🔔 Ziel erreicht – günstig kaufen!
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`${ITEMS[id]?.name} von Merkliste entfernen`}
                      className="btn-dark min-h-9 shrink-0 rounded-md px-2.5 text-xs"
                      onClick={() => {
                        s.marketWatchlist = s.marketWatchlist.filter((x) => x !== id);
                        delete s.marketAlerts[id];
                        saveNow();
                        refresh();
                      }}
                    >
                      Entfernen
                    </button>
                  </div>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      aria-label={`Zielpreis für ${ITEMS[id]?.name}`}
                      type="number" min={1}
                      placeholder={target > 0 ? String(target) : `Zielpreis (Kurs ${price})`}
                      value={alertDrafts[id] ?? ""}
                      onChange={(e) => setAlertDrafts((d) => ({ ...d, [id]: e.target.value }))}
                      className="min-h-10 min-w-0 flex-1 rounded-md border border-[#3a4a42] bg-black/50 px-2 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
                    />
                    <button
                      type="button"
                      aria-label={`Preisalarm für ${ITEMS[id]?.name} setzen`}
                      className="btn-dark min-h-10 shrink-0 rounded-md px-3 text-xs font-bold"
                      onClick={() => {
                        const value = Math.floor(Number(alertDrafts[id]));
                        if (!value || value < 1) {
                          addToast("Bitte gib einen Zielpreis ab 1 Gold ein.", "#ef9a9a");
                          return;
                        }
                        s.marketAlerts[id] = value;
                        addToast(`🔔 Preisalarm: ${ITEMS[id]?.name} bei ≤ ${value} Gold (Kurs jetzt ${price}).`, "#a8e6ff");
                        saveNow();
                        refresh();
                      }}
                    >
                      Alarm setzen
                    </button>
                    {target > 0 && (
                      <button
                        type="button"
                        aria-label={`Preisalarm für ${ITEMS[id]?.name} löschen`}
                        className="btn-dark min-h-10 shrink-0 rounded-md px-3 text-xs"
                        onClick={() => {
                          delete s.marketAlerts[id];
                          saveNow();
                          refresh();
                        }}
                      >
                        Alarm aus
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      </>)}
      {tab === "spieler" && (<>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">Kauf-/Verkaufsauftrag erstellen</div>
      {infoMode ? (
        <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5 text-xs font-bold text-[#ffe082]">
          ℹ️ Aufträge erstellst du bei Händler Bero oder Lagerverwalterin Greta.
          Deine offenen Aufträge siehst du unten – Stornieren geht auch hier.
        </div>
      ) : (
      <div className="mt-2 flex flex-col gap-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3">
        <div className="flex gap-2" role="group" aria-label="Auftragsart wählen">
          {(["sell", "buy"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={orderKind === kind}
              className={`${orderKind === kind ? "btn-gold" : "btn-dark"} min-h-11 flex-1 rounded-md text-sm font-bold`}
              onClick={() => setOrderKind(kind)}
            >
              {kind === "sell" ? "Verkaufen (Limit)" : "Kaufen (Limit)"}
            </button>
          ))}
        </div>
        <select
          aria-label="Ware für Auftrag wählen"
          className="min-h-11 rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
          value={orderItem}
          onChange={(e) => { setOrderItem(e.target.value); setOrderPrice(marketPrice(e.target.value)); }}
        >
          {TRADABLE.map((id) => (
            <option key={id} value={id}>{ITEMS[id]?.icon} {ITEMS[id]?.name} (Kurs {marketPrice(id)}, Bestand {s.inventory[id] ?? 0})</option>
          ))}
        </select>
        <div className="flex gap-2">
          <label className="flex-1 text-xs text-[#9db3a8]">
            Menge
            <input
              aria-label="Auftragsmenge"
              type="number" min={1} max={999}
              className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
              value={orderQty}
              onChange={(e) => setOrderQty(Number(e.target.value))}
            />
          </label>
          <label className="flex-1 text-xs text-[#9db3a8]">
            Preis je Stück (Kurs: {marketPrice(orderItem)})
            <input
              aria-label="Auftragspreis je Stück"
              type="number" min={1}
              className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
              value={orderPrice || marketPrice(orderItem)}
              onChange={(e) => setOrderPrice(Number(e.target.value))}
            />
          </label>
        </div>
        <button type="button" className="btn-gold min-h-11 rounded-md text-sm font-bold" onClick={createOrder}>
          Auftrag einstellen ({Math.max(1, orderQty || 1)}× {ITEMS[orderItem]?.name} zu je {Math.max(1, orderPrice || marketPrice(orderItem))} Gold)
        </button>
        <div className="text-[11px] text-[#9db3a8]">
          Verkaufsaufträge legen die Ware ins Depot, Kaufaufträge reservieren das Gold.
          Stornieren gibt beides jederzeit zurück.
        </div>
      </div>
      )}
      {s.marketOrders.length > 0 && (
        <div className="mt-2 flex flex-col gap-2">
          {s.marketOrders.map((order) => (
            <div key={order.id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <span className="font-bold" style={{ color: order.kind === "sell" ? "#a5d6a7" : "#a8e6ff" }}>
                  {order.kind === "sell" ? "Verkauf" : "Kauf"}
                </span>{" "}
                {order.qty}× {ITEMS[order.item]?.icon} {ITEMS[order.item]?.name} zu je {order.price} Gold
                <div className="text-[11px] text-[#9db3a8]">Aktueller Kurs: {marketPrice(order.item)} Gold · wartet auf Ausführung</div>
              </div>
              <button type="button" aria-label={`Auftrag ${ITEMS[order.item]?.name} stornieren`} className="btn-dark min-h-10 shrink-0 rounded-md px-3 text-xs" onClick={() => cancelOrder(order.id)}>
                Stornieren
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Angebote simulierter Spieler (heute)</div>
      <div className="mt-2 flex flex-col gap-2">
        {simOffers.map((offer) => {
          const done = s.simTradesDone.includes(offer.id);
          const total = offer.qty * offer.unit;
          return (
            <div key={offer.id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <span className="font-bold text-[#a8e6ff]">{offer.seller}</span> (simuliert) verkauft{" "}
                {offer.qty}× {ITEMS[offer.item]?.icon} {ITEMS[offer.item]?.name}
                <div className="text-[11px] text-[#9db3a8]">je {offer.unit} Gold · Kurs {marketPrice(offer.item)} · gesamt {total} Gold</div>
              </div>
              {infoMode && !done ? (
                <span className="shrink-0 rounded-md border border-[#ffb74d]/40 px-2.5 py-2 text-[11px] font-bold text-[#ffcc80]">
                  ℹ️ Kauf beim Händler/Lager-NPC
                </span>
              ) : (
              <button
                type="button"
                aria-label={`Angebot von ${offer.seller} annehmen: ${offer.qty} mal ${ITEMS[offer.item]?.name} für ${total} Gold`}
                disabled={done}
                className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold disabled:opacity-35"
                onClick={() => {
                  if (s.gold < total) {
                    addToast(`Dir fehlen ${total - s.gold} Gold für dieses Angebot.`, "#ef9a9a");
                    return;
                  }
                  s.gold -= total;
                  s.goldSpent += total;
                  s.tradesDone++;
                  s.simTradesDone.push(offer.id);
                  engine.addItem(offer.item, offer.qty);
                  engine.sound("pickup");
                  addToast(`Spielerhandel (simuliert): ${offer.qty}× ${ITEMS[offer.item]?.name} von ${offer.seller} für ${total} Gold.`, "#a5d6a7");
                  saveNow();
                  refresh();
                }}
              >
                {done ? "Gekauft" : `Kaufen ${total}`}
              </button>
              )}
            </div>
          );
        })}
      </div>

      </>)}
      {tab === "lager" && (<>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🧰 Regionale Lagerhäuser</div>
      <div className="mt-1 text-xs text-[#9db3a8]">
        Jedes Lager ist getrennt – Ware in der Frostmark liegt nicht in Grauwacht bereit.
        Ein-/Auslagern geht <b>nur vor Ort</b> am jeweiligen Lagerhaus bzw. in der
        🏦 Bank der Tiefenstadt – niemals über das Menü oder aus der Ferne.
        {canUseStorage
          ? ` Du stehst vor Ort: ${localWarehouse.warehouse.name} (${localWarehouse.warehouse.place}).`
          : atWarehouse
            ? ` Du stehst bei ${localWarehouse.warehouse.name} – wähle dieses Lager, um ein-/auszulagern. Andere Lager kannst du hier nur ansehen.`
            : ` Nächstes Lager: ${localWarehouse.warehouse.name} (${localWarehouse.warehouse.place}, ${Math.round(localWarehouse.dist)} m entfernt) – gehe dorthin und sprich mit dem Lager-NPC.`}
      </div>
      <select
        aria-label="Lagerhaus wählen"
        className="mt-2 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/40 px-2 text-sm text-[#e8dcc0]"
        value={warehouse}
        onChange={(e) => setWarehouse(e.target.value)}
      >
        {WAREHOUSES.map((w) => (
          <option key={w.id} value={w.id}>{w.name} · {w.place}</option>
        ))}
      </select>
      <div className="mt-2 text-xs font-bold text-[#9db3a8]">Einlagern (aus deinem Inventar)</div>
      <div className="mt-1 flex flex-col gap-1.5">
        {depositable.length === 0 && <div className="text-sm text-[#9db3a8]">Inventar leer.</div>}
        {depositable.map(([id, n]) => (
          <div key={id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-1.5 text-sm">
            <span className="min-w-0 flex-1">{ITEMS[id]?.icon} {ITEMS[id]?.name ?? id} × {n}</span>
            {canUseStorage && (<>
            <button
              type="button" aria-label={`${ITEMS[id]?.name ?? id} einlagern`}
              className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
              onClick={() => {
                s.inventory[id] = n - 1;
                s.storage[warehouse] = { ...storageHere, [id]: (storageHere[id] ?? 0) + 1 };
                saveNow(); refresh();
              }}
            >Einlagern ×1</button>
            <button
              type="button" aria-label={`Alle ${ITEMS[id]?.name ?? id} einlagern`}
              className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
              onClick={() => {
                s.inventory[id] = 0;
                s.storage[warehouse] = { ...storageHere, [id]: (storageHere[id] ?? 0) + n };
                saveNow(); refresh();
              }}
            >Alle</button>
            </>)}
          </div>
        ))}
      </div>
      <div className="mt-3 text-xs font-bold text-[#9db3a8]">Auslagern (aus {WAREHOUSES.find((w) => w.id === warehouse)?.name})</div>
      <div className="mt-1 flex flex-col gap-1.5">
        {storedItems.length === 0 && <div className="text-sm text-[#9db3a8]">Dieses Lager ist leer.</div>}
        {storedItems.map(([id, n]) => (
          <div key={id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-1.5 text-sm">
            <span className="min-w-0 flex-1">{ITEMS[id]?.icon} {ITEMS[id]?.name ?? id} × {n}</span>
            {canUseStorage && (<>
            <button
              type="button" aria-label={`${ITEMS[id]?.name ?? id} auslagern`}
              className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
              onClick={() => {
                s.storage[warehouse] = { ...storageHere, [id]: n - 1 };
                engine.addItem(id, 1);
                saveNow(); refresh();
              }}
            >Auslagern ×1</button>
            <button
              type="button" aria-label={`Alle ${ITEMS[id]?.name ?? id} auslagern`}
              className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
              onClick={() => {
                s.storage[warehouse] = { ...storageHere, [id]: 0 };
                engine.addItem(id, n);
                saveNow(); refresh();
              }}
            >Alle</button>
            </>)}
          </div>
        ))}
      </div>

      </>)}
    </div>
  );
}

function ExpeditionsPanel({ s, engine, close, refresh }: PanelProps) {
  const [difficulty, setDifficulty] = useState<DungeonDifficulty>("normal");
  const [raidQueue, setRaidQueue] = useState<{ id: string; stage: 1 | 2 } | null>(null);
  useEffect(() => {
    if (!raidQueue || raidQueue.stage !== 1) return;
    const t = window.setTimeout(() => setRaidQueue((q) => (q ? { ...q, stage: 2 } : q)), 2600);
    return () => window.clearTimeout(t);
  }, [raidQueue]);
  const bosses = engine.getWorldBossStatus();
  const eliteAreas = [
    { name: "Ruinen von Karath", desc: "Karath-Hüter, Ruinenwächter & Akolythen", level: "11–14" },
    { name: "Frostmark", desc: "Wächter & Hüter der Frostmark", level: "16–17" },
    { name: "Nebelmoor", desc: "Moorwächter & Moorbrutmutter", level: "12–14" },
    { name: "Sandmeer", desc: "Sandmeer-Wächter & -Hüter", level: "15–16" },
    { name: "Festung Sturmwacht", desc: "Festungswächter", level: "12" },
    { name: "Windhöhe & Eisenzähne", desc: "Wächter der Windhöhe, Eisenzahn-Wächter", level: "13–14" },
  ];
  return (
    <div>
      <div className="text-sm leading-relaxed text-[#cfe0d4]">
        Fünf instanzierte Expeditionen mit mehreren Räumen, Zwischenboss, Runen-Rätsel, Fallen und
        Endboss mit Warnzonen, Phasen und unterbrechbaren Zaubern. Du betrittst sie durch die Portale
        in der Welt oder hier über den Dungeonfinder – jeweils in eine eigene Dimension mit Ladebildschirm.
        Deine Gruppe (Tank, Heilerin, DPS) ist <span className="font-bold text-[#a8e6ff]">simuliert</span>,
        bis das Multiplayer-Backend echte Spieler bringt. Tod im Dungeon: Respawn am Checkpoint.
        Stufe 5: <b style={{ color: currentMutation().color }}>Mutiert ({currentMutation().name})</b> ist die
        Endgame-Stufe mit Wochen-Modifikator, 35 Umbral-Splittern und bester Beute.
      </div>
      {(engine.inDungeon || engine.inRaid) && (
        <button
          type="button"
          className="btn-dark mt-3 min-h-11 w-full rounded-md text-sm"
          onClick={() => {
            close();
            if (engine.inRaid) engine.leaveRaid();
            else engine.leaveDungeon();
          }}
        >
          {engine.inRaid ? "Aktuellen Raid verlassen" : "Aktuelle Expedition verlassen"}
        </button>
      )}

      {/* Stufe 9: Zwei Raids mit Raidfinder */}
      <div className="mt-4 flex flex-col gap-3">
        {RAIDS.map((raid) => {
          const weeklyDone = (s.raidWeeklyWeeks[raid.id] ?? "") === weekKey();
          const queue = raidQueue?.id === raid.id ? raidQueue.stage : 0;
          return (
            <div key={raid.id} className="rounded-xl border bg-black/35 p-3.5" style={{ borderColor: raid.accent }}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="game-font flex items-center gap-2 text-lg font-bold" style={{ color: raid.accent }}>
                  <Crown size={20} /> Raid: {raid.name}
                </div>
                <div className="text-xs text-[#9db3a8]">
                  {raid.groupSize} Spieler · Mindestlevel {raidMinLevel(raid)} · empfohlen Lv. {raid.recommendedLevel} · Eingang: {raid.region}
                </div>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#cfe0d4]">{raid.desc}</p>
              <div className="mt-2 flex flex-col gap-1.5">
                {raid.bosses.map((b, i) => (
                  <div key={b.name} className="rounded-lg bg-black/35 px-3 py-2 text-sm">
                    <span className="font-bold text-[#ffb74d]">Boss {i + 1}: {b.name}</span>
                    <span className="block text-xs leading-relaxed text-[#cfe0d4]">{b.mechanic}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-md bg-black/35 px-2 py-2">
                  <div className="game-font text-base font-bold text-[#ffe082]">{s.raidClearsById[raid.id] ?? 0}×</div>
                  Raid abgeschlossen
                </div>
                <div className="rounded-md bg-black/35 px-2 py-2">
                  <div className="game-font text-base font-bold text-[#ffe082]">{s.raidBossKillsById[raid.id] ?? 0}</div>
                  Raid-Bosse besiegt
                </div>
                <div className="rounded-md bg-black/35 px-2 py-2">
                  <div className="game-font text-base font-bold text-[#ffe082]">
                    {(s.raidBestMinutesById[raid.id] ?? 0) > 0 ? `${s.raidBestMinutesById[raid.id]} Min.` : "–"}
                  </div>
                  Schnellster Abschluss
                </div>
              </div>
              <div className={`mt-2 rounded-md px-3 py-2 text-sm ${weeklyDone ? "bg-black/35 text-[#9db3a8]" : "bg-white/10 font-bold text-[#ffe082]"}`}>
                {weeklyDone
                  ? "🎁 Wöchentliche Raid-Belohnung: diese Woche bereits erhalten – nächste Woche wieder verfügbar."
                  : "🎁 Wöchentliche Raid-Belohnung verfügbar: 1500 Gold, 60 Umbral-Splitter und Set-Ausrüstung mit legendärer Chance beim Abschluss!"}
              </div>
              {queue === 0 && s.level < raidMinLevel(raid) && (
                <div className="mt-3 rounded-lg border border-red-900 bg-red-950/50 px-3 py-2.5 text-sm font-bold text-red-200" role="status">
                  🔒 Mindestlevel {raidMinLevel(raid)} nötig (empfohlen Lv. {raid.recommendedLevel}, {raid.groupSize} Spieler) – du bist Level {s.level}. Level erst in der Welt weiter!
                </div>
              )}
              {queue === 0 && s.level >= raidMinLevel(raid) && (
                <button type="button" className="btn-gold game-font mt-3 min-h-12 w-full rounded-lg text-base"
                  onClick={() => setRaidQueue({ id: raid.id, stage: 1 })}>
                  👑 Raidfinder: {raid.name} ({raid.groupSize} Spieler)
                </button>
              )}
              {queue === 1 && (
                <div className="mt-3 rounded-lg bg-black/40 px-3 py-3 text-center text-sm" role="status">
                  <span className="animate-pulse font-bold text-[#a8e6ff]">Suche Raidgruppe für {raid.name} …</span>
                  <span className="block text-xs text-[#9db3a8]">Tanks, Heiler und DPS werden gesucht (simulierte Spieler).</span>
                  <button type="button" className="btn-dark mt-2 min-h-9 rounded-md px-3 text-xs" onClick={() => setRaidQueue(null)}>
                    Suche abbrechen
                  </button>
                </div>
              )}
              {queue === 2 && (
                <div className="mt-3 rounded-lg bg-black/40 px-3 py-3 text-sm" role="status">
                  <div className="font-bold text-[#a5d6a7]">Raidgruppe gefunden! (9 simulierte Mitspieler)</div>
                  <div className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">
                    Tanks: Brann, Sturmbart · Heiler: Liora, Mirabel · DPS: Kaelith, Nyxara, Elowen, Runa, Dornfels
                  </div>
                  <button type="button" className="btn-gold game-font mt-2.5 min-h-12 w-full rounded-lg text-base"
                    onClick={() => { setRaidQueue(null); close(); engine.enterRaid(raid.id); refresh(); }}>
                    Raid betreten: {raid.name}
                  </button>
                </div>
              )}
              <div className="mt-2 text-xs leading-relaxed text-[#9db3a8]">
                Portal: {raid.region} (Taste E). Tod im Raid: Respawn am Checkpoint, der lebende Boss setzt sich zurück.
                {s.level >= raidMinLevel(raid) && s.level < raid.recommendedLevel
                  ? ` Dein Level ${s.level} liegt unter der Empfehlung – der Raid bleibt hart, nimm Tränke mit!`
                  : ""}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2" role="group" aria-label="Schwierigkeit wählen">
        {(["normal", "schwer", "mutiert"] as DungeonDifficulty[]).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={difficulty === d}
            className={`${difficulty === d ? "btn-gold" : "btn-dark"} min-h-11 flex-1 rounded-md text-sm font-bold`}
            onClick={() => setDifficulty(d)}
          >
            {d === "normal" ? "Normal" : d === "schwer" ? "Schwer" : `Mutiert · ${currentMutation().name}`}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-3">
        {DUNGEONS.map((d) => {
          const clears = s.dungeonClearsById[d.id] ?? 0;
          return (
            <div key={d.id} className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <div className="game-font font-bold" style={{ color: d.accent }}>⚔ {d.name}</div>
                <div className="shrink-0 text-xs text-[#9db3a8]">4 Spieler · Mindestlevel {dungeonMinLevel(d, difficulty)} · empfohlen Lv. {d.recommendedLevel}</div>
              </div>
              <div className="mt-1 text-sm leading-snug text-[#cfe0d4]">{d.desc}</div>
              <div className="mt-1 text-xs text-[#9db3a8]">
                Eingang: {d.region} · Zwischenboss: {d.midBoss} · Endboss: {d.endBoss}
                <br />
                Beute: seltene Ausrüstung, {ITEMS[d.lootItem]?.name ?? d.lootItem}, Gold, Marken & Umbral-Splitter · Abgeschlossen: {clears}× (mutiert: {s.mutatedClearsById[d.id] ?? 0}×)
                {s.level < dungeonMinLevel(d, difficulty)
                  ? ` · 🔒 Du bist Level ${s.level} – Mindestlevel ${dungeonMinLevel(d, difficulty)} nötig!`
                  : s.level < d.recommendedLevel ? ` · Dein Level ${s.level} liegt unter der Empfehlung – Vorsicht!` : ""}
              </div>
              <button
                type="button"
                disabled={s.level < dungeonMinLevel(d, difficulty)}
                className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold disabled:opacity-40"
                onClick={() => {
                  close();
                  engine.enterDungeon(d.id as DungeonId, difficulty);
                  refresh();
                }}
              >
                {s.level < dungeonMinLevel(d, difficulty)
                  ? `🔒 Ab Level ${dungeonMinLevel(d, difficulty)} (${difficulty})`
                  : `Expedition betreten (${difficulty === "mutiert" ? `Mutiert · ${currentMutation().name}` : difficulty === "schwer" ? "Schwer" : "Normal"})`}
              </button>
            </div>
          );
        })}
      </div>
      <div className="game-font mt-6 font-bold text-[#c9a24b]">💀 Weltbosse</div>
      <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
        Weltbosse streifen in mehreren Regionen, werden im Chat angekündigt, haben Phasen, Warnzonen,
        Beschwörungen und eine Wutphase. Seltene Beute garantiert, Respawn nach 5 Minuten.
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {bosses.map((b) => (
          <div key={b.id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-[#ffb74d]">{b.name}</div>
              <div className="text-[11px] text-[#9db3a8]">
                {b.region} · Siege: {s.worldBossKills[b.id] ?? 0}
              </div>
            </div>
            <span
              className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold"
              style={{
                background: b.alive ? "rgba(183,28,28,0.35)" : "rgba(90,90,90,0.35)",
                color: b.alive ? "#ef9a9a" : "#9db3a8",
              }}
            >
              {b.alive ? "Lebt" : `Respawn ${Math.floor(b.respawnIn / 60)}:${String(b.respawnIn % 60).padStart(2, "0")}`}
            </span>
          </div>
        ))}
      </div>

      <div className="game-font mt-6 font-bold text-[#c9a24b]">Elitegebiete</div>
      <div className="mt-2 flex flex-col gap-1.5">
        {eliteAreas.map((a) => (
          <div key={a.name} className="flex justify-between gap-2 rounded-md bg-black/30 px-3 py-2 text-sm">
            <span>
              <span className="font-bold">{a.name}</span>
              <span className="block text-[11px] text-[#9db3a8]">{a.desc} · bessere Beute & Auralis-Splitter</span>
            </span>
            <span className="shrink-0 text-xs font-bold text-[#ffb74d]">Lv. {a.level}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 text-xs leading-relaxed text-[#9db3a8]">
        Kampftipp: Rote Kreise sind Warnzonen – rauslaufen oder mit Leertaste ausweichen.
        Wirkt ein Boss einen Zauber, triff ihn 3×, um ihn zu unterbrechen. Bei 66 % und 33 % Leben
        beschwört er Diener, unter 20 % rast er in der Wutphase.
      </div>
    </div>
  );
}

/**
 * Stufe 7: Multiplayer-Vorbereitung im Spiel – Gruppenfinder, Freundesliste
 * mit Online-Status, Gildenbrowser und Server-/Architektur-Übersicht.
 * Alles ehrlich als Simulation gekennzeichnet, bis der Dedicated Server läuft.
 */

/** Stufe 7: Angel-Fenster – Level 1–200, Ruten, Köder, Arten, Rekorde, Trophäen. */
function FishingPanel(props: PanelProps) {
  const { s, addToast, refresh, saveNow } = props;
  // Stufe 47 (Rainer): Im Menü nicht kaufen – Rute/Köder beim Händler.
  const nearMerchant = Boolean(nearbyNpcShop(s.pos));
  const info = fishingLevelFromXp(s.fishingXp);
  const rodTier = s.tools.angeln ?? 0;
  const rods = GATHER_TOOLS.angeln ?? [];
  const nextRod = rods[rodTier + 1];
  const speciesCount = Object.keys(s.fishingSpecies).length;
  const trophies = [
    { label: "Erster Fang", done: s.fishingCatches >= 1 },
    { label: "50 Fische gefangen", done: s.fishingCatches >= 50 },
    { label: "8 Fischarten entdeckt", done: speciesCount >= 8 },
    { label: "Alle 12 Fischarten entdeckt", done: speciesCount >= FISH_SPECIES.length },
    { label: "Angel-Level 50", done: info.level >= 50 },
    { label: "Angel-Level 100", done: info.level >= 100 },
    { label: "Goldkarpfen gefangen ✨", done: (s.fishingSpecies.goldkarpfen ?? 0) > 0 },
    { label: "Mondfisch gefangen 🌙", done: (s.fishingSpecies.mondfisch ?? 0) > 0 },
    { label: "Angel-Level 200 (Maximum)", done: info.level >= FISHING_MAX_LEVEL },
    { label: "Legendärer Fang 🌟 (Sternenkarpfen/Leviathan)", done: (s.fishingSpecies.sternenkarpfen ?? 0) > 0 || (s.fishingSpecies.auralisleviathan ?? 0) > 0 },
  ];
  // Stufe 16: Angelstellen mit Level-Anforderung und Güte-Stufen
  const spots = FISHING_SPOTS;
  return (
    <div className="space-y-4 text-sm">
      <div className="rounded-lg border border-[#3a4a42] bg-black/25 p-3">
        <div className="game-font flex items-baseline justify-between text-base font-bold">
          <span>🎣 Angel-Level {info.level} <span className="text-xs text-[#9db3a8]">/ 200</span></span>
          <span className="text-xs text-[#a8e6ff]">{s.fishingCatches} Fänge · {speciesCount}/{FISH_SPECIES.length} Arten</span>
        </div>
        <div className="mt-2"><Bar value={info.into} max={info.need} color="#4fc3f7" label={info.level >= 200 ? "Maximallevel!" : `${info.into} / ${info.need} XP bis Level ${info.level + 1}`} height={14} /></div>
        <p className="mt-2 text-xs leading-relaxed text-[#cfe0d4]">
          So geht es wie in New World: Am Angelplatz <b>E</b> drücken = auswerfen. Schwimmer beobachten:
          Zuckt er, täuscht der Fisch nur an – <b>verschwindet der Schwimmer</b>, ist <b>BISS</b>: ziehen
          (Linksklick oder E), dann <b>Linksklick halten</b> und einholen, bis der Fisch da ist.
          Kämpft der Fisch (Spannung steigt schnell), kurz loslassen, sonst reißt die Schnur.
          Seltene Fische brauchen höheres Angel-Level, gute Rute und den richtigen Köder.
          Gefangene Fische kannst du kochen oder bei einem Händler-NPC verkaufen (E am Stand).
        </p>
      </div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/25 p-3">
        <div className="game-font font-bold">Angelrute: {rods[rodTier]?.name ?? "Einfache Angel"} (Stufe {rodTier + 1}/{rods.length})</div>
        <p className="mt-1 text-xs text-[#cfe0d4]">Bessere Ruten: schnellere Bisse, schnelleres Einholen, mehr seltene Fische.</p>
        {nextRod && !nearMerchant ? (
          <div className="mt-2 rounded-md bg-black/35 px-2.5 py-2 text-xs font-bold text-[#ffe082]">
            ℹ️ {nextRod.name} ({nextRod.price} Gold) kaufst du bei einem Händler-NPC (E am Stand) – dann hier im Angel-Fenster.
          </div>
        ) : nextRod ? (
          <button type="button" className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm" onClick={() => {
            if (s.gold < nextRod.price) { addToast(`Nicht genug Gold: ${nextRod.name} kostet ${nextRod.price} Gold.`, "#ef9a9a"); return; }
            s.gold -= nextRod.price;
            s.tools.angeln = rodTier + 1;
            addToast(`🎣 ${nextRod.name} gekauft! Petri Heil!`, "#ffe082");
            refresh(); saveNow();
          }}>
            {nextRod.name} kaufen – {nextRod.price} Gold (du hast {s.gold})
          </button>
        ) : <div className="mt-2 text-xs text-[#ffe082]">Beste Rute bereits im Besitz. 👑</div>}
      </div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/25 p-3">
        <div className="game-font font-bold">Köder wählen</div>
        <div className="mt-2 space-y-2">
          {FISHING_BAITS.map((bait) => {
            const owned = bait.id === "keiner" ? null : (s.inventory[bait.id] ?? 0);
            const active = s.fishingBait === bait.id;
            return (
              <div key={bait.id} className={`flex items-center gap-2 rounded-md border p-2 ${active ? "border-[#c9a24b] bg-[#c9a24b]/10" : "border-[#3a4a42]"}`}>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{bait.icon} {bait.name}{owned !== null ? <span className="ml-1 text-xs text-[#a8e6ff]">× {owned}</span> : null}</div>
                  <div className="text-xs text-[#9db3a8]">{bait.desc}</div>
                </div>
                {bait.id !== "keiner" && !nearMerchant && (
                  <span className="shrink-0 rounded-md border border-[#ffb74d]/40 px-2 py-1.5 text-[11px] font-bold text-[#ffcc80]">ℹ️ Köder beim Händler</span>
                )}
                {bait.id !== "keiner" && nearMerchant && (
                  <button type="button" className="btn-dark min-h-9 shrink-0 rounded-md px-2 text-xs" onClick={() => {
                    const cost = bait.price * 10;
                    if (s.gold < cost) { addToast(`Nicht genug Gold: 10× ${bait.name} kosten ${cost} Gold.`, "#ef9a9a"); return; }
                    s.gold -= cost;
                    s.inventory[bait.id] = (s.inventory[bait.id] ?? 0) + 10;
                    addToast(`10× ${bait.name} gekauft.`, "#a5d6a7");
                    refresh(); saveNow();
                  }}>10× kaufen · {bait.price * 10} G</button>
                )}
                <button type="button" disabled={active} className={`${active ? "btn-gold" : "btn-dark"} min-h-9 shrink-0 rounded-md px-2 text-xs`} onClick={() => {
                  s.fishingBait = bait.id;
                  addToast(`Köder: ${bait.name}`, "#a8e6ff");
                  refresh(); saveNow();
                }}>{active ? "Aktiv" : "Wählen"}</button>
              </div>
            );
          })}
        </div>
      </div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/25 p-3">
        <div className="game-font font-bold">Fischarten & Rekorde</div>
        <div className="mt-2 space-y-1.5">
          {FISH_SPECIES.map((sp) => {
            const count = s.fishingSpecies[sp.id] ?? 0;
            const record = s.fishingRecords[sp.id];
            return (
              <div key={sp.id} className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${count > 0 ? "bg-black/30" : "opacity-55"}`}>
                <span className="text-lg">{count > 0 ? sp.icon : "❔"}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{count > 0 ? sp.name : "Noch nicht gefangen"}{sp.rare ? <span className="ml-1 text-xs text-[#ffe082]">selten</span> : null}</div>
                  <div className="text-[11px] text-[#9db3a8]">ab Angel-Level {sp.minLevel} · {sp.time === "immer" ? "jederzeit" : sp.time === "tag" ? "tagsüber" : sp.time === "nacht" ? "nachts" : "in der Dämmerung"} · Wert {ITEMS[sp.id]?.value ?? "?"} Gold</div>
                </div>
                <div className="shrink-0 text-right text-xs text-[#a8e6ff]">
                  {count > 0 ? <>{count}× gefangen<br />Rekord {record?.toFixed(1)} kg</> : "—"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/25 p-3">
        <div className="game-font font-bold">🏆 Angel-Trophäen</div>
        <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {trophies.map((t) => (
            <div key={t.label} className={`rounded-md px-2 py-1.5 text-xs ${t.done ? "bg-[#c9a24b]/15 text-[#ffe082]" : "bg-black/30 text-[#9db3a8]"}`}>
              {t.done ? "🏆" : "🔒"} {t.label}
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/25 p-3">
        <div className="game-font font-bold">🎣 Angelstellen mit Levelsystem (Stufe 16)</div>
        <p className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">
          Jede Stelle braucht ein Angel-Level und hat eine Güte (★). <b>Bessere Stelle = besserer Loot:</b> seltenere
          Fische, schwerere Fänge, mehr Angel-XP und Schatz-Chancen. <span className="text-[#ffd54f]">Legendärer Loot</span>
          (Sternenkarpfen, Auralis-Leviathan, legendäre Ausrüstung) ist erst mit <b>Angel-Level {FISHING_MAX_LEVEL}</b> an
          Stellen mit ★4 oder ★5 (ein Stern + Güte-Zahl) möglich. Alle Stellen stehen mit Schild in der Welt und auf Minimap/Weltkarte (🎣 offen, 🔒 gesperrt).
        </p>
        <div className="mt-2 space-y-1.5">
          {spots.map((spot) => {
            const locked = info.level < spot.reqLevel;
            const dist = Math.round(Math.hypot(spot.x - s.pos.x, spot.z - s.pos.z));
            return (
              <div key={spot.id} className={`rounded-md px-2.5 py-2 text-xs ${locked ? "bg-black/30 opacity-75" : "bg-[#1d3a4a]/50"}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <b className={locked ? "text-[#ffcc80]" : "text-[#a8e6ff]"}>
                    {locked ? "🔒" : "🎣"} {spot.name} <span className="text-base font-black text-[#ffd54f]">★</span> <span className="text-[#ffe082]">Güte {spot.tier}/5</span>
                  </b>
                  <span className="shrink-0 font-bold text-[#ffe082]">
                    Angel-Lv. {spot.reqLevel}{locked ? ` (du: ${info.level})` : ""} · {dist} m
                  </span>
                </div>
                <div className="mt-0.5 text-[#cfe0d4]">
                  Mögliche Fänge: {spot.loot}
                  {locked ? " – trainiere an offenen Stellen, um diese freizuschalten." : ""}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#cfe0d4]">
          🏊 <b>Schwimmen:</b> Einfach ins tiefe Wasser laufen – See, Meer, Hafenbecken und Oase.
          <b> Shift</b> = schneller schwimmen (Ausdauer), <b>V</b> = tauchen, <b>Leertaste</b> = auftauchen.
          Achte unter Wasser auf die Luft-Anzeige. Kämpfen geht im Wasser nicht – am Ufer steigst du automatisch aus.
        </p>
      </div>
    </div>
  );
}

// ── Stufe 15: Echte Online-Systeme (Server) ────────────────────────────────
// Freunde, Gilden, Gruppenfinder-Anmeldungen und Rangliste mit echten
// Account-/Charakterdaten. Ehrlich: asynchron per Abruf – die Spielwelt
// selbst wird noch nicht in Echtzeit synchronisiert (Dedicated Server).
function ServerOnlineSection(props: PanelProps) {
  const { s, addToast, refresh, saveNow } = props;
  const queryClient = useQueryClient();
  const account = readSessionAccount();
  const token =
    account?.source === "server" ? (account.sessionToken ?? "") : "";
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<
    { accountId: string; username: string; online: boolean; zone: string;
      characters: { name: string; level: number; faction: string }[] }[]
  >([]);
  const [guildName, setGuildName] = useState("");
  const [guildDesc, setGuildDesc] = useState("");
  const [groupRole, setGroupRole] = useState<"Tank" | "Heiler" | "DPS">("DPS");
  const [groupActivity, setGroupActivity] = useState("Expedition: Grab von Karath");
  const [groupNote, setGroupNote] = useState("");
  const [busy, setBusy] = useState(false);

  const hub = useQuery({
    queryKey: ["online-hub", token],
    enabled: !!token,
    refetchInterval: 15000,
    queryFn: async () => api.getOnlineHub({ sessionToken: token }),
  });
  const reload = () => {
    void queryClient.invalidateQueries({ queryKey: ["online-hub"] });
  };
  const run = async (
    fn: () => Promise<{ ok: boolean; error: string }>,
    success: string,
  ) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fn();
      if (res.ok) {
        addToast(success, "#a5d6a7");
        reload();
      } else {
        addToast(res.error || "Das hat nicht geklappt.", "#ef9a9a");
      }
    } catch {
      addToast("Server nicht erreichbar – bitte später erneut versuchen.", "#ef9a9a");
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <div className="mt-3 rounded-lg border border-[#ffb74d]/60 bg-black/30 p-3 text-sm leading-relaxed text-[#cfe0d4]">
        <b className="text-[#ffb74d]">Echte Online-Systeme brauchen den Server-Account.</b>{" "}
        In der Download-Version ohne Server laufen Accounts lokal auf diesem Gerät –
        Freunde, Gilden, Markt und Chat sind dann ehrlich simuliert (andere Reiter).
        In der Hauptversion meldest du dich mit deinem Account an und siehst hier
        echte Spieler.
      </div>
    );
  }
  const data = hub.data;
  const myGuild = data?.guilds.find((g: any) => g.mine);
  const playerLine = (p: {
    username: string; online: boolean; zone: string;
    characters: { name: string; level: number }[];
  }) => (
    <span className="min-w-0 flex-1">
      <span
        className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle"
        style={{
          background: p.online ? "#66bb6a" : "#616161",
          boxShadow: p.online ? "0 0 7px rgba(102,187,106,0.9)" : "none",
        }}
        aria-hidden="true"
      />
      <b className="text-[#e8dcc0]">{p.username}</b>{" "}
      <span className="text-xs text-[#9db3a8]">
        {p.online ? `online${p.zone ? ` · ${p.zone}` : ""}` : "offline"}
        {p.characters.length > 0
          ? ` · ${p.characters.map((c) => `${c.name} (Lv. ${c.level})`).join(", ")}`
          : " · noch kein Charakter"}
      </span>
    </span>
  );

  return (
    <div className="mt-3">
      <div className="rounded-lg border border-[#66bb6a]/50 bg-black/30 p-3 text-sm leading-relaxed text-[#cfe0d4]">
        <b className="text-[#a5d6a7]">🌐 Echt online (Stufe 15):</b> Freunde, Gilden,
        Gruppenfinder-Anmeldungen, Markt-Angebote (Handelsstation), Chat und
        Rangliste laufen echt über den Server – andere Accounts sehen sie.
        Ehrlich: Die Spielwelt selbst (Bewegung/Kampf anderer Spieler) wird noch
        nicht in Echtzeit synchronisiert; dafür braucht es den Dedicated Server
        (siehe „Server &amp; Architektur“).
      </div>

      {hub.isLoading && (
        <div className="mt-3 text-sm text-[#9db3a8]" role="status">
          Lade echte Online-Daten vom Server …
        </div>
      )}
      {hub.isError && (
        <div className="mt-3 rounded-lg border border-[#ef9a9a]/60 bg-black/30 p-3 text-sm text-[#ef9a9a]" role="alert">
          Server nicht erreichbar.{" "}
          <button type="button" className="btn-dark ml-1 min-h-9 rounded-md px-3 text-xs" onClick={reload}>
            Erneut versuchen
          </button>
        </div>
      )}

      {data?.ok && (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm" aria-label="Server-Status">
            {[
              [`${data.status.onlineNow}`, "gerade online"],
              [`${data.status.accounts}`, "Accounts"],
              [`${data.status.characters}`, "Charaktere"],
              [`${data.status.guilds}`, "echte Gilden"],
              [`${data.status.activeListings}`, "Markt-Angebote"],
              [`${data.status.chatMessages}`, "Chat-Nachrichten"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-lg border border-[#3a4a42] bg-black/30 px-2 py-2">
                <div className="game-font text-lg font-bold text-[#ffe082]">{value}</div>
                <div className="text-[11px] text-[#9db3a8]">{label}</div>
              </div>
            ))}
          </div>

          {/* Freunde (echt) */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">👥 Freunde (echt)</div>
          <div className="mt-2 flex gap-2">
            <input
              aria-label="Spieler suchen (Benutzername oder Charaktername)"
              value={search}
              {...FIELDS.searchPlayers.query}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") document.getElementById("player-search-btn")?.click();
              }}
              placeholder="Benutzer- oder Charaktername …"
              className="min-h-11 min-w-0 flex-1 rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
            />
            <button
              id="player-search-btn"
              type="button"
              disabled={busy || search.trim().length < 2}
              className="btn-gold min-h-11 rounded-md px-4 text-sm disabled:opacity-40"
              onClick={() => {
                void (async () => {
                  try {
                    const res = await api.searchPlayers({
                      sessionToken: token,
                      query: search.trim(),
                    });
                    setResults(res.players);
                    if (res.players.length === 0) {
                      addToast(`Kein Spieler gefunden für „${search.trim()}“.`, "#ffb74d");
                    }
                  } catch {
                    addToast("Suche fehlgeschlagen – Server nicht erreichbar.", "#ef9a9a");
                  }
                })();
              }}
            >
              Suchen
            </button>
          </div>
          {results.length > 0 && (
            <div className="mt-2 flex flex-col gap-1.5">
              {results.map((p) => (
                <div key={p.accountId} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
                  {playerLine(p)}
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-dark min-h-9 shrink-0 rounded-md px-2.5 text-xs disabled:opacity-40"
                    onClick={() =>
                      void run(
                        () => api.sendFriendRequest({ sessionToken: token, targetAccountId: p.accountId }),
                        `Freundschaftsanfrage an ${p.username} gesendet.`,
                      )
                    }
                  >
                    Anfrage senden
                  </button>
                </div>
              ))}
            </div>
          )}
          {data.incomingRequests.length > 0 && (
            <div className="mt-3">
              <div className="text-sm font-bold text-[#ffe082]">Freundschaftsanfragen an dich</div>
              <div className="mt-1.5 flex flex-col gap-1.5">
                {data.incomingRequests.map((p: any) => (
                  <div key={p.accountId} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#c9a24b]/50 bg-black/30 px-3 py-2 text-sm">
                    {playerLine(p)}
                    <button
                      type="button"
                      disabled={busy}
                      className="btn-gold min-h-9 rounded-md px-3 text-xs disabled:opacity-40"
                      onClick={() =>
                        void run(
                          () => api.respondFriendRequest({ sessionToken: token, fromAccountId: p.accountId, accept: true }),
                          `${p.username} ist jetzt dein Freund (echt).`,
                        )
                      }
                    >
                      Annehmen
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="btn-dark min-h-9 rounded-md px-3 text-xs disabled:opacity-40"
                      onClick={() =>
                        void run(
                          () => api.respondFriendRequest({ sessionToken: token, fromAccountId: p.accountId, accept: false }),
                          `Anfrage von ${p.username} abgelehnt.`,
                        )
                      }
                    >
                      Ablehnen
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-2 flex flex-col gap-1.5">
            {data.friends.length === 0 && (
              <div className="text-sm text-[#9db3a8]">
                Noch keine echten Freunde – suche oben nach einem Benutzernamen oder
                Charakter eines anderen Spielers.
              </div>
            )}
            {data.friends.map((p: any) => (
              <div key={p.accountId} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
                {playerLine(p)}
                <button
                  type="button"
                  disabled={busy}
                  className="btn-dark min-h-9 shrink-0 rounded-md px-2.5 text-xs disabled:opacity-40"
                  onClick={() =>
                    void run(
                      () => api.removeFriend({ sessionToken: token, otherAccountId: p.accountId }),
                      `${p.username} von der Freunde-Liste entfernt.`,
                    )
                  }
                >
                  Entfernen
                </button>
              </div>
            ))}
            {data.outgoingRequests.map((p: any) => (
              <div key={p.accountId} className="flex items-center gap-2 rounded-lg border border-dashed border-[#3a4a42] bg-black/20 px-3 py-2 text-sm">
                {playerLine(p)}
                <span className="shrink-0 text-xs text-[#ffb74d]">Anfrage läuft …</span>
                <button
                  type="button"
                  disabled={busy}
                  className="btn-dark min-h-9 shrink-0 rounded-md px-2.5 text-xs disabled:opacity-40"
                  onClick={() =>
                    void run(
                      () => api.removeFriend({ sessionToken: token, otherAccountId: p.accountId }),
                      `Anfrage an ${p.username} zurückgezogen.`,
                    )
                  }
                >
                  Zurückziehen
                </button>
              </div>
            ))}
          </div>

          {/* Gilden (echt) */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">🛡️ Gildenbrowser (echt)</div>
          {myGuild ? (
            <div className="mt-2 rounded-lg border border-[#c9a24b]/60 bg-black/30 p-3 text-sm leading-relaxed">
              Du bist in <b style={{ color: myGuild.color }}>{myGuild.emblem} {myGuild.name}</b>{" "}
              ({myGuild.memberCount} Mitglieder, Anführer: {myGuild.leaderName}).
              <button
                type="button"
                disabled={busy}
                className="btn-dark ml-2 min-h-9 rounded-md px-3 text-xs disabled:opacity-40"
                onClick={() =>
                  void run(
                    () => api.leaveOnlineGuild({ sessionToken: token }),
                    `Du hast ${myGuild.name} verlassen.`,
                  )
                }
              >
                Gilde verlassen
              </button>
            </div>
          ) : (
            <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3">
              <div className="text-sm font-bold text-[#e8dcc0]">Eigene echte Gilde gründen</div>
              <div className="mt-2 flex flex-col gap-2">
                <input
                  aria-label="Name der neuen Gilde"
                  value={guildName}
                  {...FIELDS.createOnlineGuild.name}
                  onChange={(e) => setGuildName(e.target.value)}
                  placeholder="Gildenname (3–28 Zeichen)"
                  className="min-h-11 rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
                />
                <input
                  aria-label="Beschreibung der neuen Gilde"
                  value={guildDesc}
                  {...FIELDS.createOnlineGuild.description}
                  onChange={(e) => setGuildDesc(e.target.value)}
                  placeholder="Beschreibung (optional)"
                  className="min-h-11 rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
                />
                <button
                  type="button"
                  disabled={busy || guildName.trim().length < 3}
                  className="btn-gold min-h-11 rounded-md text-sm disabled:opacity-40"
                  onClick={() =>
                    void run(async () => {
                      const res = await api.createOnlineGuild({
                        sessionToken: token,
                        name: guildName.trim(),
                        emblem: s.guildEmblem || "🛡️",
                        color: s.guildColor || "#c9a24b",
                        faction: FACTIONS[s.faction].name,
                        description: guildDesc.trim(),
                        charName: s.name,
                      });
                      if (res.ok) {
                        s.guild = guildName.trim();
                        s.guildRole = "Anführer";
                        saveNow();
                        refresh();
                      }
                      return res;
                    }, `Gilde „${guildName.trim()}“ gegründet – andere Spieler sehen sie jetzt im Gildenbrowser.`)
                  }
                >
                  Gilde gründen
                </button>
              </div>
            </div>
          )}
          <div className="mt-2 flex flex-col gap-2">
            {data.guilds.length === 0 && (
              <div className="text-sm text-[#9db3a8]">
                Noch keine echten Gilden – gründe die erste!
              </div>
            )}
            {data.guilds.map((g: any) => (
              <div key={g.id} className="rounded-lg border bg-black/30 p-3" style={{ borderColor: `${g.color}88` }}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="game-font font-bold" style={{ color: g.color }}>
                    {g.emblem} {g.name}
                  </span>
                  <span className="text-xs text-[#9db3a8]">
                    {g.faction ? `${g.faction} · ` : ""}{g.memberCount} Mitglieder · Anführer: {g.leaderName}
                  </span>
                </div>
                {g.description && (
                  <div className="mt-1 text-sm leading-snug text-[#cfe0d4]">{g.description}</div>
                )}
                <div className="mt-1 text-xs text-[#9db3a8]">
                  {g.members.map((m: any) => `${m.charName || m.username} (${m.role})`).join(" · ")}
                </div>
                {!g.mine && !myGuild && (
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold disabled:opacity-40"
                    onClick={() =>
                      void run(async () => {
                        const res = await api.joinOnlineGuild({
                          sessionToken: token,
                          guildId: g.id,
                          charName: s.name,
                        });
                        if (res.ok) {
                          s.guild = g.name;
                          s.guildEmblem = g.emblem;
                          s.guildColor = g.color;
                          s.guildRole = "Mitglied";
                          saveNow();
                          refresh();
                        }
                        return res;
                      }, `Du bist ${g.emblem} ${g.name} beigetreten (echte Gilde).`)
                    }
                  >
                    {g.name} beitreten
                  </button>
                )}
                {g.mine && <div className="mt-1 text-xs font-bold text-[#ffe082]">Deine Gilde</div>}
              </div>
            ))}
          </div>

          {/* Gruppenfinder-Anmeldungen (echt) */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">⚔️ Gruppenfinder-Anmeldungen (echt)</div>
          <div className="mt-1 text-sm leading-relaxed text-[#cfe0d4]">
            Deine Anmeldung sehen andere echte Spieler (2 Std. gültig). Das gemeinsame
            Spielen selbst läuft noch mit simulierter Gruppe, bis der Dedicated
            Server die Welt in Echtzeit synchronisiert.
          </div>
          <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3">
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Rolle für die Anmeldung">
              {(["Tank", "Heiler", "DPS"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={groupRole === r}
                  className={`${groupRole === r ? "btn-gold" : "btn-dark"} min-h-10 rounded-md text-sm font-bold`}
                  onClick={() => setGroupRole(r)}
                >
                  {r}
                </button>
              ))}
            </div>
            <select
              aria-label="Aktivität für die Gruppen-Anmeldung"
              value={groupActivity}
              onChange={(e) => setGroupActivity(e.target.value)}
              className="mt-2 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
            >
              {DUNGEONS.map((d) => (
                <option key={d.id} value={`Expedition: ${d.name}`}>
                  Expedition: {d.name} (Lv. {d.recommendedLevel}+)
                </option>
              ))}
              {RAIDS.map((r) => (
                <option key={r.id} value={`Raid: ${r.name}`}>
                  Raid: {r.name} (Lv. {r.recommendedLevel}+)
                </option>
              ))}
              <option value="Weltboss-Jagd">Weltboss-Jagd</option>
              <option value="PvP: Arena & Krieg">PvP: Arena &amp; Krieg</option>
              <option value="Questen & Erkunden">Questen &amp; Erkunden</option>
            </select>
            <input
              aria-label="Notiz zur Gruppen-Anmeldung"
              value={groupNote}
              {...FIELDS.createGroupListing.note}
              onChange={(e) => setGroupNote(e.target.value)}
              placeholder="Notiz, z. B. „Suche Tank, habe Heiltränke“ (optional)"
              className="mt-2 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/60 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
            />
            <button
              type="button"
              disabled={busy}
              className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm disabled:opacity-40"
              onClick={() =>
                void run(
                  () =>
                    api.createGroupListing({
                      sessionToken: token,
                      charName: s.name,
                      level: s.level,
                      role: groupRole,
                      activity: groupActivity,
                      note: groupNote.trim(),
                    }),
                  "Anmeldung veröffentlicht – andere Spieler sehen sie im Gruppenfinder.",
                )
              }
            >
              Als {groupRole} anmelden: {groupActivity}
            </button>
          </div>
          <div className="mt-2 flex flex-col gap-1.5">
            {data.groupListings.length === 0 && (
              <div className="text-sm text-[#9db3a8]">
                Gerade keine Anmeldungen – sei der Erste.
              </div>
            )}
            {data.groupListings.map((g: any) => (
              <div key={g.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
                <span className="min-w-0 flex-1">
                  <b className="text-[#e8dcc0]">{g.charName}</b>{" "}
                  <span className="text-xs text-[#9db3a8]">
                    Lv. {g.level} · {g.role} · {g.activity}
                    {g.note ? ` · „${g.note}“` : ""} · Account {g.username}
                    {g.mine ? " · deine Anmeldung" : ""}
                  </span>
                </span>
                {g.mine && (
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-dark min-h-9 shrink-0 rounded-md px-2.5 text-xs disabled:opacity-40"
                    onClick={() =>
                      void run(
                        () => api.deleteGroupListing({ sessionToken: token, id: g.id }),
                        "Anmeldung gelöscht.",
                      )
                    }
                  >
                    Löschen
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Rangliste (echt) */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">🏆 Rangliste (echte Charaktere)</div>
          <div className="mt-2 flex flex-col gap-1.5">
            {data.leaderboard.length === 0 && (
              <div className="text-sm text-[#9db3a8]">Noch keine Charaktere auf dem Server.</div>
            )}
            {data.leaderboard.map((row: any, i: any) => (
              <div
                key={`${row.username}-${row.charName}`}
                className={`flex flex-wrap items-baseline gap-x-2 rounded-lg border px-3 py-2 text-sm ${
                  row.charName === s.name
                    ? "border-[#c9a24b] bg-[#c9a24b]/10"
                    : "border-[#3a4a42] bg-black/30"
                }`}
              >
                <span className="game-font font-bold text-[#ffe082]">#{i + 1}</span>
                <b className="text-[#e8dcc0]">{row.charName}</b>
                {row.online && <span className="text-xs font-bold text-[#66bb6a]">● online</span>}
                <span className="text-xs text-[#9db3a8]">
                  Lv. {row.level}
                  {row.faction ? ` · ${row.faction}` : ""} · PvP-Wertung {row.pvpRating} ·{" "}
                  {row.kills} Siege · Account {row.username}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 text-xs text-[#9db3a8]">
            Sortiert nach Level, dann PvP-Wertung und Siegen – aus den echten
            gespeicherten Charakteren aller Accounts.
          </div>
        </>
      )}
    </div>
  );
}

function OnlinePanel(props: PanelProps) {
  const { s, engine, addToast, refresh, close, saveNow } = props;
  const [, setFirebaseTick] = useState(0);
  const [firebaseSyncing, setFirebaseSyncing] = useState(false);
  useEffect(() => onFirebaseStatusChange(() => setFirebaseTick((v) => v + 1)), []);
  const fb = firebaseStatus();
  const syncFirebaseMirrors = async () => {
    const account = readSessionAccount();
    const uid = firebaseUid();
    if (!uid) {
      addToast("Firebase ist noch nicht verbunden – melde dich einmal neu an (Account wird dann bei Firebase angelegt) oder aktiviere Authentication in der Firebase-Console.", "#ffb74d");
      return;
    }
    if (!account?.sessionToken) {
      addToast("Für den Firestore-Spiegel bitte mit Server-Account eingeloggt sein.", "#ffb74d");
      return;
    }
    setFirebaseSyncing(true);
    try {
      const [hub, market, plots] = await Promise.all([
        api.getOnlineHub({ sessionToken: account.sessionToken }),
        api.listMarketListings({ sessionToken: account.sessionToken }),
        api.listCraftPlots({ sessionToken: account.sessionToken }),
      ]);
      let written = 0;
      if (hub.ok) {
        if (await firestoreSet("friends", uid, {
          ownerUid: uid,
          friendsJson: JSON.stringify(hub.friends),
          incomingJson: JSON.stringify(hub.incomingRequests),
          updatedAt: new Date().toISOString(),
        })) written++;
        for (const g of hub.guilds.slice(0, 30)) {
          if (await firestoreSet("guilds", g.id, {
            name: g.name, emblem: g.emblem, color: g.color, faction: g.faction,
            description: g.description, leaderName: g.leaderName,
            memberCount: g.memberCount, updatedAt: new Date().toISOString(),
          })) written++;
        }
      }
      if (market.ok) {
        for (const l of market.listings.slice(0, 40)) {
          if (await firestoreSet("market", l.id, {
            sellerChar: l.sellerChar, itemId: l.itemId, itemName: l.itemName,
            qty: l.qty, price: l.price, mine: l.mine,
            updatedAt: new Date().toISOString(),
          })) written++;
        }
      }
      if (plots.ok) {
        for (const plot of plots.plots.slice(0, 20)) {
          if (await firestoreSet("craftPlots", plot.plotId, {
            ownerChar: plot.ownerChar, profession: plot.profession,
            stage: plot.stage, access: plot.access, houseName: plot.houseName,
            mine: plot.mine, updatedAt: new Date().toISOString(),
          })) written++;
        }
      }
      addToast(
        written > 0
          ? `🔥 Firestore-Spiegel aktualisiert (${written} Dokumente: Freunde, Gilden, Markt, Berufshäuser).`
          : "Firestore-Spiegel konnte nichts schreiben – Firestore in der Firebase-Console einrichten/Regeln prüfen. Spiel läuft über den Auralis-Server weiter.",
        written > 0 ? "#a5d6a7" : "#ffb74d",
      );
    } catch {
      addToast("Firestore-Spiegel fehlgeschlagen – Spiel läuft über den Auralis-Server weiter.", "#ffb74d");
    } finally {
      setFirebaseSyncing(false);
    }
  };
  const [tab, setTab] = useState<"echt" | "finder" | "freunde" | "gilden" | "server">("echt");
  const [role, setRole] = useState<"Tank" | "Heiler" | "DPS">("DPS");
  const [queue, setQueue] = useState<{ activity: string; found: boolean } | null>(null);
  useEffect(() => {
    if (!queue || queue.found) return;
    const t = window.setTimeout(() => setQueue((q) => (q ? { ...q, found: true } : q)), 2400);
    return () => window.clearTimeout(t);
  }, [queue]);
  const activities: { id: string; name: string; size: string; level: string; desc: string }[] = [
    ...DUNGEONS.map((d) => ({
      id: `dungeon:${d.id}`,
      name: `Expedition: ${d.name}`,
      size: "5 Spieler",
      level: `Lv. ${d.recommendedLevel}+`,
      desc: d.desc,
    })),
    ...RAIDS.map((raid) => ({
      id: `raid:${raid.id}`,
      name: `Raid: ${raid.name}`,
      size: `${raid.groupSize} Spieler`,
      level: `Lv. ${raid.recommendedLevel}+`,
      desc: raid.desc,
    })),
    {
      id: "pvp",
      name: "PvP: Außenposten-Rush & offenes PvP",
      size: "Gruppe",
      level: "ab Lv. 5",
      desc: "Aktiviere offenes PvP gegen simulierte Rivalen der anderen Fraktionen.",
    },
    {
      id: "weltboss",
      name: "Weltboss-Jagd",
      size: "Raidgruppe",
      level: "Lv. 15+",
      desc: "Gorath, Hrimnir, Morghul und Kharun – Standorte auf der Weltkarte (M).",
    },
  ];
  const startActivity = (id: string) => {
    setQueue(null);
    close();
    if (id.startsWith("dungeon:")) {
      engine.enterDungeon(id.slice("dungeon:".length) as DungeonId, "normal");
    } else if (id.startsWith("raid:")) {
      engine.enterRaid(id.slice("raid:".length));
    } else if (id === "pvp") {
      engine.setPvpEnabled(true);
    } else {
      addToast("Weltboss-Jagd: Öffne die Weltkarte (M) – Weltbosse sind markiert. Deine Gruppe ist simuliert.", "#ffb74d");
    }
    refresh();
  };
  const onlineStatus = (name: string): { online: boolean; label: string } => {
    const hash = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const online = hash % 4 !== 0;
    return { online, label: online ? "Online" : "Offline (simuliert)" };
  };
  const tabBtn = (id: typeof tab, label: string) => (
    <button
      key={id}
      type="button"
      aria-pressed={tab === id}
      className={`${tab === id ? "btn-gold" : "btn-dark"} min-h-10 flex-1 rounded-md px-1 text-[13px] font-bold`}
      onClick={() => setTab(id)}
    >
      {label}
    </button>
  );
  return (
    <div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm leading-relaxed text-[#cfe0d4]">
        <span className="font-bold text-[#a8e6ff]">Dein Account:</span> Account{" "}
        <b className="text-[#ffe082]">{s.accountName || "Rainer"}</b> auf Server{" "}
        <b className="text-[#ffe082]">{serverDef(s.homeServer).name}</b> ({serverDef(s.homeServer).kind}).
        Dein Account ist mit Server-Sitzung angemeldet (Passwort nur als Hash; Download-Version lokal).
        <b> Stufe 15:</b> Freunde, Gilden, Gruppen-Anmeldungen, Markt, Chat und Rangliste sind im
        Reiter <b>„🌐 Echt online“</b> echt. Die anderen Reiter zeigen weiterhin ehrlich
        <b> simulierte</b> Mitspieler, bis der Dedicated Server die Welt in Echtzeit synchronisiert.
      </div>
      <div className="mt-3 rounded-lg border border-[#ff8a50]/50 bg-black/30 px-3 py-2.5 text-sm leading-relaxed text-[#cfe0d4]">
        <div className="game-font font-bold text-[#ffb74d]">
          🔥 Firebase (Projekt {FIREBASE_PROJECT_ID}):{" "}
          {fb.status === "verbunden" ? "verbunden" : fb.status === "nicht-aktiviert" ? "noch nicht aktiviert" : fb.status === "nicht-erreichbar" ? "nicht erreichbar" : fb.status === "passwort-abweichend" ? "Passwort weicht ab" : "wird beim Login verbunden"}
        </div>
        <p className="mt-1 text-[13px]">
          {fb.detail || "Beim Einloggen wird dein Account mit denselben Daten bei Firebase Authentication angelegt/angemeldet."}{" "}
          Über Firebase laufen als Spiegel: Account (Authentication), Profil, Charakter-Spielstand,
          Präsenz/Position und Chat in Firestore; Freunde, Gilden, Markt und Berufshaus-Besitz
          kannst du unten nach Firestore spiegeln. Autoritativ bleibt der Auralis-Server
          (atomare Käufe, Besitz und Rechte), bis Firestore-Regeln eingerichtet sind.
          Echtzeit-Kampf und Besucher im Haus brauchen weiterhin den Dedicated Server.
          Ist Firebase nicht erreichbar, läuft alles wie bisher über Server bzw. lokal.
        </p>
        <p className="mt-1 text-[13px] text-[#9db3a8]">
          Einmalig in der Firebase-Console: Authentication → E-Mail/Passwort aktivieren und
          Firestore Database erstellen. Empfohlene Regeln: nur angemeldete Nutzer dürfen
          lesen/schreiben (<code>allow read, write: if request.auth != null;</code>).
        </p>
        <button
          type="button"
          disabled={firebaseSyncing}
          className="btn-dark mt-2 min-h-10 rounded-md px-3 text-sm font-bold disabled:opacity-50"
          onClick={() => void syncFirebaseMirrors()}
        >
          {firebaseSyncing ? "Spiegele nach Firestore …" : "🔥 Freunde/Gilden/Markt/Berufshäuser nach Firestore spiegeln"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Online-Bereich wählen">
        {tabBtn("echt", "🌐 Echt online")}
        {tabBtn("finder", "Gruppenfinder (sim.)")}
        {tabBtn("freunde", "Freunde (sim.)")}
        {tabBtn("gilden", "Gilden (sim.)")}
        {tabBtn("server", "Server & Architektur")}
      </div>
      {tab === "echt" && <ServerOnlineSection {...props} />}

      {tab === "finder" && (
        <div className="mt-3">
          <div className="text-sm font-bold text-[#c9a24b]">Deine Rolle</div>
          <div className="mt-1.5 grid grid-cols-3 gap-2" role="group" aria-label="Rolle für den Gruppenfinder">
            {(["Tank", "Heiler", "DPS"] as const).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={role === r}
                className={`${role === r ? "btn-gold" : "btn-dark"} min-h-11 rounded-md text-sm font-bold`}
                onClick={() => setRole(r)}
              >
                {r === "Tank" ? "🛡️ Tank" : r === "Heiler" ? "✚ Heiler" : "⚔️ DPS"}
              </button>
            ))}
          </div>
          {queue && (
            <div className="mt-3 rounded-lg border border-[#c9a24b]/60 bg-black/40 px-3 py-3 text-sm" role="status">
              {!queue.found ? (
                <>
                  <span className="animate-pulse font-bold text-[#a8e6ff]">
                    Suche Gruppe als {role} für {activities.find((a) => a.id === queue.activity)?.name} …
                  </span>
                  <span className="block text-xs text-[#9db3a8]">Warteschlange simuliert – mit dem Backend matcht der Server echte Spieler.</span>
                  <button type="button" className="btn-dark mt-2 min-h-9 rounded-md px-3 text-xs" onClick={() => setQueue(null)}>
                    Suche abbrechen
                  </button>
                </>
              ) : (
                <>
                  <div className="font-bold text-[#a5d6a7]">Gruppe gefunden! (simulierte Mitspieler)</div>
                  <div className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">
                    {queue.activity.startsWith("raid:")
                      ? "2 Tanks (Brann, Sturmbart), 2 Heiler (Liora, Mirabel), 5 DPS – plus du als " + role + "."
                      : "Tank: Brann · Heilerin: Liora · DPS: Kaelith – plus du als " + role + "."}
                  </div>
                  <button
                    type="button"
                    className="btn-gold game-font mt-2.5 min-h-11 w-full rounded-lg text-base"
                    onClick={() => startActivity(queue.activity)}
                  >
                    Jetzt starten
                  </button>
                </>
              )}
            </div>
          )}
          <div className="mt-3 flex flex-col gap-2">
            {activities.map((a) => (
              <div key={a.id} className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="game-font font-bold text-[#e8dcc0]">{a.name}</span>
                  <span className="text-xs text-[#9db3a8]">{a.size} · {a.level}</span>
                </div>
                <div className="mt-1 text-sm leading-snug text-[#cfe0d4]">{a.desc}</div>
                <button
                  type="button"
                  className="btn-dark mt-2 min-h-10 w-full rounded-md text-sm font-bold"
                  onClick={() => setQueue({ activity: a.id, found: false })}
                >
                  Als {role} Gruppe suchen
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "freunde" && (
        <div className="mt-3">
          <div className="text-sm leading-relaxed text-[#cfe0d4]">
            Deine Freunde: <b className="text-[#ffe082]">{s.friends.length}</b> · Aktuelle Gruppe:{" "}
            <b className="text-[#ffe082]">{s.partyMembers.length > 0 ? s.partyMembers.join(", ") : "leer"}</b>{" "}
            (simulierte Spieler, Online-Status simuliert)
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {SIM_PLAYERS.map((player) => {
              const st = onlineStatus(player.name);
              const isFriend = s.friends.includes(player.name);
              const inParty = s.partyMembers.includes(player.name);
              return (
                <div key={player.name} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-bold" style={{ color: FACTIONS[player.faction].color }}>
                      <span
                        className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle"
                        style={{ background: st.online ? "#66bb6a" : "#616161", boxShadow: st.online ? "0 0 7px rgba(102,187,106,0.9)" : "none" }}
                        aria-hidden="true"
                      />
                      {player.name}
                    </span>
                    <span className="text-xs text-[#9db3a8]">
                      {st.label} · Lv. {player.level} · {player.role} · {FACTIONS[player.faction].name}
                    </span>
                  </div>
                  <div className="text-xs text-[#9db3a8]">
                    {st.online ? `Gerade: ${player.activity}` : "Zuletzt gesehen: vor Kurzem"} · simulierter Spieler
                    {isFriend ? " · Freund" : ""}{inParty ? " · in deiner Gruppe" : ""}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
                      onClick={() => {
                        if (isFriend) {
                          s.friends = s.friends.filter((x) => x !== player.name);
                          addToast(`${player.name} von der Freunde-Liste entfernt.`);
                        } else {
                          s.friends.push(player.name);
                          addToast(`${player.name} ist jetzt dein Freund (simulierter Spieler).`, "#a5d6a7");
                        }
                        saveNow();
                        refresh();
                      }}
                    >
                      {isFriend ? "Freund entfernen" : "Als Freund hinzufügen"}
                    </button>
                    <button
                      type="button"
                      disabled={inParty || !st.online}
                      className="btn-dark min-h-9 rounded-md px-2.5 text-xs disabled:opacity-40"
                      onClick={() => {
                        if (s.partyMembers.length >= 4) {
                          addToast("Die Gruppe ist voll (5 Spieler).", "#ef9a9a");
                          return;
                        }
                        s.partyMembers.push(player.name);
                        addToast(`${player.name} (simuliert) ist deiner Gruppe beigetreten!`, "#81d4fa");
                        saveNow();
                        refresh();
                      }}
                    >
                      {inParty ? "In der Gruppe" : st.online ? "In Gruppe einladen" : "Offline"}
                    </button>
                    {inParty && (
                      <button
                        type="button"
                        className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
                        onClick={() => {
                          s.partyMembers = s.partyMembers.filter((x) => x !== player.name);
                          addToast(`${player.name} hat die Gruppe verlassen.`);
                          saveNow();
                          refresh();
                        }}
                      >
                        Aus Gruppe entfernen
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "gilden" && (
        <div className="mt-3">
          <div className="text-sm leading-relaxed text-[#cfe0d4]">
            {s.guild
              ? <>Du bist in <b className="text-[#ffe082]">{s.guildEmblem} {s.guild}</b> ({s.guildRole || "Mitglied"}). Gildenbrowser zeigt simulierte Gilden des Servers {serverDef(s.homeServer).name}.</>
              : <>Du bist in keiner Gilde. Bewirb dich bei einer simulierten Gilde oder gründe deine eigene im Fraktions-Menü.</>}
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {SIM_GUILDS.map((g) => {
              const mine = s.guild === g.name;
              const onlineCount = g.members.filter((m) => onlineStatus(m.name).online).length;
              return (
                <div key={g.name} className="rounded-lg border bg-black/30 p-3" style={{ borderColor: `${g.color}88` }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="game-font font-bold" style={{ color: g.color }}>
                      {g.emblem} {g.name}
                    </span>
                    <span className="text-xs text-[#9db3a8]">
                      {FACTIONS[g.faction].name} · {g.members.length} Mitglieder · {onlineCount} online (simuliert)
                    </span>
                  </div>
                  <div className="mt-1 text-sm leading-snug text-[#cfe0d4]">{g.desc}</div>
                  <div className="mt-1 text-xs text-[#9db3a8]">
                    Anführer: {g.members.find((m) => m.role === "Anführer")?.name ?? "–"} · Rekrutierung: offen (Simulation)
                  </div>
                  <button
                    type="button"
                    disabled={mine}
                    className={`${mine ? "btn-dark" : "btn-gold"} mt-2 min-h-10 w-full rounded-md text-sm font-bold disabled:opacity-50`}
                    onClick={() => {
                      s.guild = g.name;
                      s.guildEmblem = g.emblem;
                      s.guildColor = g.color;
                      s.guildRole = "Mitglied";
                      s.guildMembers = g.members.map((m) => ({ ...m }));
                      addToast(`Du bist ${g.emblem} ${g.name} beigetreten (simulierte Gilde)! Gildenchat: Kanal „Gilde“.`, "#a5d6a7");
                      saveNow();
                      refresh();
                    }}
                  >
                    {mine ? "Deine Gilde" : `Bei ${g.name} bewerben & beitreten`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "server" && (
        <div className="mt-3">
          <div className="game-font font-bold text-[#c9a24b]">Server (Auslastung simuliert)</div>
          <div className="mt-2 flex flex-col gap-2">
            {GAME_SERVERS.map((srv) => {
              const st = serverLoad(srv);
              const mine = srv.id === s.homeServer;
              return (
                <div key={srv.id} className={`rounded-lg border px-3 py-2 ${mine ? "border-[#c9a24b] bg-[#c9a24b]/10" : "border-[#3a4a42] bg-black/30"}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="font-bold">
                      {srv.name} <span className="rounded bg-[#2a3a33] px-1.5 py-0.5 text-[11px] text-[#a8e6ff]">{srv.kind}</span>
                      {mine ? <span className="ml-1.5 text-xs font-bold text-[#ffe082]">Dein Server</span> : null}
                    </span>
                    <span className="text-xs text-[#9db3a8]">
                      {st.label} ({st.load} %){st.queue > 0 ? ` · Warteschlange ${st.queue}` : ""}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/60" aria-hidden="true">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${st.load}%`, background: st.load >= 90 ? "#e53935" : st.load >= 70 ? "#ffb74d" : "#66bb6a" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="game-font mt-5 font-bold text-[#c9a24b]">Architektur & Roadmap zum echten MMORPG</div>
          <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-[#cfe0d4]">
            {[
              ["Client (Browser, Three.js)", "Fertig", "#81c784", "Open World mit 8 Regionen, Kampf mit 14 Waffen, 17 Berufe, Housing, Expeditionen, Raids, Story Kapitel 1–8. Läuft im Browser und als Download-Version."],
              ["Server-Accounts & Datenbank", "Fertig (echt)", "#81c784", "Registrierung/Login mit Prüfung, Passwort nur als gesalzener PBKDF2-Hash, Server-Sitzungen (30 Tage), Charaktere am Account, Passwort ändern, Account löschen (inkl. aller Online-Daten). Download-Version: dieselbe Logik lokal."],
              ["Freunde, Gilden, Gruppen-Anmeldungen", "Fertig (echt)", "#81c784", "Stufe 15: Spielersuche, Freundschaftsanfragen mit Annahme, echter Online-Status (Herzschlag), Gilden gründen/beitreten/verlassen, Gruppenfinder-Anmeldungen mit Rolle und Aktivität – alles serverseitig, andere Accounts sehen es."],
              ["Markt echter Spieler & Rangliste", "Fertig (echt)", "#81c784", "Angebote einstellen/kaufen/zurücknehmen mit atomarem Verkauf (kein Doppelkauf), Auszahlung mit 5 % Gebühr. Rangliste aus echten Charakterdaten (Level, PvP-Wertung, Siege)."],
              ["Chat", "Fertig (echt, asynchron)", "#a5d6a7", "Nachrichten werden serverseitig gespeichert und alle 6 Sekunden abgerufen (Kanäle Allgemein/Stadt/Handel/Fraktion/Gilde/Gruppe/Hilfe, Anti-Spam). Simulierte Mitspieler bleiben als „(simuliert)“ gekennzeichnet. Echtzeit-Chat (WebSocket) kommt mit dem Dedicated Server."],
              ["Andere Spieler in der Welt sehen", "Fertig (echt, per Abruf)", "#a5d6a7", "Stufe 16: Deine Position/Blickrichtung/Aussehen gehen alle 2,5 Sekunden an den Server; andere eingeloggte Spieler erscheinen als Figur mit Name/Level über dem Kopf, auf Minimap (grün) und im Chat. Die Bewegung wird zwischen den Abrufen weich interpoliert. Das ist echtes Multiplayer-Sehen, aber noch kein Echtzeit-Server: Kämpfe/Gegner sieht jeder nur lokal."],
              ["Dedicated Server (autoritativ)", "Nächster großer Schritt", "#ffb74d", "Noch NICHT gebaut: Ein eigener Spielserver (z. B. UE5 Dedicated Server oder Node/Go mit WebSockets), der Bewegung, Kampf, Gegner und Beute für alle Spieler in Echtzeit synchronisiert und entscheidet. Erst dann kämpfst du echt mit/gegen andere Spieler an denselben Gegnern. Aufwand: mehrere Wochen bis Monate Entwicklung + laufender Serverbetrieb."],
              ["Anti-Cheat & Moderation", "Geplant", "#ffb74d", "Server-Autorität (Client meldet nur Eingaben), Plausibilitätsprüfungen (Tempo, Schaden, Teleports, Gold), Chat-Moderation und Meldesystem. Im Browser-Client allein ist kein echter Schutz möglich – ehrlich gesagt."],
              ["UE5-Produktion (Windows .exe)", "Geplant", "#ffb74d", "Unreal Engine 5 mit hochwertigen Assets, Animationen und Sound, Dedicated Server und Launcher. Das ist ein eigenes großes Projekt (Monate), kein Update der Browser-Version. Die Browser-Welt, Systeme und Balance von Stufe 1–16 sind die Vorlage dafür."],
              ["Kosten & Betrieb (ehrlich)", "Hinweis", "#ffe082", "Aktuell läuft alles über die vorhandene Plattform (keine extra Serverkosten). Ein echter MMORPG-Server braucht laufendes Hosting (je nach Spielerzahl grob 20–200 €/Monat für einen kleinen Server, mehr bei Wachstum), dazu Domain, Backups, Monitoring und Zeit für Updates/Support. UE5-Assets (Modelle, Animationen, Sound) kosten zusätzlich Geld oder sehr viel eigene Arbeitszeit."],
              ["Nächste Schritte nach Stufe 18", "Entscheidung", "#a8e6ff", "1) Dedicated-Server-Prototyp mit WebSockets: Bewegung in Echtzeit statt Abruf. 2) Kampf & Gegner serverseitig, Gruppen echt synchronisieren. 3) UE5-Projekt sauber aufsetzen und kompilieren (erst mit Log prüfen). 4) Erst danach: geschlossener Test mit echten Spielern. Reihenfolge und Tempo besprechen wir gemeinsam."],
            ].map(([title, status, color, desc]) => (
              <div key={title} className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bold text-[#e8dcc0]">{title}</span>
                  <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: `${color}33`, color }}>
                    {status}
                  </span>
                </div>
                <div className="mt-1 text-[13px] leading-relaxed">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FactionPanel(props: PanelProps) {
  const { s, engine, addToast, refresh, close, saveNow } = props;
  const [tab, setTab] = useState<"fraktion" | "gilde" | "freunde" | "pvp" | "krieg">("fraktion");
  const [guildName, setGuildName] = useState("");
  const [emblem, setEmblem] = useState("🛡️");
  const [guildColor, setGuildColor] = useState(FACTIONS[s.faction].color);
  const [changeTarget, setChangeTarget] = useState<FactionId | null>(null);
  const rank = factionRank(s);
  const nextRank = FACTION_RANKS[s.factionRankLevel + 1];
  const held = heldRegions(s);
  const today = dayKey();
  const week = weekKey();
  const cooldownLeft = Math.max(0, s.factionChangeCooldownUntil - Date.now());
  const leaderboard = [
    { name: "Sturmbart (simuliert)", score: 1240 },
    { name: "Nyxara (simuliert)", score: 1188 },
    { name: "Kaelith (simuliert)", score: 1095 },
    { name: s.name, score: s.pvpRating, you: true },
    { name: "Elowen (simuliert)", score: 965 },
    { name: "Mirabel (simuliert)", score: 910 },
  ].sort((a, b) => b.score - a.score);


  // ── Stufe 13: Arena-Saison, Turnier, Kopfgeld, Krieg ─────────────────────
  function claimSeasonReward(rankName: string) {
    const def = PVP_SEASON_RANKS.find((r) => r.name === rankName);
    if (!def) return;
    const key = `${pvpSeasonKey()}:${def.name}`;
    if (s.arenaSeasonPoints < def.points || s.pvpSeasonRewardClaimed === key) return;
    s.pvpSeasonRewardClaimed = key;
    s.gold += def.rewardGold;
    s.goldEarned += def.rewardGold;
    s.honorMarks += def.rewardHonor;
    engine.addItem("ehrenmarke", def.rewardHonor);
    if (def.title && !s.titles.includes(def.title)) {
      s.titles.push(def.title);
      if (!s.title) s.title = def.title;
    }
    engine.sound("levelup");
    addToast(`🏆 PvP-Saison ${def.name}: +${def.rewardGold} Gold, +${def.rewardHonor} Ehrenmarken${def.title ? `, Titel „${def.title}“` : ""}!`, "#ffe082");
    saveNow();
    refresh();
  }

  function enterTournament() {
    if (s.gold < 100) {
      addToast(`Turnier-Anmeldung kostet 100 Gold (du hast ${s.gold}).`, "#ef9a9a");
      return;
    }
    s.gold -= 100;
    s.goldSpent += 100;
    s.tournamentWeek = week;
    s.tournamentRound = 1;
    engine.sound("chime");
    addToast("🏆 Zum Duell-Turnier angemeldet! Runde 1/3 (Viertelfinale) – PvP aktivieren und kämpfen. Gegner sind simuliert.", "#ffe082");
    saveNow();
    refresh();
  }

  function acceptBounty(name: string) {
    const def = BOUNTY_TARGETS.find((b) => b.name === name);
    if (!def || s.bounty) return;
    const rivals = (Object.keys(FACTIONS) as FactionId[]).filter((f) => f !== s.faction);
    const faction = FACTIONS[rivals[name.length % rivals.length] ?? "nachtwacht"];
    s.bounty = {
      target: def.name,
      faction: faction.name,
      amount: def.amount,
      regionId: def.regionId,
      endsAt: Date.now() + 2 * 3600 * 1000,
    };
    engine.sound("chime");
    addToast(`💰 Kopfgeld angenommen: ${def.name} [${faction.name}] in ${REGIONS.find((r) => r.id === def.regionId)?.name} – ${def.amount} Gold. Aktiviere PvP und jage ihn (simulierter Rivale)!`, "#ffb74d");
    saveNow();
    refresh();
  }

  function declareWar(regionId: string) {
    const region = REGIONS.find((r) => r.id === regionId);
    if (!region || s.warDeclaration) return;
    if (s.gold < 200 || s.factionTokens < 50) {
      addToast(`Kriegserklärung kostet 200 Gold + ◆ 50 Marken (du hast ${s.gold} Gold, ◆ ${s.factionTokens}).`, "#ef9a9a");
      return;
    }
    s.gold -= 200;
    s.goldSpent += 200;
    s.factionTokens -= 50;
    s.warsDeclared++;
    s.warDeclaration = {
      regionId,
      declaredAt: Date.now(),
      startsAt: Date.now(),
      endsAt: Date.now() + 30 * 60 * 1000,
    };
    engine.sound("thunder");
    addToast(`📜 Krieg erklärt: ${FACTIONS[s.faction].name} greift ${region.name} an! Zeitfenster: 30 Minuten. Führe die Schlacht hier im Krieg-Tab.`, "#ffb74d");
    saveNow();
    refresh();
  }

  function fightDeclaredWar() {
    const decl = s.warDeclaration;
    if (!decl) return;
    if (Date.now() > decl.endsAt) {
      s.warDeclaration = null;
      addToast("Das Kriegs-Zeitfenster ist abgelaufen – erkläre den Krieg erneut.", "#ef9a9a");
      saveNow();
      refresh();
      return;
    }
    if (decl.regionId === "sturmwacht") {
      close();
      engine.startWar();
      return;
    }
    // Schlacht um eine andere Region (simuliert): Einfluss + Festung + Geräte zählen.
    const region = REGIONS.find((r) => r.id === decl.regionId);
    const influence = s.regionInfluence[decl.regionId] ?? { sonnenbund: 20, nachtwacht: 20, sturmklinge: 20 };
    const holder = s.regionControl[decl.regionId] ?? "sonnenbund";
    const myPower = (influence[s.faction] ?? 20) + s.level * 2 + s.fortressLevel * 12
      + Object.values(s.siegeEngines).reduce((a, n) => a + n, 0) * 6;
    const foePower = (influence[holder] ?? 20) + 55 + Math.random() * 35;
    s.warDeclaration = null;
    if (myPower >= foePower) {
      engine.addInfluence(decl.regionId, 45);
      s.siegeWins++;
      s.warSeals += 2;
      engine.grantPvpRewards({ rating: 18, honor: 20, gold: 350, tokens: 110, season: 50 });
      s.factionRep += 90;
      engine.questEvent("pvp", "any");
      engine.sound("levelup");
      addToast(`🏆 Schlacht um ${region?.name} gewonnen! +45 Einfluss, +350 Gold, +20 Ehrenmarken, +2 Kriegssiegel. ${s.regionControl[decl.regionId] === s.faction ? "Die Region gehört jetzt deiner Fraktion!" : "Noch hält der Gegner die Region – weiter Einfluss sammeln!"}`, "#ffe082");
    } else {
      engine.grantPvpRewards({ rating: -8, honor: 6, gold: 0, tokens: 30, season: 12 });
      engine.sound("death");
      addToast(`⚔ Schlacht um ${region?.name} verloren – der Gegner war zu stark (Einfluss ${influence[s.faction] ?? 20} gegen ${influence[holder] ?? 20}). +6 Ehrenmarken Trost. Sammle erst mehr Einfluss über Strategie-Befehle!`, "#ef9a9a");
    }
    saveNow();
    refresh();
  }

  function strategyOrder(regionId: string, kind: "angriff" | "verteidigung" | "spaeher") {
    const region = REGIONS.find((r) => r.id === regionId);
    if (!region) return;
    if (s.factionTokens < 30) {
      addToast(`Strategie-Befehl kostet ◆ 30 Marken (du hast ◆ ${s.factionTokens}). Fraktionsquests und PvP geben Marken.`, "#ef9a9a");
      return;
    }
    s.factionTokens -= 30;
    s.strategyOrdersDone++;
    if (kind === "spaeher") {
      s.factionRep += 25;
      s.factionTokens += 45;
      addToast(`🔭 Späher in ${region.name}: +25 Ruf und ◆ 45 Marken aus erbeuteten Vorräten (simuliert).`, "#a8e6ff");
    } else {
      const amount = kind === "angriff" ? 14 : 18;
      engine.addInfluence(regionId, amount);
      addToast(`${kind === "angriff" ? "⚔ Angriff" : "🛡️ Verteidigung"} in ${region.name}: +${amount} Einfluss für ${FACTIONS[s.faction].name}.${s.regionControl[regionId] === s.faction ? " Die Region gehört deiner Fraktion!" : ""}`, FACTIONS[s.faction].color);
    }
    engine.sound("chime");
    saveNow();
    refresh();
  }

  function buySiegeEngine(id: string) {
    const def = SIEGE_ENGINES.find((e) => e.id === id);
    if (!def) return;
    const owned = s.siegeEngines[id] ?? 0;
    if (owned >= 3) return;
    const material = s.inventory.belagerungsmaterial ?? 0;
    if (s.gold < def.gold || material < def.material) {
      addToast(`${def.name} kostet ${def.gold} Gold + ${def.material}× Belagerungsmaterial (du hast ${s.gold} Gold, ${material}× Material). Material gibt es über Nebenquests und den Endgame-Händler.`, "#ef9a9a");
      return;
    }
    s.gold -= def.gold;
    s.goldSpent += def.gold;
    s.inventory.belagerungsmaterial = material - def.material;
    s.siegeEngines[id] = owned + 1;
    engine.sound("levelup");
    addToast(`${def.icon} ${def.name} gebaut (${owned + 1}/3)! Steht beim nächsten Gebietskrieg sichtbar an der Festung. ${def.effect}`, "#ffe082");
    saveNow();
    refresh();
  }

  function upgradeFortress() {
    const next = FORTRESS_LEVELS[s.fortressLevel + 1];
    if (!next) return;
    if (s.gold < next.gold || s.warSeals < next.seals) {
      addToast(`Ausbau auf ${next.name} kostet ${next.gold} Gold + ${next.seals} Kriegssiegel (du hast ${s.gold} Gold, ${s.warSeals} Siegel). Siegel gibt es aus Gebietskrieg und Außenposten-Rush.`, "#ef9a9a");
      return;
    }
    s.gold -= next.gold;
    s.goldSpent += next.gold;
    s.warSeals -= next.seals;
    s.fortressLevel = next.level;
    if (next.level >= 3 && !s.titles.includes("Hüter der Zitadelle")) {
      s.titles.push("Hüter der Zitadelle");
      if (!s.title) s.title = "Hüter der Zitadelle";
    }
    engine.sound("levelup");
    addToast(`🏰 Festung ausgebaut: ${next.name}! ${next.perk}`, "#ffe082");
    saveNow();
    refresh();
  }

  /** Stufe 10: Gilden-XP vergeben, Rangaufstieg + Titel + Bonus-Gold. */
  function grantGuildXp(amount: number) {
    const before = guildRank(s);
    s.guildXp = (s.guildXp ?? 0) + amount;
    const bonus = guildRankGoldBonus(s);
    if (bonus > 0) {
      s.gold += bonus;
      s.goldEarned += bonus;
    }
    const after = guildRank(s);
    if (after.level > before.level) {
      if (after.level >= 3 && !s.titles.includes(after.name)) {
        s.titles.push(after.name);
        if (!s.title) s.title = after.name;
      }
      engine.sound("levelup");
      addToast(`🏰 Gilden-Rangaufstieg! Du bist jetzt ${after.name}. ${after.perk}`, "#ffe082");
    }
    return bonus;
  }

  function promote() {
    if (!nextRank) return;
    if (s.factionRep < nextRank.repRequired) {
      addToast(`Für ${nextRank.name} brauchst du ${nextRank.repRequired} Ruf (du: ${s.factionRep}). Fraktionsquests, PvP und Dungeons geben Ruf.`, "#ef9a9a");
      return;
    }
    if (s.factionTokens < nextRank.tokenCost) {
      addToast(`Aufstieg zu ${nextRank.name} kostet ${nextRank.tokenCost} Fraktionsmarken (du: ◆ ${s.factionTokens}).`, "#ef9a9a");
      return;
    }
    s.factionTokens -= nextRank.tokenCost;
    s.factionRankLevel = nextRank.level;
    if (nextRank.level >= 5 && !s.titles.includes("Kriegsfürst")) s.titles.push("Kriegsfürst");
    engine.sound("levelup");
    addToast(`🏳️ Rangaufstieg! Du bist jetzt ${nextRank.name} der Fraktion ${FACTIONS[s.faction].name}. ${nextRank.perk}`, FACTIONS[s.faction].color);
    saveNow();
    refresh();
  }

  function changeFaction(target: FactionId) {
    if (cooldownLeft > 0) {
      addToast(`Fraktionswechsel ist noch ${Math.ceil(cooldownLeft / 86400000)} Tag(e) gesperrt.`, "#ef9a9a");
      return;
    }
    if (changeTarget !== target) {
      setChangeTarget(target);
      addToast(`Nochmal tippen, um zu ${FACTIONS[target].name} zu wechseln: Rang wird zurückgesetzt, Ruf halbiert, 7 Tage Abklingzeit.`, "#ffb74d");
      return;
    }
    const old = FACTIONS[s.faction].name;
    const simGuild = SIM_GUILDS.find((g) => g.name === s.guild);
    if (simGuild && simGuild.faction !== target) {
      s.guild = "";
      s.guildRole = "";
      s.guildMembers = [];
      s.guildBankGold = 0;
      s.guildBankItems = {};
    }
    s.faction = target;
    s.factionRankLevel = 0;
    s.factionRep = Math.floor(s.factionRep / 2);
    s.factionChangeCooldownUntil = Date.now() + 7 * 24 * 3600 * 1000;
    setChangeTarget(null);
    engine.refreshAppearance();
    engine.sound("levelup");
    addToast(`Du hast ${old} verlassen und dich ${FACTIONS[target].name} angeschlossen. Nächster Wechsel in 7 Tagen möglich.`, FACTIONS[target].color);
    saveNow();
    refresh();
  }

  function buyShopItem(itemId: string) {
    const item = FACTION_SHOP.find((x) => x.id === itemId);
    if (!item) return;
    // Stufe 47 (Rainer): Fraktionsladen nur bei Heroldin Sia in Grauwacht.
    if (Math.hypot(s.pos.x - 0, s.pos.z - 60 * WORLD_SCALE) > 22) {
      addToast("ℹ️ Fraktionsladen nur bei Fraktionsheroldin Sia am Marktplatz von Grauwacht – im Menü nur Info.", "#ffb74d");
      return;
    }
    if (s.factionRankLevel < item.rankRequired) {
      addToast(`„${item.name}“ braucht Rang ${FACTION_RANKS[item.rankRequired]?.name}. Steige zuerst im Rang auf.`, "#ef9a9a");
      return;
    }
    const discount = s.regionControl.grauwacht === s.faction ? 0.9 : 1;
    const cost = Math.ceil(item.cost * discount);
    if (s.factionTokens < cost) {
      addToast(`„${item.name}“ kostet ◆ ${cost} Fraktionsmarken (du: ◆ ${s.factionTokens}).`, "#ef9a9a");
      return;
    }
    s.factionTokens -= cost;
    if (item.item) engine.addItem(item.item, item.itemCount ?? 1);
    let gearText = "";
    if (item.gearQuality !== undefined) {
      const gear = rollGear(s.level, item.gearQuality + s.factionRankLevel * 0.04);
      gear.name = `${FACTIONS[s.faction].name}-${SLOT_NAMES[gear.slot]}`;
      s.gear.push(gear);
      noteExpertise(s, gear);
      gearText = `: ${gear.name} (AW ${gear.score}, ${RARITY[gear.rarity]?.name})`;
    }
    engine.sound("pickup");
    addToast(`Fraktionsladen: ${item.name}${gearText} für ◆ ${cost} Marken${discount < 1 ? " (10 % Gebiets-Rabatt)" : ""}.`, "#ffb74d");
    saveNow();
    refresh();
  }

  function foundGuild() {
    const name = guildName.trim();
    if (name.length < 3) {
      addToast("Gildenname braucht mindestens 3 Zeichen.", "#ef9a9a");
      return;
    }
    if (s.gold < 200) {
      addToast("Gildengründung kostet 200 Gold.", "#ef9a9a");
      return;
    }
    s.gold -= 200;
    s.goldSpent += 200;
    s.guild = name;
    s.guildEmblem = emblem;
    s.guildColor = guildColor;
    s.guildRole = "Anführer";
    s.guildMembers = [
      { name: "Kaelith", role: "Offizier", level: 18, simulated: true, activity: "Frostmark" },
      { name: "Mirabel", role: "Mitglied", level: 16, simulated: true, activity: "Grauwacht" },
      { name: "Liora", role: "Mitglied", level: 20, simulated: true, activity: "Grauwacht" },
      { name: "Dornfels", role: "Mitglied", level: 15, simulated: true, activity: "Eisenzähne" },
    ];
    s.guildBankGold = 0;
    s.guildBankItems = {};
    s.guildHallLevel = 0;
    s.guildBankRule = "alle";
    s.guildBanner = "streifen";
    s.guildColor2 = "#e8dcc0";
    engine.sound("levelup");
    addToast(`🏰 Gilde „${name}“ ${emblem} gegründet! Du bist Anführer. Mitglieder sind simuliert, bis das Server-Backend echte Spieler bringt.`, "#ffe082");
    saveNow();
    refresh();
  }

  function joinGuild(guildNameToJoin: string) {
    const def = SIM_GUILDS.find((g) => g.name === guildNameToJoin);
    if (!def) return;
    if (def.faction !== s.faction) {
      addToast(`${def.name} gehört zu ${FACTIONS[def.faction].name}. Wechsle zuerst die Fraktion oder gründe eine eigene Gilde.`, "#ef9a9a");
      return;
    }
    s.guild = def.name;
    s.guildEmblem = def.emblem;
    s.guildColor = def.color;
    s.guildRole = "Mitglied";
    s.guildMembers = def.members.map((m) => ({ ...m }));
    s.guildBankGold = 250;
    s.guildBankItems = { heiltrank: 4, holzbrett: 6 };
    s.guildHallLevel = 0;
    s.guildBankRule = "alle";
    s.guildBanner = "streifen";
    s.guildColor2 = "#e8dcc0";
    engine.sound("levelup");
    addToast(`Willkommen bei ${def.emblem} ${def.name}! Gildenchat über den Kanal „Gilde“ unten links (Mitglieder simuliert).`, "#a5d6a7");
    saveNow();
    refresh();
  }

  function leaveGuild() {
    const name = s.guild;
    s.guild = "";
    s.guildRole = "";
    s.guildMembers = [];
    s.guildBankGold = 0;
    s.guildBankItems = {};
    s.guildHallLevel = 0;
    s.guildBankRule = "alle";
    s.guildBanner = "streifen";
    s.guildColor2 = "#e8dcc0";
    s.guildWarTarget = "";
    s.guildWarScore = 0;
    s.guildWarEnemyScore = 0;
    s.guildWarEndsAt = 0;
    addToast(`Du hast die Gilde „${name}“ verlassen.`);
    saveNow();
    refresh();
  }

  const bankItems = Object.entries(s.guildBankItems).filter(([, n]) => n > 0);
  const depositable = Object.entries(s.inventory).filter(([, n]) => n > 0).slice(0, 14);

  return (
    <div>
      <div className="flex gap-1.5" role="group" aria-label="Fraktion und Gilde Bereich wählen">
        {([
          ["fraktion", "🏳️ Fraktion"],
          ["gilde", "🏰 Gilde"],
          ["freunde", "Freunde & Gruppe"],
          ["pvp", "⚔ PvP"],
          ["krieg", "🏰 Krieg"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            className={`${tab === id ? "btn-gold" : "btn-dark"} min-h-10 flex-1 rounded-md px-1 text-xs font-bold sm:text-sm`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "fraktion" && (
        <div className="mt-3">
          <div className="rounded-lg border bg-black/30 p-3" style={{ borderColor: FACTIONS[s.faction].color }}>
            <div className="game-font text-lg font-bold" style={{ color: FACTIONS[s.faction].color }}>
              {FACTIONS[s.faction].name} · {rank.name}
            </div>
            <div className="text-sm italic text-[#cfe0d4]">„{FACTIONS[s.faction].motto}“ · Hauptstadt: {FACTIONS[s.faction].capital}</div>
            <div className="mt-1 text-sm leading-relaxed text-[#cfe0d4]">{FACTIONS[s.faction].desc}</div>
            <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">{FACTIONS[s.faction].history}</div>
            <div className="mt-2 text-sm font-bold">
              Ruf {s.factionRep} · Marken ◆ {s.factionTokens} · Gehaltene Regionen: {held.length} von {REGIONS.length}
            </div>
            <div className="mt-1 text-xs text-[#9db3a8]">Rang-Bonus: {rank.perk} {FACTIONS[s.faction].bonus}</div>
            {nextRank ? (
              <button type="button" className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold" onClick={promote}>
                Rangaufstieg: {nextRank.name} (Ruf {nextRank.repRequired}, ◆ {nextRank.tokenCost} Marken)
              </button>
            ) : (
              <div className="mt-2 text-sm font-bold text-[#ffe082]">🏆 Höchster Rang erreicht: Kriegsfürst</div>
            )}
            <div className="mt-2 flex flex-wrap gap-1">
              {FACTION_RANKS.map((r) => (
                <span
                  key={r.level}
                  className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                  style={{
                    background: r.level <= s.factionRankLevel ? FACTIONS[s.faction].color : "rgba(0,0,0,0.45)",
                    color: r.level <= s.factionRankLevel ? "#1a1408" : "#9db3a8",
                  }}
                >
                  {r.name}
                </span>
              ))}
            </div>
          </div>

          <div className="game-font mt-5 font-bold text-[#c9a24b]">Gebietskontrolle</div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Einfluss steigt durch Fraktionsquests, PvP-Siege, Außenposten-Rush und Gebietskrieg.
            Wer den höchsten Einfluss hat, hält die Region: +10 % XP dort und täglicher Tribut.
            Auf der Weltkarte (M) siehst du die Halter farbig.
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {REGIONS.map((region) => {
              const holder = s.regionControl[region.id] ?? region.initialHolder;
              const influence = s.regionInfluence[region.id] ?? { sonnenbund: 20, nachtwacht: 20, sturmklinge: 20 };
              const total = Math.max(1, Object.values(influence).reduce((a, b) => a + b, 0));
              return (
                <div key={region.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold">{region.name}</span>
                    <span className="text-sm font-bold" style={{ color: FACTIONS[holder].color }}>
                      {FACTIONS[holder].name}{holder === s.faction ? " (deine Fraktion)" : ""}
                    </span>
                  </div>
                  <div className="mt-1 flex h-3 overflow-hidden rounded-full bg-black/60" aria-label={`Einfluss in ${region.name}`}>
                    {(Object.keys(FACTIONS) as FactionId[]).map((fid) => (
                      <div
                        key={fid}
                        style={{ width: `${((influence[fid] ?? 0) / total) * 100}%`, background: FACTIONS[fid].color }}
                        title={`${FACTIONS[fid].name}: ${influence[fid] ?? 0}`}
                      />
                    ))}
                  </div>
                  <div className="mt-1 text-[11px] text-[#9db3a8]">
                    {(Object.keys(FACTIONS) as FactionId[]).map((fid) => `${FACTIONS[fid].name} ${influence[fid] ?? 0}`).join(" · ")}
                    {" · "}{region.bonus}
                  </div>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            disabled={s.territoryTributeDay === today || held.length === 0}
            className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold disabled:opacity-40"
            onClick={() => {
              const tributFactor = s.fortressLevel >= 3 ? 2 : s.fortressLevel >= 1 ? 1.5 : 1;
              const gold = Math.round(held.length * 40 * tributFactor);
              const tokens = Math.round(held.length * 15 * tributFactor);
              s.gold += gold;
              s.goldEarned += gold;
              s.factionTokens += tokens;
              s.territoryTributeDay = today;
              engine.sound("pickup");
              addToast(`🏳️ Gebiets-Tribut: +${gold} Gold und ◆ ${tokens} Marken für ${held.length} gehaltene Region(en)${tributFactor > 1 ? ` (Festungs-Bonus ×${tributFactor})` : ""}. Morgen wieder verfügbar.`, "#ffe082");
              saveNow();
              refresh();
            }}
          >
            {s.territoryTributeDay === today
              ? "Gebiets-Tribut heute bereits abgeholt"
              : `Gebiets-Tribut abholen (${held.length} Regionen · +${Math.round(held.length * 40 * (s.fortressLevel >= 3 ? 2 : s.fortressLevel >= 1 ? 1.5 : 1))} Gold, ◆ ${Math.round(held.length * 15 * (s.fortressLevel >= 3 ? 2 : s.fortressLevel >= 1 ? 1.5 : 1))}${s.fortressLevel >= 1 ? " inkl. Festungs-Bonus" : ""})`}
          </button>

          <div className="game-font mt-5 font-bold text-[#c9a24b]">Fraktionsquests (täglich, wiederholbar)</div>
          <div className="mt-2 flex flex-col gap-2">
            {FACTION_QUESTS.map((def) => (
              <ObjectiveCard
                key={def.id}
                def={def}
                state={objectiveState(s.factionQuestProgress, def, today)}
                accent={FACTIONS[s.faction].color}
                onClaim={() =>
                  claimObjective(props, def, s.factionQuestProgress, today, "Fraktionsquest", () => {
                    s.factionQuestsDone++;
                  })
                }
              />
            ))}
          </div>

          <div className="game-font mt-5 font-bold text-[#c9a24b]">Fraktionsladen (◆ {s.factionTokens} Marken)</div>
          <div className="text-xs text-[#9db3a8]">
            {s.regionControl.grauwacht === s.faction
              ? "Deine Fraktion hält Grauwacht: 10 % Rabatt im Fraktionsladen."
              : "Hält deine Fraktion Grauwacht, gibt es 10 % Rabatt."}
            {" "}Kaufen nur bei Fraktionsheroldin Sia am Marktplatz von Grauwacht.
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {FACTION_SHOP.map((item) => {
              const locked = s.factionRankLevel < item.rankRequired;
              const cost = Math.ceil(item.cost * (s.regionControl.grauwacht === s.faction ? 0.9 : 1));
              return (
                <div key={item.id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2" style={{ opacity: locked ? 0.6 : 1 }}>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold">{locked ? "🔒 " : ""}{item.name}</div>
                    <div className="text-[11px] text-[#9db3a8]">
                      {item.desc} · Rang: {FACTION_RANKS[item.rankRequired]?.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`${item.name} kaufen für ${cost} Fraktionsmarken`}
                    className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold"
                    onClick={() => buyShopItem(item.id)}
                  >
                    ◆ {cost}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="game-font mt-5 font-bold text-[#c9a24b]">Die drei Fraktionen</div>
          <div className="mt-2 flex flex-col gap-2">
            {(Object.keys(FACTIONS) as FactionId[]).map((fid) => {
              const f = FACTIONS[fid];
              const regionsHeld = heldRegions(s, fid).length;
              return (
                <div key={fid} className="rounded-lg border bg-black/30 p-3" style={{ borderColor: fid === s.faction ? f.color : "#3a4a42" }}>
                  <div className="font-bold" style={{ color: f.color }}>{f.name}{fid === s.faction ? " (deine Fraktion)" : ""}</div>
                  <div className="text-xs italic text-[#9db3a8]">„{f.motto}“ · {f.capital} · hält {regionsHeld} Region(en)</div>
                  <div className="mt-1 text-sm leading-relaxed text-[#cfe0d4]">{f.history}</div>
                  {fid !== s.faction && (
                    <button
                      type="button"
                      disabled={cooldownLeft > 0}
                      className="btn-dark mt-2 min-h-10 rounded-md px-3 text-xs font-bold disabled:opacity-40"
                      onClick={() => changeFaction(fid)}
                    >
                      {cooldownLeft > 0
                        ? `Wechsel gesperrt (${Math.ceil(cooldownLeft / 86400000)} Tag(e))`
                        : changeTarget === fid
                          ? `Wirklich zu ${f.name} wechseln? (Rang-Reset, Ruf halbiert)`
                          : `Zu ${f.name} wechseln`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "gilde" && (
        <div className="mt-3">
          {s.guild ? (
            <>
              <div className="rounded-lg border bg-black/30 p-3" style={{ borderColor: s.guildColor }}>
                <div className="game-font text-lg font-bold" style={{ color: s.guildColor }}>
                  {s.guildEmblem} {s.guild}
                </div>
                <div className="text-sm text-[#cfe0d4]">
                  Deine Rolle: <b>{s.guildRole}</b> · Mitglieder: {s.guildMembers.length + 1} ·
                  Gildenbank: {s.guildBankGold} Gold
                </div>
                <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
                  Gildenchat: unten links Kanal „Gilde“ wählen – simulierte Mitglieder antworten
                  (ehrlich gekennzeichnet). Echtes Multiplayer kommt mit dem Server-Backend.
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button type="button" className="btn-gold min-h-11 flex-1 rounded-md px-3 text-sm font-bold"
                    onClick={() => { close(); if (engine.inGuildHall) engine.exitGuildHall(); else engine.enterGuildHall(); refresh(); }}>
                    🏰 {engine.inGuildHall ? "Gildenhalle verlassen" : "Gildenhalle betreten"}
                  </button>
                  <button type="button" className="btn-dark min-h-11 rounded-md px-3 text-xs" onClick={leaveGuild}>
                    Gilde verlassen
                  </button>
                </div>
                <div className="mt-1.5 text-xs text-[#9db3a8]">
                  Begehbare Halle in Grauwacht (Eingang westlich der Stadt): Gildenbank, Trophäenwand,
                  Versammlungstisch und Event-Tafel. Besuche: {s.guildHallVisits} · Gilden-Events abgeschlossen: {s.guildEventsDone}
                </div>
              </div>


              {/* Stufe 12: Gildenbanner, Farben, Hallenausbau */}
              <div className="game-font mt-5 font-bold text-[#c9a24b]">🚩 Gildenbanner & Farben</div>
              <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
                <div className="flex items-center gap-3">
                  <div
                    aria-label={`Banner-Vorschau: ${s.guildEmblem} ${s.guild}, Muster ${GUILD_BANNERS.find((b) => b.id === s.guildBanner)?.name}`}
                    className="relative h-24 w-14 shrink-0 overflow-hidden rounded-b-lg border border-black/60"
                    style={{ background: s.guildColor }}
                  >
                    {s.guildBanner === "streifen" && (
                      <>
                        <div className="absolute left-0 top-[38%] h-[16%] w-full" style={{ background: s.guildColor2 }} />
                        <div className="absolute left-0 top-[78%] h-[8%] w-full" style={{ background: s.guildColor2 }} />
                      </>
                    )}
                    {s.guildBanner === "kreuz" && (
                      <>
                        <div className="absolute left-1/2 top-0 h-full w-[26%] -translate-x-1/2" style={{ background: s.guildColor2 }} />
                        <div className="absolute left-0 top-[30%] h-[13%] w-full" style={{ background: s.guildColor2 }} />
                      </>
                    )}
                    {s.guildBanner === "sonne" && (
                      <>
                        <div className="absolute left-1/2 top-[16%] h-9 w-9 -translate-x-1/2 rounded-full" style={{ background: s.guildColor2 }} />
                        <div className="absolute bottom-[8%] left-0 h-[9%] w-full" style={{ background: s.guildColor2 }} />
                      </>
                    )}
                    {s.guildBanner === "zacken" && (
                      <>
                        <div className="absolute left-0 top-[6%] h-[8%] w-full" style={{ background: s.guildColor2 }} />
                        <div className="absolute bottom-0 left-0 flex w-full justify-between px-0.5">
                          {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="h-0 w-0 border-x-[6px] border-t-[14px] border-x-transparent" style={{ borderTopColor: s.guildColor2 }} />
                          ))}
                        </div>
                      </>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center text-2xl drop-shadow">{s.guildEmblem}</div>
                  </div>
                  <div className="min-w-0 flex-1 text-xs leading-relaxed text-[#cfe0d4]">
                    <b style={{ color: s.guildColor }}>{s.guildEmblem} {s.guild}</b>
                    <br />
                    Muster: {GUILD_BANNERS.find((b) => b.id === s.guildBanner)?.name} ·
                    Hauptfarbe und zweite Farbe bestimmen Banner und Halle.
                    {(s.guildRole === "Anführer" || s.guildRole === "Offizier")
                      ? " Als Anführer/Offizier kannst du sie ändern."
                      : " Ändern dürfen Anführer und Offiziere."}
                  </div>
                </div>
                {(s.guildRole === "Anführer" || s.guildRole === "Offizier") && (
                  <>
                    <div className="mt-2.5 text-xs font-bold text-[#9db3a8]">Banner-Muster</div>
                    <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Banner-Muster wählen">
                      {GUILD_BANNERS.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          aria-pressed={s.guildBanner === b.id}
                          aria-label={`Banner-Muster ${b.name}: ${b.desc}`}
                          className={`${s.guildBanner === b.id ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-3 text-xs font-bold`}
                          onClick={() => {
                            s.guildBanner = b.id;
                            engine.syncGuildHallVisuals();
                            addToast(`🚩 Gildenbanner: Muster „${b.name}“ – in der Gildenhalle sichtbar.`, "#ffe082");
                            saveNow();
                            refresh();
                          }}
                        >
                          {b.name}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2.5 text-xs font-bold text-[#9db3a8]">Hauptfarbe</div>
                    <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Gilden-Hauptfarbe wählen">
                      {GUILD_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Hauptfarbe ${c}`}
                          aria-pressed={s.guildColor === c}
                          className="h-10 w-10 rounded-md border-2"
                          style={{ background: c, borderColor: s.guildColor === c ? "#ffffff" : "rgba(0,0,0,0.5)" }}
                          onClick={() => {
                            s.guildColor = c;
                            engine.syncGuildHallVisuals();
                            addToast("🚩 Gilden-Hauptfarbe geändert – Banner in der Halle aktualisiert.", "#ffe082");
                            saveNow();
                            refresh();
                          }}
                        />
                      ))}
                    </div>
                    <div className="mt-2.5 text-xs font-bold text-[#9db3a8]">Zweite Farbe (Muster)</div>
                    <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Zweite Gildenfarbe wählen">
                      {[...GUILD_COLORS, "#e8dcc0", "#14100c"].map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Zweite Farbe ${c}`}
                          aria-pressed={s.guildColor2 === c}
                          className="h-10 w-10 rounded-md border-2"
                          style={{ background: c, borderColor: s.guildColor2 === c ? "#ffffff" : "rgba(0,0,0,0.5)" }}
                          onClick={() => {
                            s.guildColor2 = c;
                            engine.syncGuildHallVisuals();
                            addToast("🚩 Zweite Gildenfarbe geändert – Banner-Muster in der Halle aktualisiert.", "#ffe082");
                            saveNow();
                            refresh();
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="game-font mt-5 font-bold text-[#c9a24b]">🏰 Gildenhalle ausbauen: {guildHallDef(s).name}</div>
              <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
                <div className="text-xs leading-relaxed text-[#cfe0d4]">
                  Aktuelle Stufe {s.guildHallLevel}/3 – {guildHallDef(s).desc}
                  Neue Räume erscheinen sichtbar in der begehbaren Gildenhalle.
                  Ausbau wird aus der Gildenbank bezahlt (Bank: {s.guildBankGold} Gold).
                </div>
                {GUILD_HALL_LEVELS.filter((h) => h.level > (s.guildHallLevel ?? 0)).slice(0, 1).map((next) => (
                  <div key={next.level} className="mt-2">
                    <div className="text-xs text-[#9db3a8]">
                      Nächster Raum: <b className="text-[#ffe082]">{next.name}</b> – {next.desc}
                      <br />
                      Kosten: {next.gold} Gold aus der Gildenbank
                      {Object.entries(next.needs).map(([item, n]) => (
                        <span key={item} style={{ color: (s.inventory[item] ?? 0) >= n ? "#a5d6a7" : "#ef9a9a" }}>
                          {" "}· {n}× {ITEMS[item]?.icon} {ITEMS[item]?.name} ({s.inventory[item] ?? 0}/{n} im Inventar)
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-label={`Gildenhalle ausbauen: ${next.name}`}
                      className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold"
                      onClick={() => {
                        if (s.guildRole !== "Anführer" && s.guildRole !== "Offizier") {
                          addToast("Nur Anführer und Offiziere dürfen die Gildenhalle ausbauen.", "#ef9a9a");
                          return;
                        }
                        if (s.guildBankGold < next.gold) {
                          addToast(`Ausbau kostet ${next.gold} Gold aus der Gildenbank – dort liegen nur ${s.guildBankGold}. Zahle Gold ein oder erfülle Gildenziele.`, "#ef9a9a");
                          return;
                        }
                        for (const [item, n] of Object.entries(next.needs)) {
                          if ((s.inventory[item] ?? 0) < n) {
                            addToast(`Dir fehlt ${ITEMS[item]?.name} (${s.inventory[item] ?? 0}/${n}).`, "#ef9a9a");
                            return;
                          }
                        }
                        s.guildBankGold -= next.gold;
                        for (const [item, n] of Object.entries(next.needs)) {
                          s.inventory[item] = (s.inventory[item] ?? 0) - n;
                        }
                        s.guildHallLevel = next.level;
                        engine.syncGuildHallVisuals();
                        engine.sound("levelup");
                        addToast(`🏰 Gildenhalle ausgebaut: ${next.name}! ${next.desc} Betritt die Halle und sieh dir den neuen Raum an.`, "#ffe082");
                        saveNow();
                        refresh();
                      }}
                    >
                      {next.name} bauen ({next.gold} Gold aus Gildenbank + Material)
                    </button>
                  </div>
                ))}
                {(s.guildHallLevel ?? 0) >= 3 && (
                  <div className="mt-1 text-xs font-bold text-[#81c784]">✓ Gildenhalle voll ausgebaut: Werkstatt, Bibliothek und Schatzkammer.</div>
                )}
              </div>

              <div className="game-font mt-5 font-bold text-[#c9a24b]">Mitglieder</div>
              <div className="mt-2 flex flex-col gap-1.5">
                <div className="flex items-center gap-2 rounded-lg border border-[#c9a24b]/60 bg-black/30 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 font-bold">{s.name} (du)</span>
                  <span className="text-xs text-[#ffe082]">{s.guildRole} · Lv. {s.level}</span>
                </div>
                {s.guildMembers.map((m) => (
                  <div key={m.name} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
                    <span className="min-w-0 flex-1">
                      <span className="font-bold">{m.name}</span>
                      <span className="block text-[11px] text-[#9db3a8]">{m.activity} · simuliert</span>
                    </span>
                    <span className="shrink-0 text-xs text-[#cfe0d4]">{m.role} · Lv. {m.level}</span>
                    {(s.guildRole === "Anführer" || s.guildRole === "Offizier") && m.role !== "Anführer" && (
                      <>
                        <button
                          type="button"
                          aria-label={`${m.name} ${m.role === "Mitglied" ? "zum Offizier befördern" : "zum Mitglied degradieren"}`}
                          className="btn-dark min-h-9 shrink-0 rounded-md px-2 text-[11px]"
                          onClick={() => {
                            m.role = m.role === "Mitglied" ? "Offizier" : "Mitglied";
                            addToast(`${m.name} ist jetzt ${m.role} (simuliertes Mitglied).`, "#a5d6a7");
                            saveNow();
                            refresh();
                          }}
                        >
                          {m.role === "Mitglied" ? "↑ Offizier" : "↓ Mitglied"}
                        </button>
                        <button
                          type="button"
                          aria-label={`${m.name} aus der Gilde entfernen`}
                          className="btn-dark min-h-9 shrink-0 rounded-md px-2 text-[11px]"
                          onClick={() => {
                            s.guildMembers = s.guildMembers.filter((x) => x.name !== m.name);
                            addToast(`${m.name} wurde aus der Gilde entfernt (simuliertes Mitglied).`);
                            saveNow();
                            refresh();
                          }}
                        >
                          Entfernen
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>


              {/* Stufe 10: Gildenränge */}
              <div className="game-font mt-5 font-bold text-[#c9a24b]">🏅 Dein Gildenrang</div>
              <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
                {(() => {
                  const gr = guildRank(s);
                  const next = GUILD_RANKS[gr.level + 1];
                  return (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-bold text-[#ffe082]">{gr.name}</span>
                        <span className="text-xs text-[#9db3a8]">
                          {s.guildXp ?? 0} Gilden-XP{next ? ` · nächster Rang ${next.name} ab ${next.xpRequired}` : " · höchster Rang"}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-[#cfe0d4]">{gr.perk}</div>
                      {next && (
                        <div className="mt-1.5">
                          <Bar value={(s.guildXp ?? 0) - gr.xpRequired} max={next.xpRequired - gr.xpRequired}
                            color="#c9a24b" label={`Gilden-XP ${(s.guildXp ?? 0)} von ${next.xpRequired}`} height={11} />
                        </div>
                      )}
                      <div className="mt-2 flex flex-col gap-1">
                        {GUILD_RANKS.map((r) => (
                          <div key={r.level} className={`flex items-baseline justify-between gap-2 rounded px-2 py-1 text-xs ${r.level === gr.level ? "bg-[#c9a24b]/15 font-bold text-[#ffe082]" : "text-[#9db3a8]"}`}>
                            <span>{r.level === gr.level ? "▶ " : ""}{r.name}</span>
                            <span>{r.xpRequired} XP · {r.perk}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 text-[11px] text-[#9db3a8]">
                        Gilden-XP gibt es für Gildenquests (+60) und Gildenhallen-Events (+80).
                        Ab Rang Gildenmitglied gibt es zusätzlich Bonus-Gold bei jeder Belohnung.
                      </div>
                      <div className="mt-2.5 border-t border-[#3a4a42] pt-2.5">
                        <div className="text-xs font-bold text-[#ffe082]">🎁 Gildenrang-Belohnungen</div>
                        <div className="mt-1.5 flex flex-col gap-1.5">
                          {GUILD_RANKS.filter((r) => r.level > 0).map((r) => {
                            const reached = gr.level >= r.level;
                            const claimed = s.guildRankRewardsClaimed.includes(r.level);
                            const rewardGold = [0, 300, 700, 1300, 2200, 4000][r.level] ?? 0;
                            return (
                              <div key={r.level} className="flex items-center gap-2 text-xs">
                                <span className="min-w-0 flex-1" style={{ color: reached ? "#e8dcc0" : "#9db3a8" }}>
                                  {reached ? "🏅" : "🔒"} {r.name}: {rewardGold} Gold
                                  {r.level >= 3 ? " + 10× Umbral-Splitter" : ""}
                                  {r.level >= 4 ? ` + Titel „${r.name}“` : ""}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Gildenrang-Belohnung ${r.name} abholen`}
                                  disabled={!reached || claimed}
                                  className="btn-gold min-h-9 shrink-0 rounded-md px-2.5 text-xs font-bold disabled:opacity-35"
                                  onClick={() => {
                                    s.guildRankRewardsClaimed = [...s.guildRankRewardsClaimed, r.level];
                                    s.gold += rewardGold;
                                    s.goldEarned += rewardGold;
                                    if (r.level >= 3) engine.addItem("umbralsplitter", 10);
                                    if (r.level >= 4 && !s.titles.includes(r.name)) {
                                      s.titles.push(r.name);
                                      if (!s.title) s.title = r.name;
                                    }
                                    engine.sound("levelup");
                                    addToast(`🎁 Gildenrang-Belohnung „${r.name}“ abgeholt: ${rewardGold} Gold${r.level >= 3 ? " + 10× Umbral-Splitter" : ""}${r.level >= 4 ? ` + Titel „${r.name}“` : ""}!`, "#ffe082");
                                    saveNow();
                                    refresh();
                                  }}
                                >
                                  {claimed ? "✓ Abgeholt" : reached ? "Abholen" : `ab ${r.xpRequired} XP`}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="game-font mt-5 font-bold text-[#c9a24b]">Gildenbank & Lager</div>
              {!engine.inGuildHall && (
                <div className="mt-2 rounded-lg border border-[#ffb74d]/50 bg-black/30 px-3 py-2 text-xs leading-relaxed text-[#ffcc80]">
                  ℹ️ <b>Gildenbank nur vor Ort:</b> Ein-/Auszahlen und Gildenlager gehen nur in der
                  Gildenhalle am Tresor – im Menü siehst du nur Bestand und Rechte.
                </div>
              )}
              <div className="mt-2 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
                <div>Bank: <b className="text-[#ffe082]">{s.guildBankGold} Gold</b> · Dein Gold: {s.gold}</div>
                <div className="mt-1.5 text-xs leading-relaxed text-[#9db3a8]">
                  🔐 Bank-Rechte: Abheben darf{" "}
                  <b className="text-[#ffe082]">
                    {s.guildBankRule === "alle" ? "jedes Mitglied (Mitglieder max. 50 Gold)"
                      : s.guildBankRule === "offiziere" ? "nur Offiziere und Anführer"
                      : "nur der Anführer"}
                  </b>.
                  {(s.guildRole === "Anführer" || s.guildRole === "Offizier")
                    ? " Als Anführer/Offizier kannst du die Regel ändern:"
                    : " Ändern dürfen Anführer und Offiziere."}
                </div>
                {(s.guildRole === "Anführer" || s.guildRole === "Offizier") && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Gildenbank-Rechte wählen">
                    {([
                      ["alle", "Alle Mitglieder"],
                      ["offiziere", "Nur Offiziere"],
                      ["anfuehrer", "Nur Anführer"],
                    ] as const).map(([rule, label]) => (
                      <button
                        key={rule}
                        type="button"
                        aria-pressed={s.guildBankRule === rule}
                        className={`${s.guildBankRule === rule ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-3 text-xs font-bold`}
                        onClick={() => {
                          s.guildBankRule = rule;
                          addToast(`🔐 Gildenbank-Rechte: ${label} dürfen abheben.`, "#ffe082");
                          saveNow();
                          refresh();
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                {engine.inGuildHall && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[50, 200].map((amount) => (
                    <button
                      key={`dep-${amount}`}
                      type="button"
                      className="btn-dark min-h-10 rounded-md px-3 text-xs"
                      onClick={() => {
                        if (s.gold < amount) {
                          addToast(`Du hast nur ${s.gold} Gold.`, "#ef9a9a");
                          return;
                        }
                        s.gold -= amount;
                        s.guildBankGold += amount;
                        addToast(`${amount} Gold in die Gildenbank eingezahlt.`, "#a5d6a7");
                        saveNow();
                        refresh();
                      }}
                    >
                      {amount} Gold einzahlen
                    </button>
                  ))}
                  {[50, 200].map((amount) => (
                    <button
                      key={`with-${amount}`}
                      type="button"
                      className="btn-dark min-h-10 rounded-md px-3 text-xs"
                      onClick={() => {
                        if (s.guildBankGold < amount) {
                          addToast(`In der Gildenbank liegen nur ${s.guildBankGold} Gold.`, "#ef9a9a");
                          return;
                        }
                        if (s.guildBankRule === "anfuehrer" && s.guildRole !== "Anführer") {
                          addToast("Bank-Rechte: Nur der Anführer darf Gold abheben.", "#ef9a9a");
                          return;
                        }
                        if (s.guildBankRule === "offiziere" && s.guildRole === "Mitglied") {
                          addToast("Bank-Rechte: Nur Offiziere und Anführer dürfen Gold abheben.", "#ef9a9a");
                          return;
                        }
                        if (s.guildRole === "Mitglied" && amount > 50) {
                          addToast("Mitglieder dürfen höchstens 50 Gold abheben. Offiziere und Anführer dürfen mehr.", "#ef9a9a");
                          return;
                        }
                        s.guildBankGold -= amount;
                        s.gold += amount;
                        addToast(`${amount} Gold aus der Gildenbank abgehoben.`, "#a5d6a7");
                        saveNow();
                        refresh();
                      }}
                    >
                      {amount} Gold abheben
                    </button>
                  ))}
                </div>
                )}
                <div className="mt-3 text-xs font-bold text-[#9db3a8]">Gildenlager (einlagern / auslagern ×1)</div>
                <div className="mt-1 flex flex-col gap-1">
                  {bankItems.length === 0 && <div className="text-xs text-[#9db3a8]">Gildenlager ist leer.</div>}
                  {bankItems.map(([id, n]) => (
                    <div key={id} className="flex items-center gap-2 text-sm">
                      <span className="min-w-0 flex-1">{ITEMS[id]?.icon} {ITEMS[id]?.name ?? id} × {n}</span>
                      {engine.inGuildHall && (
                      <button
                        type="button"
                        aria-label={`${ITEMS[id]?.name ?? id} aus dem Gildenlager auslagern`}
                        className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
                        onClick={() => {
                          if (s.guildBankRule === "anfuehrer" && s.guildRole !== "Anführer") {
                            addToast("Bank-Rechte: Nur der Anführer darf aus dem Gildenlager auslagern.", "#ef9a9a");
                            return;
                          }
                          if (s.guildBankRule === "offiziere" && s.guildRole === "Mitglied") {
                            addToast("Bank-Rechte: Nur Offiziere und Anführer dürfen aus dem Gildenlager auslagern.", "#ef9a9a");
                            return;
                          }
                          s.guildBankItems[id] = n - 1;
                          engine.addItem(id, 1);
                          saveNow();
                          refresh();
                        }}
                      >
                        Auslagern
                      </button>
                      )}
                    </div>
                  ))}
                  {depositable.map(([id, n]) => (
                    <div key={`bag-${id}`} className="flex items-center gap-2 text-sm">
                      <span className="min-w-0 flex-1 text-[#cfe0d4]">{ITEMS[id]?.icon} {ITEMS[id]?.name ?? id} × {n} (Inventar)</span>
                      {engine.inGuildHall && (
                      <button
                        type="button"
                        aria-label={`${ITEMS[id]?.name ?? id} ins Gildenlager einlagern`}
                        className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
                        onClick={() => {
                          s.inventory[id] = n - 1;
                          s.guildBankItems[id] = (s.guildBankItems[id] ?? 0) + 1;
                          saveNow();
                          refresh();
                        }}
                      >
                        Einlagern
                      </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="game-font mt-5 font-bold text-[#c9a24b]">Gildenquests & Ziele (wöchentlich)</div>
              <div className="text-xs text-[#9db3a8]">Abgeschlossene Gildenziel-Belohnungen bisher: {s.guildQuestsDone}. Jede gibt auch Gildenkrieg-Punkte.</div>
              <div className="mt-2 flex flex-col gap-2">
                {GUILD_QUESTS.map((def) => (
                  <ObjectiveCard
                    key={def.id}
                    def={def}
                    state={objectiveState(s.guildQuestProgress, def, week)}
                    accent={s.guildColor}
                    onClaim={() =>
                      claimObjective(props, def, s.guildQuestProgress, week, "Gildenziel", () => {
                        s.guildQuestsDone++;
                        engine.addGuildWarScore(12);
                        const bonus = grantGuildXp(60);
                        if (bonus > 0) addToast(`🏅 Gildenrang-Bonus: +${bonus} Gold.`, "#ffe082");
                        if ((s.guildHallLevel ?? 0) >= 2) {
                          const bibBonus = Math.round(def.gold * 0.1);
                          s.gold += bibBonus;
                          s.goldEarned += bibBonus;
                          addToast(`📚 Bibliothek der Gildenhalle: +${bibBonus} Gold (10 % mehr).`, "#a8e6ff");
                        }
                      })
                    }
                  />
                ))}
              </div>

              <div className="game-font mt-5 font-bold text-[#c9a24b]">🏰 Gildenhallen-Events (wöchentlich)</div>
              <div className="text-xs text-[#9db3a8]">
                Gemeinsame Wochenziele der Halle – Fortschritt zählt automatisch beim Spielen.
                Jede Belohnung gibt zusätzlich {(s.guildHallLevel ?? 0) >= 3 ? "300 Gold (Schatzkammer)" : "150 Gold"} in die Gildenbank.
              </div>
              <div className="mt-2 flex flex-col gap-2">
                {GUILD_HALL_EVENTS.map((def) => (
                  <ObjectiveCard
                    key={def.id}
                    def={def}
                    state={objectiveState(s.guildEventProgress, def, week)}
                    accent="#ffe082"
                    onClaim={() =>
                      claimObjective(props, def, s.guildEventProgress, week, "Gilden-Event", () => {
                        s.guildEventsDone++;
                        s.guildBankGold += (s.guildHallLevel ?? 0) >= 3 ? 300 : 150;
                        engine.addGuildWarScore(15);
                        const bonus = grantGuildXp(80);
                        if (bonus > 0) addToast(`🏅 Gildenrang-Bonus: +${bonus} Gold.`, "#ffe082");
                        engine.syncGuildHallVisuals();
                      })
                    }
                  />
                ))}
              </div>

              <div className="game-font mt-5 font-bold text-[#c9a24b]">Gildenkrieg</div>
              {s.guildWarTarget ? (
                <div className="mt-2 rounded-lg border border-[#b84a32]/70 bg-black/30 p-3 text-sm">
                  <div className="font-bold">⚔ {s.guild} gegen {s.guildWarTarget} (simulierte Gilde)</div>
                  <div className="mt-1">
                    Punktestand: <b className="text-[#a5d6a7]">{s.guildWarScore}</b> : <b className="text-[#ef9a9a]">{s.guildWarEnemyScore}</b> (Ziel 100)
                  </div>
                  <Bar value={s.guildWarScore} max={100} color="#66bb6a" label={`Deine Gilde ${s.guildWarScore} / 100`} height={13} />
                  <div className="mt-1">
                    <Bar value={s.guildWarEnemyScore} max={100} color="#b84a32" label={`Gegner ${s.guildWarEnemyScore} / 100`} height={13} />
                  </div>
                  <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
                    Punkte gibt es für PvP-Siege, Expeditionen, Weltbosse und Gildenziel-Belohnungen.
                    Niederlagen und Tode im PvP geben dem Gegner Punkte. Krieg endet bei 100 Punkten
                    oder nach 3 Tagen (dann entscheidet der Punktestand).
                    {s.guildWarEndsAt > 0 && ` Endet spätestens: ${new Date(s.guildWarEndsAt).toLocaleString("de-DE")}.`}
                  </div>
                  {s.guildWarEndsAt > 0 && Date.now() > s.guildWarEndsAt && (
                    <button
                      type="button"
                      className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold"
                      onClick={() => {
                        engine.finishGuildWar();
                        saveNow();
                        refresh();
                      }}
                    >
                      Krieg auswerten (Zeit abgelaufen)
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-2 flex flex-col gap-2">
                  <div className="text-sm text-[#cfe0d4]">
                    Erkläre einer simulierten Gilde den Krieg. Siege: {s.guildWarWins} · Niederlagen: {s.guildWarLosses}
                  </div>
                  {SIM_GUILDS.filter((g) => g.name !== s.guild).map((g) => (
                    <div key={g.name} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                      <span className="min-w-0 flex-1 text-sm">
                        <b style={{ color: g.color }}>{g.emblem} {g.name}</b>
                        <span className="block text-[11px] text-[#9db3a8]">{FACTIONS[g.faction].name} · {g.members.length} Mitglieder · simuliert</span>
                      </span>
                      <button
                        type="button"
                        className="btn-dark min-h-10 shrink-0 rounded-md px-3 text-xs font-bold"
                        onClick={() => {
                          s.guildWarTarget = g.name;
                          s.guildWarScore = 0;
                          s.guildWarEnemyScore = 0;
                          s.guildWarEndsAt = Date.now() + 3 * 24 * 3600 * 1000;
                          engine.sound("thunder");
                          addToast(`⚔ Gildenkrieg erklärt: ${s.guild} gegen ${g.name} (simuliert)! Sammle 100 Punkte durch PvP, Dungeons und Gildenziele.`, "#ffb74d");
                          saveNow();
                          refresh();
                        }}
                      >
                        Krieg erklären
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="text-sm leading-relaxed text-[#cfe0d4]">
                Gründe deine eigene Gilde mit Name, Wappen und Farbe – oder tritt einer simulierten
                Gilde deiner Fraktion bei. Mitglieder, Chat-Antworten und Gildenkriege sind ehrlich
                simuliert, bis das Server-Backend echte Spieler bringt.
              </div>
              <div className="mt-3 flex flex-col gap-2">
                {SIM_GUILDS.map((g) => (
                  <div key={g.name} className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
                    <div className="font-bold" style={{ color: g.color }}>{g.emblem} {g.name}</div>
                    <div className="text-xs text-[#9db3a8]">{FACTIONS[g.faction].name} · {g.members.length} Mitglieder (simuliert)</div>
                    <div className="mt-1 text-sm text-[#cfe0d4]">{g.desc}</div>
                    <button
                      type="button"
                      className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold"
                      onClick={() => joinGuild(g.name)}
                    >
                      {g.faction === s.faction ? "Beitreten" : `Nur für ${FACTIONS[g.faction].name}`}
                    </button>
                  </div>
                ))}
              </div>
              <div className="game-font mt-5 font-bold text-[#c9a24b]">Eigene Gilde gründen (200 Gold)</div>
              <input
                aria-label="Name deiner neuen Gilde"
                value={guildName}
                maxLength={28}
                onChange={(e) => setGuildName(e.target.value)}
                placeholder="Gildenname …"
                className="mt-2 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/50 px-3 text-sm outline-none focus:border-[#c9a24b]"
              />
              <div className="mt-2 text-xs font-bold text-[#9db3a8]">Wappen wählen</div>
              <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Gildenwappen wählen">
                {GUILD_EMBLEMS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    aria-label={`Wappen ${e}`}
                    aria-pressed={emblem === e}
                    className={`${emblem === e ? "btn-gold" : "btn-dark"} flex h-11 w-11 items-center justify-center rounded-md text-xl`}
                    onClick={() => setEmblem(e)}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <div className="mt-2 text-xs font-bold text-[#9db3a8]">Gildenfarbe wählen</div>
              <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Gildenfarbe wählen">
                {GUILD_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Gildenfarbe ${c}`}
                    aria-pressed={guildColor === c}
                    className="h-11 w-11 rounded-md border-2"
                    style={{ background: c, borderColor: guildColor === c ? "#ffffff" : "rgba(0,0,0,0.5)" }}
                    onClick={() => setGuildColor(c)}
                  />
                ))}
              </div>
              <div className="mt-2 rounded-lg border bg-black/30 px-3 py-2 text-sm" style={{ borderColor: guildColor }}>
                Vorschau: <b style={{ color: guildColor }}>{emblem} {guildName.trim() || "Deine Gilde"}</b>
              </div>
              <button type="button" className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold" onClick={foundGuild}>
                Gilde gründen (200 Gold · du hast {s.gold})
              </button>
            </>
          )}
        </div>
      )}

      {tab === "freunde" && (
        <div className="mt-3">
          <div className="text-sm leading-relaxed text-[#cfe0d4]">
            Freunde und Gruppenmitglieder sind simulierte Spieler (ehrlich gekennzeichnet) – echte
            Freunde kommen mit dem Server-Backend. Lade sie in deine Gruppe ein; im Dungeon begleiten
            dich Tank, Heilerin und DPS.
          </div>
          <div className="game-font mt-4 font-bold text-[#c9a24b]">Deine Gruppe ({s.partyMembers.length + 1} / 5)</div>
          <div className="mt-2 flex flex-col gap-1.5">
            <div className="rounded-lg border border-[#c9a24b]/60 bg-black/30 px-3 py-2 text-sm font-bold">
              {s.name} (du) · Lv. {s.level} · Gruppenleiter
            </div>
            {s.partyMembers.map((name) => (
              <div key={name} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
                <span className="min-w-0 flex-1">{name} <span className="text-[11px] text-[#9db3a8]">(simuliert)</span></span>
                <button
                  type="button"
                  aria-label={`${name} aus der Gruppe entfernen`}
                  className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
                  onClick={() => {
                    s.partyMembers = s.partyMembers.filter((x) => x !== name);
                    addToast(`${name} hat die Gruppe verlassen (simuliert).`);
                    saveNow();
                    refresh();
                  }}
                >
                  Entfernen
                </button>
              </div>
            ))}
            {s.partyMembers.length === 0 && (
              <div className="text-sm text-[#9db3a8]">Noch niemand eingeladen – lade unten Freunde in die Gruppe ein.</div>
            )}
          </div>

          <div className="game-font mt-5 font-bold text-[#c9a24b]">Spieler in Auralis (simuliert)</div>
          <div className="mt-2 flex flex-col gap-2">
            {SIM_PLAYERS.map((player) => {
              const isFriend = s.friends.includes(player.name);
              const inParty = s.partyMembers.includes(player.name);
              const inGuild = s.guildMembers.some((m) => m.name === player.name);
              return (
                <div key={player.name} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold" style={{ color: FACTIONS[player.faction].color }}>{player.name}</span>
                    <span className="text-xs text-[#9db3a8]">Lv. {player.level} · {player.role} · {FACTIONS[player.faction].name}</span>
                  </div>
                  <div className="text-xs text-[#9db3a8]">Gerade: {player.activity} · simulierter Spieler{isFriend ? " · Freund" : ""}{inGuild ? " · Gildenmitglied" : ""}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
                      onClick={() => {
                        if (isFriend) {
                          s.friends = s.friends.filter((x) => x !== player.name);
                          addToast(`${player.name} von der Freunde-Liste entfernt.`);
                        } else {
                          s.friends.push(player.name);
                          addToast(`${player.name} ist jetzt dein Freund (simulierter Spieler).`, "#a5d6a7");
                        }
                        saveNow();
                        refresh();
                      }}
                    >
                      {isFriend ? "Freund entfernen" : "Als Freund hinzufügen"}
                    </button>
                    <button
                      type="button"
                      disabled={inParty}
                      className="btn-dark min-h-9 rounded-md px-2.5 text-xs disabled:opacity-40"
                      onClick={() => {
                        if (s.partyMembers.length >= 4) {
                          addToast("Die Gruppe ist voll (5 Spieler).", "#ef9a9a");
                          return;
                        }
                        s.partyMembers.push(player.name);
                        addToast(`${player.name} (simuliert) ist deiner Gruppe beigetreten! Gruppenchat: Kanal „Gruppe“.`, "#81d4fa");
                        saveNow();
                        refresh();
                      }}
                    >
                      {inParty ? "In der Gruppe" : "In Gruppe einladen"}
                    </button>
                    {s.guild && !inGuild && (s.guildRole === "Anführer" || s.guildRole === "Offizier") && (
                      <button
                        type="button"
                        className="btn-dark min-h-9 rounded-md px-2.5 text-xs"
                        onClick={() => {
                          s.guildMembers.push({
                            name: player.name, role: "Mitglied", level: player.level,
                            simulated: true, activity: player.activity,
                          });
                          addToast(`${player.name} (simuliert) ist ${s.guild} beigetreten!`, "#a5d6a7");
                          saveNow();
                          refresh();
                        }}
                      >
                        In Gilde einladen
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "pvp" && (
        <div className="mt-3">
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Gegner und Mitspieler sind simulierte Spieler der anderen Fraktionen – echtes
            Multiplayer-PvP kommt mit dem Server-Backend (Stufe 15). Siege geben Wertung,
            Ehrenmarken, Fraktionsmarken, Gold, Saisonpunkte, Einfluss und Gildenkrieg-Punkte.
            Neu in Stufe 13: Arenen 1v1/3v3/5v5, PvP-Saison, Duell-Turnier und Kopfgelder.
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[
              ["Wertung", `${s.pvpRating}`],
              ["🎖️ Ehrenmarken", `${s.honorMarks}`],
              ["Saisonpunkte", `${s.arenaSeasonPoints}`],
              ["PvP-Siege", `${s.pvpKills}`],
              ["PvP-Tode", `${s.pvpDeaths}`],
              ["Duelle", `${s.duelWins}W / ${s.duelLosses}N`],
              ["Arena", `${ARENA_MODES.reduce((a, m) => a + (s.arenaStats[m.id]?.wins ?? 0), 0)}W / ${ARENA_MODES.reduce((a, m) => a + (s.arenaStats[m.id]?.losses ?? 0), 0)}N`],
              ["Außenposten", `${s.outpostWins}W / ${s.outpostLosses}N`],
              ["Gebietskriege", `${s.warWins} Siege`],
              ["Kopfgelder", `${s.bountiesDone} abgeschlossen`],
              ["Turnier-Titel", `${s.tournamentTitles}`],
              ["🏰 Kriegssiegel", `${s.warSeals}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-[#3a4a42] bg-black/30 px-2 py-2">
                <div className="text-[11px] text-[#9db3a8]">{k}</div>
                <div className="font-bold">{v}</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-col gap-2">
            <button
              type="button"
              aria-pressed={s.pvp}
              className={`${s.pvp ? "btn-gold" : "btn-dark"} min-h-11 rounded-md text-sm`}
              onClick={() => {
                engine.setPvpEnabled(!s.pvp);
                saveNow();
                refresh();
              }}
            >
              Offenes PvP {s.pvp ? "aktiv – Rivalen greifen an (tippen zum Deaktivieren)" : "aktivieren"}
            </button>
          </div>

          {/* Stufe 13: Arenen */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">⚔ Arenen von Grauwacht (simuliert)</div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Teamkampf mit Countdown: Besiege alle Rivalen – fällst du unter 20 % Leben, verlierst du.
            Mitspieler (Tank/Heilerin/DPS) und Gegner sind simuliert. PvP muss aktiv sein.
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {ARENA_MODES.map((mode) => {
              const st = s.arenaStats[mode.id] ?? { wins: 0, losses: 0 };
              return (
                <div key={mode.id} className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="game-font font-bold text-[#ffe082]">{mode.name}</span>
                    <span className="text-xs text-[#9db3a8]">Bilanz: {st.wins}W / {st.losses}N</span>
                  </div>
                  <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{mode.desc}</div>
                  <div className="mt-1 text-xs text-[#9db3a8]">
                    Sieg: +{mode.rating} Wertung · +{mode.honor} Ehrenmarken · +{mode.gold} Gold · ◆ {mode.tokens} Marken · +{mode.seasonPoints} Saisonpunkte
                  </div>
                  <button
                    type="button"
                    className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold"
                    onClick={() => {
                      if (!s.pvp) {
                        addToast("Aktiviere zuerst PvP für die Arena.", "#ef9a9a");
                        return;
                      }
                      close();
                      engine.startArena(mode.id);
                    }}
                  >
                    {mode.name} betreten
                  </button>
                </div>
              );
            })}
            <button type="button" className="btn-dark min-h-10 rounded-md text-sm" onClick={() => engine.forfeitArena()}>
              Laufenden Arena-Kampf aufgeben
            </button>
          </div>

          {/* Stufe 13: PvP-Saison */}
          <div className="game-font mt-5 flex items-center gap-2 font-bold text-[#c9a24b]">
            <Trophy size={16} /> PvP-Saison {pvpSeasonKey()} · {s.arenaSeasonPoints} Punkte
            {pvpSeasonRank(s.arenaSeasonPoints) ? ` · Rang: ${pvpSeasonRank(s.arenaSeasonPoints)!.name}` : ""}
          </div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Saisonpunkte gibt es für Arena, Duelle, Außenposten-Rush, Gebietskrieg und Kopfgelder.
            Die Saison wechselt monatlich – hole deine Rangbelohnung vorher ab.
          </div>
          <div className="mt-2 flex flex-col gap-1.5">
            {PVP_SEASON_RANKS.map((r) => {
              const reached = s.arenaSeasonPoints >= r.points;
              const claimed = s.pvpSeasonRewardClaimed === `${pvpSeasonKey()}:${r.name}`;
              return (
                <div key={r.name} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold" style={{ color: reached ? "#ffe082" : "#9db3a8" }}>
                      {reached ? "✓ " : ""}{r.name} · ab {r.points} Punkten
                    </div>
                    <div className="text-[11px] text-[#9db3a8]">
                      Belohnung: {r.rewardGold} Gold · {r.rewardHonor} Ehrenmarken{r.title ? ` · Titel „${r.title}“` : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!reached || claimed}
                    className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold disabled:opacity-40"
                    onClick={() => claimSeasonReward(r.name)}
                  >
                    {claimed ? "Abgeholt" : "Abholen"}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="game-font mt-4 font-bold text-[#c9a24b]">Saison-Rangliste (Punkte, simulierte Spieler)</div>
          <div className="mt-2 flex flex-col gap-1">
            {[
              { name: "Sturmbart (simuliert)", score: 980 },
              { name: "Nyxara (simuliert)", score: 860 },
              { name: s.name, score: s.arenaSeasonPoints, you: true },
              { name: "Kaelith (simuliert)", score: 640 },
              { name: "Elowen (simuliert)", score: 520 },
              { name: "Mirabel (simuliert)", score: 410 },
            ].sort((a, b) => b.score - a.score).map((entry, i) => (
              <div
                key={`${entry.name}-${i}`}
                className="flex justify-between rounded-md px-3 py-1.5 text-sm"
                style={{ background: entry.you ? "rgba(201,162,75,0.18)" : "rgba(0,0,0,0.3)" }}
              >
                <span>{i + 1}. {entry.name}{entry.you ? " (du)" : ""}</span>
                <span className="font-bold">{entry.score}</span>
              </div>
            ))}
          </div>

          {/* Stufe 13: Duell-Turnier */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">🏆 Duell-Turnier der Woche (simuliert)</div>
          <div className="text-sm leading-relaxed text-[#cfe0d4]">
            Drei Runden gegen immer stärkere Rivalen: {TOURNAMENT_ROUNDS.slice(0, 3).join(" → ")}.
            Anmeldung 100 Gold. Turnier-Siege bisher: {s.tournamentWins} · Titel: {s.tournamentTitles}
            {s.tournamentWeek === week && s.tournamentRound >= 1 && s.tournamentRound <= 3
              ? ` · Aktuell: Runde ${s.tournamentRound}/3 (${TOURNAMENT_ROUNDS[s.tournamentRound - 1]})`
              : s.tournamentWeek === week && s.tournamentRound >= 4
                ? " · Diese Woche bereits Champion! 🏆"
                : ""}
          </div>
          {s.tournamentWeek === week && s.tournamentRound >= 1 && s.tournamentRound <= 3 ? (
            <button
              type="button"
              className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold"
              onClick={() => {
                if (!s.pvp) {
                  addToast("Aktiviere zuerst PvP für das Turnier.", "#ef9a9a");
                  return;
                }
                close();
                engine.startArena("1v1", true);
              }}
            >
              🏆 Turnier-Runde {s.tournamentRound}/3 kämpfen ({TOURNAMENT_ROUNDS[s.tournamentRound - 1]})
            </button>
          ) : (
            <button
              type="button"
              disabled={s.tournamentWeek === week && s.tournamentRound >= 4}
              className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold disabled:opacity-40"
              onClick={enterTournament}
            >
              {s.tournamentWeek === week && s.tournamentRound >= 4
                ? "🏆 Diese Woche schon Champion – Montag geht es weiter"
                : `Zum Duell-Turnier anmelden (100 Gold · du hast ${s.gold})`}
            </button>
          )}

          {/* Stufe 13: Kopfgeld */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">💰 Kopfgeld-System (geflaggte Rivalen, simuliert)</div>
          {s.bounty ? (
            <div className="rounded-lg border border-[#c9a24b]/60 bg-black/30 p-3">
              <div className="font-bold text-[#ffe082]">
                Aktives Kopfgeld: {s.bounty.target} [{s.bounty.faction}] · {s.bounty.amount} Gold
              </div>
              <div className="mt-0.5 text-sm text-[#cfe0d4]">
                Region: {REGIONS.find((r) => r.id === s.bounty!.regionId)?.name ?? s.bounty.regionId} ·
                läuft noch bis {new Date(s.bounty.endsAt).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr.
                PvP muss aktiv sein.
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  className="btn-gold min-h-11 flex-1 rounded-md text-sm font-bold"
                  onClick={() => {
                    if (!s.pvp) {
                      addToast("Aktiviere zuerst PvP – Kopfgeld-Ziele sind geflaggte Spieler.", "#ef9a9a");
                      return;
                    }
                    close();
                    engine.startBountyHunt();
                  }}
                >
                  💰 Kopfgeld-Ziel jagen
                </button>
                <button
                  type="button"
                  className="btn-dark min-h-11 flex-1 rounded-md text-sm"
                  onClick={() => {
                    s.bounty = null;
                    addToast("Kopfgeld aufgegeben. Du kannst ein neues annehmen.");
                    saveNow();
                    refresh();
                  }}
                >
                  Kopfgeld aufgeben
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {BOUNTY_TARGETS.map((b) => (
                <div key={b.name} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold">💰 {b.name} · {b.amount} Gold</div>
                    <div className="text-[11px] leading-snug text-[#9db3a8]">
                      {REGIONS.find((r) => r.id === b.regionId)?.name} · {b.desc}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Kopfgeld auf ${b.name} annehmen`}
                    className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold"
                    onClick={() => acceptBounty(b.name)}
                  >
                    Annehmen
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="game-font mt-5 font-bold text-[#c9a24b]">Offenes PvP, Duell & Außenposten-Rush</div>
          <div className="mt-2 flex flex-col gap-2">
            <button
              type="button"
              className="btn-dark min-h-11 rounded-md text-sm"
              onClick={() => {
                if (!s.pvp) {
                  addToast("Aktiviere zuerst PvP, um dich zu duellieren.", "#ef9a9a");
                  return;
                }
                close();
                engine.startDuel();
              }}
            >
              ⚔ Duell herausfordern (Arena von Grauwacht, Countdown)
            </button>
            <button type="button" className="btn-dark min-h-10 rounded-md text-sm" onClick={() => engine.forfeitDuel()}>
              Laufendes Duell aufgeben
            </button>
            <button
              type="button"
              className="btn-dark min-h-11 rounded-md text-sm"
              onClick={() => {
                if (!s.pvp) {
                  addToast("Aktiviere zuerst PvP für den Außenposten-Rush.", "#ef9a9a");
                  return;
                }
                close();
                engine.startOutpostRush();
              }}
            >
              🏰 Außenposten-Rush: 4 Punkte (inkl. Versorgungslager) &amp; 100 Punkte sammeln
            </button>
          </div>
          <div className="game-font mt-5 flex items-center gap-2 font-bold text-[#c9a24b]">
            <Trophy size={16} /> PvP-Rangliste (Wertung, simulierte Spieler)
          </div>
          <div className="mt-2 flex flex-col gap-1">
            {leaderboard.map((entry, i) => (
              <div
                key={`${entry.name}-${i}`}
                className="flex justify-between rounded-md px-3 py-1.5 text-sm"
                style={{ background: entry.you ? "rgba(201,162,75,0.18)" : "rgba(0,0,0,0.3)" }}
              >
                <span>{i + 1}. {entry.name}{entry.you ? " (du)" : ""}</span>
                <span className="font-bold">{entry.score}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "krieg" && (
        <div className="mt-3">
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Gebietskrieg um die Festung Sturmwacht und die Regionen von Auralis. Verteidiger und
            gegnerische Fraktionen sind simuliert – echte Kriege kommen mit dem Server-Backend.
            Neu in Stufe 13: Belagerungsgeräte, Festungs-Upgrades, Kriegserklärungen mit
            Zeitfenster und die Fraktions-Strategiekarte.
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[
              ["Festung", fortressDef(s).name],
              ["Kriegssiege", `${s.siegeWins}`],
              ["🏰 Kriegssiegel", `${s.warSeals}`],
              ["Kriegserklärungen", `${s.warsDeclared}`],
              ["Strategie-Befehle", `${s.strategyOrdersDone}`],
              ["Gehaltene Regionen", `${held.length} / ${REGIONS.length}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-[#3a4a42] bg-black/30 px-2 py-2">
                <div className="text-[11px] text-[#9db3a8]">{k}</div>
                <div className="font-bold">{v}</div>
              </div>
            ))}
          </div>

          {/* Kriegserklärung + Zeitfenster */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">📜 Kriegserklärung & Zeitfenster</div>
          {s.warDeclaration ? (
            <div className="rounded-lg border border-[#b84a32]/70 bg-black/30 p-3">
              <div className="font-bold text-[#ffb74d]">
                Krieg erklärt: {REGIONS.find((r) => r.id === s.warDeclaration!.regionId)?.name}
              </div>
              <div className="mt-0.5 text-sm text-[#cfe0d4]">
                Zeitfenster läuft noch {Math.max(0, Math.ceil((s.warDeclaration.endsAt - Date.now()) / 60000))} Minuten
                (bis {new Date(s.warDeclaration.endsAt).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr).
                {s.warDeclaration.regionId === "sturmwacht"
                  ? " Führe den Gebietskrieg an der Festung – deine Belagerungsgeräte stehen bereit."
                  : " Führe die Schlacht um die Region – Einfluss, Festungsausbau und Geräte zählen."}
              </div>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <button type="button" className="btn-gold min-h-11 flex-1 rounded-md text-sm font-bold" onClick={fightDeclaredWar}>
                  ⚔ Krieg führen: {REGIONS.find((r) => r.id === s.warDeclaration!.regionId)?.name}
                </button>
                <button
                  type="button"
                  className="btn-dark min-h-11 flex-1 rounded-md text-sm"
                  onClick={() => {
                    s.warDeclaration = null;
                    addToast("Kriegserklärung zurückgezogen. Die Fraktionen atmen auf.");
                    saveNow();
                    refresh();
                  }}
                >
                  Krieg absagen
                </button>
              </div>
            </div>
          ) : (
            <div className="text-sm leading-relaxed text-[#cfe0d4]">
              Erkläre einer Region den Krieg (200 Gold + ◆ 50 Marken): Du hast dann ein
              30-Minuten-Zeitfenster, um die Schlacht zu führen. Sieg bringt Einfluss,
              Kriegssiegel, Ehrenmarken und Saisonpunkte.
            </div>
          )}
          <button
            type="button"
            className="btn-dark mt-2 min-h-11 w-full rounded-md text-sm"
            onClick={() => {
              close();
              engine.startWar();
            }}
          >
            🏰 Gebietskrieg ohne Erklärung: Festung Sturmwacht erobern (mit Hauptmann)
          </button>

          {/* Strategiekarte */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">🗺️ Fraktions-Strategiekarte</div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Befehle kosten ◆ 30 Marken: Angriff erhöht deinen Einfluss in der Region,
            Verteidigung stärkt gehaltene Regionen, Späher geben Ruf und Marken zurück.
            Wer den höchsten Einfluss hat, hält die Region (+10 % XP, Tribut).
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {REGIONS.map((region) => {
              const holder = s.regionControl[region.id] ?? region.initialHolder;
              const influence = s.regionInfluence[region.id] ?? { sonnenbund: 20, nachtwacht: 20, sturmklinge: 20 };
              const total = Math.max(1, Object.values(influence).reduce((a, b) => a + b, 0));
              const mine = holder === s.faction;
              return (
                <div key={region.id} className="rounded-lg border bg-black/30 px-3 py-2" style={{ borderColor: mine ? FACTIONS[s.faction].color : "#3a4a42" }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-bold">{region.name}</span>
                    <span className="text-sm font-bold" style={{ color: FACTIONS[holder].color }}>
                      {FACTIONS[holder].name}{mine ? " (deine Fraktion)" : ""}
                    </span>
                  </div>
                  <div className="mt-1 flex h-3 overflow-hidden rounded-full bg-black/60" aria-label={`Einfluss in ${region.name}`}>
                    {(Object.keys(FACTIONS) as FactionId[]).map((fid) => (
                      <div
                        key={fid}
                        style={{ width: `${((influence[fid] ?? 0) / total) * 100}%`, background: FACTIONS[fid].color }}
                        title={`${FACTIONS[fid].name}: ${influence[fid] ?? 0}`}
                      />
                    ))}
                  </div>
                  <div className="mt-1 text-[11px] text-[#9db3a8]">
                    {(Object.keys(FACTIONS) as FactionId[]).map((fid) => `${FACTIONS[fid].name} ${influence[fid] ?? 0}`).join(" · ")}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {!mine && (
                      <button type="button" className="btn-dark min-h-9 rounded-md px-2.5 text-xs font-bold" onClick={() => strategyOrder(region.id, "angriff")}>
                        ⚔ Angriff (◆ 30)
                      </button>
                    )}
                    {mine && (
                      <button type="button" className="btn-dark min-h-9 rounded-md px-2.5 text-xs font-bold" onClick={() => strategyOrder(region.id, "verteidigung")}>
                        🛡️ Verteidigung (◆ 30)
                      </button>
                    )}
                    <button type="button" className="btn-dark min-h-9 rounded-md px-2.5 text-xs font-bold" onClick={() => strategyOrder(region.id, "spaeher")}>
                      🔭 Späher (◆ 30)
                    </button>
                    {!mine && !s.warDeclaration && (
                      <button type="button" className="btn-gold min-h-9 rounded-md px-2.5 text-xs font-bold" onClick={() => declareWar(region.id)}>
                        📜 Krieg erklären (200 Gold + ◆ 50)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Belagerungsgeräte */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">🪨 Belagerungsgeräte</div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Geräte stehen sichtbar an der Festung und wirken im Gebietskrieg.
            Belagerungsmaterial: {s.inventory.belagerungsmaterial ?? 0}× (aus Nebenquests,
            Endgame-Händler und Markt). Maximal 3 je Gerät – jedes weitere verstärkt den Effekt nicht,
            zählt aber als Reserve.
          </div>
          <div className="mt-2 flex flex-col gap-2">
            {SIEGE_ENGINES.map((eng) => {
              const owned = s.siegeEngines[eng.id] ?? 0;
              return (
                <div key={eng.id} className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="game-font font-bold text-[#ffe082]">{eng.icon} {eng.name}</span>
                    <span className="text-xs text-[#9db3a8]">Besitz: {owned} / 3</span>
                  </div>
                  <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{eng.desc}</div>
                  <div className="mt-0.5 text-xs text-[#a5d6a7]">Wirkung: {eng.effect}</div>
                  <button
                    type="button"
                    disabled={owned >= 3}
                    className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold disabled:opacity-40"
                    onClick={() => buySiegeEngine(eng.id)}
                  >
                    {owned >= 3 ? "Maximal ausgebaut" : `${eng.name} bauen (${eng.gold} Gold + ${eng.material}× Belagerungsmaterial)`}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Festungs-Upgrades */}
          <div className="game-font mt-5 font-bold text-[#c9a24b]">🏰 Festung Sturmwacht ausbauen</div>
          <div className="mt-2 flex flex-col gap-2">
            {FORTRESS_LEVELS.map((lvl) => {
              const current = s.fortressLevel === lvl.level;
              const next = s.fortressLevel + 1 === lvl.level;
              return (
                <div key={lvl.level} className="rounded-lg border bg-black/30 p-3" style={{ borderColor: current ? "#c9a24b" : "#3a4a42", opacity: lvl.level < s.fortressLevel ? 0.65 : 1 }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="game-font font-bold text-[#ffe082]">Stufe {lvl.level}: {lvl.name}</span>
                    <span className="text-xs text-[#9db3a8]">{current ? "Aktuell" : lvl.level < s.fortressLevel ? "✓ Gebaut" : ""}</span>
                  </div>
                  <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{lvl.desc}</div>
                  <div className="mt-0.5 text-xs text-[#a5d6a7]">Vorteil: {lvl.perk}</div>
                  {next && (
                    <button type="button" className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold" onClick={upgradeFortress}>
                      Ausbauen auf {lvl.name} ({lvl.gold} Gold + {lvl.seals} Kriegssiegel · du hast {s.gold} Gold, {s.warSeals} Siegel)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}

function EndgamePanel(props: PanelProps) {
  const { s, engine, addToast, refresh, saveNow, close } = props;
  const mutation = currentMutation();
  const season = currentSeasonEvent();
  const week = weekKey();
  const shards = s.inventory.umbralsplitter ?? 0;
  const storyDone = STORY_QUESTS.every((q) => s.storyProgress[q.id]?.claimed);
  const goals: [string, boolean, string][] = [
    ["Hauptgeschichte abschließen (Malachar besiegen)", storyDone, "Bei Seherin Ylva (!) annehmen · Questlog (J) nur Übersicht"],
    ["Levelgrenze 60 erreichen", s.level >= LEVEL_CAP, `Aktuell Level ${s.level}`],
    ["Ausrüstungswert 400 erreichen", gearScore(s) >= 400, `Aktuell AW ${gearScore(s)}`],
    ["Mutierte Expedition abschließen", s.mutatedClears > 0, `${s.mutatedClears}× abgeschlossen`],
    ["Höchsten Fraktionsrang erreichen", s.factionRankLevel >= 5, `Aktuell ${factionRank(s).name}`],
    ["Gildenkrieg gewinnen", s.guildWarWins > 0, `${s.guildWarWins} Siege`],
    ["Alle 6 Expeditionen abschließen", DUNGEONS.every((d) => (s.dungeonClearsById[d.id] ?? 0) > 0), `${DUNGEONS.filter((d) => (s.dungeonClearsById[d.id] ?? 0) > 0).length}/6 Expeditionen`],
    ["Alle Raids abschließen", RAIDS.every((r) => (s.raidClearsById[r.id] ?? 0) > 0), `${RAIDS.filter((r) => (s.raidClearsById[r.id] ?? 0) > 0).length}/${RAIDS.length} Raids`],
    ["Ein Ausrüstungs-Set vervollständigen", GEAR_SETS.some((g) => setProgress(s, g.id).complete), `${GEAR_SETS.filter((g) => setProgress(s, g.id).complete).length}/${GEAR_SETS.length} Sets komplett`],
    ["5 Weltbosse besiegen", s.bossKills >= 5, `${s.bossKills} Weltboss-Siege`],
    ["Mutierte Expedition Stufe 3 abschließen (3 Affixe)", s.highestMutationTier >= 3, `Höchste Stufe: ${s.highestMutationTier || "–"}`],
    ["Legendäre Waffenquest vollenden", s.legendaryQuestsDone > 0, `${s.legendaryQuestsDone}/${LEGENDARY_QUESTS.length} Waffen`],
    ["Festung zur Zitadelle ausbauen", s.fortressLevel >= 3, fortressDef(s).name],
    ["Arena-Saisonrang Gold erreichen", s.arenaSeasonPoints >= 400, `${s.arenaSeasonPoints} Saisonpunkte`],
  ];
  const professionScore = Object.values(s.professions).reduce((a, p) => a + p.level, 0);
  const bestProfession = Object.entries(s.professions).sort((a, b) => b[1].level - a[1].level)[0];
  const leaderboards: { title: string; entries: { name: string; score: number; you?: boolean }[] }[] = [
    {
      title: "⚔ PvP-Wertung",
      entries: [
        { name: "Sturmbart (simuliert)", score: 1240 },
        { name: "Nyxara (simuliert)", score: 1188 },
        { name: s.name, score: s.pvpRating, you: true },
        { name: "Kaelith (simuliert)", score: 1095 },
        { name: "Mirabel (simuliert)", score: 910 },
      ].sort((a, b) => b.score - a.score),
    },
    {
      title: "🔨 Berufe (Summe aller Berufslevel)",
      entries: [
        { name: "Edda (simuliert)", score: 214 },
        { name: "Tobin (simuliert)", score: 187 },
        { name: s.name, score: professionScore, you: true },
        { name: "Mirabel (simuliert)", score: 96 },
        { name: "Fenn (simuliert)", score: 74 },
      ].sort((a, b) => b.score - a.score),
    },
    {
      title: "🏰 Expeditionen (Abschlüsse)",
      entries: [
        { name: "Nyxara (simuliert)", score: 42 },
        { name: "Sturmbart (simuliert)", score: 35 },
        { name: s.name, score: s.dungeonClears, you: true },
        { name: "Kaelith (simuliert)", score: 18 },
        { name: "Liora (simuliert)", score: 12 },
      ].sort((a, b) => b.score - a.score),
    },
  ];

  function upgradeGear(gearId: string) {
    const gear = s.gear.find((g) => g.id === gearId);
    if (!gear) return;
    const lvl = gear.upgradeLevel ?? 0;
    const cap = gearUpgradeCap(gear);
    if (lvl >= cap) {
      addToast(`${gear.name} ist bereits maximal aufgewertet (+${cap}).`, "#ef9a9a");
      return;
    }
    const cost = gearUpgradeCost(gear);
    if (shards < cost) {
      addToast(`Aufwertung kostet ${cost} Umbral-Splitter (du: ${shards}). Quelle: Expeditionen, Weltbosse, mutierte Dungeons, Fraktionsladen.`, "#ef9a9a");
      return;
    }
    s.inventory.umbralsplitter = shards - cost;
    gear.upgradeLevel = lvl + 1;
    gear.score += 8;
    if ((lvl + 1) % 3 === 0) gear.bonus += 1;
    noteExpertise(s, gear);
    engine.sound("levelup");
    addToast(`🌑 ${gear.name} auf +${gear.upgradeLevel} aufgewertet: AW ${gear.score}, +${gear.bonus} ${ATTR_NAMES[gear.attr]}. Neuer Gesamt-AW: ${gearScore(s)}.`, "#ce93d8");
    saveNow();
    refresh();
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {[
          ["Level", `${s.level} / ${LEVEL_CAP}`],
          ["Ausrüstungswert", `${gearScore(s)}`],
          ["Expertise", `${s.expertise}`],
          ["🌑 Umbral-Splitter", `${shards}`],
          ["Mutierte Dungeons", `${s.mutatedClears}`],
          ["Expeditionen", `${s.dungeonClears}`],
          ["Weltboss-Siege", `${s.bossKills}`],
          ["Erfolge", `${s.achievementsClaimed.length} / ${ACHIEVEMENTS.length}`],
          ["🎖️ Ehrenmarken", `${s.honorMarks}`],
          ["🌌 Leerenessenz", `${s.voidEssence}`],
          ["🏰 Kriegssiegel", `${s.warSeals}`],
          ["Mutationsstufe", `${s.highestMutationTier || "–"} / 3`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-[#3a4a42] bg-black/30 px-2 py-2">
            <div className="text-[11px] text-[#9db3a8]">{k}</div>
            <div className="font-bold">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 text-xs leading-relaxed text-[#9db3a8]">
        Expertise ist der höchste Ausrüstungswert, den du je erhalten hast. Umbral-Splitter aus
        Expeditionen (Normal 8 · Schwer 18 · Mutiert 35), Weltbossen (15) und Elitegegnern werten
        seltene Ausrüstung auf: +8 AW pro Stufe, alle 3 Stufen +1 Attribut.
        {bestProfession && ` Bester Beruf: ${PROFESSIONS[bestProfession[0]]} Lv. ${bestProfession[1].level}.`}
      </div>


      {/* Stufe 13: Endgame-Währungen & Expertise-Meilensteine */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🎖️ Endgame-Währungen (Stufe 13)</div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-center">
        {[
          ["🎖️ Ehrenmarken", `${s.honorMarks}`, "Arena, Duell, Rush, Kopfgeld"],
          ["🌌 Leerenessenz", `${s.voidEssence}`, "Mutationen & Raids"],
          ["🏰 Kriegssiegel", `${s.warSeals}`, "Gebietskrieg & Rush"],
        ].map(([k, v, hint]) => (
          <div key={k} className="rounded-lg border border-[#3a4a42] bg-black/30 px-2 py-2">
            <div className="text-[11px] text-[#9db3a8]">{k}</div>
            <div className="font-bold">{v}</div>
            <div className="text-[10px] leading-tight text-[#9db3a8]">{hint}</div>
          </div>
        ))}
      </div>
      <div className="game-font mt-4 font-bold text-[#c9a24b]">⭐ Expertise-Meilensteine (deine Expertise: {s.expertise})</div>
      <div className="mt-2 flex flex-col gap-1.5">
        {EXPERTISE_MILESTONES.map((m) => {
          const reached = s.expertise >= m.expertise;
          const claimed = s.expertiseMilestonesClaimed.includes(m.expertise);
          return (
            <div key={m.expertise} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold" style={{ color: reached ? "#ffe082" : "#9db3a8" }}>
                  {reached ? "✓ " : ""}Expertise {m.expertise}
                </div>
                <div className="text-[11px] text-[#9db3a8]">
                  Belohnung: {m.gold} Gold · {m.shards} Umbral-Splitter{m.title ? ` · Titel „${m.title}“` : ""}
                </div>
              </div>
              <button
                type="button"
                disabled={!reached || claimed}
                className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold disabled:opacity-40"
                onClick={() => {
                  if (s.expertise < m.expertise || s.expertiseMilestonesClaimed.includes(m.expertise)) return;
                  s.expertiseMilestonesClaimed.push(m.expertise);
                  s.gold += m.gold;
                  s.goldEarned += m.gold;
                  engine.addItem("umbralsplitter", m.shards);
                  if (m.title && !s.titles.includes(m.title)) {
                    s.titles.push(m.title);
                    if (!s.title) s.title = m.title;
                  }
                  engine.sound("levelup");
                  addToast(`⭐ Expertise-Meilenstein ${m.expertise}: +${m.gold} Gold, +${m.shards} Umbral-Splitter${m.title ? `, Titel „${m.title}“` : ""}!`, "#ffe082");
                  saveNow();
                  refresh();
                }}
              >
                {claimed ? "Abgeholt" : "Abholen"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Endgame-Ziele</div>
      <div className="mt-2 flex flex-col gap-1.5">
        {goals.map(([label, done, hint]) => (
          <div key={label} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
            <span className={done ? "text-[#81c784]" : "text-[#9db3a8]"}>{done ? "✓" : "○"}</span>
            <span className="min-w-0 flex-1 break-words" style={{ opacity: done ? 0.75 : 1 }}>{label}</span>
            <span className="max-w-[42%] shrink-0 break-words text-right text-xs text-[#9db3a8]">{hint}</span>
          </div>
        ))}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">🌑 Ausrüstung aufwerten (Umbral-Splitter: {shards})</div>
      <div className="mt-2 flex flex-col gap-2">
        {[...s.gear].sort((a, b) => b.score - a.score).slice(0, 14).map((gear) => {
          const lvl = gear.upgradeLevel ?? 0;
          const cap = gearUpgradeCap(gear);
          const cost = gearUpgradeCost(gear);
          const equipped = s.equipped[gear.slot] === gear.id;
          return (
            <div key={gear.id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold" style={{ color: RARITY[gear.rarity]?.color }}>
                  {gear.name}{lvl > 0 ? ` +${lvl}` : ""} <span className="text-[11px] text-[#9db3a8]">({RARITY[gear.rarity]?.name}{equipped ? " · angelegt" : ""})</span>
                </div>
                <div className="text-[11px] text-[#9db3a8]">
                  {SLOT_NAMES[gear.slot]} · AW {gear.score} · +{gear.bonus} {ATTR_NAMES[gear.attr]} · Aufwertung {lvl}/{cap}
                </div>
              </div>
              <button
                type="button"
                aria-label={`${gear.name} mit Umbral-Splittern aufwerten`}
                disabled={lvl >= cap}
                className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold disabled:opacity-40"
                onClick={() => upgradeGear(gear.id)}
              >
                {lvl >= cap ? "MAX" : `🌑 ${cost} → +${lvl + 1}`}
              </button>
            </div>
          );
        })}
        {s.gear.length === 0 && <div className="text-sm text-[#9db3a8]">Keine Ausrüstung – besiege Gegner, schmiede selbst oder kaufe im Fraktionsladen.</div>}
      </div>

      <div className="game-font mt-5 font-bold" style={{ color: mutation.color }}>
        🌀 Mutierte Expeditionen · Wochen-Mutation: {mutation.name}
      </div>
      <div className="text-sm leading-relaxed text-[#cfe0d4]">
        {mutation.desc} Neu in Stufe 13: Wähle die Mutationsstufe – Stufe 1 hat 1 Affix,
        Stufe 2 hat 2, Stufe 3 hat 3 Wochen-Affixe. Höhere Stufe = härtere Gegner, aber
        mehr Gold, Marken, Umbral-Splitter, XP und Leerenessenz. Empfohlen ab Level 14
        und AW 250 – deine Gruppe (simuliert) hilft.
      </div>
      <div className="mt-2 flex gap-1.5" role="group" aria-label="Mutationsstufe wählen">
        {[1, 2, 3].map((tier) => (
          <button
            key={tier}
            type="button"
            aria-pressed={s.mutationTier === tier}
            className={`${s.mutationTier === tier ? "btn-gold" : "btn-dark"} min-h-11 flex-1 rounded-md px-2 text-sm font-bold`}
            onClick={() => {
              s.mutationTier = tier;
              addToast(`🌀 Mutationsstufe ${tier} gewählt: ${mutationAffixes(tier).map((a) => a.name).join(", ")} · Belohnung ×${mutationTierFactor(tier)} · +${tier} Leerenessenz bei Abschluss.`, mutation.color);
              saveNow();
              refresh();
            }}
          >
            Stufe {tier} · {tier} Affix{tier > 1 ? "e" : ""} · ×{mutationTierFactor(tier)}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-col gap-1.5">
        {mutationAffixes(s.mutationTier).map((affix) => (
          <div key={affix.id} className="rounded-lg border bg-black/30 px-3 py-2 text-sm" style={{ borderColor: affix.color }}>
            <span className="font-bold" style={{ color: affix.color }}>Affix: {affix.name}</span>
            <span className="text-[#cfe0d4]"> – {affix.desc}</span>
            <span className="text-xs text-[#9db3a8]"> · von dir gemeistert: {s.mutationAffixClears[affix.id] ?? 0}×</span>
          </div>
        ))}
      </div>
      <div className="mt-1 text-xs text-[#9db3a8]">
        Belohnung Stufe {s.mutationTier}: {Math.round(35 * mutationTierFactor(s.mutationTier))} Umbral-Splitter,
        +{s.mutationTier} Leerenessenz, beste Ausrüstungs-Qualität, viel Gold, Marken und XP.
        Höchste geschaffte Stufe: {s.highestMutationTier || "noch keine"}.
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {DUNGEONS.map((d) => (
          <div key={d.id} className="flex items-center gap-2 rounded-lg border bg-black/30 px-3 py-2" style={{ borderColor: mutation.color }}>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold" style={{ color: d.accent }}>{d.name} · Mutiert</div>
              <div className="text-[11px] text-[#9db3a8]">
                {d.region} · Endboss {d.endBoss} · Mutiert abgeschlossen: {s.mutatedClearsById[d.id] ?? 0}×
              </div>
            </div>
            <button
              type="button"
              className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold"
              onClick={() => {
                close();
                engine.enterDungeon(d.id as DungeonId, "mutiert");
                refresh();
              }}
            >
              Mutiert Stufe {s.mutationTier} betreten
            </button>
          </div>
        ))}
      </div>


      {/* Stufe 9: Wöchentliche Mutationsbelohnung */}
      <div className="mt-3 rounded-lg border bg-black/30 p-3" style={{ borderColor: mutation.color }}>
        <div className="game-font font-bold" style={{ color: mutation.color }}>🎁 Wöchentliche Mutationsbelohnung</div>
        <div className="mt-1 text-sm text-[#cfe0d4]">
          Schließe diese Woche eine mutierte Expedition ab ({mutation.name}) und hole hier
          1200 Gold, 45 Umbral-Splitter und hochwertige Ausrüstung ab.
        </div>
        <button
          type="button"
          disabled={s.mutationClearWeek !== week || s.mutationRewardClaimedWeek === week}
          className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold disabled:opacity-40"
          onClick={() => {
            if (s.mutationClearWeek !== week || s.mutationRewardClaimedWeek === week) return;
            s.mutationRewardClaimedWeek = week;
            s.gold += 1200;
            s.goldEarned += 1200;
            engine.addItem("umbralsplitter", 45);
            const gear = rollGear(s.level, 0.92);
            s.gear.push(gear);
            noteExpertise(s, gear);
            engine.sound("levelup");
            addToast(`🎁 Mutationsbelohnung: +1200 Gold, +45 Umbral-Splitter, ${gear.name} (AW ${gear.score})!`, "#ffe082");
            saveNow();
            refresh();
          }}
        >
          {s.mutationRewardClaimedWeek === week
            ? "✓ Diese Woche bereits abgeholt – Montag gibt es die nächste"
            : s.mutationClearWeek === week
              ? "Mutationsbelohnung abholen"
              : "Noch keine mutierte Expedition diese Woche abgeschlossen"}
        </button>
      </div>

      {/* Stufe 9: Ausrüstungs-Sets vervollständigen */}
      <div className="game-font mt-6 font-bold text-[#c9a24b]">🧩 Ausrüstungs-Sets</div>
      <div className="text-xs leading-relaxed text-[#9db3a8]">
        Fünf Teile je Set (Kopf, Brust, Hände, Beine, Füße). Boni ab 2 und 4 angelegten Teilen.
        Fehlende Teile kannst du gezielt herstellen – Material kommt aus der jeweiligen Quelle.
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {GEAR_SETS.map((set) => {
          const prog = setProgress(s, set.id);
          const owned = s.inventory[set.craftItem] ?? 0;
          const canCraft = !prog.complete && owned >= set.craftCount;
          const rewardClaimed = s.setRewardsClaimed.includes(set.id);
          return (
            <div key={set.id} className="rounded-lg border bg-black/30 p-3" style={{ borderColor: set.color }}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="game-font font-bold" style={{ color: set.color }}>{set.name}-Set</span>
                <span className="text-xs text-[#9db3a8]">{prog.ownedSlots.length}/5 Teile · {prog.equippedPieces} angelegt</span>
              </div>
              <div className="mt-1 text-xs leading-relaxed text-[#cfe0d4]">{set.desc}</div>
              <div className="mt-1 text-xs text-[#9db3a8]">
                Quelle: {set.source}
                {prog.missingSlots.length > 0
                  ? ` · Fehlt: ${prog.missingSlots.map((slot) => SLOT_NAMES[slot]).join(", ")}`
                  : " · Komplett! 🏆"}
              </div>
              <div className="mt-1.5">
                <Bar value={prog.ownedSlots.length} max={5} color={set.color} label={`${prog.ownedSlots.length} / 5 Teile`} height={11} />
              </div>
              {!prog.complete && (
                <button
                  type="button"
                  disabled={!canCraft}
                  className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold disabled:opacity-40"
                  onClick={() => {
                    const slot = prog.missingSlots[0];
                    if (!slot || (s.inventory[set.craftItem] ?? 0) < set.craftCount) return;
                    s.inventory[set.craftItem] = (s.inventory[set.craftItem] ?? 0) - set.craftCount;
                    const gear = rollGear(s.level, 0.72, set.id, slot);
                    s.gear.push(gear);
                    noteExpertise(s, gear);
                    s.crafted++;
                    engine.questEvent("craft", "any", 1);
                    engine.onCrafted(1);
                    engine.sound("levelup");
                    addToast(`🧩 ${gear.name} hergestellt (${SLOT_NAMES[slot]}, AW ${gear.score}) – ${set.name}-Set: ${prog.ownedSlots.length + 1}/5.`, set.color);
                    saveNow();
                    refresh();
                  }}
                >
                  Fehlendes Teil herstellen ({SLOT_NAMES[prog.missingSlots[0]!]}) – {set.craftCount}× {ITEMS[set.craftItem]?.name ?? set.craftItem} (du: {owned})
                </button>
              )}
              {prog.complete && !rewardClaimed && (
                <button
                  type="button"
                  className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold"
                  onClick={() => {
                    s.setRewardsClaimed.push(set.id);
                    s.gold += 1500;
                    s.goldEarned += 1500;
                    engine.addItem("umbralsplitter", 25);
                    const title = `Träger des ${set.name}-Sets`;
                    if (!s.titles.includes(title)) s.titles.push(title);
                    if (!s.title) s.title = title;
                    engine.sound("levelup");
                    addToast(`🏆 ${set.name}-Set komplett! +1500 Gold, +25 Umbral-Splitter, Titel „${title}“.`, "#ffe082");
                    saveNow();
                    refresh();
                  }}
                >
                  🏆 Set-Vervollständigung abholen (1500 Gold, 25 Splitter, Titel)
                </button>
              )}
              {prog.complete && rewardClaimed && (
                <div className="mt-2 text-xs text-[#a5d6a7]">✓ Vervollständigungsbelohnung erhalten.</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Stufe 9: Berufs-Meisterschaften */}
      <div className="game-font mt-6 font-bold text-[#c9a24b]">🎓 Berufs-Meisterschaften</div>
      <div className="text-xs leading-relaxed text-[#9db3a8]">
        Meisterschafts-Stufen bei Berufslevel 10, 25 und 50 – mit Titel, Gold und Umbral-Splittern.
        Angeln zählt über das Angel-Level (200 = Meisterschaft 50). Abgeholt: {s.professionMasteryClaimed.length}
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {Object.keys(PROFESSIONS).map((pid) => {
          const level = professionMasteryLevel(s, pid);
          const next = PROFESSION_MASTERY_LEVELS.find((m) => level < m);
          const claimable = PROFESSION_MASTERY_LEVELS.filter(
            (m) => level >= m && !s.professionMasteryClaimed.includes(`${pid}:${m}`),
          );
          return (
            <div key={pid} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="game-font font-bold">{PROFESSIONS[pid]}</span>
                <span className="text-xs text-[#9db3a8]">
                  Meisterschaft {level}/50{next ? ` · nächste Stufe bei ${next}` : " · Großmeister 🏆"}
                </span>
              </div>
              <div className="mt-1.5">
                <Bar value={level} max={50} color="#c9a24b" label={`${level} / 50`} height={10} />
              </div>
              {claimable.map((m) => {
                const reward = professionMasteryReward(m);
                const title = professionMasteryTitle(pid, m);
                return (
                  <button
                    key={m}
                    type="button"
                    className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold"
                    onClick={() => {
                      s.professionMasteryClaimed.push(`${pid}:${m}`);
                      s.gold += reward.gold;
                      s.goldEarned += reward.gold;
                      engine.addItem("umbralsplitter", reward.shards);
                      if (!s.titles.includes(title)) s.titles.push(title);
                      if (!s.title) s.title = title;
                      engine.sound("levelup");
                      addToast(`🎓 ${title}! +${reward.gold} Gold, +${reward.shards} Umbral-Splitter.`, "#ffe082");
                      saveNow();
                      refresh();
                    }}
                  >
                    Stufe {m} abholen: Titel „{title}“ · {reward.gold} Gold · {reward.shards} Splitter
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Stufe 9: Sammlungen */}
      <div className="game-font mt-6 font-bold text-[#c9a24b]">📚 Sammlungen</div>
      <div className="mt-2 flex flex-col gap-2">
        {[
          {
            id: "fische", icon: "🐟", name: "Fischarten",
            value: Object.keys(s.fishingSpecies).length, max: FISH_SPECIES.length,
            detail: `${s.fishingCatches} Fänge gesamt · Turnier-Bestleistung: ${s.fishingTournamentBest} Punkte · Fehlend: ${FISH_SPECIES.filter((f) => !s.fishingSpecies[f.id]).map((f) => `ab Angel-Lv. ${f.minLevel}`).join(", ") || "keine – alle entdeckt!"}`,
            tiers: [6, 12],
          },
          {
            id: "schaetze", icon: "🗺️", name: "Schatztruhen",
            value: s.treasuresDug.length, max: TREASURE_MAPS.length,
            detail: `Karten gefunden: ${s.treasureMaps.length}/${TREASURE_MAPS.length} · Offen: ${TREASURE_MAPS.filter((t) => !s.treasuresDug.includes(t.id)).map((t) => t.region).join(", ") || "alle geöffnet!"}`,
            tiers: [3, 6],
          },
          {
            id: "aussicht", icon: "🔭", name: "Aussichtspunkte",
            value: s.viewpointsFound.length, max: VIEWPOINTS.length,
            detail: `Noch zu entdecken: ${VIEWPOINTS.filter((v) => !s.viewpointsFound.includes(v.id)).map((v) => v.name).join(", ") || "alle entdeckt!"}`,
            tiers: [4, 8],
          },
          {
            id: "sternensteine", icon: "⭐", name: "Sternensteine",
            value: s.starstonesFound.length, max: STARSTONES.length,
            detail: `Verborgene Hinweise: ${STARSTONES.filter((st) => !s.starstonesFound.includes(st.id)).slice(0, 3).map((st) => st.hint).join(" · ") || "alle gefunden!"}`,
            tiers: [6, 12],
          },
        ].map((col) => (
          <div key={col.id} className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="game-font font-bold">{col.icon} {col.name}</span>
              <span className="text-xs font-bold text-[#ffe082]">{col.value} / {col.max}</span>
            </div>
            <div className="mt-1.5">
              <Bar value={col.value} max={col.max} color="#64b5f6" label={`${col.value} / ${col.max}`} height={11} />
            </div>
            <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">{col.detail}</div>
            {col.tiers.map((tier) => {
              const claimId = `${col.id}-${tier}`;
              const claimed = s.collectionRewardsClaimed.includes(claimId);
              const gold = tier >= col.max ? 2000 : 700;
              const shardsReward = tier >= col.max ? 30 : 10;
              if (claimed) return <div key={tier} className="mt-1.5 text-xs text-[#a5d6a7]">✓ Sammlung {tier}/{col.max}: Belohnung erhalten.</div>;
              return (
                <button
                  key={tier}
                  type="button"
                  disabled={col.value < tier}
                  className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold disabled:opacity-40"
                  onClick={() => {
                    if (col.value < tier || s.collectionRewardsClaimed.includes(claimId)) return;
                    s.collectionRewardsClaimed.push(claimId);
                    s.gold += gold;
                    s.goldEarned += gold;
                    engine.addItem("umbralsplitter", shardsReward);
                    engine.sound("levelup");
                    addToast(`📚 Sammlung ${col.name} ${tier}/${col.max}: +${gold} Gold, +${shardsReward} Umbral-Splitter!`, "#ffe082");
                    saveNow();
                    refresh();
                  }}
                >
                  {col.value >= tier ? `Sammlungsbelohnung ${tier}/${col.max} abholen` : `Belohnung bei ${tier}/${col.max}`} ({gold} Gold, {shardsReward} Splitter)
                </button>
              );
            })}
          </div>
        ))}
      </div>


      {/* Stufe 13: Wöchentliche Raid-Herausforderung */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">👑 Wöchentliche Raid-Herausforderung</div>
      {(() => {
        const challenge = weeklyRaidChallenge();
        const st = objectiveState(s.weeklyChallengeProgress, challenge, week);
        const claimed = s.raidChallengeClaimedWeek === week || st.claimed;
        return (
          <div className="mt-2 rounded-lg border border-[#ba68c8]/60 bg-black/30 p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="game-font font-bold text-[#ce93d8]">{challenge.title}</span>
              <span className="text-xs text-[#9db3a8]">{st.progress} / {challenge.count} · geschafft: {s.raidChallengeClears}×</span>
            </div>
            <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{challenge.desc}</div>
            <div className="mt-1.5">
              <Bar value={st.progress} max={challenge.count} color="#ba68c8" label={`${st.progress} / ${challenge.count}`} height={12} />
            </div>
            <div className="mt-1 text-xs text-[#9db3a8]">
              Belohnung: {rewardText(challenge)} · +2 Leerenessenz · Raid starten im Dungeonfinder (L)
            </div>
            <button
              type="button"
              disabled={st.progress < challenge.count || claimed}
              className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold disabled:opacity-40"
              onClick={() => {
                const cur = objectiveState(s.weeklyChallengeProgress, challenge, week);
                if (cur.progress < challenge.count || s.raidChallengeClaimedWeek === week) return;
                s.raidChallengeClaimedWeek = week;
                s.raidChallengeClears++;
                s.voidEssence += 2;
                grantObjectiveReward(props, challenge, "Raid-Herausforderung");
                addToast("🌌 +2 Leerenessenz für die Raid-Herausforderung!", "#ce93d8");
                saveNow();
                refresh();
              }}
            >
              {claimed
                ? "✓ Diese Woche abgeholt – Montag gibt es die nächste"
                : st.progress >= challenge.count
                  ? "Raid-Herausforderung abholen"
                  : "Noch nicht geschafft – Raid im Dungeonfinder (L) starten"}
            </button>
          </div>
        );
      })()}

      {/* Stufe 13: Legendäre Waffenquests */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">⚔ Legendäre Waffenquests</div>
      <div className="text-xs leading-relaxed text-[#9db3a8]">
        Besondere Waffen mit eigener Quest: Nimm die Quest beim NPC mit ! an, erfülle die Aufgabe
        und gib sie beim selben NPC (?) mit Leerenessenz ab (aus Mutationen und Raids). Hier steht
        nur die Übersicht – Annehmen/Abgeben geht ausschließlich beim NPC. Abgeschlossen: {s.legendaryQuestsDone} / {LEGENDARY_QUESTS.length}
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {LEGENDARY_QUESTS.map((def, idx) => {
          const st = s.legendaryQuestProgress[def.id] ?? { progress: 0, claimed: false, periodKey: "" };
          const isActive = LEGENDARY_QUESTS.findIndex((q) => !s.legendaryQuestProgress[q.id]?.claimed) === idx;
          const accepted = st.periodKey === "accepted";
          const done = st.progress >= def.count;
          return (
            <div key={def.id} className="rounded-lg border bg-black/30 p-3" style={{ borderColor: st.claimed ? "#3a4a42" : "#ffb74d", opacity: !isActive && !st.claimed ? 0.65 : 1 }}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="game-font font-bold text-[#ffb74d]">{def.icon} {def.weaponName}</span>
                <span className="text-xs text-[#9db3a8]">
                  {st.claimed ? "✓ Erhalten" : `Lv. ${def.requiredLevel}+ · ${def.giver}`}
                </span>
              </div>
              <div className="mt-0.5 text-sm leading-snug text-[#cfe0d4]">{def.desc}</div>
              <div className="mt-1.5">
                <Bar value={st.progress} max={def.count} color="#ffb74d" label={`${st.progress} / ${def.count}`} height={12} />
              </div>
              <div className="mt-1 text-xs text-[#9db3a8]">
                Belohnung: {rewardText(def)} · Waffe: {WEAPONS[def.weapon].name} · Vollendung kostet {def.essenceCost} Leerenessenz (du hast {s.voidEssence})
              </div>
              {isActive && !accepted && !st.claimed && (
                <div className="mt-2 rounded-md bg-black/40 px-3 py-2 text-sm font-bold text-[#ffe082]">
                  {s.level < def.requiredLevel
                    ? `Ab Level ${def.requiredLevel} bei ${def.giver} (!) annehmen.`
                    : `❗ Bei ${def.giver} (!) annehmen – mit E ansprechen.`}
                </div>
              )}
              {isActive && accepted && !done && (
                <div className="mt-2 text-xs font-bold text-[#ffb74d]">
                  Aktiv: {st.progress} / {def.count} – Fortschritt zählt automatisch mit.
                </div>
              )}
              {isActive && accepted && done && !st.claimed && (
                <div className="mt-2 rounded-md bg-black/40 px-3 py-2 text-sm font-bold text-[#ffe082]">
                  ❓ Fertig! Zurück zu {def.giver} (?) – dort mit {def.essenceCost} Leerenessenz abgeben
                  (du hast {s.voidEssence}) und {def.weaponName} erhalten.
                </div>
              )}
              {!isActive && !st.claimed && (
                <div className="mt-2 text-xs text-[#9db3a8]">Schließe zuerst die vorherige legendäre Quest ab.</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Stufe 13: Endgame-Händler */}
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🛒 Endgame-Händler</div>
      <div className="text-xs leading-relaxed text-[#9db3a8]">
        Waren gegen Ehrenmarken ({s.honorMarks}), Leerenessenz ({s.voidEssence}) und
        Kriegssiegel ({s.warSeals}). Käufe bisher: {s.endgameVendorPurchases}.
        Kaufen nur bei Seherin Ylva in Grauwacht – im Menü nur Info.
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {ENDGAME_VENDOR.map((item) => {
          const balance = item.currency === "honor" ? s.honorMarks : item.currency === "essence" ? s.voidEssence : s.warSeals;
          const ownedTitle = !!item.title && s.titles.includes(item.title);
          return (
            <div key={item.id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold">{item.icon} {item.name}</div>
                <div className="text-[11px] leading-snug text-[#9db3a8]">{item.desc}</div>
              </div>
              <button
                type="button"
                aria-label={`${item.name} für ${item.cost} ${CURRENCY_NAMES[item.currency]} kaufen`}
                disabled={balance < item.cost || ownedTitle}
                className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold disabled:opacity-40"
                onClick={() => {
                  if (Math.hypot(s.pos.x - -11 * WORLD_SCALE, s.pos.z - 76 * WORLD_SCALE) > 22) {
                    addToast("ℹ️ Endgame-Händler nur bei Seherin Ylva in Grauwacht – im Menü nur Info.", "#ffb74d");
                    return;
                  }
                  const bal = item.currency === "honor" ? s.honorMarks : item.currency === "essence" ? s.voidEssence : s.warSeals;
                  if (bal < item.cost || (item.title && s.titles.includes(item.title))) return;
                  if (item.currency === "honor") {
                    s.honorMarks -= item.cost;
                    s.inventory.ehrenmarke = Math.max(0, (s.inventory.ehrenmarke ?? 0) - item.cost);
                  } else if (item.currency === "essence") s.voidEssence -= item.cost;
                  else s.warSeals -= item.cost;
                  s.endgameVendorPurchases++;
                  if (item.item) engine.addItem(item.item, item.itemCount ?? 1);
                  let gearText = "";
                  if (item.gearQuality !== undefined) {
                    const gear = rollGear(s.level, item.gearQuality);
                    s.gear.push(gear);
                    noteExpertise(s, gear);
                    gearText = ` ${gear.name} (AW ${gear.score}) im Inventar.`;
                  }
                  if (item.title && !s.titles.includes(item.title)) {
                    s.titles.push(item.title);
                    if (!s.title) s.title = item.title;
                  }
                  engine.sound("levelup");
                  addToast(`🛒 Gekauft: ${item.name} für ${item.cost} ${CURRENCY_NAMES[item.currency]}.${gearText}`, "#ffe082");
                  saveNow();
                  refresh();
                }}
              >
                {ownedTitle ? "✓ Titel erhalten" : `${item.cost} ${CURRENCY_NAMES[item.currency]}`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Wöchentliche Herausforderungen</div>
      <div className="text-xs text-[#9db3a8]">Setzen sich jeden Montag zurück. Abgeschlossen bisher: {s.weeklyChallengesDone}</div>
      <div className="mt-2 flex flex-col gap-2">
        {WEEKLY_CHALLENGES.map((def) => (
          <ObjectiveCard
            key={def.id}
            def={def}
            state={objectiveState(s.weeklyChallengeProgress, def, week)}
            accent="#64b5f6"
            onClaim={() =>
              claimObjective(props, def, s.weeklyChallengeProgress, week, "Wochen-Herausforderung", () => {
                s.weeklyChallengesDone++;
              })
            }
          />
        ))}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">{season.name} · {season.region}</div>
      <div className="text-sm leading-relaxed text-[#cfe0d4]">{season.desc}</div>
      <div className="mt-2 flex flex-col gap-2">
        {season.objectives.map((def) => (
          <ObjectiveCard
            key={def.id}
            def={def}
            state={objectiveState(s.seasonProgress, def, seasonKey())}
            accent="#81d4fa"
            onClaim={() => claimObjective(props, def, s.seasonProgress, seasonKey(), season.name)}
          />
        ))}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">🏆 Erfolge & Titel</div>
      {s.titles.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Titel wählen">
          <button
            type="button"
            aria-pressed={!s.title}
            className={`${!s.title ? "btn-gold" : "btn-dark"} min-h-9 rounded-md px-2.5 text-xs font-bold`}
            onClick={() => {
              s.title = "";
              saveNow();
              refresh();
            }}
          >
            Kein Titel
          </button>
          {s.titles.map((title) => (
            <button
              key={title}
              type="button"
              aria-pressed={s.title === title}
              className={`${s.title === title ? "btn-gold" : "btn-dark"} min-h-9 rounded-md px-2.5 text-xs font-bold`}
              onClick={() => {
                s.title = title;
                addToast(`Titel aktiv: ${s.name} · ${title}`, "#ffe082");
                saveNow();
                refresh();
              }}
            >
              {title}
            </button>
          ))}
        </div>
      )}
      <div className="mt-2 flex flex-col gap-2">
        {ACHIEVEMENTS.map((ach) => {
          const value = achievementValue(s, ach.metric);
          const done = value >= ach.target;
          const claimed = s.achievementsClaimed.includes(ach.id);
          return (
            <div key={ach.id} className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2.5" style={{ opacity: claimed ? 0.7 : 1 }}>
              <div className="flex items-baseline justify-between gap-2">
                <div className="game-font font-bold text-[#ffe082]">{claimed ? "✓ " : ""}{ach.name}</div>
                <div className="shrink-0 text-xs text-[#9db3a8]">{Math.min(value, ach.target)} / {ach.target}</div>
              </div>
              <div className="mt-0.5 text-sm text-[#cfe0d4]">{ach.desc}</div>
              <div className="mt-1.5">
                <Bar value={value} max={ach.target} color="#c9a24b" label={`${Math.min(value, ach.target)} / ${ach.target}`} height={11} />
              </div>
              <div className="mt-1 text-xs text-[#9db3a8]">
                Belohnung: {ach.gold} Gold{ach.title ? ` · Titel „${ach.title}“` : ""}
              </div>
              {done && !claimed && (
                <button
                  type="button"
                  className="btn-gold mt-2 min-h-10 w-full rounded-md text-sm font-bold"
                  onClick={() => {
                    s.achievementsClaimed.push(ach.id);
                    s.gold += ach.gold;
                    s.goldEarned += ach.gold;
                    if (ach.title && !s.titles.includes(ach.title)) {
                      s.titles.push(ach.title);
                      if (!s.title) s.title = ach.title;
                    }
                    engine.sound("levelup");
                    props.showReward(`🏆 Erfolg: ${ach.name}`, [
                      { icon: "🪙", name: "Gold", detail: "", color: "#ffd54f", count: ach.gold },
                      ...(ach.title ? [{ icon: "🏆", name: `Titel „${ach.title}“`, detail: "Neu", color: "#ffe082", count: 1 }] : []),
                    ]);
                    saveNow();
                    refresh();
                  }}
                >
                  Erfolg-Belohnung abholen
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Ranglisten (simulierte Spieler)</div>
      <div className="mt-2 flex flex-col gap-3">
        {leaderboards.map((board) => (
          <div key={board.title}>
            <div className="text-sm font-bold text-[#ffe082]">{board.title}</div>
            <div className="mt-1 flex flex-col gap-1">
              {board.entries.map((entry, i) => (
                <div
                  key={`${board.title}-${entry.name}`}
                  className="flex justify-between rounded-md px-3 py-1.5 text-sm"
                  style={{ background: entry.you ? "rgba(201,162,75,0.18)" : "rgba(0,0,0,0.3)" }}
                >
                  <span>{i + 1}. {entry.name}{entry.you ? " (du)" : ""}</span>
                  <span className="font-bold">{entry.score}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function HousePanel({ s, engine, addToast, refresh, saveNow, close }: PanelProps) {
  const inside = engine.isPlayerInHouse();
  const [selectedFurniture, setSelectedFurniture] = useState<string>("moebel_stuhl");
  const [selectedPlaced, setSelectedPlaced] = useState<string | null>(null);
  const active = houseDef(s.activeHouse);
  const comfort = houseComfort(s);
  const trophies = activeTrophies(s);
  const taxDue = s.house && s.houseTaxPaidUntil < Date.now();
  // Stufe 42: Haus & Lager in 4 Stufen (Plätze + Gewicht, Ausbau).
  const stage = houseStageOf(s);
  const stageDef = houseStageDef(stage || 1);
  const nextStage = stage >= 1 && stage < 4 ? houseStageDef(stage + 1) : null;
  const chest = houseChestUsage(s);
  const taxPerWeek = houseTaxPerWeek(s);
  const furnitureSlots = houseFurnitureSlots(s);
  const chestOver = chest.slots > stageDef.slots || chest.weightKg > stageDef.weightKg;
  const furnitureInBag = Object.keys(FURNITURE).filter((id) => (s.inventory[id] ?? 0) > 0);
  // Einrichtungs-Raster: 15 × 11 Felder à 2 m im Innenraum (34 × 26 m)
  const cols = 15;
  const rows = 11;
  const cellX = (col: number) => -14 + col * 2;
  const cellZ = (row: number) => -10 + row * 2;
  const placedAt = (col: number, row: number) =>
    s.placedFurniture.find((f) => f.x === cellX(col) && f.z === cellZ(row));

  function placeAt(col: number, row: number) {
    if (!inside) {
      addToast("Einrichten geht im Haus – betritt zuerst deinen Innenraum.", "#ffe082");
      return;
    }
    const existing = placedAt(col, row);
    if (existing) {
      setSelectedPlaced(existing.id);
      return;
    }
    if (s.placedFurniture.length >= furnitureSlots) {
      addToast(`Dein Haus (Stufe ${stage}/4) hat nur ${furnitureSlots} Einrichtungsplätze. Haus & Lager ausbauen = mehr Platz!`, "#ef9a9a");
      return;
    }
    if ((s.inventory[selectedFurniture] ?? 0) <= 0) {
      addToast(`Kein ${FURNITURE[selectedFurniture]?.name} im Inventar – stelle Möbel per Möbelherstellung her oder kaufe sie am Markt.`, "#ef9a9a");
      return;
    }
    s.inventory[selectedFurniture] = (s.inventory[selectedFurniture] ?? 0) - 1;
    const placed = {
      id: `f${Date.now().toString(36)}${Math.floor(Math.random() * 1e5).toString(36)}`,
      type: selectedFurniture, x: cellX(col), z: cellZ(row), rot: 0,
    };
    s.placedFurniture.push(placed);
    setSelectedPlaced(placed.id);
    engine.gainProfessionXp("moebel", 12);
    engine.syncHouseVisuals();
    engine.sound("pickup");
    addToast(`${FURNITURE[selectedFurniture]?.name} platziert! Komfort jetzt ${houseComfort(s)}.`, "#a5d6a7");
    saveNow();
    refresh();
  }

  const selected = s.placedFurniture.find((f) => f.id === selectedPlaced) ?? null;
  // Stufe 43: Eigenes Haus ganz oben, Markieren + Teleports mit Abklingzeit.
  const nowMs = Date.now();
  const houseCdLeft = Math.max(0, s.houseTeleportAt + 2 * 3600_000 - nowMs);
  const innCdLeft = Math.max(0, s.innTeleportAt + 3600_000 - nowMs);
  const myInn = INNS.find((i) => i.id === s.innRespawn);
  const fmtCd = (ms: number) => {
    const min = Math.ceil(ms / 60000);
    return min >= 60 ? `${Math.floor(min / 60)} Std. ${min % 60} Min.` : `${min} Min.`;
  };
  const teleportBlocked = () => {
    if (engine.inDungeon || engine.inRaid || engine.inGuildHall) {
      addToast("Teleport geht nicht aus Dungeon, Raid oder Gildenhalle – verlasse zuerst die Instanz.", "#ef9a9a");
      return true;
    }
    return false;
  };

  return (
    <div>
      {/* Stufe 43: Dein eigenes Haus – ganz oben */}
      <div className="rounded-xl border-2 border-[#c9a24b] bg-black/40 p-3">
        <div className="game-font text-base font-bold text-[#ffe082]">
          🏠 Dein eigenes Haus{s.house ? `: ${active.name}` : ""}
        </div>
        {s.house ? (
          <>
            <div className="mt-1 text-sm leading-relaxed text-[#cfe0d4]">
              {active.city} · Haus &amp; Lager Stufe {stage}/4 ({stageDef.name} &amp; {stageDef.lagerName}) ·
              Komfort {comfort} · Tür {s.houseOpen ? "offen 🟢" : "geschlossen 🔴"}
              {s.houseMarked ? " · 📍 auf Minimap & Weltkarte markiert" : ""}
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
              <button
                type="button"
                aria-label={s.houseMarked ? "Haus-Markierung auf Minimap und Weltkarte entfernen" : "Haus auf Minimap und Weltkarte markieren"}
                aria-pressed={s.houseMarked}
                className={`${s.houseMarked ? "btn-gold" : "btn-dark"} min-h-11 rounded-md px-2 text-sm font-bold`}
                onClick={() => {
                  s.houseMarked = !s.houseMarked;
                  addToast(s.houseMarked
                    ? `📍 ${active.name} ist jetzt auf Minimap und großer Karte (M) markiert – goldenes 🏠, am Minimap-Rand auch aus der Ferne sichtbar.`
                    : "Haus-Markierung entfernt.", "#ffe082");
                  saveNow(); refresh();
                }}
              >
                {s.houseMarked ? "📍 Markiert ✓" : "📍 Haus markieren"}
              </button>
              <button
                type="button"
                aria-label={houseCdLeft > 0 ? `Zum Haus teleportieren, Abklingzeit noch ${fmtCd(houseCdLeft)}` : `Zu deinem Haus ${active.name} teleportieren, 2 Stunden Abklingzeit`}
                disabled={houseCdLeft > 0}
                className="btn-gold min-h-11 rounded-md px-2 text-sm font-bold disabled:opacity-45"
                onClick={() => {
                  if (teleportBlocked()) return;
                  s.houseTeleportAt = Date.now();
                  engine.teleportTo(engine.houseTeleportTarget(active.id, active.x, active.z).x, engine.houseTeleportTarget(active.id, active.x, active.z).z, `Dein Haus: ${active.name}`);
                  addToast(`🏠 Du bist zu Hause (${active.name}). Nächster Haus-Teleport in 2 Stunden.`, "#a5d6a7");
                  saveNow(); close();
                }}
              >
                {houseCdLeft > 0 ? `⏳ Hinporten (${fmtCd(houseCdLeft)})` : "✨ Zum Haus hinporten"}
              </button>
              <button
                type="button"
                aria-label={!myInn ? "Gasthaus-Teleport: erst Respawn bei einer Wirtin setzen" : innCdLeft > 0 ? `Zum Gasthaus teleportieren, Abklingzeit noch ${fmtCd(innCdLeft)}` : `Zu deinem Gasthaus ${myInn.name} teleportieren, 1 Stunde Abklingzeit`}
                disabled={!myInn || innCdLeft > 0}
                className="btn-dark min-h-11 rounded-md px-2 text-sm font-bold disabled:opacity-45"
                onClick={() => {
                  if (!myInn || teleportBlocked()) return;
                  s.innTeleportAt = Date.now();
                  engine.teleportTo(myInn.x, myInn.z, myInn.name);
                  addToast(`🛏️ Willkommen im ${myInn.name} (${myInn.city})! Nächster Gasthaus-Teleport in 1 Stunde.`, "#a5d6a7");
                  saveNow(); close();
                }}
              >
                {!myInn ? "🛏️ Gasthaus: erst Respawn setzen" : innCdLeft > 0 ? `⏳ Gasthaus (${fmtCd(innCdLeft)})` : `🛏️ Zum Gasthaus (${myInn.city})`}
              </button>
            </div>
            <div className="mt-1.5 text-[11px] leading-relaxed text-[#9db3a8]">
              Haus-Teleport: 2 Stunden Abklingzeit · Gasthaus-Teleport: 1 Stunde
              {myInn ? ` (dein Gasthaus: ${myInn.name}, ${myInn.city})` : " (setze deinen Respawn mit E bei einer Wirtin)"}.
            </div>
          </>
        ) : (
          <>
            <div className="mt-1 text-sm leading-relaxed text-[#cfe0d4]">
              Du hast noch kein eigenes Haus – kaufe eines bei Maklerin Freya im Maklerhaus
              (Marktplatz Grauwacht, mit Besichtigung). Danach steht es hier ganz
              oben mit Markieren auf Minimap/Weltkarte und Haus-Teleport (2 Std. Abklingzeit).
            </div>
            <button
              type="button"
              aria-label={!myInn ? "Gasthaus-Teleport: erst Respawn bei einer Wirtin setzen" : innCdLeft > 0 ? `Zum Gasthaus teleportieren, Abklingzeit noch ${fmtCd(innCdLeft)}` : `Zu deinem Gasthaus ${myInn.name} teleportieren, 1 Stunde Abklingzeit`}
              disabled={!myInn || innCdLeft > 0}
              className="btn-dark mt-2 min-h-11 w-full rounded-md px-2 text-sm font-bold disabled:opacity-45"
              onClick={() => {
                if (!myInn || teleportBlocked()) return;
                s.innTeleportAt = Date.now();
                engine.teleportTo(myInn.x, myInn.z, myInn.name);
                saveNow(); close();
              }}
            >
              {!myInn ? "🛏️ Gasthaus-Teleport: erst Respawn bei einer Wirtin setzen" : innCdLeft > 0 ? `⏳ Gasthaus-Teleport (${fmtCd(innCdLeft)})` : `🛏️ Zum Gasthaus teleportieren (${myInn.city}, 1 Std. Abklingzeit)`}
            </button>
          </>
        )}
      </div>
      <div className="mt-3 text-sm leading-relaxed text-[#cfe0d4]">
        Häuser und Grundstücke in Grauwacht, Salzhafen, Rebenhain und Yumara stehen zum Verkauf.
        <b className="text-[#ffe082]"> Neu: Haus &amp; Lager in 4 Stufen</b> – Haus und eigenes
        Hauslager wachsen zusammen: Stufe 1 kleines Haus mit kleinem Lager (günstig), Stufe 4
        riesiges Meisterhaus mit Meisterlager (Endgame, lange sparen). Das Lager ist durch
        <b className="text-[#ffe082]"> Plätze und Gewicht</b> begrenzt; der Ausbau macht auch
        Innenraum, Anbau, Komfort und Möbelplätze größer und kostet stark steigend Gold.
        Mit <span className="font-bold text-[#ffe082]">E</span> an der Tür öffnest/schließt du sie,
        und mit der festen <span className="font-bold text-[#ffe082]">Taste Z</span> öffnest du
        jederzeit dieses Haus-Menü direkt beim <b className="text-[#ffe082]">Hauslager</b>
        (Ein- und Auslagern geht nur im Haus):
        Nur nach deiner Besucher-Regel dürfen Besucher herein (ehrlich simuliert, später echte Spieler).
      </div>


      {/* Stufe 42: Haus & Lager in 4 Stufen – Übersicht + Ausbau */}
      <div className="game-font mt-4 font-bold text-[#c9a24b]">
        🏠🧰 Haus &amp; Lager in 4 Stufen{s.house ? ` · Du bist Stufe ${stage}/4 (${stageDef.name} & ${stageDef.lagerName})` : ""}
      </div>
      <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
        Haus und Lager werden beide groß, nicht nur das Lager: Jede Stufe gibt mehr
        Lagerplätze (verschiedene Gegenstände) und mehr Lagergewicht, einen größeren
        Innenraum mit Anbau, mehr Komfort und Möbelplätze. Wie beim Pferd gilt:
        je größer, desto teurer – der Preis steigt stark, damit du lange sparen kannst.
        {s.house
          ? ` Dein Lager: ${chest.slots}/${stageDef.slots} Plätze · ${chest.weightKg.toFixed(1)}/${stageDef.weightKg} kg · ${chest.pieces} Stück.`
          : " Hauskauf bei Maklerin Freya im Maklerhaus – größere Häuser starten gleich auf einer höheren Stufe."}
      </div>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {HOUSE_STAGES.map((def) => {
          const isCurrent = s.house && def.stage === stage;
          const isNext = nextStage?.stage === def.stage;
          return (
            <div
              key={def.stage}
              className="rounded-lg border bg-black/30 px-3 py-2.5"
              style={{ borderColor: isCurrent ? "#ffd54f" : isNext ? "#c9a24b" : "#3a4a42" }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-[#ffe082]">
                  Stufe {def.stage}: {def.name}
                </span>
                <span className="shrink-0 text-xs font-bold text-[#9db3a8]">
                  {isCurrent ? "✅ Deine Stufe" : def.stage === 1 ? "ab Hauskauf" : `Ausbau ${def.upgradePrice} Gold`}
                </span>
              </div>
              <div className="mt-0.5 text-xs leading-relaxed text-[#cfe0d4]">{def.desc}</div>
              <div className="mt-1 text-[11px] leading-relaxed text-[#9db3a8]">
                🧰 {def.lagerName}: <b className="text-[#ffe082]">{def.slots} Plätze</b> ·{" "}
                <b className="text-[#ffe082]">{def.weightKg} kg</b> · 🏠 Innenraum {def.sizeLabel} ·
                Komfort +{def.comfortBonus} · Möbel +{def.furnitureBonus}
                {def.taxBonus > 0 ? ` · Steuern +${def.taxBonus}/Woche` : ""}
              </div>
              {isNext && (
                <button
                  type="button"
                  aria-label={`Haus und Lager auf Stufe ${def.stage} ausbauen: ${def.name} und ${def.lagerName} für ${def.upgradePrice} Gold`}
                  className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold"
                  onClick={() => {
                    if (s.gold < def.upgradePrice) {
                      addToast(
                        `Ausbau auf Stufe ${def.stage} (${def.name} & ${def.lagerName}) kostet ${def.upgradePrice} Gold – dir fehlen ${def.upgradePrice - s.gold}. Lange sparen lohnt sich!`,
                        "#ef9a9a",
                      );
                      return;
                    }
                    s.gold -= def.upgradePrice;
                    s.goldSpent += def.upgradePrice;
                    s.houseStage = def.stage;
                    engine.syncHouseVisuals();
                    engine.sound("levelup");
                    addToast(
                      `🏠🧰 Ausbau fertig: Stufe ${def.stage}/4 – ${def.name} & ${def.lagerName}! Innenraum ${def.sizeLabel}, Lager ${def.slots} Plätze und ${def.weightKg} kg. Schau dir den Anbau an deinem Haus an!`,
                      "#ffe082",
                    );
                    saveNow();
                    refresh();
                  }}
                >
                  ⬆️ Haus &amp; Lager ausbauen auf Stufe {def.stage} ({def.upgradePrice} Gold)
                </button>
              )}
              {s.house && def.stage < stage && (
                <div className="mt-1 text-[11px] font-bold text-[#a5d6a7]">Bereits ausgebaut ✓</div>
              )}
            </div>
          );
        })}
      </div>
      {s.house && stage >= 4 && (
        <div className="mt-2 rounded-lg border border-[#ffd54f] bg-black/30 px-3 py-2 text-sm font-bold text-[#ffe082]">
          🏆 Meisterhaus &amp; Meisterlager (Stufe 4/4) – die größte Stufe ist erreicht!
        </div>
      )}

      {/* Stufe 18: Persönliches Berufshaus- und Handwerkssystem */}
      <CraftHouseSection
        s={s}
        engine={engine}
        addToast={addToast}
        saveNow={saveNow}
        refresh={refresh}
        close={close}
        token={readSessionAccount()?.source === "server" ? (readSessionAccount()?.sessionToken ?? "") : ""}
      />

      <div className="game-font mt-4 font-bold text-[#c9a24b]">Häuser & Grundstücke · Dein Gold: {s.gold}</div>
      <div className="mt-2 flex flex-col gap-2">
        {HOUSES.map((house) => {
          const owned = s.ownedHouses.includes(house.id);
          const isActive = owned && s.activeHouse === house.id;
          return (
            <div key={house.id} className="rounded-lg border bg-black/30 px-3 py-2.5" style={{ borderColor: isActive ? "#c9a24b" : "#3a4a42" }}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-[#ffe082]">{house.name}</span>
                <span className="shrink-0 text-xs text-[#9db3a8]">
                  {owned ? (isActive ? "✅ Dein Zuhause" : "Im Besitz") : `${house.price} Gold`}
                </span>
              </div>
              <div className="mt-0.5 text-xs leading-relaxed text-[#cfe0d4]">{house.desc}</div>
              <div className="mt-1 text-[11px] text-[#9db3a8]">
                📍 {house.city} · <b className="text-[#ffe082]">Hausstufe {house.stage}/4</b> ({houseStageDef(house.stage).name}) ·
                Komfort {house.comfort} · {house.furnitureSlots} Möbelplätze · {house.trophySlots} Trophäen-Boni ·
                🧰 {houseStageDef(house.stage).lagerName}: {houseStageDef(house.stage).slots} Plätze · {houseStageDef(house.stage).weightKg} kg ·
                🌱 {house.gardenSlots} Gartenbeete · Steuern {house.taxPerWeek} Gold/Woche
              </div>
              <div className="mt-2 flex gap-1.5">
                {!owned && (
                  <span className="flex min-h-10 flex-1 items-center rounded-md border border-[#ffb74d]/40 px-2.5 text-[11px] font-bold leading-snug text-[#ffcc80]">
                    🏠 Kauf ({house.price} Gold) nur bei Maklerin Freya im Maklerhaus (Marktplatz Grauwacht) – mit Besichtigung & Rücktransport
                  </span>
                )}
                {owned && !isActive && (
                  <button
                    type="button"
                    aria-label={`${house.name} als Zuhause wählen`}
                    className="btn-gold min-h-10 flex-1 rounded-md text-sm font-bold"
                    onClick={() => {
                      s.activeHouse = house.id;
                      engine.syncHouseVisuals();
                      addToast(`${house.name} ist jetzt dein Zuhause (Innenraum, Komfort und Hauslager Stufe ${stage}/4 wechseln mit).`, "#a5d6a7");
                      saveNow();
                      refresh();
                    }}
                  >
                    Als Zuhause wählen
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Vor die Tür von ${house.name} reisen`}
                  className="btn-dark min-h-10 flex-1 rounded-md text-sm"
                  onClick={() => { close(); engine.teleportTo(house.x, house.z, house.name); }}
                >
                  Vor die Tür reisen
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {s.house && (
        <div className="mt-4 flex flex-col gap-2">
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#ffe082]">{active.name} · Stufe {stage}/4 ({stageDef.name})</span>
              <span
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
                style={{
                  background: s.houseOpen ? "rgba(46,125,50,0.35)" : "rgba(183,28,28,0.35)",
                  color: s.houseOpen ? "#a5d6a7" : "#ef9a9a",
                }}
              >
                {s.houseOpen ? <Unlock size={13} /> : <Lock size={13} />}
                Tür {s.houseOpen ? "offen" : "geschlossen"}
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-[#cfe0d4]">
              <span>Komfort: <b className="text-[#ffe082]">{comfort}</b></span>
              <span>Möbel: {s.placedFurniture.length}/{furnitureSlots} (+{s.furniture} klassisch)</span>
              <span>Trophäen-Bonus: {trophies}× +3 % Berufs-XP</span>
              <span>Besucher (simuliert): {s.houseVisitors}</span>
              <span>🧰 {stageDef.lagerName}: {chest.slots}/{stageDef.slots} Plätze · {chest.weightKg.toFixed(1)}/{stageDef.weightKg} kg</span>
              <span>Innenraum: {stageDef.sizeLabel}</span>
              <span>{inside ? "Du bist im Innenraum." : "Du bist draußen."}</span>
            </div>
            <div className="mt-2 text-xs leading-relaxed" style={{ color: taxDue ? "#ef9a9a" : "#9db3a8" }}>
              {taxDue
                ? `⚠️ Steuern/Unterhalt überfällig (${taxPerWeek} Gold/Woche). Bezahle sie, damit Komfort- und Trophäen-Boni aktiv bleiben.`
                : `Steuern bezahlt bis ${new Date(s.houseTaxPaidUntil).toLocaleDateString("de-DE")} (${taxPerWeek} Gold/Woche).`}
              {" "}
              {s.houseOpen
                ? "Tür offen: Simulierte Spieler besichtigen dein Haus – später echte Besucher im Multiplayer."
                : "Tür geschlossen: Niemand kommt herein."}
            </div>
            <button
              type="button"
              aria-label={`Steuern für eine Woche bezahlen (${taxPerWeek} Gold)`}
              className="btn-dark mt-2 min-h-10 w-full rounded-md text-sm"
              onClick={() => {
                if (s.gold < taxPerWeek) {
                  addToast(`Steuern kosten ${taxPerWeek} Gold – dir fehlen ${taxPerWeek - s.gold}.`, "#ef9a9a");
                  return;
                }
                s.gold -= taxPerWeek;
                s.goldSpent += taxPerWeek;
                s.houseTaxPaidUntil = Math.max(Date.now(), s.houseTaxPaidUntil) + 7 * 24 * 3600 * 1000;
                engine.sound("pickup");
                addToast(`Steuern bezahlt – bezahlt bis ${new Date(s.houseTaxPaidUntil).toLocaleDateString("de-DE")}.`, "#a5d6a7");
                saveNow();
                refresh();
              }}
            >
              Steuern zahlen: 1 Woche ({taxPerWeek} Gold)
            </button>
          </div>

          <button
            type="button"
            aria-pressed={s.houseOpen}
            className={`${s.houseOpen ? "btn-dark" : "btn-gold"} flex min-h-11 items-center justify-center gap-2 rounded-md text-sm font-bold`}
            onClick={() => {
              engine.setHouseOpen(!s.houseOpen);
              saveNow();
              refresh();
            }}
          >
            {s.houseOpen ? <Lock size={16} /> : <Unlock size={16} />}
            {s.houseOpen ? "Haustür schließen (keine Besucher)" : "Haustür öffnen (Besucher erlaubt)"}
          </button>
          {inside ? (
            <button type="button" className="btn-dark min-h-11 rounded-md text-sm" onClick={() => engine.exitHouseInstance()}>
              Haus verlassen (vor die Haustür)
            </button>
          ) : (
            <button
              type="button"
              className="btn-gold min-h-11 rounded-md text-sm font-bold"
              onClick={() => {
                if (!s.houseOpen) engine.setHouseOpen(true);
                close();
                engine.enterHouseInstance();
                saveNow();
              }}
            >
              Haus betreten (großer Innenraum)
            </button>
          )}
          <button
            type="button"
            className="btn-dark min-h-11 rounded-md text-sm"
            onClick={() => {
              if (!inside) {
                addToast("Ausruhen geht im Haus – Tür öffnen und hineingehen.", "#ffe082");
                return;
              }
              s.hp = maxHp(s);
              s.mana = maxMana(s);
              const buff = 240 + comfort * 4;
              s.buffSeconds = Math.max(s.buffSeconds, buff);
              addToast(`Ausgeruht! Leben & Mana voll, +15 % Schaden und +10 % XP für ${Math.round(buff / 60)} Minuten (Komfort ${comfort}).`, "#a5d6a7");
              engine.sound("heal");
              saveNow();
              refresh();
            }}
          >
            Im Haus ausruhen (Buff nach Komfort{inside ? "" : ", nur im Haus"})
          </button>


          {/* Stufe 12: Bewertung, Besucher-Regeln, Garten, Haustier, Wettbewerb */}
          <div className="game-font mt-3 font-bold text-[#c9a24b]">🏡 Haus-Bewertung & Besucher-Regeln</div>
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-bold text-[#ffe082]">{houseRating(s).grade}</span>
              <span className="text-xs text-[#9db3a8]">Bewertung: {houseRating(s).score} Punkte</span>
            </div>
            <div className="mt-1 text-[11px] leading-relaxed text-[#9db3a8]">
              Punkte gibt es für Komfort, platzierte Möbel, Trophäen, Gartenbeete, Haustier und Besucher.
              Besucher-Regel bestimmt, wer hereindarf (aktuell ehrlich simuliert, später echte Spieler):
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Besucher-Regel wählen">
              {([
                ["offen", "🚪 Offene Tür (alle)"],
                ["freunde", "👥 Nur Freunde"],
                ["gilde", "🏰 Nur Gilde"],
                ["geschlossen", "🔒 Geschlossen"],
              ] as const).map(([rule, label]) => (
                <button
                  key={rule}
                  type="button"
                  aria-pressed={s.houseVisitorRule === rule}
                  className={`${s.houseVisitorRule === rule ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-2 text-xs font-bold`}
                  onClick={() => {
                    s.houseVisitorRule = rule;
                    s.houseOpen = rule !== "geschlossen";
                    engine.syncHouseVisuals();
                    addToast(
                      rule === "offen" ? "🚪 Offene Tür: Simulierte Spieler dürfen dein Haus besichtigen."
                      : rule === "freunde" ? "👥 Nur Freunde dürfen herein (simuliert)."
                      : rule === "gilde" ? "🏰 Nur deine Gilde darf herein (simuliert)."
                      : "🔒 Haus geschlossen: Niemand kommt herein.",
                      "#a5d6a7",
                    );
                    saveNow();
                    refresh();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-3 border-t border-[#3a4a42] pt-2.5">
              <div className="text-xs leading-relaxed text-[#cfe0d4]">
                🎨 <b>Dekorations-Wettbewerb (simuliert, wöchentlich):</b> Tritt mit deiner
                Haus-Bewertung ({houseRating(s).score}) gegen simulierte Häuser an.
                Teilnahmen: {s.houseContestsDone}
                {s.houseContestBest > 0 ? ` · Bestplatzierung: Platz ${s.houseContestBest}` : ""}
              </div>
              <button
                type="button"
                disabled={s.houseContestWeek === weekKey()}
                className="btn-gold mt-2 min-h-11 w-full rounded-md text-sm font-bold disabled:opacity-35"
                onClick={() => {
                  const score = houseRating(s).score;
                  // Simulierte Konkurrenz: 9 Häuser mit Bewertung um den eigenen Wert.
                  let seed = weekKey().split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
                  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
                  const rivals = Array.from({ length: 9 }, () => Math.round(35 + rnd() * 190));
                  const place = 1 + rivals.filter((r) => r > score).length;
                  const prize = place === 1 ? 900 : place === 2 ? 550 : place === 3 ? 350 : place <= 5 ? 150 : 50;
                  s.houseContestWeek = weekKey();
                  s.houseContestsDone++;
                  s.houseContestBest = s.houseContestBest === 0 ? place : Math.min(s.houseContestBest, place);
                  s.gold += prize;
                  s.goldEarned += prize;
                  if (place === 1 && !s.titles.includes("Dekorations-Meister")) {
                    s.titles.push("Dekorations-Meister");
                    if (!s.title) s.title = "Dekorations-Meister";
                  }
                  engine.sound(place <= 3 ? "levelup" : "pickup");
                  addToast(
                    `🎨 Dekorations-Wettbewerb (simuliert): Platz ${place} von 10 mit ${score} Punkten – Preisgeld ${prize} Gold!${place === 1 ? " Titel „Dekorations-Meister“ erhalten!" : ""}`,
                    place <= 3 ? "#ffe082" : "#cfe0d4",
                  );
                  saveNow();
                  refresh();
                }}
              >
                {s.houseContestWeek === weekKey()
                  ? "✓ Diese Woche schon teilgenommen – nächste Woche wieder"
                  : `Am Wettbewerb teilnehmen (Bewertung ${houseRating(s).score})`}
              </button>
            </div>
          </div>

          <div className="game-font mt-3 font-bold text-[#c9a24b]">🌱 Garten ({Object.keys(s.garden).length}/{active.gardenSlots} Beete · {active.city})</div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Pflanze Saatgut aus deinem Inventar an, warte die Wachstumszeit ab und ernte ein
            Vielfaches. Größere Häuser und Grundstücke haben mehr Beete.
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
            {Array.from({ length: active.gardenSlots }, (_, plot) => {
              const planted = s.garden[String(plot)];
              const crop = planted ? cropDef(planted.crop) : null;
              const ready = planted ? Date.now() >= planted.readyAt : false;
              const minsLeft = planted ? Math.max(0, Math.ceil((planted.readyAt - Date.now()) / 60000)) : 0;
              return (
                <div key={plot} className="rounded-lg border border-[#3a4a42] bg-black/30 px-2.5 py-2 text-sm">
                  <div className="text-xs font-bold text-[#9db3a8]">Beet {plot + 1}</div>
                  {planted && crop ? (
                    <>
                      <div className="mt-0.5 font-bold">{crop.icon} {crop.name}</div>
                      <div className="text-[11px]" style={{ color: ready ? "#81c784" : "#9db3a8" }}>
                        {ready ? `✅ Erntebereit: ${crop.yieldCount}× ${ITEMS[crop.yieldItem]?.name}` : `🌱 Wächst … noch ca. ${minsLeft} Min.`}
                      </div>
                      <button
                        type="button"
                        aria-label={`Beet ${plot + 1} ernten: ${crop.name}`}
                        disabled={!ready}
                        className="btn-gold mt-1.5 min-h-9 w-full rounded-md text-xs font-bold disabled:opacity-35"
                        onClick={() => {
                          delete s.garden[String(plot)];
                          engine.addItem(crop.yieldItem, crop.yieldCount);
                          engine.gainProfessionXp("ernten", 25);
                          engine.sound("pickup");
                          addToast(`🌱 Geerntet: ${crop.yieldCount}× ${ITEMS[crop.yieldItem]?.name} aus deinem Garten (+25 Ernten-XP).`, "#a5d6a7");
                          saveNow();
                          refresh();
                        }}
                      >
                        {ready ? `Ernten (${crop.yieldCount}× ${ITEMS[crop.yieldItem]?.name})` : `Wächst (${minsLeft} Min.)`}
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="mt-0.5 text-xs text-[#9db3a8]">Leer – Pflanze wählen:</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {CROPS.map((c) => {
                          const haveSeed = (s.inventory[c.seedItem] ?? 0) >= c.seedCount;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              aria-label={`${c.name} auf Beet ${plot + 1} pflanzen (braucht ${c.seedCount} mal ${ITEMS[c.seedItem]?.name}, wächst ${c.growMinutes} Minuten, Ernte ${c.yieldCount} mal ${ITEMS[c.yieldItem]?.name})`}
                              disabled={!haveSeed}
                              className="btn-dark min-h-9 rounded-md px-2 text-[11px] disabled:opacity-35"
                              onClick={() => {
                                if ((s.inventory[c.seedItem] ?? 0) < c.seedCount) {
                                  addToast(`Saatgut fehlt: ${c.seedCount}× ${ITEMS[c.seedItem]?.name}.`, "#ef9a9a");
                                  return;
                                }
                                s.inventory[c.seedItem] = (s.inventory[c.seedItem] ?? 0) - c.seedCount;
                                s.garden[String(plot)] = { crop: c.id, readyAt: Date.now() + c.growMinutes * 60000 };
                                engine.gainProfessionXp("ernten", 12);
                                engine.sound("pickup");
                                addToast(`🌱 ${c.name} gepflanzt – Ernte in ca. ${c.growMinutes} Minuten (${c.yieldCount}× ${ITEMS[c.yieldItem]?.name}).`, "#a5d6a7");
                                saveNow();
                                refresh();
                              }}
                            >
                              {c.icon} {c.name.replace("-Beet", "")} ({c.growMinutes} Min.)
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="game-font mt-3 font-bold text-[#c9a24b]">🐾 Haustier im Haus</div>
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
            {s.ownedCompanions.length === 0 ? (
              <div className="text-xs leading-relaxed text-[#9db3a8]">
                Noch keine Begleiter/Haustiere – kaufe dir eines im Menü „Begleiter“, dann kann
                es hier im Haus wohnen (sichtbar am Kamin, +10 Haus-Bewertung).
              </div>
            ) : (
              <>
                <div className="text-xs leading-relaxed text-[#cfe0d4]">
                  {s.housePet
                    ? `${companionDef(s.housePet)?.icon} ${s.companionNames[s.housePet] || companionDef(s.housePet)?.name} wohnt in deinem Haus (am Kamin im Innenraum).`
                    : "Kein Haustier im Haus. Wähle einen deiner Begleiter als Hausbewohner:"}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.ownedCompanions.map((id) => {
                    const def = companionDef(id);
                    if (!def) return null;
                    const activePet = s.housePet === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={activePet}
                        aria-label={`${s.companionNames[id] || def.name} ${activePet ? "aus dem Haus nehmen" : "ins Haus setzen"}`}
                        className={`${activePet ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-2.5 text-xs font-bold`}
                        onClick={() => {
                          s.housePet = activePet ? "" : id;
                          engine.syncHouseVisuals();
                          engine.sound("pickup");
                          addToast(
                            activePet
                              ? `${def.icon} ${s.companionNames[id] || def.name} wohnt nicht mehr im Haus.`
                              : `${def.icon} ${s.companionNames[id] || def.name} wohnt jetzt in deinem Haus – schau am Kamin vorbei!`,
                            "#a5d6a7",
                          );
                          saveNow();
                          refresh();
                        }}
                      >
                        {def.icon} {s.companionNames[id] || def.name}{activePet ? " ✓ im Haus" : ""}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <div className="game-font mt-3 font-bold text-[#c9a24b]">Einrichtungsmodus</div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Möbel aus Möbelherstellung oder Markt wählen, dann auf ein freies Feld im Grundriss tippen.
            Platzierte Möbel erscheinen sofort im 3D-Innenraum und werden gespeichert.
            {inside ? "" : " Zum Platzieren musst du im Haus sein."}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(FURNITURE).map(([id, def]) => {
              const have = s.inventory[id] ?? 0;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selectedFurniture === id}
                  aria-label={`${def.name} zum Platzieren wählen (${have} im Inventar)`}
                  className={`${selectedFurniture === id ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-2.5 text-xs font-bold`}
                  onClick={() => setSelectedFurniture(id)}
                >
                  {def.icon} {def.name} ×{have}
                </button>
              );
            })}
          </div>
          {furnitureInBag.length === 0 && (
            <div className="text-xs text-[#9db3a8]">
              Noch keine Möbel im Inventar: Stelle sie unter Berufe & Crafting → Möbelherstellung her
              oder kaufe sie an der Handelsstation.
            </div>
          )}
          <div
            className="grid gap-[3px] rounded-lg border border-[#3a4a42] bg-black/40 p-2"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            role="group"
            aria-label="Grundriss deines Hauses zum Möbel platzieren"
          >
            {Array.from({ length: rows }, (_, row) =>
              Array.from({ length: cols }, (_, col) => {
                const placed = placedAt(col, row);
                const isSel = placed && placed.id === selectedPlaced;
                return (
                  <button
                    key={`${col}-${row}`}
                    type="button"
                    aria-label={
                      placed
                        ? `${FURNITURE[placed.type]?.name} auf Feld ${col + 1}/${row + 1} auswählen`
                        : `Freies Feld ${col + 1}/${row + 1}: ${FURNITURE[selectedFurniture]?.name} hier platzieren`
                    }
                    className="flex aspect-square items-center justify-center rounded-[4px] text-[13px]"
                    style={{
                      background: isSel ? "rgba(201,162,75,0.55)" : placed ? "rgba(90,74,42,0.75)" : "rgba(58,74,66,0.35)",
                      border: isSel ? "1px solid #ffe082" : "1px solid rgba(58,74,66,0.6)",
                    }}
                    onClick={() => placeAt(col, row)}
                  >
                    {placed ? FURNITURE[placed.type]?.icon : ""}
                  </button>
                );
              }),
            )}
          </div>
          <div className="flex justify-between text-[11px] text-[#9db3a8]">
            <span>🔥 Kamin (Norden)</span>
            <span>🚪 Eingang (Süden)</span>
            <span>{s.placedFurniture.length}/{furnitureSlots} Plätze</span>
          </div>
          {selected && (
            <div className="rounded-lg border border-[#c9a24b] bg-black/30 p-3 text-sm">
              <div className="font-bold">
                {FURNITURE[selected.type]?.icon} {FURNITURE[selected.type]?.name}
                <span className="ml-2 text-xs font-normal text-[#9db3a8]">
                  Komfort +{FURNITURE[selected.type]?.comfort} · Drehung {selected.rot}°
                  {selected.type === "trophaee" ? " · +3 % Berufs-XP (bis Trophäenlimit)" : ""}
                </span>
              </div>
              <div className="mt-2 flex gap-1.5">
                <button
                  type="button"
                  aria-label={`${FURNITURE[selected.type]?.name} drehen`}
                  className="btn-dark min-h-10 flex-1 rounded-md text-sm"
                  onClick={() => {
                    if (!inside) { addToast("Drehen geht nur im Haus.", "#ffe082"); return; }
                    selected.rot = (selected.rot + 90) % 360;
                    engine.syncHouseVisuals();
                    saveNow();
                    refresh();
                  }}
                >
                  ↻ Drehen (90°)
                </button>
                <button
                  type="button"
                  aria-label={`${FURNITURE[selected.type]?.name} entfernen und ins Inventar zurücklegen`}
                  className="btn-dark min-h-10 flex-1 rounded-md text-sm"
                  onClick={() => {
                    if (!inside) { addToast("Entfernen geht nur im Haus.", "#ffe082"); return; }
                    s.placedFurniture = s.placedFurniture.filter((f) => f.id !== selected.id);
                    engine.addItem(selected.type, 1);
                    setSelectedPlaced(null);
                    engine.syncHouseVisuals();
                    addToast(`${FURNITURE[selected.type]?.name} entfernt und ins Inventar zurückgelegt.`);
                    saveNow();
                    refresh();
                  }}
                >
                  Entfernen
                </button>
              </div>
            </div>
          )}

          {/* Stufe 27: Möbel-Katalog + kleine Haus-Werkbank */}
          <div className="game-font mt-3 font-bold text-[#c9a24b]">🛋️ Möbel-Katalog (direkt kaufen · dein Gold: {s.gold})</div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(FURNITURE).map(([id, def]) => (
              <button key={id} type="button" className="btn-dark min-h-10 rounded-md px-2.5 text-xs font-bold"
                aria-label={`${def.name} für ${def.price} Gold kaufen`}
                onClick={() => {
                  if (s.gold < def.price) { addToast(`${def.name} kostet ${def.price} Gold – dir fehlen ${def.price - s.gold}.`, "#ef9a9a"); return; }
                  s.gold -= def.price; s.goldSpent += def.price;
                  engine.addItem(id, 1); setSelectedFurniture(id);
                  engine.sound("pickup");
                  addToast(`${def.icon} ${def.name} gekauft! Unten im Grundriss platzieren.`, "#a5d6a7");
                  saveNow(); refresh();
                }}>
                {def.icon} {def.name} · {def.price}🪙
              </button>
            ))}
          </div>
          <div className="game-font mt-3 font-bold text-[#c9a24b]">🔨 Kleine Haus-Werkbank (nur im Haus)</div>
          <div className="text-xs text-[#9db3a8]">Eigene Rezepte, die es nur an deiner Haus-Werkbank gibt – Trophäen mit Attribut-Boni, Deko und Festmahl.{inside ? "" : " Zum Herstellen musst du im Haus sein."}</div>
          <div className="flex flex-col gap-1.5">
            {HOUSE_RECIPES.map((r) => {
              const can = Object.entries(r.needs).every(([id, n]) => (s.inventory[id] ?? 0) >= n);
              return (
                <div key={r.id} className="flex items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1">
                    <b>{r.icon} {r.name}</b>
                    <span className="block text-xs text-[#9db3a8]">{r.desc} · Braucht: {Object.entries(r.needs).map(([id, n]) => `${ITEMS[id]?.icon ?? ""} ${ITEMS[id]?.name ?? id} ×${n} (${s.inventory[id] ?? 0})`).join(", ")}</span>
                  </span>
                  <button type="button" disabled={!inside || !can} className="btn-gold min-h-10 shrink-0 rounded-md px-3 text-xs font-bold disabled:opacity-35"
                    aria-label={`${r.name} an der Haus-Werkbank herstellen`}
                    onClick={() => {
                      for (const [id, n] of Object.entries(r.needs)) s.inventory[id] = (s.inventory[id] ?? 0) - n;
                      for (const [id, n] of Object.entries(r.gives)) engine.addItem(id, n);
                      engine.gainProfessionXp("moebel", 25);
                      engine.sound("loot");
                      addToast(`${r.icon} ${r.name} hergestellt!`, "#a5d6a7");
                      saveNow(); refresh();
                    }}>
                    Herstellen
                  </button>
                </div>
              );
            })}
          </div>

          <div className="game-font mt-3 font-bold text-[#c9a24b]">Einrichtungsmodus</div>
          <div className="text-xs leading-relaxed text-[#9db3a8]">
            Möbel aus Möbelherstellung oder Markt wählen, dann auf ein freies Feld im Grundriss tippen.
            Platzierte Möbel erscheinen sofort im 3D-Innenraum und werden gespeichert.
            {inside ? "" : " Zum Platzieren musst du im Haus sein."}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(FURNITURE).map(([id, def]) => {
              const have = s.inventory[id] ?? 0;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selectedFurniture === id}
                  aria-label={`${def.name} zum Platzieren wählen (${have} im Inventar)`}
                  className={`${selectedFurniture === id ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-2.5 text-xs font-bold`}
                  onClick={() => setSelectedFurniture(id)}
                >
                  {def.icon} {def.name} ×{have}
                </button>
              );
            })}
          </div>
          {furnitureInBag.length === 0 && (
            <div className="text-xs text-[#9db3a8]">
              Noch keine Möbel im Inventar: Stelle sie unter Berufe & Crafting → Möbelherstellung her
              oder kaufe sie an der Handelsstation.
            </div>
          )}
          <div
            className="grid gap-[3px] rounded-lg border border-[#3a4a42] bg-black/40 p-2"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            role="group"
            aria-label="Grundriss deines Hauses zum Möbel platzieren"
          >
            {Array.from({ length: rows }, (_, row) =>
              Array.from({ length: cols }, (_, col) => {
                const placed = placedAt(col, row);
                const isSel = placed && placed.id === selectedPlaced;
                return (
                  <button
                    key={`${col}-${row}`}
                    type="button"
                    aria-label={
                      placed
                        ? `${FURNITURE[placed.type]?.name} auf Feld ${col + 1}/${row + 1} auswählen`
                        : `Freies Feld ${col + 1}/${row + 1}: ${FURNITURE[selectedFurniture]?.name} hier platzieren`
                    }
                    className="flex aspect-square items-center justify-center rounded-[4px] text-[13px]"
                    style={{
                      background: isSel ? "rgba(201,162,75,0.55)" : placed ? "rgba(90,74,42,0.75)" : "rgba(58,74,66,0.35)",
                      border: isSel ? "1px solid #ffe082" : "1px solid rgba(58,74,66,0.6)",
                    }}
                    onClick={() => placeAt(col, row)}
                  >
                    {placed ? FURNITURE[placed.type]?.icon : ""}
                  </button>
                );
              }),
            )}
          </div>
          <div className="flex justify-between text-[11px] text-[#9db3a8]">
            <span>🔥 Kamin (Norden)</span>
            <span>🚪 Eingang (Süden)</span>
            <span>{s.placedFurniture.length}/{active.furnitureSlots} Plätze</span>
          </div>
          {selected && (
            <div className="rounded-lg border border-[#c9a24b] bg-black/30 p-3 text-sm">
              <div className="font-bold">
                {FURNITURE[selected.type]?.icon} {FURNITURE[selected.type]?.name}
                <span className="ml-2 text-xs font-normal text-[#9db3a8]">
                  Komfort +{FURNITURE[selected.type]?.comfort} · Drehung {selected.rot}°
                  {selected.type === "trophaee" ? " · +3 % Berufs-XP (bis Trophäenlimit)" : ""}
                </span>
              </div>
              <div className="mt-2 flex gap-1.5">
                <button
                  type="button"
                  aria-label={`${FURNITURE[selected.type]?.name} drehen`}
                  className="btn-dark min-h-10 flex-1 rounded-md text-sm"
                  onClick={() => {
                    if (!inside) { addToast("Drehen geht nur im Haus.", "#ffe082"); return; }
                    selected.rot = (selected.rot + 90) % 360;
                    engine.syncHouseVisuals();
                    saveNow();
                    refresh();
                  }}
                >
                  ↻ Drehen (90°)
                </button>
                <button
                  type="button"
                  aria-label={`${FURNITURE[selected.type]?.name} entfernen und ins Inventar zurücklegen`}
                  className="btn-dark min-h-10 flex-1 rounded-md text-sm"
                  onClick={() => {
                    if (!inside) { addToast("Entfernen geht nur im Haus.", "#ffe082"); return; }
                    s.placedFurniture = s.placedFurniture.filter((f) => f.id !== selected.id);
                    engine.addItem(selected.type, 1);
                    setSelectedPlaced(null);
                    engine.syncHouseVisuals();
                    addToast(`${FURNITURE[selected.type]?.name} entfernt und ins Inventar zurückgelegt.`);
                    saveNow();
                    refresh();
                  }}
                >
                  Entfernen
                </button>
              </div>
            </div>
          )}

          {/* Stufe 42: Eigenes Hauslager – Plätze UND Gewicht.
              Stufe 46 (Rainer): Lager NUR im Haus – draußen gesperrt,
              keine Listen/Knöpfe. Nur das Lager, nicht das Haus-Menü. */}
          {inside && (<>
          <div id="hauslager-bereich" className="game-font mt-3 scroll-mt-4 font-bold text-[#c9a24b]">
            🧰 Dein Hauslager: {stageDef.lagerName} (Stufe {stage}/4) · Taste Z{inside ? "" : " · 🔒 nur im Haus"}
          </div>
          {!inside ? (
            <div className="rounded-lg border border-[#ffb74d]/60 bg-black/30 p-3 text-sm leading-relaxed text-[#ffcc80]" role="status" aria-label="Hauslager gesperrt, nur im Haus">
              🔒 <b>Dein Hauslager ist gesperrt, solange du nicht in deinem Haus bist.</b>
              <br />
              Geh zu deinem Haus ({active.name}, {active.city}), öffne die Tür mit <b>E</b> und
              geh hinein – erst drinnen kannst du einlagern und herausnehmen.
              Das übrige Haus-Menü (Markieren, Teleport, Ausbau) geht auch von draußen.
            </div>
          ) : (<>
          <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2 text-xs text-[#cfe0d4]">
              <span>Plätze (verschiedene Gegenstände): <b className="text-[#ffe082]">{chest.slots}/{stageDef.slots}</b></span>
              <span>Gewicht: <b className="text-[#ffe082]">{chest.weightKg.toFixed(1)}/{stageDef.weightKg} kg</b></span>
              <span>Stück gesamt: {chest.pieces}</span>
            </div>
            <div className="mt-2 flex flex-col gap-1.5">
              <Bar value={Math.min(chest.slots, stageDef.slots)} max={stageDef.slots} color="#c9a24b"
                label={`Lagerplätze ${chest.slots} von ${stageDef.slots} belegt`} height={9} />
              <Bar value={Math.min(chest.weightKg, stageDef.weightKg)} max={stageDef.weightKg} color="#81c784"
                label={`Lagergewicht ${chest.weightKg.toFixed(1)} von ${stageDef.weightKg} Kilogramm`} height={9} />
            </div>
            <div className="mt-1.5 text-[11px] leading-relaxed text-[#9db3a8]">
              {chestOver
                ? "⚠️ Dein Lager ist über dem Limit deiner Stufe (Altbestand bleibt erhalten). Herausnehmen geht immer – zum Einlagern erst Platz schaffen oder Haus & Lager ausbauen."
                : nextStage
                  ? `Nächste Stufe: ${nextStage.name} & ${nextStage.lagerName} mit ${nextStage.slots} Plätzen und ${nextStage.weightKg} kg (Ausbau ${nextStage.upgradePrice} Gold, oben im Menü).`
                  : "Meisterlager erreicht: 140 Plätze und 6000 kg – mehr geht nicht!"}
              {" "}Einlagern und Herausnehmen geht nur im Haus.
            </div>
          </div>
          <div className="mt-2 flex flex-col gap-1.5">
            {Object.entries(s.inventory).filter(([, n]) => n > 0).map(([id, n]) => {
              const store = (wanted: number) => {
                if (!inside) { addToast("Dein Hauslager steht im Haus – geh zuerst hinein.", "#ffe082"); return; }
                // So viel einlagern, wie Plätze + Gewicht erlauben.
                let qty = Math.min(wanted, n);
                while (qty > 0 && !canStoreInHouseChest(s, id, qty).ok) qty -= 1;
                if (qty <= 0) {
                  addToast(canStoreInHouseChest(s, id, 1).reason, "#ef9a9a");
                  return;
                }
                s.inventory[id] = n - qty;
                s.houseChest[id] = (s.houseChest[id] ?? 0) + qty;
                if (qty < wanted) {
                  addToast(`${qty}× ${ITEMS[id]?.name ?? id} eingelagert – mehr passt nicht ins ${stageDef.lagerName} (Plätze/Gewicht).`, "#ffb74d");
                }
                saveNow(); refresh();
              };
              return (
                <div key={id} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-1.5 text-sm">
                  <span className="min-w-0 flex-1">
                    {ITEMS[id]?.icon} {ITEMS[id]?.name ?? id} × {n}
                    <span className="block text-[11px] text-[#9db3a8]">{itemWeightKg(id).toFixed(1)} kg/Stück</span>
                  </span>
                  <button type="button" aria-label={`${ITEMS[id]?.name ?? id} einmal ins Hauslager legen`}
                    className="btn-dark min-h-9 rounded-md px-2.5 text-xs" onClick={() => store(1)}>
                    Einlagern ×1
                  </button>
                  <button type="button" aria-label={`${ITEMS[id]?.name ?? id} zehnmal ins Hauslager legen`}
                    className="btn-dark min-h-9 rounded-md px-2.5 text-xs" onClick={() => store(10)}>
                    ×10
                  </button>
                  <button type="button" aria-label={`Alle ${ITEMS[id]?.name ?? id} ins Hauslager legen`}
                    className="btn-dark min-h-9 rounded-md px-2.5 text-xs" onClick={() => store(n)}>
                    Alle
                  </button>
                </div>
              );
            })}
            {Object.entries(s.houseChest).filter(([, n]) => n > 0).map(([id, n]) => {
              const take = (wanted: number) => {
                if (!inside) { addToast("Dein Hauslager steht im Haus – geh zuerst hinein.", "#ffe082"); return; }
                const qty = Math.min(wanted, n);
                s.houseChest[id] = n - qty;
                engine.addItem(id, qty);
                saveNow(); refresh();
              };
              return (
                <div key={`chest-${id}`} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#c9a24b]/50 bg-black/30 px-3 py-1.5 text-sm">
                  <span className="min-w-0 flex-1">
                    🧰 {ITEMS[id]?.icon} {ITEMS[id]?.name ?? id} × {n}
                    <span className="block text-[11px] text-[#9db3a8]">{(itemWeightKg(id) * n).toFixed(1)} kg im Lager</span>
                  </span>
                  <button type="button" aria-label={`${ITEMS[id]?.name ?? id} einmal aus dem Hauslager nehmen`}
                    className="btn-dark min-h-9 rounded-md px-2.5 text-xs" onClick={() => take(1)}>
                    Herausnehmen ×1
                  </button>
                  <button type="button" aria-label={`${ITEMS[id]?.name ?? id} zehnmal aus dem Hauslager nehmen`}
                    className="btn-dark min-h-9 rounded-md px-2.5 text-xs" onClick={() => take(10)}>
                    ×10
                  </button>
                  <button type="button" aria-label={`Alle ${ITEMS[id]?.name ?? id} aus dem Hauslager nehmen`}
                    className="btn-dark min-h-9 rounded-md px-2.5 text-xs" onClick={() => take(n)}>
                    Alle
                  </button>
                </div>
              );
            })}
            {chest.pieces === 0 && (
              <div className="text-xs text-[#9db3a8]">
                Hauslager leer – lagere Rohstoffe und Möbel sicher zu Hause ein ({stageDef.slots} Plätze, {stageDef.weightKg} kg).
              </div>
            )}
          </div>
          </>)}
          </>)}
        </div>
      )}
    </div>
  );
}

function MountPanel({ s, engine, refresh, saveNow, close, service }: PanelProps) {
  const active = mountDef(s.mountId);
  // Stufe 47 (Rainer): Reittiere im Menü nur Info – kaufen und
  // Rennen starten nur beim Stallmeister in der Welt.
  const infoMode = service.via !== "world";
  const nearestStall = nearestServiceNpc(STALL_NPC_IDS, s.pos);
  return (
    <div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm leading-relaxed text-[#cfe0d4]">
        <span className="game-font font-bold text-[#ffe082]">🐴 Reittiere, Pflege & Rennen</span>
        <br />
        Pferde und Kampfeber gibt es im <b>Stall von Grauwacht</b> und <b>Salzhafen</b>, Waldhirsch und
        Riesen-Grauwolf ebenso – den <b>Dschungelpanther</b> nur bei Stallmeisterin Nia in{" "}
        <b>Yumara</b> (Schiff ab Salzhafen).{" "}
        <b className="text-[#ffe082]">Reiten geht erst ab Level 20</b> (erstes Pferd: Brauner
        Ackergaul) – bessere Reittiere sind auf höhere Level verteilt (siehe 🔒 an jedem Tier,
        du bist Level {s.level}).{" "}
        <b className="text-[#ffe082]">Taste T</b> oder der 🐴-Button: auf- und absteigen – dein Reittier
        kommt dabei zu dir. <b>Shift</b> = Galopp. Kämpfen, Fähigkeiten und Sammeln gehen nur zu Fuß;
        beim Interagieren (E) steigst du automatisch ab. In Expeditionen und im Haus wird nicht geritten.
        Gut gepflegte Tiere laufen bis zu <b>9 % schneller</b> – füttern und bürsten lohnt sich!
      </div>
      <div className="mt-2 rounded-lg border border-[#c9a24b]/60 bg-black/35 px-3 py-2 text-sm leading-relaxed text-[#e8dcc0]" role="note">
        {infoMode ? (
          <>ℹ️ <b>Reittiere ist im Menü nur Info.</b> Kaufen und Reitrennen starten geht nur beim
          Stallmeister{nearestStall ? <> – nächster: <b>{nearestStall.npc.npc}</b>, {nearestStall.npc.place}, {Math.round(nearestStall.dist)} m entfernt</> : ""}.
          Pflege, Name und Sattelfarbe deines eigenen Tiers gehen auch hier.</>
        ) : (
          <>🐴 <b>Du bist bei {service.context ?? "einem Stallmeister"}.</b> Hier kannst du
          Reittiere kaufen und Reitrennen starten.</>
        )}
      </div>

      {active ? (
        <div className="mt-3 rounded-lg border border-[#c9a24b]/60 bg-black/30 p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="game-font font-bold text-[#ffe082]">{active.icon} {s.mountName || active.name}</div>
              <div className="text-xs text-[#9db3a8]">
                {active.name} · Tempo {active.speed} m/s · Galopp {active.gallop} m/s
                {engine.mounted ? " · du sitzt im Sattel" : ""}
              </div>
            </div>
            <button
              type="button"
              className="btn-gold min-h-11 shrink-0 rounded-md px-3 text-sm"
              onClick={() => {
                close();
                engine.toggleMount();
              }}
            >
              {engine.mounted ? "Absteigen (T)" : "Aufsteigen (T)"}
            </button>
          </div>
          <label className="mt-3 block text-sm">
            <span className="font-bold text-[#c9a24b]">Name deines Reittiers</span>
            <input
              aria-label="Name deines Reittiers"
              value={s.mountName}
              maxLength={24}
              placeholder={active.name}
              onChange={(e) => {
                s.mountName = e.target.value;
                refresh();
              }}
              onBlur={() => {
                engine.refreshMountVisual();
                saveNow();
              }}
              className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/50 px-3 text-base text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
            />
          </label>
          <div className="mt-3 text-sm font-bold text-[#c9a24b]">Sattelfarbe</div>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {SADDLE_COLORS.map((saddle, i) => (
              <button
                key={saddle.name}
                type="button"
                aria-label={`Sattelfarbe ${saddle.name}`}
                aria-pressed={s.mountSaddle === i}
                title={saddle.name}
                className={`h-10 w-10 rounded-full border-2 ${s.mountSaddle === i ? "border-[#ffe082]" : "border-[#3a4a42]"}`}
                style={{ background: `#${saddle.color.toString(16).padStart(6, "0")}` }}
                onClick={() => {
                  s.mountSaddle = i;
                  engine.refreshMountVisual();
                  engine.sound("ui");
                  refresh();
                  saveNow();
                }}
              />
            ))}
          </div>
          <div className="mt-1 text-xs text-[#9db3a8]">{SADDLE_COLORS[s.mountSaddle]?.name}</div>
          <div className="mt-4 border-t border-[#3a4a42] pt-3">
            <div className="flex justify-between text-sm">
              <span className="font-bold text-[#c9a24b]">Pflege</span>
              <span className="text-[#cfe0d4]">{Math.round(s.mountCare[active.id] ?? 50)}/100 · {mountCareLabel(s.mountCare[active.id] ?? 50)}</span>
            </div>
            <Bar value={s.mountCare[active.id] ?? 50} max={100} color="#a5d6a7"
              label={`Pflegezustand ${Math.round(s.mountCare[active.id] ?? 50)} von 100`} height={10} />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className="btn-gold min-h-11 flex-1 rounded-md px-3 text-sm"
                onClick={() => { if (engine.careForMount("feed")) { refresh(); saveNow(); } }}
              >
                🍌 Füttern (+34)
              </button>
              <button
                type="button"
                className="btn-dark min-h-11 flex-1 rounded-md px-3 text-sm"
                onClick={() => { if (engine.careForMount("brush")) { refresh(); saveNow(); } }}
              >
                🪮 Bürsten (+22)
              </button>
            </div>
            <div className="mt-1 text-xs text-[#9db3a8]">
              Futter: Banane, Wildbret, Trauben, Ananas oder Kokosnuss aus dem Inventar.
              Pflege sinkt langsam beim Reiten; ab 75 gibt es +9 % Tempo, unter 20 −8 %.
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 rounded-lg bg-black/30 p-3 text-sm text-[#cfe0d4]">
          Du hast noch kein Reittier. {infoMode ? "Kaufe eines beim Stallmeister" : "Wähle unten eines aus"} – du hast <b className="text-[#ffe082]">{s.gold} Gold</b>.
          Gold verdienst du mit Quests, Markt, Dungeons und Welt-Events.
        </div>
      )}

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Stall-Angebot</div>
      <div className="mt-2 flex flex-col gap-2">
        {MOUNTS.map((m) => {
          const owned = s.ownedMounts.includes(m.id);
          const isActive = s.mountId === m.id;
          const locked = s.level < m.requiredLevel;
          return (
            <div key={m.id} className="flex items-center gap-3 rounded-lg border border-[#3a4a42] bg-black/30 p-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#3a4a42] text-2xl"
                style={{ background: `#${m.coat.toString(16).padStart(6, "0")}55` }}
                aria-hidden="true"
              >
                {m.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-[#e8dcc0]">
                  {m.name} {isActive && <span className="text-xs text-[#a5d6a7]">· aktiv</span>}
                  {owned && !isActive && <span className="text-xs text-[#9db3a8]">· im Besitz</span>}
                </div>
                <div className="text-xs leading-snug text-[#9db3a8]">{m.desc}</div>
                <div className="mt-0.5 text-xs text-[#cfe0d4]">
                  Tempo {m.speed} m/s · Galopp {m.gallop} m/s · {m.where}
                  {owned ? ` · Pflege ${Math.round(s.mountCare[m.id] ?? 50)}/100` : ""}
                </div>
                <div className={`mt-0.5 text-xs font-bold ${locked ? "text-[#ffb74d]" : "text-[#a5d6a7]"}`}>
                  {locked ? `🔒 Erst ab Level ${m.requiredLevel} besitzen & reiten (du bist Level ${s.level})` : `✓ Ab Level ${m.requiredLevel} – freigeschaltet`}
                </div>
              </div>
              {infoMode && !owned ? (
                <span className="shrink-0 rounded-md border border-[#ffb74d]/40 px-2.5 py-2 text-[11px] font-bold text-[#ffcc80]">
                  ℹ️ {m.price} Gold · Kauf im Stall
                </span>
              ) : (
              <button
                type="button"
                disabled={isActive || locked}
                aria-label={locked ? `${m.name} erst ab Level ${m.requiredLevel}` : isActive ? `${m.name} ist aktiv` : owned ? `${m.name} wählen` : `${m.name} für ${m.price} Gold kaufen`}
                className={`${owned ? "btn-dark" : "btn-gold"} min-h-11 shrink-0 rounded-md px-3 text-sm disabled:opacity-50`}
                onClick={() => {
                  if (engine.buyMount(m.id)) {
                    refresh();
                    saveNow();
                  }
                }}
              >
                {locked ? `🔒 Lv. ${m.requiredLevel}` : isActive ? "Aktiv" : owned ? "Wählen" : `${m.price} Gold`}
              </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🏁 Reitrennen</div>
      <div className="mt-1 text-xs text-[#9db3a8]">
        {infoMode ? "Rennen startest du beim Stallmeister im Stall. " : ""}Start drücken = eigene Renn-Instanz: Du wirst automatisch aufs Reittier gesetzt (musst vorher nicht im Sattel sitzen) und spawnst sauber auf dem Boden mit 3 NPC-Reitern auf einer
        Strecke durch Wald und Berge (Countdown, auf Zeit). Nur Ringe in der Reihenfolge
        und beritten zählen – Abkürzen geht nicht. Reiten ab Level 20. Zielzeit schlagen =
        volle Belohnung + Platz-Bonus, sonst 45 % Gold. Abgeschlossene Rennen: <b className="text-[#ffe082]">{s.mountRacesDone}</b>
      </div>
      <div className="mt-2 flex flex-col gap-2">
        {MOUNT_RACES.map((race) => {
          const best = s.mountRaceBest[race.id] ?? 0;
          return (
            <div key={race.id} className="flex items-center gap-3 rounded-lg border border-[#3a4a42] bg-black/30 p-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#3a4a42] text-2xl" aria-hidden="true">🏁</div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-[#e8dcc0]">{race.name}</div>
                <div className="text-xs leading-snug text-[#9db3a8]">{race.desc}</div>
                <div className="mt-0.5 text-xs text-[#cfe0d4]">
                  Renn-Instanz mit NPC-Reitern · Zielzeit {race.targetSeconds} s · {race.gold} Gold + {race.xp} XP · ab Level 20
                  {best > 0 ? ` · Bestzeit ${best.toFixed(1)} s` : ""}
                </div>
              </div>
              {infoMode ? (
                <span className="shrink-0 rounded-md border border-[#ffb74d]/40 px-2.5 py-2 text-[11px] font-bold text-[#ffcc80]">
                  ℹ️ Start im Stall
                </span>
              ) : (
              <button
                type="button"
                aria-label={`Rennen ${race.name} starten`}
                className="btn-gold min-h-11 shrink-0 rounded-md px-3 text-sm"
                onClick={() => {
                  if (engine.startMountRace(race.id)) close();
                  refresh();
                }}
              >
                Start
              </button>
              )}
            </div>
          );
        })}
      </div>
      {engine.raceHud && (
        <button
          type="button"
          className="btn-dark mt-2 min-h-11 w-full rounded-md text-sm"
          onClick={() => { engine.cancelMountRace(); refresh(); }}
        >
          Laufendes Rennen abbrechen ({engine.raceHud.title})
        </button>
      )}
      <div className="mt-3 text-xs leading-relaxed text-[#9db3a8]">
        Welt-Events abgeschlossen: <b className="text-[#ffe082]">{s.eventsCompleted}</b>. Events werden
        angekündigt (Horn + ⚔-Markierung auf Minimap und Weltkarte): Außenposten verteidigen,
        Karawanen retten, Piraten- und Verdorbenen-Invasionen abwehren – mit Gold, XP und Beute.
      </div>
    </div>
  );
}

function CompanionPanel({ s, engine, addToast, refresh, saveNow, service }: PanelProps) {
  // Stufe 47 (Rainer): Begleiter im Menü nur Info – adoptieren nur
  // bei Jäger Wulfhart (Jägerhaus Grauwacht) oder Marla (Sturmhafen).
  const infoMode = service.via !== "world";
  const nearestCompanionNpc = nearestServiceNpc(COMPANION_NPC_IDS, s.pos);
  const [renameDraft, setRenameDraft] = useState<Record<string, string>>({});
  const activeBonus = companionBonus(s);
  const activeDef = companionDef(s.activeCompanion);
  return (
    <div>
      <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-sm leading-relaxed text-[#cfe0d4]">
        <span className="game-font font-bold text-[#ffe082]">🐾 Begleiter & Haustiere</span>
        <br />
        Dein Begleiter folgt dir durch die Welt, verstärkt ein Attribut und hilft im Kampf
        (ehrlich: KI-Begleiter, bis echte Mitspieler mit dem Server-Backend kommen).
        Durch besiegte Gegner sammelt er Erfahrung und steigt bis Level 20 auf – Bonus und
        Kampfhilfe wachsen mit. Adoptieren geht nur in der Welt: bei{" "}
        <b>Jäger Wulfhart im Jägerhaus</b> (Grauwacht Nordwest) oder bei{" "}
        <b>Tierhändlerin Marla in Sturmhafen</b> (Pirateninsel, Schiff ab Salzhafen) –
        im Menü steht nur die Info. Taste <b className="text-[#ffe082]">K</b> öffnet dieses Fenster.
      </div>
      <div className="mt-2 rounded-lg border border-[#c9a24b]/60 bg-black/35 px-3 py-2 text-sm leading-relaxed text-[#e8dcc0]" role="note">
        {infoMode ? (
          <>ℹ️ <b>Begleiter ist im Menü nur Info.</b> Adoptieren nur beim Jäger/Tierhändler
          {nearestCompanionNpc ? <> – nächster: <b>{nearestCompanionNpc.npc.npc}</b>, {nearestCompanionNpc.npc.place}, {Math.round(nearestCompanionNpc.dist)} m entfernt</> : ""}.
          Eigene Begleiter wählen, umbenennen und ruhen lassen geht auch hier.</>
        ) : (
          <>🐾 <b>Du bist bei {service.context ?? "einem Tierhändler"}.</b> Hier kannst du
          Begleiter adoptieren.</>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
          <div className="text-[11px] text-[#9db3a8]">Aktiver Begleiter</div>
          <div className="font-bold text-[#ffe082]">
            {activeDef ? `${activeDef.icon} ${s.companionNames[activeDef.id] || activeDef.name}` : "Keiner"}
          </div>
          {activeBonus && (
            <div className="text-xs text-[#a5d6a7]">
              Level {activeBonus.level} · +{activeBonus.bonus} {ATTR_NAMES[activeBonus.def.attr]}
            </div>
          )}
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 px-3 py-2">
          <div className="text-[11px] text-[#9db3a8]">Kampfhilfen / Dein Gold</div>
          <div className="font-bold text-[#ffe082]">{s.companionAssists}× geholfen · {s.gold} Gold</div>
          <div className="text-xs text-[#9db3a8]">{s.ownedCompanions.length} von {COMPANIONS.length} Begleitern</div>
        </div>
      </div>
      {activeDef && (
        <button
          type="button"
          className="btn-dark mt-2 min-h-10 w-full rounded-md text-sm"
          onClick={() => { engine.setActiveCompanion(""); refresh(); saveNow(); }}
        >
          Begleiter ruhen lassen (kein aktiver Begleiter)
        </button>
      )}

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Alle Begleiter</div>
      <div className="mt-2 flex flex-col gap-2">
        {COMPANIONS.map((def) => {
          const owned = s.ownedCompanions.includes(def.id);
          const isActive = s.activeCompanion === def.id;
          const xp = s.companionXp[def.id] ?? 0;
          const level = companionLevel(xp);
          const nextXp = companionXpForNext(level);
          const displayName = s.companionNames[def.id] || def.name;
          return (
            <div key={def.id} className={`rounded-lg border bg-black/30 p-3 ${isActive ? "border-[#c9a24b]/70" : "border-[#3a4a42]"}`}>
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#3a4a42] text-2xl" aria-hidden="true">
                  {def.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#e8dcc0]">
                    {displayName}
                    {owned && displayName !== def.name && <span className="text-xs text-[#9db3a8]"> ({def.name})</span>}
                    {isActive && <span className="text-xs text-[#a5d6a7]"> · aktiv</span>}
                    {owned && !isActive && <span className="text-xs text-[#9db3a8]"> · im Besitz</span>}
                  </div>
                  <div className="text-xs leading-snug text-[#9db3a8]">{def.desc}</div>
                  <div className="mt-0.5 text-xs text-[#cfe0d4]">
                    +{def.bonus} {ATTR_NAMES[def.attr]} (wächst mit Level) · Kampfhilfe ×{def.attack.toFixed(2)} · {def.where}
                  </div>
                  {owned && (
                    <div className="mt-1.5">
                      <div className="flex justify-between text-[11px] text-[#9db3a8]">
                        <span>Level {level}</span>
                        <span>{level >= 20 ? "Maximallevel" : `${xp} / ${nextXp} XP`}</span>
                      </div>
                      <Bar value={level >= 20 ? 1 : xp} max={level >= 20 ? 1 : nextXp} color="#a5d6a7"
                        label={`${displayName} Level ${level}, ${xp} Erfahrung`} height={9} />
                    </div>
                  )}
                </div>
                {infoMode && !owned ? (
                  <span className="shrink-0 rounded-md border border-[#ffb74d]/40 px-2.5 py-2 text-[11px] font-bold text-[#ffcc80]">
                    ℹ️ {def.price} Gold · beim Jäger
                  </span>
                ) : (
                <button
                  type="button"
                  disabled={isActive}
                  aria-label={owned ? `${displayName} als Begleiter wählen` : `${def.name} für ${def.price} Gold adoptieren`}
                  className={`${owned ? "btn-dark" : "btn-gold"} min-h-11 shrink-0 rounded-md px-3 text-sm disabled:opacity-50`}
                  onClick={() => {
                    if (engine.buyCompanion(def.id)) {
                      refresh();
                      saveNow();
                    }
                  }}
                >
                  {isActive ? "Aktiv" : owned ? "Wählen" : `${def.price} Gold`}
                </button>
                )}
              </div>
              {owned && (
                <div className="mt-2 flex gap-2">
                  <input
                    aria-label={`Neuer Name für ${def.name}`}
                    value={renameDraft[def.id] ?? ""}
                    maxLength={20}
                    placeholder={`Name für ${def.name} (jetzt: ${displayName})`}
                    onChange={(e) => setRenameDraft((d) => ({ ...d, [def.id]: e.target.value }))}
                    className="min-h-10 min-w-0 flex-1 rounded-md border border-[#3a4a42] bg-black/50 px-3 text-sm text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
                  />
                  <button
                    type="button"
                    aria-label={`${def.name} umbenennen`}
                    className="btn-dark min-h-10 shrink-0 rounded-md px-3 text-xs font-bold"
                    onClick={() => {
                      const name = (renameDraft[def.id] ?? "").trim();
                      if (name.length < 2) {
                        addToast("Der Name braucht mindestens 2 Zeichen.", "#ef9a9a");
                        return;
                      }
                      engine.renameCompanion(def.id, name);
                      setRenameDraft((d) => ({ ...d, [def.id]: "" }));
                      refresh();
                      saveNow();
                    }}
                  >
                    Umbenennen
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 text-xs leading-relaxed text-[#9db3a8]">
        Fliegende Begleiter (Eule, Papagei, Drachling) kreisen über dir, die Goldkrabbe
        zwackt mit ihren Scheren. In Dungeons, Haus und Gildenhalle ruht dein Begleiter.
      </div>
    </div>
  );
}

// Stufe 17: Kartenbild aus echter Gelände-Abtastung (einmalig erzeugt,
// danach gecacht) – Küsten, See, Fluss, Regionen und Wege wie in der Welt,
// statt überlappender Farb-Ovale.
let terrainMapCache: string | null = null;
let terrainMapImg: HTMLImageElement | null = null;
/** Stufe 41: Terrain-Bild als <img> für die Minimap (einmalig laden). */
function terrainMapCanvasImage(): HTMLImageElement | null {
  if (terrainMapImg) return terrainMapImg;
  const src = terrainMapImage();
  if (!src) return null;
  const img = new Image();
  img.src = src;
  terrainMapImg = img;
  return img;
}
/** Stufe 41: großer goldener Spieler-Pfeil mit dunklem Rand + Schatten. */
function drawPlayerArrow(
  g: CanvasRenderingContext2D, x: number, y: number, rotate: number, size = 1,
) {
  // Stufe 43/46: Langer Pfeil mit Schaft statt Dreieck – weiße Spitze +
  // gestrichelte Richtungs-Linie zeigen unmissverständlich die Richtung.
  g.save();
  g.translate(x, y);
  g.rotate(rotate);
  g.scale(size * 0.45, size * 0.45); // Stufe 48: Pfeil deutlich kleiner (Minimap + M-Karte)
  g.strokeStyle = "rgba(255,255,255,0.95)";
  g.lineWidth = 4;
  g.setLineDash([7, 6]);
  g.beginPath();
  g.moveTo(0, -52);
  g.lineTo(0, -34);
  g.stroke();
  g.setLineDash([]);
  g.shadowColor = "rgba(0,0,0,0.85)";
  g.shadowBlur = 7;
  g.shadowOffsetY = 3;
  const grad = g.createLinearGradient(0, -34, 0, 26);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.35, "#ffd54f");
  grad.addColorStop(1, "#c9a24b");
  const path = () => {
    g.beginPath();
    g.moveTo(0, -34);
    g.lineTo(15, -8);
    g.lineTo(5.5, -8);
    g.lineTo(5.5, 17);
    g.lineTo(12, 26);
    g.lineTo(0, 20);
    g.lineTo(-12, 26);
    g.lineTo(-5.5, 17);
    g.lineTo(-5.5, -8);
    g.lineTo(-15, -8);
    g.closePath();
  };
  path();
  g.strokeStyle = "#ffffff";
  g.lineWidth = 8;
  g.lineJoin = "round";
  g.stroke();
  path();
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = "#1a1408";
  g.lineWidth = 3.5;
  g.stroke();
  g.shadowBlur = 0;
  g.shadowOffsetY = 0;
  g.strokeStyle = "#1a1408";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, 16);
  g.lineTo(0, -22);
  g.stroke();
  g.fillStyle = "#1a1408";
  g.beginPath();
  g.arc(0, 6, 3.6, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
let discoverySetCache: { ref: string[]; len: number; set: Set<string> } | null = null;
function discoverySet(cells: string[]): Set<string> {
  if (discoverySetCache && discoverySetCache.ref === cells && discoverySetCache.len === cells.length) {
    return discoverySetCache.set;
  }
  const set = new Set(cells);
  discoverySetCache = { ref: cells, len: cells.length, set };
  return set;
}
/** Stufe 41: Fog-Overlay für die große Karte (dunkel = unerforscht). */
function fogMapImage(cells: string[]): string {
  const cols = Math.ceil((MAP_MAX_X - MAP_MIN_X) / DISCOVERY_CELL);
  const rows = Math.ceil((MAP_MAX_Z - MAP_MIN_Z) / DISCOVERY_CELL);
  const px = 10;
  const canvas = document.createElement("canvas");
  canvas.width = cols * px;
  canvas.height = rows * px;
  const g = canvas.getContext("2d");
  if (!g) return "";
  const known = new Set(cells);
  g.fillStyle = "rgba(6,8,12,0.92)";
  for (let cx = 0; cx < cols; cx++) {
    for (let cz = 0; cz < rows; cz++) {
      if (!known.has(discoveryCellKey(cx, cz))) g.fillRect(cx * px, cz * px, px, px);
    }
  }
  return canvas.toDataURL("image/png");
}
function terrainMapImage(): string {
  if (terrainMapCache) return terrainMapCache;
  const W = 272;
  const H = 264;
  const step = 2.5 * WORLD_SCALE; // Stufe 30: Welt 1156 x 1122 m auf gleicher Leinwand
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (!g) return "";
  const img = g.createImageData(W, H);
  const heights = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      heights[j * W + i] = terrainHeight(-340 * WORLD_SCALE + i * step, -340 * WORLD_SCALE + j * step);
    }
  }
  const mix = (a: number[], b: number[], t: number) => [
    a[0]! + (b[0]! - a[0]!) * t,
    a[1]! + (b[1]! - a[1]!) * t,
    a[2]! + (b[2]! - a[2]!) * t,
  ];
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      // Farb-/Biom-Logik in alten Koordinaten (Übergänge bleiben weich)
      const x = (-340 * WORLD_SCALE + i * step) / WORLD_SCALE;
      const z = (-340 * WORLD_SCALE + j * step) / WORLD_SCALE;
      const h = heights[j * W + i]!;
      const hx = heights[j * W + Math.min(W - 1, i + 1)]! - h;
      const shade = Math.max(-0.32, Math.min(0.32, -hx * 0.16));
      const noise = Math.sin(x * 0.23 + z * 0.31) * 0.5 + Math.sin(x * 0.061 - z * 0.047) * 0.5;
      let col: number[];
      const lakeD = Math.hypot(x + 34, z + 42);
      const oasisD = Math.hypot(x - 214, z + 40);
      if (h < -0.55 || (lakeD < 23.6 && h < -0.4) || (oasisD < 8.4 && h < 1.0)) {
        const depth = Math.max(0, Math.min(1, (-0.55 - h) / 5));
        col = mix([86, 168, 188], [18, 74, 99], depth);
      } else if (h < 0.32) {
        col = [216, 196, 150]; // Sand nur an echten Ufern/Küsten
      } else {
        col = mix([104, 148, 78], [72, 116, 62], Math.max(0, Math.min(1, noise * 0.5 + 0.5)));
        if (noise > 0.55) col = mix(col, [52, 92, 52], 0.55); // Wald-Flecken
        const desertD = Math.hypot(x - 235, z + 58);
        if (desertD < 88) col = mix([222, 196, 138], col, Math.max(0, Math.min(1, (desertD - 58) / 30)));
        const moorD = Math.hypot(x - 175, z - 70);
        if (moorD < 62) col = mix([86, 96, 62], col, Math.max(0, Math.min(1, (moorD - 38) / 24)));
        const ashD = Math.hypot(x - 238, z + 218);
        if (ashD < 112) col = mix([84, 70, 60], col, Math.max(0, Math.min(1, (ashD - 78) / 34)));
        const frostD = Math.hypot(x + 160, z + 205);
        if (frostD < 100) col = mix([236, 242, 245], col, Math.max(0, Math.min(1, (frostD - 66) / 34)));
        if (z > 168 && x > 130) col = mix(col, [46, 112, 62], 0.65); // Yumara-Dschungel
        if (h > 9) col = mix(col, [128, 122, 112], Math.min(1, (h - 9) / 7));
        if (h > 17) col = mix(col, [240, 244, 246], Math.min(1, (h - 17) / 8));
      }
      const idx = (j * W + i) * 4;
      img.data[idx] = Math.max(0, Math.min(255, col[0]! * (1 + shade)));
      img.data[idx + 1] = Math.max(0, Math.min(255, col[1]! * (1 + shade)));
      img.data[idx + 2] = Math.max(0, Math.min(255, col[2]! * (1 + shade)));
      img.data[idx + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const toPx = (x: number) => ((x + 340 * WORLD_SCALE) / (680 * WORLD_SCALE)) * W;
  const toPy = (z: number) => ((z + 340 * WORLD_SCALE) / (660 * WORLD_SCALE)) * H;
  // Wege/Straßen
  g.strokeStyle = "rgba(214,192,150,0.9)";
  g.lineCap = "round";
  const roads: [number, number, number, number][] = [
    [0, -118, 0, 72], [-16, 72, -98, 80], [-98, 80, -162, 88],
    [-165, 92, -258, 52], [228, -48, 208, -188], [-98, 48, -84, -20],
    [0, 72, 62, -38], [64, -8, 132, 18], [-98, 48, -72, 6], [0, 72, -38, 68],
  ];
  for (const [rx1, rz1, rx2, rz2] of roads) {
    const x1 = rx1 * WORLD_SCALE; const z1 = rz1 * WORLD_SCALE;
    const x2 = rx2 * WORLD_SCALE; const z2 = rz2 * WORLD_SCALE;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(toPx(x1), toPy(z1));
    g.lineTo(toPx(x2), toPy(z2));
    g.stroke();
  }
  // Silberfluss
  g.strokeStyle = "rgba(77,179,201,0.95)";
  g.lineWidth = 2;
  g.beginPath();
  RIVER_PATH.forEach(([x, z], i) => {
    if (i === 0) g.moveTo(toPx(x), toPy(z));
    else g.lineTo(toPx(x), toPy(z));
  });
  g.stroke();
  terrainMapCache = canvas.toDataURL("image/png");
  return terrainMapCache;
}

type MapFilter = "alle" | "quests" | "staedte" | "dungeons" | "angeln" | "haendler" | "reise" | "gebiete";

function MapPanel({ s, engine, addToast, close }: PanelProps) {
  const shrineForPoi: Record<string, string> = {
    stadt: "stadt", see: "see", berge: "berge", ruinen: "ruinen", festung: "festung",
    frostmark: "frostmark", moor: "moor", wueste: "wueste", hochland: "hochland",
    salzhafen: "salzhafen", gruenau: "gruenau", sturmblick: "sturmblick",
    aschenlande: "aschenlande", rebenhain: "rebenhain",
    pirateninsel: "pirateninsel", dschungel: "dschungel",
  };
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [filter, setFilter] = useState<MapFilter>("alle");
  const [, setTick] = useState(0);
  const dragRef = useRef<{ id: number; startX: number; startY: number; ox: number; oy: number; moved: number } | null>(null);
  const suppressClick = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapImage = useMemo(() => terrainMapImage(), []);
  // Stufe 41: Fog of War über dem Gelände, unter allen Markern.
  const fogImage = useMemo(
    () => fogMapImage(s.discoveredCells ?? []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.discoveredCells, s.discoveredCells?.length],
  );
  const discoveredPoi = (id: string) => (s.discoveredPois ?? []).includes(id);
  // Live-Map: Positionen alle 0,6 s frisch von der Engine holen
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 600);
    return () => window.clearInterval(id);
  }, []);
  const live = engine.getMapData();
  const toPct = (x: number, z: number) => ({
    left: `${((x + 340 * WORLD_SCALE) / (680 * WORLD_SCALE)) * 100}%`,
    top: `${((z + 340 * WORLD_SCALE) / (660 * WORLD_SCALE)) * 100}%`,
  });
  const zoom = (next: number) => setScale(Math.max(1, Math.min(3.4, next)));
  const counter = 1 / scale; // Marker/Beschriftungen bleiben lesbar groß
  const cityIds = new Set(["stadt", "salzhafen", "gruenau", "rebenhain", "pirateninsel", "dschungel", "blattheim", "sturmblick", "aschenlande", "gildenhalle", "festung"]);
  const dungeonIds = new Set(["ruinen", "frosthoehle", "moorruine", "glutkammer", "weinkeller", "sonnentempel", "sturmthron", "krakenarena", "sonnenarena", "boss"]);
  const majorIds = new Set(["stadt", "salzhafen", "gruenau", "rebenhain", "pirateninsel", "dschungel", "frostmark", "aschenlande", "festung", "moor", "wueste", "hochland", "see"]);
  const showPoi = (id: string) => {
    if (filter === "alle") return true;
    if (filter === "staedte") return cityIds.has(id);
    if (filter === "dungeons") return dungeonIds.has(id);
    if (filter === "reise") return !!shrineForPoi[id];
    return false;
  };
  const filters: [MapFilter, string][] = [
    ["alle", "Alle"], ["quests", "❗ Quests"], ["staedte", "🏰 Städte"],
    ["dungeons", "💀 Dungeons"], ["angeln", "🎣 Angelstellen"],
    ["haendler", "🛒 Händler & Dienste"], ["reise", "✦ Schnellreise"], ["gebiete", "🚩 Gebiete"],
  ];
  const centerOnMe = () => {
    const el = containerRef.current;
    const nextScale = Math.max(scale, 1.9);
    setScale(nextScale);
    if (el) {
      setOffset({
        x: -(((live.x + 340 * WORLD_SCALE) / (680 * WORLD_SCALE)) - 0.5) * el.clientWidth * nextScale,
        y: -(((live.z + 340 * WORLD_SCALE) / (660 * WORLD_SCALE)) - 0.5) * el.clientHeight * nextScale,
      });
    }
  };
  const story = STORY_QUESTS.find((q) => !s.storyProgress[q.id]?.claimed);
  const tracked = trackedTarget(s);
  const questNpcs = live.npcs.filter((n) => n.markerState);
  // Stufe 47: Alle Dienst-NPCs auf der Karte (Händler, Stall, Jäger,
  // Barbier, Makler, Handwerks-Meister) – Dienste gibt es in der Welt.
  const merchants = live.npcs.filter((n) =>
    ["markt", "reittier", "begleiter", "barbier", "makler", "crafting"].includes(n.panel));
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Filter-Chips: Karte bleibt aufgeräumt, jede Kategorie einzeln */}
      <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Kartenfilter">
        {filters.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={`${filter === id ? "btn-gold" : "btn-dark"} min-h-9 rounded-full px-3 text-xs font-bold`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-bold text-[#a5d6a7]">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#66bb6a]" />
          Live · {engine.zoneName} · {Math.round(live.x)}, {Math.round(live.z)}
        </span>
      </div>
      <div
        ref={containerRef}
        className="relative min-h-0 flex-1 touch-none overflow-hidden rounded-xl border border-[#3a4a42] bg-[#1d5f73]"
        role="application"
        aria-label="Live-Weltkarte von Auralis. Ziehen zum Verschieben, Mausrad oder Plus/Minus zum Zoomen, Orte antippen für Schnellreise."
        onWheel={(e) => zoom(scale + (e.deltaY < 0 ? 0.25 : -0.25))}
        onPointerDown={(e) => {
          dragRef.current = { id: e.pointerId, startX: e.clientX, startY: e.clientY, ox: offset.x, oy: offset.y, moved: 0 };
        }}
        onPointerMove={(e) => {
          const d = dragRef.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.startX;
          const dy = e.clientY - d.startY;
          d.moved = Math.max(d.moved, Math.hypot(dx, dy));
          if (d.moved > 6) {
            suppressClick.current = true;
            const limit = 520 * (scale - 1) + 80;
            setOffset({
              x: Math.max(-limit, Math.min(limit, d.ox + dx)),
              y: Math.max(-limit, Math.min(limit, d.oy + dy)),
            });
          }
        }}
        onPointerUp={() => {
          dragRef.current = null;
          window.setTimeout(() => { suppressClick.current = false; }, 60);
        }}
        onPointerCancel={() => { dragRef.current = null; }}
      >
        <div
          className="absolute inset-0"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`, transformOrigin: "center" }}
        >
          <img
            src={mapImage}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full"
            style={{ imageRendering: "auto" }}
          />
          {/* Stufe 41: unerforschte Gebiete dunkel (Quest-!/? darüber) */}
          {fogImage && (
            <img
              src={fogImage}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full"
              style={{ filter: "blur(2px)" }}
            />
          )}
          {/* Gebietskontrolle: dezenter Ring nur im Gebiete-Filter */}
          {filter === "gebiete" && REGIONS.filter((region) => isDiscoveredAt(s.discoveredCells, region.x, region.z)).map((region) => {
            const holder = s.regionControl[region.id] ?? region.initialHolder;
            return (
              <div
                key={`control-${region.id}`}
                className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2"
                style={{
                  ...toPct(region.x, region.z),
                  width: "13%",
                  height: "13%",
                  borderColor: FACTIONS[holder].color,
                  background: `${FACTIONS[holder].color}2e`,
                }}
                title={`${region.name}: ${FACTIONS[holder].name}`}
              >
                <span
                  className="whitespace-nowrap rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-[#e8dcc0]"
                  style={{ transform: `scale(${counter})` }}
                >
                  {region.name.split(" (")[0]} · {regionLevelText(region)} · {FACTIONS[holder].name}
                </span>
              </div>
            );
          })}
          {/* Orte (Filter + entzerrte Beschriftungen) */}
          {POIS.filter((poi) => showPoi(poi.id) && discoveredPoi(poi.id)).map((poi) => {
            const shrineId = shrineForPoi[poi.id];
            const unlocked = shrineId ? s.shrines.includes(shrineId) : false;
            const label = majorIds.has(poi.id) || scale >= 1.55 || filter !== "alle";
            return (
              <button
                key={poi.id}
                type="button"
                aria-label={`${poi.name}${unlocked ? " – Schnellreise (10 Gold)" : ""}`}
                className="absolute flex flex-col items-center"
                style={{ ...toPct(poi.x, poi.z), transform: `translate(-50%,-50%) scale(${counter})` }}
                onClick={() => {
                  if (suppressClick.current) return;
                  if (!shrineId) {
                    addToast(`${poi.name}: Hier gibt es keinen Schnellreise-Schrein.`);
                    return;
                  }
                  if (!unlocked) {
                    addToast(`Schrein bei ${poi.name} noch nicht entdeckt – reise zu Fuß, per Reittier oder Schiff dorthin und aktiviere ihn mit E.`, "#ef9a9a");
                    return;
                  }
                  if (s.gold < 10) {
                    addToast("Schnellreise kostet 10 Gold.", "#ef9a9a");
                    return;
                  }
                  s.gold -= 10;
                  engine.clearModes();
                  const arrival: Record<string, [number, number]> = {
                    dschungel: [232 * WORLD_SCALE, 214 * WORLD_SCALE],
                    pirateninsel: [-282 * WORLD_SCALE, 212 * WORLD_SCALE],
                  };
                  const [ax, az] = arrival[poi.id] ?? [poi.x + 6, poi.z + 6];
                  engine.teleportTo(ax, az, poi.name);
                  close();
                }}
              >
                <span className="text-lg" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.85))" }}>{poi.icon}</span>
                {label && (
                  <span className="whitespace-nowrap rounded bg-black/55 px-1 text-[10px] font-bold text-[#e8dcc0]">
                    {poi.name.replace(/ \(.*\)$/, "")}{unlocked ? " ✦" : ""}
                  </span>
                )}
              </button>
            );
          })}
          {/* Angelstellen */}
          {(filter === "alle" || filter === "angeln") && FISHING_SPOTS.filter((spot) => isDiscoveredAt(s.discoveredCells, spot.x, spot.z)).map((spot) => {
            const fishLvl = fishingLevelFromXp(s.fishingXp).level;
            const locked = fishLvl < spot.reqLevel;
            return (
              <button
                key={`fish-${spot.id}`}
                type="button"
                aria-label={`Angelstelle ${spot.name}, Angel-Level ${spot.reqLevel} nötig, Güte ${spot.tier} von 5${locked ? ", gesperrt" : ""}. Mögliche Fänge: ${spot.loot}`}
                className="absolute flex flex-col items-center"
                style={{ ...toPct(spot.x, spot.z), transform: `translate(-50%,-50%) scale(${counter})` }}
                onClick={() => {
                  if (suppressClick.current) return;
                  addToast(
                    locked
                      ? `🔒 ${spot.name} ★${spot.tier}: Angel-Level ${spot.reqLevel} nötig (du: ${fishLvl}). Mögliche Fänge: ${spot.loot}.`
                      : `🎣 ${spot.name} ★${spot.tier}: offen für dich (Angel-Lv. ${fishLvl}). Mögliche Fänge: ${spot.loot}. ${Math.round(Math.hypot(spot.x - live.x, spot.z - live.z))} m entfernt.`,
                    locked ? "#ffcc80" : "#a8e6ff",
                  );
                }}
              >
                <span className="text-base" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.85))" }}>{locked ? "🔒" : "🎣"}</span>
                {(filter === "angeln" || scale >= 1.7) && (
                  <span className={`whitespace-nowrap rounded px-1 text-[9px] font-bold ${locked ? "bg-black/55 text-[#ffcc80]" : "bg-black/55 text-[#a8e6ff]"}`}>
                    Lv.{spot.reqLevel} ★{spot.tier}
                  </span>
                )}
              </button>
            );
          })}
          {/* Stufe 21: Besichtigungs-Ziel des Maklers auf der Weltkarte */}
          {live.viewingMarker && (
            <div
              className="pointer-events-none absolute flex flex-col items-center"
              style={{ ...toPct(live.viewingMarker.x, live.viewingMarker.z), transform: `translate(-50%,-50%) scale(${counter})`, zIndex: 5 }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#ffd54f] text-base shadow-[0_2px_8px_rgba(0,0,0,0.8)]">🏠</span>
              <span className="whitespace-nowrap rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-[#ffe082]">
                Besichtigung: {live.viewingMarker.label}
              </span>
            </div>
          )}
          {/* Quest-NPCs live: ! verfügbar, ? abgabebereit (gold), ? läuft (grau) */}
          {/* Stufe 43: Markiertes eigenes Haus auf der Weltkarte */}
          {s.house && s.houseMarked && (
            <div
              className="pointer-events-none absolute flex flex-col items-center"
              style={{ ...toPct(houseDef(s.activeHouse).x, houseDef(s.activeHouse).z), transform: `translate(-50%,-50%) scale(${counter})`, zIndex: 6 }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#ffd54f] text-xl shadow-[0_2px_10px_rgba(0,0,0,0.85)]">🏠</span>
              <span className="whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-[#ffe082]">
                Dein Haus: {houseDef(s.activeHouse).name}
              </span>
            </div>
          )}
          {/* Stufe 43: Fährstege (⛵) – jede Überfahrt eigener großer Steg
              mit Kapitän; Klick zeigt Ziel, Kapitän, Preis, Entfernung */}
          {(filter === "alle" || filter === "haendler") && FERRY_PIERS.filter((pier) => isDiscoveredAt(s.discoveredCells, pier.x, pier.z)).map((pier) => (
            <button
              key={`ferry-${pier.id}`}
              type="button"
              aria-label={`Fährsteg ${pier.from} nach ${pier.to}, ${pier.captain}, Überfahrt ${pier.cost} Gold`}
              className="absolute flex flex-col items-center"
              style={{ ...toPct(pier.x, pier.z), transform: `translate(-50%,-50%) scale(${counter})`, zIndex: 6 }}
              onClick={() => {
                if (suppressClick.current) return;
                addToast(`⛵ Fährsteg ${pier.from} → ${pier.to}: ${pier.captain} steht am Stegende, Überfahrt ${pier.cost} Gold (E am Steg). ${Math.round(Math.hypot(pier.x - live.x, pier.z - live.z))} m entfernt.`, "#a8e6ff");
              }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#2471a3] text-lg shadow-[0_2px_8px_rgba(0,0,0,0.85)]">⛵</span>
              {(scale >= 1.2 || filter !== "alle") && (
                <span className="whitespace-nowrap rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-[#a8e6ff]">
                  Fähre nach {pier.to} · {pier.cost} Gold
                </span>
              )}
            </button>
          ))}
          {/* Quest-NPCs live: ! verfügbar, ? abgabebereit (gold), ? läuft (grau) */}
                    {/* Stufe 41: Quest-!/? immer sichtbar, auch auf verdeckter Karte */}
          {questNpcs.map((n) => (
            <div
              key={`quest-${n.name}`}
              className="pointer-events-none absolute flex flex-col items-center"
              style={{ ...toPct(n.x, n.z), transform: `translate(-50%,-90%) scale(${counter})` }}
              title={`${n.name}: ${n.markerTitle}`}
            >
              <span
                className="text-[22px] font-black leading-none"
                style={{
                  color: n.markerState === "active" ? "#b0bec5" : "#ffd54f",
                  textShadow: "0 2px 4px rgba(0,0,0,0.9), 0 0 8px rgba(255,213,79,0.55)",
                }}
              >
                {n.markerState === "available" ? "!" : "?"}
              </span>
              {(filter === "quests" || scale >= 1.7) && (
                <span className="whitespace-nowrap rounded bg-black/55 px-1 text-[9px] font-bold text-[#ffe9b0]">{n.name}</span>
              )}
            </div>
          ))}
          {/* Händler */}
          {filter === "haendler" && merchants.filter((n) => isDiscoveredAt(s.discoveredCells, n.x, n.z)).map((n) => (
            <div
              key={`shop-${n.name}`}
              className="pointer-events-none absolute flex flex-col items-center"
              style={{ ...toPct(n.x, n.z), transform: `translate(-50%,-50%) scale(${counter})` }}
              title={`${n.name} (${n.role})`}
            >
              <span className="text-base" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.85))" }}>
                {n.panel === "reittier" ? "🐴" : n.panel === "begleiter" ? "🐾" : n.panel === "barbier" ? "🪞"
                  : n.panel === "makler" ? "🏠" : n.panel === "crafting" ? "🔨" : "🛒"}
              </span>
              <span className="whitespace-nowrap rounded bg-black/55 px-1 text-[9px] font-bold text-[#e8dcc0]">{n.name}</span>
            </div>
          ))}
          {/* Welt-Event live */}
          {live.worldEvent && (
            <div
              className="pointer-events-none absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#ffb74d] text-base shadow-lg"
              style={{ ...toPct(live.worldEvent.x, live.worldEvent.z), transform: `translate(-50%,-50%) scale(${counter})` }}
              title={live.worldEvent.title}
            >
              ⚔
            </div>
          )}
          {/* Story-Ziel + verfolgte Quest */}
          {story && (
            <div
              className="pointer-events-none absolute flex h-7 w-7 rotate-45 items-center justify-center border-2 border-white bg-[#7a5fd0] text-sm font-bold text-white shadow-lg"
              style={{ ...toPct(story.x, story.z), transform: `translate(-50%,-50%) rotate(45deg) scale(${counter})` }}
              title={`Hauptgeschichte: ${story.title} (${story.region})`}
            >
              <span className="-rotate-45">!</span>
            </div>
          )}
          {tracked && (
            <div
              className="pointer-events-none absolute flex h-7 w-7 rotate-45 items-center justify-center border-2 border-white bg-[#c9a24b] text-sm font-bold text-[#1a1408] shadow-lg"
              style={{ ...toPct(tracked.x, tracked.z), transform: `translate(-50%,-50%) rotate(45deg) scale(${counter})` }}
              title={`Verfolgte Quest: ${tracked.label}`}
            >
              <span className="-rotate-45">?</span>
            </div>
          )}
          {/* Echte Mitspieler live (grün) */}
          {live.remotePlayers.map((rp) => (
            <div
              key={`remote-${rp.name}`}
              className="pointer-events-none absolute flex flex-col items-center"
              style={{ ...toPct(rp.x, rp.z), transform: `translate(-50%,-50%) scale(${counter})` }}
              title={`${rp.name} · Lv. ${rp.level} (echter Spieler)`}
            >
              <span className="block h-3 w-3 rounded-full border-2 border-white bg-[#66bb6a] shadow" />
              <span className="whitespace-nowrap rounded bg-black/55 px-1 text-[9px] font-bold text-[#a5d6a7]">
                {rp.name} · {rp.level}
              </span>
            </div>
          ))}
          {/* Gruppenmitglieder live (blau) */}
          {live.partyMembers.map((mate) => (
            <div
              key={`party-${mate.name}`}
              className="pointer-events-none absolute flex flex-col items-center"
              style={{ ...toPct(mate.x, mate.z), transform: `translate(-50%,-50%) scale(${counter})` }}
              title={`${mate.name} (${mate.role}, simuliert)`}
            >
              <span className="block h-3 w-3 rounded-full border-2 border-white bg-[#42a5f5] shadow" />
              <span className="whitespace-nowrap rounded bg-black/55 px-1 text-[9px] font-bold text-[#a8e6ff]">{mate.name}</span>
            </div>
          ))}
          {/* Spieler-Pfeil live mit Blickrichtung – Stufe 42: genauso
              deutlich wie auf der Minimap (groß, goldweißer Verlauf,
              dicker dunkler Rand + weißer Halo, Schatten, Puls-Ring
              und „Du“-Schild, Spitze = Blickrichtung). In Instanzen
              (Haus/Gildenhalle/Dungeon) zeigt er den Eingang. */}
          {(() => {
            const px = live.x <= 340 * WORLD_SCALE ? live.x : live.inHouseInstance ? live.house.x : null;
            const pz = live.x <= 340 * WORLD_SCALE ? live.z : live.inHouseInstance ? live.house.z : null;
            if (px === null || pz === null) return null;
            return (
              <>
                <div
                  className="pointer-events-none absolute"
                  style={{ ...toPct(px, pz), transform: `translate(-50%,-50%) scale(${counter})`, zIndex: 19 }}
                  aria-hidden="true"
                >
                  <span className="block h-8 w-8 animate-ping rounded-full border-[3px] border-[#ffd54f]/70" />
                </div>
                <div
                  className="pointer-events-none absolute"
                  style={{
                    ...toPct(px, pz),
                    transform: `translate(-50%,-50%) rotate(${(-live.yaw * 180) / Math.PI}deg) scale(${counter})`,
                    filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.95))",
                    zIndex: 20,
                  }}
                  title="Deine Position und Blickrichtung"
                  role="img"
                  aria-label="Deine Position, Pfeilspitze zeigt deine Blickrichtung"
                >
                  <svg width="24" height="41" viewBox="0 0 46 78" style={{ overflow: "visible" }} aria-hidden="true">
                    <defs>
                      <linearGradient id="playerArrowGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="35%" stopColor="#ffd54f" />
                        <stop offset="100%" stopColor="#c9a24b" />
                      </linearGradient>
                    </defs>
                    {/* Gestrichelte Richtungs-Linie vor der Spitze */}
                    <line x1="23" y1="-16" x2="23" y2="2" stroke="#ffffff" strokeWidth="4" strokeDasharray="6 5" strokeLinecap="round" />
                    {/* Langer Pfeil mit Schaft: Spitze = Lauf-/Blickrichtung */}
                    <polygon points="23,2 39,30 29,30 29,58 36,68 23,61 10,68 17,58 17,30 7,30" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinejoin="round" />
                    <polygon points="23,2 39,30 29,30 29,58 36,68 23,61 10,68 17,58 17,30 7,30" fill="url(#playerArrowGold)" stroke="#1a1408" strokeWidth="3.5" strokeLinejoin="round" />
                    <line x1="23" y1="56" x2="23" y2="14" stroke="#1a1408" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="23" cy="46" r="4.5" fill="#1a1408" />
                  </svg>
                </div>
                <div
                  className="pointer-events-none absolute"
                  style={{ ...toPct(px, pz), transform: `translate(-50%,15px) scale(${counter})`, zIndex: 20 }}
                  aria-hidden="true"
                >
                  <span className="whitespace-nowrap rounded-full border border-[#1a1408] bg-[#ffd54f] px-2 py-0.5 text-[11px] font-black text-[#1a1408] shadow">
                    Du{live.inHouseInstance ? " · im Haus" : ""}
                  </span>
                </div>
              </>
            );
          })()}
        </div>
        {/* Zoom + Zentrieren */}
        <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1.5">
          <button type="button" aria-label="Auf mich zentrieren" className="btn-gold flex h-11 w-11 items-center justify-center rounded-full text-base" onClick={centerOnMe}>
            ◎
          </button>
          <button type="button" aria-label="Karte heranzoomen" className="btn-dark flex h-11 w-11 items-center justify-center rounded-full" onClick={() => zoom(scale + 0.4)}>
            <Plus size={19} />
          </button>
          <button type="button" aria-label="Karte herauszoomen" className="btn-dark flex h-11 w-11 items-center justify-center rounded-full" onClick={() => zoom(scale - 0.4)}>
            <Minus size={19} />
          </button>
          <button
            type="button"
            aria-label="Kartenansicht zurücksetzen"
            className="btn-dark flex h-11 w-11 items-center justify-center rounded-full text-xs font-bold"
            onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}
          >
            1:1
          </button>
        </div>
        <div className="plate-soft pointer-events-none absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-xs font-bold text-[#ffe082]">
          Ziehen = verschieben · Mausrad = zoomen · M/Esc = schließen
        </div>
        <div className="plate-soft pointer-events-none absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full text-sm font-black text-[#ffd54f]" aria-hidden="true">
          N
        </div>
      </div>
      {filter === "gebiete" && (
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          {(Object.keys(FACTIONS) as FactionId[]).map((fid) => (
            <span key={fid} className="rounded-full px-2.5 py-1 font-bold text-[#1a1408]" style={{ background: FACTIONS[fid].color }}>
              {FACTIONS[fid].name}: {heldRegions(s, fid).map((r) => r.name).join(", ") || "keine Region"}
            </span>
          ))}
        </div>
      )}
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#9db3a8]">
        <span><b className="text-[#ffd54f]">!</b> Quest verfügbar</span>
        <span><b className="text-[#ffd54f]">?</b> abgabebereit</span>
        <span><b className="text-[#b0bec5]">?</b> läuft</span>
        <span>✦ Schnellreise (10 Gold)</span>
        <span>⚔ Welt-Event</span>
        <span><span className="text-[#66bb6a]">●</span> echter Spieler</span>
        <span><span className="text-[#42a5f5]">●</span> Gruppe (simuliert)</span>
        <span>⬆ du – Pfeilspitze = Laufrichtung</span><span>⛵ Fährsteg (Überfahrt mit Kapitän)</span>
        <span>🌑 dunkel = unerforscht – beim Laufen aufdecken, Orte geben XP</span>
        <span className="w-full">Live: deine Position, Gruppe, Events und Questziele sofort; echte Spieler per Server-Abruf alle 2,5 s (interpoliert, kein Echtzeit-Server).</span>
      </div>
    </div>
  );
}

let adminUnlockedFor = "";

/** Admin-Code wird nur als Hash gespeichert, nie im Klartext und nie im Chat. */
async function hashAdminCode(code: string, charId: string): Promise<string> {
  const raw = `auralis-admin:${charId}:${code}`;
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    return "h1:" + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    let h = 5381;
    for (let i = 0; i < raw.length; i++) h = ((h << 5) + h + raw.charCodeAt(i)) >>> 0;
    return `h0:${h.toString(16)}`;
  }
}
async function adminCodeMatches(code: string, charId: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  if (stored.startsWith("h1:") || stored.startsWith("h0:")) return (await hashAdminCode(code, charId)) === stored;
  return code === stored; // Alt-Spielstand: Klartext wird beim Öffnen auf Hash umgestellt
}

/** Admin-Modus nur für Rainer: Code selbst festlegen, lokaler Schutz (Browser-Stufe). */
function AdminPanel(props: PanelProps) {
  const { s, engine } = props;
  const [code, setCode] = useState("");
  const [code2, setCode2] = useState("");
  const [unlocked, setUnlocked] = useState(adminUnlockedFor === s.id);
  const [, force] = useState(0);
  const log = (text: string) => {
    props.adminLog(`Admin: ${text}`);
    props.refresh();
    force((v) => v + 1);
    props.saveNow();
  };
  const [showCode, setShowCode] = useState(false);
  const [codeError, setCodeError] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newCode2, setNewCode2] = useState("");
  if (!unlocked) {
    const firstTime = !s.adminCode;
    const submit = async () => {
      setCodeError("");
      if (firstTime) {
        if (code.length < 4) { setCodeError("Der Code braucht mindestens 4 Zeichen – zum Beispiel 4 Ziffern oder ein kurzes Wort."); return; }
        if (code !== code2) { setCodeError("Die beiden Eingaben stimmen nicht überein. Bitte beide Felder gleich ausfüllen."); return; }
        s.adminCode = await hashAdminCode(code, s.id);
        adminUnlockedFor = s.id;
        setUnlocked(true);
        setCode(""); setCode2("");
        log("Admin-Code festgelegt und Admin-Modus geöffnet.");
      } else if (await adminCodeMatches(code, s.id, s.adminCode)) {
        if (!s.adminCode.startsWith("h")) s.adminCode = await hashAdminCode(code, s.id);
        adminUnlockedFor = s.id;
        setUnlocked(true);
        setCode("");
        log("Admin-Modus geöffnet.");
      } else {
        setCodeError("Falscher Code. Prüfe Groß-/Kleinschreibung und versuche es noch einmal.");
      }
    };
    return (
      <div className="flex flex-col gap-3">
        <div className="rounded-lg border border-[#c9a24b]/60 bg-black/35 p-3 text-sm leading-relaxed text-[#e8dcc0]">
          <div className="game-font font-bold text-[#ffe082]">👑 Admin-Modus {firstTime ? "einrichten" : "öffnen"}</div>
          {firstTime ? (
            <ol className="mt-1.5 list-decimal space-y-1 pl-5">
              <li>Denke dir einen eigenen Code aus (mindestens 4 Zeichen). ⚔️ Keine Gegner mehr in sicheren Zonen/Städten und kein
              unsichtbarer Gegner-Balken: Der Balken oben zeigt nur noch einen
              sichtbaren Gegner in Reichweite und verschwindet beim Verlassen/
              Teleport in die Stadt.</li>
              <li>Gib ihn unten zweimal gleich ein.</li>
              <li>Tippe auf „Code festlegen &amp; öffnen“ – fertig. Danach öffnet nur dieser Code den Admin-Modus.</li>
            </ol>
          ) : (
            <p className="mt-1.5">Gib deinen selbst festgelegten Admin-Code ein. Nur mit diesem Code öffnet sich der Admin-Modus.</p>
          )}
          <p className="mt-1.5 text-xs text-[#9db3a8]">
            Wichtig: Code merken oder sicher notieren – er wird nur als Hash in deinem Spielstand
            gespeichert und kann nicht angezeigt werden. Niemals im Chat schreiben.
          </p>
        </div>
        <label className="text-sm font-bold text-[#e8dcc0]">
          {firstTime ? "1. Neuer Admin-Code" : "Admin-Code"}
          <span className="mt-1 flex gap-1.5">
            <input
              aria-label={firstTime ? "Neuer Admin-Code" : "Admin-Code"}
              type={showCode ? "text" : "password"}
              autoComplete="new-password"
              value={code}
              maxLength={32}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
              placeholder="Mindestens 4 Zeichen"
              className="min-h-11 min-w-0 flex-1 rounded-md border border-[#3a4a42] bg-black/60 px-3 text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
            />
            <button type="button" aria-label={showCode ? "Code verbergen" : "Code anzeigen"} aria-pressed={showCode}
              className="btn-dark flex min-h-11 w-11 items-center justify-center rounded-md"
              onClick={() => setShowCode((v) => !v)}>
              {showCode ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        {firstTime && (
          <label className="text-sm font-bold text-[#e8dcc0]">
            2. Code wiederholen
            <input
              aria-label="Admin-Code wiederholen"
              type={showCode ? "text" : "password"}
              autoComplete="new-password"
              value={code2}
              maxLength={32}
              onChange={(e) => setCode2(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
              placeholder="Gleichen Code noch einmal eingeben"
              className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-black/60 px-3 text-[#e8dcc0] outline-none focus:border-[#c9a24b]"
            />
          </label>
        )}
        {codeError && (
          <div className="rounded-md bg-[#4a1f1f]/85 px-3 py-2 text-sm font-bold text-[#ffcdd2]" role="alert">{codeError}</div>
        )}
        <button type="button" className="btn-gold min-h-12 rounded-md text-base font-bold" onClick={() => void submit()}>
          {firstTime ? "✓ Code festlegen & Admin-Modus öffnen" : "🔓 Admin-Modus öffnen"}
        </button>
        <p className="text-xs leading-relaxed text-[#9db3a8]">
          So geht es später: Menü → „Admin-Modus (Code)“ → Code eingeben. Im geöffneten Admin-Modus
          kannst du den Code unten ändern oder den Modus wieder sperren. Ehrlich: In der Browser-Stufe
          ist das ein lokaler Schutz in deinem Spielstand; echte Admin-Rechte prüft später der Server.
        </p>
      </div>
    );
  }
  const toggleBtn = (label: string, active: boolean, fn: () => void) => (
    <button
      type="button"
      aria-pressed={active}
      className={`${active ? "btn-gold" : "btn-dark"} min-h-11 rounded-md px-2 text-sm font-bold`}
      onClick={() => { fn(); log(`${label} ${active ? "aus" : "an"}.`); }}
    >
      {label}: {active ? "AN" : "aus"}
    </button>
  );
  const actBtn = (label: string, fn: () => void) => (
    <button
      type="button"
      className="btn-dark min-h-11 rounded-md px-2 text-sm"
      onClick={() => { fn(); log(`${label}.`); }}
    >
      {label}
    </button>
  );
  return (
    <div className="flex flex-col gap-4 text-sm">
      <p className="text-xs leading-relaxed text-[#9db3a8]">
        👑 Admin-Modus für Rainer. Jede Aktion wird im System-Chat protokolliert.
        Fliegen: V = steigen, Shift = sinken.
      </p>
      <section>
        <div className="game-font mb-2 font-bold text-[#c9a24b]">Mächte</div>
        <div className="grid grid-cols-2 gap-2">
          {toggleBtn("Gottmodus", engine.adminGod, () => { engine.adminGod = !engine.adminGod; })}
          {toggleBtn("Fliegen", engine.adminFly, () => { engine.adminFly = !engine.adminFly; })}
          {toggleBtn("NoClip", engine.adminNoClip, () => { engine.adminNoClip = !engine.adminNoClip; })}
          {actBtn("Leben/Mana/Ausdauer auffüllen", () => engine.adminRefill())}
        </div>
        <label className="mt-2 block rounded-md bg-black/30 px-3 py-2">
          Geschwindigkeit: {engine.adminSpeed.toFixed(1)}×
          <input
            aria-label="Admin-Geschwindigkeit"
            type="range" min={0.5} max={4} step={0.5} value={engine.adminSpeed}
            onChange={(e) => { engine.adminSpeed = Number(e.target.value); force((v) => v + 1); }}
            onPointerUp={() => log(`Geschwindigkeit auf ${engine.adminSpeed.toFixed(1)}× gesetzt.`)}
            className="mt-1 w-full accent-[#c9a24b]"
          />
        </label>
      </section>
      <section>
        <div className="game-font mb-2 font-bold text-[#c9a24b]">Belohnungen & Fortschritt</div>
        <div className="grid grid-cols-2 gap-2">
          {actBtn("+1.000 Gold", () => { s.gold += 1000; })}
          {actBtn("+1.000 XP", () => engine.gainXp(1000))}
          {actBtn("Level +1", () => { s.level = Math.min(60, s.level + 1); engine.adminRefill(); })}
          {actBtn("+500 Fraktionsmarken", () => { s.factionTokens += 500; })}
          {actBtn("Legendäre Rüstung spawnen", () => { s.gear.push(rollGear(Math.max(s.level, 10), 0.9)); })}
          {actBtn("Alle Waffen freischalten", () => { s.ownedWeapons = [...WEAPON_IDS]; })}
          {actBtn("Waffenlevel 20 (aktiv)", () => { s.weapons[s.activeWeapon].level = 20; })}
          {actBtn("Alle Berufe Level 10", () => {
            for (const id of Object.keys(PROFESSIONS)) {
              s.professions[id] = { xp: 0, level: Math.max(10, s.professions[id]?.level ?? 1) };
            }
          })}
          {actBtn("10 Heiltränke", () => { s.inventory.heiltrank = (s.inventory.heiltrank ?? 0) + 10; })}
          {actBtn("10 Edelsteine", () => { s.inventory.edelstein = (s.inventory.edelstein ?? 0) + 10; })}
        </div>
      </section>
      <section>
        <div className="game-font mb-2 font-bold text-[#c9a24b]">Teleport</div>
        <div className="grid grid-cols-2 gap-2">
          {POIS.map((poi) => (
            <button
              key={poi.id}
              type="button"
              className="btn-dark min-h-10 rounded-md px-2 text-left text-[13px]"
              onClick={() => {
                engine.clearModes();
                engine.teleportTo(poi.x + 6, poi.z + 6, poi.name);
                log(`Teleport nach ${poi.name}.`);
                props.close();
              }}
            >
              {poi.icon} {poi.name}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {DUNGEONS.map((d) => (
            <button
              key={d.id}
              type="button"
              className="btn-dark min-h-10 rounded-md px-1 text-[13px]"
              onClick={() => { engine.enterDungeon(d.id, "normal"); log(`Dungeon betreten: ${d.name}.`); props.close(); }}
            >
              🏰 {d.name}
            </button>
          ))}
          {RAIDS.map((raid) => (
            <button
              key={raid.id}
              type="button"
              className="btn-dark min-h-10 rounded-md px-1 text-[13px]"
              onClick={() => { engine.enterRaid(raid.id); log(`Raid betreten: ${raid.name}.`); props.close(); }}
            >
              👑 Raid: {raid.name}
            </button>
          ))}
          <button
            type="button"
            className="btn-dark min-h-10 rounded-md px-1 text-[13px]"
            onClick={() => { if (engine.inGuildHall) engine.exitGuildHall(); else engine.enterGuildHall(); log("Gildenhalle umgeschaltet."); props.close(); }}
          >
            🏰 Gildenhalle {engine.inGuildHall ? "verlassen" : "betreten"}
          </button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {([["eskorte", "🐴 Karawanen-Eskorte"], ["invasion", "🏰 Festungs-Invasion"], ["angeln", "🎣 Angel-Turnier"], ["handwerk", "🔨 Handwerks-Fest"], ["saison", "🍂 Saison-Event"], ["kampf", "⚔ Kampf-Event"]] as const).map(([kind, label]) => (
            <button
              key={kind}
              type="button"
              className="btn-dark min-h-10 rounded-md px-1 text-[13px]"
              onClick={() => { engine.triggerWorldEvent(kind); log(`Welt-Event gestartet: ${label}.`); props.close(); }}
            >
              {label}
            </button>
          ))}
        </div>
      </section>
      <section>
        <div className="game-font mb-2 font-bold text-[#c9a24b]">Zeit & Wetter</div>
        <div className="grid grid-cols-4 gap-2">
          {([["Morgen", 7], ["Mittag", 12], ["Abend", 18], ["Nacht", 0]] as const).map(([label, hour]) => (
            <button key={label} type="button" className="btn-dark min-h-10 rounded-md text-[13px]"
              onClick={() => { engine.adminSetClock(hour); log(`Tageszeit: ${label} (${hour}:00 Uhr).`); }}>
              {label}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {([["Pause", 0], ["Normal", 1], ["4×", 4], ["16×", 16]] as const).map(([label, speed]) => (
            <button key={label} type="button" aria-pressed={engine.adminTimeSpeed === speed}
              className={`${engine.adminTimeSpeed === speed ? "btn-gold" : "btn-dark"} min-h-10 rounded-md text-[13px] font-bold`}
              onClick={() => { engine.adminTimeSpeed = speed; log(`Zeitgeschwindigkeit: ${label}.`); }}>
              Zeit {label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {["Klar", "Bewölkt", "Regen", "Gewitter", "Sturm", "Nebel", "Schneefall", "Schneesturm", "Hitze", "Ascheregen"].map((w) => (
            <button key={w} type="button" aria-pressed={engine.adminWeather === w}
              className={`${engine.adminWeather === w ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-3 text-[13px] font-bold`}
              onClick={() => { engine.adminSetWeather(w); log(`Wetter: ${w}.`); }}>
              {w}
            </button>
          ))}
          <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-[13px]"
            onClick={() => { engine.adminSetWeather(null); log("Wetter wieder automatisch."); }}>
            Wetter automatisch
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {([["fruehling", "🌸 Frühling"], ["sommer", "☀️ Sommer"], ["herbst", "🍂 Herbst"], ["winter", "❄️ Winter"]] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={engine.adminSeason === id}
              className={`${engine.adminSeason === id ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-3 text-[13px] font-bold`}
              onClick={() => { engine.adminSetSeason(id); log(`Jahreszeit: ${label} (Landschaftsfarben ab nächstem Start).`); }}>
              {label}
            </button>
          ))}
          <button type="button" className="btn-dark min-h-10 rounded-md px-3 text-[13px]"
            onClick={() => { engine.adminSetSeason(null); log("Jahreszeit wieder nach echtem Kalender."); }}>
            Jahreszeit automatisch
          </button>
        </div>
      </section>
      <section>
        <div className="game-font mb-2 font-bold text-[#c9a24b]">Gegner spawnen</div>
        <div className="grid grid-cols-2 gap-2">
          {actBtn("Wolf spawnen", () => engine.adminSpawnEnemy("wolf"))}
          {actBtn("Bandit spawnen", () => engine.adminSpawnEnemy("bandit"))}
          {actBtn("Elite spawnen", () => engine.adminSpawnEnemy("elite"))}
          {actBtn("Weltboss spawnen", () => engine.adminSpawnEnemy("weltboss"))}
        </div>
      </section>
      <section className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
        <div className="game-font mb-1 font-bold text-[#c9a24b]">🔑 Admin-Code ändern</div>
        <p className="mb-2 text-xs leading-relaxed text-[#9db3a8]">
          Neuen Code zweimal eingeben und speichern. Danach öffnet nur noch der neue Code den Admin-Modus.
        </p>
        <div className="flex flex-col gap-2">
          <input aria-label="Neuer Admin-Code" type={showCode ? "text" : "password"} autoComplete="new-password"
            value={newCode} maxLength={32} onChange={(e) => setNewCode(e.target.value)}
            placeholder="Neuer Code (mindestens 4 Zeichen)"
            className="min-h-11 rounded-md border border-[#3a4a42] bg-black/60 px-3 text-[#e8dcc0] outline-none focus:border-[#c9a24b]" />
          <input aria-label="Neuen Admin-Code wiederholen" type={showCode ? "text" : "password"} autoComplete="new-password"
            value={newCode2} maxLength={32} onChange={(e) => setNewCode2(e.target.value)}
            placeholder="Neuen Code wiederholen"
            className="min-h-11 rounded-md border border-[#3a4a42] bg-black/60 px-3 text-[#e8dcc0] outline-none focus:border-[#c9a24b]" />
          <button type="button" className="btn-gold min-h-11 rounded-md text-sm font-bold"
            onClick={async () => {
              if (newCode.length < 4) { props.addToast("Der neue Code braucht mindestens 4 Zeichen.", "#ef9a9a"); return; }
              if (newCode !== newCode2) { props.addToast("Die beiden neuen Codes stimmen nicht überein.", "#ef9a9a"); return; }
              s.adminCode = await hashAdminCode(newCode, s.id);
              setNewCode(""); setNewCode2("");
              log("Admin-Code geändert.");
              props.addToast("✓ Admin-Code geändert – ab jetzt gilt nur der neue Code.", "#a5d6a7");
            }}>
            Neuen Code speichern
          </button>
        </div>
      </section>
      <button
        type="button"
        className="btn-dark min-h-11 rounded-md text-sm"
        onClick={() => { adminUnlockedFor = ""; engine.adminFly = false; engine.adminGod = false; engine.adminNoClip = false; setUnlocked(false); log("Admin-Modus gesperrt (Fliegen aus)."); }}
      >
        🔒 Admin-Modus sperren
      </button>
    </div>
  );
}

/** Stufe 22: HUD-Editor – Elemente ziehen, skalieren, ein-/ausblenden. */
function HudEditor(props: {
  settings: GameSettings;
  updateSettings: (patch: Partial<GameSettings>) => void;
}) {
  const layout = sanitizeHudLayout(props.settings.hudLayout);
  const [selected, setSelected] = useState<HudElementId>("minimap");
  const dragRef = useRef<{ id: HudElementId; startX: number; startY: number; dx: number; dy: number } | null>(null);
  // Ungefähre Standardpositionen in der Vorschau (Prozent).
  const anchors: Record<HudElementId, { x: number; y: number; short: string }> = {
    name: { x: 10, y: 7, short: "Name" },
    zone: { x: 50, y: 7, short: "Zone/Uhr" },
    minimap: { x: 87, y: 14, short: "Minimap" },
    menu: { x: 89, y: 34, short: "Menü" },
    quests: { x: 87, y: 52, short: "Quests" },
    chat: { x: 14, y: 80, short: "Chat" },
    actionbar: { x: 50, y: 90, short: "Aktionsleiste" },
    touch: { x: 91, y: 74, short: "Touch" },
  };
  const set = (id: HudElementId, patch: Partial<HudElementLayout>) => {
    const next = { ...layout, [id]: { ...layout[id], ...patch } };
    props.updateSettings({ hudLayout: sanitizeHudLayout(next) });
  };
  const sel = layout[selected];
  return (
    <div className="rounded-md bg-black/30 px-3 py-2 text-sm">
      <div className="font-bold text-[#e8dcc0]">🎛️ HUD-Editor – Anzeige anpassen</div>
      <div className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
        Element in der Vorschau antippen und ziehen, um es zu verschieben.
        Darunter Größe einstellen oder ausblenden. Alles wird sofort
        übernommen und mit deinem Charakter gespeichert. Der Menü-Button
        bleibt immer sichtbar, damit du hierher zurückfindest.
      </div>
      <div
        className="relative mt-2 aspect-[16/9] w-full touch-none overflow-hidden rounded-lg border border-[#3a4a42] bg-gradient-to-b from-[#24382e] to-[#141d19]"
        aria-label="HUD-Vorschau: Element ziehen zum Verschieben"
        onPointerMove={(e) => {
          const d = dragRef.current;
          if (!d) return;
          // Vorschau ist kleiner als der Bildschirm: Ziehstrecke ×4.
          set(d.id, {
            dx: Math.round(d.dx + (e.clientX - d.startX) * 4),
            dy: Math.round(d.dy + (e.clientY - d.startY) * 4),
          });
        }}
        onPointerUp={() => { dragRef.current = null; }}
        onPointerCancel={() => { dragRef.current = null; }}
      >
        {(Object.keys(anchors) as HudElementId[]).map((id) => {
          const a = anchors[id];
          const l = layout[id];
          return (
            <button
              key={id}
              type="button"
              aria-label={`HUD-Element ${HUD_ELEMENT_LABELS[id]} ziehen zum Verschieben`}
              aria-pressed={selected === id}
              className={`${selected === id ? "btn-gold" : "btn-dark"} absolute -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-md px-2 py-1 text-[11px] font-bold active:cursor-grabbing ${l.visible ? "" : "opacity-40 line-through"}`}
              style={{
                left: `calc(${a.x}% + ${l.dx / 4}px)`,
                top: `calc(${a.y}% + ${l.dy / 4}px)`,
                scale: String(Math.max(0.7, Math.min(1.4, l.scale))),
              }}
              onPointerDown={(e) => {
                setSelected(id);
                dragRef.current = { id, startX: e.clientX, startY: e.clientY, dx: l.dx, dy: l.dy };
                (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              }}
              onClick={() => setSelected(id)}
            >
              {a.short}
            </button>
          );
        })}
      </div>
      <div className="mt-2 font-bold text-[#ffe082]">{HUD_ELEMENT_LABELS[selected]}</div>
      <label className="mt-1 block">
        Größe: {Math.round(sel.scale * 100)} %
        <input
          aria-label={`Größe von ${HUD_ELEMENT_LABELS[selected]}`}
          type="range" min={0.6} max={1.6} step={0.05}
          value={sel.scale}
          onChange={(e) => set(selected, { scale: Number(e.target.value) })}
          className="mt-1 w-full accent-[#c9a24b]"
        />
      </label>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-[#9db3a8]">Fein verschieben:</span>
        {([["◀", -10, 0], ["▶", 10, 0], ["▲", 0, -10], ["▼", 0, 10]] as const).map(([label, mx, my]) => (
          <button
            key={label}
            type="button"
            aria-label={`${HUD_ELEMENT_LABELS[selected]} ${label === "◀" ? "nach links" : label === "▶" ? "nach rechts" : label === "▲" ? "nach oben" : "nach unten"} verschieben`}
            className="btn-dark min-h-10 min-w-10 rounded-md text-sm font-bold"
            onClick={() => set(selected, { dx: sel.dx + mx, dy: sel.dy + my })}
          >
            {label}
          </button>
        ))}
        <span className="text-xs text-[#9db3a8]">Versatz: {sel.dx} / {sel.dy} px</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {selected !== "menu" && (
          <button
            type="button"
            aria-pressed={sel.visible}
            className="btn-dark min-h-10 rounded-md px-3 text-sm font-bold"
            onClick={() => set(selected, { visible: !sel.visible })}
          >
            {sel.visible ? "🙈 Element ausblenden" : "👁️ Element einblenden"}
          </button>
        )}
        <button
          type="button"
          className="btn-dark min-h-10 rounded-md px-3 text-sm"
          onClick={() => set(selected, { dx: 0, dy: 0, scale: 1, visible: true })}
        >
          Element zurücksetzen
        </button>
        <button
          type="button"
          className="btn-dark min-h-10 rounded-md px-3 text-sm"
          onClick={() => props.updateSettings({ hudLayout: defaultHudLayout() })}
        >
          Gesamtes HUD zurücksetzen
        </button>
      </div>
    </div>
  );
}

function HelpPanel(props: PanelProps & { settingsSection?: SettingsSection }) {
  // Stufe 25: Ohne settingsSection = Hilfe (alles), mit = nur diese
  // Einstellungs-Unterkategorie (Grafik/Audio/Steuerung/Spiel).
  const sec = props.settingsSection;
  const show = (...sections: SettingsSection[]) => !sec || sections.includes(sec);
  // Stufe 14: Tastenbelegung – welche Aktion wartet auf eine Taste?
  const [capturingKey, setCapturingKey] = useState<KeybindId | null>(null);
  useEffect(() => {
    if (!capturingKey) return undefined;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const key = e.key.toLowerCase();
      setCapturingKey(null);
      if (key === "escape") return;
      if (!/^[a-z0-9]$/.test(key) || RESERVED_KEYS.has(key)) {
        props.addToast(`Taste „${e.key}“ ist reserviert (Bewegung/Menüs) – bitte eine freie Taste wählen.`, "#ef9a9a");
        return;
      }
      const kb = { ...(props.settings.keybinds ?? DEFAULT_KEYBINDS) };
      const clash = (Object.keys(kb) as KeybindId[]).find((id) => id !== capturingKey && kb[id] === key);
      if (clash) {
        props.addToast(`Taste „${key.toUpperCase()}“ ist schon für „${KEYBIND_LABELS[clash]}“ belegt.`, "#ef9a9a");
        return;
      }
      kb[capturingKey] = key;
      props.updateSettings({ keybinds: kb });
      props.addToast(`„${KEYBIND_LABELS[capturingKey]}“ liegt jetzt auf Taste ${key.toUpperCase()}.`, "#a5d6a7");
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capturingKey]);
  // Stufe 11: deutsche Stimmen des Browsers (laden oft erst nachträglich)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => germanVoices());
  useEffect(() => {
    const refresh = () => setVoices(germanVoices());
    refresh();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", refresh);
      return () => window.speechSynthesis.removeEventListener("voiceschanged", refresh);
    }
    return undefined;
  }, []);
  const controls: [string, string][] = [
    ["WASD / Joystick", "Bewegen"],
    ["Maus bewegen", "Kamera drehen – Maus-Modus, keine Taste gedrückt halten"],
    ["Klick ins Spiel", "Maus-Modus einschalten (grüner Hinweis = aktiv)"],
    ["Esc", "Menü öffnen (Pause) / Menü schließen"],
    ["F7", "Maus-Modus lösen, Cursor frei für Chat & HUD"],
    ["Linksklick / J", "Leichter Angriff (3er-Kombo)"],
    ["R / K / Schwer-Button", "Schwerer Angriff (Ausdauer)"],
    ["Rechte Maustaste halten", "Blocken (Ausdauer) – kein Block-Slot mehr auf Taste 5; F geht auch"],
    ["Leertaste", "Ausweichen (Unverwundbarkeit) – kein Dodge-Slot mehr auf Taste 6"],
    ["Shift / Sprint", "Sprinten"],
    ["V / Leertaste beritten", "Springen – auch mit Pferd (Flugpose, Landestaub)"],
    ["1 · 2 · 3", "Waffenfähigkeiten"],
    ["X", "Waffenwechsel"],
    ["E (belegbar)", "Interagieren / Sammeln / mit NPCs sprechen / Haustür öffnen & schließen – Tasten unten frei belegbar"],
    ["7 / 8 oder H / G", "Stärksten Heil- / Manatrank trinken (je 12 s Abklingzeit, auf dem Icon sichtbar)"],
    ["Z", "Haus & Hauslager öffnen (Lager selbst nur im Haus drinnen)"],
    ["T / 🐴-Button", "Aufs Reittier auf-/absteigen (Shift = Galopp)"],
    ["Dialog 🔊 Vorlesen", "NPC-Text auf Deutsch vorlesen lassen (Stopp beendet sofort)"],
    ["U", "Reittiere (nur Info – Kauf/Rennen im Stall)"],
    ["+ / − oder Mausrad auf Minimap", "Minimap heran- / herauszoomen"],
    ["Menü-Button oben rechts / Esc", "Gruppiert: Mein Held · Info (Dienste bei NPCs) · Welt & Leute · System + Charakter zurücksetzen"],
    ["I · J · M · C · B · P · L · N · U · O · K · Y", "Inventar · Questlog · Karte · Charakter · Crafting · Fähigkeiten · Expeditionen · Endgame · Reittiere · Online · Begleiter · Angeln"],
  ];
  return (
    <div>
      {!sec && (
        <div className="mb-4 rounded-lg border border-[#c9a24b]/60 bg-black/30 px-3 py-2.5 text-sm leading-relaxed text-[#cfe0d4]">
          <div className="game-font font-bold text-[#ffe082]">🆕 Stufe 47 (v4.7) – Menü nur Info, Dienste in der Welt</div>
          <p className="mt-1">
            Menü schöner gruppiert und nur noch Info – Maklerhaus &amp; Barbier sind
            aus dem Menü raus. Craften nur an Stationen bei den Meistern (Holz →
            Sägewerk/Holzmeister, Edelsteine &amp; Erz → Juwelierin, Eisen →
            Schmelzofen/Schmiede). Markt &amp; Lager nur bei Händler Bero und
            Lagerverwalterin Greta im neuen Lagerhaus; beim NPC-Händler gibt es
            kein Kauf-Cap mehr (×1/×10/×50). Reittiere &amp; Rennen nur im Stall
            (neu: Stall von Grauwacht, Stallmeisterin Frieda), Begleiter bei Jäger
            Wulfhart im neuen Jägerhaus, neues Barbierhaus mit Lotta, Häuser nur
            bei Maklerin Freya. Rennen-Spawn behoben (kein Spawn im Boden), Button
            „Charakter zurücksetzen“ (10 m) im Menü, NPCs grüßen nur beim
            Näherkommen mit Pause &amp; Abwechslung und sind besser sichtbar
            (Schilder bis 85 m, Bodenringe). Neue NPCs sind noch nicht eigens
            vertont; die 499 vertonten Zeilen und Cloud-Konten bleiben erhalten.
          </p>
          <div className="game-font mt-3 font-bold text-[#ffe082]">Stufe 46 (v4.6) – großes Update + Fixes</div>
          <p className="mt-1">
            Langsamer leveln (weniger Erfahrung pro Quest/Gegner, steilere Kurve ab Level 10),
            dafür viele neue Quests in jedem Gebiet, 19 Zwischenquests in der Hauptgeschichte und
            neue Kreaturen (Bären, Hirsche, Krabben, Golems, Geister, Schlangen, Skorpione, Affen).
            Keine Dungeon-Quest mehr, bevor das Level im Gebiet erreichbar ist (Grauwacht → Level 10,
            erst dann Grab von Karath). Haus &amp; Hauslager in 4 Stufen (Plätze UND Gewicht, Taste Z,
            Lager nur im Haus drinnen), Haus markieren + Teleports (Haus 2 Std., Gasthaus 1 Std.),
            Gasthäuser als Respawn-Punkt (E bei der Wirtin), Basar mit 8 Ständen vor der Markthalle –
            NPC-Kaufen/-Verkaufen nur direkt beim Händler (E am Stand), nicht über Menü. Reiten erst
            ab Level 20, Reittiere bis Level 40 verteilt, Reitrennen als eigene Instanz mit
            NPC-Reitern, mit Pferd springen (Leertaste/V). Fährstege mit Kapitän, Schild und Preis
            je Überfahrt (⛵ auf Minimap und Weltkarte), Brunnen mit Wasser, gerade Holzschilder an
            Fassaden, Angelstellen nur ★1–★5, Tränke mit 12 s Abklingzeit und Stufen je Gebiet.
          </p>
          <p className="mt-1 text-xs text-[#9db3a8]">
            Ehrlich: Neue NPCs/Quests sind noch nicht vertont (499 vertonte Zeilen bleiben erhalten).
            Mitspieler sind simuliert; echtes Echtzeit-Multiplayer mit Dedicated Server und die
            UE5-Produktion bleiben spätere Stufen.
          </p>
        </div>
      )}
      {show("steuerung") && (<>
      <div className="game-font font-bold text-[#c9a24b]">Steuerung</div>
      <div className="mt-2 flex flex-col gap-1">
        {controls.map(([key, action]) => (
          <div key={key} className="flex justify-between gap-3 rounded-md bg-black/30 px-3 py-1.5 text-sm">
            <span className="font-bold text-[#ffe082]">{key}</span>
            <span className="text-right text-[#cfe0d4]">{action}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-lg border border-[#c9a24b]/60 bg-black/35 p-3 text-sm leading-relaxed text-[#e8dcc0]" role="note">
        <b className="text-[#ffe082]">ℹ️ Menü = Info, Dienste in der Welt (Stufe 47):</b>{" "}
        Craften nur an Stationen bei den Meistern (Holz → Sägewerk, Edelsteine/Erz → Juwelierin),
        Markt &amp; Lager nur bei Händler Bero / Lagerverwalterin Greta (Lagerhaus Grauwacht),
        Reittiere &amp; Rennen nur im Stall (Frieda in Grauwacht), Begleiter bei Jäger Wulfhart
        im Jägerhaus, Aussehen im Barbierhaus bei Lotta, Häuser bei Maklerin Freya.
        Beim NPC-Händler gibt es kein Kauf-Cap. Goldener Ring am Boden = Dienst-NPC,
        NPCs grüßen nur beim Näherkommen – nicht alle 10 Sekunden.
        <button
          type="button"
          aria-label="Charakter zurücksetzen – 10 Meter zurück auf freien Boden"
          className="btn-gold mt-2 min-h-11 w-full rounded-md px-3 text-sm font-bold"
          onClick={() => { if (props.engine.resetCharacter()) { props.saveNow(); props.refresh(); } }}
        >
          ↩️ Charakter zurücksetzen (10 m) – falls du feststeckst
        </button>
      </div>
      <div className="mt-2 text-xs leading-relaxed text-[#9db3a8]">
        Kampftipp: Gegner blinken vor ihrem Angriff kurz auf – weiche mit Leertaste aus (Unverwundbarkeit)
        oder blocke mit F (kostet Ausdauer, Schild blockt am besten). Jede Waffe löst einen Statuseffekt aus:
        Brennen, Blutung, Gift, Verlangsamen oder Betäubung. Schwere Rüstung schützt besser, macht Ausweichen
        aber teurer und kürzer. Kritische Treffer machen 65 % mehr Schaden. Wechsle mit X zwischen deinen
        zwei Waffen – z. B. Muskete auf Distanz, dann Donnerbüchse im Nahkampf.
        Bosse: Rote Kreise sind Warnzonen (rauslaufen!), Zauber mit 3 Treffern unterbrechen,
        bei 66 %/33 % kommen Diener, unter 20 % beginnt die Wutphase.
      </div>
      </>)}

      {!sec && <div className="game-font mt-5 font-bold text-[#c9a24b]">Einstellungen</div>}
      <div className="mt-2 flex flex-col gap-2">
        {show("grafik") && (
        <div className="rounded-md bg-black/30 px-3 py-2 text-sm">
          <div className="font-bold text-[#e8dcc0]">Grafikqualität</div>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5" role="group" aria-label="Grafikqualität wählen">
            {(["niedrig", "mittel", "hoch", "ultra"] as const).map((q) => (
              <button
                key={q}
                type="button"
                aria-pressed={props.settings.quality === q}
                className={`${props.settings.quality === q ? "btn-gold" : "btn-dark"} min-h-10 rounded-md px-1 text-xs font-bold capitalize`}
                onClick={() => props.updateSettings({ quality: q })}
              >
                {q}
              </button>
            ))}
          </div>
          <div className="mt-1 text-xs text-[#9db3a8]">
            Niedrig = keine Schatten/Vegetation (schwache Geräte) · Ultra = weiche Schatten, hohe Auflösung,
            Lichtschächte und dichteste Vegetation.
          </div>
          <div className="mt-3 font-bold text-[#e8dcc0]">Renderer</div>
          <div className="mt-1 text-xs text-[#9db3a8]">
            WebGL (fest eingestellt). WebGPU wurde entfernt, weil das 3D-Bild damit
            einfrieren konnte. Welcher Renderer läuft, zeigt F9 und die Debug-Log-Datei.
          </div>
        </div>
        )}
        {show("audio") && (<>
        <button
          type="button"
          aria-pressed={props.settings.muted}
          className="btn-dark flex min-h-11 items-center gap-2 rounded-md px-3 text-sm"
          onClick={() => props.updateSettings({ muted: !props.settings.muted })}
        >
          {props.settings.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          Ton: {props.settings.muted ? "Stumm" : "An"} (Musik, Sound & Umgebung)
        </button>
        <label className="rounded-md bg-black/30 px-3 py-2 text-sm">
          Musik-Lautstärke: {Math.round(props.settings.musicVolume * 100)} %
          <input
            aria-label="Musik-Lautstärke"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={props.settings.musicVolume}
            onChange={(e) => props.updateSettings({ musicVolume: Number(e.target.value) })}
            className="mt-1 w-full accent-[#c9a24b]"
          />
          <span className="text-xs text-[#9db3a8]">Atmosphärische Musik je Region: Hafen, Stadt, Frostmark, Moor, Wüste, Kampf.</span>
        </label>
        <label className="rounded-md bg-black/30 px-3 py-2 text-sm">
          Sound-Lautstärke: {Math.round(props.settings.soundVolume * 100)} %
          <input
            aria-label="Sound-Lautstärke"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={props.settings.soundVolume}
            onChange={(e) => props.updateSettings({ soundVolume: Number(e.target.value) })}
            className="mt-1 w-full accent-[#c9a24b]"
          />
          <span className="text-xs text-[#9db3a8]">Kampf, Sammeln, UI – plus Umgebung: Wind, Wasser, Stadt, Möwen, Vögel.</span>
        </label>
        <div className="rounded-md bg-black/30 px-3 py-2 text-sm">
          <div className="font-bold text-[#e8dcc0]">🔊 Deutsche Sprachausgabe (NPC-Dialoge)</div>
          <button
            type="button"
            aria-pressed={props.settings.voiceEnabled}
            className="btn-dark mt-1.5 flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-sm"
            onClick={() => props.updateSettings({ voiceEnabled: !props.settings.voiceEnabled })}
          >
            {props.settings.voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            Sprachausgabe: {props.settings.voiceEnabled ? "An – Dialoge werden vorgelesen" : "Aus"}
          </button>
          <label className="mt-2 block">
            Sprach-Lautstärke: {Math.round(props.settings.voiceVolume * 100)} %
            <input
              aria-label="Lautstärke der Sprachausgabe"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={props.settings.voiceVolume}
              onChange={(e) => props.updateSettings({ voiceVolume: Number(e.target.value) })}
              className="mt-1 w-full accent-[#c9a24b]"
            />
          </label>
          <label className="mt-1 block">
            Sprechtempo: {props.settings.voiceRate.toFixed(2)}×
            <input
              aria-label="Sprechtempo der Sprachausgabe"
              type="range"
              min={0.7}
              max={1.3}
              step={0.05}
              value={props.settings.voiceRate}
              onChange={(e) => props.updateSettings({ voiceRate: Number(e.target.value) })}
              className="mt-1 w-full accent-[#c9a24b]"
            />
          </label>
          <label className="mt-1 block">
            Stimme
            <select
              aria-label="Deutsche Stimme wählen"
              className="mt-1 min-h-11 w-full rounded-md border border-[#3a4a42] bg-[#1a2420] px-2 text-sm text-[#e8dcc0]"
              value={props.settings.voiceName}
              onChange={(e) => props.updateSettings({ voiceName: e.target.value })}
            >
              <option value="">Automatisch – beste deutsche Stimme{pickGermanVoice(props.settings) ? ` (${pickGermanVoice(props.settings)!.name})` : ""}</option>
              {voices.map((v) => (
                <option key={`${v.name}-${v.lang}`} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="btn-dark mt-2 flex min-h-11 items-center gap-2 rounded-md px-3 text-sm"
            onClick={() => speakVoiceTest(props.settings)}
          >
            <Volume2 size={16} /> Stimme testen
          </button>
          <div className="mt-1 text-xs text-[#9db3a8]">
            {!speechSupported()
              ? "Dieser Browser bietet keine Sprachausgabe – Dialoge bleiben als Text lesbar."
              : "Vertonte NPC-Stimmen (499 Zeilen) haben Vorrang, automatisch wird die beste deutsche Stimme deines Geräts gewählt. Gesprochen wird bei Dialogstart, Begrüßung und auf Wunsch („Vorlesen“), nicht bei Chat oder Meldungen. Aus und Stumm stoppen sofort – der Test ist immer hörbar."}
          </div>
        </div>
        </>)}
        {show("steuerung") && (
        <label className="rounded-md bg-black/30 px-3 py-2 text-sm">
          Mausempfindlichkeit: {props.settings.sensitivity.toFixed(1)}
          <input
            aria-label="Mausempfindlichkeit"
            type="range"
            min={0.4}
            max={2}
            step={0.1}
            value={props.settings.sensitivity}
            onChange={(e) => props.updateSettings({ sensitivity: Number(e.target.value) })}
            className="mt-1 w-full accent-[#c9a24b]"
          />
        </label>
        )}
        {show("spiel") && (
        <div className="rounded-md bg-black/30 px-3 py-2 text-sm">
          <div>Tag-Nacht-Zyklus: <b>{props.settings.dayLengthMin} Minuten</b> pro Tag</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Dauer des Tag-Nacht-Zyklus">
            {[45, 60, 75, 90, 120].map((min) => (
              <button
                key={min}
                type="button"
                aria-pressed={props.settings.dayLengthMin === min}
                className={`${props.settings.dayLengthMin === min ? "btn-gold" : "btn-dark"} min-h-9 rounded-md px-3 text-xs font-bold`}
                onClick={() => props.updateSettings({ dayLengthMin: min })}
              >
                {min} Min.
              </button>
            ))}
          </div>
          <div className="mt-1 text-xs text-[#9db3a8]">Ruhiger Tageslauf mit sanften Übergängen bei Sonnenauf- und -untergang. Uhrzeit steht oben rechts im HUD.</div>
        </div>
        )}
        {/* Stufe 14: Komfort, Barrierefreiheit, Tastenbelegung */}
        {show("grafik") && (<>
        <label className="rounded-md bg-black/30 px-3 py-2 text-sm">
          UI-Größe (HUD & Menüs): {Math.round((props.settings.uiScale ?? 1) * 100)} %
          <input
            aria-label="UI-Größe"
            type="range" min={0.85} max={1.45} step={0.05}
            value={props.settings.uiScale ?? 1}
            onChange={(e) => props.updateSettings({ uiScale: Number(e.target.value) })}
            className="mt-1 w-full accent-[#c9a24b]"
          />
          <span className="text-xs text-[#9db3a8]">Größer = besser lesbar, kleiner = mehr Platz für die Welt.</span>
        </label>
        <HudEditor settings={props.settings} updateSettings={props.updateSettings} />
        </>)}
        {([
          ["highContrast", "Hoher Kontrast", "Dunklere Platten, hellere Schrift und stärkere Ränder im HUD."],
          ["reduceMotion", "Weniger Bewegung", "Keine Kamera-Schüttler und ruhigere Animationen."],
          ["showFps", "FPS-Anzeige", "Zeigt die Bildrate oben in der Mitte (Ultra-Ziel: 60 FPS). Taste F9 öffnet die Diagnose mit GPU, Draw Calls und Debug-Log-Download."],          ["invertY", "Maus-Y umkehren", "Kamera neigt sich entgegengesetzt zur Mausbewegung."],
          ["minimapRotate", "Minimap: Blickrichtung oben", "An = Karte dreht sich mit deiner Laufrichtung (Pfeil zeigt immer nach oben). Aus = Norden bleibt oben, der Pfeil zeigt deine Blickrichtung."],
          ["showOwnName", "Eigenen Namen anzeigen", "An = dein Charaktername steht über deinem Kopf. Aus = kein eigener Name beim Laufen (andere Spieler/NPCs bleiben sichtbar)."],
        ] as const).filter(([field]) =>
          field === "invertY" ? show("steuerung")
          : field === "minimapRotate" || field === "showOwnName" ? show("spiel")
          : show("grafik"),
        ).map(([field, label, desc]) => (
          <button
            key={field}
            type="button"
            aria-pressed={!!props.settings[field]}
            className="btn-dark flex min-h-11 flex-col items-start gap-0.5 rounded-md px-3 py-2 text-left text-sm"
            onClick={() => props.updateSettings({ [field]: !props.settings[field] } as Partial<GameSettings>)}
          >
            <span className="font-bold">{label}: {props.settings[field] ? "An" : "Aus"}</span>
            <span className="text-xs font-normal text-[#9db3a8]">{desc}</span>
          </button>
        ))}
        {show("steuerung") && (
        <div className="rounded-md bg-black/30 px-3 py-2 text-sm">
          <div className="font-bold text-[#e8dcc0]">⌨️ Tastenbelegung</div>
          <div className="mt-1 text-xs text-[#9db3a8]">
            Auf „Ändern“ klicken und dann die neue Taste drücken (Esc bricht ab).
            Die Standardtasten bleiben zusätzlich gültig. Bewegung (WASD) und Menüs sind fest.
          </div>
          <div className="mt-2 flex flex-col gap-1.5">
            {(Object.keys(KEYBIND_LABELS) as KeybindId[]).map((id) => (
              <div key={id} className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-[#cfe0d4]">{KEYBIND_LABELS[id]}</span>
                <span className="flex items-center gap-1.5">
                  <span className="min-w-9 rounded bg-black/50 px-2 py-1 text-center font-bold text-[#ffe082]">
                    {((props.settings.keybinds ?? DEFAULT_KEYBINDS)[id] ?? "").toUpperCase()}
                  </span>
                  <button
                    type="button"
                    aria-label={`Taste für ${KEYBIND_LABELS[id]} ändern`}
                    aria-pressed={capturingKey === id}
                    className={`${capturingKey === id ? "btn-gold" : "btn-dark"} min-h-9 rounded-md px-2.5 text-xs font-bold`}
                    onClick={() => setCapturingKey(capturingKey === id ? null : id)}
                  >
                    {capturingKey === id ? "Taste drücken …" : "Ändern"}
                  </button>
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn-dark mt-2 min-h-10 rounded-md px-3 text-sm"
            onClick={() => props.updateSettings({ keybinds: { ...DEFAULT_KEYBINDS } })}
          >
            Tasten auf Standard zurücksetzen
          </button>
        </div>
        )}
        {show("spiel") && (<>
        <div className="rounded-md bg-black/30 px-3 py-2 text-sm">
          <div className="font-bold text-[#e8dcc0]">🎓 Tutorial & Balance (Stufe 14)</div>
          <p className="mt-1 text-xs leading-relaxed text-[#9db3a8]">
            Loot ist nach Level gestaffelt: selten ab Stufe 15, episch ab 30, legendär erst ab 50.
            Gegner-Schaden hat keine One-Shots mehr, XP steigt am Anfang schneller,
            Gold aus Kämpfen ist gegen Inflation gedeckelt. Marktpreise schwanken regional
            mit Steuern je Gebiet (Handelsstation).
          </p>
          <button
            type="button"
            className="btn-dark mt-2 min-h-10 rounded-md px-3 text-sm"
            onClick={() => { props.s.tutorialStep = 0; props.saveNow(); props.close(); }}
          >
            Tutorial erneut anzeigen
          </button>
        </div>
        <div className="flex min-h-11 items-center justify-between rounded-md bg-black/30 px-3 text-sm">
          <span>Sprache</span>
          <span className="font-bold text-[#ffe082]">Deutsch</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {([["", "⚔ Welt-Event (zufällig)"], ["eskorte", "🐴 Karawanen-Eskorte"], ["invasion", "🏰 Festungs-Invasion"], ["angeln", "🎣 Angel-Turnier"], ["handwerk", "🔨 Handwerks-Fest"], ["saison", "🍂 Saison-Event"]] as const).map(([kind, label]) => (
            <button
              key={label}
              type="button"
              className="btn-dark min-h-11 rounded-md px-3 text-left text-sm"
              onClick={() => {
                props.engine.triggerWorldEvent(kind || undefined);
                props.close();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="text-xs text-[#9db3a8]">Welt-Events starten sonst automatisch alle paar Minuten in der offenen Welt.</div>
        </>)}
      </div>

      {!sec && (<>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🏙️ Grauwacht-Erweiterung & Berufshaus-Plan</div>
      <div className="mt-1 text-sm leading-relaxed text-[#cfe0d4]">
        <span className="font-bold text-[#ffe082]">Bestandsaufnahme:</span> Grauwacht hatte
        Marktplatz, Rathaus, Gasthaus, Schmiede, Markthalle, Wohnhäuser und Palisade; alle Berufe
        mit Rezepten, Stationen, Spezialisierung und Werkstatt-Ausbau existierten bereits, dazu
        kaufbare Häuser mit Lager, Garten und Besucher-Regeln.
        <br />
        <span className="font-bold text-[#ffe082]">Umgesetzt in Stufe 17:</span> Neues
        Handwerksviertel östlich der Altstadt mit Stadtmauer, Tor und Türmen, Viertelplatz mit
        Brunnen und Laternen, Straßen und sicherer Zone. Jedes Handwerk hat sein Gebäude:
        Sägemühle (drehendes Wasserrad), Gerberei, Alchemielabor, Schneiderei, Großküche und
        Juwelierwerkstatt – mit funktionalen Stationen (+40 % Berufs-XP), Berufs-NPCs mit
        Dialogen und Tagesablauf (Pendeln zwischen Gebäude, Station und Platz) und einer
        patrouillierenden Wache. Dazu das persönliche Berufshaus: Grundstück in Grauwacht,
        Grünau, Salzhafen oder Rebenhain kaufen, Beruf wählen (Schmied, Holz-/Lederverarbeiter,
        Alchemist, Koch, Schneider, Juwelier, Waffenbauer), 4 Ausbaustufen bis zur
        Meisterwerkstatt, Lager, Verkaufsstand, Mitarbeiter und Zugangsrechte – das Gebäude im
        Viertel wächst sichtbar mit.
        <br />
        <span className="font-bold text-[#ffe082]">Umgesetzt in Stufe 18:</span> Serverseitige
        Besitzverwaltung (12 Grundstücke, jedes nur einmal, ein Grundstück pro Account),
        Verkauf an echte Spieler im Haus-Shop mit serverseitig geprüften Zugangsrechten,
        Auftragsbrett echter Spieler mit hinterlegtem Gold, Mitarbeiter mit Lohn und
        Auto-Produktion, Produktionsketten je Beruf, Tages-Nachfrage, Gestaltung
        (Name, Dach-/Bannerfarben), Besuche bei anderen Berufshäusern und Grundstücksverkauf.
        <br />
        <span className="font-bold text-[#ffe082]">Nächste Schritte:</span> Echtzeit-Besucher
        und gemeinsames Produzieren im Haus, begehbare Berufsgebäude-Innenräume, weitere
        Viertel in Salzhafen/Rebenhain – dafür braucht es den Dedicated Server. Ehrlich:
        NPC-Kundschaft und Mitarbeiter-NPCs sind simuliert.
      </div>
      <div className="game-font mt-5 font-bold text-[#c9a24b]">🎨 Grafik- & Weltverbesserungs-Plan</div>
      <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-[#cfe0d4]">
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#ffe082]">Qualitätsmaßstab:</span> stilisierter
          Fantasy-Look bleibt, aber keine Platzhalter und keine Spielzeug-Objekte. Jede Stufe
          verbessert Welt, Grafik und Systeme, ohne bestehende Inhalte (Quests, Berufe, Markt,
          Gilden, Housing, Dungeons, PvP) zu entfernen. Performance bleibt Pflicht: Ultra-Ziel
          60 FPS auf starker Grafikkarte.
          Ehrlich: Browser-Grafik (WebGL) bleibt unter Unreal Engine 5 – die UE5-Produktion ist
          die spätere Stufe für maximale Grafik.
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#81c784]">Bestandsaufnahme (Stufe 17):</span> Grauwacht
          mit Fachwerkhäusern, Marktplatz, Rathaus, Gasthaus, Schmiede und Gildenhalle; weitere
          Orte Salzhafen, Grünau, Rebenhain, Sturmhafen und Yumara mit eigenen Stilen. Landschaft
          mit Gelände-Texturen, Wegen, Silberfluss-Kanal, Stillsee, Küsten und Regionen
          (Frostmark, Nebelmoor, Sandmeer, Windhöhe, Aschenlande). Tageszeit, Wetter, Nebel,
          Wasser mit Wellen/Reflexionen/Uferschaum und Himmel mit Sonne/Mond sind vorhanden.
          Schwächen, die Stufe 17 angeht: Kegel-Gras und Kugel-Blumen (ersetzt durch Grashalme
          und Blumen mit Stiel), Streifen-Wasser (neuer Rausch-Shader), Überschwemmungen
          (trockene Orte, Kanalbett), zugespamte Karte (Live-Karte mit Filtern), fehlende
          Quest-Zeichen und stehende Gruppen-Mates.
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#a8e6ff]">Verbesserungsplan – erledigt in Stufe 17:</span>{" "}
          Quest-!/? über NPCs und auf Karten, korrekter Minimap-Pfeil + rotierende Minimap,
          Live-Weltkarte mit Geländebild und Filtern, Fluss als Kanal mit Ufern/Brücken,
          natürliches Wasser ohne Streifen, realistischere Vegetation mit Blatt-Texturen,
          Tiere an Land, Sprung-Physik ohne Einsinken, aktiv kämpfende Gruppen-Mates
          (Tank/Heiler/DPS) in Dungeon, Raid, Außenposten-Rush und bei Weltbossen.
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#ffb74d]">Nächste Schritte (Reihenfolge):</span>{" "}
          1) Grauwacht weiter verdichten: Marktplatz-Leben, Schilder, Laternen, Fassaden-Details.
          2) Landschaft: dichtere Wälder, Felsformationen, Ufer- und Wegränder ohne harte Kanten.
          3) Beleuchtung: Schatten, Nebel und Himmel je Tageszeit/Wetter feiner abstimmen.
          4) Wasser: Reflexionen und Uferschaum an See, Fluss und Hafen weiter verbessern.
          5) Figuren & Animationen: Kleidung, Waffen und Kampf-Bewegungen hochwertiger.
          6) Performance-Pass: Sichtweiten und Instancing messen und tunen.
          7) Danach Dedicated Server (Echtzeit-Multiplayer) und UE5-Produktion – erst mit
          geprüftem Build-Log, keine Vermutungen.
        </div>
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Architektur & Roadmap</div>
      <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-[#cfe0d4]">
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#81c784]">Stufe 1 (fertig):</span> Browser-Client (Three.js)
          mit Open World, aktivem Kampfsystem, Berufen, Crafting, Quests, Markt,
          Fraktionen, Expedition, Weltboss, Haus und serverseitig gespeicherten Charakteren (Datenbank).
          Mitspieler, Gilden und Chat-Antworten sind simuliert.
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#ffe082]">Stufe 2 – Waffen & Kampf (jetzt spielbar):</span> alle
          14 Waffenarten (Schwert & Schild, Großschwert, Streitaxt, Zweihandaxt, Kriegshammer, Speer, Rapier,
          Bogen, Muskete, Donnerbüchse, Feuerstab, Lebensstab, Eisstulpen, Leerenhandschuh) mit eigenen Modellen,
          Angriffsketten, je zwei Skilltrees, drei Fähigkeiten, Waffenlevel 1–20, Statuseffekten
          (Brennen, Blutung, Gift, Verlangsamen, Betäubung), Blockwerten je Waffe und Rüstungsgewicht beim
          Ausweichen. Neue Waffen gibt es am Markt, per Crafting und als Beute. Dazu Giftspinnen, Skelette,
          Verdorbenen-Schamanen und Elite-Wächter. Mitspieler und Duell-Rivalen bleiben simuliert.
          <span className="mt-1 block">
            <span className="font-bold text-[#a8e6ff]">Welt-Erweiterung:</span> deutlich größere Karte mit
            Frostmark (Schneegebiet mit Tannen, Schneefall, Frostkristallen), Nebelmoor (Sumpf), Sandmeer
            (Wüste mit Oase) und Windhöhe (Hochland) – alle mit Lager, Schrein und eigenen Gegnern.
            NPCs reden jetzt: Dialoge mit Antwortmöglichkeiten (E) und Sprechblasen in der Welt.
            Grauwacht hat große begehbare Gebäude: Rathaus, Gasthaus, Schmiede, Markthalle und Wohnhäuser
            mit großen Innenräumen; dein eigenes Haus bleibt eine riesige Innenraum-Instanz.
          </span>
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#ffb74d]">Stufe 3 – Dungeons, Bosse & PvP (jetzt spielbar):</span> drei
          instanzierte Expeditionen (Grab von Karath, Frosthöhle der Frostmark, Versunkene Ruine im Nebelmoor)
          mit mehreren Räumen, Gegnergruppen, Zwischenboss, Runen-Rätsel, Fallen, Endboss mit Warnzonen,
          Phasen, Adds, unterbrechbaren Zaubern und Wutphase, Normal/Schwer, Dungeonfinder (L), simulierter
          Gruppe (Tank/Heilerin/DPS) und Checkpoint-Respawn. Weltbosse in vier Regionen mit Ankündigung,
          Bossbalken, Mechaniken, seltener Beute und Respawn-Timer, dazu Elitegebiete. PvP vertieft:
          offenes PvP gegen simulierte Rivalen, Duelle mit Herausforderung und Countdown, Außenposten-Rush
          mit drei Punkten, Gebietskrieg mit Hauptmann, Wertung, Rangliste und PvP-Belohnungen.
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#a5d6a7]">Stufe 4 – Berufe, Crafting, Markt & Housing (jetzt spielbar):</span> 17
          Berufe (5 Sammelberufe mit Werkzeugstufen, seltenen Rohstoffen wie Silbererz/Hartholz/Mondblume und
          Angel-Timing-Minispiel; Veredelung mit Schmelzen/Weberei; Handwerk von Waffen- und Rüstungsschmiede
          über Ingenieurskunst, Juwelenschleifen und arkanes Handwerk bis Kochen, Alchemie und Möbelbau).
          Rezeptbuch mit Suche, Filter und Stations-Bonus, Ausrüstungs-Qualität nach Handwerkslevel.
          Handelsstation mit schwankenden Kursen, Preisverlauf, Kauf-/Verkaufsaufträgen, Gebühren,
          regionalen Lagerhäusern und simulierten Spieler-Angeboten. Housing: vier Häuser in Grauwacht
          mit Steuern, Komfort, Einrichtungsmodus (Möbel platzieren/drehen/entfernen), Trophäen-Boni,
          Lagertruhe und Tür-Regel für Besucher (simuliert).
          <span className="mt-1 block">
            <span className="font-bold text-[#ce93d8]">Stufe 5 – Fraktionen, Gilden, Hauptgeschichte &amp; Endgame (jetzt spielbar):</span> drei
            Fraktionen mit Geschichte, Rängen (Ruf + Marken), täglichen Fraktionsquests, Fraktionsladen,
            Gebietskontrolle mit Einfluss und Tribut sowie Fraktionswechsel mit 7 Tagen Abklingzeit.
            Gilden mit Name, Wappen und Farbe, Mitgliederliste mit Rängen, Gildenchat, Gildenbank/Lager,
            wöchentlichen Gildenzielen, Gildenkrieg gegen simulierte Gilden, Freunde-Liste und Gruppen-Einladungen.
            Hauptgeschichte „Die Stimme der Leere“ in 5 Kapiteln / 16 Hauptquests durch alle Regionen mit
            Dialogen, Wegpunkten und Finale gegen Malachar, den Leerenkönig – dazu Nebenquests sowie
            Tages-/Wochenaufträge. Endgame: Ausrüstungswert und Expertise, Umbral-Aufwertung, mutierte
            Expeditionen mit Wochen-Modifikator, wöchentliche Herausforderungen, Erfolge und Titel,
            Ranglisten, Saison-Event (Frostfest in der Frostmark) und Levelgrenze 60.
          </span>
          <span className="mt-1 block">
            <span className="font-bold text-[#81d4fa]">Stufe 6 – Welt &amp; Leben, Reittiere, Grafik &amp; Sound (jetzt spielbar):</span>{" "}
            zweite Stadt Salzhafen an der Küste (Hafen-Kontor, Gasthaus „Zur Salzgischt“, Fischmarkthalle,
            Hafenschmiede, Kapitänshaus, Kais mit vier Schiffen, Leuchtturm mit Lichtkegel, Stall und
            Schrein), Dorf Grünau mit Feldern und Außenposten Sturmblick mit Wachturm. Lebendige Welt:
            NPC-Tagesabläufe (Wachen patrouillieren, Händler am Markt, Bewohner gehen nachts heim),
            Lauf-Animationen, Rehe/Hasen/Füchse/Ziegen, Vogelschwärme und Möwen. Dynamische Welt-Events
            mit Horn-Ankündigung und Karten-Markierung: Überfälle auf Außenposten und Salzhafen, verlorene
            Karawane, Elite-Invasionen – mit Belohnung. Reittiere: vier Pferde im Stall (Grauwacht &
            Salzhafen), Name und Sattelfarbe wählbar, auf-/absteigen mit T, Galopp mit Shift.
            Grafik-Polish: dichtere Vegetation und Blumen, Lichtschächte, fallende Blätter, Wasser-Glanz,
            Lichtstimmung je Region und Tageszeit, vier Qualitätsstufen. Sound: Musik je Region,
            Umgebungsgeräusche (Wind/Wasser/Stadt), Kampf-/Sammel-/UI-Sounds, getrennte Lautstärke-Regler
            und Stumm-Schalter in den Einstellungen.
          </span>
          <span className="mt-1 block">
            <span className="font-bold text-[#ba68c8]">Stufe 7 – Charaktere, Multiplayer-Vorbereitung, Raid &amp; Sponsoren (jetzt spielbar):</span>{" "}
            deutlich menschlichere Figuren (Gesichter mit Augen/Iris, Brauen, Nase, Lippen, Ohren,
            Haare mit Volumen und Strähnen, Hals/Schultern, Arme mit Ellenbogen, Händen und Fingern,
            Beine mit Knien und Stiefeln, detaillierte Rüstung mit Brustplatten, Schulterplatten,
            Armschienen, Gürtel mit Taschen und wehendem Umhang), NPCs mit Berufskleidung
            (Schürzen, Hüte, Helme, Umhänge je Fraktion) und Ultra-Grafik weiter ausgereizt
            (4096er Schatten, größere Sichtweite). Multiplayer-Vorbereitung sichtbar im Spiel:
            Login-/Registrierungs-Bildschirm, Serverauswahl mit simulierter Auslastung und
            Warteschlange, 5 Charakterplätze pro Account, Gruppenfinder für Expeditionen/Raid/PvP,
            Freundesliste mit Online-Status, Gildenbrowser und Architektur-Roadmap
            (Client, Dedicated Server, Datenbank, Chatserver, Anti-Cheat) – alles ehrlich als
            Vorbereitung/Simulation gekennzeichnet. Erster Raid „Thron der Leere“ für 10 Spieler
            (9 simulierte Mitspieler) mit drei Bossen, Runenschild-Mechanik und wöchentlicher
            Raid-Belohnung. Sponsorenfenster um die Sponsoren-Mappe erweitert
            (Logo-Plätze, Werbefenster, Nennung; Pakete Bronze/Silber/Gold).
            Wasser richtig gemacht: Wellen, Himmels-Reflexion, Sonnenglanz, Uferschaum,
            Fluss mit Strömung, Wasserfall am Stillsee und Regen-Ringe. Schwimmen & Tauchen
            (V tauchen, Leertaste auftauchen, Luft-Anzeige) in See, Meer und Oase.
            Angeln mit Levelsystem 1–200 wie in New World: Schwimmer antäuschen, Biss = Schwimmer verschwindet, ziehen und Linksklick halten/einholen, Köder,
            12 Fischarten je Region/Tageszeit, Rekorde und Trophäen (Taste Y).
            Dungeons sind jetzt echte Höhlen mit Stalaktiten, riesigen Felsen,
            Kristallen und Themen-Nebel; Stadtplätze mit Statue, Bänken, Blumen,
            Laternen und Gärten verschönert. Charakter wird zusätzlich lokal im
            Browser gespeichert (öffentliche Download-Version ohne Server spielbar).
            Ehrlich: Die Browser-Grafik bleibt unter UE5-Niveau – die große Grafik kommt mit der UE5-Version.
          </span>
          <span className="mt-1 block">
            <span className="font-bold text-[#ffab91]">Stufe 8 – Neue Regionen, Wetter &amp; Jahreszeiten, Schätze (jetzt spielbar):</span>{" "}
            Zwei neue Regionen: die <b>Aschenlande</b> im Nordosten mit Vulkan, Lavaflüssen (Vorsicht, sie
            brennen!), Ascheregen, Außenposten Aschenwacht, Obsidian/Schwefel/Glutkernen, Glutwölfen,
            Glutkultisten und dem Weltboss <b>Pyrothar, Herz des Vulkans</b> – und <b>Rebenhain</b> im
            grünen Hügelland südwestlich von Salzhafen mit Weinbergen, Bauernhöfen, Bienenstöcken,
            Trauben/Honig/Wein und Rebenräubern. Beide mit Stadt/Dorf, Außenposten, Schnellreise-Schrein,
            eigenen Ressourcen, Gegnern und Nebenquest-Reihen (Questlog → Regionen, mit ◆-Wegpunkt).
            Wetter &amp; Jahreszeiten: Regen, Gewitter mit Blitz und Donner, Nebel, Schneesturm in der
            Frostmark, Ascheregen am Vulkan; Frühling mit Blüten, Sommer klar, Herbst mit Laub und
            Ernte-Bonus, Winter mit Schnee – nach echtem Kalender, im Admin-Modus einstellbar. Wetter
            beeinflusst Sicht, Angeln (Regen = schnellere Bisse) und Ernte. Mehr Inhalte:
            Jagd-/Sammelaufträge, 6 Schatzkarten mit Rätselhinweisen und versteckten Truhen
            (Karten fallen von Elitegegnern und Bossen), 8 Aussichtspunkte, 12 Sternensteine,
            drei Ausrüstungs-Sets (Aschenwacht/Rebenhain/Frostmark, Bonus ab 2/4 Teilen) und
            Waffen-Skins (Crafting, Weltboss-Beute, Schätze). Komfort: Inventar-Suche/-Filter/-Sortierung
            mit Ausrüstungs-Vergleich, Quest-Wegpunkte, Respawn am nächsten entdeckten Schrein,
            Balance-Anpassungen und Performance-Verbesserungen (ferne Objekte werden ausgeblendet).
          </span>
          <span className="mt-1 block">
            <span className="font-bold text-[#ffd54f]">Stufe 9 – Dungeons, zweiter Raid, Gildenhalle, Welt-Events &amp; Endgame (jetzt spielbar):</span>{" "}
            Zwei neue atmosphärische Höhlen: die <b>Glutkammer</b> in den Aschenlanden mit Lavaadern,
            Obsidian, Schwefelkristallen, Lavafallen, Aschepriesterin Pyrra und Hohepriester Ignivar –
            und die <b>Weinkeller-Katakomben</b> im Rebenhain mit Fässern, Flaschenregalen, Grabnischen,
            Rebenfallen, Kellermeisterin Odilia und Fürst Rebenherz. Zweiter Raid
            <b> „Sturmthron von Veyra“</b> bei Sturmblick mit drei Bossen, Sturmsiegel-Mechanik,
            eigener Wochenbelohnung und Set-Beute. <b>Begehbare Gildenhalle</b> in Grauwacht mit
            Gildenbank-Tresor, Trophäenwand (nur echte Fortschritte), Versammlungstisch,
            Event-Tafel und wöchentlichen Gilden-Events; Mitglieder sind ehrlich simuliert.
            Welt-Events vertieft: Karawanen-Eskorte mit fahrendem Wagen und Überfällen,
            Festungs-Invasion in drei Wellen, Angel-Turnier mit Punktewertung, Handwerks-Fest
            und Saison-Events je Jahreszeit (Frostfest, Blütenfest, Sonnenwendfest, Erntekarawane).
            Endgame: wöchentliche Mutationsbelohnung, sechs Ausrüstungs-Sets mit gezielter
            Herstellung fehlender Teile und Vervollständigungs-Titeln, Berufs-Meisterschaften
            (Stufen 10/25/50 mit Titeln) und Sammlungen für Fische, Schätze, Aussichtspunkte
            und Sternensteine mit Fortschrittsbalken und Belohnungen.
          </span>
          <span className="mt-1 block">
            <span className="mt-1 block">
              <span className="font-bold text-[#ffd54f]">Stufe 10 – Pirateninsel, Begleiter, Accounts &amp; Animationen (jetzt spielbar):</span>{" "}
              Pirateninsel <b>Sturmhafen</b> mit Schiffsreisen ab Salzhafen (40 Gold), Kapitänin Sable,
              Taverne „Zum goldenen Anker“, Markt, Piratenlager, Kraken-Arena und neuem Weltboss
              <b> Krakenkapitän</b>, Hauptstory Kapitel 5, Piraten-Nebenquests, Piratenkapitän-Set,
              neue Rezepte und Waren (Rum, Perlen, Korallen, Piratengold).
              <b> Begleiter/Haustiere</b> (7 Tiere mit Level 1–20, eigenen Namen, Attribut-Bonus und
              Kampfhilfe – KI ehrlich simuliert, Taste K), <b>Gildenränge</b> mit Gilden-XP und
              Bonus-Gold, Markt-<b>Merkliste mit Preisalarmen</b> und Schnellverkauf, sechs neue
              Housing-Deko-Stücke. Kampf-Animationen je Waffe (Stich, Überkopf, Bogen spannen,
              Muskete, Zauber), Sammel-/Crafting-/Angel-Animationen, Idle-Atmung und Gesten.
              <b>Stadtwachen</b> patrouillieren ihre Routen, greifen Gegner/Monster im
              ca. 10-m-Umkreis an, verfolgen sie, rufen Verstärkung und kehren danach zur
              Patrouille zurück – Laufrichtung und Animation stimmen (kein Moonwalk).
              Piraten-Look mit Dreispitz und Augenklappe, bessere Ultra-Grafik mit Licht, Schatten
              und Wasser. <b>Account-System repariert:</b> Registrierung speichert den Account
              dauerhaft (Passwort nur als gesalzener Hash), Login prüft die Daten
              (falsches Passwort / unbekannte E-Mail werden abgelehnt), Charaktere gehören zum
              Account, dazu Sitzung/Eingeloggt bleiben, Abmelden, Passwort ändern und Account
              löschen mit Bestätigung – auch in der Download-Version.
            </span>
            <span className="mt-1 block">
              <span className="font-bold text-[#a5d6a7]">Stufe 11 – Dschungelinsel Yumara, Sprachausgabe &amp; Reittiere (jetzt spielbar):</span>{" "}
              <b>Deutsche Sprachausgabe</b> für NPC-/Questdialoge (Browser-Stimme, nur bei Dialogstart
              oder auf Wunsch, ein-/ausschaltbar, Lautstärke, Tempo und Stimme in den Einstellungen).
              Neue Region <b>Yumara</b> im Südostmeer mit Tempelstadt, Dorf Blattheim, Tempelruinen,
              Schiff ab Salzhafen (60 Gold), Hauptstory <b>Kapitel 6</b>, Nebenquest-Reihe, neuer
              Expedition <b>Sonnentempel von Yumara</b> und Weltboss <b>Sonnenjaguar</b>.
              Vier neue Reittiere (Kampfeber, Waldhirsch, Riesen-Grauwolf, Dschungelpanther) mit
              <b> Pflege</b> (Füttern/Bürsten, Tempo-Bonus) und <b>Reitrennen</b> mit Kontrollpunkten,
              Ziel- und Bestzeiten. <b>Berufs-Meisterquests</b> für 12 Berufe, neue Waren
              (Bananen, Kakao, Orchideen, Jade, Mahagoni), Rezepte und das Tempelwacht-Set.
              Ehrlich: Mitspieler, Gruppe, Gilde und Markt-Gegenpartei bleiben simuliert.
            </span>
            <span className="mt-1 block">
              <span className="font-bold text-[#ffe082]">Stufe 12 – Berufe, Housing, Gilden &amp; Wirtschaft (jetzt spielbar):</span>{" "}
              <b>Berufe:</b> Meistergrade mit Spezialisierungen (ab Berufslevel 10, zwei je Beruf),
              Werkstatt-Upgrades bis zur Meisterwerkstatt, seltene Rezepte (⭐) aus Dungeons und von
              Weltbossen, tägliches Auftragsbrett für Handwerker, Qualitätsstufen
              (Handarbeit bis Meisterwerk) und Signatur-Items mit deinem Namen.
              <b> Housing:</b> größere Häuser und Grundstücke in Salzhafen, Rebenhain und Yumara,
              Garten mit Anbau (Kraut, Trauben, Bananen, Kakao, Mondblumen, Orchideen), Haustier
              im Haus am Kamin, Besucher-Regeln (offen/Freunde/Gilde/geschlossen), Haus-Bewertung,
              wöchentlicher Dekorations-Wettbewerb (simuliert) und acht neue Möbel.
              <b> Gilden:</b> neue Gildenquests und -ziele, Gildenbank-Rechte, Gildenbanner mit
              Muster und zweiter Farbe, Gildenhalle ausbauen (Werkstatt-Raum, Bibliothek,
              Schatzkammer – sichtbar in der Halle) und Gildenrang-Belohnungen.
              <b> Wirtschaft:</b> regionale Preise und Steuern je Gebiet, Karawanen-Handelsrouten
              mit Risiko und Belohnung, Markt-Statistiken und eigener Spielerladen-Stand
              (Käufer ehrlich simuliert).
            </span>
            <span className="mt-1 block">
            <span className="font-bold text-[#ffb74d]">Stufe 13 – PvP, Kriege &amp; Endgame (jetzt spielbar):</span>{" "}
            <b>Arenen 1v1/3v3/5v5</b> in Grauwacht (Mitspieler und Gegner simuliert), <b>PvP-Saison</b>
            mit Punkten, Rangliste (Bronze bis Diamant) und Saisonbelohnung, wöchentliches
            <b> Duell-Turnier</b> über 3 Runden, <b>Kopfgeld-System</b> für geflaggte Rivalen und
            Außenposten-Rush mit Versorgungslager (Extra-Punkte + Heilung). <b>Gebietskrieg</b> mit
            Belagerungsgeräten (Katapult, Rammbock, Balliste, Palisade – sichtbar an der Festung),
            Festungs-Upgrades bis zur Zitadelle, Kriegserklärungen mit Zeitfenster und
            Fraktions-Strategiekarte mit Befehlen. <b>Endgame:</b> mutierte Expeditionen in
            3 Stufen mit Wochen-Affixen, wöchentliche Raid-Herausforderung, Expertise-Meilensteine,
            Umbral-Aufwertung, 4 legendäre Waffenquests und Endgame-Händler gegen Ehrenmarken,
            Leerenessenz und Kriegssiegel. Dazu <b>Story-Kapitel 7</b> „Krieg der Fraktionen“
            und die Nebenquest-Reihe „Krieg der Fraktionen“.
            </span>
            <span className="mt-1 block">
            <span className="font-bold text-[#a5d6a7]">Stufe 14 – Feinschliff, Balance &amp; Performance (jetzt spielbar):</span>{" "}
            Alle bisherigen Feedbackpunkte systematisch geprüft und repariert, Balance für
            XP/Gold/Loot nach Level (legendär ab 50), Gegner-Schaden ohne One-Shots,
            
            FPS-Anzeige, frei belegbare Tasten, UI-Skalierung, hoher Kontrast,
            weniger Bewegung, Maus-Y umkehren und ein Tutorial für neue Charaktere.
            <span className="mt-1 block">
            <span className="font-bold text-[#66bb6a]">Stufe 15 – Online-Backend &amp; Finale (jetzt spielbar):</span>{" "}
            Abschluss der Browser-Stufen. <b>Echt über den Server:</b> Accounts mit Login-Prüfung und
            Sitzungen, Freunde mit Anfragen und echtem Online-Status, Gildenbrowser mit Gründen/
            Beitreten/Verlassen, Gruppenfinder-Anmeldungen, Markt-Angebote echter Spieler
            (kaufen/verkaufen/Auszahlung, kein Doppelkauf), Chat-Nachrichten auf dem Server und
            Rangliste aus echten Charakterdaten – alles im Online-Menü unter „🌐 Echt online“
            und in der Handelsstation. Dazu <b>Story-Kapitel 8</b> „Das Tor von Auralis“ als Finale,
            neue Erfolge und Titel (u. a. Level 50/60, Torwächter, Chronist).
            <b> Ehrlich:</b> Bewegung, Kampf, Gruppe, Raid und PvP-Gegner in der Welt sind weiterhin
            simuliert – echte Spieler in der Welt brauchen den Dedicated Server mit
            Echtzeit-Synchronisierung und Anti-Cheat. Das ist der nächste große Schritt nach
            Stufe 15, zusammen mit der UE5-Produktion (Windows .exe, hochwertige Assets).
            Aufwand/Kosten dafür stehen ehrlich im Online-Menü unter „Server &amp; Architektur“.
            </span>
            <span className="mt-1 block">
            <span className="font-bold text-[#4fc3f7]">Stufe 16 – Feedback-Fixes, Angelstellen &amp; sichtbare Mitspieler (jetzt spielbar):</span>{" "}
            <b>Überschwemmungen repariert:</b> Häuser, Straßen, Plätze und Wege aller Städte/Dörfer sind
            trocken; Wasser liegt nur noch in Flussbett, See, Meer und Hafenbecken mit Ufern und Brücken.
            <b>„Spiel verlassen“</b> im Menü speichert, meldet ab und führt zum Hauptmenü/Login (PC &amp; Handy).
            <b>Angelstellen mit Levelsystem:</b> 10 markierte Stellen (Schild, Minimap, Weltkarte) mit
            Angel-Level-Anforderung und Güte-Sternen – bessere Stelle = besserer Loot, legendärer Loot
            erst ab Angel-Level 200 an ★★★★/★★★★★-Stellen. <b>Dungeon-Fixes:</b> besiegte Gegner
            spawnen nicht mehr nach (erst neuer Lauf), keine Schüsse/Zauber durch Wände oder Etagen,
            und deine Mates zeigen sichtbare Schläge, Projektile, Treffer-Effekte und Schadenszahlen.
            <b>Multiplayer:</b> andere echte Spieler sind in der Welt sichtbar (Figur, Name/Level über
            dem Kopf, grüner Punkt auf der Minimap), Position per Server-Abruf alle 2,5 Sekunden mit
            weicher Interpolation, gemeinsamer Server-Chat. <b>Ehrlich:</b> Kampf, Gegner und Mates
            bleiben lokal simuliert – Echtzeit-Kampf und Anti-Cheat brauchen den Dedicated Server.
            </span>
            <span className="mt-1 block">
            <span className="font-bold text-[#4fc3f7]">Stufe 18 – Persönliches Berufshaus- &amp; Handwerkssystem (jetzt spielbar):</span>{" "}
            <b>Grundstücke:</b> 12 Grundstücke in Grauwacht (3), Grünau (2), Salzhafen (2),
            Rebenhain (2), Yumara, Blattheim und Sturmhafen – serverseitig einmalig vergeben,
            ein Grundstück pro Account, mit Unterhalt, Verkauf/Rückzahlung und sichtbaren
            Häusern aller Spieler in der Welt. <b>Berufe:</b> Schmied, Waffenbauer,
            Holz-/Lederverarbeiter, Alchemist, Koch, Schneider und Juwelier mit eigener Station,
            Werkzeugen und Produktionsketten (Rohstoffe aus Lager/Inventar, echte Produktionszeit,
            keine unbegrenzten Ressourcen). <b>Ausbau:</b> kleine Werkstatt → erweiterte Werkstatt
            → professioneller Betrieb → Meisterwerkstatt, Gebäude wächst sichtbar (Anbau, Turm),
            jede Stufe schaltet Neues frei. <b>Betrieb:</b> Lager, Mitarbeiter mit Tageslohn und
            Auto-Produktion, Verkaufsstand mit Tages-Nachfrage und Ruf, Haus-Shop und
            Auftragsbrett für echte Spieler (Gold hinterlegt, Auszahlung abholbar),
            Zugangsrechte privat/Besucher/Mitarbeiter plus persönliche Rechte per Charaktername,
            Besuche und Einkäufe bei anderen Berufshäusern, eigener Hausname und Dach-/Bannerfarben.
            <b>Ehrlich:</b> NPC-Kundschaft und Mitarbeiter-NPCs simuliert; Echtzeit-Besucher im
            Haus und gemeinsames Produzieren brauchen den Dedicated Server.
            </span>
            <span className="mt-1 block">
            <span className="font-bold text-[#4fc3f7]">Stufe 17 – Quest-Zeichen, Live-Karte &amp; kämpfende Gruppe (jetzt spielbar):</span>{" "}
            <b>Quest-NPCs:</b> goldenes ! über dem Kopf bei verfügbarer Quest, goldenes ? bei
            abgabebereiter, graues ? bei laufender Quest – auch auf Minimap und Weltkarte.
            <b>Minimap:</b> Pfeil zeigt exakt in Lauf-/Blickrichtung; optional rotierende Karte
            (Blickrichtung oben) in Hilfe → Einstellungen, Kompass stimmt in beiden Modi.
            <b>Weltkarte (M):</b> echtes Kartenbild mit Gelände, Wegen, Silberfluss, Küsten und
            Regionen, Filter (Quests, Städte, Dungeons, Angelstellen, Händler, Schnellreise,
            Gebiete), Zoom/Verschieben, lesbare Beschriftungen und Live-Marker für dich (Pfeil
            mit Blickrichtung), Gruppe, echte Spieler, Welt-Events und Questziele.
            <b>Wasser &amp; Welt:</b> Silberfluss als Kanalbett mit Ufern, Steinen, Schilf und
            Brücken; kein Streifen-Wasser, Häuser und Straßen trocken; realistischere Vegetation
            (Grashalme statt Kegel, Blumen mit Stiel statt Kugeln, Blatt-Texturen), Tiere bleiben
            an Land. <b>Sprung-Physik:</b> kein Einsinken mehr unter Gelände/Boden, auch an Hängen,
            Treppen und Brücken. <b>Gruppe:</b> Mates kämpfen aktiv in Dungeon, Raid,
            Außenposten-Rush und bei Weltbossen – Tank spottet und hält Aggro, Heilerin heilt
            Spieler und Mates, DPS fokussiert Adds, alle weichen Warnzonen aus und folgen zwischen
            den Kämpfen. <b>Ehrlich:</b> Mates bleiben simuliert, echte Spieler per Abruf alle
            2,5 Sekunden; Browser-Grafik bleibt unter UE5-Niveau.
            </span>
            </span>
          </span>
        </div>
        <div className="rounded-lg border border-[#3a4a42] bg-black/30 p-3">
          <span className="font-bold text-[#ba68c8]">Produktion:</span> UE5-Client mit hochwertigen
          Assets, Animationen, Sound & Musik, größere Welt mit mehr Regionen, Raids, saisonale Inhalte
          und regelmäßige Updates. Alle Namen, Karten und Inhalte von Auralis sind eigenständig – keine
          kopierten New-World-Assets.
        </div>
      </div>

      <div className="game-font mt-5 font-bold text-[#c9a24b]">Partner &amp; Sponsoren</div>
      <div className="mt-2">
        <SponsorWindow compact />
      </div>
      <div className="mt-3 rounded-lg border border-[#3a4a42] bg-black/30 p-3 text-center text-sm leading-relaxed text-[#cfe0d4]">
        <span className="game-font font-bold text-[#ffe082]">{PRODUCTION_LABEL}</span>
        <br />
        {GAME_VERSION} · Credits im Hauptmenü
      </div>
      </>)}
    </div>
  );
}
