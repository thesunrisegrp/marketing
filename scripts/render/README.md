# Render scripts

Our own studio renders and film (Mitsuba 3, open source):
`pip install mitsuba pillow scipy numpy`. The `llvm_ad_rgb` variant is used
by default (set `VARIANT` to change it); it is many times faster than scalar.

Diamonds and gemstones are rendered in three passes with a slightly lower,
the normal and a slightly higher refractive index, and the red, green and blue
channels are taken from one pass each. That splits white light into colour the
way a real diamond does ("fire"). The stones are lit by a bright, soft white
studio (`ENVBASE` 0.32, `ENVGRAD` 0.7) with a few dark cards (`CARDS` 9) for
contrast, so they read clear and white on the page rather than dark.
Set `BRIGHT=0` for the older dark studio.

- `stones.py`: the ten diamond shapes (and the gemstones with `GEMS=1`),
  output to /tmp/r2/out2 and /tmp/r2/gems2. `SPP`, `RES` and `OUTSZ` set
  quality and size; the site uses SPP 512 (768 for gems), RES 900, OUTSZ 800.
- `despeckle.py in.webp out.webp`: fills the few pixels where light ran out of
  bounces (small dark specks or see-through holes inside a stone).
- `ring.py style:metal:shape ...`: ring studio renders on the shared
  background, output to /tmp/r2/rings. Styles: solitaire, halo, hidden-halo,
  three-stone, pave-eng, plain, pave, eternity.
- `film.py chapter ...`: the eight chapters of the homepage film (`W`, `H`,
  `SPP`, `FPS`, `OUT`, `FSTART`, `FEND`). `runfilm.sh` renders the chapters
  at 12 fps in short chunks to keep memory flat; `encode.sh` joins them into
  a 24 fps loop with motion interpolation and writes `public/film`.

- `pieces.py kind:shape[:colour] ...`: the catalogue pieces (studs, hoops,
  pendants, necklaces, bracelets, bands and the coloured bridal rings), output
  to /tmp/r2/pieces as `<kind>-<metal>-<shape>[-<colour>].webp`. Each piece
  is rendered once in white metal with fire, plus a quick matte pass that
  marks the metal; the metal is then tinted to yellow, rose, white, platinum
  and silver, so one render gives all five. Colours are `pink`, `yellow` and
  `blue` fancy diamonds. The site uses RES 1100, SPP 96, OUTSZ 1200.
  Run one `pieces.py` at a time: it writes its meshes to /tmp/r2/mesh.
- `gemshapes.py`: the ten shapes as coloured stones, for "Browse by shape"
  (public/gems/shapes).

Copy the results into `public/stones`, `public/gems`, `public/rings` and
`public/pieces`.
