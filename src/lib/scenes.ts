import { type Product, viewName } from "./catalog";
import gift from "./gift.json";
import worn from "./worn.json";

/**
 * Where each piece lies in the two pictures beside its studio picture: worn
 * by a model, and in its Aurevane box with the certificate. The piece itself
 * is the same model as in the studio picture, rendered into the photograph
 * (worn.py) and into the box (gift.py in scripts/render/studio).
 */
type Box = [left: number, top: number, width: number, height: number];

export type Scene = {
  /** The picture the piece is laid into. */
  base: string;
  piece: Box;
  /** The part that holds the stones that can change. */
  stones: Box;
};

export type SceneKind = "worn" | "gift";

/** The scenes of each picture set of a product, e.g. "solitaire-oval". */
export type Scenes = Record<string, Partial<Record<SceneKind, Scene>>>;

type Places = Record<string, [base: string, ...at: number[]]>;

function scene(places: Places, name: string): Scene | undefined {
  const row = places[name];
  if (!row) return undefined;
  const [base, ...at] = row;
  return {
    base,
    piece: at.slice(0, 4) as Box,
    stones: at.slice(4, 8) as Box,
  };
}

export function scenesFor(p: Product): Scenes {
  const names = p.shapeKnown
    ? p.shapes.map((s) => viewName(p.render, s))
    : [viewName(p.render)];
  return Object.fromEntries(
    names.map((n) => [
      n,
      {
        worn: scene(worn as unknown as Places, n),
        gift: scene(gift as unknown as Places, n),
      },
    ]),
  );
}
