CREATE TABLE "artist_genres" (
	"artist_id" uuid,
	"genre_id" uuid,
	CONSTRAINT "artist_genres_pkey" PRIMARY KEY("artist_id","genre_id")
);
--> statement-breakpoint
CREATE TABLE "cities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "venues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(255) NOT NULL,
	"city_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "artists" DROP CONSTRAINT "artists_genre_id_genres_id_fkey";--> statement-breakpoint
ALTER TABLE "concerts" ADD COLUMN "venue_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "concerts" DROP COLUMN "city";--> statement-breakpoint
ALTER TABLE "concerts" DROP COLUMN "venue";--> statement-breakpoint
ALTER TABLE "artists" DROP COLUMN "genre_id";--> statement-breakpoint
CREATE INDEX "artist_genres_genre_id_index" ON "artist_genres" ("genre_id");--> statement-breakpoint
ALTER TABLE "artist_genres" ADD CONSTRAINT "artist_genres_artist_id_artists_id_fkey" FOREIGN KEY ("artist_id") REFERENCES "artists"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "artist_genres" ADD CONSTRAINT "artist_genres_genre_id_genres_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "genres"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "concerts" ADD CONSTRAINT "concerts_venue_id_venues_id_fkey" FOREIGN KEY ("venue_id") REFERENCES "venues"("id");--> statement-breakpoint
ALTER TABLE "venues" ADD CONSTRAINT "venues_city_id_cities_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id");