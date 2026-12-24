/**
 * Forgiving on-site search. Runs entirely in the browser (and on the server
 * for the AI assist route), so it is instant and works offline.
 *
 * - Typos: "solitare", "emrald", "bracelte" still match (edit distance).
 * - Sound-alikes: "safire", "marquis" (consonant skeleton match).
 * - Synonyms and regional terms: "jhumka", "kada", "mangalsutra",
 *   "CVD", "man made", "mined", "rose" (metal) vs "pink" (stone).
 * - Intent words: "under $2,000", "18k", "white gold", "vintage", "moon".
 * - Item numbers: "AV-0245", "av 245".
 */
import {
  type CategoryId,
  categories,
  gemById,
  gems,
  type Karat,
  type MetalFamily,
  type Product,
  products,
  type ShapeId,
  shapes,
  type TypeId,
} from "./catalog";

export type SearchFilters = {
  categories?: CategoryId[];
  types?: TypeId[];
  shapes?: ShapeId[];
  /** Stones by gem id: pieces that can be set with any of them. */
  gems?: string[];
  metalFamilies?: MetalFamily[];
  karats?: Karat[];
  minPrice?: number;
  maxPrice?: number;
};

export type SearchResult = {
  results: Product[];
  interpreted: SearchFilters;
  terms: string[];
  /** Stones named in the query (gem ids), so results can be shown in them. */
  stones: string[];
  suggestion?: string;
};

const STOP = new Set(
  "a an the and or with for in on of to my me i we our her his their him she he want wants looking look show find need something like some any please that this those these is are be from by at it its as best nice beautiful pretty gift gifts buy cheap affordable piece pieces jewelry jewelry jewel jewels design designs one cut cuts shape shaped".split(
    " ",
  ),
);

/** Phrase-level synonyms, applied before tokenising. */
const PHRASES: [RegExp, string][] = [
  [/\blab[\s-]*(grown|created|made)\b/g, " labgrown "],
  [/\bman[\s-]*made\b/g, " labgrown "],
  [/\b(cvd|hpht|synthetic|cultured|eco)\b/g, " labgrown "],
  [/\b(earth[\s-]*mined|mined|real|natural|genuine)\b/g, " natural "],
  [/\byellow\s*gold\b/g, " yellowgold "],
  [/\brose\s*gold\b|\bpink\s*gold\b|\bred\s*gold\b/g, " rosegold "],
  [/\bwhite\s*gold\b/g, " whitegold "],
  [/\b(sterling\s*)?silver\b|\b925\b/g, " silver "],
  [/\bplat(inum|inium)?\b|\bpt\s*950\b/g, " platinum "],
  [/\b(10|14|18)\s*(k|kt|ct|carat|karat)\s*gold\b/g, " $1k "],
  [/\b(10|14|18)\s*(k|kt|karat)\b/g, " $1k "],
  [/\btoi\s*(et)?\s*moi\b|\byou\s*and\s*me\b/g, " twostone "],
  [/\btwo[\s-]*stone\b|\b2[\s-]*stone\b/g, " twostone "],
  [/\bthree[\s-]*stone\b|\btrilogy\b|\b3[\s-]*stone\b/g, " threestone "],
  [/\bhalf[\s-]*eternity\b/g, " halfeternity "],
  [/\bjhumk(a|i)s?\b/g, " drop earrings "],
  [/\bmangalsutra\b/g, " pendant "],
  [/\btennis\s*(bracelet)\b/g, " tennis bracelet "],
  [/\btennis\s*(necklace|chain)\b/g, " tennis necklace "],
];

/** Word-level synonyms. Values are canonical tokens present in the index. */
const SYNONYMS: Record<string, string[]> = {
  engagement: ["engagementring"],
  proposal: ["engagementring"],
  propose: ["engagementring"],
  promise: ["engagementring", "promise"],
  bridal: ["engagementring", "weddingband", "bridal"],
  wedding: ["weddingband"],
  band: ["weddingband"],
  bands: ["weddingband"],
  eternity: ["eternity", "weddingband"],
  anniversary: ["weddingband", "eternity"],
  ring: ["ring"],
  rings: ["ring"],
  earring: ["earrings"],
  earrings: ["earrings"],
  stud: ["studs"],
  studs: ["studs"],
  tops: ["studs"],
  hoop: ["hoops"],
  hoops: ["hoops"],
  huggie: ["huggie"],
  huggies: ["huggie"],
  drop: ["drop"],
  drops: ["drop"],
  dangle: ["drop"],
  dangling: ["drop"],
  necklace: ["necklace"],
  necklaces: ["necklace"],
  chain: ["necklace", "chain"],
  pendant: ["pendant"],
  pendants: ["pendant"],
  locket: ["pendant"],
  choker: ["necklace"],
  haar: ["necklace"],
  bracelet: ["bracelet"],
  bracelets: ["bracelet"],
  bangle: ["bangle"],
  bangles: ["bangle"],
  kada: ["bangle", "cuff"],
  kangan: ["bangle"],
  cuff: ["cuff"],
  wrist: ["bracelet"],
  labgrown: ["labgrown"],
  lab: ["labgrown"],
  natural: ["natural"],
  diamond: ["diamond"],
  diamonds: ["diamond"],
  heera: ["diamond"],
  gemstone: ["gemstone"],
  gemstones: ["gemstone"],
  gem: ["gemstone"],
  colored: ["colored"],
  color: ["colored"],
  colour: ["colored"],
  coloured: ["colored"],
  colorful: ["colored"],
  // "Emerald" is the gemstone first and the emerald cut second.
  emerald: ["panna", "emerald"],
  emeralds: ["panna", "emerald"],
  neelam: ["sapphire"],
  pukhraj: ["yellowsapphire"],
  manik: ["ruby"],
  sapphire: ["sapphire"],
  sapphires: ["sapphire"],
  blue: ["blue"],
  pink: ["pink"],
  red: ["ruby", "garnet"],
  green: ["panna", "green"],
  purple: ["purple", "amethyst"],
  violet: ["violet", "tanzanite"],
  orange: ["orange", "citrine"],
  yellow: ["yellow", "yellowgold"],
  gold: ["gold"],
  rose: ["rosegold"],
  white: ["whitegold", "diamond"],
  vintage: ["vintage"],
  antique: ["vintage"],
  retro: ["vintage"],
  deco: ["artdeco", "vintage"],
  minimal: ["minimal"],
  minimalist: ["minimal"],
  simple: ["minimal", "solitaire"],
  dainty: ["minimal"],
  delicate: ["minimal"],
  everyday: ["everyday"],
  daily: ["everyday"],
  office: ["everyday", "minimal"],
  statement: ["bold", "statement"],
  big: ["bold", "statement"],
  chunky: ["bold"],
  party: ["glamour", "bold"],
  glam: ["glamour"],
  royal: ["royal"],
  regal: ["royal"],
  flower: ["blossom", "floral"],
  flowers: ["blossom", "floral"],
  floral: ["floral"],
  bow: ["ribbon"],
  climber: ["climbers"],
  crawler: ["climbers"],
  crawlers: ["climbers"],
  leaf: ["leaf"],
  leaves: ["leaf"],
  nature: ["nature"],
  star: ["star"],
  stars: ["star"],
  celestial: ["celestial"],
  moon: ["moon"],
  sun: ["sun", "sunrise", "sunray"],
  sunrise: ["sunrise"],
  love: ["romantic", "heart"],
  romantic: ["romantic"],
  heart: ["heart"],
  stack: ["stacking"],
  stackable: ["stacking"],
  men: ["signet", "band"],
  mens: ["signet", "band"],
  gents: ["signet", "band"],
};

const tokenize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9$.\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Consonant skeleton: "safire" and "sapphire" -> "sfr"/"spfr" are close. */
const skeleton = (w: string) =>
  w
    .replace(/(.)\1+/g, "$1")
    .replace(/ph/g, "f")
    .replace(/ck|q/g, "k")
    .replace(/(?!^)[aeiouyh]/g, "");

/** Optimal string alignment distance with an early exit. */
function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
      rowMin = Math.min(rowMin, d[i][j]);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

type Indexed = { product: Product; tokens: Map<string, number> };

function productTokens(p: Product): Map<string, number> {
  const t = new Map<string, number>();
  const add = (words: string | string[], weight: number) => {
    const list = Array.isArray(words) ? words : [words];
    for (const w of list) {
      for (const tok of tokenize(w)) {
        if (tok.length < 2 || STOP.has(tok)) continue;
        t.set(tok, Math.max(t.get(tok) ?? 0, weight));
      }
      const c = compact(w);
      if (c.length > 2) t.set(c, Math.max(t.get(c) ?? 0, weight));
    }
  };
  add(p.name, 3);
  add(p.collection, 3);
  add(p.style, 2.5);
  add(p.tags, 1.5);
  add(p.collectionMeaning, 0.6);
  const cat = categories.find((c) => c.id === p.category);
  if (cat) add([cat.singular, cat.label], 2);
  const canon: string[] = [compact(p.type)];
  if (p.category === "rings") {
    canon.push("ring");
    if (p.type === "band") canon.push("weddingband", "band");
    else if (p.type !== "open") canon.push("engagementring");
  }
  if (p.category === "earrings") canon.push("earrings");
  if (p.category === "necklaces") canon.push("necklace");
  if (p.category === "bracelets") canon.push("bracelet");
  if (p.category === "pendants") canon.push("pendant", "necklace");
  canon.push("labgrown", "natural", "colored");
  for (const id of p.stones) {
    const g = gemById[id];
    canon.push(g.kind, compact(id), ...id.split("-"));
    for (const a of g.aliases) canon.push(compact(a), ...a.split(/[\s-]+/));
  }
  canon.push(...p.shapes, ...p.also);
  if (p.name.includes("Half-Eternity")) canon.push("halfeternity");
  if (p.name.includes("Hugg")) canon.push("huggie", "hoops");
  if (p.type === "drops") canon.push("drop");
  if (p.type === "cuff") canon.push("bangle", "cuff");
  for (const m of p.metals) {
    if (m === "silver" || m === "platinum") canon.push(m);
    else {
      const [k, fam] = m.split("-");
      canon.push(`${fam}gold`, k, "gold");
    }
  }
  for (const m of p.mood) canon.push(compact(m));
  for (const c of canon) t.set(c, Math.max(t.get(c) ?? 0, 2.2));
  // A piece drawn with a stone comes before those that can also be set with it.
  for (const id of p.drawn)
    for (const w of id.split("-")) t.set(w, Math.max(t.get(w) ?? 0, 3));
  if (p.stones.includes("emerald")) t.set("panna", 3.4);
  return t;
}

let INDEX: Indexed[] | null = null;
let VOCAB: string[] = [];
function index() {
  if (!INDEX) {
    INDEX = products.map((product) => ({
      product,
      tokens: productTokens(product),
    }));
    const v = new Set<string>();
    for (const i of INDEX) for (const k of i.tokens.keys()) v.add(k);
    for (const k of Object.keys(SYNONYMS)) v.add(k);
    VOCAB = [...v].filter((w) => /^[a-z]{3,}$/.test(w));
  }
  return INDEX;
}

/** The words of the stones' names. Most designs can be set with most stones. */
const STONE_WORDS = new Set(
  gems.flatMap((g) => [
    compact(g.id),
    ...g.id.split("-"),
    ...g.aliases.flatMap((a) => [compact(a), ...a.split(/[\s-]+/)]),
  ]),
);

/**
 * How well a word matches a product. Known words are not matched by sound or
 * typo, and not as the start of a stone's name: "moon" is not "moonstone".
 */
function matchScore(term: string, tokens: Map<string, number>, known: boolean) {
  const exact = tokens.get(term);
  if (exact) return exact * 3;
  let best = 0;
  const sk = skeleton(term);
  for (const [tok, w] of tokens) {
    if (tok.length >= 3 && term.length >= 3 && tok.startsWith(term)) {
      if (!known || !STONE_WORDS.has(tok)) best = Math.max(best, w * 2.2);
      continue;
    }
    if (tok.length >= 4 && term.length >= 5 && term.startsWith(tok)) {
      best = Math.max(best, w * 1.4);
      continue;
    }
    if (!known && term.length >= 4 && tok.length >= 4) {
      const max = term.length >= 7 ? 2 : 1;
      if (editDistance(term, tok, max) <= max) {
        best = Math.max(best, w * 1.7);
        continue;
      }
      if (sk.length >= 3 && skeleton(tok) === sk)
        best = Math.max(best, w * 1.3);
    }
  }
  return best;
}

/** Pulls hard facts out of a query: price limits, karat, metal color, shape, category. */
export function interpret(query: string): {
  filters: SearchFilters;
  rest: string;
} {
  let q = ` ${query.toLowerCase()} `;
  const filters: SearchFilters = {};
  const num = (s: string) => {
    const n = Number.parseFloat(s.replace(/[,$£€]/g, ""));
    return /k$/i.test(s) ? n * 1000 : n;
  };
  q = q.replace(
    /\b(under|below|less than|upto|up to|max|within)\s*[$£€]?\s*([\d,.]+k?)\b/g,
    (_m, _w, n) => {
      filters.maxPrice = num(n);
      return " ";
    },
  );
  q = q.replace(
    /\b(over|above|more than|from|min)\s*[$£€]?\s*([\d,.]+k?)\b/g,
    (_m, _w, n) => {
      filters.minPrice = num(n);
      return " ";
    },
  );
  q = q.replace(/\b(\d{1,2}(?:\.\d+)?)\s*(ct|carat|carats)\b(?!\s*gold)/g, " ");
  for (const [re, rep] of PHRASES) q = q.replace(re, rep);
  const words = tokenize(q);
  const karats: Karat[] = [];
  const families: MetalFamily[] = [];
  const shapeIds: ShapeId[] = [];
  for (const w of words) {
    if (/^(10|14|18)k$/.test(w)) karats.push(Number(w.slice(0, 2)) as Karat);
    const fam = w.match(/^(yellow|rose|white)gold$/)?.[1] as
      | MetalFamily
      | undefined;
    if (fam) families.push(fam);
    if (w === "silver" || w === "platinum") families.push(w);
    const shape = shapes.find((s) => s.id === w || `${s.id}s` === w);
    // "Emerald" alone can be the gemstone or the cut, so it stays a search word.
    if (shape?.id === "emerald" && !/emerald[\s-]*(cut|shape)/.test(q))
      continue;
    // So does "heart": many hearts are traced in stones of other cuts.
    if (shape?.id === "heart" && !/heart[\s-]*(cut|shape)/.test(q)) continue;
    if (shape) shapeIds.push(shape.id);
  }
  if (karats.length) filters.karats = karats;
  if (families.length) filters.metalFamilies = families;
  if (shapeIds.length) filters.shapes = shapeIds;
  return { filters, rest: q };
}

export function applyFilters(list: Product[], f: SearchFilters) {
  return list.filter((p) => {
    if (f.categories?.length && !f.categories.includes(p.category))
      return false;
    if (f.types?.length && !f.types.includes(p.type)) return false;
    if (
      f.shapes?.length &&
      ![...p.shapes, ...p.also].some((sh) => f.shapes?.includes(sh))
    )
      return false;
    if (f.gems?.length && !p.stones.some((g) => f.gems?.includes(g)))
      return false;
    if (f.metalFamilies?.length || f.karats?.length) {
      const ok = p.metals.some((m) => {
        if (m === "silver" || m === "platinum") {
          return (
            (!f.metalFamilies?.length || f.metalFamilies.includes(m)) &&
            !f.karats?.length
          );
        }
        const [k, fam] = m.split("-");
        return (
          (!f.metalFamilies?.length ||
            f.metalFamilies.includes(fam as MetalFamily)) &&
          (!f.karats?.length ||
            f.karats.includes(Number(k.replace("k", "")) as Karat))
        );
      });
      if (!ok) return false;
    }
    // A price range leaves out the designs that are priced on request.
    if (f.maxPrice && (p.fromPrice ?? Infinity) > f.maxPrice) return false;
    if (f.minPrice && (p.fromPrice ?? 0) < f.minPrice) return false;
    return true;
  });
}

function expand(term: string): string[] {
  return SYNONYMS[term] ?? [term];
}

/** What the word stands for in a stone's own name: "sapphire", "topaz". */
const speciesOf = (id: string) => id.split("-").at(-1) as string;
const SPECIES = new Set(gems.map((g) => speciesOf(g.id)));

/**
 * The stones a search names, best match first: "ruby ring", "blue earrings",
 * "december birthstone". "Diamond" alone names none, because every piece
 * starts with one.
 */
function stonesNamed(terms: string[], shapeIds: ShapeId[] = []): string[] {
  const said = new Set(terms.flatMap((t) => [t, t.replace(/s$/, "")]));
  if (shapeIds.includes("emerald")) said.delete("emerald");
  const lab = said.has("labgrown") || said.has("lab");
  const named = [...said].filter((w) => SPECIES.has(w));
  const score = (id: string) => {
    const g = gemById[id];
    const own = id.split("-").filter((w) => w !== "lab");
    const words = own.filter((w) => said.has(w));
    const other = g.aliases
      .flatMap((a) => a.split(/[\s-]+/))
      .filter((w) => w !== "birthstone" && w !== "diamond" && said.has(w));
    if (named.length && !named.includes(speciesOf(id))) return 0;
    if (own.length === 1 && own[0] === "diamond") return 0;
    if (words.every((w) => w === "diamond") && !other.length) return 0;
    return (
      words.length * 2 +
      Math.min(other.length, 1) +
      (lab === (g.origin === "lab") ? 0.6 : 0) -
      (own.length - words.length) * 0.3
    );
  };
  return gems
    .map((g) => g.id)
    .filter((id) => score(id) > 0)
    .sort((x, y) => score(y) - score(x));
}

/** The designs whose item numbers a query names: "AV-0245", "av 245". */
function byNumber(query: string) {
  const numbers = [...query.matchAll(/\bav[\s-]*(\d{1,4})\b/gi)].map(
    (m) => `AV-${m[1].padStart(4, "0")}`,
  );
  return products.filter((p) => numbers.includes(p.sku));
}

export function search(
  query: string,
  extra: SearchFilters = {},
  limit = Infinity,
): SearchResult {
  const numbered = byNumber(query);
  if (numbered.length)
    return {
      results: applyFilters(numbered, extra).slice(0, limit),
      interpreted: extra,
      terms: [],
      stones: [],
    };
  const idx = index();
  const { filters, rest } = interpret(query);
  const merged: SearchFilters = {
    ...filters,
    ...Object.fromEntries(
      Object.entries(extra).filter(
        ([, v]) => v !== undefined && (!Array.isArray(v) || v.length),
      ),
    ),
  };
  const rawTerms = tokenize(rest).filter(
    (t) =>
      !STOP.has(t) &&
      t.length > 1 &&
      !/^(10|14|18)k$/.test(t) &&
      !/gold$/.test(t) &&
      t !== "silver" &&
      t !== "platinum",
  );
  // Spell-correct first so "earings" becomes "earrings", not "rings".
  const vocabSet = new Set(VOCAB);
  const correct = (t: string) => {
    if (vocabSet.has(t) || t.length < 4 || /\d/.test(t)) return t;
    const limit = t.length >= 7 ? 2 : 1;
    let best = t;
    let bestScore = Infinity;
    for (const v of VOCAB) {
      const d = editDistance(t, v, limit);
      if (d > limit) continue;
      // Prefer same first letter and similar length on ties.
      const score =
        d * 10 + (v[0] === t[0] ? 0 : 3) + Math.abs(v.length - t.length);
      if (score < bestScore) {
        bestScore = score;
        best = v;
      }
    }
    if (best === t) {
      const sk = skeleton(t);
      const alt = VOCAB.find((v) => v[0] === t[0] && skeleton(v) === sk);
      if (alt) return alt;
    }
    return best;
  };
  const originalTerms = [...new Set(rawTerms)];
  const terms = originalTerms.map(correct);

  const pool = applyFilters(
    idx.map((i) => i.product),
    merged,
  );
  const poolSet = new Set(pool.map((p) => p.id));

  if (!terms.length) {
    return {
      results: pool.slice(0, limit),
      interpreted: merged,
      terms,
      stones: [],
    };
  }

  const scored: { p: Product; score: number; hits: number }[] = [];
  for (const { product, tokens } of idx) {
    if (!poolSet.has(product.id)) continue;
    let score = 0;
    let hits = 0;
    for (const term of terms) {
      let best = 0;
      for (const alt of expand(term))
        best = Math.max(best, matchScore(alt, tokens, vocabSet.has(alt)));
      if (best === 0) best = matchScore(term, tokens, vocabSet.has(term));
      if (best > 0) hits++;
      score += best;
    }
    if (hits)
      scored.push({
        p: product,
        score: score + (product.bestseller ? 0.5 : 0),
        hits,
      });
  }
  const needed =
    terms.length <= 2 ? terms.length : Math.ceil(terms.length * 0.6);
  // Pieces that match every word; failing that, most of them; failing that, any.
  let ranked = scored.filter((s) => s.hits === terms.length);
  if (!ranked.length) ranked = scored.filter((s) => s.hits >= needed);
  if (!ranked.length) ranked = scored;
  ranked.sort((a, b) => b.hits - a.hits || b.score - a.score);

  const suggestion =
    terms.join(" ") !== originalTerms.join(" ") ? terms.join(" ") : undefined;

  return {
    results: ranked.slice(0, limit).map((s) => s.p),
    interpreted: merged,
    terms,
    stones: stonesNamed(terms, merged.shapes),
    suggestion,
  };
}

/** Quick suggestions for the search box: collections, styles and categories. */
export function quickSuggestions(query: string, max = 6): string[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const pool = new Set<string>();
  for (const p of products) {
    pool.add(p.collection);
    pool.add(p.style);
  }
  for (const c of categories) pool.add(c.label);
  for (const g of gems) pool.add(g.label);
  for (const s of shapes) pool.add(`${s.label} cut`);
  const list = [...pool];
  const starts = list.filter((s) => s.toLowerCase().startsWith(q));
  const contains = list.filter(
    (s) => !starts.includes(s) && s.toLowerCase().includes(q),
  );
  const fuzzy =
    q.length >= 4
      ? list.filter(
          (s) =>
            !starts.includes(s) &&
            !contains.includes(s) &&
            s
              .toLowerCase()
              .split(" ")
              .some((w) => editDistance(q, w, 2) <= (q.length >= 7 ? 2 : 1)),
        )
      : [];
  return [...starts, ...contains, ...fuzzy].slice(0, max);
}
