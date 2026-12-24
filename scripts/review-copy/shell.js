/*
 * The review copy in a browser without workers: inside other apps (Instagram,
 * LinkedIn and the like) and in some private windows. The page then opens the
 * locked files by itself. It writes the decrypted page into the document and
 * stands between the site and the browser wherever the site names a file, so
 * that a request, a script, a picture or a film gets the decrypted one.
 */
self.shell = async (pass, target) => {
  await keep(pass);
  const open = await unlocked(true);
  if (!open) throw new Error("locked");

  /** Decrypted files, each at an address that only this page can use. */
  const addresses = new Map();
  const addressOf = (path, type, made) => {
    if (!addresses.has(path)) {
      const file = made
        ? made(path).then((text) => new Blob([text], { type }))
        : serve(open, path).then((answer) => answer.blob());
      addresses.set(path, file.then(URL.createObjectURL));
    }
    return addresses.get(path);
  };
  const textOf = async (path) => (await serve(open, path)).text();
  /** Text with the decrypted files in place of the ones it names. */
  const withFiles = async (text, base) => {
    let done = text;
    for (const [all, name] of text.matchAll(
      /url\(["']?((?!data:|blob:|#)[^"')]+)["']?\)/g,
    )) {
      const path = inside(new URL(name, base));
      if (path !== undefined)
        done = done.replaceAll(all, `url("${await addressOf(path)}")`);
    }
    return done;
  };
  const styles = (path) =>
    textOf(path).then((css) =>
      withFiles(css, `${location.origin}${ROOT}${path}`),
    );

  /* ----------------------------------------- what the site asks for */

  const setAttribute = Element.prototype.setAttribute;
  const setter = (type, name) =>
    Object.getOwnPropertyDescriptor(type.prototype, name).set;
  const setPicture = setter(HTMLImageElement, "src");
  const setFilm = setter(HTMLMediaElement, "src");

  /** The files that the site named on an element, by attribute. */
  const asked = new WeakMap();
  const NAMES = {
    AUDIO: ["src"],
    IMG: ["src", "srcset"],
    LINK: ["href", "imagesrcset"],
    SCRIPT: ["src"],
    SOURCE: ["src", "srcset"],
    VIDEO: ["src"],
    image: ["href"],
  };
  /** Takes over a file of the copy; false for anything else. */
  const take = (el, name, value) => {
    if (!NAMES[el.tagName]?.includes(name)) return false;
    const names = asked.get(el) ?? {};
    delete names[name];
    el.removeAttribute(`data-file-${name}`);
    const ours = inside(String(value).trim().split(/\s/)[0]) !== undefined;
    if (!ours) return false;
    asked.set(el, { ...names, [name]: String(value) });
    queueMicrotask(() => fill(el));
    return true;
  };

  /** The jobs under way, so that decode() and play() can wait for them. */
  const jobs = new WeakMap();
  /** Gives an element its file, unless it was asked for another one since. */
  const give = (el, path, set) => {
    const job = jobs.get(el);
    if (job?.path === path) return job.done;
    const done = addressOf(path).then((address) => {
      if (jobs.get(el)?.path === path) set.call(el, address);
    });
    jobs.set(el, { path, done });
    return done;
  };

  const fits = (source) => !source.media || matchMedia(source.media).matches;
  const width = ([, size]) => Number.parseInt(size, 10);
  const picture = (img) => {
    const all = [
      ...(img.closest("picture")?.querySelectorAll("source") ?? []),
    ].filter(fits);
    const names = [...all, img].map((el) => asked.get(el)).filter(Boolean);
    const { src, srcset } = names.find((one) => one.srcset) ?? names[0] ?? {};
    const need = (img.clientWidth || innerWidth) * devicePixelRatio * 0.9;
    const sizes = (srcset ?? src ?? "")
      .split(",")
      .map((one) => one.trim().split(/\s+/))
      .sort((a, b) => width(a) - width(b));
    const [name] = sizes.find((one) => width(one) >= need) ?? sizes.at(-1);
    return name && give(img, inside(name), setPicture);
  };
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target: img } of entries)
        if (isIntersecting) {
          near.unobserve(img);
          picture(img);
        }
    },
    { rootMargin: "100%", scrollMargin: "100%" },
  );
  const film = (el) => {
    const from = [el, ...el.querySelectorAll("source")].find(
      (one) => asked.get(one)?.src && (!one.type || el.canPlayType(one.type)),
    );
    return from && give(el, inside(asked.get(from).src), setFilm);
  };

  const fill = async (el) => {
    const names = asked.get(el);
    switch (el.tagName) {
      case "SOURCE": {
        const parent = el.parentElement;
        const img = parent?.querySelector("img");
        if (img) fill(img);
        else if (parent) fill(parent);
        break;
      }
      case "IMG":
        if (el.loading === "lazy" && el.isConnected) near.observe(el);
        else picture(el);
        break;
      case "AUDIO":
      case "VIDEO":
        if (el.preload === "auto") film(el);
        break;
      case "SCRIPT":
        // The site finds its scripts by the name that they had.
        el.dataset.file = names.src;
        setter(HTMLScriptElement, "src").call(
          el,
          await addressOf(inside(names.src)),
        );
        break;
      case "LINK":
        // Anything else is a hint to load a file early.
        if (el.rel === "stylesheet")
          setter(HTMLLinkElement, "href").call(
            el,
            await addressOf(inside(names.href), "text/css", styles),
          );
        break;
      default:
        setAttribute.call(el, "href", await addressOf(inside(names.href)));
    }
  };

  /* ------------------------------------------------ standing between */

  Element.prototype.setAttribute = function (name, value) {
    if (!take(this, String(name).toLowerCase(), value))
      setAttribute.call(this, name, value);
  };
  for (const [type, name] of [
    [HTMLImageElement, "src"],
    [HTMLImageElement, "srcset"],
    [HTMLLinkElement, "href"],
    [HTMLMediaElement, "src"],
    [HTMLScriptElement, "src"],
    [HTMLSourceElement, "src"],
    [HTMLSourceElement, "srcset"],
  ]) {
    const own = Object.getOwnPropertyDescriptor(type.prototype, name);
    Object.defineProperty(type.prototype, name, {
      ...own,
      set(value) {
        if (!take(this, name, value)) own.set.call(this, value);
      },
    });
  }
  // A script goes by the name that the site gave it.
  const { getAttribute } = Element.prototype;
  HTMLScriptElement.prototype.getAttribute = function (name) {
    return (
      (name === "src" && this.dataset.file) || getAttribute.call(this, name)
    );
  };
  Object.defineProperty(HTMLScriptElement.prototype, "src", {
    ...Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src"),
    get() {
      const name = this.getAttribute("src");
      return name === null ? "" : new URL(name, location.href).href;
    },
  });
  const { decode } = HTMLImageElement.prototype;
  HTMLImageElement.prototype.decode = async function () {
    await Promise.resolve();
    await jobs.get(this)?.done;
    return decode.call(this);
  };
  const { play } = HTMLMediaElement.prototype;
  HTMLMediaElement.prototype.play = function () {
    // Within the tap itself, so that the browser allows sound later as well.
    const first = play.call(this);
    const job = !this.getAttribute("src") && film(this);
    if (!job) return first;
    first.catch(() => {});
    return job.then(() => play.call(this));
  };
  const { fetch } = window;
  window.fetch = async (input, options) => {
    const address = new URL(input.url ?? input, location.href).href;
    const path = inside(address);
    const method = options?.method ?? input.method ?? "GET";
    if (path === undefined || method !== "GET") return fetch(input, options);
    const answer = await serve(open, path);
    return Object.defineProperty(answer, "url", { value: address });
  };
  const paint = async (el) => {
    const style = el.getAttribute("style");
    if (!style?.includes(ROOT)) return;
    const painted = await withFiles(style, location.href);
    if (el.getAttribute("style") === style && painted !== style)
      setAttribute.call(el, "style", painted);
  };

  /* -------------------------------------------------------- the page */

  const url = new URL(target, location.href);
  let path = inside(url);
  if (open.files[`${path}/index.html`]) {
    path += "/";
    url.pathname += "/";
  }
  if (path && !path.endsWith("/") && open.files[path]) {
    // Not a page but a file, such as a list to download.
    location.replace(await addressOf(path));
    return;
  }
  const page = new DOMParser().parseFromString(await textOf(path), "text/html");
  const all = (selector) => [...page.querySelectorAll(selector)];
  for (const el of all("link[rel=preload], link[rel=icon], script[nomodule]"))
    el.remove();
  await Promise.all([
    ...all("script[src]").map(async (el) => {
      const name = el.getAttribute("src");
      const script = page.createElement("script");
      script.dataset.file = name;
      setAttribute.call(script, "src", await addressOf(inside(name)));
      // The site looks for this one, but it does nothing.
      el.type = "locked";
      el.after(script);
    }),
    ...all("link[rel=stylesheet]").map(async (el) => {
      const style = page.createElement("style");
      style.textContent = await styles(inside(el.getAttribute("href")));
      setAttribute.call(el, "disabled", "");
      el.after(style);
    }),
    ...all("[style*='url(']").map(async (el) => {
      const painted = await withFiles(el.getAttribute("style"), url);
      setAttribute.call(el, "style", painted);
    }),
  ]);
  for (const el of all("img, source, video, audio, image"))
    for (const name of NAMES[el.tagName] ?? []) {
      const value = el.getAttribute(name);
      if (value === null) continue;
      el.removeAttribute(name);
      setAttribute.call(el, `data-file-${name}`, value);
    }
  // A picture that is still on its way shows no text in its place.
  page.head.append(
    Object.assign(page.createElement("style"), {
      textContent: "img:not([src]) { color: transparent; }",
    }),
  );

  history.replaceState(null, "", url);
  document.open();
  document.addEventListener("DOMContentLoaded", () => {
    for (const name of ["src", "srcset", "href"])
      for (const el of document.querySelectorAll(`[data-file-${name}]`))
        take(el, name, getAttribute.call(el, `data-file-${name}`));
    new MutationObserver((changes) => {
      for (const { type, target: el, addedNodes } of changes)
        if (type === "attributes") paint(el);
        else
          for (const node of addedNodes)
            for (const one of node.querySelectorAll?.("[style]") ?? [])
              paint(one);
    }).observe(document, {
      attributeFilter: ["style"],
      childList: true,
      subtree: true,
    });
  });
  document.write(`<!doctype html>${page.documentElement.outerHTML}`);
  document.close();
};
