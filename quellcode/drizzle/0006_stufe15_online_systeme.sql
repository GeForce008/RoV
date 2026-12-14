CREATE TABLE presence (
  account_id TEXT PRIMARY KEY,
  char_name TEXT NOT NULL DEFAULT '',
  level INTEGER NOT NULL DEFAULT 1,
  zone TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE friendships (
  id TEXT PRIMARY KEY,
  requester_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE online_guilds (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_lower TEXT NOT NULL UNIQUE,
  emblem TEXT NOT NULL DEFAULT '🛡️',
  color TEXT NOT NULL DEFAULT '#c9a24b',
  faction TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  leader_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE guild_members (
  id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL,
  account_id TEXT NOT NULL UNIQUE,
  char_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'Mitglied',
  joined_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE group_listings (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  char_name TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  role TEXT NOT NULL DEFAULT 'DPS',
  activity TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE market_listings (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL,
  seller_char TEXT NOT NULL,
  item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1,
  price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  buyer_char TEXT NOT NULL DEFAULT '',
  payout_claimed INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  sold_at INTEGER
);
--> statement-breakpoint
CREATE TABLE chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  char_name TEXT NOT NULL,
  channel TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
