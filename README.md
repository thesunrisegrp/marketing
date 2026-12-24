# Aurevane

The website for thesunrisegrp.com: Aurevane, a handcrafted fine-jewelry house for private clients (B2C) and retailers (B2B).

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
| Phone, email, directors, and the registered details of the company | `src/lib/site.ts` |
| Catalog: 301 designs, 58 of them with prices | `src/lib/designs.ts`, `src/lib/designs-new.ts`, `src/lib/designs-own.ts` (our own designs) |
| Categories, collections, metals and how prices are worked out | `src/lib/catalog.ts` |
| The forty stones in four families, shapes, lab-grown and natural | `src/lib/stones.ts`, `src/lib/origin-facts.ts`, `src/lib/gem-guide.ts` |
| Which certificate comes with which stone | `src/lib/certification.ts` |
| How each pair of earrings closes: screw backs, push backs, hoops, lever backs or wires | `src/lib/closures.ts` |
| Films, each used in one place only | `src/lib/films.ts` |
| The four pictures of a piece, and the stones painted into them | `src/lib/scenes.ts`, `src/lib/paint.ts`, `src/components/ProductImage.tsx`, `src/components/SceneImage.tsx` |
| Photographs and who took them (credited at `/credits`) | `src/lib/photos.ts` |
| Smart search (typos, synonyms, price, metal and stone) | `src/lib/search.ts` |
| AI search (Claude) | `src/app/api/search/route.ts` |
| Policies and questions | `src/lib/policies.ts`, `src/lib/faq.ts` |
| Markets: ring sizes, karats, duties. Every price is in US dollars | `src/lib/markets.ts`, `src/lib/currency.ts` |
| For Retailers (B2B): logins, catalogs, order sheets | `src/app/retailers`, `src/lib/retailers.ts`, `src/lib/retailer-store.ts`, `src/lib/trade.ts`, `src/lib/trade-auth.ts`, `src/proxy.ts` |
| Studio that makes the product pictures | `scripts/render/studio` (see its README) |
| Design direction and competitor study | `docs/` |

### Adding a design or a price

- The CAD files and the register go by the number of a design (AV-0001 on). In the first two lists the number is the place in the list, so nothing is added to them, moved or taken out. A new design goes in `src/lib/designs-own.ts` with the next free number: name, type, picture set, shapes, collection, carat weights and one line on how it is made. It reads "Price on request".
- To give a design of the later lists a price, add its carat weights and their 10KT and 14KT prices under its number in `laterPrices` in `src/lib/designs.ts`. 18KT, platinum and silver are worked out from those in `src/lib/catalog.ts`.
- A new kind of earring needs a line in `src/lib/closures.ts`, or a `closure` on the design itself. The build stops when a pair has neither.
- Pictures live in `public/studio/1600` and `public/studio/720` as `<set>-<metal>-<shape>[-<color>].webp`. `public/studio/worn` and `public/studio/gift` hold the same piece on a model and in its box, and the `stones` folders hold the maps that let the page paint any of the forty stones into a picture.
- Only lab-grown diamonds (and lab pink, yellow and blue where listed) carry prices. Every other stone shows its carat weights and reads "Price on request" until its prices are added.

## The retailer section

Nobody can sign up. The owner signs in at `/retailers`, issues a login for each store on `/retailers/manage`, and chooses the designs it sees, its price level or no prices, and the last day it works. The owner sees every design as a picture and clicks the ones to show; whole categories can be opened too, with single designs added or held back. The tab "All designs" does the same from the other side: it opens one design and says which stores see it. Every page checks the login again on the server, so a change, a new password or a closed login counts at once. Passwords are stored as salted hashes and shown once.

To open it on the live site, add the three settings marked below. Until then it says that it opens shortly. Preview deployments show it with example logins that exist in the visitor's browser only.

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | Needed for |
| --- | --- |
| `ANTHROPIC_API_KEY` | AI search. Without it the site uses smart search only. |
| `TRADE_OWNER` | Retailer section. The owner's login, made with `bun scripts/owner-login.ts "<login ID>" "<password>"`. |
| `TRADE_SESSION_SECRET` | Retailer section. A random text of 32 characters or more that signs the sessions. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Retailer section. The database for the logins: connect Upstash Redis (free plan) in Vercel → Storage, which sets both by itself. |
| `NEXT_PUBLIC_BOOKING_URL` | Optional. A free booking page for video appointments (Google Calendar appointment schedule, Cal.com or Calendly free plan). Without it, clients request a time by form, WhatsApp or email. |
| `NEXT_PUBLIC_SITE_URL` | Optional. Canonical URL, defaults to `https://www.thesunrisegrp.com`. |

## SEO and AI-assistant visibility

- `sitemap.xml` and `robots.txt` are generated (`src/app/sitemap.ts`, `src/app/robots.ts`). AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…) are allowed. Preview deployments are set to noindex.
- `/llms.txt` and `/llms-full.txt` describe the business and every product in plain text for ChatGPT, Claude, Perplexity and others.
- schema.org JSON-LD: OnlineStore organization, WebSite search, Product, BreadcrumbList, CollectionPage, FAQPage, AboutPage.

## Before launch

- Confirm the prices, including the 18KT, platinum and silver estimates, and add the carat prices of the other stones.
- Fill in `company` in `src/lib/site.ts`: the registered name, the registered office, the company number and a contact person. They then show at the foot of every page and in the policies. The warranty also needs a postal address in it.
- Confirm Mr. Harry's full name, in the same file.
- Agree on an address in the United States that takes returns (`returnsAddress`, in the same place), and on the insurance of returned parcels.
- Confirm the terms on `/stockists`, and the partner and share for Aurevane Light.
- Have the policies reviewed by a lawyer, then set `POLICY_STATUS = "final"` in `src/lib/policies.ts`.
- Connect a payment provider and an email or form service. Orders and inquiries now open the visitor's email app or WhatsApp.

## Markets

`src/proxy.ts` reads Vercel's free `x-vercel-ip-country` header on a visitor's first request and sets the `aur_market` cookie: United States, United Kingdom, Canada, Australia, United Arab Emirates, or Italy and Europe. Anyone else gets the United States. The market sets ring sizes, karats, hallmarks and the duty note; prices stay in US dollars everywhere. Visitors can change it in the header. Test locally with `?country=GB`.

## Film and music

The homepage film is cut from free clips on Pexels. It exists in four upright cuts, always with the whole face in the picture: a taller one for phones, and three of 4 by 5 that stand side by side on a laptop, two in a square window, one on a tablet (`src/components/HomeFilm.tsx`). Its music is Erik Satie's Gymnopédie No. 1 (1888, public domain) in our own setting for piano, harp and strings, played with the MIT-licensed MuseScore General sounds. Browsers only play sound after a tap, so the film starts silent with a "Play music" button.

## Private review copy

The site can also be exported without a server and locked with a password, to show it to a few people before it is live:

```bash
REVIEW_PASSWORD="four random words" \
  scripts/review-copy/build.sh /marketing/p-<random>/ <new folder>
```

Put the new folder on the `gh-pages` branch under that name, with `scripts/review-copy/ended.html` as `404.html` and `index.html` beside it. Every file is encrypted before it leaves the computer that builds it; the browser of a visitor who knows the password decrypts them (`gate.html`, `copy.js`, `sw.js`). Browsers without service workers, such as the ones inside other apps, are served by the page itself (`shell.js`). A link that ends in `/f/#four-random-words` opens the copy without typing; the part after `#` never reaches the host, but whoever has the link has the password. To take the copy down, remove the folder. To update it, build into the same folder name with the same password. Files that did not change keep their names, so only new ones are uploaded, and nobody has to type the password again. Never write the password in this repository, which is public.

Country detection and AI search need the Vercel version, and the retailer section runs with its example logins.
