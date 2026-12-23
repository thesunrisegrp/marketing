/*
 * Opens the locked review copy. Every file on the server is encrypted; this
 * worker fetches it, decrypts it on the visitor's own device and hands it to
 * the page. The key comes from the password typed on the gate page
 * (gate.html), and this worker keeps it in the browser.
 */
const ROOT = new URL(self.registration.scope).pathname;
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

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(ROOT)) return;
  if (request.method !== "GET") return;
  const path = decodeURIComponent(url.pathname.slice(ROOT.length));
  if (!OWN.test(path)) event.respondWith(serve(request, url, path));
});

/* ------------------------------------------------------------- the key */

/**
 * The gate page hands over the key made from the password, or asks with none
 * whether the copy is open, and hears the answer.
 */
self.addEventListener("message", (event) => {
  const { pass } = event.data;
  event.waitUntil(
    (pass ? keep(pass) : Promise.resolve())
      .then(() => unlocked(true))
      .then(
        (open) => ({ open: Boolean(open) }),
        (error) => ({ open: false, error: String(error) }),
      )
      .then((answer) => event.ports[0].postMessage(answer)),
  );
});

// The key is kept as plain bytes. Safari before version 18 cannot read a
// CryptoKey in a service worker, and the copy then never opened there.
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
    if (answer.status === 404) {
      // The copy has been taken down.
      return forget();
    }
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

/** Decrypts a piece of file number `n` that starts at a whole block. */
function decrypt(key, n, block, data) {
  const counter = new DataView(new ArrayBuffer(16));
  counter.setUint32(4, n);
  counter.setUint32(8, Math.floor(block / 2 ** 32));
  counter.setUint32(12, block >>> 0);
  return crypto.subtle.decrypt(
    { name: "AES-CTR", counter: counter.buffer, length: 64 },
    key,
    data,
  );
}

/** Decrypts a stream as it arrives, and cuts out `length` bytes after `skip`. */
function decrypting(key, n, start, skip, length) {
  let block = start / 16;
  let rest = new Uint8Array(0);
  let left = length;
  const send = async (data, out) => {
    const plain = new Uint8Array(await decrypt(key, n, block, data));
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

async function serve(request, url, asked) {
  const page = request.mode === "navigate";
  const open = await unlocked(page);
  if (!open)
    return page
      ? fetch(ROOT, { cache: "no-cache" })
      : new Response("Locked", { status: 403 });

  let path = asked === "" || asked.endsWith("/") ? `${asked}index.html` : asked;
  if (page && !open.files[path] && open.files[`${path}/index.html`])
    return Response.redirect(`${url.origin}${url.pathname}/${url.search}`);
  const found = path in open.files;
  if (!found) path = "404.html";

  const [n, size, zipped] = open.files[path];
  const type =
    TYPES[path.slice(path.lastIndexOf(".") + 1)] ?? "application/octet-stream";
  const file = `${ROOT}f/${n}.bin?v=${open.version}`;
  const headers = {
    "content-type": type,
    "cache-control": "private, max-age=3600",
  };

  // Films and music are asked for in parts.
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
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
      signal: request.signal,
    });
    if (!answer.ok) return Response.error();
    // A server that does not know ranges sends the file from its start.
    const start = answer.status === 206 ? block : 0;
    return new Response(
      answer.body.pipeThrough(
        decrypting(open.key, n, start, from - start, to - from + 1),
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
  const plain = await decrypt(open.key, n, 0, await answer.arrayBuffer());
  return zipped
    ? new Response(unzipped(new Response(plain).body), {
        status: found ? 200 : 404,
        headers,
      })
    : new Response(plain, {
        headers: { ...headers, "accept-ranges": "bytes" },
      });
}
