// ─────────────────────────────────────────────────────────────────────────────
// Auralis-Server-Aktionen (Referenz-Quellcode, Stufe 22/23, v2.3).
//
// Diese Datei läuft in der Hauptversion auf dem Muse-Space-Server
// (defineAction/ctx.db aus "@hatch/space-sdk", SQLite über Drizzle,
// Schema in ./schema.ts, Migrationen in ../../drizzle/).
// Auf GitHub Pages gibt es keinen eigenen Server: Dort läuft das Spiel
// lokal im Browser (Accounts/Charaktere im localStorage) plus
// Firebase-Spiegel (src/game/firebase.ts) und Cloud-Overlay
// (tools/cloud-overlay.js im Repo, Marker __auralisCloud).
// Wer einen eigenen Server betreiben will, setzt diese Aktionen auf
// einem beliebigen Backend um – der Client spricht sie über
// POST ./actions mit { action, args } an (siehe src/api.ts).
// Passwörter werden nur als gesalzener PBKDF2-Hash gespeichert,
// Sitzungstokens nur gehasht – niemals Klartext, nirgends.
// ─────────────────────────────────────────────────────────────────────────────

import {
defineAction,
z,
type ActionsModule,
type Ctx,
} from "@hatch/space-sdk";
import { and, asc, desc, eq, gt, lt, or, sql } from "drizzle-orm";
import * as schema from "./schema";

// ── Stufe 10: Accounts & Sitzungen ─────────────────────────────────────────
// Registrierung/Login mit Prüfung, Passwort nur als gesalzener PBKDF2-Hash,
// Server-Sitzung (Token wird nur gehasht gespeichert). Alle Charakter-
// Aktionen verlangen eine gültige Sitzung und prüfen den Besitzer.
// Die Download-Version ohne Server nutzt dieselbe Logik lokal im Browser.

const PBKDF2_ITERATIONS = 150_000;
const SESSION_DAYS = 30;

const characterSummary = z.object({
  id: z.string(),
  name: z.string(),
  level: z.number(),
  faction: z.string(),
  updated_at: z.string(),
});

const accountSummary = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string(),
});

const authResponse = z.object({
  ok: z.boolean(),
  error: z.string(),
  account: accountSummary.nullable(),
  sessionToken: z.string(),
  claimed: z.number(),
});

type AuthResult = z.infer<typeof authResponse>;

function authError(error: string): AuthResult {
  return { ok: false, error, account: null, sessionToken: "", claimed: 0 };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(Math.floor(hex.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

/**
 * Passwort prüfen, tolerant gegen Leerzeichen am Rand (Autofill/Tippen):
 * erst wie eingegeben, dann getrimmt. So funktioniert das korrekte
 * Passwort immer, auch wenn es früher mit Leerzeichen registriert wurde.
 */
async function verifyPassword(
  password: string, salt: string, iterations: number, expectedHash: string,
): Promise<boolean> {
  for (const candidate of [password, password.trim()]) {
    if (safeEqual(await hashPassword(candidate, salt, iterations), expectedHash)) {
      return true;
    }
    if (candidate === password.trim()) break;
  }
  return false;
}

async function hashPassword(
  password: string,
  saltHex: string,
  iterations: number,
): Promise<string> {
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: hexToBytes(saltHex),
      iterations,
    },
    key,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return bytesToHex(new Uint8Array(digest));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

type AccountRow = typeof schema.accounts.$inferSelect;

async function createSession(
  ctx: Ctx,
  accountId: string,
): Promise<string> {
  const db = ctx.db<typeof schema>();
  const token = randomHex(32);
  const now = new Date();
  await db.insert(schema.sessions).values({
    tokenHash: await sha256Hex(token),
    accountId,
    expiresAt: new Date(now.getTime() + SESSION_DAYS * 24 * 3600 * 1000),
    createdAt: now,
  });
  return token;
}

/** Gültige Sitzung → Account, sonst null. Jede Charakter-Aktion prüft das. */
async function requireAccount(
  ctx: Ctx,
  sessionToken: string,
): Promise<AccountRow | null> {
  if (!sessionToken) return null;
  const db = ctx.db<typeof schema>();
  const tokenHash = await sha256Hex(sessionToken);
  const rows = await db
    .select()
    .from(schema.sessions)
    .where(eq(schema.sessions.tokenHash, tokenHash))
    .limit(1);
  const session = rows[0];
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await db
      .delete(schema.sessions)
      .where(eq(schema.sessions.tokenHash, tokenHash));
    return null;
  }
  const accounts = await db
    .select()
    .from(schema.accounts)
    .where(eq(schema.accounts.id, session.accountId))
    .limit(1);
  return accounts[0] ?? null;
}

/**
 * Alt-Charaktere (vor Stufe 10, ohne Account) nur mit Besitz-Nachweis
 * zuordnen: Der Client muss die ID des Charakters aus dem lokalen
 * Browser-Speicher des Geräts vorlegen (nur der Besitzer hat sie dort)
 * und der Accountname muss passen (oder Rainer, dessen Charakter vor dem
 * Account-System entstanden ist). Ein selbst gewählter Benutzername allein
 * übernimmt niemals einen fremden Charakter.
 */
async function claimLegacyCharacters(
  ctx: Ctx,
  account: AccountRow,
  legacyCharIds: string[],
): Promise<number> {
  if (legacyCharIds.length === 0) return 0;
  const db = ctx.db<typeof schema>();
  const usernameLower = account.usernameLower;
  const rows = await db
    .select()
    .from(schema.characters)
    .where(eq(schema.characters.accountId, ""));
  let claimed = 0;
  for (const row of rows) {
    let legacyName = "";
    try {
      const data = JSON.parse(row.data) as { accountName?: string };
      legacyName = (data.accountName ?? "").trim().toLowerCase();
    } catch {
      continue;
    }
    const mine =
      legacyCharIds.includes(row.id) &&
      (legacyName === usernameLower ||
        (usernameLower === "rainer" && (legacyName === "" || legacyName === "rainer")));
    if (!mine) continue;
    // Admin-Code nie serverseitig weitergeben (bleibt nur lokal im Browser)
    let data = row.data;
    try {
      const parsed = JSON.parse(row.data) as Record<string, unknown>;
      parsed.adminCode = "";
      parsed.accountId = account.id;
      parsed.accountName = account.username;
      data = JSON.stringify(parsed);
    } catch { /* Zuordnung trotzdem setzen */ }
    await db
      .update(schema.characters)
      .set({ accountId: account.id, data })
      .where(eq(schema.characters.id, row.id));
    claimed++;
  }
  return claimed;
}

async function authSuccess(
  ctx: Ctx,
  account: AccountRow,
  legacyCharIds: string[] = [],
): Promise<AuthResult> {
  const claimed = await claimLegacyCharacters(ctx, account, legacyCharIds);
  const sessionToken = await createSession(ctx, account.id);
  ctx.invalidateQueries();
  return {
    ok: true,
    error: "",
    account: { id: account.id, username: account.username, email: account.email },
    sessionToken,
    claimed,
  };
}

// ── Stufe 15: Echte Online-Systeme ────────────────────────────────────────
// Freunde, Gilden, Gruppenfinder-Anmeldungen, Markt-Angebote, Chat und
// Ranglisten laufen echt über den Server (andere Accounts sehen sie).
// Ehrlich: Das ist asynchron (Abruf alle paar Sekunden), keine Echtzeit-
// Synchronisierung der Spielwelt – dafür braucht es den Dedicated Server.

const okError = z.object({ ok: z.boolean(), error: z.string() });
type OkError = z.infer<typeof okError>;
const ONLINE_WINDOW_MS = 90_000;
const MARKET_FEE = 0.05;
const CHAT_CHANNELS = ["Allgemein", "Stadt", "Handel", "Fraktion", "Gilde", "Gruppe", "Hilfe"];

// Stufe 18: Grundstücke & Berufe des Berufshaus-Systems (muss zu
// CRAFT_PLOTS / CRAFT_HOUSE_PROFESSIONS im Client passen).
const CRAFT_PLOT_IDS = [
  "grauwacht_viertel", "grauwacht_west", "grauwacht_ost",
  "gruenau_wiese", "gruenau_see",
  "salzhafen_kai", "salzhafen_werft",
  "rebenhain_hang", "rebenhain_keller",
  "yumara_tempel", "blattheim_dorf", "sturmhafen_kai",
];
const CRAFT_PROFESSION_IDS = [
  "schmieden", "ruestung", "holzarbeit", "lederarbeit",
  "alchemie", "kochen", "weberei", "juwelen",
];

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${randomHex(6)}`;
}

const playerView = z.object({
  accountId: z.string(),
  username: z.string(),
  characters: z.array(
    z.object({ name: z.string(), level: z.number(), faction: z.string() }),
  ),
  online: z.boolean(),
  zone: z.string(),
  lastSeen: z.string(),
});
type PlayerView = z.infer<typeof playerView>;

async function buildPlayerViews(
  ctx: Ctx,
  accountIds: string[],
): Promise<Map<string, PlayerView>> {
  const out = new Map<string, PlayerView>();
  if (accountIds.length === 0) return out;
  const db = ctx.db<typeof schema>();
  const accounts = await db.select().from(schema.accounts);
  const chars = await db.select().from(schema.characters);
  const pres = await db.select().from(schema.presence);
  const presById = new Map(pres.map((p) => [p.accountId, p]));
  for (const id of accountIds) {
    const acc = accounts.find((a) => a.id === id);
    if (!acc) continue;
    const p = presById.get(id);
    out.set(id, {
      accountId: id,
      username: acc.username,
      characters: chars
        .filter((c) => c.accountId === id)
        .sort((a, b) => b.level - a.level)
        .map((c) => ({ name: c.name, level: c.level, faction: c.faction })),
      online: !!p && Date.now() - p.updatedAt.getTime() < ONLINE_WINDOW_MS,
      zone: p?.zone ?? "",
      lastSeen: p ? p.updatedAt.toISOString() : "",
    });
  }
  return out;
}

const guildView = z.object({
  id: z.string(),
  name: z.string(),
  emblem: z.string(),
  color: z.string(),
  faction: z.string(),
  description: z.string(),
  leaderName: z.string(),
  memberCount: z.number(),
  members: z.array(
    z.object({ username: z.string(), charName: z.string(), role: z.string() }),
  ),
  mine: z.boolean(),
  created_at: z.string(),
});

async function buildGuildViews(
  ctx: Ctx,
  myAccountId: string,
): Promise<z.infer<typeof guildView>[]> {
  const db = ctx.db<typeof schema>();
  const guilds = await db
    .select()
    .from(schema.onlineGuilds)
    .orderBy(asc(schema.onlineGuilds.createdAt));
  const members = await db.select().from(schema.guildMembers);
  const accounts = await db.select().from(schema.accounts);
  const usernameOf = (id: string) =>
    accounts.find((a) => a.id === id)?.username ?? "Unbekannt";
  return guilds.map((g) => {
    const mine = members.filter((m) => m.guildId === g.id);
    return {
      id: g.id,
      name: g.name,
      emblem: g.emblem,
      color: g.color,
      faction: g.faction,
      description: g.description,
      leaderName: usernameOf(g.leaderId),
      memberCount: mine.length,
      members: mine
        .sort((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime())
        .map((m) => ({
          username: usernameOf(m.accountId),
          charName: m.charName,
          role: m.role,
        })),
      mine: mine.some((m) => m.accountId === myAccountId),
      created_at: g.createdAt.toISOString(),
    };
  });
}

export const Actions = {
  registerAccount: defineAction({
    description:
      "Registers a new player account (username, email, password stored only as a salted PBKDF2 hash) and starts a server session; duplicate username/email are rejected.",
    request: z.object({
      username: z.string().trim().min(3).max(24),
      email: z.string().trim().min(5).max(80),
      password: z.string().min(6).max(64),
      legacyCharIds: z.array(z.string().max(64)).max(12).default([]),
    }),
    response: authResponse,
    async handler(ctx, args): Promise<AuthResult> {
      const username = args.username.trim();
      const email = args.email.trim();
      if (/\s|@/.test(username)) {
        return authError(
          "Benutzername braucht 3–24 Zeichen, ohne Leerzeichen und ohne @.",
        );
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return authError(
          "Bitte gib eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de).",
        );
      }
      const db = ctx.db<typeof schema>();
      const usernameLower = username.toLowerCase();
      const emailLower = email.toLowerCase();
      const existing = await db
        .select()
        .from(schema.accounts)
        .where(
          or(
            eq(schema.accounts.usernameLower, usernameLower),
            eq(schema.accounts.emailLower, emailLower),
          ),
        );
      if (existing.some((a) => a.usernameLower === usernameLower)) {
        return authError(
          `Der Benutzername „${username}“ ist schon registriert. Bitte einloggen oder anderen Namen wählen.`,
        );
      }
      if (existing.some((a) => a.emailLower === emailLower)) {
        return authError(
          `Die E-Mail „${email}“ ist schon registriert. Bitte einloggen oder andere E-Mail wählen.`,
        );
      }
      // „Rainer“ ist für den vorhandenen Alt-Charakter reserviert: Ohne
      // Besitz-Nachweis vom Gerät darf niemand diesen Namen registrieren
      // und damit den Charakter übernehmen oder blockieren.
      if (usernameLower === "rainer" && args.legacyCharIds.length === 0) {
        const legacy = await db
          .select()
          .from(schema.characters)
          .where(eq(schema.characters.accountId, ""))
          .limit(1);
        if (legacy.length > 0) {
          return authError(
            "Der Benutzername „Rainer“ gehört zum vorhandenen Charakter. Bitte registriere dich auf dem Gerät/Browser, auf dem dein Charakter gespeichert ist – dann wird er deinem Account zugeordnet.",
          );
        }
      }
      const salt = randomHex(16);
      const now = new Date();
      const account: AccountRow = {
        id: `acc-${Date.now().toString(36)}-${randomHex(6)}`,
        username,
        email,
        usernameLower,
        emailLower,
        salt,
        passwordHash: await hashPassword(args.password.trim(), salt, PBKDF2_ITERATIONS),
        iterations: PBKDF2_ITERATIONS,
        createdAt: now,
        lastLoginAt: now,
      };
      await db.insert(schema.accounts).values(account);
      return authSuccess(ctx, account, args.legacyCharIds);
    },
  }),

  loginAccount: defineAction({
    description:
      "Logs in with email/username and password, verifying the salted hash; unknown accounts and wrong passwords are rejected with a clear error.",
    request: z.object({
      identifier: z.string().trim().min(1).max(80),
      password: z.string().min(1).max(64),
      legacyCharIds: z.array(z.string().max(64)).max(12).default([]),
    }),
    response: authResponse,
    async handler(ctx, args): Promise<AuthResult> {
      const db = ctx.db<typeof schema>();
      const identifierLower = args.identifier.trim().toLowerCase();
      const rows = await db
        .select()
        .from(schema.accounts)
        .where(
          or(
            eq(schema.accounts.usernameLower, identifierLower),
            eq(schema.accounts.emailLower, identifierLower),
          ),
        )
        .limit(1);
      const account = rows[0];
      if (!account) {
        return authError(
          "Account nicht gefunden – diese E-Mail / dieser Benutzername ist nicht registriert. Bitte zuerst registrieren.",
        );
      }
      if (!(await verifyPassword(args.password, account.salt, account.iterations, account.passwordHash))) {
        return authError(
          "Falsches Passwort – bitte prüfe deine Eingabe (Auge-Symbol zeigt das Passwort) und versuche es erneut.",
        );
      }
      await db
        .update(schema.accounts)
        .set({ lastLoginAt: new Date() })
        .where(eq(schema.accounts.id, account.id));
      return authSuccess(ctx, account, args.legacyCharIds);
    },
  }),

  validateSession: defineAction({
    description:
      "Checks whether a stored server session is still valid and returns its account.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({
      ok: z.boolean(),
      account: accountSummary.nullable(),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      return {
        ok: account !== null,
        account: account
          ? { id: account.id, username: account.username, email: account.email }
          : null,
      };
    },
  }),

  logoutAccount: defineAction({
    description: "Ends the current server session (logout).",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      if (args.sessionToken) {
        const db = ctx.db<typeof schema>();
        await db
          .delete(schema.sessions)
          .where(eq(schema.sessions.tokenHash, await sha256Hex(args.sessionToken)));
      }
      return { ok: true };
    },
  }),

  changePassword: defineAction({
    description:
      "Changes the account password after verifying the current one; other sessions are ended.",
    request: z.object({
      sessionToken: z.string().max(128),
      currentPassword: z.string().min(1).max(64),
      newPassword: z.string().min(6).max(64),
    }),
    response: z.object({ ok: z.boolean(), error: z.string() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) {
        return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      }
      if (!(await verifyPassword(args.currentPassword, account.salt, account.iterations, account.passwordHash))) {
        return { ok: false, error: "Das aktuelle Passwort ist falsch." };
      }
      const db = ctx.db<typeof schema>();
      const salt = randomHex(16);
      await db
        .update(schema.accounts)
        .set({
          salt,
          passwordHash: await hashPassword(args.newPassword.trim(), salt, PBKDF2_ITERATIONS),
          iterations: PBKDF2_ITERATIONS,
        })
        .where(eq(schema.accounts.id, account.id));
      // Alle anderen Sitzungen beenden, die aktuelle bleibt gültig.
      await db
        .delete(schema.sessions)
        .where(
          and(
            eq(schema.sessions.accountId, account.id),
            sql`${schema.sessions.tokenHash} != ${await sha256Hex(args.sessionToken)}`,
          ),
        );
      return { ok: true, error: "" };
    },
  }),

  deleteAccount: defineAction({
    description:
      "Deletes the account, all its sessions and all its characters after password confirmation.",
    request: z.object({
      sessionToken: z.string().max(128),
      password: z.string().min(1).max(64),
    }),
    response: z.object({ ok: z.boolean(), error: z.string() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) {
        return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      }
      if (!(await verifyPassword(args.password, account.salt, account.iterations, account.passwordHash))) {
        return { ok: false, error: "Falsches Passwort – Account wurde nicht gelöscht." };
      }
      const db = ctx.db<typeof schema>();
      // Stufe 15: auch alle Online-Daten des Accounts entfernen.
      await db.delete(schema.presence).where(eq(schema.presence.accountId, account.id));
      await db
        .delete(schema.friendships)
        .where(
          or(
            eq(schema.friendships.requesterId, account.id),
            eq(schema.friendships.targetId, account.id),
          ),
        );
      await db.delete(schema.guildMembers).where(eq(schema.guildMembers.accountId, account.id));
      await db.delete(schema.groupListings).where(eq(schema.groupListings.accountId, account.id));
      await db
        .delete(schema.marketListings)
        .where(
          and(
            eq(schema.marketListings.sellerId, account.id),
            eq(schema.marketListings.status, "active"),
          ),
        );
      await db.delete(schema.chatMessages).where(eq(schema.chatMessages.accountId, account.id));
      await db
        .delete(schema.characters)
        .where(eq(schema.characters.accountId, account.id));
      await db
        .delete(schema.sessions)
        .where(eq(schema.sessions.accountId, account.id));
      await db
        .delete(schema.accounts)
        .where(eq(schema.accounts.id, account.id));
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  listCharacters: defineAction({
    description:
      "Lists the saved game characters of the logged-in account (valid server session required) for the character-select screen.",
    request: z.object({
      sessionToken: z.string().max(128).default(""),
    }),
    response: z.object({ characters: z.array(characterSummary) }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { characters: [] };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.characters)
        .where(eq(schema.characters.accountId, account.id))
        .orderBy(desc(schema.characters.updatedAt));
      return {
        characters: rows.map((row) => ({
          id: row.id,
          name: row.name,
          level: row.level,
          faction: row.faction,
          updated_at: row.updatedAt.toISOString(),
        })),
      };
    },
  }),

  loadCharacter: defineAction({
    description:
      "Loads the full saved game state (JSON) of one character owned by the logged-in account, or null.",
    request: z.object({
      id: z.string().min(1).max(64),
      sessionToken: z.string().max(128).default(""),
    }),
    response: z.object({ data: z.string().nullable() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { data: null };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.characters)
        .where(
          and(
            eq(schema.characters.id, args.id),
            eq(schema.characters.accountId, account.id),
          ),
        )
        .limit(1);
      return { data: rows[0]?.data ?? null };
    },
  }),

  saveCharacter: defineAction({
    description:
      "Creates or updates a character save owned by the logged-in account (valid server session required).",
    request: z.object({
      id: z.string().min(1).max(64),
      name: z.string().trim().min(1).max(24),
      level: z.number().int().min(1).max(200),
      faction: z.string().max(32),
      sessionToken: z.string().max(128).default(""),
      data: z.string().min(2).max(300_000),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false };
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.characters)
        .where(eq(schema.characters.id, args.id))
        .limit(1);
      const row = existing[0];
      // Nur eigene Charaktere werden überschrieben. Herrenlose
      // Alt-Charaktere werden ausschließlich beim Login/Registrieren mit
      // Besitz-Nachweis zugeordnet, niemals durch bloßes Speichern.
      if (row && row.accountId !== account.id) {
        return { ok: false };
      }
      // Besitzer serverseitig setzen; Admin-Code bleibt nur lokal im Browser.
      let data = args.data;
      try {
        const parsed = JSON.parse(args.data) as Record<string, unknown>;
        parsed.accountId = account.id;
        parsed.accountName = account.username;
        parsed.adminCode = "";
        data = JSON.stringify(parsed);
      } catch {
        return { ok: false };
      }
      const values = {
        id: args.id,
        name: args.name,
        level: args.level,
        faction: args.faction,
        accountId: account.id,
        data,
        updatedAt: new Date(),
      };
      await db
        .insert(schema.characters)
        .values(values)
        .onConflictDoUpdate({
          target: schema.characters.id,
          set: {
            name: values.name,
            level: values.level,
            faction: values.faction,
            accountId: values.accountId,
            data: values.data,
            updatedAt: values.updatedAt,
          },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deleteCharacter: defineAction({
    description:
      "Deletes one saved character owned by the logged-in account permanently by id.",
    request: z.object({
      id: z.string().min(1).max(64),
      sessionToken: z.string().max(128).default(""),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false };
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.characters)
        .where(
          and(
            eq(schema.characters.id, args.id),
            eq(schema.characters.accountId, account.id),
          ),
        );
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
  presenceHeartbeat: defineAction({
    description:
      "Reports that the logged-in player is currently playing (character, level, zone, world position, facing and appearance) so friends see a real online status and other players become visible in the world.",
    request: z.object({
      sessionToken: z.string().max(128).default(""),
      charName: z.string().trim().max(24).default(""),
      level: z.number().int().min(1).max(200).default(1),
      zone: z.string().trim().max(60).default(""),
      x: z.number().min(-2000).max(2000).default(0),
      z: z.number().min(-2000).max(2000).default(0),
      yaw: z.number().min(-7).max(7).default(0),
      faction: z.string().trim().max(24).default(""),
      appearance: z.string().max(160).default(""),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false };
      const db = ctx.db<typeof schema>();
      const values = {
        accountId: account.id,
        charName: args.charName,
        level: args.level,
        zone: args.zone,
        x: args.x,
        z: args.z,
        yaw: args.yaw,
        faction: args.faction,
        appearance: args.appearance,
        updatedAt: new Date(),
      };
      await db
        .insert(schema.presence)
        .values(values)
        .onConflictDoUpdate({
          target: schema.presence.accountId,
          set: {
            charName: values.charName,
            level: values.level,
            zone: values.zone,
            x: values.x,
            z: values.z,
            yaw: values.yaw,
            faction: values.faction,
            appearance: values.appearance,
            updatedAt: values.updatedAt,
          },
        });
      return { ok: true };
    },
  }),

  listOnlinePlayers: defineAction({
    description:
      "Returns the other players who are currently in the world (seen in the last 20 seconds) with character name, level, zone, world position, facing, faction and appearance, so the client can show them standing and walking in the world. Positions refresh by polling; this is not an authoritative real-time server.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({
      ok: z.boolean(),
      players: z.array(
        z.object({
          accountId: z.string(),
          charName: z.string(),
          level: z.number(),
          zone: z.string(),
          x: z.number(),
          z: z.number(),
          yaw: z.number(),
          faction: z.string(),
          appearance: z.string(),
          secondsAgo: z.number(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, players: [] };
      const db = ctx.db<typeof schema>();
      const pres = await db.select().from(schema.presence);
      const nowMs = Date.now();
      const players = pres
        .filter(
          (row) =>
            row.accountId !== account.id &&
            row.charName !== "" &&
            nowMs - row.updatedAt.getTime() < 20_000,
        )
        .map((row) => ({
          accountId: row.accountId,
          charName: row.charName,
          level: row.level,
          zone: row.zone,
          x: row.x,
          z: row.z,
          yaw: row.yaw,
          faction: row.faction,
          appearance: row.appearance,
          secondsAgo: Math.max(
            0,
            Math.round((nowMs - row.updatedAt.getTime()) / 1000),
          ),
        }));
      return { ok: true, players };
    },
  }),

  presenceOffline: defineAction({
    description:
      "Marks the logged-in player as offline (leaving the game) so friends and the world view stop showing them immediately.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false };
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.presence)
        .where(eq(schema.presence.accountId, account.id));
      return { ok: true };
    },
  }),

  getOnlineHub: defineAction({
    description:
      "Returns the real online hub for the logged-in account: server counts, friends and friend requests, real guilds, group-finder listings and the leaderboard from real character data.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      status: z.object({
        accounts: z.number(),
        characters: z.number(),
        guilds: z.number(),
        onlineNow: z.number(),
        activeListings: z.number(),
        groupListings: z.number(),
        chatMessages: z.number(),
      }),
      friends: z.array(playerView),
      incomingRequests: z.array(playerView),
      outgoingRequests: z.array(playerView),
      guilds: z.array(guildView),
      groupListings: z.array(
        z.object({
          id: z.string(),
          username: z.string(),
          charName: z.string(),
          level: z.number(),
          role: z.string(),
          activity: z.string(),
          note: z.string(),
          mine: z.boolean(),
          created_at: z.string(),
        }),
      ),
      leaderboard: z.array(
        z.object({
          charName: z.string(),
          username: z.string(),
          level: z.number(),
          faction: z.string(),
          pvpRating: z.number(),
          kills: z.number(),
          online: z.boolean(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const empty = {
        ok: false,
        error: "Nicht eingeloggt – bitte zuerst mit deinem Server-Account anmelden.",
        status: {
          accounts: 0, characters: 0, guilds: 0, onlineNow: 0,
          activeListings: 0, groupListings: 0, chatMessages: 0,
        },
        friends: [], incomingRequests: [], outgoingRequests: [],
        guilds: [], groupListings: [], leaderboard: [],
      };
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return empty;
      const db = ctx.db<typeof schema>();
      const now = new Date();
      // Abgelaufene Gruppen-Anmeldungen aufräumen.
      await db.delete(schema.groupListings).where(lt(schema.groupListings.expiresAt, now));
      const accounts = await db.select().from(schema.accounts);
      const chars = await db.select().from(schema.characters);
      const pres = await db.select().from(schema.presence);
      const listings = await db
        .select()
        .from(schema.marketListings)
        .where(eq(schema.marketListings.status, "active"));
      const groups = await db
        .select()
        .from(schema.groupListings)
        .orderBy(desc(schema.groupListings.createdAt));
      const chatCount = await db.select().from(schema.chatMessages);
      const guilds = await buildGuildViews(ctx, account.id);

      const links = await db
        .select()
        .from(schema.friendships)
        .where(
          or(
            eq(schema.friendships.requesterId, account.id),
            eq(schema.friendships.targetId, account.id),
          ),
        );
      const friendIds = links
        .filter((l) => l.status === "accepted")
        .map((l) => (l.requesterId === account.id ? l.targetId : l.requesterId));
      const incomingIds = links
        .filter((l) => l.status === "pending" && l.targetId === account.id)
        .map((l) => l.requesterId);
      const outgoingIds = links
        .filter((l) => l.status === "pending" && l.requesterId === account.id)
        .map((l) => l.targetId);
      const views = await buildPlayerViews(ctx, [
        ...friendIds, ...incomingIds, ...outgoingIds,
      ]);
      const pick = (ids: string[]) =>
        ids
          .map((id) => views.get(id))
          .filter((v): v is PlayerView => !!v)
          .sort((a, b) => Number(b.online) - Number(a.online));

      const usernameOf = (id: string) =>
        accounts.find((a) => a.id === id)?.username ?? "";
      const onlineIds = new Set(
        pres
          .filter((p) => Date.now() - p.updatedAt.getTime() < ONLINE_WINDOW_MS)
          .map((p) => p.accountId),
      );
      const leaderboard = chars
        .filter((c) => c.accountId !== "")
        .map((c) => {
          let pvpRating = 0;
          let kills = 0;
          try {
            const data = JSON.parse(c.data) as { pvpRating?: number; kills?: number };
            pvpRating = typeof data.pvpRating === "number" ? Math.round(data.pvpRating) : 0;
            kills = typeof data.kills === "number" ? Math.round(data.kills) : 0;
          } catch { /* beschädigter Spielstand zählt nur mit Level */ }
          return {
            charName: c.name,
            username: usernameOf(c.accountId),
            level: c.level,
            faction: c.faction,
            pvpRating,
            kills,
            online: onlineIds.has(c.accountId),
          };
        })
        .sort((a, b) => b.level - a.level || b.pvpRating - a.pvpRating || b.kills - a.kills)
        .slice(0, 20);

      return {
        ok: true,
        error: "",
        status: {
          accounts: accounts.length,
          characters: chars.filter((c) => c.accountId !== "").length,
          guilds: guilds.length,
          onlineNow: onlineIds.size,
          activeListings: listings.length,
          groupListings: groups.length,
          chatMessages: chatCount.length,
        },
        friends: pick(friendIds),
        incomingRequests: pick(incomingIds),
        outgoingRequests: pick(outgoingIds),
        guilds,
        groupListings: groups.slice(0, 40).map((g) => ({
          id: g.id,
          username: usernameOf(g.accountId),
          charName: g.charName,
          level: g.level,
          role: g.role,
          activity: g.activity,
          note: g.note,
          mine: g.accountId === account.id,
          created_at: g.createdAt.toISOString(),
        })),
        leaderboard,
      };
    },
  }),

  searchPlayers: defineAction({
    description:
      "Searches real registered players by username or character name so they can be added as friends.",
    request: z.object({
      sessionToken: z.string().max(128).default(""),
      query: z.string().trim().min(2).max(24),
    }),
    response: z.object({ players: z.array(playerView) }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { players: [] };
      const db = ctx.db<typeof schema>();
      const q = args.query.trim().toLowerCase();
      const accounts = await db.select().from(schema.accounts);
      const chars = await db.select().from(schema.characters);
      const ids = new Set<string>();
      for (const a of accounts) {
        if (a.id !== account.id && a.usernameLower.includes(q)) ids.add(a.id);
      }
      for (const c of chars) {
        if (
          c.accountId &&
          c.accountId !== account.id &&
          c.name.toLowerCase().includes(q)
        ) {
          ids.add(c.accountId);
        }
      }
      const views = await buildPlayerViews(ctx, [...ids].slice(0, 20));
      return { players: [...views.values()] };
    },
  }),

  sendFriendRequest: defineAction({
    description: "Sends a friend request to another real account.",
    request: z.object({
      sessionToken: z.string().max(128),
      targetAccountId: z.string().min(1).max(64),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      if (args.targetAccountId === account.id) {
        return { ok: false, error: "Du kannst dich nicht selbst als Freund hinzufügen." };
      }
      const db = ctx.db<typeof schema>();
      const target = await db
        .select()
        .from(schema.accounts)
        .where(eq(schema.accounts.id, args.targetAccountId))
        .limit(1);
      if (!target[0]) return { ok: false, error: "Dieser Spieler wurde nicht gefunden." };
      const existing = await db
        .select()
        .from(schema.friendships)
        .where(
          or(
            and(
              eq(schema.friendships.requesterId, account.id),
              eq(schema.friendships.targetId, args.targetAccountId),
            ),
            and(
              eq(schema.friendships.requesterId, args.targetAccountId),
              eq(schema.friendships.targetId, account.id),
            ),
          ),
        );
      const link = existing[0];
      if (link?.status === "accepted") {
        return { ok: false, error: `${target[0].username} ist bereits dein Freund.` };
      }
      if (link?.status === "pending") {
        // Gegenseitige Anfrage = beide wollen: direkt annehmen.
        if (link.targetId === account.id) {
          await db
            .update(schema.friendships)
            .set({ status: "accepted", updatedAt: new Date() })
            .where(eq(schema.friendships.id, link.id));
          ctx.invalidateQueries();
          return { ok: true, error: "" };
        }
        return { ok: false, error: `Anfrage an ${target[0].username} läuft bereits.` };
      }
      const now = new Date();
      await db.insert(schema.friendships).values({
        id: newId("fr"),
        requesterId: account.id,
        targetId: args.targetAccountId,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      });
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  respondFriendRequest: defineAction({
    description: "Accepts or declines an incoming friend request.",
    request: z.object({
      sessionToken: z.string().max(128),
      fromAccountId: z.string().min(1).max(64),
      accept: z.boolean(),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.friendships)
        .where(
          and(
            eq(schema.friendships.requesterId, args.fromAccountId),
            eq(schema.friendships.targetId, account.id),
            eq(schema.friendships.status, "pending"),
          ),
        )
        .limit(1);
      const link = rows[0];
      if (!link) return { ok: false, error: "Diese Anfrage gibt es nicht mehr." };
      if (args.accept) {
        await db
          .update(schema.friendships)
          .set({ status: "accepted", updatedAt: new Date() })
          .where(eq(schema.friendships.id, link.id));
      } else {
        await db.delete(schema.friendships).where(eq(schema.friendships.id, link.id));
      }
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  removeFriend: defineAction({
    description: "Removes a friend (or withdraws a pending request).",
    request: z.object({
      sessionToken: z.string().max(128),
      otherAccountId: z.string().min(1).max(64),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.friendships)
        .where(
          or(
            and(
              eq(schema.friendships.requesterId, account.id),
              eq(schema.friendships.targetId, args.otherAccountId),
            ),
            and(
              eq(schema.friendships.requesterId, args.otherAccountId),
              eq(schema.friendships.targetId, account.id),
            ),
          ),
        );
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),
  createOnlineGuild: defineAction({
    description:
      "Founds a real guild on the server; other players can see and join it in the guild browser.",
    request: z.object({
      sessionToken: z.string().max(128),
      name: z.string().trim().min(3).max(28),
      emblem: z.string().trim().min(1).max(8).default("🛡️"),
      color: z.string().trim().max(16).default("#c9a24b"),
      faction: z.string().trim().max(32).default(""),
      description: z.string().trim().max(160).default(""),
      charName: z.string().trim().max(24).default(""),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      const member = await db
        .select()
        .from(schema.guildMembers)
        .where(eq(schema.guildMembers.accountId, account.id))
        .limit(1);
      if (member[0]) {
        return { ok: false, error: "Du bist schon in einer echten Gilde – verlasse sie zuerst (Online → Echt online)." };
      }
      const nameLower = args.name.trim().toLowerCase();
      const existing = await db
        .select()
        .from(schema.onlineGuilds)
        .where(eq(schema.onlineGuilds.nameLower, nameLower))
        .limit(1);
      if (existing[0]) {
        return { ok: false, error: `Eine Gilde namens „${args.name.trim()}“ gibt es schon.` };
      }
      const guildId = newId("guild");
      const now = new Date();
      await db.insert(schema.onlineGuilds).values({
        id: guildId,
        name: args.name.trim(),
        nameLower,
        emblem: args.emblem || "🛡️",
        color: /^#[0-9a-fA-F]{3,8}$/.test(args.color) ? args.color : "#c9a24b",
        faction: args.faction,
        description: args.description,
        leaderId: account.id,
        createdAt: now,
      });
      await db.insert(schema.guildMembers).values({
        id: newId("gm"),
        guildId,
        accountId: account.id,
        charName: args.charName,
        role: "Anführer",
        joinedAt: now,
      });
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  joinOnlineGuild: defineAction({
    description: "Joins a real guild from the guild browser.",
    request: z.object({
      sessionToken: z.string().max(128),
      guildId: z.string().min(1).max(64),
      charName: z.string().trim().max(24).default(""),
    }),
    response: z.object({ ok: z.boolean(), error: z.string(), guildName: z.string() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", guildName: "" };
      const db = ctx.db<typeof schema>();
      const member = await db
        .select()
        .from(schema.guildMembers)
        .where(eq(schema.guildMembers.accountId, account.id))
        .limit(1);
      if (member[0]) {
        return { ok: false, error: "Du bist schon in einer echten Gilde – verlasse sie zuerst.", guildName: "" };
      }
      const guilds = await db
        .select()
        .from(schema.onlineGuilds)
        .where(eq(schema.onlineGuilds.id, args.guildId))
        .limit(1);
      const guild = guilds[0];
      if (!guild) return { ok: false, error: "Diese Gilde gibt es nicht mehr.", guildName: "" };
      const count = await db
        .select()
        .from(schema.guildMembers)
        .where(eq(schema.guildMembers.guildId, guild.id));
      if (count.length >= 100) {
        return { ok: false, error: "Diese Gilde ist voll (100 Mitglieder).", guildName: "" };
      }
      await db.insert(schema.guildMembers).values({
        id: newId("gm"),
        guildId: guild.id,
        accountId: account.id,
        charName: args.charName,
        role: "Mitglied",
        joinedAt: new Date(),
      });
      ctx.invalidateQueries();
      return { ok: true, error: "", guildName: guild.name };
    },
  }),

  leaveOnlineGuild: defineAction({
    description:
      "Leaves the real guild; if the leader leaves, the longest-serving member takes over, an empty guild is dissolved.",
    request: z.object({ sessionToken: z.string().max(128) }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.guildMembers)
        .where(eq(schema.guildMembers.accountId, account.id))
        .limit(1);
      const me = rows[0];
      if (!me) return { ok: false, error: "Du bist in keiner echten Gilde." };
      await db.delete(schema.guildMembers).where(eq(schema.guildMembers.id, me.id));
      const rest = await db
        .select()
        .from(schema.guildMembers)
        .where(eq(schema.guildMembers.guildId, me.guildId))
        .orderBy(asc(schema.guildMembers.joinedAt));
      if (rest.length === 0) {
        await db.delete(schema.onlineGuilds).where(eq(schema.onlineGuilds.id, me.guildId));
      } else if (me.role === "Anführer") {
        const next = rest[0]!;
        await db
          .update(schema.guildMembers)
          .set({ role: "Anführer" })
          .where(eq(schema.guildMembers.id, next.id));
        await db
          .update(schema.onlineGuilds)
          .set({ leaderId: next.accountId })
          .where(eq(schema.onlineGuilds.id, me.guildId));
      }
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  createGroupListing: defineAction({
    description:
      "Publishes a group-finder listing (activity, role, note) that other real players see for two hours.",
    request: z.object({
      sessionToken: z.string().max(128),
      charName: z.string().trim().min(1).max(24),
      level: z.number().int().min(1).max(200),
      role: z.enum(["Tank", "Heiler", "DPS"]),
      activity: z.string().trim().min(2).max(60),
      note: z.string().trim().max(120).default(""),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      const now = new Date();
      await db.delete(schema.groupListings).where(lt(schema.groupListings.expiresAt, now));
      const mine = await db
        .select()
        .from(schema.groupListings)
        .where(eq(schema.groupListings.accountId, account.id));
      if (mine.length >= 3) {
        return { ok: false, error: "Du hast schon 3 aktive Anmeldungen – lösche erst eine." };
      }
      await db.insert(schema.groupListings).values({
        id: newId("grp"),
        accountId: account.id,
        charName: args.charName,
        level: args.level,
        role: args.role,
        activity: args.activity,
        note: args.note,
        createdAt: now,
        expiresAt: new Date(now.getTime() + 2 * 3600 * 1000),
      });
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  deleteGroupListing: defineAction({
    description: "Removes one of your own group-finder listings.",
    request: z.object({
      sessionToken: z.string().max(128),
      id: z.string().min(1).max(64),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.groupListings)
        .where(
          and(
            eq(schema.groupListings.id, args.id),
            eq(schema.groupListings.accountId, account.id),
          ),
        );
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),
  listMarketListings: defineAction({
    description:
      "Lists active market offers from real players plus your own offers and unclaimed sale payouts.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      listings: z.array(
        z.object({
          id: z.string(),
          sellerChar: z.string(),
          sellerUsername: z.string(),
          itemId: z.string(),
          itemName: z.string(),
          qty: z.number(),
          price: z.number(),
          mine: z.boolean(),
          created_at: z.string(),
        }),
      ),
      payoutGold: z.number(),
      soldCount: z.number(),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) {
        return {
          ok: false,
          error: "Nicht eingeloggt – echte Spieler-Angebote brauchen deinen Server-Account.",
          listings: [], payoutGold: 0, soldCount: 0,
        };
      }
      const db = ctx.db<typeof schema>();
      const active = await db
        .select()
        .from(schema.marketListings)
        .where(eq(schema.marketListings.status, "active"))
        .orderBy(desc(schema.marketListings.createdAt));
      const accounts = await db.select().from(schema.accounts);
      const usernameOf = (id: string) =>
        accounts.find((a) => a.id === id)?.username ?? "";
      const sold = await db
        .select()
        .from(schema.marketListings)
        .where(
          and(
            eq(schema.marketListings.sellerId, account.id),
            eq(schema.marketListings.status, "sold"),
            eq(schema.marketListings.payoutClaimed, 0),
          ),
        );
      const payoutGold = sold.reduce(
        (sum, l) => sum + Math.floor(l.price * l.qty * (1 - MARKET_FEE)),
        0,
      );
      return {
        ok: true,
        error: "",
        listings: active.slice(0, 80).map((l) => ({
          id: l.id,
          sellerChar: l.sellerChar,
          sellerUsername: usernameOf(l.sellerId),
          itemId: l.itemId,
          itemName: l.itemName,
          qty: l.qty,
          price: l.price,
          mine: l.sellerId === account.id,
          created_at: l.createdAt.toISOString(),
        })),
        payoutGold,
        soldCount: sold.length,
      };
    },
  }),

  createMarketListing: defineAction({
    description:
      "Publishes a market offer for other real players (the client removes the items from the inventory first).",
    request: z.object({
      sessionToken: z.string().max(128),
      sellerChar: z.string().trim().min(1).max(24),
      itemId: z.string().trim().min(1).max(48),
      itemName: z.string().trim().min(1).max(48),
      qty: z.number().int().min(1).max(999),
      price: z.number().int().min(1).max(1_000_000),
    }),
    response: z.object({ ok: z.boolean(), error: z.string(), id: z.string() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", id: "" };
      if (!/^[a-z0-9_]+$/i.test(args.itemId)) {
        return { ok: false, error: "Diese Ware kann nicht angeboten werden.", id: "" };
      }
      const db = ctx.db<typeof schema>();
      const mine = await db
        .select()
        .from(schema.marketListings)
        .where(
          and(
            eq(schema.marketListings.sellerId, account.id),
            eq(schema.marketListings.status, "active"),
          ),
        );
      if (mine.length >= 20) {
        return { ok: false, error: "Du hast schon 20 aktive Angebote – erst eines zurücknehmen.", id: "" };
      }
      const id = newId("mkt");
      await db.insert(schema.marketListings).values({
        id,
        sellerId: account.id,
        sellerChar: args.sellerChar,
        itemId: args.itemId,
        itemName: args.itemName,
        qty: args.qty,
        price: args.price,
        status: "active",
        buyerChar: "",
        payoutClaimed: 0,
        createdAt: new Date(),
        soldAt: null,
      });
      ctx.invalidateQueries();
      return { ok: true, error: "", id };
    },
  }),

  buyMarketListing: defineAction({
    description:
      "Buys a real player's market offer; the status switch is atomic so an offer can never be sold twice.",
    request: z.object({
      sessionToken: z.string().max(128),
      id: z.string().min(1).max(64),
      buyerChar: z.string().trim().min(1).max(24),
    }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      itemId: z.string(),
      itemName: z.string(),
      qty: z.number(),
      total: z.number(),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({
        ok: false, error, itemId: "", itemName: "", qty: 0, total: 0,
      });
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return fail("Sitzung abgelaufen – bitte neu einloggen.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.marketListings)
        .where(eq(schema.marketListings.id, args.id))
        .limit(1);
      const listing = rows[0];
      if (!listing || listing.status !== "active") {
        return fail("Dieses Angebot ist schon verkauft oder zurückgenommen.");
      }
      if (listing.sellerId === account.id) {
        return fail("Das ist dein eigenes Angebot – nimm es zurück, wenn du die Ware wieder brauchst.");
      }
      // Atomar: nur wer den Status von active → sold dreht, hat gekauft.
      const updated = await db
        .update(schema.marketListings)
        .set({ status: "sold", buyerChar: args.buyerChar, soldAt: new Date() })
        .where(
          and(
            eq(schema.marketListings.id, args.id),
            eq(schema.marketListings.status, "active"),
          ),
        )
        .returning({ id: schema.marketListings.id });
      if (updated.length === 0) {
        return fail("Dieses Angebot wurde gerade von jemand anderem gekauft.");
      }
      ctx.invalidateQueries();
      return {
        ok: true,
        error: "",
        itemId: listing.itemId,
        itemName: listing.itemName,
        qty: listing.qty,
        total: listing.price * listing.qty,
      };
    },
  }),

  cancelMarketListing: defineAction({
    description: "Withdraws one of your own active market offers so the items return to your inventory.",
    request: z.object({
      sessionToken: z.string().max(128),
      id: z.string().min(1).max(64),
    }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      itemId: z.string(),
      qty: z.number(),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", itemId: "", qty: 0 };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.marketListings)
        .where(
          and(
            eq(schema.marketListings.id, args.id),
            eq(schema.marketListings.sellerId, account.id),
            eq(schema.marketListings.status, "active"),
          ),
        )
        .limit(1);
      const listing = rows[0];
      if (!listing) {
        return { ok: false, error: "Angebot nicht gefunden oder schon verkauft.", itemId: "", qty: 0 };
      }
      const updated = await db
        .update(schema.marketListings)
        .set({ status: "cancelled" })
        .where(
          and(
            eq(schema.marketListings.id, args.id),
            eq(schema.marketListings.status, "active"),
          ),
        )
        .returning({ id: schema.marketListings.id });
      if (updated.length === 0) {
        return { ok: false, error: "Das Angebot wurde gerade verkauft.", itemId: "", qty: 0 };
      }
      ctx.invalidateQueries();
      return { ok: true, error: "", itemId: listing.itemId, qty: listing.qty };
    },
  }),

  claimMarketPayout: defineAction({
    description:
      "Claims the gold from your sold market offers (5% market fee); the client adds it to the character.",
    request: z.object({ sessionToken: z.string().max(128) }),
    response: z.object({ ok: z.boolean(), error: z.string(), gold: z.number(), sales: z.number() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", gold: 0, sales: 0 };
      const db = ctx.db<typeof schema>();
      const sold = await db
        .select()
        .from(schema.marketListings)
        .where(
          and(
            eq(schema.marketListings.sellerId, account.id),
            eq(schema.marketListings.status, "sold"),
            eq(schema.marketListings.payoutClaimed, 0),
          ),
        );
      if (sold.length === 0) {
        return { ok: false, error: "Keine offene Auszahlung – noch nichts verkauft.", gold: 0, sales: 0 };
      }
      let gold = 0;
      let sales = 0;
      for (const l of sold) {
        const updated = await db
          .update(schema.marketListings)
          .set({ payoutClaimed: 1 })
          .where(
            and(
              eq(schema.marketListings.id, l.id),
              eq(schema.marketListings.payoutClaimed, 0),
            ),
          )
          .returning({ id: schema.marketListings.id });
        if (updated.length > 0) {
          gold += Math.floor(l.price * l.qty * (1 - MARKET_FEE));
          sales++;
        }
      }
      ctx.invalidateQueries();
      return { ok: sales > 0, error: sales > 0 ? "" : "Auszahlung schon abgeholt.", gold, sales };
    },
  }),

  postChatMessage: defineAction({
    description:
      "Stores a real chat message on the server so other players receive it in the same channel.",
    request: z.object({
      sessionToken: z.string().max(128),
      charName: z.string().trim().min(1).max(24),
      channel: z.string().trim().min(1).max(16),
      text: z.string().trim().min(1).max(240),
    }),
    response: z.object({ ok: z.boolean(), error: z.string(), id: z.number() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", id: 0 };
      if (!CHAT_CHANNELS.includes(args.channel)) {
        return { ok: false, error: "Dieser Kanal nimmt keine Server-Nachrichten an.", id: 0 };
      }
      const db = ctx.db<typeof schema>();
      const since = new Date(Date.now() - 60_000);
      const recent = await db
        .select()
        .from(schema.chatMessages)
        .where(
          and(
            eq(schema.chatMessages.accountId, account.id),
            gt(schema.chatMessages.createdAt, since),
          ),
        )
        .orderBy(desc(schema.chatMessages.createdAt));
      if (recent.length >= 20) {
        return { ok: false, error: "Zu viele Nachrichten – kurz durchatmen (Anti-Spam).", id: 0 };
      }
      const last = recent[0];
      if (last && Date.now() - last.createdAt.getTime() < 1500) {
        return { ok: false, error: "Bitte einen Moment warten (Anti-Spam).", id: 0 };
      }
      const inserted = await db
        .insert(schema.chatMessages)
        .values({
          accountId: account.id,
          charName: args.charName,
          channel: args.channel,
          text: args.text,
          createdAt: new Date(),
        })
        .returning({ id: schema.chatMessages.id });
      ctx.invalidateQueries();
      return { ok: true, error: "", id: inserted[0]?.id ?? 0 };
    },
  }),

  listChatMessages: defineAction({
    description:
      "Returns real chat messages newer than the given id (all channels), for polling while playing.",
    request: z.object({
      sessionToken: z.string().max(128).default(""),
      afterId: z.number().int().min(0).default(0),
    }),
    response: z.object({
      ok: z.boolean(),
      messages: z.array(
        z.object({
          id: z.number(),
          charName: z.string(),
          username: z.string(),
          channel: z.string(),
          text: z.string(),
          mine: z.boolean(),
          created_at: z.string(),
        }),
      ),
      lastId: z.number(),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, messages: [], lastId: args.afterId };
      const db = ctx.db<typeof schema>();
      // Beim ersten Abruf nur die letzten 30 Nachrichten der letzten Stunde.
      const rows =
        args.afterId > 0
          ? await db
              .select()
              .from(schema.chatMessages)
              .where(gt(schema.chatMessages.id, args.afterId))
              .orderBy(asc(schema.chatMessages.id))
              .limit(60)
          : (
              await db
                .select()
                .from(schema.chatMessages)
                .where(gt(schema.chatMessages.createdAt, new Date(Date.now() - 3600_000)))
                .orderBy(desc(schema.chatMessages.id))
                .limit(30)
            ).reverse();
      const accounts = await db.select().from(schema.accounts);
      const usernameOf = (id: string) =>
        accounts.find((a) => a.id === id)?.username ?? "";
      return {
        ok: true,
        messages: rows.map((m) => ({
          id: m.id,
          charName: m.charName,
          username: usernameOf(m.accountId),
          channel: m.channel,
          text: m.text,
          mine: m.accountId === account.id,
          created_at: m.createdAt.toISOString(),
        })),
        lastId: rows.length > 0 ? rows[rows.length - 1]!.id : args.afterId,
      };
    },
  }),
  // ── Stufe 18: Persönliches Berufshaus – serverseitiger Besitz ───────────
  // Grundstücke sind einmalig (Primärschlüssel) und pro Account auf eines
  // begrenzt (UNIQUE): Doppelbesitz ist serverseitig ausgeschlossen.
  // Gold/Waren selbst liegen im Charakter-Spielstand; der Server verwaltet
  // Besitz, Rechte, Angebote, Aufträge und Auszahlungen atomar (wie Markt).

  listCraftPlots: defineAction({
    description:
      "Lists all claimed craft-house plots with owner, profession, stage and access, plus your own plot, your access grants and open payouts.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      plots: z.array(
        z.object({
          plotId: z.string(),
          ownerChar: z.string(),
          ownerUsername: z.string(),
          profession: z.string(),
          stage: z.number(),
          access: z.string(),
          houseName: z.string(),
          roofColor: z.string(),
          bannerColor: z.string(),
          mine: z.boolean(),
          myRole: z.string(),
        }),
      ),
      myGrants: z.array(
        z.object({ accountId: z.string(), charName: z.string(), role: z.string() }),
      ),
      payoutGold: z.number(),
      payoutCount: z.number(),
      deliverable: z.array(
        z.object({ id: z.string(), itemId: z.string(), itemName: z.string(), qty: z.number(), fulfillerChar: z.string() }),
      ),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({
        ok: false, error, plots: [], myGrants: [], payoutGold: 0, payoutCount: 0, deliverable: [],
      });
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return fail("Nicht eingeloggt – Grundstücke echter Spieler brauchen deinen Server-Account.");
      const db = ctx.db<typeof schema>();
      const plots = await db.select().from(schema.craftPlots);
      const grants = await db.select().from(schema.craftPlotAccess);
      const accounts = await db.select().from(schema.accounts);
      const usernameOf = (id: string) => accounts.find((a) => a.id === id)?.username ?? "";
      const myPlot = plots.find((p) => p.ownerId === account.id);
      const sold = await db
        .select()
        .from(schema.craftHouseShop)
        .where(and(
          eq(schema.craftHouseShop.sellerId, account.id),
          eq(schema.craftHouseShop.status, "sold"),
          eq(schema.craftHouseShop.payoutClaimed, 0),
        ));
      const fulfilledMine = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(and(
          eq(schema.craftOrdersBoard.fulfillerId, account.id),
          eq(schema.craftOrdersBoard.status, "fulfilled"),
          eq(schema.craftOrdersBoard.payoutClaimed, 0),
        ));
      const deliverable = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(and(
          eq(schema.craftOrdersBoard.buyerId, account.id),
          eq(schema.craftOrdersBoard.status, "fulfilled"),
          eq(schema.craftOrdersBoard.itemsClaimed, 0),
        ));
      return {
        ok: true,
        error: "",
        plots: plots.map((p) => ({
          plotId: p.plotId,
          ownerChar: p.ownerChar,
          ownerUsername: usernameOf(p.ownerId),
          profession: p.profession,
          stage: p.stage,
          access: p.access,
          houseName: p.houseName,
          roofColor: p.roofColor,
          bannerColor: p.bannerColor,
          mine: p.ownerId === account.id,
          myRole: grants.find((g) => g.plotId === p.plotId && g.accountId === account.id)?.role ?? "",
        })),
        myGrants: myPlot
          ? grants
              .filter((g) => g.plotId === myPlot.plotId)
              .map((g) => ({ accountId: g.accountId, charName: g.charName, role: g.role }))
          : [],
        payoutGold:
          sold.reduce((sum, l) => sum + Math.floor(l.price * l.qty * (1 - MARKET_FEE)), 0) +
          fulfilledMine.reduce((sum, o) => sum + Math.floor(o.pricePer * o.qty * (1 - MARKET_FEE)), 0),
        payoutCount: sold.length + fulfilledMine.length,
        deliverable: deliverable.map((o) => ({
          id: o.id, itemId: o.itemId, itemName: o.itemName, qty: o.qty, fulfillerChar: o.fulfillerChar,
        })),
      };
    },
  }),

  claimCraftPlot: defineAction({
    description:
      "Claims a free craft-house plot for your account; each plot and each account can hold only one, enforced by the database.",
    request: z.object({
      sessionToken: z.string().max(128),
      plotId: z.string().trim().min(1).max(48),
      charName: z.string().trim().min(1).max(24),
      profession: z.string().trim().min(1).max(24),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      if (!CRAFT_PLOT_IDS.includes(args.plotId)) {
        return { ok: false, error: "Dieses Grundstück gibt es nicht." };
      }
      if (!CRAFT_PROFESSION_IDS.includes(args.profession)) {
        return { ok: false, error: "Dieser Beruf ist für ein Berufshaus nicht vorgesehen." };
      }
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.craftPlots);
      if (existing.some((p) => p.ownerId === account.id)) {
        return { ok: false, error: "Du besitzt schon ein Grundstück – erst verkaufen, dann ein neues kaufen." };
      }
      if (existing.some((p) => p.plotId === args.plotId)) {
        return { ok: false, error: "Dieses Grundstück gehört schon einem anderen Spieler." };
      }
      try {
        const now = new Date();
        await db.insert(schema.craftPlots).values({
          plotId: args.plotId,
          ownerId: account.id,
          ownerChar: args.charName,
          profession: args.profession,
          stage: 0,
          access: "privat",
          houseName: "",
          roofColor: "#7a3b2a",
          bannerColor: "#c9a24b",
          createdAt: now,
          updatedAt: now,
        });
      } catch {
        return { ok: false, error: "Grundstück wurde gerade vergeben – bitte ein anderes wählen." };
      }
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  syncCraftHouse: defineAction({
    description:
      "Syncs your craft house (profession, stage, access, name, colors) to the server so other players see and can visit it; registers a Stufe-17 local house if the plot is still free.",
    request: z.object({
      sessionToken: z.string().max(128),
      plotId: z.string().trim().min(1).max(48),
      charName: z.string().trim().min(1).max(24),
      profession: z.string().trim().min(1).max(24),
      stage: z.number().int().min(0).max(4),
      access: z.enum(["privat", "besucher", "mitarbeiter"]),
      houseName: z.string().trim().max(40).default(""),
      roofColor: z.string().trim().max(9).default("#7a3b2a"),
      bannerColor: z.string().trim().max(9).default("#c9a24b"),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      if (!CRAFT_PLOT_IDS.includes(args.plotId)) return { ok: false, error: "Dieses Grundstück gibt es nicht." };
      if (!CRAFT_PROFESSION_IDS.includes(args.profession)) return { ok: false, error: "Unbekannter Beruf." };
      const hex = (v: string, fallback: string) => (/^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback);
      const db = ctx.db<typeof schema>();
      const plots = await db.select().from(schema.craftPlots);
      const mine = plots.find((p) => p.ownerId === account.id);
      const now = new Date();
      if (!mine) {
        // Stufe-17-Bestand: lokales Haus nachträglich registrieren.
        if (plots.some((p) => p.plotId === args.plotId)) {
          return { ok: false, error: "Dein Grundstück wurde inzwischen von einem anderen Spieler beansprucht – wähle im Berufshaus ein freies Grundstück." };
        }
        try {
          await db.insert(schema.craftPlots).values({
            plotId: args.plotId,
            ownerId: account.id,
            ownerChar: args.charName,
            profession: args.profession,
            stage: args.stage,
            access: args.access,
            houseName: args.houseName,
            roofColor: hex(args.roofColor, "#7a3b2a"),
            bannerColor: hex(args.bannerColor, "#c9a24b"),
            createdAt: now,
            updatedAt: now,
          });
        } catch {
          return { ok: false, error: "Grundstück wurde gerade vergeben." };
        }
      } else {
        if (mine.plotId !== args.plotId) {
          return { ok: false, error: "Auf dem Server gehört dir ein anderes Grundstück – erst dort verkaufen." };
        }
        await db
          .update(schema.craftPlots)
          .set({
            ownerChar: args.charName,
            profession: args.profession,
            stage: args.stage,
            access: args.access,
            houseName: args.houseName,
            roofColor: hex(args.roofColor, "#7a3b2a"),
            bannerColor: hex(args.bannerColor, "#c9a24b"),
            updatedAt: now,
          })
          .where(eq(schema.craftPlots.plotId, args.plotId));
      }
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  releaseCraftPlot: defineAction({
    description:
      "Sells/releases your plot back: frees it for other players, removes access grants and returns your unsold shop goods.",
    request: z.object({ sessionToken: z.string().max(128) }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      returned: z.array(z.object({ itemId: z.string(), qty: z.number() })),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", returned: [] };
      const db = ctx.db<typeof schema>();
      const plots = await db
        .select()
        .from(schema.craftPlots)
        .where(eq(schema.craftPlots.ownerId, account.id))
        .limit(1);
      const mine = plots[0];
      if (!mine) return { ok: false, error: "Auf dem Server gehört dir kein Grundstück.", returned: [] };
      const active = await db
        .select()
        .from(schema.craftHouseShop)
        .where(and(
          eq(schema.craftHouseShop.plotId, mine.plotId),
          eq(schema.craftHouseShop.status, "active"),
        ));
      const returned: { itemId: string; qty: number }[] = [];
      for (const offer of active) {
        const updated = await db
          .update(schema.craftHouseShop)
          .set({ status: "cancelled" })
          .where(and(
            eq(schema.craftHouseShop.id, offer.id),
            eq(schema.craftHouseShop.status, "active"),
          ))
          .returning({ id: schema.craftHouseShop.id });
        if (updated.length > 0) returned.push({ itemId: offer.itemId, qty: offer.qty });
      }
      await db.delete(schema.craftPlotAccess).where(eq(schema.craftPlotAccess.plotId, mine.plotId));
      await db.delete(schema.craftPlots).where(eq(schema.craftPlots.plotId, mine.plotId));
      ctx.invalidateQueries();
      return { ok: true, error: "", returned };
    },
  }),

  grantPlotAccess: defineAction({
    description:
      "Grants a real player (by character name) visitor or staff access to your craft house.",
    request: z.object({
      sessionToken: z.string().max(128),
      charName: z.string().trim().min(1).max(24),
      role: z.enum(["besucher", "mitarbeiter"]),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      const plots = await db
        .select()
        .from(schema.craftPlots)
        .where(eq(schema.craftPlots.ownerId, account.id))
        .limit(1);
      const mine = plots[0];
      if (!mine) return { ok: false, error: "Du hast noch kein Grundstück auf dem Server." };
      const chars = await db.select().from(schema.characters);
      const target = chars.find(
        (c) => c.name.trim().toLowerCase() === args.charName.trim().toLowerCase() && c.accountId,
      );
      if (!target) {
        return { ok: false, error: `Kein Charakter namens „${args.charName}“ auf dem Server gefunden – Schreibweise prüfen.` };
      }
      if (target.accountId === account.id) {
        return { ok: false, error: "Das ist dein eigener Charakter – du hast schon alle Rechte." };
      }
      const grants = await db
        .select()
        .from(schema.craftPlotAccess)
        .where(eq(schema.craftPlotAccess.plotId, mine.plotId));
      const existing = grants.find((g) => g.accountId === target.accountId);
      if (existing) {
        await db
          .update(schema.craftPlotAccess)
          .set({ role: args.role, charName: target.name })
          .where(eq(schema.craftPlotAccess.id, existing.id));
      } else {
        if (grants.length >= 30) return { ok: false, error: "Maximal 30 Zugangsrechte pro Berufshaus." };
        await db.insert(schema.craftPlotAccess).values({
          id: newId("acc"),
          plotId: mine.plotId,
          accountId: target.accountId,
          charName: target.name,
          role: args.role,
          createdAt: new Date(),
        });
      }
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  revokePlotAccess: defineAction({
    description: "Revokes a player's access grant to your craft house.",
    request: z.object({
      sessionToken: z.string().max(128),
      accountId: z.string().min(1).max(64),
    }),
    response: okError,
    async handler(ctx, args): Promise<OkError> {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen." };
      const db = ctx.db<typeof schema>();
      const plots = await db
        .select()
        .from(schema.craftPlots)
        .where(eq(schema.craftPlots.ownerId, account.id))
        .limit(1);
      const mine = plots[0];
      if (!mine) return { ok: false, error: "Du hast noch kein Grundstück auf dem Server." };
      await db
        .delete(schema.craftPlotAccess)
        .where(and(
          eq(schema.craftPlotAccess.plotId, mine.plotId),
          eq(schema.craftPlotAccess.accountId, args.accountId),
        ));
      ctx.invalidateQueries();
      return { ok: true, error: "" };
    },
  }),

  listHouseShop: defineAction({
    description:
      "Lists active craft-house shop offers from real players, including whether you may enter each house.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      offers: z.array(
        z.object({
          id: z.string(),
          plotId: z.string(),
          sellerChar: z.string(),
          itemId: z.string(),
          itemName: z.string(),
          qty: z.number(),
          price: z.number(),
          mine: z.boolean(),
          canEnter: z.boolean(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Nicht eingeloggt.", offers: [] };
      const db = ctx.db<typeof schema>();
      const active = await db
        .select()
        .from(schema.craftHouseShop)
        .where(eq(schema.craftHouseShop.status, "active"))
        .orderBy(desc(schema.craftHouseShop.createdAt));
      const plots = await db.select().from(schema.craftPlots);
      const grants = await db
        .select()
        .from(schema.craftPlotAccess)
        .where(eq(schema.craftPlotAccess.accountId, account.id));
      const canEnter = (plotId: string, sellerId: string) => {
        if (sellerId === account.id) return true;
        const plot = plots.find((p) => p.plotId === plotId);
        if (!plot) return false;
        if (plot.access === "besucher") return true;
        const grant = grants.find((g) => g.plotId === plotId);
        if (!grant) return false;
        return plot.access === "mitarbeiter" ? grant.role === "mitarbeiter" : true;
      };
      return {
        ok: true,
        error: "",
        offers: active.slice(0, 80).map((o) => ({
          id: o.id,
          plotId: o.plotId,
          sellerChar: o.sellerChar,
          itemId: o.itemId,
          itemName: o.itemName,
          qty: o.qty,
          price: o.price,
          mine: o.sellerId === account.id,
          canEnter: canEnter(o.plotId, o.sellerId),
        })),
      };
    },
  }),

  createHouseShopOffer: defineAction({
    description:
      "Publishes goods at your craft-house shop for real players (the client removes the items first); requires a claimed plot with a built workshop.",
    request: z.object({
      sessionToken: z.string().max(128),
      sellerChar: z.string().trim().min(1).max(24),
      itemId: z.string().trim().min(1).max(48),
      itemName: z.string().trim().min(1).max(48),
      qty: z.number().int().min(1).max(999),
      price: z.number().int().min(1).max(1_000_000),
    }),
    response: z.object({ ok: z.boolean(), error: z.string(), id: z.string() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", id: "" };
      if (!/^[a-z0-9_]+$/i.test(args.itemId)) return { ok: false, error: "Diese Ware kann nicht angeboten werden.", id: "" };
      const db = ctx.db<typeof schema>();
      const plots = await db
        .select()
        .from(schema.craftPlots)
        .where(eq(schema.craftPlots.ownerId, account.id))
        .limit(1);
      const mine = plots[0];
      if (!mine) return { ok: false, error: "Erst ein Grundstück beanspruchen (Server).", id: "" };
      if (mine.stage < 1) return { ok: false, error: "Baue zuerst deine kleine Werkstatt (Stufe 1).", id: "" };
      const active = await db
        .select()
        .from(schema.craftHouseShop)
        .where(and(
          eq(schema.craftHouseShop.sellerId, account.id),
          eq(schema.craftHouseShop.status, "active"),
        ));
      if (active.length >= 16) return { ok: false, error: "Maximal 16 aktive Haus-Angebote.", id: "" };
      const id = newId("hshop");
      await db.insert(schema.craftHouseShop).values({
        id,
        plotId: mine.plotId,
        sellerId: account.id,
        sellerChar: args.sellerChar,
        itemId: args.itemId,
        itemName: args.itemName,
        qty: args.qty,
        price: args.price,
        status: "active",
        buyerChar: "",
        payoutClaimed: 0,
        createdAt: new Date(),
        soldAt: null,
      });
      ctx.invalidateQueries();
      return { ok: true, error: "", id };
    },
  }),

  buyHouseShopOffer: defineAction({
    description:
      "Buys goods from a real player's craft-house shop; access rights are checked on the server and the sale is atomic.",
    request: z.object({
      sessionToken: z.string().max(128),
      id: z.string().min(1).max(64),
      buyerChar: z.string().trim().min(1).max(24),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string(), itemId: z.string(),
      itemName: z.string(), qty: z.number(), total: z.number(),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({ ok: false, error, itemId: "", itemName: "", qty: 0, total: 0 });
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return fail("Sitzung abgelaufen – bitte neu einloggen.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.craftHouseShop)
        .where(eq(schema.craftHouseShop.id, args.id))
        .limit(1);
      const offer = rows[0];
      if (!offer || offer.status !== "active") return fail("Dieses Angebot ist schon verkauft oder zurückgenommen.");
      if (offer.sellerId === account.id) return fail("Das ist dein eigenes Angebot.");
      const plots = await db
        .select()
        .from(schema.craftPlots)
        .where(eq(schema.craftPlots.plotId, offer.plotId))
        .limit(1);
      const plot = plots[0];
      if (!plot) return fail("Dieses Berufshaus gibt es nicht mehr.");
      if (plot.access !== "besucher") {
        const grants = await db
          .select()
          .from(schema.craftPlotAccess)
          .where(and(
            eq(schema.craftPlotAccess.plotId, offer.plotId),
            eq(schema.craftPlotAccess.accountId, account.id),
          ))
          .limit(1);
        const grant = grants[0];
        const allowed = !!grant && (plot.access !== "mitarbeiter" || grant.role === "mitarbeiter");
        if (!allowed) {
          return fail(plot.access === "privat"
            ? "Dieses Berufshaus ist privat – der Eigentümer muss dir Zutritt geben."
            : "Nur Mitarbeiter dürfen hier einkaufen – der Eigentümer muss dir Mitarbeiter-Rechte geben.");
        }
      }
      const updated = await db
        .update(schema.craftHouseShop)
        .set({ status: "sold", buyerChar: args.buyerChar, soldAt: new Date() })
        .where(and(
          eq(schema.craftHouseShop.id, args.id),
          eq(schema.craftHouseShop.status, "active"),
        ))
        .returning({ id: schema.craftHouseShop.id });
      if (updated.length === 0) return fail("Dieses Angebot wurde gerade von jemand anderem gekauft.");
      ctx.invalidateQueries();
      return {
        ok: true, error: "", itemId: offer.itemId, itemName: offer.itemName,
        qty: offer.qty, total: offer.price * offer.qty,
      };
    },
  }),

  cancelHouseShopOffer: defineAction({
    description: "Withdraws one of your own craft-house shop offers so the goods return to your inventory.",
    request: z.object({ sessionToken: z.string().max(128), id: z.string().min(1).max(64) }),
    response: z.object({ ok: z.boolean(), error: z.string(), itemId: z.string(), qty: z.number() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", itemId: "", qty: 0 };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.craftHouseShop)
        .where(and(
          eq(schema.craftHouseShop.id, args.id),
          eq(schema.craftHouseShop.sellerId, account.id),
          eq(schema.craftHouseShop.status, "active"),
        ))
        .limit(1);
      const offer = rows[0];
      if (!offer) return { ok: false, error: "Angebot nicht gefunden oder schon verkauft.", itemId: "", qty: 0 };
      const updated = await db
        .update(schema.craftHouseShop)
        .set({ status: "cancelled" })
        .where(and(
          eq(schema.craftHouseShop.id, args.id),
          eq(schema.craftHouseShop.status, "active"),
        ))
        .returning({ id: schema.craftHouseShop.id });
      if (updated.length === 0) return { ok: false, error: "Das Angebot wurde gerade verkauft.", itemId: "", qty: 0 };
      ctx.invalidateQueries();
      return { ok: true, error: "", itemId: offer.itemId, qty: offer.qty };
    },
  }),

  listCraftOrders: defineAction({
    description:
      "Lists open craft orders posted by real players (gold escrowed) plus your own orders and their status.",
    request: z.object({ sessionToken: z.string().max(128).default("") }),
    response: z.object({
      ok: z.boolean(),
      error: z.string(),
      orders: z.array(
        z.object({
          id: z.string(), buyerChar: z.string(), itemId: z.string(), itemName: z.string(),
          qty: z.number(), pricePer: z.number(), status: z.string(),
          fulfillerChar: z.string(), mine: z.boolean(), fulfilledByMe: z.boolean(),
          itemsClaimed: z.boolean(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Nicht eingeloggt.", orders: [] };
      const db = ctx.db<typeof schema>();
      const open = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(eq(schema.craftOrdersBoard.status, "open"))
        .orderBy(desc(schema.craftOrdersBoard.createdAt));
      const mine = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(eq(schema.craftOrdersBoard.buyerId, account.id))
        .orderBy(desc(schema.craftOrdersBoard.createdAt));
      const seen = new Set<string>();
      const all = [...mine, ...open].filter((o) => {
        if (seen.has(o.id)) return false;
        seen.add(o.id);
        return o.status === "open" || o.buyerId === account.id;
      });
      return {
        ok: true,
        error: "",
        orders: all.slice(0, 80).map((o) => ({
          id: o.id, buyerChar: o.buyerChar, itemId: o.itemId, itemName: o.itemName,
          qty: o.qty, pricePer: o.pricePer, status: o.status,
          fulfillerChar: o.fulfillerChar,
          mine: o.buyerId === account.id,
          fulfilledByMe: o.fulfillerId === account.id,
          itemsClaimed: o.itemsClaimed === 1,
        })),
      };
    },
  }),

  postCraftOrder: defineAction({
    description:
      "Posts a craft order for real players; the client escrows the offered gold until delivery or cancellation.",
    request: z.object({
      sessionToken: z.string().max(128),
      buyerChar: z.string().trim().min(1).max(24),
      itemId: z.string().trim().min(1).max(48),
      itemName: z.string().trim().min(1).max(48),
      qty: z.number().int().min(1).max(999),
      pricePer: z.number().int().min(1).max(1_000_000),
    }),
    response: z.object({ ok: z.boolean(), error: z.string(), id: z.string() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", id: "" };
      if (!/^[a-z0-9_]+$/i.test(args.itemId)) return { ok: false, error: "Diese Ware kann nicht bestellt werden.", id: "" };
      const db = ctx.db<typeof schema>();
      const mine = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(and(
          eq(schema.craftOrdersBoard.buyerId, account.id),
          eq(schema.craftOrdersBoard.status, "open"),
        ));
      if (mine.length >= 10) return { ok: false, error: "Maximal 10 offene Aufträge gleichzeitig.", id: "" };
      const id = newId("order");
      await db.insert(schema.craftOrdersBoard).values({
        id,
        buyerId: account.id,
        buyerChar: args.buyerChar,
        itemId: args.itemId,
        itemName: args.itemName,
        qty: args.qty,
        pricePer: args.pricePer,
        status: "open",
        fulfillerId: "",
        fulfillerChar: "",
        payoutClaimed: 0,
        itemsClaimed: 0,
        createdAt: new Date(),
        fulfilledAt: null,
      });
      ctx.invalidateQueries();
      return { ok: true, error: "", id };
    },
  }),

  fulfillCraftOrder: defineAction({
    description:
      "Delivers the goods for a real player's craft order (client removes them from inventory); payout is claimed afterwards, the buyer claims the goods.",
    request: z.object({
      sessionToken: z.string().max(128),
      id: z.string().min(1).max(64),
      fulfillerChar: z.string().trim().min(1).max(24),
    }),
    response: z.object({
      ok: z.boolean(), error: z.string(), itemId: z.string(), qty: z.number(), total: z.number(),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({ ok: false, error, itemId: "", qty: 0, total: 0 });
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return fail("Sitzung abgelaufen – bitte neu einloggen.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(eq(schema.craftOrdersBoard.id, args.id))
        .limit(1);
      const order = rows[0];
      if (!order || order.status !== "open") return fail("Dieser Auftrag ist schon erledigt oder zurückgenommen.");
      if (order.buyerId === account.id) return fail("Das ist dein eigener Auftrag.");
      const updated = await db
        .update(schema.craftOrdersBoard)
        .set({
          status: "fulfilled",
          fulfillerId: account.id,
          fulfillerChar: args.fulfillerChar,
          fulfilledAt: new Date(),
        })
        .where(and(
          eq(schema.craftOrdersBoard.id, args.id),
          eq(schema.craftOrdersBoard.status, "open"),
        ))
        .returning({ id: schema.craftOrdersBoard.id });
      if (updated.length === 0) return fail("Dieser Auftrag wurde gerade von jemand anderem geliefert.");
      ctx.invalidateQueries();
      return {
        ok: true, error: "", itemId: order.itemId, qty: order.qty,
        total: Math.floor(order.pricePer * order.qty * (1 - MARKET_FEE)),
      };
    },
  }),

  cancelCraftOrder: defineAction({
    description: "Cancels your own open craft order and returns the escrowed gold.",
    request: z.object({ sessionToken: z.string().max(128), id: z.string().min(1).max(64) }),
    response: z.object({ ok: z.boolean(), error: z.string(), refund: z.number() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", refund: 0 };
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(and(
          eq(schema.craftOrdersBoard.id, args.id),
          eq(schema.craftOrdersBoard.buyerId, account.id),
          eq(schema.craftOrdersBoard.status, "open"),
        ))
        .limit(1);
      const order = rows[0];
      if (!order) return { ok: false, error: "Auftrag nicht gefunden oder schon geliefert.", refund: 0 };
      const updated = await db
        .update(schema.craftOrdersBoard)
        .set({ status: "cancelled" })
        .where(and(
          eq(schema.craftOrdersBoard.id, args.id),
          eq(schema.craftOrdersBoard.status, "open"),
        ))
        .returning({ id: schema.craftOrdersBoard.id });
      if (updated.length === 0) return { ok: false, error: "Der Auftrag wurde gerade geliefert.", refund: 0 };
      ctx.invalidateQueries();
      return { ok: true, error: "", refund: order.pricePer * order.qty };
    },
  }),

  claimCraftOrderItems: defineAction({
    description: "Claims the goods delivered for one of your fulfilled craft orders, exactly once.",
    request: z.object({ sessionToken: z.string().max(128), id: z.string().min(1).max(64) }),
    response: z.object({
      ok: z.boolean(), error: z.string(), itemId: z.string(), itemName: z.string(), qty: z.number(),
    }),
    async handler(ctx, args) {
      const fail = (error: string) => ({ ok: false, error, itemId: "", itemName: "", qty: 0 });
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return fail("Sitzung abgelaufen – bitte neu einloggen.");
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(and(
          eq(schema.craftOrdersBoard.id, args.id),
          eq(schema.craftOrdersBoard.buyerId, account.id),
          eq(schema.craftOrdersBoard.status, "fulfilled"),
          eq(schema.craftOrdersBoard.itemsClaimed, 0),
        ))
        .limit(1);
      const order = rows[0];
      if (!order) return fail("Keine offene Lieferung für diesen Auftrag.");
      const updated = await db
        .update(schema.craftOrdersBoard)
        .set({ itemsClaimed: 1 })
        .where(and(
          eq(schema.craftOrdersBoard.id, args.id),
          eq(schema.craftOrdersBoard.itemsClaimed, 0),
        ))
        .returning({ id: schema.craftOrdersBoard.id });
      if (updated.length === 0) return fail("Lieferung schon abgeholt.");
      ctx.invalidateQueries();
      return { ok: true, error: "", itemId: order.itemId, itemName: order.itemName, qty: order.qty };
    },
  }),

  claimCraftPayouts: defineAction({
    description:
      "Claims gold from your sold craft-house goods and fulfilled craft orders (5% fee); the client adds it to the character.",
    request: z.object({ sessionToken: z.string().max(128) }),
    response: z.object({ ok: z.boolean(), error: z.string(), gold: z.number(), sales: z.number() }),
    async handler(ctx, args) {
      const account = await requireAccount(ctx, args.sessionToken);
      if (!account) return { ok: false, error: "Sitzung abgelaufen – bitte neu einloggen.", gold: 0, sales: 0 };
      const db = ctx.db<typeof schema>();
      let gold = 0;
      let sales = 0;
      const sold = await db
        .select()
        .from(schema.craftHouseShop)
        .where(and(
          eq(schema.craftHouseShop.sellerId, account.id),
          eq(schema.craftHouseShop.status, "sold"),
          eq(schema.craftHouseShop.payoutClaimed, 0),
        ));
      for (const l of sold) {
        const updated = await db
          .update(schema.craftHouseShop)
          .set({ payoutClaimed: 1 })
          .where(and(
            eq(schema.craftHouseShop.id, l.id),
            eq(schema.craftHouseShop.payoutClaimed, 0),
          ))
          .returning({ id: schema.craftHouseShop.id });
        if (updated.length > 0) {
          gold += Math.floor(l.price * l.qty * (1 - MARKET_FEE));
          sales++;
        }
      }
      const fulfilled = await db
        .select()
        .from(schema.craftOrdersBoard)
        .where(and(
          eq(schema.craftOrdersBoard.fulfillerId, account.id),
          eq(schema.craftOrdersBoard.status, "fulfilled"),
          eq(schema.craftOrdersBoard.payoutClaimed, 0),
        ));
      for (const o of fulfilled) {
        const updated = await db
          .update(schema.craftOrdersBoard)
          .set({ payoutClaimed: 1 })
          .where(and(
            eq(schema.craftOrdersBoard.id, o.id),
            eq(schema.craftOrdersBoard.payoutClaimed, 0),
          ))
          .returning({ id: schema.craftOrdersBoard.id });
        if (updated.length > 0) {
          gold += Math.floor(o.pricePer * o.qty * (1 - MARKET_FEE));
          sales++;
        }
      }
      ctx.invalidateQueries();
      return {
        ok: sales > 0,
        error: sales > 0 ? "" : "Keine offene Auszahlung – noch nichts verkauft oder geliefert.",
        gold,
        sales,
      };
    },
  }),
} satisfies ActionsModule;
