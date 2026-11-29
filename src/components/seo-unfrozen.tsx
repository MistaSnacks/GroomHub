"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SEO_FROZEN_PATHS } from "@/lib/seo-utils";

export function SeoUnfrozen({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return SEO_FROZEN_PATHS.has(usePathname()) ? fallback : children;
}
