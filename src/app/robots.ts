import type { MetadataRoute } from "next";

export const revalidate = 86400; // 24 hours

export default async function robots(): Promise<MetadataRoute.Robots> {
  const ashramaUrl = "https://www.janasevaashrama.org";

  const protectedRoutes = [
    "/admin",
    "/admin/*",
    "/portal",
    "/portal/*",
    "/api/*",
    "/checkout",
    "/receipt/*",
    "/certificate/*",
    "/gift/*",
    "/my-impact",
    "/thank-you",
    "/campaigns/new",
  ];

  const searchAndAiSearchBots = [
    "Googlebot",
    "Bingbot",
    "Applebot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
    "Perplexity-User",
    "DuckAssistBot",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: protectedRoutes,
      },
      {
        userAgent: searchAndAiSearchBots,
        allow: "/",
        disallow: protectedRoutes,
      },
      {
        userAgent: [
          "GPTBot",
          "ClaudeBot",
          "Google-Extended",
          "Applebot-Extended",
          "CCBot",
          "Bytespider",
          "Meta-ExternalAgent",
        ],
        allow: "/",
        disallow: protectedRoutes,
      },
    ],
    sitemap: [`${ashramaUrl}/sitemap.xml`],
  };
}
