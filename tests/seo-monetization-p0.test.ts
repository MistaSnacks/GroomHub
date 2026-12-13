import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { localBusinessSchema } from "@/lib/schema";
import { getMetroTier, getCityPricingBreakdown } from "@/lib/city-pricing";
import type { NormalizedListing } from "@/lib/types";
import type { HarvestedPriceSet } from "@/lib/harvested-prices";

function sampleListing(overrides: Partial<NormalizedListing> = {}): NormalizedListing {
  return {
    id: "l-test",
    slug: "sample-salon",
    name: "Sample Salon",
    description: "A friendly neighborhood grooming salon in Tacoma for dogs of every size.",
    short_description: "",
    address: "100 Pacific Ave",
    city: "Tacoma",
    city_slug: "tacoma",
    state: "WA",
    zip: "98402",
    phone: "253-555-0100",
    website: "https://samplesalon.example",
    email: "",
    rating: 0,
    review_count: 0,
    price_range: "",
    price_min: 0,
    price_max: 0,
    transparent_pricing: false,
    services: [],
    specialties: [],
    hours: [],
    images: [],
    badges: [],
    is_featured: false,
    is_paw_verified: false,
    breeds: [],
    service_tags: [],
    specialty_tags: [],
    feature_tags: [],
    listed_service_tags: [],
    price_tag: "",
    ...overrides,
  } as unknown as NormalizedListing;
}

test("localBusinessSchema emits makesOffer from harvested website prices when owner price_min is unset", () => {
  const harvested: HarvestedPriceSet = {
    seenOn: "2026-10-01",
    prices: [
      { service: "nail_trim", from: 18, sourceUrl: "https://samplesalon.example/prices" },
      { service: "full_groom", from: 85, sourceUrl: "https://samplesalon.example/prices" },
    ],
  };
  const s = localBusinessSchema(sampleListing(), harvested) as Record<string, unknown>;
  assert.deepEqual(s.makesOffer, {
    "@type": "Offer",
    priceSpecification: {
      "@type": "PriceSpecification",
      minPrice: 18,
      maxPrice: 85,
      priceCurrency: "USD",
    },
  });
});

test("localBusinessSchema prefers owner price_min over harvested prices", () => {
  const harvested: HarvestedPriceSet = {
    seenOn: "2026-10-01",
    prices: [{ service: "full_groom", from: 85, sourceUrl: "https://samplesalon.example/prices" }],
  };
  const s = localBusinessSchema(sampleListing({ price_min: 70, price_max: 110 }), harvested) as Record<string, unknown>;
  assert.deepEqual(s.makesOffer, {
    "@type": "Offer",
    priceSpecification: {
      "@type": "PriceSpecification",
      minPrice: 70,
      maxPrice: 110,
      priceCurrency: "USD",
    },
  });
});

test("getMetroTier distinguishes Redmond WA from Redmond OR", () => {
  assert.equal(getMetroTier("Redmond", "WA"), "seattle");
  assert.equal(getMetroTier("Redmond", "OR"), "default");
  assert.deepEqual(
    getCityPricingBreakdown("Redmond", "dog-grooming", "OR"),
    getCityPricingBreakdown("Bend", "dog-grooming", "OR"),
  );
  assert.deepEqual(
    getCityPricingBreakdown("Redmond", "dog-grooming", "WA"),
    getCityPricingBreakdown("Seattle", "dog-grooming", "WA"),
  );
});

test("groomer profile tracks hero website, sidebar website, and booking clicks", () => {
  const src = readFileSync("src/app/groomer/[slug]/page.tsx", "utf8");
  assert.doesNotMatch(src, /<a\s+href=\{listing\.website\}/);
  assert.doesNotMatch(src, /<a\s+[^>]*href=\{listing\.booking_url\}/);
  const trackedWebsiteCount = (src.match(/<TrackedWebsiteLink\b/g) ?? []).length;
  assert.equal(trackedWebsiteCount, 3);
});

test("catch-all marketing slug page does not call notFound inside generateMetadata", () => {
  const src = readFileSync("src/app/[slug]/page.tsx", "utf8");
  const metaStart = src.indexOf("export async function generateMetadata");
  const pageStart = src.indexOf("export default async function MarketingPage");
  const metaBody = src.slice(metaStart, pageStart);
  assert.doesNotMatch(metaBody, /\bnotFound\(/);
  assert.match(metaBody, /if \(!copy\) return \{\};/);
});

test("blog article metadata strips duplicate trailing GroomLocal brand suffix and excludes frozen Portland from template CTA", () => {
  const src = readFileSync("src/app/blog/[slug]/page.tsx", "utf8");
  assert.match(src, /replace\(\/\\s\*\\\|\\s\*GroomLocal\\s\*\$\/i/);
  assert.doesNotMatch(src, /\/dog-grooming\/or\/portland/);
});
