import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CityPillGrid } from "@/components/city-pill-grid";

const cities = Array.from({ length: 30 }, (_, i) => ({
  slug: `city-${i}`, name: `City ${i}`, state: "WA", state_abbr: "WA", groomer_count: 30 - i,
}));
const base = { cities, stateSlug: "wa", stateAbbr: "WA", stateName: "Washington", cardBg: "", badgeBg: "", totalGroomers: 100, initialLimit: 20 };

test("a state hub grid puts every city link in the server HTML", () => {
  const html = renderToStaticMarkup(createElement(CityPillGrid, { ...base, renderAllLinks: true }));
  for (const c of cities) assert.match(html, new RegExp(`href="/dog-grooming/wa/${c.slug}"`));
  assert.match(html, /Show all 30 cities/);
});

test("without renderAllLinks the first render is unchanged", () => {
  const html = renderToStaticMarkup(createElement(CityPillGrid, base));
  assert.match(html, /href="\/dog-grooming\/wa\/city-19"/);
  assert.doesNotMatch(html, /href="\/dog-grooming\/wa\/city-20"/);
});
