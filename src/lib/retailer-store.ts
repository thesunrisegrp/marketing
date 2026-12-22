import type { StoredRetailer } from "./retailers";

/**
 * Where the retailer logins are kept: a small Redis database (the free plan
 * of Upstash, which Vercel connects from its Storage tab and which then sets
 * the two variables below by itself). Server only.
 */
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

const KEY = "aurevane:retailers";

export const storeReady = () => Boolean(url && token);

async function redis<T>(...command: (string | number)[]): Promise<T> {
  if (!url || !token) throw new Error("The retailer store is not connected.");
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`The retailer store answered ${res.status}.`);
  return ((await res.json()) as { result: T }).result;
}

export async function allRetailers(): Promise<StoredRetailer[]> {
  const all = await redis<string[] | null>("HVALS", KEY);
  return (all ?? [])
    .map((r) => JSON.parse(r) as StoredRetailer)
    .sort((a, b) => a.company.localeCompare(b.company));
}

export async function retailerById(id: string) {
  const r = await redis<string | null>("HGET", KEY, id);
  return r ? (JSON.parse(r) as StoredRetailer) : undefined;
}

export const putRetailer = (r: StoredRetailer) =>
  redis("HSET", KEY, r.id, JSON.stringify(r));

export const dropRetailer = (id: string) => redis("HDEL", KEY, id);

/** Counts a try under a name and says whether there were too many lately. */
export async function tooMany(name: string, most: number, minutes = 15) {
  const key = `aurevane:tries:${name}`;
  const n = await redis<number>("INCR", key);
  if (n === 1) await redis("EXPIRE", key, minutes * 60);
  return n > most;
}
