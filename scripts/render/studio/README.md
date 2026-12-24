# Studio

Every picture of a piece, every loose stone and the insured-delivery film are
our own: modeled and photographed in software, with free and open tools. In the
"worn" pictures our piece is laid into a model's photograph (credited at
`/credits`).

    pip install mitsuba==3.6.4 pyoidn numpy scipy pillow shapely

The scenes with lettering (the box, the certificate) also need two free Google
Fonts, Libre Caslon Display and Instrument Sans, in a folder named `fonts`.

## How a picture is made

`light.py` is a path tracer for jewelry, written on top of Mitsuba 3.

- **Stones** bend red, green and blue light by different amounts, which gives
  real fire. A colored stone takes its color from the distance the light
  travels inside it, so deep parts are rich and thin parts are bright.
- **Metal** counts how often the light bounced off the piece. One render
  therefore gives all five metals: `shoot.develop` mixes the bounces with the
  color of yellow, rose or white gold, platinum or silver.
- **Lamps** are drawn in `metal_light` and `gem_light`: a white room with a few
  dark cards for the metal, and small hard lamps for the stones. Emeralds,
  sapphires, rubies and other deep colors get darker darks and a crisp white
  glint, as in a photograph (`RICH` in `shoot.py`).

`shoot.py` holds the camera, the materials, the soft shadow, the denoiser (Open
Image Denoise) and the development of the picture.

## The files

| File | What it does |
| --- | --- |
| `cuts.py` | Facets of the twelve stone shapes |
| `bench.py` | Tools of the bench: wires, prongs, bezels, pavé, chains |
| `rings.py`, `hang.py` | The designs: rings; earrings, necklaces, bracelets, pendants |
| `views.py` | One framing for each category, so tiles line up |
| `cad.py` | Our own designs, AV-0201 on, posed for the picture. They are the very models the pieces are cast from; the model files are kept apart from this repository, and their folder is given in `CAD` |
| `designs1.txt`, `designs2.txt`, `designs3.txt` | Which designs, shapes and colors are needed (the third list holds our own designs) |
| `batch.py` | Takes every catalog picture, in five metals and two sizes |
| `stonemap.py` | The map of the stones in every picture: which one can change, its outline and its light, so that the page can paint any of the forty stones |
| `worn.py` | The same piece on a hand, an ear, a neck or a wrist: finds the light and the skin's shadow in the photograph and lays the piece into it |
| `gift.py` | The same piece in the Aurevane box, beside its certificate |
| `site_import.py` | Brings the results into `public/studio` and writes `studio.json`, `worn.json` and `gift.json` in `src/lib` |
| `stones.py` | The forty loose stones and the twelve shapes, for the stone picker and the guides |
| `box.py`, `scenes.py`, `finals.py` | The box, and the still scenes for the promises, About us and the metal guide |
| `boxfilm.py` | The insured-delivery film |
| `sheet.py` | Contact sheets, to look over many pictures at once |

## Taking the pictures again

    python3 batch.py                     # all of them; ONLY=halo for some
    python3 stones.py                    # FORCE=1 to replace
    python3 stonemap.py && python3 worn.py && python3 gift.py
    IN=out python3 site_import.py maps worn gift pictures sizes book
    python3 finals.py finals
    python3 boxfilm.py frames 1200 30 && python3 boxfilm.py join frames delivery

Copy the results to `public/studio`, `public/stones`, `public/photos` and
`public/film`. Set `OUT` to choose the folder and `SPP` for the samples per
pixel. The long ones skip what they have already made, so they can be stopped
and started again. `worn.py` needs the four model photographs (their addresses
are in `src/lib/photos.ts`).

To add designs, take their pictures alone (`ONLY=`, `OUT=`) and bring them in
with the same `site_import.py` line: designs that are not in `IN` keep the
pictures and the places they have.
