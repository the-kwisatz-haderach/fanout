import type { Artist, City, Genre, Venue } from '../concert/model.ts'
import { Timezone } from '../time/day.ts'

/*
 * The one sample catalog: the api seed inserts it into the local database, and web's
 * browser tests serve it from their stub api. Not exported from the package root, so
 * nothing ships it by accident.
 *
 * Cities are real places; every Artist and Venue is invented. Ids are fixed UUIDs, so
 * reseeding keeps them and saved choices on a device still resolve.
 */

const city = (id: string, name: string, timezone: string): City => ({
  id,
  name,
  timezone: Timezone.parse(timezone),
})

export const SAMPLE_CITIES = {
  stockholm: city(
    '789b396e-7c25-4ad6-b7ab-9c8b4df2f7ff',
    'Stockholm',
    'Europe/Stockholm',
  ),
  gothenburg: city(
    'f2518511-f25d-4521-8ff3-e9fca568011a',
    'Gothenburg',
    'Europe/Stockholm',
  ),
  malmo: city(
    'ff2cf955-e160-45bc-8001-6986ee2ce5f1',
    'Malmö',
    'Europe/Stockholm',
  ),
  oslo: city('ddfd6e3d-5ad3-4190-88b2-015fcae57766', 'Oslo', 'Europe/Oslo'),
  copenhagen: city(
    '7fc98140-271a-425a-a305-8afb476ace77',
    'Copenhagen',
    'Europe/Copenhagen',
  ),
  berlin: city(
    '30f81876-4c82-4226-bd48-6afb56fe559b',
    'Berlin',
    'Europe/Berlin',
  ),
  hamburg: city(
    '5053285c-1326-4689-b934-e71f1fb9fb2f',
    'Hamburg',
    'Europe/Berlin',
  ),
  amsterdam: city(
    '65e4669f-a99c-4d97-acd9-b624e8f400ae',
    'Amsterdam',
    'Europe/Amsterdam',
  ),
  london: city(
    '4d52255d-51a5-4b95-9f7d-57df01f25980',
    'London',
    'Europe/London',
  ),
  manchester: city(
    '38c3ee0e-6baa-49db-af29-778583040031',
    'Manchester',
    'Europe/London',
  ),
  newYork: city(
    '01a26856-c944-4146-8cfe-847071d04a7d',
    'New York',
    'America/New_York',
  ),
  losAngeles: city(
    '3f3016c4-6340-47b1-affe-9d3568b99c2f',
    'Los Angeles',
    'America/Los_Angeles',
  ),
} satisfies Record<string, City>

const venue = (id: string, name: string, at: City): Venue => ({
  id,
  name,
  city: at,
})
const c = SAMPLE_CITIES

export const SAMPLE_VENUES: readonly Venue[] = [
  venue('aa29a392-a2a2-45d2-abd7-0b300e7400fc', 'Northgate Hall', c.stockholm),
  venue('f3b6e379-c6a5-41f4-8a40-5d1ecc21563b', 'Södra Lampan', c.stockholm),
  venue(
    '53e8eb4e-c967-4970-aff3-9195733d26e6',
    'The Municipal Assembly Rooms and Former Tram Depot',
    c.stockholm,
  ),
  venue('2bccd86a-6f20-42bc-b355-f322d315c76b', 'Kollektiv', c.gothenburg),
  venue('2532b9ec-43ff-4a95-bc9b-58176685d360', 'Pier 9', c.gothenburg),
  venue('c9b40238-8dd9-4b62-be87-4db9d263780f', 'The Lantern Room', c.malmo),
  venue('d7dde74c-9dc7-4e80-8f1e-d2b0cefbe4b5', 'Lokstallet Bakgård', c.malmo),
  venue(
    'c1f1e90d-2180-477f-8e52-a1151fed17a1',
    'Grünerløkka Sound House',
    c.oslo,
  ),
  venue('4b2a3570-fbb2-4012-9ae6-eec158c0fa60', 'Vester Bunker', c.copenhagen),
  venue('a98bd8c9-d7f0-4cd1-8e7a-a5567de52a59', 'Spree Pumpwerk', c.berlin),
  venue('e8288865-d1c7-4fec-bf32-bee361e6e55a', 'Hinterhof Sieben', c.berlin),
  venue('fe1a8f27-1c76-45b7-b16d-17829c2eb952', 'Dockside Kantine', c.hamburg),
  venue('364bd47b-c5d6-43df-a7d7-28ab9c195d74', 'De Groene Sluis', c.amsterdam),
  venue(
    '6d2c485e-f80c-4ebd-b94a-1edcd69c17f0',
    "The Cartographers' Arms",
    c.london,
  ),
  venue(
    'f3e28eaa-c120-488a-ba55-20e06639f2d6',
    'The Old Bonded Warehouse Upstairs Function Room',
    c.london,
  ),
  venue(
    '8c8f729f-74b7-437e-b0ca-4c3f34013b8e',
    'Ancoats Boiler Room',
    c.manchester,
  ),
  venue('35f96866-56d1-43aa-a8e7-a4340bd8debb', 'Bowery Lamp Works', c.newYork),
  venue(
    'f23a54f0-a280-4a45-bea1-378f5a37f8c9',
    'Gowanus Signal Box',
    c.newYork,
  ),
  venue('6a567e23-bb9d-471a-9384-23dd6a1b8d19', 'Echo Basin', c.losAngeles),
]

const genre = (id: string, name: string): Genre => ({ id, name })

export const SAMPLE_GENRES = {
  postPunk: genre('8c6b201e-cf14-4614-8cc9-d1349b83b002', 'Post-punk'),
  shoegaze: genre('2218e1db-773b-405d-8eb5-80985c0ab56c', 'Shoegaze'),
  indieFolk: genre('88d5fecf-06fb-424c-9074-40b24768875c', 'Indie folk'),
  synthPop: genre('1f478127-0747-43cb-be3a-c6a49daa454f', 'Synth-pop'),
  hardcore: genre('b49f7191-cc5f-4873-9159-fa1a49b13b93', 'Hardcore'),
  dreamPop: genre('28667776-de93-4268-8b32-d980a4523b34', 'Dream pop'),
  garageRock: genre('a7c6ade7-05ef-49ac-9382-82d52e3901c2', 'Garage rock'),
  jazz: genre('33ed2dc6-9e1d-4d4e-9a79-914070b68568', 'Jazz'),
} satisfies Record<string, Genre>

/** An Artist plus how many Concerts the seed generates for it. */
export interface SampleArtistSpec {
  artist: Artist
  /** 1–15. */
  concertCount: number
}

const g = SAMPLE_GENRES
const spec = (
  id: string,
  name: string,
  genres: Genre[],
  concertCount: number,
): SampleArtistSpec => ({ artist: { id, name, genres }, concertCount })

export const SAMPLE_ARTIST_SPECS: readonly SampleArtistSpec[] = [
  spec('456c7b9a-de40-4c83-947c-835c68378b3f', 'Moth Parade', [g.postPunk], 12),
  spec(
    '3332d76f-6c84-405f-b227-ba8de8d7c89d',
    'Holloway Static',
    [g.postPunk, g.hardcore],
    9,
  ),
  spec(
    'c34b9901-ebeb-4f31-bebb-8c185f092d64',
    'Saltglass',
    [g.shoegaze, g.dreamPop],
    7,
  ),
  spec('f5cd1038-f8f8-4480-a8bf-409e0dfa0674', 'Ines Varga', [g.indieFolk], 5),
  spec(
    'b21ca72c-ef06-470b-acb4-e40e59201ec7',
    'Velvet Antenna',
    [g.synthPop],
    15,
  ),
  spec(
    '41536061-6381-4a07-99fd-0b7172a8d41d',
    'The Narrow Sea',
    [g.indieFolk, g.dreamPop],
    4,
  ),
  spec(
    'dca02054-f79e-49d8-bcda-9a453d78ae11',
    'Grey Meridian',
    [g.postPunk],
    6,
  ),
  spec(
    'ce7eca07-6bb2-4a80-852c-c2bc80c0001a',
    'Fern & Fathom',
    [g.indieFolk],
    3,
  ),
  spec('2b2947a7-a799-4d78-89bd-08ee1ec79125', 'Pale Harbour', [g.shoegaze], 8),
  spec(
    '308794cb-f6ab-40ed-90cc-b267cdad3222',
    'Copper Lungs',
    [g.hardcore],
    11,
  ),
  spec('938703a4-a368-4aec-a367-1092bdfdb4ba', 'Silt Choir', [g.dreamPop], 2),
  spec(
    'b0622f1a-6600-4078-8a73-0f1836713007',
    'Neon Psalter',
    [g.synthPop, g.postPunk],
    10,
  ),
  spec(
    '655bf7cc-8747-484a-9d6a-962b952ca794',
    'Ostrich Theory',
    [g.garageRock],
    6,
  ),
  spec(
    '36f172d5-3f46-427e-8be4-e043b278093d',
    'Glasshouse Weather',
    [g.shoegaze],
    13,
  ),
  spec(
    '4c065c2c-a1b1-4278-b743-c6fa5b01b900',
    'Dagny & the Ferrymen',
    [g.indieFolk],
    5,
  ),
  spec(
    '6183afd6-c3e2-4b9b-8cc8-dcb497eb0468',
    'Brutal Tenderness',
    [g.hardcore, g.garageRock],
    9,
  ),
  spec(
    '5c0003a6-6ea3-435c-b777-36a7dfc96683',
    'Kestrel Union',
    [g.postPunk],
    7,
  ),
  spec('6b516ba8-1694-449a-ade8-f9832f231ad5', 'Lowtide Assembly', [g.jazz], 4),
  spec(
    '42751ad9-98c1-487e-906d-89e66ed179de',
    'The Unremarkable Saturdays',
    [g.garageRock],
    8,
  ),
  spec(
    '6ca28d71-4f74-4703-b8af-11eee72851e0',
    'Orbit Café Disaster',
    [g.synthPop],
    6,
  ),
  spec(
    '868ccb10-ce25-453b-8be4-17b7393982af',
    'Hymns for Parking Garages',
    [g.shoegaze, g.postPunk],
    14,
  ),
  spec(
    '449f0da6-30fd-4dfa-92f7-8c5486d31803',
    'Marrow Lantern',
    [g.dreamPop],
    3,
  ),
  spec(
    '6f2e0929-8885-4ac2-baa7-9b61c59950a8',
    'Sunday Antlers',
    [g.indieFolk, g.garageRock],
    10,
  ),
  spec(
    '72bfb522-0a07-470c-ad2e-4c52310fec71',
    'Tin Cathedral',
    [g.postPunk, g.hardcore],
    12,
  ),
  spec(
    'dbe7d0cc-db2d-452e-8b85-c5fc3592528c',
    'Wren Signal',
    [g.synthPop, g.dreamPop],
    5,
  ),
  spec(
    '46703bbf-94f5-45de-b80d-95dcc2a02151',
    'Mopeds of Ruin',
    [g.garageRock, g.hardcore],
    7,
  ),
  spec(
    '5cece96e-e5ed-43ce-a70c-bf8fc3aa501f',
    'And So the Lighthouse Keeper Said Nothing at All',
    [g.indieFolk, g.jazz],
    6,
  ),
  spec(
    '49c82f77-0553-47bb-8915-845bcc3d674f',
    'Västerhavet Kollektiv',
    [g.jazz],
    1,
  ),
  spec(
    '5cde9aff-371f-42ce-92a7-8ea319bdda3f',
    'Polaroid Funeral',
    [g.postPunk, g.shoegaze],
    9,
  ),
  spec(
    '2837134c-6495-4e9a-902f-12e75b527273',
    'Ash & Ampersand',
    [g.dreamPop, g.synthPop],
    15,
  ),
]
