# Competitor UI/UX study and how Sunrise Jewels uses it (December 2026)

Brands reviewed: Diamondere (diamondere.com), Brilliant Earth, Grown Brilliance, Ada Diamonds and Mejuri. For the luxury reference set (Cartier, Van Cleef & Arpels, Tiffany & Co., Graff, Messika) and the resulting visual system, see `docs/design-direction.md`.

> Note: the colour and type rows below describe the v2 build. The v3 design direction supersedes them.

This is a study of *patterns*, not content. No competitor text, photos or design names are used. Photography on the preview is free-licence (Pexels) until Sunrise Jewels' own shoot is ready.

## Page by page

| Page area | Brilliant Earth | Grown Brilliance | Ada Diamonds | Mejuri | Sunrise Jewels (this build) |
| --- | --- | --- | --- | --- | --- |
| Top bar | Rotating promo bar, virtual appointment link | Promo/sale bar | Minimal, concierge CTA | Promo bar, store finder | Ruby gradient promo bar rotating shipping, returns and consultation messages |
| Navigation | Mega menus per category (Engagement, Wedding, Diamonds, Jewelry, Gemstones, Gifts) with image tiles | Mega menus with shape icons | Short editorial nav | Very short nav (All jewelry, Bestsellers, New, Collections) | Mega menu with category, shape and edit columns plus an image card into the ring builder; Ctrl+K search; currency switch |
| Hero | Full-bleed lifestyle photo with two CTAs | Full-bleed promo carousel | Full-bleed editorial film/photo | Full-bleed model photography | Full-bleed photo carousel (3 slides, pausable), ruby overlay, gold primary CTA + outline CTA |
| Trust | Icons under hero (shipping, returns, ethics) | Badge row (certified, free shipping, warranty) | Concierge promise | Free shipping/returns line | Ruby trust strip: free insured shipping, 30-day returns, lifetime warranty, grading reports |
| Category entry | Category image tiles | Shape row + category tiles | Category tiles | Category circles / tiles | Photo circles for 6 categories |
| Shape entry | Shape icon row | Shape icon row (strong) | Shape guide | n/a | 10-shape icon row linking to filtered engagement rings |
| Product discovery | Grids with many filters | Grids with filters | Curated | Horizontal swipe rails (Bestsellers, New) | Horizontal swipe rails (Bestsellers, New in) on home; full filter grid in /shop |
| Lab vs natural | Separate mega menu sections | Lab-only | Lab-only | n/a | Split editorial banner: lab-grown vs natural, then a stone-origin toggle on every product page |
| Ring builder | Setting -> diamond -> review, sticky summary | Setting -> diamond builder | Fully bespoke with 3D render | n/a | 4-step builder (setting, diamond origin/shape/carat, metal, review) with a sticky live-price summary and WhatsApp reserve |
| Product page | Large gallery, metal swatches, shape selector, ring size, sticky add-to-bag, delivery date, accordions | Similar, plus diamond specs | Concierge enquiry | Large photos, simple size/metal, reviews | Gallery (photo, close-up, on-model), stone origin, centre shape, metal + karat with prices, ring size, engraving, estimated dispatch date, accordions, sticky mobile bar |
| Editorial / brand | Mission and ethics bands | Value message | Founder/concierge story | Lifestyle and "styled by you" | Heritage split with workshop photography, signature collections band, "Styled by you" grid |
| B2B | n/a | n/a | n/a | n/a | Trade band and /trade page (wholesale, private label, export paperwork) |
| Footer | Large link footer, newsletter | Large link footer | Minimal | Large link footer | Ruby footer with contact, WhatsApp, services, client care, policies, credits |

## Visual language

- **Colour.** The competitors mostly use white with one accent (Brilliant Earth green, Mejuri black, Ada black/cream). Sunrise Jewels uses a warm white (#FFFBF6) and champagne (#FFF4E6) base with a vivid ruby (#9B1B3F, deep #5E0B24) and a bright gold gradient (#F0D48A -> #C9962F) so it reads as luxurious and colourful rather than pale.
- **Type.** International luxury houses favour a high-contrast Didone serif for display. We use Bodoni Moda for headings with Jost (geometric sans, Futura-like) for body and navigation.
- **Photography first.** Every surface that showed drawings now shows a real photograph, cropped consistently (4:5 cards, square gallery, full-bleed hero).

## What we do better

1. Both lab-grown and natural, diamonds and gemstones, with a one-tap origin switch on each design.
2. 14 metal options (10/14/18KT in four golds, silver, platinum) with per-karat prices shown on the product page.
3. Forgiving search: typos, sound-alikes, Indian terms (jhumka, kada, mangalsutra), price and karat intent, plus a Claude stylist.
4. B2C and B2B in one site; WhatsApp ordering for export markets; currency switch (USD, GBP, EUR, AUD, AED, INR).
5. Built for AI search: llms.txt, llms-full.txt, Product/Breadcrumb/FAQ schema with product images.

## Policy benchmarks used (our wording is original)

- Returns window: 30 days from delivery (Brilliant Earth, Grown Brilliance, Mejuri).
- Final sale: engraved, personalised, custom, resized, exchanged items (Brilliant Earth, Mejuri).
- Refunds: to original payment method after inspection, ~5 business days (Brilliant Earth).
- Warranty: lifetime manufacturing defects; excludes wear, impact, loss, third-party repairs (Grown Brilliance).
- Resizing: one free resize within 60 days, within range; eternity rings remade instead (Brilliant Earth, Grown Brilliance).

Sources: brilliantearth.com/30-Day-Returns, grownbrilliance.com/pages/free-lifetime-warranty, mejuri.com/faq/return-exchanges, adadiamonds.com/diamond-concierge-process.
