import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AboutContent } from "@/components/about-content";

const metrics = { totalGroomers: 1000, citiesCovered: 200, statesCovered: 2 };

test("the about hero is visible in server HTML and the page explains who runs the directory", () => {
  const html = renderToStaticMarkup(createElement(AboutContent, { metrics }));
  const hero = html.slice(0, html.indexOf("</section>"));
  assert.match(hero, /<h1/);
  assert.doesNotMatch(hero, /opacity:\s*0/);
  assert.match(html, /id="who-runs-groomlocal"/);
  assert.match(html, /Camren McMath/);
  assert.doesNotMatch(html, /\bwe verify\b|verified listings|meets our high standards/i);
});
