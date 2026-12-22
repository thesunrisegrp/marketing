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
| Phone, email, address, directors | `src/lib/site.ts` |
| Catalogue: 59 priced designs, 150 "price on request" designs | `src/lib/designs.ts`, `src/lib/designs-new.ts` |
| Categories, collections, metals and how prices are worked out | `src/lib/catalog.ts` |
| Stone shapes, gemstones and colours, lab-grown and natural | `src/lib/stones.ts`, `src/lib/origin-facts.ts`, `src/lib/gem-guide.ts` |
| Films, each used in one place only | `src/lib/films.ts` |
| Photographs and who took them (credited at `/credits`) | `src/lib/photos.ts` |
| Smart search (typos, synonyms, price, metal and stone) | `src/lib/search.ts` |
| AI search (Claude) | `src/app/api/search/route.ts` |
| Policies and questions | `src/lib/policies.ts`, `src/lib/faq.ts` |
| Markets: currency, ring sizes, karats, duties | `src/lib/markets.ts`, `src/lib/currency.ts` |
| For Retailers (B2B): login, catalogue, order sheet | `src/app/retailers`, `src/lib/trade.ts`, `src/lib/trade-auth.ts`, `src/proxy.ts` |
| Studio that makes the product pictures | `scripts/render/studio` (see its README) |
| Design direction and competitor study | `docs/` |

### Adding a design or a price

- A design without a price goes in `src/lib/designs-new.ts`: name, type, picture set, shapes, collection and one line on how it is made. It reads "Price on request".
- To give it a price, move it to `src/lib/designs.ts` with its carat weights and their 10KT and 14KT prices. 18KT, platinum and silver are worked out from those in `src/lib/catalog.ts`.
- Pictures live in `public/studio/1600` and `public/studio/720` as `<set>-<metal>-<shape>[-<colour>].webp`.

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | Needed for |
| --- | --- |
| `ANTHROPIC_API_KEY` | AI search. Without it the site uses smart search only. |
| `TRADE_ACCOUNTS` | Retailer portal logins (JSON array). Create each entry with `bun scripts/trade-account.ts <email> "<company>" <password>`. Without it, preview deployments get a demo login and production has none. |
| `NEXT_PUBLIC_BOOKING_URL` | Optional. A free booking page for video appointments (Google Calendar appointment schedule, Cal.com or Calendly free plan). Without it, clients request a time by form, WhatsApp or email. |
| `TRADE_SESSION_SECRET` | A long random string that signs retailer portal sessions. Required in production. |
| `NEXT_PUBLIC_SITE_URL` | Optional. Canonical URL, defaults to `https://www.thesunrisegrp.com`. |

## SEO and AI-assistant visibility

- `sitemap.xml` and `robots.txt` are generated (`src/app/sitemap.ts`, `src/app/robots.ts`). AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) are allowed. Preview deployments are set to noindex.
- `/llms.txt` and `/llms-full.txt` describe the business and every product in plain text for ChatGPT, Claude, Perplexity and others.
- schema.org JSON-LD: JewelryStore organisation, WebSite search, Product, BreadcrumbList, CollectionPage, FAQPage, AboutPage.

## Before launch

- Confirm the prices, including the 18KT, platinum and silver estimates, and price the new designs.
- Confirm which pieces are in stock. Four designs say "Ready to ship" (`READY` in `src/lib/catalog.ts`).
- Confirm Mr. Harry's full name and role, and the full address (city and postcode), in `src/lib/site.ts`.
- Confirm the terms on `/stockists`, and the partner and share for Aurevane Light.
- Have the policies reviewed by a lawyer, then set `POLICY_STATUS = "final"` in `src/lib/policies.ts`.
- Connect a payment provider and an email or form service. Orders and enquiries now open the visitor's email app or WhatsApp.

## Markets

`src/proxy.ts` reads Vercel's free `x-vercel-ip-country` header on a visitor's first request and sets the `aur_market` cookie: United States, United Kingdom, Canada, Australia, United Arab Emirates, or Italy and Europe. Anyone else gets the United States. The market sets the currency, ring sizes, karats and delivery message, and visitors can change it in the header. Test locally with `?country=GB`.

## Static demo

The same site can be exported without a server (`output: "export"`), for example for GitHub Pages. Set `NEXT_PUBLIC_BASE_PATH` to the folder it is served from and `NEXT_PUBLIC_DEMO=1` to keep it out of search engines. Country detection, AI search and the retailer login need the Vercel version.
