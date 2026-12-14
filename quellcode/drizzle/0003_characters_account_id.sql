ALTER TABLE characters ADD COLUMN account_id TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
UPDATE characters SET account_id = COALESCE(json_extract(data, '$.accountId'), '') WHERE account_id = '';
