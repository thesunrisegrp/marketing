"use client";

import { hashPassword, sameText } from "@/lib/passwords";
import { isActive, type StoredRetailer } from "@/lib/retailers";

/**
 * The retailer section without a server, for previews and the review copy.
 * Logins issued there live in the visitor's own browser and open nothing on
 * the real site. Production never uses this (see lib/trade-auth.ts).
 */
const LIST = "aurevane-preview-retailers";
const WHO = "aurevane-preview-login";

export const PREVIEW_PASSWORD = "Preview-2026";
export const PREVIEW_OWNER = "OWNER";

const example = (
  id: string,
  company: string,
  rest: Pick<StoredRetailer, "sees" | "share">,
): StoredRetailer => ({
  id,
  company,
  ...rest,
  until: "",
  open: true,
  since: "2026-12-23",
  // No hash: the example logins share the preview password.
  salt: "",
  hash: "",
});

export const examples = [
  example("AUR-STORE1", "Example Store, New York", {
    sees: {
      // All rings and one necklace.
      by: "groups",
      categories: ["rings"],
      plus: ["riviera-tennis-necklace"],
    },
    share: 0.55,
  }),
  example("AUR-STORE2", "Example Boutique, London", {
    sees: {
      by: "designs",
      designs: [
        "riviera-tennis-necklace",
        "riviera-tennis-bracelet",
        "luna-halo-pendant",
        "luna-halo-studs",
        "camellia-open-heart-pendant",
        "linea-bezel-tennis-bracelet",
      ],
    },
    share: null,
  }),
];

export type Who = { role: "owner" | "retailer"; id: string };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const readList = () => read<StoredRetailer[]>(LIST, examples);
export const writeList = (list: StoredRetailer[]) => write(LIST, list);
export const readWho = () => read<Who | null>(WHO, null);
export const writeWho = (who: Who | null) => write(WHO, who);

export async function check(id: string, password: string): Promise<Who | null> {
  const name = id.trim().toUpperCase();
  if (name === PREVIEW_OWNER)
    return password === PREVIEW_PASSWORD ? { role: "owner", id: name } : null;
  const r = readList().find((x) => x.id.toUpperCase() === name);
  if (!r || !isActive(r)) return null;
  const right = r.hash
    ? sameText(await hashPassword(password, r.salt), r.hash)
    : password === PREVIEW_PASSWORD;
  return right ? { role: "retailer", id: r.id } : null;
}
