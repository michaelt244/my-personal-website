import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // The stats page is private and the API is for the page itself: neither belongs in search results.
  return { rules: { userAgent: "*", allow: "/", disallow: ["/stats", "/api/"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
