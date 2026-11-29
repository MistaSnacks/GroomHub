/**
 * Clamp a page title to stay within the SEO-safe limit.
 * The root layout appends " | GroomLocal" (13 chars), so page-level
 * titles must be <= maxLen (default 47) to keep the full title under 60.
 *
 * Truncates at the last word boundary and appends "..." if needed.
 */
export function clampTitle(title: string, maxLen = 47): string {
  if (title.length <= maxLen) return title;
  const truncTarget = maxLen - 3; // room for "..."
  const lastSpace = title.lastIndexOf(" ", truncTarget);
  if (lastSpace > 10) {
    return title.slice(0, lastSpace) + "...";
  }
  return title.slice(0, truncTarget) + "...";
}

/**
 * Clamp a meta description to the ideal SEO length (120-155 chars).
 *
 * - If already in range, return as-is.
 * - If too long, truncate at the last sentence boundary before max,
 *   or at the last space before max with "..." appended.
 * - If too short, return as-is (caller should provide a better fallback).
 */
export function clampDescription(
  desc: string,
  min = 120,
  max = 155,
): string {
  const trimmed = desc.trim();

  if (trimmed.length >= min && trimmed.length <= max) {
    return trimmed;
  }

  if (trimmed.length > max) {
    // Try to cut at a sentence boundary (. or !) before max
    const sub = trimmed.slice(0, max);
    const lastPeriod = sub.lastIndexOf(". ");
    const lastExcl = sub.lastIndexOf("! ");

    // Also check if the string ends right at a period
    const endsWithSentence = sub.endsWith(".") || sub.endsWith("!");
    if (endsWithSentence && sub.length >= min) {
      return sub;
    }

    const sentenceEnd = Math.max(lastPeriod, lastExcl);
    if (sentenceEnd > 0) {
      const candidate = trimmed.slice(0, sentenceEnd + 1);
      if (candidate.length >= min) {
        return candidate;
      }
    }

    // Fall back to word boundary with ellipsis
    const truncTarget = max - 3; // leave room for "..."
    const lastSpace = trimmed.lastIndexOf(" ", truncTarget);
    if (lastSpace > min) {
      return trimmed.slice(0, lastSpace) + "...";
    }
    return trimmed.slice(0, truncTarget) + "...";
  }

  // Too short - return as-is, caller should build a better string
  return trimmed;
}

/** Index rule shared by dog, cat and mobile city pages: a city page is indexable with 3+ listings. */
export const CITY_INDEX_MIN_LISTINGS = 3;

/**
 * Pages on a Search Console "suspect impressions" hold (SEO harness rule 6, finding P5,
 * run 20261117T012104Z). Template changes leave these pages, their anchors and the links
 * to them exactly as they were. Remove an entry only when the harness clears it.
 */
export const SEO_FROZEN_PATHS: ReadonlySet<string> = new Set(["/dog-grooming/or/portland"]);

/** Shorten the business name first so the title keeps its city and state. */
export function profileTitle(name: string, city: string, state: string, maxLen = 47): string {
  const location = `${city}, ${state}`;
  const suffix = ` | ${location}`;
  const full = `${name}${suffix} Groomer`;
  if (full.length <= maxLen) return full;

  const nameLimit = maxLen - suffix.length;
  if (nameLimit < 1) return location;
  const shortName = nameLimit > 3 ? clampTitle(name, nameLimit) : name.slice(0, nameLimit);
  return `${shortName}${suffix}`;
}
