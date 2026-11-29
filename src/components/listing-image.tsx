"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SEO_FROZEN_PATHS } from "@/lib/seo-utils";
import { ImageSquare } from "@phosphor-icons/react/dist/ssr";

interface ListingImageProps {
  src: string;
  alt: string;
  compact?: boolean;
  fill?: boolean;
}

function ensureHttps(url: string): string {
  if (url.startsWith("http://")) return url.replace("http://", "https://");
  return url;
}

export function isOptimizableListingImage(source: string): boolean {
  try {
    const url = new URL(source);
    if (url.protocol !== "https:" || url.port || url.username || url.password) return false;
    return (
      (url.hostname === "afnkgwbajztnfkpijtcl.supabase.co" && url.pathname.startsWith("/storage/v1/object/public/")) ||
      (url.hostname === "media.snackboxcms.com" && url.pathname.startsWith("/groomlocal/"))
    );
  } catch {
    return false;
  }
}

export function ListingImage({ src, alt, compact = false, fill = false }: ListingImageProps) {
  const [failed, setFailed] = useState(false);
  const frozen = SEO_FROZEN_PATHS.has(usePathname());

  const heightClass = fill ? "h-full" : compact ? "aspect-[4/3]" : "aspect-[3/2]";
  const safeSrc = ensureHttps(src);
  const sizes = fill
    ? "(min-width: 640px) 240px, calc(100vw - 32px)"
    : compact
      ? "(min-width: 1280px) 300px, (min-width: 768px) 50vw, calc(100vw - 32px)"
      : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, calc(100vw - 32px)";
  const imageClass = "object-cover object-center group-hover:scale-105 transition-transform duration-500";

  if (failed) {
    return (
      <div className={`relative w-full flex flex-col items-center justify-center bg-gradient-to-br from-surface to-brand-secondary/5 border-b border-border/50 ${heightClass}`}>
        <ImageSquare weight="duotone" className="w-12 h-12 text-text-muted/25 mb-2" />
        <span className="text-xs font-medium text-text-muted/40">Photo coming soon</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-surface ${fill ? "" : "border-b border-border/50"} ${heightClass}`}>
      {!frozen && isOptimizableListingImage(safeSrc) ? (
        <Image src={safeSrc} alt={alt} fill sizes={sizes} className={imageClass} onError={() => setFailed(true)} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={safeSrc}
          alt={alt}
          width={frozen ? undefined : compact || fill ? 400 : 600}
          height={frozen ? undefined : compact || fill ? 300 : 400}
          className={`w-full h-full ${imageClass}`}
          loading="lazy"
          decoding={frozen ? undefined : "async"}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
