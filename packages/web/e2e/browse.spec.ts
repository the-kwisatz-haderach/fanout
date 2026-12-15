import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  concertCountOf,
  FIXTURE_ARTISTS,
  FIXTURE_CITIES,
  FIXTURE_DAY_COUNT,
} from "./support/fixture.ts";

const { mothParade, saltglass, inesVarga } = FIXTURE_ARTISTS;

const popularArtistsHeading = (page: Page) =>
  page.getByRole("heading", { name: "Popular right now" });

/** Opens the browse page and waits until it shows results, which happens in the browser. */
async function openBrowsePage(page: Page) {
  await page.goto("/");
  await expect(popularArtistsHeading(page)).toBeVisible();
}

const artistHeading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 2, name, exact: true });

test("shows the Concerts of Popular Artists, grouped by Artist", async ({ page }) => {
  await openBrowsePage(page);

  await expect(page.getByRole("radio", { name: "By artist" })).toBeChecked();

  for (const artist of [mothParade, saltglass, inesVarga]) {
    await expect(artistHeading(page, artist.name)).toBeVisible();
    await expect(
      page.getByRole("region", { name: artist.name, exact: true }).getByRole("listitem"),
    ).toHaveCount(concertCountOf(artist));
  }
});

test("grouping by date shows a heading for each Day with Concerts", async ({ page }) => {
  await openBrowsePage(page);

  // The radio itself is visually hidden; Visitors click its label.
  await page.getByText("By date", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "By date" })).toBeChecked();

  await expect(artistHeading(page, mothParade.name)).toBeHidden();
  // Day headings read like "Fri 4 Dec".
  const dayHeadings = page.getByRole("heading", { level: 2, name: /^[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}$/ });
  await expect(dayHeadings).toHaveCount(FIXTURE_DAY_COUNT);
});

test("choosing an Artist from the top search shows only that Artist", async ({ page }) => {
  await openBrowsePage(page);

  await page.getByRole("combobox", { name: "Search artists, genres or venues" }).fill("Saltglass");
  await page.getByRole("option", { name: new RegExp(saltglass.name) }).click();

  await expect(artistHeading(page, saltglass.name)).toBeVisible();
  await expect(artistHeading(page, mothParade.name)).toBeHidden();
  await expect(artistHeading(page, inesVarga.name)).toBeHidden();
  await expect(popularArtistsHeading(page)).toBeHidden();
});

test("starts with no City, and offers every City from the api", async ({ page }) => {
  await openBrowsePage(page);

  const citySelect = page.getByRole("combobox", { name: "Your city" });
  await expect(citySelect).toHaveValue("");
  await expect(citySelect.getByRole("option", { name: "Any city" })).toBeAttached();
  await expect(citySelect.getByRole("option", { name: "Los Angeles" })).toBeAttached();
  // On phones the filter panel starts collapsed.
  const nearMe = page.getByRole("checkbox", { name: /Only concerts near me/, includeHidden: true });
  await expect(nearMe).not.toBeChecked();
});

const dayHeadings = (page: Page) =>
  page.getByRole("heading", { level: 2, name: /^[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}$/ });

async function showByDate(page: Page) {
  await page.getByText("By date", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "By date" })).toBeChecked();
}

/** Each result section's on-screen box, in page order, found by its heading's name. */
async function sectionBoxes(page: Page, names: readonly string[]) {
  const boxes = [];
  for (const name of names) {
    const box = await page.getByRole("region", { name, exact: true }).boundingBox();
    if (!box) throw new Error(`No section named ${name} on screen`);
    boxes.push(box);
  }
  return boxes;
}

/** Taken top to bottom, each section starts below the one before it ends, at the same left edge. */
function expectStacked(unordered: readonly { x: number; y: number; height: number }[]) {
  const boxes = unordered.toSorted((a, b) => a.y - b.y);
  expect(boxes.length).toBeGreaterThan(1);
  for (const [index, box] of boxes.entries()) {
    const previous = boxes[index - 1];
    if (!previous) continue;
    expect(box.y).toBeGreaterThanOrEqual(previous.y + previous.height);
    expect(box.x).toBeCloseTo(boxes[0]?.x ?? Number.NaN, 0);
  }
}

test("stacks Artist sections one under another, sharing a left edge", async ({ page }) => {
  await openBrowsePage(page);

  expectStacked(await sectionBoxes(page, [mothParade.name, saltglass.name, inesVarga.name]));
});

test("stacks Day sections one under another, sharing a left edge", async ({ page }) => {
  await openBrowsePage(page);
  await showByDate(page);

  await expect(dayHeadings(page)).toHaveCount(FIXTURE_DAY_COUNT);
  expectStacked(await sectionBoxes(page, await dayHeadings(page).allTextContents()));
});

test("on a wide screen the result list is capped at about 72rem and aligned left", async ({
  page,
}) => {
  await page.setViewportSize({ width: 2400, height: 1200 });
  await openBrowsePage(page);

  const heading = await popularArtistsHeading(page).boundingBox();
  for (const box of await sectionBoxes(page, [mothParade.name, saltglass.name, inesVarga.name])) {
    expect(box.width).toBeLessThanOrEqual(72 * 16);
    expect(box.width).toBeGreaterThan(60 * 16);
    expect(box.x).toBeCloseTo(heading?.x ?? Number.NaN, 0);
  }
});

const summaryLine = (page: Page, artistName: string) =>
  page
    .getByRole("region", { name: artistName, exact: true })
    .getByText(/^\d+ concerts? · \d+ cit(y|ies) · /);

test("an Artist's summary line sits on the heading's line when there's room", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openBrowsePage(page);

  const heading = await artistHeading(page, mothParade.name).boundingBox();
  const summary = await summaryLine(page, mothParade.name).boundingBox();
  if (!heading || !summary) throw new Error("Heading or summary line not on screen");
  expect(summary.y).toBeLessThan(heading.y + heading.height);
  expect(summary.y + summary.height).toBeGreaterThan(heading.y);
  expect(summary.x).toBeGreaterThan(heading.x + heading.width);
});

test("an Artist's summary line drops below the heading when there isn't room", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openBrowsePage(page);

  const heading = await artistHeading(page, mothParade.name).boundingBox();
  const summary = await summaryLine(page, mothParade.name).boundingBox();
  if (!heading || !summary) throw new Error("Heading or summary line not on screen");
  expect(summary.y).toBeGreaterThanOrEqual(heading.y + heading.height);
});

test("choosing a City shows only the Concerts in that City", async ({ page }) => {
  await openBrowsePage(page);

  await page.getByRole("combobox", { name: "Your city" }).selectOption({ label: "Stockholm" });

  // The api leaves out Concerts elsewhere, so an Artist with none in the City isn't shown.
  await expect(artistHeading(page, inesVarga.name)).toBeHidden();
  for (const artist of [mothParade, saltglass]) {
    await expect(
      page.getByRole("region", { name: artist.name, exact: true }).getByRole("listitem"),
    ).toHaveCount(concertCountOf(artist, "Stockholm"));
  }
  await expect(page.getByText(/^No concerts near/)).toBeHidden();
});

const concertRowsOf = (page: Page, artistName: string) =>
  page.getByRole("region", { name: artistName, exact: true }).getByRole("listitem");

// Next hands the server a param that appears once as a string, not a list.
test("a City with exactly one Artist shows only that Artist's Concerts in the City", async ({
  page,
}) => {
  const stockholm = FIXTURE_CITIES.stockholm;
  await page.goto(`/?cityId=${stockholm.id}&artistIds=${mothParade.id}`);

  await expect(artistHeading(page, mothParade.name)).toBeVisible();
  await expect(concertRowsOf(page, mothParade.name)).toHaveCount(
    concertCountOf(mothParade, stockholm.name),
  );
  await expect(page.getByRole("combobox", { name: "Your city" })).toHaveValue(stockholm.id);
});

test("a City with exactly one Genre shows only Concerts in the City", async ({ page }) => {
  const stockholm = FIXTURE_CITIES.stockholm;
  const [postPunk] = mothParade.genres;
  if (!postPunk) throw new Error(`${mothParade.name} has no Genre`);
  await page.goto(`/?cityId=${stockholm.id}&genreIds=${postPunk.id}`);

  await expect(artistHeading(page, mothParade.name)).toBeVisible();
  await expect(concertRowsOf(page, mothParade.name)).toHaveCount(
    concertCountOf(mothParade, stockholm.name),
  );
  await expect(artistHeading(page, saltglass.name)).toBeHidden();
});

/** The first Concert row in an Artist's section, and its slots found by their text. */
function firstRowOf(page: Page, artistName: string, cityName: string, venueName: string) {
  const row = page
    .getByRole("region", { name: artistName, exact: true })
    .getByRole("listitem")
    .first();
  return {
    row,
    lead: row.getByText(/^[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}$/),
    city: row.getByText(cityName, { exact: true }),
    venue: row.getByText(venueName, { exact: true }),
    startTime: row.getByText("20:00", { exact: true }),
  };
}

/** Moth Parade's first Concert is at Northgate Hall, Stockholm; Saltglass's at Kollektiv, Gothenburg. */
const mothParadeFirstRow = (page: Page) =>
  firstRowOf(page, mothParade.name, "Stockholm", "Northgate Hall");
const saltglassFirstRow = (page: Page) =>
  firstRowOf(page, saltglass.name, "Gothenburg", "Kollektiv");

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`${locator.toString()} is not on screen`);
  return box;
}

test("with no City chosen, a Concert row still names its Venue", async ({ page }) => {
  await openBrowsePage(page);

  await expect(page.getByRole("combobox", { name: "Your city" })).toHaveValue("");
  await expect(mothParadeFirstRow(page).venue).toBeVisible();
});

test("on a wide screen a Concert's lead, City, Venue and start time share one line", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openBrowsePage(page);

  const { lead, city, venue, startTime } = mothParadeFirstRow(page);
  const boxes = await Promise.all([lead, city, venue, startTime].map(boxOf));
  const bandTop = Math.max(...boxes.map((box) => box.y));
  const bandBottom = Math.min(...boxes.map((box) => box.y + box.height));
  expect(bandTop).toBeLessThan(bandBottom);
  const lefts = boxes.map((box) => box.x);
  expect(lefts).toEqual(lefts.toSorted((a, b) => a - b));
});

test("on a wide screen the City lines up across sections", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openBrowsePage(page);

  const mothParadeCity = await boxOf(mothParadeFirstRow(page).city);
  const saltglassCity = await boxOf(saltglassFirstRow(page).city);
  expect(saltglassCity.y).toBeGreaterThan(mothParadeCity.y);
  expect(saltglassCity.x).toBeCloseTo(mothParadeCity.x, 0);
});

test("on a narrow screen a Concert's City, start time and Venue stack one below another", async ({
  page,
}) => {
  await page.setViewportSize({ width: 412, height: 900 });
  await openBrowsePage(page);

  const { city, startTime, venue } = mothParadeFirstRow(page);
  const [cityBox, startTimeBox, venueBox] = await Promise.all([city, startTime, venue].map(boxOf));
  if (!cityBox || !startTimeBox || !venueBox) throw new Error("A slot is missing");
  expect(startTimeBox.y).toBeGreaterThanOrEqual(cityBox.y + cityBox.height);
  expect(venueBox.y).toBeGreaterThanOrEqual(startTimeBox.y + startTimeBox.height);
});

test("on a small screen a Concert's lead, details and Interested toggle each take their own row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await openBrowsePage(page);

  const { row, lead, city, startTime, venue } = mothParadeFirstRow(page);
  const toggle = row.getByRole("button", { name: new RegExp(`^Interested in ${mothParade.name}`) });
  const [leadBox, cityBox, startTimeBox, venueBox, toggleBox] = await Promise.all(
    [lead, city, startTime, venue, toggle].map(boxOf),
  );
  if (!leadBox || !cityBox || !startTimeBox || !venueBox || !toggleBox) {
    throw new Error("A slot is missing");
  }
  expect(cityBox.y).toBeGreaterThanOrEqual(leadBox.y + leadBox.height);
  expect(cityBox.x).toBeCloseTo(leadBox.x, 0);
  expect(startTimeBox.y).toBeGreaterThanOrEqual(cityBox.y + cityBox.height);
  expect(venueBox.y).toBeGreaterThanOrEqual(startTimeBox.y + startTimeBox.height);
  // The details have the row's width, so Venue fits on one line beside nothing.
  expect(venueBox.height).toBeLessThan(2 * startTimeBox.height);
  expect(toggleBox.y).toBeGreaterThanOrEqual(venueBox.y + venueBox.height);
  expect(toggleBox.x).toBeCloseTo(leadBox.x, 0);
});

test("clicking a row's Venue opens that Concert's page", async ({ page }) => {
  await openBrowsePage(page);

  const { row, venue } = mothParadeFirstRow(page);
  const href = await row.getByRole("link").getAttribute("href");
  expect(href).toMatch(/^\/concerts\/[\w-]+$/);
  await venue.click();

  await expect(page).toHaveURL(new RegExp(`${href ?? "no link"}$`));
  await expect(page.getByRole("heading", { level: 1, name: "Concert" })).toBeVisible();
});

test("a row's link spans the whole line, and the Interested toggle comes after it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openBrowsePage(page);

  const { row, lead, city, venue, startTime } = mothParadeFirstRow(page);
  const link = row.getByRole("link");
  await link.focus();
  await expect(link).toBeFocused();

  // The focus ring outlines the link, so the link's box must hold every slot of the line.
  const linkBox = await boxOf(link);
  for (const slot of await Promise.all([lead, city, venue, startTime].map(boxOf))) {
    expect(slot.x).toBeGreaterThanOrEqual(linkBox.x);
    expect(slot.y).toBeGreaterThanOrEqual(linkBox.y);
    expect(slot.x + slot.width).toBeLessThanOrEqual(linkBox.x + linkBox.width);
    expect(slot.y + slot.height).toBeLessThanOrEqual(linkBox.y + linkBox.height);
  }

  await page.keyboard.press("Tab");
  const toggle = row.getByRole("button", { name: new RegExp(`^Interested in ${mothParade.name}`) });
  await expect(toggle).toBeFocused();
  const toggleBox = await boxOf(toggle);
  expect(toggleBox.x).toBeGreaterThanOrEqual(linkBox.x + linkBox.width);
});

test("on a wide screen the filter panel collapses to a rail, and expands with its filters as they were", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openBrowsePage(page);

  const panel = page.getByRole("complementary", { name: "Filters" });
  const toggle = panel.getByRole("button", { name: /^Filters/ });
  const nearMe = panel.getByRole("checkbox", { name: /Only concerts near me/ });
  const results = page.getByRole("main");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("combobox", { name: "Your city" }).selectOption({ label: "Stockholm" });
  // The filters live in the URL, so a checkbox changes once the page has navigated.
  await nearMe.click();
  await expect(nearMe).toBeChecked();
  const expandedWidth = (await boxOf(results)).width;

  await toggle.click();

  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(/1 filter on/);
  await expect(nearMe).toBeHidden();
  await expect.poll(async () => (await boxOf(results)).width).toBeGreaterThan(expandedWidth + 150);

  // The choice is remembered on this device.
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await toggle.click();

  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(nearMe).toBeVisible();
  await expect(nearMe).toBeChecked();
  await expect.poll(async () => (await boxOf(results)).width).toBeCloseTo(expandedWidth, 0);
});
