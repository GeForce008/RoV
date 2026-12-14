ALTER TABLE presence ADD COLUMN x REAL NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE presence ADD COLUMN z REAL NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE presence ADD COLUMN yaw REAL NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE presence ADD COLUMN faction TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE presence ADD COLUMN appearance TEXT NOT NULL DEFAULT '';
