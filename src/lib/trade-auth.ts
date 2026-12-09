/**
 * Trade portal authentication.
 *
 * Accounts are issued by Sunrise Jewels only (there is no public sign-up).
 * Set TRADE_ACCOUNTS in Vercel to a JSON array of
 *   { "email": "...", "company": "...", "salt": "...", "hash": "..." }
 * generated with `bun scripts/trade-account.ts <email> <company> <password>`,
 * and TRADE_SESSION_SECRET to a long random string.
 *
 * Preview deployments with no TRADE_ACCOUNTS get one demo account so the
 * portal can be reviewed. Production never does.
 *
 * Uses Web Crypto only, so it runs in the proxy and in route handlers.
 */

export const TRADE_COOKIE = "sj_trade";
const SESSION_DAYS = 7;
const ITERATIONS = 120_000;

export type TradeAccount = {
  email: string;
  company: string;
  salt: string;
  hash: string;
};

export type TradeSession = { email: string; company: string; exp: number };

const isProduction = () => process.env.VERCEL_ENV === "production";

export const DEMO_ACCOUNT = {
  email: "demo@trade.sunrisejewels",
  password: "Preview-2026",
  company: "Demo Retailer (preview only)",
};

export function demoEnabled() {
  return !isProduction() && !process.env.TRADE_ACCOUNTS;
}

function secret() {
  const s = process.env.TRADE_SESSION_SECRET;
  if (s) return s;
  if (isProduction()) return null;
  return "preview-only-trade-secret-change-me";
}

const enc = new TextEncoder();

function b64url(bytes: ArrayBuffer | Uint8Array) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmac(data: string, key: string) {
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return b64url(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: enc.encode(salt),
      iterations: ITERATIONS,
    },
    key,
    256,
  );
  return b64url(bits);
}

function accounts(): TradeAccount[] {
  try {
    const raw = process.env.TRADE_ACCOUNTS;
    return raw ? (JSON.parse(raw) as TradeAccount[]) : [];
  } catch {
    return [];
  }
}

/** Returns the account's company when the email and password match. */
export async function verifyLogin(email: string, password: string) {
  const e = email.trim().toLowerCase();
  if (demoEnabled()) {
    return e === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password
      ? DEMO_ACCOUNT.company
      : null;
  }
  const acc = accounts().find((a) => a.email.toLowerCase() === e);
  if (!acc) {
    await hashPassword(password, "timing-equaliser");
    return null;
  }
  const h = await hashPassword(password, acc.salt);
  return safeEqual(h, acc.hash) ? acc.company : null;
}

export async function createSession(email: string, company: string) {
  const key = secret();
  if (!key) return null;
  const payload: TradeSession = {
    email,
    company,
    exp: Date.now() + SESSION_DAYS * 86_400_000,
  };
  const body = b64url(enc.encode(JSON.stringify(payload)));
  return `${body}.${await hmac(body, key)}`;
}

export async function readSession(token?: string | null) {
  const key = secret();
  if (!token || !key) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (!safeEqual(await hmac(body, key), sig)) return null;
  try {
    const s = JSON.parse(
      new TextDecoder().decode(fromB64url(body)),
    ) as TradeSession;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = SESSION_DAYS * 86_400;
