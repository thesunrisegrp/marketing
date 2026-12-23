/*
 * The worker of the locked review copy. Whatever the pages ask for, it fetches
 * the encrypted file and answers with the decrypted one (copy.js). The key
 * comes from the password typed on the gate page (gate.html).
 */
importScripts(`f/copy.js${location.search}`);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);

/** The gate page hands over the key and hears whether the copy is open. */
self.addEventListener("message", (event) =>
  event.waitUntil(
    keep(event.data.pass)
      .then(() => unlocked(true))
      .then(
        (open) => ({ open: Boolean(open) }),
        (error) => ({ open: false, error: String(error) }),
      )
      .then((answer) => event.ports[0].postMessage(answer)),
  ),
);

self.addEventListener("fetch", (event) => {
  const path = inside(event.request.url);
  if (path !== undefined && event.request.method === "GET")
    event.respondWith(answer(event.request, path));
});

async function answer(request, path) {
  const page = request.mode === "navigate";
  const open = await unlocked(page);
  if (!open)
    return page
      ? fetch(ROOT, { cache: "no-cache" })
      : new Response("Locked", { status: 403 });
  if (page && !open.files[path] && open.files[`${path}/index.html`]) {
    const url = new URL(request.url);
    return Response.redirect(`${url.origin}${url.pathname}/${url.search}`);
  }
  return serve(open, path, request.headers.get("range"), request.signal);
}
