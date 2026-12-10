# Render scripts

Our own studio renders (Mitsuba 3, open source): `pip install mitsuba pillow scipy`.

- `stones.py`: the ten diamond shapes and the gemstones (`GEMS=1`), output to /tmp/render/out and /tmp/render/gems.
- `ring.py style:metal:shape ...`: ring studio renders on the shared background, output to /tmp/render/rings. Styles: solitaire, halo, hidden-halo, three-stone, pave-eng, plain, pave, eternity.

Copy the results into `public/stones`, `public/gems` and `public/rings`.
