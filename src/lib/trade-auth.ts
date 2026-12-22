import {
  fromBase64Url,
  hashPassword,
  sameText,
  sign,
  toBase64Url,
} from "./passwords";
import { retailerById, storeReady } from "./retailer-store";
import { isActive } from "./retailers";

/**
 * Who is signed in to the retailer section: the owner, who issues the logins,
 * or a retailer, who sees what the owner allows.
 *
 * It opens once the hosting holds three things: the owner's login
 * (TRADE_OWNER, made with `bun scripts/owner-login.ts`), a long random text
 * that signs the sessions (TRADE_SESSION_SECRET), and the database for the
 * logins (lib/retailer-store.ts). Until then it stays closed in production,
 * and previews show it with example logins that live in the browser only.
 */
export const TRADE_COOKIE = "aur_trade";
const SESSION_DAYS = 7;
export const SESSION_MAX_AGE = SESSION_DAYS * 86_400;

export type TradeSession = {
  role: "owner" | "retailer";
  id: string;
  exp: number;
};

const secret = () => {
  const s = process.env.TRADE_SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
};

/** The owner's login: ID, salt and hash of the password. */
const owner = () => {
  const [id, salt, hash] = (process.env.TRADE_OWNER ?? "").split(":");
  return id && salt && hash ? { id, salt, hash } : null;
};

export const portalReady = () => Boolean(owner() && secret() && storeReady());

export const portalPreview = () =>
  process.env.VERCEL_ENV !== "production" && !portalReady();

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** The role behind a login ID and password, or null when they do not match. */
export async function verifyLogin(
  id: string,
  password: string,
): Promise<Pick<TradeSession, "role" | "id"> | null> {
  const chief = owner();
  if (chief && same(id, chief.id))
    return sameText(await hashPassword(password, chief.salt), chief.hash)
      ? { role: "owner", id: chief.id }
      : null;
  const account = await retailerById(id.toUpperCase());
  // An unknown ID takes as long to refuse as a wrong password.
  const hash = await hashPassword(password, account?.salt ?? "no such login");
  return account && sameText(hash, account.hash) && isActive(account)
    ? { role: "retailer", id: account.id }
    : null;
}

export async function createSession(who: Pick<TradeSession, "role" | "id">) {
  const key = secret();
  if (!key) return null;
  const session: TradeSession = {
    ...who,
    exp: Date.now() + SESSION_MAX_AGE * 1000,
  };
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(session)));
  return `${body}.${await sign(body, key)}`;
}

export async function readSession(
  token?: string | null,
): Promise<TradeSession | null> {
  const key = secret();
  const [body, signature] = token?.split(".") ?? [];
  if (!key || !body || !signature) return null;
  if (!sameText(await sign(body, key), signature)) return null;
  try {
    const text = new TextDecoder().decode(fromBase64Url(body));
    const session = JSON.parse(text) as TradeSession;
    return session.exp > Date.now() ? session : null;
  } catch {
    return null;
  }
}
