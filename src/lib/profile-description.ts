import { clampDescription } from "@/lib/seo-utils";

export interface ProfileDescriptionInput {
  name: string;
  city: string;
  state: string;
  text: string;
  showsPrices: boolean;
}

/** What the About section shows when a listing has no description. */
export const ABOUT_FALLBACK = "Contact this groomer to confirm services, availability, and pricing.";

export function removeImageFileNames(text: string): string {
  return text.replace(/\b(?:[\w.%~-]+\/)*[\w%~.-]+\.(?:avif|bmp|gif|heic|ico|jpe?g|png|svg|tiff?|webp)(?![\w-]|\.[\w])/gi, "");
}

/** Strip URLs, image refs, markdown artifacts, and excessive whitespace from scraped data. */
export function sanitizeProfileText(text: string): string {
  return removeImageFileNames(text
    .replace(/\(?\bhttps?:\/\/[^\s)]+\)?/gi, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]*)\]\(.*?\)/g, "$1"))
    .replace(/[#*_~`]+/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function profileMetaDescription({ name, city, state, text, showsPrices }: ProfileDescriptionInput): string {
  const rawDesc = sanitizeProfileText(text);
  // Every profile shows its location; only some show prices. Same length either way keeps short text out of the fallback.
  const detail = showsPrices ? "pricing" : "location";
  if (!rawDesc || rawDesc.length < 20) {
    return clampDescription(
      `${name} offers professional dog grooming in ${city}, ${state}. View services, ${detail}, hours, and contact info on GroomLocal.`
    );
  }
  if (rawDesc.length < 120) {
    const sentence = /[.!?]$/.test(rawDesc) ? rawDesc : `${rawDesc}.`;
    let padded = `${sentence} View services, ${detail}, and contact info for ${name} in ${city}, ${state}. Compare on GroomLocal.`;
    if (padded.length < 120) {
      padded = `${name} is a dog groomer in ${city}, ${state}. ${sentence} View services, ${detail}, and hours on GroomLocal.`;
    }
    return clampDescription(padded);
  }
  return clampDescription(rawDesc);
}
