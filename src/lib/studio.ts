import { gemById } from "./stones";
import data from "./studio.json";

/**
 * What the studio knows about each picture set (scripts/render/studio,
 * written by site_import.py): where the stones that can change lie, how many there
 * are and how large, and which stones have a render of their own.
 */
export type StudioView = {
  /** The part of the 1600 x 2000 picture that holds them: x, y, width, height. */
  box: [number, number, number, number];
  count: number;
  /** The smallest of them, in mm across. */
  across: number;
  /** How a run of several colors goes: from side to side, down, or around. */
  run: "x" | "y" | "loop";
  /** Stone colors with a render of their own, by the name in the file. */
  own: string[];
};

type Row = [
  ...box: [number, number, number, number],
  count: number,
  across: number,
  run: string,
  own: string,
];

const cache = new Map<string, StudioView>();

/** The picture set of a design in a shape, e.g. "solitaire-oval". */
export function studioView(name: string): StudioView {
  const known = cache.get(name);
  if (known) return known;
  const row = (data as unknown as Record<string, Row>)[name];
  if (!row) throw new Error(`No studio picture called ${name}`);
  const [x, y, w, h, count, across, run, own] = row;
  const view: StudioView = {
    box: [x, y, w, h],
    count,
    across,
    run: run as StudioView["run"],
    own: own ? own.split(" ") : [],
  };
  cache.set(name, view);
  return view;
}

/** The name in the file of the render of this stone, where one was taken. */
export function ownRender(name: string, stone: string) {
  const render = gemById[stone]?.render;
  return render && studioView(name).own.includes(render) ? render : undefined;
}
