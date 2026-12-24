import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.BETTER_AUTH_URL || "https://digimart.app").trim();
  const routes = [
    "",
    "/products",
    "/categories",
    "/creators",
    "/verification",
    "/blog",
    "/become-seller",
    "/about",
    "/features",
    "/contact",
    "/faq",
    "/help",
    "/buyer-guide",
    "/seller-guide",
    "/privacy-policy",
    "/terms",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/products" || route === "/blog" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
