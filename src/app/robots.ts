import type { MetadataRoute } from "next";

const BASE_URL = "https://groomlocal.com";
const PRIVATE_PATHS = ["/api/", "/claim/", "/dashboard/", "/login", "/signup", "/admin/"];
const AI_CRAWLERS = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ["*", ...AI_CRAWLERS].map((userAgent) => ({ userAgent, allow: "/", disallow: PRIVATE_PATHS })),
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
