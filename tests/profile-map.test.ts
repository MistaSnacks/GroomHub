import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProfileMap } from "@/components/profile-map";

test("a profile renders a map control without a Google iframe or map request", () => {
  const html = renderToStaticMarkup(createElement(ProfileMap, {
    lat: 47.25,
    lng: -122.44,
    name: "Example Groomer",
    address: "100 Main St",
  }));
  assert.match(html, /Load Google Maps/);
  assert.match(html, /100 Main St/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /<iframe|https:\/\/maps\.google/);
});
