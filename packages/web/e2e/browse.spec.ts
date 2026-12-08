import { expect, test, type Page } from "@playwright/test";
import { concertCountOf, FIXTURE_ARTISTS, FIXTURE_DAY_COUNT } from "./support/fixture.ts";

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

test("an Artist with no Concerts near the chosen City says so", async ({ page }) => {
  await openBrowsePage(page);

  await page.getByRole("combobox", { name: "Your city" }).selectOption({ label: "Stockholm" });

  await expect(
    page.getByRole("region", { name: inesVarga.name, exact: true }).getByText("No concerts near Stockholm"),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: mothParade.name, exact: true }).getByText(/^No concerts near/),
  ).toBeHidden();
});
