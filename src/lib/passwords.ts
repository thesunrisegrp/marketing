/**
 * Passwords and signatures. Web Crypto only, so the same code runs on the
 * server, in the proxy and, for the review copy, in the browser.
 */
const ITERATIONS = 600_000;

const encode = (s: string) => new TextEncoder().encode(s);

export function toBase64Url(bytes: ArrayBuffer | Uint8Array) {
  const all = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of all) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(s: string) {
  const raw = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Signs a text, so that we can tell later that it is ours and unchanged. */
export async function sign(text: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toBase64Url(await crypto.subtle.sign("HMAC", key, encode(text)));
}

/** Compares without giving away, by the time it takes, where two texts differ. */
export function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Only this hash of a password is ever stored. */
export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: encode(salt),
      iterations: ITERATIONS,
    },
    key,
    256,
  );
  return toBase64Url(bits);
}

/** Letters and digits that nobody can mistake for one another. */
const CLEAR = "23456789abcdefghjkmnpqrstuvwxyz";

/** A random code that is easy to read out and to type. */
export function randomCode(length: number) {
  let out = "";
  while (out.length < length)
    // 248 is the largest multiple of 31 in a byte: no letter comes up more often.
    for (const b of crypto.getRandomValues(new Uint8Array(length * 2)))
      if (b < 248 && out.length < length) out += CLEAR[b % CLEAR.length];
  return out;
}

/** "k7qx-m2pa-9trw-h4vd": about 79 bits, far beyond guessing. */
export const newPassword = () => randomCode(16).replace(/(.{4})(?=.)/g, "$1-");
