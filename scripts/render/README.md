# Render scripts

Our own studio renders and film (Mitsuba 3, open source):
`pip install mitsuba pillow scipy numpy`. The `llvm_ad_rgb` variant is used
by default (set `VARIANT` to change it); it is many times faster than scalar.

Diamonds and gemstones are rendered in three passes with a slightly lower,
the normal and a slightly higher refractive index, and the red, green and blue
channels are taken from one pass each. That splits white light into colour the
way a real diamond does ("fire"). A dark studio with strip lights and small
hard highlights gives the sparkle.

- `stones.py`: the ten diamond shapes and the gemstones, output to
  /tmp/r2/out and /tmp/r2/gems. `SPP` and `RES` set quality and size.
- `ring.py style:metal:shape ...`: ring studio renders on the shared
  background, output to /tmp/r2/rings. Styles: solitaire, halo, hidden-halo,
  three-stone, pave-eng, plain, pave, eternity.
- `film.py chapter ...`: the eight chapters of the homepage film (`W`, `H`,
  `SPP`, `FPS`, `OUT`, `FSTART`, `FEND`). `runfilm.sh` renders the chapters
  at 12 fps in short chunks to keep memory flat; `encode.sh` joins them into
  a 24 fps loop with motion interpolation and writes `public/film`.

Copy the results into `public/stones`, `public/gems` and `public/rings`.
