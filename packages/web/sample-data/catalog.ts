import { SAMPLE_CITIES } from "@fanout/shared/sample-catalog";

export {
  SAMPLE_ARTIST_SPECS,
  SAMPLE_CITIES,
  SAMPLE_GENRES,
  SAMPLE_VENUES,
} from "@fanout/shared/sample-catalog";

/** The city the page treats as the visitor's until they choose one. Goes away in #42. */
export const DEFAULT_CITY_ID = SAMPLE_CITIES.stockholm.id;
