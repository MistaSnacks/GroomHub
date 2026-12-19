import { CITY_INDEX_MIN_LISTINGS } from "./seo-utils";

/**
 * When a city has no mobile groomer headquartered inside its borders, require at
 * least this many total dog groomers in the city before indexing its metro-served
 * mobile page. Keeps thin suburbs out of the index while unlocking major metro hubs.
 */
export const MOBILE_CITY_MIN_TOTAL_GROOMERS = 5;

export interface MobileCityIndexInput {
  localMobileCount: number;
  visitingMobileCount: number;
  cityTotalGroomers: number;
}

/**
 * Single source of truth for /mobile-grooming/[state]/[city] robots meta,
 * /sitemap.xml inclusion, and city-page cross-links.
 */
export function shouldIndexMobileCity({
  localMobileCount,
  visitingMobileCount,
  cityTotalGroomers,
}: MobileCityIndexInput): boolean {
  if (localMobileCount + visitingMobileCount < CITY_INDEX_MIN_LISTINGS) {
    return false;
  }
  return localMobileCount >= 1 || cityTotalGroomers >= MOBILE_CITY_MIN_TOTAL_GROOMERS;
}
