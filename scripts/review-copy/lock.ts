/**
 * Locks an exported copy of the site, so that it opens only with a password.
 *
 *   REVIEW_PASSWORD="four random words" bun scripts/review-copy/lock.ts \
 *     <exported folder> <new folder> </path/on/the/host/>
 *
 * Every file is encrypted with a key of its own copy (AES-256), and that key is
 * sealed with the password (PBKDF2 with 600,000 rounds). The host therefore
 * stores nothing that can be read: neither pages, nor pictures, nor names.
 * gate.html asks for the password and sw.js decrypts on the visitor's device.
 */
import {
  createCipheriv,
  createHash,
  pbkdf2Sync,
  randomBytes,
} from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { gzipSync } from "node:zlib";

const ROUNDS = 600_000;
const TEXT = new Set([
  ".css",
  ".csv",
  ".html",
  ".js",
  ".json",
  ".svg",
  ".txt",
  ".xml",
]);

const [from, to, root] = process.argv.slice(2);
// As in gate.html: "Velvet Harbor" and "velvet-harbor" are the same.
const password = (process.env.REVIEW_PASSWORD ?? "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
if (!from || !to || !root?.startsWith("/") || !root.endsWith("/")) {
  console.error("Usage: lock.ts <exported folder> <new folder> </path/>");
  process.exit(1);
}
if (password.length < 20) {
  console.error("REVIEW_PASSWORD needs at least four random words.");
  process.exit(1);
}
if (existsSync(to)) {
  console.error(`${to} already exists. Please give a new folder.`);
  process.exit(1);
}

/** Twelve bytes of nonce, then the data with its proof. */
function seal(key: Buffer, data: Buffer) {
  const nonce = randomBytes(12);
  const box = createCipheriv("aes-256-gcm", key, nonce);
  return Buffer.concat([
    nonce,
    box.update(data),
    box.final(),
    box.getAuthTag(),
  ]);
}

/** Encrypts file number n. The number is the nonce, so none is used twice. */
function encrypt(key: Buffer, n: number, data: Buffer) {
  const counter = Buffer.alloc(16);
  counter.writeUInt32BE(n, 4);
  const box = createCipheriv("aes-256-ctr", key, counter);
  return Buffer.concat([box.update(data), box.final()]);
}

const key = randomBytes(32);
// Each copy has a random folder of its own, so its address serves as the salt.
// An update in the same folder then opens without a second password.
const salt = createHash("sha256").update(root).digest();
const pass = pbkdf2Sync(password, salt, ROUNDS, 32, "sha256");

mkdirSync(join(to, "f"), { recursive: true });
const files: Record<string, [n: number, size: number, zipped: 0 | 1]> = {};
let n = 0;
let total = 0;
for (const name of readdirSync(from, { recursive: true }) as string[]) {
  const path = join(from, name);
  if (name === ".nojekyll" || statSync(path).isDirectory()) continue;
  const data = readFileSync(path);
  const zipped = TEXT.has(extname(name));
  const locked = encrypt(key, ++n, zipped ? gzipSync(data) : data);
  writeFileSync(join(to, "f", `${n}.bin`), locked);
  files[relative(from, path).split(sep).join("/")] = [
    n,
    data.length,
    zipped ? 1 : 0,
  ];
  total += locked.length;
}
if (!files["index.html"] || !files["404.html"]) {
  console.error(
    "This is not an exported site: index.html or 404.html is missing.",
  );
  process.exit(1);
}

const list = gzipSync(Buffer.from(JSON.stringify(files)));
writeFileSync(join(to, "index.bin"), seal(key, list));
writeFileSync(
  join(to, "meta.json"),
  JSON.stringify({
    version: randomBytes(6).toString("hex"),
    rounds: ROUNDS,
    salt: salt.toString("base64"),
    key: seal(pass, key).toString("base64"),
  }),
);
// Under a new address, a browser that has the old worker takes the new one.
const worker = join(import.meta.dirname, "sw.js");
const version = createHash("sha256")
  .update(readFileSync(worker))
  .digest("hex")
  .slice(0, 12);
const gate = readFileSync(
  join(import.meta.dirname, "gate.html"),
  "utf8",
).replace(
  "<html ",
  `<html data-root="${root}" data-worker="sw.js?v=${version}" `,
);
for (const place of ["", "f"])
  writeFileSync(join(to, place, "index.html"), gate);
copyFileSync(worker, join(to, "sw.js"));
console.log(`${n} files locked, ${Math.round(total / 1e6)} MB`);
