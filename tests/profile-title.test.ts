import { test } from "node:test";
import assert from "node:assert/strict";
import { profileTitle } from "@/lib/seo-utils";

test("short profile titles retain the full title", () => {
  assert.equal(profileTitle("Ruff", "Lacey", "WA"), "Ruff | Lacey, WA Groomer");
});

test("long titles keep the city and state", () => {
  const title = profileTitle("Totally Mutts Self-Service Dog Wash & Professional Grooming of Vancouver", "Vancouver", "WA");
  assert.ok(title.endsWith(" | Vancouver, WA"), title);
  assert.ok(title.length <= 47, title);
  assert.equal(profileTitle("Hug-a-Bubba's Doggie Daycare", "Portland", "OR"), "Hug-a-Bubba's Doggie Daycare | Portland, OR");
});
