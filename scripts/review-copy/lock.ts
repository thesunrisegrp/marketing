/**
 * Locks an exported copy of the site, so that it opens only with a password.
 *
 *   REVIEW_PASSWORD="four random words" bun scripts/review-copy/lock.ts \
 *     <exported folder> <new folder> </path/on/the/host/>
 *
 * Every file is encrypted with a key that comes from the password (AES-256,
 * PBKDF2 with 600,000 rounds). The host therefore stores nothing that can be
 * read: neither pages, nor pictures, nor names. gate.html asks for the password
 * and copy.js decrypts on the visitor's device, for the worker (sw.js) or, in a
 * browser without workers, for the page itself (shell.js).
 *
 * A file that has not changed is encrypted to the same file under the same name,
 * so an update of a copy uploads only what is new.
 */
import {
  createCipheriv,
  createHash,
  createHmac,
  pbkdf2Sync,
  randomBytes,
} from "node:crypto";
import {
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

/** Encrypts a file. Its name is the nonce, so other contents get another. */
function encrypt(key: Buffer, name: string, data: Buffer) {
  const counter = Buffer.alloc(16);
  counter.writeBigUInt64BE(BigInt(name));
  const box = createCipheriv("aes-256-ctr", key, counter);
  return Buffer.concat([box.update(data), box.final()]);
}

const secret = (key: Buffer, data: string | Buffer) =>
  createHmac("sha256", key).update(data).digest();

// Each copy has a random folder of its own, so its address serves as the salt.
// An update in the same folder then opens without a second password.
const salt = createHash("sha256").update(root).digest();
const pass = pbkdf2Sync(password, salt, ROUNDS, 32, "sha256");
const key = secret(pass, "files");
const names = secret(pass, "names");

mkdirSync(join(to, "f"), { recursive: true });
const files: Record<string, [name: string, size: number, zipped: 0 | 1]> = {};
let total = 0;
for (const name of readdirSync(from, { recursive: true }) as string[]) {
  const path = join(from, name);
  if (name === ".nojekyll" || statSync(path).isDirectory()) continue;
  const data = readFileSync(path);
  const zipped = TEXT.has(extname(name));
  const packed = zipped ? gzipSync(data) : data;
  const as = `0x${secret(names, packed).toString("hex", 0, 8)}`;
  writeFileSync(join(to, "f", `${as}.bin`), encrypt(key, as, packed));
  files[relative(from, path).split(sep).join("/")] = [
    as,
    data.length,
    zipped ? 1 : 0,
  ];
  total += packed.length;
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

// Under a new address, a browser that has an older worker takes the new one.
const parts = ["sw.js", "copy.js", "shell.js"].map(
  (part) => [part, readFileSync(join(import.meta.dirname, part))] as const,
);
const version = createHash("sha256")
  .update(Buffer.concat(parts.map(([, code]) => code)))
  .digest("hex")
  .slice(0, 12);
for (const [part, code] of parts)
  writeFileSync(join(to, part === "sw.js" ? "" : "f", part), code);
const gate = readFileSync(join(import.meta.dirname, "gate.html"), "utf8");
for (const place of ["", "f"])
  writeFileSync(
    join(to, place, "index.html"),
    gate.replace(
      "<html ",
      `<html data-root="${root}" data-version="${version}" `,
    ),
  );
console.log(
  `${Object.keys(files).length} files locked, ${Math.round(total / 1e6)} MB`,
);
