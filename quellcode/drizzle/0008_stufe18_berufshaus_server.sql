CREATE TABLE craft_plots (
  plot_id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL UNIQUE,
  owner_char TEXT NOT NULL DEFAULT '',
  profession TEXT NOT NULL DEFAULT 'schmieden',
  stage INTEGER NOT NULL DEFAULT 0,
  access TEXT NOT NULL DEFAULT 'privat',
  house_name TEXT NOT NULL DEFAULT '',
  roof_color TEXT NOT NULL DEFAULT '#7a3b2a',
  banner_color TEXT NOT NULL DEFAULT '#c9a24b',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE craft_plot_access (
  id TEXT PRIMARY KEY,
  plot_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  char_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'besucher',
  created_at INTEGER NOT NULL,
  UNIQUE (plot_id, account_id)
);
--> statement-breakpoint
CREATE TABLE craft_house_shop (
  id TEXT PRIMARY KEY,
  plot_id TEXT NOT NULL,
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
CREATE TABLE craft_orders_board (
  id TEXT PRIMARY KEY,
  buyer_id TEXT NOT NULL,
  buyer_char TEXT NOT NULL,
  item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1,
  price_per INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  fulfiller_id TEXT NOT NULL DEFAULT '',
  fulfiller_char TEXT NOT NULL DEFAULT '',
  payout_claimed INTEGER NOT NULL DEFAULT 0,
  items_claimed INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  fulfilled_at INTEGER
);
