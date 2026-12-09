# Sunrise Jewels design direction (v3, December 2026)

This direction replaces the earlier ruby/gold and maroon/blush versions. It follows research into how the established houses present fine jewellery online: Cartier, Van Cleef & Arpels, Tiffany & Co., Graff and Messika. It also draws on the direct competitors: Diamondere, Brilliant Earth, Grown Brilliance, Ada Diamonds and Mejuri.

## What the luxury houses have in common

| Pattern | Evidence | What we do |
| --- | --- | --- |
| White canvas, colour used sparingly | Cartier: #FFFFFF canvas, ink #1D1C1C, brand red only on the main conversion button. VCA: white with ivory (#F5E9D8) and sage bands, and no accent colour at all. | White canvas, warm stone bands (#F7F4EF, #F2EDE6), ink #151313, one deep wine accent (#5C1A2B, #3D0F1B) for the craft band and focus states. |
| Square corners, no shadows or gradients | Cartier and VCA use 0px radius on buttons, inputs and cards. Separation comes from hairlines and tone. | 0px radius everywhere except metal swatches; 1px hairlines; no gradients, badges or drop shadows. |
| Classic serif for display, quiet sans for UI | VCA: Janson Text (serif, weight 400 only) with Maison Neue in tracked uppercase for labels. Cartier: its own serif and sans, uppercase labels with 0.5–1.5px tracking. | Libre Caslon Display (a classic Caslon, close in spirit to Janson) at weight 400 for headings. Instrument Sans for text, with 0.16–0.24em tracked uppercase for labels and navigation. |
| Centred wordmark | Cartier: centred wordmark, categories under it, utility icons at the sides. | A typographic wordmark, SUNRISE JEWELS, in spaced capitals, centred above the navigation. The sun icon is gone. |
| Model-led campaign photography | Graff's hero and modules are models wearing the pieces. Tiffany uses 4:5 portrait tiles. | Model photography in the hero, the category tiles, the editorial splits and the PDP "worn" view. Portrait 4:5 crops. |
| Text-link CTAs | Tiffany "Shop Now / Learn More", Messika "Discover…", VCA uppercase text buttons. | A black primary button for the single main action, and underlined small-caps text links for everything else. |
| Editorial 50/50 splits | VCA alternates full-bleed photography with constrained text. | Engagement, Diamonds, Craft and Bespoke sections alternate image and text halves. |
| Service promise row | Tiffany "The Tiffany Experience", Messika e-boutique benefits. | A four-column row: delivery, appointments, presentation box, lifetime care. |

## Diamondere (diamondere.com)

- Heritage-led: "since 1890", seven generations.
- Mega menus by diamond, gemstone and style, with "Create your own" entry points.
- Shop by shape, and a statistics block (generations, hours, customers).
- Trust badges: free shipping, 100-day returns, lifetime warranty, GIA/IGI certification.
- Deep burgundy theme colour.
- No trade or B2B features.

What we take from it:
- The heritage story ("three generations"), told with restraint and no statistics we cannot prove.
- Create-your-own in the Engagement menu.
- Trust services.
- A wine accent used sparingly.

## B2C and B2B are separate

- **B2C** is the public site at `/`, the store route group.
- **B2B** is a separate interface at `/trade`. It has its own header and no retail navigation. The catalogue, trade prices, MOQs and order sheets are at `/trade/portal`, behind a login that Sunrise Jewels issues; there is no public sign-up.
- This follows the B2B jewellery norm: restrict pricing to approved accounts, show MOQs, volume discounts, order sheets and CSV export.

## Photography rules

- Campaign and editorial images come from Unsplash (free licence), and close-ups from Pexels. All are credited at `/credits`.
- Replace them with Sunrise Jewels' own shoot before launch: model campaign shots plus consistent packshots on #F7F4EF.
- A photo that fails to load shows the stone-coloured tile behind it, never a broken image.
