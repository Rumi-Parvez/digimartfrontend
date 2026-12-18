import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.BETTER_AUTH_URL || "https://digimart.app").trim();
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/products", "/categories", "/creators", "/blog", "/about", "/contact", "/faq"],
      disallow: ["/dashboard", "/cart", "/checkout", "/payment", "/api"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
