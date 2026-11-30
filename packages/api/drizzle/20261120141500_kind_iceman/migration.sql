CREATE TABLE "artists" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(255) NOT NULL,
	"genre_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "concerts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"artist_id" uuid NOT NULL,
	"added_at" timestamp with time zone NOT NULL,
	"date" timestamp with time zone NOT NULL,
	"city" varchar(255) NOT NULL,
	"venue" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "genres" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(255) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "artists" ADD CONSTRAINT "artists_genre_id_genres_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "genres"("id");--> statement-breakpoint
ALTER TABLE "concerts" ADD CONSTRAINT "concerts_artist_id_artists_id_fkey" FOREIGN KEY ("artist_id") REFERENCES "artists"("id");