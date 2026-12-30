import type { MetadataRoute } from "next";

// Test site: ask all search engines not to crawl it. Change to allow "/" at launch.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
