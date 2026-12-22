/**
 * Forgiving on-site search. Runs entirely in the browser (and on the server
 * for the AI assist route), so it is instant and works offline.
 *
 * - Typos: "solitare", "emrald", "bracelte" still match (edit distance).
 * - Sound-alikes: "safire", "marquis" (consonant skeleton match).
 * - Synonyms and Indian / regional terms: "jhumka", "kada", "mangalsutra",
 *   "CVD", "man made", "mined", "rose" (metal) vs "pink" (stone).
 * - Intent words: "under $2,000", "18k", "white gold", "vintage", "moon".
 */
import {
  type CategoryId,
  categories,
  gems,
  type Karat,
  type MetalFamily,
  type Product,
  products,
  type ShapeId,
  type StoneTypeId,
  shapes,
} from "./catalog";

export type SearchFilters = {
  categories?: CategoryId[];
  shapes?: ShapeId[];
  stoneTypes?: StoneTypeId[];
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
  suggestion?: string;
};

const STOP = new Set(
  "a an the and or with for in on of to my me i we our her his their him she he want wants looking look show find need something like some any please that this those these is are be from by at it its as best nice beautiful pretty gift gifts buy cheap affordable piece pieces jewellery jewelry jewel jewels design designs one".split(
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
  [/\bblack\s*gold\b/g, " blackgold "],
  [/\b(sterling\s*)?silver\b|\b925\b/g, " silver "],
  [/\bplat(inum|inium)?\b|\bpt\s*950\b/g, " platinum "],
  [/\b(10|14|18|21|22)\s*(k|kt|ct|carat|karat)\s*gold\b/g, " $1k "],
  [/\b(10|14|18|21|22)\s*(k|kt|karat)\b/g, " $1k "],
  [/\btoi\s*(et)?\s*moi\b|\byou\s*and\s*me\b/g, " toietmoi "],
  [/\bthree[\s-]*stone\b|\btrilogy\b|\b3[\s-]*stone\b/g, " threestone "],
  [/\bhidden[\s-]*halo\b/g, " hiddenhalo "],
  [/\bhalf[\s-]*eternity\b/g, " halfeternity "],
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
  jhumka: ["chandelier", "earrings"],
  jhumki: ["chandelier", "earrings"],
  necklace: ["necklace"],
  necklaces: ["necklace"],
  chain: ["necklace", "chain"],
  pendant: ["pendant"],
  pendants: ["pendant"],
  locket: ["pendant"],
  choker: ["necklace"],
  haar: ["necklace"],
  mangalsutra: ["necklace", "pendant"],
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
  coloured: ["gemstone"],
  colored: ["gemstone"],
  color: ["gemstone"],
  colour: ["gemstone"],
  panna: ["emerald"],
  neelam: ["bluesapphire"],
  pukhraj: ["yellowsapphire"],
  manik: ["ruby"],
  sapphire: ["sapphire"],
  sapphires: ["sapphire"],
  blue: ["bluesapphire", "blue"],
  pink: ["pinksapphire", "morganite", "pink"],
  red: ["ruby"],
  green: ["emerald"],
  purple: ["amethyst", "tanzanite"],
  violet: ["tanzanite"],
  yellow: ["yellowgold", "yellowsapphire"],
  gold: ["gold"],
  rose: ["rosegold"],
  white: ["whitegold", "diamond"],
  black: ["blackgold"],
  vintage: ["vintage", "milgrain"],
  antique: ["vintage"],
  retro: ["vintage", "artdeco"],
  deco: ["artdeco"],
  minimal: ["minimal"],
  minimalist: ["minimal"],
  simple: ["minimal", "solitaire"],
  dainty: ["minimal"],
  delicate: ["minimal"],
  everyday: ["everyday"],
  daily: ["everyday"],
  office: ["everyday", "minimal"],
  statement: ["bold", "cocktail"],
  big: ["bold", "cocktail"],
  chunky: ["bold"],
  party: ["glamour", "cocktail"],
  glam: ["glamour"],
  royal: ["royal"],
  regal: ["royal"],
  flower: ["floral"],
  flowers: ["floral"],
  floral: ["floral"],
  leaf: ["leaf"],
  leaves: ["leaf"],
  nature: ["nature"],
  star: ["star"],
  stars: ["star"],
  celestial: ["celestial"],
  moon: ["moon"],
  sun: ["sun"],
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
  const canon: string[] = [];
  if (p.category === "engagement-rings")
    canon.push("engagementring", "ring", "solitaire");
  if (p.category === "wedding-bands") canon.push("weddingband", "ring", "band");
  if (p.category === "rings") canon.push("ring", "fashionring");
  if (p.category === "earrings") canon.push("earrings");
  if (p.category === "necklaces") canon.push("necklace");
  if (p.category === "bracelets") canon.push("bracelet");
  canon.push(p.stoneType.startsWith("lab") ? "labgrown" : "natural");
  canon.push(
    p.gem === "diamond" ? "diamond" : "gemstone",
    p.gem.replace(/-/g, ""),
  );
  if (p.gem.includes("sapphire")) canon.push("sapphire");
  canon.push(...p.shapes);
  if (p.style.includes("Three")) canon.push("threestone");
  if (p.style.includes("Toi")) canon.push("toietmoi");
  if (p.style.includes("Hidden")) canon.push("hiddenhalo");
  if (p.style.includes("Half")) canon.push("halfeternity");
  if (p.style.includes("Huggie")) canon.push("huggie", "hoops");
  if (p.style.includes("Drop") || p.style.includes("Chandelier"))
    canon.push("drop");
  if (p.style.includes("Milgrain")) canon.push("vintage", "milgrain");
  for (const m of p.metals) {
    if (m === "silver" || m === "platinum") canon.push(m);
    else {
      const [k, fam] = m.split("-");
      canon.push(`${fam}gold`, k, "gold");
    }
  }
  for (const m of p.mood) canon.push(compact(m));
  for (const c of canon) t.set(c, Math.max(t.get(c) ?? 0, 2.2));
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

function matchScore(term: string, tokens: Map<string, number>) {
  const exact = tokens.get(term);
  if (exact) return exact * 3;
  let best = 0;
  const sk = skeleton(term);
  for (const [tok, w] of tokens) {
    if (
      tok.length >= 3 &&
      term.length >= 3 &&
      (tok.startsWith(term) || (term.length >= 5 && term.startsWith(tok)))
    ) {
      best = Math.max(best, w * 2.2);
      continue;
    }
    if (term.length >= 4 && tok.length >= 4) {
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

/** Pulls hard facts out of a query: price limits, karat, metal colour, shape, category. */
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
    const fam = w.match(/^(yellow|rose|white|black)gold$/)?.[1] as
      | MetalFamily
      | undefined;
    if (fam) families.push(fam);
    if (w === "silver" || w === "platinum") families.push(w);
    const shape = shapes.find((s) => s.id === w || `${s.id}s` === w);
    if (shape && !(w === "heart" && /love/.test(q))) shapeIds.push(shape.id);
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
    if (f.shapes?.length && !p.shapes.some((sh) => f.shapes?.includes(sh)))
      return false;
    if (f.stoneTypes?.length && !f.stoneTypes.includes(p.stoneType))
      return false;
    if (
      f.gems?.length &&
      !f.gems.includes(p.gem) &&
      !p.colours?.some((c) => f.gems?.includes(`${c}-diamond`))
    )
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
    if (f.maxPrice && p.fromPrice > f.maxPrice) return false;
    if (f.minPrice && p.fromPrice < f.minPrice) return false;
    return true;
  });
}

function expand(term: string): string[] {
  return SYNONYMS[term] ?? [term];
}

export function search(
  query: string,
  extra: SearchFilters = {},
  limit = 200,
): SearchResult {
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
    return { results: pool.slice(0, limit), interpreted: merged, terms };
  }

  const scored: { p: Product; score: number; hits: number }[] = [];
  for (const { product, tokens } of idx) {
    if (!poolSet.has(product.id)) continue;
    let score = 0;
    let hits = 0;
    for (const term of terms) {
      let best = 0;
      for (const alt of expand(term))
        best = Math.max(best, matchScore(alt, tokens));
      if (best === 0) best = matchScore(term, tokens);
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
  let ranked = scored.filter((s) => s.hits >= needed);
  if (!ranked.length) ranked = scored; // fall back to partial matches
  ranked.sort((a, b) => b.hits - a.hits || b.score - a.score);

  const suggestion =
    terms.join(" ") !== originalTerms.join(" ") ? terms.join(" ") : undefined;

  return {
    results: ranked.slice(0, limit).map((s) => s.p),
    interpreted: merged,
    terms,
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
