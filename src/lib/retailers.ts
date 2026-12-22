import type { Product } from "./catalog";
import { hashPassword, newPassword, randomCode } from "./passwords";

/**
 * Retailer logins. Only the owner issues them, on /retailers/manage, and each
 * one opens just the part of the catalog that the owner allows. There is no
 * sign-up. Where they are kept: lib/retailer-store.ts.
 */
export type Sees =
  | { by: "groups"; categories: string[]; collections: string[] }
  | { by: "designs"; designs: string[] };

export type Retailer = {
  /** The login ID, e.g. "AUR-7K2MX". */
  id: string;
  company: string;
  /** The designs this retailer finds in the catalog. */
  sees: Sees;
  /** What they pay, as a share of the retail price. Null: no prices shown. */
  share: number | null;
  /** The last day the login works, "2027-03-31". Empty: no end. */
  until: string;
  /** False while the owner keeps the login closed. */
  open: boolean;
  /** The day it was issued. */
  since: string;
};

/** As it is stored: with the hash of the password, never the password. */
export type StoredRetailer = Retailer & { salt: string; hash: string };

const day = (d = new Date()) => d.toISOString().slice(0, 10);

/** True while the login may be used. */
export const isActive = (r: Retailer) =>
  r.open && (!r.until || r.until >= day());

type Seen = Pick<Product, "slug" | "category" | "collectionSlug">;

/** Whether a design is part of what this retailer may see. */
export const canSee = ({ sees }: Pick<Retailer, "sees">, p: Seen) =>
  sees.by === "designs"
    ? sees.designs.includes(p.slug)
    : sees.categories.includes(p.category) &&
      sees.collections.includes(p.collectionSlug);

/** The account without its password, for the owner's screen. */
export function withoutPassword(r: StoredRetailer): Retailer {
  const { salt: _salt, hash: _hash, ...open } = r;
  return open;
}

/**
 * The account as it will be stored. A new login, or one that asks for it,
 * gets a new password, which is shown to the owner once and then forgotten.
 */
export async function issue(
  input: Retailer,
  old: StoredRetailer | undefined,
  fresh: boolean,
): Promise<{ account: StoredRetailer; password?: string }> {
  const account = {
    ...input,
    id: old?.id ?? `AUR-${randomCode(5).toUpperCase()}`,
    since: old?.since ?? day(),
  };
  if (old && !fresh)
    return { account: { ...account, salt: old.salt, hash: old.hash } };
  const password = newPassword();
  const salt = crypto.randomUUID();
  return {
    account: { ...account, salt, hash: await hashPassword(password, salt) },
    password,
  };
}

/** What saving an account gives back to the owner's screen. */
export type Saved = {
  retailers: Retailer[];
  /** The login that was saved. */
  id?: string;
  /** Set when a new password was made: the only time it is shown. */
  password?: string;
  error?: string;
};
