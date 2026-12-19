import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ensureCanonicalCityRoute } from "@/lib/city-route";
import { CaretRight, MapPin, Van, Question } from "@phosphor-icons/react/dist/ssr";
import { CityListingsClient } from "@/components/city-listings-client";
import { getListingsByServiceTag, getCitiesByState, getCityBySlug, getFeaturedByCity, getMobileGroomersVisitingCity } from "@/lib/supabase/queries";
import { stateAbbrFromSlug, getNearbyCities, buildServiceCityPath, buildCityPath, isValidStateSlug } from "@/lib/geography";
import { getMetroNeighbors, getMetroNeighborSlugs, getMetroClusterForCity } from "@/lib/metro-clusters";
import { buildMobileGroomingFaqs } from "@/lib/city-faqs";
import { getEnrichedCityContent } from "@/lib/city-content";
import { serviceCityPageSchema } from "@/lib/schema";
import { FeaturedSection } from "@/components/featured-section";
import { VisitingMobileGroomers } from "@/components/visiting-mobile-groomers";
import { WaveDivider } from "@/components/wave-divider";
import { CityStatsBlock } from "@/components/city-stats-block";
import { clampDescription, clampTitle } from "@/lib/seo-utils";
import { shouldIndexMobileCity } from "@/lib/mobile-city-indexing";
import { CityPricingSection } from "@/components/city-pricing-section";
import { getCityPricingBreakdown } from "@/lib/city-pricing";
import { jsonLd } from "@/lib/json-ld";
import { getLinkableBlogSlugs } from "@/lib/blog";
import { guideLinksFor } from "@/lib/internal-links";
import { GuideLinkSentence } from "@/components/guide-link";

export const revalidate = 86400; // daily; saves refresh pages on demand (src/lib/refresh-listing-pages.ts)

export async function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ state: string; city: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const raw = await params;
  const { state, city } = ensureCanonicalCityRoute("/mobile-grooming", raw.state, raw.city);
  if (!isValidStateSlug(state)) notFound();

  const stateAbbr = stateAbbrFromSlug(state);
  const [cityData, listings, visiting] = await Promise.all([
    getCityBySlug(city, stateAbbr),
    getListingsByServiceTag("mobile-grooming", city, stateAbbr),
    getMobileGroomersVisitingCity(city, stateAbbr),
  ]);
  if (!cityData && !getEnrichedCityContent(stateAbbr, city)) notFound();

  const cityName = cityData?.name ?? city.charAt(0).toUpperCase() + city.slice(1);
  const ogImage = `/api/og/city?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}&service=mobile`;
  const title = clampTitle(`Mobile Groomers in ${cityName}, ${stateAbbr}`);
  const hasAnyMobile = listings.length + visiting.length > 0;
  const description = clampDescription(
    hasAnyMobile
      ? `Find mobile dog groomers serving ${cityName}, ${stateAbbr}. At-home grooming with equipped vans and no salon wait. Compare prices on GroomLocal.`
      : `Find mobile dog groomers in ${cityName}, ${stateAbbr}. Browse local dog grooming options on GroomLocal.`,
  );
  const shouldIndex = shouldIndexMobileCity({
    localMobileCount: listings.length,
    visitingMobileCount: visiting.length,
    cityTotalGroomers: cityData?.groomer_count ?? 0,
  });

  return {
    title,
    description,
    robots: shouldIndex ? undefined : { index: false, follow: true },
    alternates: { canonical: `/mobile-grooming/${state}/${city}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/mobile-grooming/${state}/${city}`,
      siteName: "GroomLocal",
      images: [{ url: ogImage, width: 1200, height: 630, alt: `Mobile groomers in ${cityName}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function MobileGroomingCityPage({ params }: Props) {
  const raw = await params;
  const { state, city } = ensureCanonicalCityRoute("/mobile-grooming", raw.state, raw.city);
  if (!isValidStateSlug(state)) notFound();
  const stateAbbr = stateAbbrFromSlug(state);

  const [listings, cityData, relatedCities, featuredListings, visiting, linkableSlugs] = await Promise.all([
    getListingsByServiceTag("mobile-grooming", city, stateAbbr),
    getCityBySlug(city, stateAbbr),
    getCitiesByState(stateAbbr),
    getFeaturedByCity(city, stateAbbr),
    getMobileGroomersVisitingCity(city, stateAbbr),
    getLinkableBlogSlugs(),
  ]);
  const metroName = getMetroClusterForCity(city, stateAbbr)?.name ?? "";

  if (!cityData && !getEnrichedCityContent(stateAbbr, city)) notFound();

  const cityName = cityData?.name ?? city.charAt(0).toUpperCase() + city.slice(1);
  const nearby = getNearbyCities(city, relatedCities, getMetroNeighborSlugs(city, stateAbbr), 6);
  const allMobileListings = [...listings, ...visiting];
  const totalMobileCount = allMobileListings.length;
  const faqs = buildMobileGroomingFaqs(cityName, stateAbbr, totalMobileCount);
  const hasListings = totalMobileCount > 0;
  const guideLinks = guideLinksFor({ kind: "mobile-city" }, linkableSlugs);
  const countLabel = listings.length > 0 && visiting.length > 0
    ? `${listings.length} local mobile groomer${listings.length === 1 ? "" : "s"} plus ${visiting.length} serving ${metroName}`
    : listings.length > 0
      ? `${listings.length} mobile groomer${listings.length === 1 ? "" : "s"} found`
      : `${visiting.length} mobile groomer${visiting.length === 1 ? "" : "s"} serving ${cityName}${metroName ? ` (${metroName})` : ""}`;

  return (
    <div className="flex flex-col min-h-screen">
      <section className="page-band bg-bg py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-brand-accent mb-5 font-semibold tracking-wide">
            <Link href="/" className="hover:text-brand-primary transition-colors">Home</Link>
            <CaretRight weight="bold" className="w-3 h-3 text-text-muted" />
            <Link href="/services/mobile-grooming" className="hover:text-brand-primary transition-colors">Mobile Grooming</Link>
            <CaretRight weight="bold" className="w-3 h-3 text-text-muted" />
            <span className="text-brand-primary">{cityName}</span>
          </nav>
          <div className="flex items-center gap-3 mb-2">
            <Van weight="duotone" className="w-8 h-8 text-brand-secondary" />
            <h1 className="lg:max-w-[min(62rem,calc(100%-9rem))] font-heading text-3xl md:text-4xl font-semibold text-brand-primary">
              Mobile Groomers in <span className="text-brand-secondary">{cityName}, {stateAbbr}</span>
            </h1>
          </div>
          {hasListings ? (
            <>
              <p className="text-text-muted flex items-center gap-1.5">
                <MapPin weight="fill" className="w-4 h-4 text-brand-secondary" />
                {countLabel}
              </p>
              {guideLinks.map((link) => (
                <GuideLinkSentence key={link.slug} link={link} source="mobile-city-guide" className="mt-2 text-sm text-text-muted leading-relaxed" />
              ))}
              <CityStatsBlock
              pose="mobile"
                groomerCount={totalMobileCount}
                metroCityCount={getMetroNeighbors(city, stateAbbr).length + 1}
                serviceCount={new Set(allMobileListings.flatMap((l) => l.service_tags ?? [])).size}
                lastUpdated={new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              />
            </>
          ) : null}
        </div>
      </section>

      <WaveDivider variant="gentle" fromColor="#FDF8F0" toColor="#FDF8F0" />

      {hasListings ? (
        <>
          <FeaturedSection listings={featuredListings} cityName={cityName} />

          <section className="bg-bg flex-1">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 w-full">
              {listings.length > 0 && (
                <CityListingsClient
                  listings={listings}
                  heading={`Mobile Groomers in ${cityName}`}
                  preFilterService="mobile-grooming"
                />
              )}
              <VisitingMobileGroomers listings={visiting} cityName={cityName} metroName={metroName} />
              {listings.length === 0 && (
                <div className="mt-8 rounded-xl border border-border bg-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <p className="text-sm text-text-muted">
                    Want to compare salon options too? Browse all listed groomers in {cityName}, {stateAbbr}.
                  </p>
                  <Link
                    href={buildCityPath(state, city)}
                    className="text-sm font-semibold text-brand-accent underline hover:text-brand-primary shrink-0"
                  >
                    All dog groomers in {cityName}
                  </Link>
                </div>
              )}
            </div>
          </section>

          <CityPricingSection
            cityName={cityName}
            pricing={getCityPricingBreakdown(cityName, "mobile-grooming", stateAbbr)}
            serviceLabel="Mobile Grooming"
          />

          <section className="bg-white py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2 mb-6">
                <Question weight="duotone" className="w-6 h-6 text-brand-secondary" />
                <h2 className="font-heading text-2xl font-semibold text-brand-primary">
                  Frequently Asked Questions About Mobile Grooming in {cityName}
                </h2>
              </div>
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-xl border border-border bg-bg/50 overflow-hidden"
                  >
                    <summary className="flex items-center justify-between cursor-pointer p-5 text-brand-primary font-medium text-sm hover:bg-bg transition-colors">
                      <span>{faq.question}</span>
                      <CaretRight weight="bold" className="w-4 h-4 text-text-muted group-open:rotate-90 transition-transform" />
                    </summary>
                    <div className="px-5 pb-5 text-sm text-text-muted leading-relaxed">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="bg-bg flex-1">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 w-full text-center">
            <p className="font-heading text-lg text-brand-primary">
              No mobile groomers are {visiting.length > 0 ? "based" : "listed"} in {cityName} yet.
            </p>
            <p className="text-sm text-text-muted mt-2">
              Browse dog groomers in {cityName} instead.
            </p>
            <Link
              href={buildCityPath(state, city)}
              className="inline-flex mt-5 text-sm font-semibold text-brand-accent underline hover:text-brand-primary"
            >
              Dog groomers in {cityName}, {stateAbbr}
            </Link>
            <div className="text-left">
              <VisitingMobileGroomers listings={visiting} cityName={cityName} metroName={metroName} />
            </div>
          </div>
        </section>
      )}

      {nearby.length > 0 && (
        <>
          <WaveDivider variant="gentle" fromColor="#FFFFFF" toColor="#FDF8F0" />
          <section className="bg-bg py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="font-heading text-xl font-semibold text-brand-primary mb-4">
                Mobile Grooming in Nearby Cities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {nearby.map((c) => (
                  <Link
                    key={c.slug}
                    href={buildServiceCityPath("mobile-grooming", state, c.slug)}
                    className="rounded-xl border border-border bg-white px-4 py-3 text-center hover:border-brand-accent/40 hover:shadow-sm transition-all"
                  >
                    <div className="text-sm font-medium text-brand-primary">{c.name}</div>
                    <div className="text-xs text-text-muted">{c.groomer_count} groomers</div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <WaveDivider variant="footer" fromColor={nearby.length > 0 ? "#FDF8F0" : "#FFFFFF"} toColor="#4ECDC4" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            serviceCityPageSchema(
              allMobileListings,
              cityName,
              stateAbbr,
              buildServiceCityPath("mobile-grooming", state, city),
              { name: "Mobile Grooming", path: "/services/mobile-grooming" },
              hasListings ? faqs : undefined,
              `Mobile Groomers in ${cityName}, ${stateAbbr}`
            )
          ),
        }}
      />
    </div>
  );
}
