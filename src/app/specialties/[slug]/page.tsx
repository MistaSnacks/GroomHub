import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CaretRight, PawPrint, MapPin } from "@phosphor-icons/react/dist/ssr";
import { CityListingsClient } from "@/components/city-listings-client";
import { getListingsBySpecialtyTag, canonicalCitySlug } from "@/lib/supabase/queries";
import {
  SPECIALTY_TAGS,
  SERVICE_TAGS,
  isValidSpecialtySlug,
  getSpecialtyTag,
} from "@/lib/tags";
import { STATES, stateSlugFromAbbr, buildCityPath, buildServicePath } from "@/lib/geography";
import { servicePageSchema } from "@/lib/schema";
import { BandMaui, specialtyMaui } from "@/components/band-maui";
import { WaveDivider } from "@/components/wave-divider";
import { clampDescription, clampTitle, SEO_FROZEN_PATHS } from "@/lib/seo-utils";
import { AnimatedSection, AnimatedItem } from "@/components/animated-section";
import { GuideLinkSentence } from "@/components/guide-link";
import { getLinkableBlogSlugs } from "@/lib/blog";
import { guideLinksFor } from "@/lib/internal-links";
import type { NormalizedListing } from "@/lib/types";
import { jsonLd } from "@/lib/json-ld";

export const revalidate = 86400; // daily; saves refresh pages on demand (src/lib/refresh-listing-pages.ts)

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return SPECIALTY_TAGS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = getSpecialtyTag(slug);
  if (!tag) return {};

  // Shorter suffix to fit long specialty labels (e.g. "Skin Sensitive / Allergy")
  const fullTitle = `${tag.label} Groomers | PNW Specialists`;
  const shortTitle = `${tag.label} Groomers in the PNW`;
  const title = fullTitle.length <= 47
    ? fullTitle
    : shortTitle.length <= 47
      ? shortTitle
      : clampTitle(shortTitle);
  const description = clampDescription(
    `Find groomers specializing in ${tag.label.toLowerCase()} across Washington and Oregon. Compare services and contact details on GroomLocal.`,
  );

  return {
    title,
    description,
    alternates: { canonical: `/specialties/${slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/specialties/${slug}`,
      siteName: "GroomLocal",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${tag.label} groomers` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}

function groupByStateAndCity(listings: NormalizedListing[]) {
  const stateMap = new Map<string, Map<string, { name: string; count: number }>>();

  for (const l of listings) {
    if (!l.city || l.city === "Unknown") continue;
    if (!stateMap.has(l.state)) stateMap.set(l.state, new Map());
    const cityMap = stateMap.get(l.state)!;
    const citySlug = canonicalCitySlug(l.city_slug);
    const existing = cityMap.get(citySlug);
    if (existing) {
      existing.count++;
    } else {
      cityMap.set(citySlug, { name: l.city, count: 1 });
    }
  }

  return stateMap;
}

function specialtyCityHref(specialty: string, stateAbbr: string, city: string): string {
  const path = buildCityPath(stateSlugFromAbbr(stateAbbr), city);
  return SEO_FROZEN_PATHS.has(path) ? `${path}?specialties=${specialty}` : path;
}

export default async function SpecialtyLandingPage({ params }: Props) {
  const { slug } = await params;

  if (!isValidSpecialtySlug(slug)) notFound();
  const tag = getSpecialtyTag(slug)!;

  const [listings, linkableSlugs] = await Promise.all([getListingsBySpecialtyTag(slug), getLinkableBlogSlugs()]);
  const guideLinks = guideLinksFor({ kind: "specialty", slug }, linkableSlugs);
  const stateMap = groupByStateAndCity(listings);

  const schema = servicePageSchema(slug, tag.label, "specialty", listings);

  const specialtyIndex = SPECIALTY_TAGS.findIndex((specialty) => specialty.slug === slug);
  const relatedServices = Array.from({ length: 6 }, (_, offset) => SERVICE_TAGS[(specialtyIndex * 6 + offset) % SERVICE_TAGS.length]);
  // Other specialties (exclude current)
  const otherSpecialties = SPECIALTY_TAGS.filter((s) => s.slug !== slug).slice(0, 6);

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
      />

      {/* Hero */}
      <section className="page-band page-band-coral bg-bg py-12 md:py-16 relative overflow-hidden">
        <BandMaui art={specialtyMaui(slug)} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <nav className="flex items-center gap-1.5 text-xs text-brand-accent mb-5 font-semibold tracking-wide">
            <Link href="/" className="hover:text-brand-primary transition-colors">Home</Link>
            <CaretRight weight="bold" className="w-3 h-3 text-text-muted" />
            <Link href="/specialties" className="hover:text-brand-primary transition-colors">Specialties</Link>
            <CaretRight weight="bold" className="w-3 h-3 text-text-muted" />
            <span className="text-brand-primary">{tag.label}</span>
          </nav>

          <div className="flex items-center gap-3 mb-3">
            <PawPrint weight="fill" className="w-8 h-8 text-brand-secondary" />
            <h1 className="lg:max-w-[min(62rem,calc(100%-9rem))] font-heading text-4xl md:text-5xl font-bold text-brand-primary">
              {tag.label}: <span className="text-brand-secondary">Groomers in Washington &amp; Oregon</span>
            </h1>
          </div>
          <p className="text-text-muted flex items-center gap-1.5 text-lg">
            <MapPin weight="fill" className="w-5 h-5 text-brand-secondary" />
            {listings.length} specialist groomers across the Pacific Northwest
          </p>
          {guideLinks.map((link) => (
            <GuideLinkSentence key={link.slug} link={link} source="specialty-guide" className="mt-4 max-w-3xl text-text-muted leading-relaxed" />
          ))}
        </div>
      </section>

      <WaveDivider variant="gentle" fromColor="#FDF8F0" toColor="#FDF8F0" />

      {/* State/City Breakdown */}
      {listings.length > 0 && (
        <section className="bg-bg py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full space-y-10">
          {STATES.map(({ abbr, name }) => {
            const cityMap = stateMap.get(abbr);
            if (!cityMap || cityMap.size === 0) return null;
            const cities = [...cityMap.entries()]
              .map(([citySlug, data]) => ({ slug: citySlug, ...data }))
              .sort((a, b) => b.count - a.count);

            return (
              <div key={abbr}>
                <h2 className="font-heading text-xl font-semibold text-brand-primary mb-4">
                  {name} · {cities.reduce((sum, c) => sum + c.count, 0)} groomers
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {cities.map((city) => (
                    <Link
                      key={city.slug}
                      href={specialtyCityHref(slug, abbr, city.slug)}
                      className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 hover:border-brand-accent/40 hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin weight="fill" className="w-4 h-4 text-brand-accent shrink-0" />
                        <span className="text-sm font-medium text-text group-hover:text-brand-primary transition-colors">
                          {city.name}
                        </span>
                      </div>
                      <span className="text-xs text-text-muted">{city.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
          </div>
        </section>
      )}

      <WaveDivider variant="asymmetric" fromColor="#FDF8F0" toColor="#FFFFFF" />

      {/* All Listings */}
      <section className="bg-white flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 w-full">
          <CityListingsClient
            listings={listings}
            heading={`All ${tag.label} Groomers`}
            preFilterSpecialty={slug}
          />
        </div>
      </section>

      <WaveDivider variant="gentle" fromColor="#FFFFFF" toColor="#FDF8F0" />

      {/* Related Services */}
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h2 className="font-heading text-xl font-semibold text-brand-primary mb-4">
              Popular Services
            </h2>
            <AnimatedSection variant="stagger" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {relatedServices.map((svc) => (
                <AnimatedItem key={svc.slug}>
                  <Link
                    href={buildServicePath(svc.slug)}
                    className="rounded-xl border border-border bg-white px-4 py-3 text-center hover:border-brand-secondary/40 hover:shadow-sm transition-all group block"
                  >
                    <div className="text-sm font-medium text-brand-primary group-hover:text-brand-accent transition-colors">
                      {svc.label}
                    </div>
                  </Link>
                </AnimatedItem>
              ))}
            </AnimatedSection>
          </div>

          <div>
            <h2 className="font-heading text-xl font-semibold text-brand-primary mb-4">
              Other Specialties
            </h2>
            <AnimatedSection variant="stagger" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {otherSpecialties.map((spec) => (
                <AnimatedItem key={spec.slug}>
                  <Link
                    href={`/specialties/${spec.slug}`}
                    className="rounded-xl border border-border bg-white px-4 py-3 text-center hover:border-brand-accent/40 hover:shadow-sm transition-all group block"
                  >
                    <div className="text-sm font-medium text-brand-primary group-hover:text-brand-accent transition-colors">
                      {spec.label}
                    </div>
                  </Link>
                </AnimatedItem>
              ))}
            </AnimatedSection>
          </div>
        </div>
      </section>

      <WaveDivider variant="footer" fromColor="#FDF8F0" toColor="#4ECDC4" />
    </div>
  );
}
