import { MetadataRoute } from "next";

const BASE_URL = "https://thepunhouse.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Product photos for some cards are served from /api/catalog-media; crawlers must reach them.
      allow: ["/", "/api/catalog-media/"],
      disallow: ["/admin/", "/api/", "/cart", "/checkout"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}