import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * Search engines and AI assistants (ChatGPT, Claude, Perplexity, Gemini,
 * Copilot) are explicitly welcome, so the brand can be cited in AI answers.
 */
export default function robots(): MetadataRoute.Robots {
  const isPreview = process.env.VERCEL_ENV === "preview";
  if (isPreview) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const aiBots = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-User",
    "Claude-SearchBot",
    "PerplexityBot",
    "Perplexity-User",
    "Google-Extended",
    "Applebot-Extended",
    "Bingbot",
    "CCBot",
  ];
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/bag",
          "/wishlist",
          "/search",
          "/retailers/portal",
        ],
      },
      ...aiBots.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: ["/api/", "/bag", "/wishlist", "/retailers/portal"],
      })),
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
