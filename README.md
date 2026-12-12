# Aurevane

The website for thesunrisegrp.com: Aurevane, a handcrafted fine-jewellery house for private clients (B2C) and retailers (B2B).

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
| For Retailers (B2B) portal: login, catalogue, order sheet | `src/app/retailers`, `src/lib/trade.ts`, `src/lib/trade-auth.ts`, `src/proxy.ts` |
| Design direction and research | `docs/design-direction.md` |
| Ring builder | `src/components/RingBuilder.tsx`, `src/app/ring-builder` |
| Competitor study | `docs/competitor-study.md` |

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | Needed for |
| --- | --- |
| `ANTHROPIC_API_KEY` | The "AI stylist" search. Without it the site falls back to smart search only. |
| `TRADE_ACCOUNTS` | Retailer portal logins (JSON array). Create each entry with `bun scripts/trade-account.ts <email> "<company>" <password>`. Without it, preview deployments get a demo login and production has none. |
| `NEXT_PUBLIC_BOOKING_URL` | Optional. A free booking page for video appointments (Google Calendar appointment schedule, Cal.com or Calendly free plan). Without it, clients request a time by form, WhatsApp or email. |
| `TRADE_SESSION_SECRET` | A long random string that signs retailer portal sessions. Required in production. |
| `NEXT_PUBLIC_SITE_URL` | Optional. Canonical URL, defaults to `https://www.thesunrisegrp.com`. |

## SEO and AI-assistant visibility

- `sitemap.xml` and `robots.txt` are generated (`src/app/sitemap.ts`, `src/app/robots.ts`). AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) are allowed. Preview deployments are set to noindex.
- `/llms.txt` and `/llms-full.txt` describe the business and every product in plain text for ChatGPT, Claude, Perplexity and others.
- schema.org JSON-LD: JewelryStore organisation, WebSite search, Product, BreadcrumbList, CollectionPage, FAQPage, AboutPage.

## Before launch

- Replace the demo catalogue and the Pexels demo photography (credited at `/credits`) with Aurevane' own inventory and studio photos.
- Confirm prices, lead times, shipping thresholds and the full address (city/postcode) in `src/lib/site.ts`.
- Have the policies reviewed by a lawyer, then set `POLICY_STATUS = "final"` in `src/lib/policies.ts`.
- Connect a payment provider and an email/form service (orders and enquiries currently open the visitor's email app or WhatsApp).

## Markets and geo-IP

`src/proxy.ts` reads Vercel's free `x-vercel-ip-country` header on a visitor's first request and sets the `aur_market` cookie (US, UK, Canada, Australia, UAE, Italy & Europe, India; anyone else gets US). The market sets the currency, ring sizes and delivery message, and visitors can change it from the header. Test locally with `?country=GB`.

## Studio renders

`public/stones`, `public/gems` and `public/rings` are our own 3D renders (Mitsuba 3), so every diamond, gemstone, engagement ring and wedding band sits on the same background and changes with the chosen metal. Other categories use licensed photographs inset on the same ground until our own photography is ready.
