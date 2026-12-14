import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// One row per player character. The full game state (level, inventory,
// equipment, quests, professions, position) is stored as versioned JSON in
// `data`; name/level/faction are denormalized for the character-select list.
export const characters = sqliteTable("characters", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  level: integer("level").notNull().default(1),
  faction: text("faction").notNull().default(""),
  // Account, dem der Charakter gehört (lokaler Account der Stufe 10;
  // leer = Alt-Charakter vor Stufe 10, wird beim ersten Login zugeordnet).
  accountId: text("account_id").notNull().default(""),
  data: text("data").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Stufe 10: Accounts mit gesalzenem Passwort-Hash (PBKDF2-SHA256, nie Klartext)
// und Server-Sitzungen (nur der Hash des Sitzungstokens wird gespeichert).
export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  username: text("username").notNull(),
  email: text("email").notNull(),
  usernameLower: text("username_lower").notNull().unique(),
  emailLower: text("email_lower").notNull().unique(),
  salt: text("salt").notNull(),
  passwordHash: text("password_hash").notNull(),
  iterations: integer("iterations").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  lastLoginAt: integer("last_login_at", { mode: "timestamp_ms" }).notNull(),
});

export const sessions = sqliteTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  accountId: text("account_id").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

// ── Stufe 15: Echte Online-Systeme über Server-Aktionen ───────────────────
// Alles hier ist echt (andere Accounts sehen es), aber asynchron: Es gibt
// noch keine Echtzeit-Synchronisierung der Spielwelt (Dedicated Server).

/** Anwesenheit: Herzschlag des Clients, solange gespielt wird. */
export const presence = sqliteTable("presence", {
  accountId: text("account_id").primaryKey(),
  charName: text("char_name").notNull().default(""),
  level: integer("level").notNull().default(1),
  zone: text("zone").notNull().default(""),
  // Stufe 16: Weltposition + Blickrichtung + Aussehen, damit andere Spieler
  // in der Welt sichtbar sind (Abruf alle paar Sekunden, Interpolation im
  // Client; kein autoritativer Echtzeit-Server).
  x: real("x").notNull().default(0),
  z: real("z").notNull().default(0),
  yaw: real("yaw").notNull().default(0),
  faction: text("faction").notNull().default(""),
  appearance: text("appearance").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

/** Freundschaften zwischen Accounts (Anfrage → angenommen). */
export const friendships = sqliteTable("friendships", {
  id: text("id").primaryKey(),
  requesterId: text("requester_id").notNull(),
  targetId: text("target_id").notNull(),
  status: text("status").notNull().default("pending"), // pending | accepted
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

/** Echte Gilden, von Spielern gegründet (Mitglieder = Accounts). */
export const onlineGuilds = sqliteTable("online_guilds", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameLower: text("name_lower").notNull().unique(),
  emblem: text("emblem").notNull().default("🛡️"),
  color: text("color").notNull().default("#c9a24b"),
  faction: text("faction").notNull().default(""),
  description: text("description").notNull().default(""),
  leaderId: text("leader_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const guildMembers = sqliteTable("guild_members", {
  id: text("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  accountId: text("account_id").notNull().unique(),
  charName: text("char_name").notNull().default(""),
  role: text("role").notNull().default("Mitglied"), // Anführer | Mitglied
  joinedAt: integer("joined_at", { mode: "timestamp_ms" }).notNull(),
});

/** Gruppenfinder-Anmeldungen echter Spieler (laufen nach 2 Std. ab). */
export const groupListings = sqliteTable("group_listings", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  charName: text("char_name").notNull(),
  level: integer("level").notNull().default(1),
  role: text("role").notNull().default("DPS"),
  activity: text("activity").notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
});

/**
 * Markt-Angebote echter Spieler. Der Kauf wechselt den Status atomar
 * (kein Doppelkauf); die Auszahlung an den Verkäufer wird abgeholt.
 */
export const marketListings = sqliteTable("market_listings", {
  id: text("id").primaryKey(),
  sellerId: text("seller_id").notNull(),
  sellerChar: text("seller_char").notNull(),
  itemId: text("item_id").notNull(),
  itemName: text("item_name").notNull(),
  qty: integer("qty").notNull().default(1),
  price: integer("price").notNull(), // Gold pro Stück
  status: text("status").notNull().default("active"), // active | sold | cancelled
  buyerChar: text("buyer_char").notNull().default(""),
  payoutClaimed: integer("payout_claimed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  soldAt: integer("sold_at", { mode: "timestamp_ms" }),
});

/** Echte Chat-Nachrichten (asynchron per Abruf, kein Echtzeit-Chatserver). */
export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  accountId: text("account_id").notNull(),
  charName: text("char_name").notNull(),
  channel: text("channel").notNull(),
  text: text("text").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

// ── Stufe 18: Persönliches Berufshaus – serverseitiger Besitz ─────────────
// Jedes Grundstück existiert genau einmal (plot_id = Primärschlüssel) und
// jeder Account besitzt höchstens eines (owner_id UNIQUE): Doppelbesitz ist
// damit serverseitig ausgeschlossen, nicht nur im Client geprüft.

/** Vergebenes Grundstück mit Berufshaus (Stufe, Zugang, Gestaltung). */
export const craftPlots = sqliteTable("craft_plots", {
  plotId: text("plot_id").primaryKey(),
  ownerId: text("owner_id").notNull().unique(),
  ownerChar: text("owner_char").notNull().default(""),
  profession: text("profession").notNull().default("schmieden"),
  stage: integer("stage").notNull().default(0),
  access: text("access").notNull().default("privat"), // privat | besucher | mitarbeiter
  houseName: text("house_name").notNull().default(""),
  roofColor: text("roof_color").notNull().default("#7a3b2a"),
  bannerColor: text("banner_color").notNull().default("#c9a24b"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

/** Vom Eigentümer vergebene Zugangsrechte (Besucher / Mitarbeiter). */
export const craftPlotAccess = sqliteTable("craft_plot_access", {
  id: text("id").primaryKey(),
  plotId: text("plot_id").notNull(),
  accountId: text("account_id").notNull(),
  charName: text("char_name").notNull().default(""),
  role: text("role").notNull().default("besucher"), // besucher | mitarbeiter
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

/**
 * Verkaufsstand-Angebote eines Berufshauses an echte Spieler. Kauf wechselt
 * den Status atomar; Zutritt (access + Rechte) wird serverseitig geprüft.
 */
export const craftHouseShop = sqliteTable("craft_house_shop", {
  id: text("id").primaryKey(),
  plotId: text("plot_id").notNull(),
  sellerId: text("seller_id").notNull(),
  sellerChar: text("seller_char").notNull(),
  itemId: text("item_id").notNull(),
  itemName: text("item_name").notNull(),
  qty: integer("qty").notNull().default(1),
  price: integer("price").notNull(), // Gold pro Stück
  status: text("status").notNull().default("active"), // active | sold | cancelled
  buyerChar: text("buyer_char").notNull().default(""),
  payoutClaimed: integer("payout_claimed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  soldAt: integer("sold_at", { mode: "timestamp_ms" }),
});

/**
 * Auftragsbrett echter Spieler: Käufer hinterlegt Gold (Client zieht es ab),
 * ein Handwerker liefert die Ware und holt die Auszahlung ab, der Käufer
 * holt die gelieferte Ware ab. Statuswechsel sind atomar.
 */
export const craftOrdersBoard = sqliteTable("craft_orders_board", {
  id: text("id").primaryKey(),
  buyerId: text("buyer_id").notNull(),
  buyerChar: text("buyer_char").notNull(),
  itemId: text("item_id").notNull(),
  itemName: text("item_name").notNull(),
  qty: integer("qty").notNull().default(1),
  pricePer: integer("price_per").notNull(), // hinterlegtes Gold pro Stück
  status: text("status").notNull().default("open"), // open | fulfilled | cancelled
  fulfillerId: text("fulfiller_id").notNull().default(""),
  fulfillerChar: text("fulfiller_char").notNull().default(""),
  payoutClaimed: integer("payout_claimed").notNull().default(0),
  itemsClaimed: integer("items_claimed").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  fulfilledAt: integer("fulfilled_at", { mode: "timestamp_ms" }),
});
