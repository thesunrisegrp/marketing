# Sunrise Jewels

The website for thesunrisegrp.com: a handcrafted fine-jewellery store for private clients (B2C) and trade partners (B2B).

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and TypeScript. Deployed on Vercel.

## Run locally

```bash
bun install
bun dev          # http://localhost:3000
bun run build    # production build (also type-checks)
bun run lint     # Biome
```

## Where things live

| What | File |
| --- | --- |
| Phone, email, address, directors, mission | `src/lib/site.ts` |
| Catalogue (200 demo designs, 50 collections, metals, shapes, gems, pricing) | `src/lib/catalog.ts` |
| Smart search (typos, synonyms, Indian terms, price and metal intent) | `src/lib/search.ts` |
| AI stylist API (Claude) | `src/app/api/search/route.ts` |
| Policies (returns, shipping, warranty, privacy, terms) | `src/lib/policies.ts` |
| FAQ (homepage, guide, structured data, llms.txt) | `src/lib/faq.ts` |
| Currencies and indicative FX rates | `src/lib/currency.ts` |
| Photography (Pexels IDs, editorial shots) | `src/lib/photos.ts`, `src/components/Photo.tsx` |
| Image loader (resizing via the Pexels CDN) | `src/lib/image-loader.ts` |
| Ring builder | `src/components/RingBuilder.tsx`, `src/app/ring-builder` |
| Competitor study | `docs/competitor-study.md` |

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | Needed for |
| --- | --- |
| `ANTHROPIC_API_KEY` | The "AI stylist" search. Without it the site falls back to smart search only. |
| `NEXT_PUBLIC_SITE_URL` | Optional. Canonical URL, defaults to `https://www.thesunrisegrp.com`. |

## SEO and AI-assistant visibility

- `sitemap.xml` and `robots.txt` are generated (`src/app/sitemap.ts`, `src/app/robots.ts`). AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) are allowed. Preview deployments are set to noindex.
- `/llms.txt` and `/llms-full.txt` describe the business and every product in plain text for ChatGPT, Claude, Perplexity and others.
- schema.org JSON-LD: JewelryStore organisation, WebSite search, Product, BreadcrumbList, CollectionPage, FAQPage, AboutPage.

## Before launch

- Replace the demo catalogue and the Pexels demo photography (credited at `/credits`) with Sunrise Jewels' own inventory and studio photos.
- Confirm prices, lead times, shipping thresholds and the full address (city/postcode) in `src/lib/site.ts`.
- Have the policies reviewed by a lawyer, then set `POLICY_STATUS = "final"` in `src/lib/policies.ts`.
- Connect a payment provider and an email/form service (orders and enquiries currently open the visitor's email app or WhatsApp).
