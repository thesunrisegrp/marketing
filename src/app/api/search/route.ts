import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import {
  categories,
  collections,
  gems,
  shapes,
  stoneTypes,
} from "@/lib/catalog";
import type { SearchFilters } from "@/lib/search";

/**
 * AI stylist: turns a free-text wish ("something delicate for my mum, she
 * loves green") into catalogue filters plus keywords. The browser then runs
 * the normal smart search with them, so results always come from our real
 * catalogue. Needs ANTHROPIC_API_KEY in the Vercel project settings; without
 * it the route returns 503 and the site falls back to smart search alone.
 */

export const runtime = "nodejs";

const MODEL = "claude-opus-5-5";

const schema = {
  type: "object",
  additionalProperties: false,
  required: [
    "keywords",
    "note",
    "categories",
    "shapes",
    "stoneTypes",
    "gems",
    "metalFamilies",
    "karats",
    "minPrice",
    "maxPrice",
  ],
  properties: {
    keywords: {
      type: "string",
      description:
        "2-6 search words to rank designs: style, mood or collection motif words. Empty if filters say it all.",
    },
    note: {
      type: "string",
      description:
        "One warm sentence (max 30 words) to the shopper saying what you looked for. No prices unless they gave a budget.",
    },
    categories: {
      type: "array",
      items: { type: "string", enum: categories.map((c) => c.id) },
    },
    shapes: {
      type: "array",
      items: { type: "string", enum: shapes.map((s) => s.id) },
    },
    stoneTypes: {
      type: "array",
      items: { type: "string", enum: stoneTypes.map((s) => s.id) },
    },
    gems: {
      type: "array",
      items: { type: "string", enum: gems.map((g) => g.id) },
    },
    metalFamilies: {
      type: "array",
      items: {
        type: "string",
        enum: ["yellow", "rose", "white", "silver", "platinum"],
      },
    },
    karats: { type: "array", items: { type: "integer", enum: [10, 14, 18] } },
    minPrice: { type: "number", description: "USD. 0 when not given." },
    maxPrice: { type: "number", description: "USD. 0 when not given." },
  },
} as const;

const SYSTEM = `You are the search assistant for Aurevane, a third-generation family of jewellers selling handcrafted fine jewellery.
Turn the shopper's message into catalogue filters for our search engine. Only set a filter when the shopper clearly implies it; leave arrays empty otherwise, because every filter narrows the results.
Catalogue facts:
- Categories: ${categories.map((c) => `${c.id} (${c.label})`).join(", ")}.
- Stone types: lab-diamond, natural-diamond, lab-gemstone, natural-gemstone. "Real" or "mined" means natural; "CVD", "HPHT", "man-made" means lab. Most pieces can be made either way, so only set this when the shopper asks for one.
- Gems: ${gems.map((g) => `${g.id} (${g.label}; ${g.aliases.join(", ")})`).join("; ")}.
- Shapes: ${shapes.map((s) => s.id).join(", ")}.
- Metals: 10/14/18KT yellow, rose or white gold; 925 silver; 950 platinum.
- Collections and their motifs (use motif or collection words as keywords when the shopper describes a theme): ${collections.map((c) => `${c.name}: ${c.motifs.slice(0, 3).join("/")}`).join("; ")}.
- Mood words that rank well as keywords: minimal, everyday, vintage, art deco, floral, celestial, royal, bold, romantic, bridal, glamour, nature, heritage, playful.
Convert budgets in other currencies to USD roughly (GBP x1.27, EUR x1.09, AUD x0.66, AED x0.27, INR /84). Map Indian terms: jhumka = earrings (drops), kada = bracelets (bangle/cuff), mangalsutra = pendants. Engagement and wedding rings are in the rings category: keywords "engagement" or "wedding band".
If the message is not about jewellery, return empty filters, empty keywords, and a note inviting them to describe a piece.`;

const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    return false;
  }
  h.n++;
  return h.n > 20;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  if (limited(ip))
    return NextResponse.json(
      { error: "Too many requests, please try again in a minute." },
      { status: 429 },
    );

  let query = "";
  try {
    const body = await req.json();
    query = String(body?.query ?? "")
      .slice(0, 300)
      .trim();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (!query)
    return NextResponse.json({ error: "Empty query" }, { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "AI stylist is not configured." },
      { status: 503 },
    );
  }

  const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } },
      ],
      output_config: {
        effort: "low",
        format: {
          type: "json_schema",
          schema: schema as unknown as Record<string, unknown>,
        },
      },
      messages: [{ role: "user", content: query }],
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json(
        { error: "Could not interpret that request." },
        { status: 422 },
      );
    }
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") throw new Error("No text block");
    const data = JSON.parse(text.text);

    const filters: SearchFilters = {
      categories: data.categories,
      shapes: data.shapes,
      stoneTypes: data.stoneTypes,
      gems: data.gems,
      metalFamilies: data.metalFamilies,
      karats: data.karats,
      minPrice: data.minPrice > 0 ? data.minPrice : undefined,
      maxPrice: data.maxPrice > 0 ? data.maxPrice : undefined,
    };
    return NextResponse.json(
      {
        keywords: String(data.keywords ?? ""),
        note: String(data.note ?? ""),
        filters,
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "The AI stylist is busy, please try again shortly." },
        { status: 429 },
      );
    }
    if (error instanceof Anthropic.APIError) {
      console.error("AI search API error", error.status, error.message);
    } else {
      console.error("AI search failed", error);
    }
    return NextResponse.json(
      { error: "AI stylist unavailable." },
      { status: 502 },
    );
  }
}
