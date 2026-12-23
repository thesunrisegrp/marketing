/*
 * Opens the locked review copy and hands out its files. Every file on the
 * server is encrypted; it is decrypted here, on the visitor's own device. The
 * worker (sw.js) uses this, and so does the page itself in a browser without
 * workers (shell.js).
 */
const ROOT = self.registration
  ? new URL(self.registration.scope).pathname
  : document.documentElement.dataset.root;
/** How often to ask whether the copy has changed or has been taken down. */
const CHECK_EVERY = 60 * 1000;
/** The files that make up the lock itself. */
const OWN = /^(sw\.js|meta\.json|index\.bin|f\/)/;

const TYPES = {
  avif: "image/avif",
  css: "text/css; charset=utf-8",
  csv: "text/csv; charset=utf-8",
  html: "text/html; charset=utf-8",
  ico: "image/x-icon",
  jpg: "image/jpeg",
  js: "text/javascript; charset=utf-8",
  json: "application/json; charset=utf-8",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  ogg: "audio/ogg",
  png: "image/png",
  svg: "image/svg+xml",
  txt: "text/plain; charset=utf-8",
  webp: "image/webp",
  woff2: "font/woff2",
  xml: "application/xml; charset=utf-8",
};

/** The path inside the copy that an address names, or nothing for any other. */
function inside(address) {
  const url = new URL(address, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(ROOT)) return;
  const path = decodeURIComponent(url.pathname.slice(ROOT.length));
  return OWN.test(path) ? undefined : path;
}

/* ------------------------------------------------------------- the key */

// The key made from the password is kept as plain bytes. Safari before version
// 18 cannot read a CryptoKey in a worker, and the copy never opened there.
const shelf = () => caches.open(`review ${ROOT}`);
/** For a browser that refuses to store it: good for as long as we run. */
let held;

async function keep(pass) {
  held = pass;
  book = undefined;
  try {
    await (await shelf()).put(`${ROOT}key`, new Response(pass));
  } catch {}
}

async function forget() {
  held = undefined;
  book = undefined;
  try {
    await (await shelf()).delete(`${ROOT}key`);
  } catch {}
}

async function kept() {
  if (held) return held;
  try {
    held = await (await (await shelf()).match(`${ROOT}key`))?.arrayBuffer();
  } catch {}
  return held;
}

const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** Opens a sealed box: twelve bytes of nonce, then the sealed data. */
const unseal = (key, box) =>
  crypto.subtle.decrypt(
    { name: "AES-GCM", iv: box.subarray(0, 12) },
    key,
    box.subarray(12),
  );

let book;
let loading;

/** The list of files with their key, or nothing while the copy is locked. */
function unlocked(page) {
  if (book && !(page && Date.now() - book.checked > CHECK_EVERY)) return book;
  loading ??= load().finally(() => {
    loading = undefined;
  });
  return loading;
}

async function load() {
  const pass = await kept();
  if (!pass) return;
  let meta;
  let sealed;
  try {
    const answer = await fetch(`${ROOT}meta.json`, { cache: "no-cache" });
    // The copy has been taken down.
    if (answer.status === 404) return forget();
    meta = await answer.json();
    if (book?.version === meta.version) {
      book.checked = Date.now();
      return book;
    }
    const list = await fetch(`${ROOT}index.bin?v=${meta.version}`);
    if (!list.ok) throw new Error(String(list.status));
    sealed = new Uint8Array(await list.arrayBuffer());
  } catch (error) {
    if (book) return book;
    throw error;
  }
  const use = (raw, name) =>
    crypto.subtle.importKey("raw", raw, name, false, ["decrypt"]);
  const lock = await use(pass, "AES-GCM");
  const raw = await unseal(lock, bytes(meta.key)).catch(() => {});
  // The password has changed.
  if (!raw) return forget();
  const list = await unseal(await use(raw, "AES-GCM"), sealed);
  book = {
    version: meta.version,
    key: await use(raw, "AES-CTR"),
    files: await new Response(unzipped(new Response(list).body)).json(),
    checked: Date.now(),
  };
  return book;
}

/* ----------------------------------------------------------- the files */

const unzipped = (stream) =>
  stream.pipeThrough(new DecompressionStream("gzip"));

/** Decrypts a piece of the file `name` that starts at a whole block. */
function decrypt(key, name, block, data) {
  // The name, a number, is the first half of the counter; the block the second.
  const counter = new DataView(new ArrayBuffer(16));
  counter.setBigUint64(0, BigInt(name));
  counter.setBigUint64(8, BigInt(block));
  return crypto.subtle.decrypt(
    { name: "AES-CTR", counter: counter.buffer, length: 64 },
    key,
    data,
  );
}

/** Decrypts a stream as it arrives, and cuts out `length` bytes after `skip`. */
function decrypting(key, name, start, skip, length) {
  let block = start / 16;
  let rest = new Uint8Array(0);
  let left = length;
  const send = async (data, out) => {
    const plain = new Uint8Array(await decrypt(key, name, block, data));
    block += Math.floor(data.length / 16);
    const piece = plain.subarray(skip, skip + left);
    skip = Math.max(0, skip - plain.length);
    left -= piece.length;
    if (piece.length) out.enqueue(piece);
  };
  return new TransformStream({
    async transform(chunk, out) {
      const all = new Uint8Array(rest.length + chunk.length);
      all.set(rest);
      all.set(chunk, rest.length);
      const whole = all.length - (all.length % 16);
      rest = all.slice(whole);
      if (whole) await send(all.subarray(0, whole), out);
    },
    async flush(out) {
      if (rest.length) await send(rest, out);
    },
  });
}

/** Answers for a path as a host would. `part` is the Range header, if any. */
async function serve(open, asked, part, signal) {
  let path = asked === "" || asked.endsWith("/") ? `${asked}index.html` : asked;
  const found = path in open.files;
  if (!found) path = "404.html";

  const [name, size, zipped] = open.files[path];
  const type =
    TYPES[path.slice(path.lastIndexOf(".") + 1)] ?? "application/octet-stream";
  const file = `${ROOT}f/${name}.bin`;
  const headers = {
    "content-type": type,
    "cache-control": "private, max-age=3600",
  };

  // Films and music are asked for in parts.
  const range = /^bytes=(\d*)-(\d*)$/.exec(part ?? "");
  if (range && !zipped && (range[1] || range[2])) {
    const from = range[1] ? Number(range[1]) : Math.max(0, size - range[2]);
    const to =
      range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (from > to)
      return new Response("", {
        status: 416,
        headers: { "content-range": `bytes */${size}` },
      });
    const block = from - (from % 16);
    const answer = await fetch(file, {
      headers: { range: `bytes=${block}-${to}` },
      signal,
    });
    if (!answer.ok) return Response.error();
    // A server that does not know ranges sends the file from its start.
    const start = answer.status === 206 ? block : 0;
    return new Response(
      answer.body.pipeThrough(
        decrypting(open.key, name, start, from - start, to - from + 1),
      ),
      {
        status: 206,
        headers: {
          ...headers,
          "accept-ranges": "bytes",
          "content-length": String(to - from + 1),
          "content-range": `bytes ${from}-${to}/${size}`,
        },
      },
    );
  }

  const answer = await fetch(file);
  if (!answer.ok) return Response.error();
  const plain = await decrypt(open.key, name, 0, await answer.arrayBuffer());
  return zipped
    ? new Response(unzipped(new Response(plain).body), {
        status: found ? 200 : 404,
        headers,
      })
    : new Response(plain, {
        headers: { ...headers, "accept-ranges": "bytes" },
      });
}

// For the scripts that use this one.
Object.assign(self, { ROOT, inside, keep, unlocked, serve });
