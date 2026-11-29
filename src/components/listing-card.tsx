import { listingPriceLabel } from "@/lib/listing-price";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowRight, CheckCircle, ImageSquare } from "@phosphor-icons/react/dist/ssr";
import { BadgePill } from "./badge-pill";
import { ListingImage } from "./listing-image";
import { SeoUnfrozen } from "./seo-unfrozen";
import { getServiceLabel, getSpecialtyLabel } from "@/lib/tags";
import { isUsableListingImage } from "@/lib/images";
import type { BusinessListing, ListingCardData, NormalizedListing } from "@/lib/types";
import { TrackedWebsiteLink } from "./tracked-website-link";
import { isSponsored } from "@/lib/listing-rules";

type CardListing = BusinessListing | NormalizedListing | ListingCardData;

interface ListingCardProps {
  listing: CardListing;
  index?: number;
  compact?: boolean;
  variant?: "vertical" | "horizontal";
  /** Block name for `data-link-src` on the profile link (horizontal variant). */
  linkSrc?: string;
}

function isNormalized(listing: CardListing): listing is NormalizedListing | ListingCardData {
  return "service_tags" in listing;
}

function listingBlurb(listing: CardListing): string {
  if (listing.short_description) return listing.short_description;
  if ("description" in listing) return listing.description;
  return "";
}

export function ListingCard({ listing, index = 0, compact = false, variant = "vertical", linkSrc }: ListingCardProps) {
  const normalized = isNormalized(listing);
  const listedTags = normalized ? listing.listed_service_tags ?? [] : [];
  const serviceTags = listedTags.slice(0, 4);
  const specialtyTags = normalized ? listing.specialty_tags.slice(0, 3) : [];

  const firstImage = listing.images && listing.images.length > 0 ? listing.images[0] : "";
  const hasImage = isUsableListingImage(firstImage);

  if (variant === "horizontal") {
    return <HorizontalCard listing={listing} normalized={normalized} serviceTags={serviceTags} specialtyTags={specialtyTags} hasImage={hasImage} index={index} linkSrc={linkSrc} />;
  }

  // Paid placement is disclosed with a "Sponsored" label. Badges are never derived from payment.
  const sponsored = isSponsored(listing);
  const displayBadges = listing.badges || [];

  // Vertical variant (existing behavior)
  const rotations = ['rotate-1', '-rotate-1', 'rotate-1', '-rotate-1', 'rotate-1', '-rotate-1'];
  const rotationClass = rotations[index % rotations.length];

  return (
    <article
      className={`bg-white rounded-xl relative group cursor-pointer animate-fade-slide-up paper-shadow hover:-translate-y-1 transition-transform duration-300 ${rotationClass} hover:rotate-0 z-10 hover:z-20`}
      style={{ animationDelay: `${index * 150}ms` }}
    >
      <div className="washi-tape absolute -top-3 left-1/2 transform -translate-x-1/2 z-30"></div>

      <div className="rounded-xl overflow-hidden flex flex-col h-full border-t-[6px] border border-border border-t-brand-accent">

        {/* Image or placeholder */}
        <div className="relative">
          {hasImage ? (
            <ListingImage src={listing.images[0]} alt={listing.name} compact={compact} />
          ) : (
            <div className={`relative w-full flex flex-col items-center justify-center bg-gradient-to-br from-surface to-brand-secondary/5 border-b border-border/50 ${compact ? 'aspect-[4/3]' : 'aspect-[3/2]'}`}>
              <ImageSquare weight="duotone" className="w-12 h-12 text-text-muted/25 mb-2" />
              <span className="text-xs font-medium text-text-muted/40">Photo coming soon</span>
            </div>
          )}
          {listing.logo_url && (
            <div className="absolute top-2 left-2 z-10 w-9 h-9 rounded-lg overflow-hidden border-2 border-white shadow-sm bg-white">
              <Image src={listing.logo_url} alt="" fill className="object-cover" sizes="36px" />
            </div>
          )}
        </div>

        <div className={compact ? "p-4" : "p-5"}>
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1 min-w-0">
              <h3 className={`font-heading font-semibold text-lg text-brand-primary leading-tight mb-1 ${compact ? "line-clamp-2" : "truncate"}`}>
                {listing.name}
              </h3>
              <div className="flex items-center gap-1.5 text-text-muted text-xs">
                <MapPin weight="fill" className="w-3 h-3 shrink-0 text-brand-secondary" />
                <span className="truncate">{listing.city}, {listing.state}</span>
              </div>
            </div>
            <div className="shrink-0 text-right">
              {(listing.price_min || listing.price_max) && listing.price_min > 0 ? (
                <div className="text-sm font-semibold text-text">{listingPriceLabel(listing)}</div>
              ) : (
                <div className="text-sm font-semibold text-text">{/^\${1,4}$/.test(listing.price_range || "") ? listing.price_range : "Ask for a quote"}</div>
              )}
              {listing.owner_id && (
                <div className="flex items-center gap-0.5 text-brand-accent-ink text-xs mt-0.5 justify-end">
                  <CheckCircle weight="fill" className="w-3 h-3" />
                  <span>Owner confirmed</span>
                </div>
              )}
            </div>
          </div>

          {/* Badges */}
          {sponsored && (
            <div className="mb-2"><span className="inline-flex items-center rounded-full border border-border bg-bg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">Sponsored</span></div>
          )}
          {displayBadges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {displayBadges.map((badge) => (
                <BadgePill key={badge} badge={badge} />
              ))}
            </div>
          )}

          {/* Service tags */}
          {normalized && serviceTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {serviceTags.map((slug) => (
                <span
                  key={slug}
                  className="text-xs px-2 py-0.5 rounded-full bg-brand-accent/10 text-brand-accent-ink border border-brand-accent/20 font-medium"
                >
                  {getServiceLabel(slug)}
                </span>
              ))}
              {listedTags.length > 4 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-surface text-text-muted">
                  +{listedTags.length - 4} more
                </span>
              )}
            </div>
          )}

          {/* Specialty tags */}
          {normalized && specialtyTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {specialtyTags.map((slug) => (
                <span
                  key={slug}
                  className="text-xs px-2 py-0.5 rounded-full bg-brand-secondary/10 text-brand-secondary border border-brand-secondary/20 font-medium"
                >
                  {getSpecialtyLabel(slug)}
                </span>
              ))}
            </div>
          )}

          {/* Raw services fallback */}
          {!normalized && "services" in listing && listing.services.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {listing.services.slice(0, 4).map((service) => (
                <span
                  key={service}
                  className="text-xs px-2 py-0.5 rounded-full bg-surface text-text-muted border border-border"
                >
                  {service}
                </span>
              ))}
              {listing.services.length > 4 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-surface text-text-muted">
                  +{listing.services.length - 4} more
                </span>
              )}
            </div>
          )}

          {/* Description */}
          <p className="text-sm text-text-muted leading-relaxed mb-4 line-clamp-2">
            {listingBlurb(listing)}
          </p>

          {/* Actions */}
          <div className="flex gap-2 mt-auto pt-1">
            <Link
              href={`/groomer/${listing.slug}`}
              className="flex flex-1 items-center justify-center border border-brand-primary/25 text-brand-primary hover:bg-brand-primary hover:text-white text-xs font-medium rounded-xl transition-all h-9"
            >
              View<SeoUnfrozen><span className="sr-only"> {listing.name}</span></SeoUnfrozen> Profile
              <ArrowRight weight="bold" className="w-3 h-3 ml-1" />
            </Link>
            {listing.website && (
              <TrackedWebsiteLink
                href={listing.website}
                listingId={listing.id}
                className="flex flex-1 items-center justify-center cta-gradient text-brand-primary font-semibold text-xs rounded-xl hover:opacity-90 border-0 h-9"
              >
                Visit Website
              </TrackedWebsiteLink>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ─── Horizontal Card ────────────────────────────────────── */
function HorizontalCard({
  listing,
  normalized,
  serviceTags,
  specialtyTags,
  hasImage,
  index,
  linkSrc,
}: {
  listing: CardListing;
  normalized: boolean;
  serviceTags: string[];
  specialtyTags: string[];
  hasImage: boolean;
  index: number;
  linkSrc?: string;
}) {
  return (
    <article
      className="relative bg-white rounded-xl border border-border group hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-brand-accent transition-all animate-fade-slide-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex flex-col sm:flex-row h-full">
        {/* Image */}
        <div className="sm:w-40 md:w-48 shrink-0 relative">
          {hasImage ? (
            <div className="relative w-full h-40 sm:h-full overflow-hidden rounded-t-xl sm:rounded-t-none sm:rounded-l-xl">
              <ListingImage src={listing.images[0]} alt={listing.name} compact fill />
            </div>
          ) : (
            <div className="relative w-full h-40 sm:h-full flex flex-col items-center justify-center bg-gradient-to-br from-surface to-brand-secondary/5 rounded-t-xl sm:rounded-t-none sm:rounded-l-xl">
              <ImageSquare weight="duotone" className="w-10 h-10 text-text-muted/25 mb-1" />
              <span className="text-xs font-medium text-text-muted/40">Photo coming soon</span>
            </div>
          )}
          {listing.logo_url && (
            <div className="pointer-events-none absolute top-2 left-2 z-10 w-8 h-8 rounded-lg overflow-hidden border-2 border-white shadow-sm bg-white">
              <Image src={listing.logo_url} alt="" fill className="object-cover" sizes="32px" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-4 md:p-5 flex flex-col min-w-0">
          {/* Name + badges */}
          <div className="mb-1">
            <h3 className="font-heading font-semibold text-base text-brand-primary leading-tight truncate group-hover:text-brand-accent-ink transition-colors mb-1">
              <Link href={`/groomer/${listing.slug}`} data-link-src={linkSrc} className="after:absolute after:inset-0">
                {listing.name}
              </Link>
            </h3>

            {(listing.owner_id || isSponsored(listing) || (listing.badges && listing.badges.length > 0)) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {isSponsored(listing) && (<span className="inline-flex items-center rounded-full border border-border bg-bg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">Sponsored</span>)}
                {listing.owner_id && (
                  <span className="inline-flex items-center gap-0.5 text-brand-accent-ink text-xs font-medium">
                    <CheckCircle weight="fill" className="w-3.5 h-3.5" />
                    Owner confirmed
                  </span>
                )}
                {(listing.badges || []).map((badge) => <BadgePill key={badge} badge={badge} />)}
              </div>
            )}
          </div>

          {/* Location + price */}
          <div className="flex items-center gap-3 mb-2 text-xs text-text-muted">
            <div className="flex items-center gap-1">
              <MapPin weight="fill" className="w-3 h-3 text-brand-secondary" />
              <span>{listing.city}, {listing.state}</span>
            </div>
            {(listing.price_min > 0) && (
              <span className="text-xs font-semibold text-text">
                {listingPriceLabel(listing)}
              </span>
            )}
          </div>

          {/* Waitlist status */}
          {listing.waitlist_status === "immediate" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-green-700 bg-green-50 border border-green-200 rounded-full px-2 py-0.5 mb-2">
              Accepting clients
            </span>
          )}
          {listing.waitlist_status === "closed" && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-full px-2 py-0.5 mb-2">
              Waitlist closed
            </span>
          )}

          {/* Tags */}
          {(serviceTags.length > 0 || specialtyTags.length > 0) && normalized && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {serviceTags.map((slug) => (
                <span key={slug} className="text-xs px-2 py-0.5 rounded-full bg-brand-accent/10 text-brand-accent-ink border border-brand-accent/20 font-medium">
                  {getServiceLabel(slug)}
                </span>
              ))}
              {specialtyTags.map((slug) => (
                <span key={slug} className="text-xs px-2 py-0.5 rounded-full bg-brand-secondary/10 text-brand-secondary border border-brand-secondary/20 font-medium">
                  {getSpecialtyLabel(slug)}
                </span>
              ))}
            </div>
          )}

          {/* Raw services fallback */}
          {!normalized && "services" in listing && listing.services.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {listing.services.slice(0, 4).map((service) => (
                <span key={service} className="text-xs px-2 py-0.5 rounded-full bg-surface text-text-muted border border-border">
                  {service}
                </span>
              ))}
            </div>
          )}

          {/* CTA link */}
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-accent-ink group-hover:text-brand-accent-ink mt-auto pt-1">
            View profile
            <ArrowRight weight="bold" className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </article>
  );
}
