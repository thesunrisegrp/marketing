# Studio

Every picture of a piece, every loose stone and the insured-delivery film are
our own: modelled and photographed in software, with free and open tools.

    pip install mitsuba==3.6.4 pyoidn numpy scipy pillow shapely

The scenes with lettering (the certificate, the box) also need two free Google
Fonts, Libre Caslon Display and Instrument Sans, in a folder named `fonts`.

## How a picture is made

`light.py` is a path tracer for jewellery, written on top of Mitsuba 3.

- **Stones** bend red, green and blue light by different amounts, which gives
  real fire. A coloured stone takes its colour from the distance the light
  travels inside it, so deep parts are rich and thin parts are bright.
- **Metal** counts how often the light bounced off the piece. One render
  therefore gives all five metals: `shoot.develop` mixes the bounces with the
  colour of yellow, rose or white gold, platinum or silver.
- **Lamps** are drawn in `metal_light` and `gem_light`: a white room with a few
  dark cards for the metal, and small hard lamps for the stones. Emeralds,
  sapphires, rubies and other deep colours get darker darks and a crisp white
  glint, as in a photograph (`RICH` in `shoot.py`).

`shoot.py` holds the camera, the materials, the soft shadow, the denoiser (Open
Image Denoise) and the development of the picture.

## The files

| File | What it does |
| --- | --- |
| `cuts.py` | Facets of the twelve stone shapes |
| `bench.py` | Tools of the bench: wires, claws, bezels, pavé, chains |
| `rings.py`, `hang.py` | The designs: rings; earrings, necklaces, bracelets, pendants |
| `views.py` | One framing for each category, so tiles line up |
| `designs1.txt`, `designs2.txt` | Which designs, shapes and colours are needed |
| `batch.py` | Takes every catalogue picture, in five metals and two sizes |
| `stones.py` | Loose diamonds and gemstones for the shape browser and guides |
| `box.py`, `scenes.py`, `finals.py` | The box, and the still scenes for the promises, About us and the metal guide |
| `boxfilm.py` | The insured-delivery film |
| `sheet.py` | Contact sheets, to look over many pictures at once |

## Taking the pictures again

    python3 batch.py                     # all of them; ONLY=halo for some
    python3 stones.py                    # FORCE=1 to replace
    python3 finals.py finals
    python3 boxfilm.py frames 1200 30 && python3 boxfilm.py join frames delivery

Copy the results to `public/studio`, `public/stones`, `public/photos` and
`public/film`. Set `OUT` to choose the folder and `SPP` for the samples per
pixel. `batch.py` and `boxfilm.py` skip what they have already made, so both
can be stopped and started again.
