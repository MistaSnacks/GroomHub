import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CaretRight, Scissors, MapPin, Question } from "@phosphor-icons/react/dist/ssr";
import { CityListingsClient } from "@/components/city-listings-client";
import { getListingsByServiceTag, canonicalCitySlug } from "@/lib/supabase/queries";
import {
  SERVICE_TAGS,
  isValidServiceSlug,
  getServiceTag,
  SPECIALTY_TAGS,
} from "@/lib/tags";
import { STATES, stateSlugFromAbbr, buildCityPath, buildSpecialtyPath, buildServiceCityPath, buildServicePath } from "@/lib/geography";
import { servicePageSchema } from "@/lib/schema";
import { getServiceContent } from "@/lib/service-content";
import { BandMaui, serviceMaui } from "@/components/band-maui";
import { WaveDivider } from "@/components/wave-divider";
import { clampDescription, clampTitle, CITY_INDEX_MIN_LISTINGS, SEO_FROZEN_PATHS } from "@/lib/seo-utils";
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
  return SERVICE_TAGS.map((t) => ({ slug: t.slug }));
}

const VERTICAL_META = new Map([
  ["cat-grooming", {
    title: "Cat Groomers Near You in WA & OR",
    description: "Find cat groomers across Washington and Oregon. Compare services and contact details for local groomers who work with cats.",
  }],
  ["mobile-grooming", {
    title: "Mobile Dog Groomers in WA & OR",
    description: "Find mobile dog groomers across Washington and Oregon. Compare services and contact details for groomers who come to your door.",
  }],
]);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = getServiceTag(slug);
  if (!tag) return {};

  const vertical = VERTICAL_META.get(slug);
  const title = clampTitle(vertical?.title ?? `${tag.label} Groomers in the PNW`);
  const description = clampDescription(
    vertical?.description ?? `Browse dog groomers offering ${tag.label.toLowerCase()} across Washington and Oregon. Compare services and contact details on GroomLocal.`,
  );

  return {
    title,
    description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/services/${slug}`,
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

function serviceCityHref(service: string, stateAbbr: string, city: string, count: number): string {
  const state = stateSlugFromAbbr(stateAbbr);
  const dogPath = buildCityPath(state, city);
  if (SEO_FROZEN_PATHS.has(dogPath)) return `${dogPath}?services=${service}`;
  if (VERTICAL_META.has(service) && count >= CITY_INDEX_MIN_LISTINGS) {
    return buildServiceCityPath(service, state, city);
  }
  return dogPath;
}

export default async function ServiceLandingPage({ params }: Props) {
  const { slug } = await params;

  if (!isValidServiceSlug(slug)) notFound();
  const tag = getServiceTag(slug)!;

  const [listings, linkableSlugs] = await Promise.all([getListingsByServiceTag(slug), getLinkableBlogSlugs()]);
  const guideLinks = guideLinksFor({ kind: "service", slug }, linkableSlugs);
  const stateMap = groupByStateAndCity(listings);
  const serviceContent = getServiceContent(slug);

  const schema = servicePageSchema(slug, tag.label, "service", listings, serviceContent?.faqs);

  // Related specialties (first 6)
  const relatedSpecialties = SPECIALTY_TAGS.slice(0, 6);
  const serviceIndex = SERVICE_TAGS.findIndex((service) => service.slug === slug);
  const siblingServices = [1, 2, 3, 4].map((offset) => SERVICE_TAGS[(serviceIndex + offset) % SERVICE_TAGS.length]);

  return (
    <div className="flex flex-col min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
      />

      {/* Hero */}
      <section className="page-band page-band-coral bg-bg py-12 md:py-16 relative overflow-hidden">
        <BandMaui art={serviceMaui(slug)} />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <nav className="flex items-center gap-1.5 text-xs text-brand-accent mb-5 font-semibold tracking-wide">
            <Link href="/" className="hover:text-brand-primary transition-colors">Home</Link>
            <CaretRight weight="bold" className="w-3 h-3 text-text-muted" />
            <Link href="/services" className="hover:text-brand-primary transition-colors">Services</Link>
            <CaretRight weight="bold" className="w-3 h-3 text-text-muted" />
            <span className="text-brand-primary">{tag.label}</span>
          </nav>

          <div className="flex items-center gap-3 mb-3">
            <Scissors weight="fill" className="w-8 h-8 text-brand-secondary" />
            <h1 className="lg:max-w-[min(62rem,calc(100%-9rem))] font-heading text-4xl md:text-5xl font-bold text-brand-primary">
              {tag.label}
              {slug !== "nail-care" && <> <span className="text-brand-secondary">in Washington &amp; Oregon</span></>}
            </h1>
          </div>
          <p className="text-text-muted flex items-center gap-1.5 text-lg">
            <MapPin weight="fill" className="w-5 h-5 text-brand-secondary" />
            {listings.length} groomers across the Pacific Northwest
          </p>
        </div>
      </section>

      {serviceContent && <WaveDivider variant="gentle" fromColor="#FF7E67" toColor="#FDF8F0" />}

      {/* Editorial Content */}
      {serviceContent && (
        <section className="bg-bg pb-10 pt-6">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <p className="text-lg text-text-muted leading-relaxed mb-8">
              {serviceContent.intro}
            </p>

            <div className="space-y-4 text-text-muted leading-relaxed">
              {serviceContent.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
              {guideLinks.map((link) => (
                <GuideLinkSentence key={link.slug} link={link} source="service-guide" className="font-medium" />
              ))}
            </div>

            <div className="mt-8">
              <h2 className="font-heading text-lg font-semibold text-brand-primary mb-3">
                Tips for Pet Owners
              </h2>
              <ul className="space-y-2">
                {serviceContent.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-text-muted leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-secondary shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {serviceContent?.faqs && serviceContent.faqs.length > 0 && (
        <section className="bg-white py-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 mb-6">
              <Question weight="duotone" className="w-6 h-6 text-brand-secondary" />
              <h2 className="font-heading text-2xl font-semibold text-brand-primary">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-4">
              {serviceContent.faqs.map((faq) => (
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
      )}

      <WaveDivider variant="gentle" fromColor={serviceContent?.faqs ? "#FFFFFF" : "#FDF8F0"} toColor="#FDF8F0" />

      {/* State/City Breakdown */}
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full space-y-10">
        {STATES.map(({ abbr, name }) => {
          const cityMap = stateMap.get(abbr);
          if (!cityMap || cityMap.size === 0) return null;
          const cities = [...cityMap.entries()]
            .map(([slug, data]) => ({ slug, ...data }))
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
                    href={serviceCityHref(slug, abbr, city.slug, city.count)}
                    className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 hover:border-brand-secondary/40 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin weight="fill" className="w-4 h-4 text-brand-secondary shrink-0" />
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

      <WaveDivider variant="asymmetric" fromColor="#FDF8F0" toColor="#FFFFFF" />

      {/* All Listings */}
      <section className="bg-white flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 w-full">
          <CityListingsClient
            listings={listings}
            heading={`All ${tag.label} Groomers`}
            preFilterService={slug}
          />
        </div>
      </section>

      <WaveDivider variant="gentle" fromColor="#FFFFFF" toColor="#FDF8F0" />

      {/* Related Specialties */}
      <section className="bg-bg py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-xl font-semibold text-brand-primary mb-4">
            Related Specialties
          </h2>
          <AnimatedSection variant="stagger" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {relatedSpecialties.map((spec) => (
              <AnimatedItem key={spec.slug}>
                <Link
                  href={buildSpecialtyPath(spec.slug)}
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
      </section>

      <section className="bg-bg pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-xl font-semibold text-brand-primary mb-4">Other Grooming Services</h2>
          <div className="flex flex-wrap gap-3">
            {siblingServices.map((service) => (
              <Link key={service.slug} href={buildServicePath(service.slug)} className="rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-brand-primary hover:border-brand-accent/40">
                {service.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WaveDivider variant="footer" fromColor="#FDF8F0" toColor="#4ECDC4" />
    </div>
  );
}
