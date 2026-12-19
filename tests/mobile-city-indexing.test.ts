import test from "node:test";
import assert from "node:assert/strict";
import { shouldIndexMobileCity, MOBILE_CITY_MIN_TOTAL_GROOMERS } from "@/lib/mobile-city-indexing";

test("shouldIndexMobileCity indexes major metro cities served by 3+ visiting mobile groomers", () => {
  assert.equal(
    shouldIndexMobileCity({
      localMobileCount: 0,
      visitingMobileCount: 3,
      cityTotalGroomers: MOBILE_CITY_MIN_TOTAL_GROOMERS,
    }),
    true,
  );
  assert.equal(
    shouldIndexMobileCity({ localMobileCount: 0, visitingMobileCount: 5, cityTotalGroomers: 26 }),
    true,
  );
});

test("shouldIndexMobileCity keeps thin suburbs with no local mobile groomer out of the index", () => {
  assert.equal(
    shouldIndexMobileCity({ localMobileCount: 0, visitingMobileCount: 5, cityTotalGroomers: 2 }),
    false,
  );
  assert.equal(
    shouldIndexMobileCity({ localMobileCount: 0, visitingMobileCount: 2, cityTotalGroomers: 40 }),
    false,
  );
});

test("shouldIndexMobileCity indexes smaller cities that have at least one local mobile groomer and 3+ total", () => {
  assert.equal(
    shouldIndexMobileCity({ localMobileCount: 1, visitingMobileCount: 2, cityTotalGroomers: 3 }),
    true,
  );
  assert.equal(
    shouldIndexMobileCity({ localMobileCount: 3, visitingMobileCount: 0, cityTotalGroomers: 16 }),
    true,
  );
});
