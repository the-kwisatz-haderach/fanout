ALTER TABLE "concerts" RENAME COLUMN "date" TO "starts_at";--> statement-breakpoint
ALTER TABLE "cities" ADD COLUMN "timezone" varchar(64);--> statement-breakpoint
-- Backfill the Cities that exist so far (the seed's). Any other City stays null and
-- makes the NOT NULL below fail, rather than getting a guessed timezone.
UPDATE "cities" SET "timezone" = CASE "name"
	WHEN 'Stockholm' THEN 'Europe/Stockholm'
	WHEN 'Gothenburg' THEN 'Europe/Stockholm'
	WHEN 'Malmö' THEN 'Europe/Stockholm'
	WHEN 'Oslo' THEN 'Europe/Oslo'
	WHEN 'Copenhagen' THEN 'Europe/Copenhagen'
	WHEN 'Berlin' THEN 'Europe/Berlin'
	WHEN 'Hamburg' THEN 'Europe/Berlin'
	WHEN 'Amsterdam' THEN 'Europe/Amsterdam'
	WHEN 'London' THEN 'Europe/London'
	WHEN 'Manchester' THEN 'Europe/London'
END;--> statement-breakpoint
ALTER TABLE "cities" ALTER COLUMN "timezone" SET NOT NULL;
