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
