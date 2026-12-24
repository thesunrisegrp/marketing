/**
 * How a pair of earrings closes. The back belongs to the design: a screw back
 * where valuable stones sit on the ear all day, a push back where the piece is
 * light or hangs. Hoops, leverbacks and ear wires close in their own way.
 */
export type ClosureId = "screw" | "push" | "hoop" | "leverback" | "wire";

export type Closure = {
  id: ClosureId;
  /** What the specification calls it: "Earring backs: Screw backs". */
  title: string;
  label: string;
  /** How it works, in one line. */
  text: string;
  /** The same for a description of the pair, where "they" are the earrings. */
  sentence: string;
};

export const closures: Record<ClosureId, Closure> = {
  screw: {
    id: "screw",
    title: "Earring backs",
    label: "Screw backs",
    text: "Each back turns onto a threaded post and stays until you unscrew it.",
    sentence:
      "They come with screw backs, which stay on the post until you unscrew them.",
  },
  push: {
    id: "push",
    title: "Earring backs",
    label: "Push backs",
    text: "Each back slides onto a notched post and holds with a light click.",
    sentence:
      "They come with push backs, which hold on the post with a light click.",
  },
  hoop: {
    id: "hoop",
    title: "Closure",
    label: "Hinged hoops",
    text: "Each hoop opens on a hinge and closes with a click.",
    sentence: "Each hoop opens on a hinge and closes with a click.",
  },
  leverback: {
    id: "leverback",
    title: "Closure",
    label: "Leverbacks",
    text: "A small lever snaps shut behind the ear.",
    sentence: "They close with leverbacks, which snap shut behind the ear.",
  },
  wire: {
    id: "wire",
    title: "Closure",
    label: "Ear wires",
    text: "A fine curved wire slips through the ear.",
    sentence: "They hang from fine, curved ear wires.",
  },
};

/** The closure of each kind of earring (the `kind` of a design). */
export const closureOf: Record<string, ClosureId> = {
  studs: "screw",
  "halo-studs": "screw",
  illusion: "screw",
  "bezel-studs": "screw",
  "trio-studs": "screw",
  "heart-double-halo": "screw",
  "duo-studs-color": "screw",
  "ballerina-studs": "screw",
  "halo-jacket": "screw",

  "cluster-studs": "push",
  "martini-studs": "push",
  "double-heart": "push",
  "heart-halo-studs": "push",
  "open-halo-studs": "push",
  "duo-studs": "push",
  drop: "push",
  "drop-color": "push",
  "bar-drops": "push",
  "sunrise-studs": "push",
  "crescent-studs": "push",
  "north-star-studs": "push",
  "blossom-studs": "push",
  "comet-climber": "push",
  "leaf-climber": "push",
  "baguette-bar-studs": "push",
  "twin-pear-drops": "push",
  "line-drops": "push",
  "chain-drops": "push",
  "circle-drops": "push",
  "pear-frame-drops": "push",
  chandelier: "push",
  "three-stone-drops": "push",

  "hoop-inout": "hoop",
  "hoop-inout-grand": "hoop",
  "hoop-inout-color": "hoop",
  "hoop-out": "hoop",
  "three-stone-huggie": "hoop",
  "bezel-huggies": "hoop",
  "pear-huggies": "hoop",
  "huggie-drops": "hoop",
  "crescent-hoops": "hoop",
  "oval-hoops": "hoop",
  "crossover-hoops": "hoop",
  "fluted-huggies": "hoop",

  leverback: "leverback",
  "leverback-bezel": "leverback",
  "fan-drops": "leverback",

  "pear-rim-drops": "wire",
  "duo-bezel-drops": "wire",
  "pave-hook-drops": "wire",
};
