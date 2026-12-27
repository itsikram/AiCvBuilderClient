// Serves the built site (dist/) as a Node.js app, for hosts that run `npm start` instead of
// serving static files through Apache. Mirrors the rules scripts/prerender.mjs writes to
// dist/.htaccess: clean URLs for prerendered pages, the SPA shell for app routes, real 404s,
// and the same caching and security headers. No dependencies, so `npm start` needs only Node.
//
// For search engines it also answers conditional requests with 304 (Googlebot re-checks pages with
// If-None-Match / If-Modified-Since, so unchanged pages cost it almost nothing and it can crawl
// more of the site), compresses with Brotli, and redirects "/index.html" style duplicates.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const port = process.env.PORT || 3000;
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");

// No host-based noindex here. GoDaddy can put its own proxy in front of this app and pass its
// preview host (*.airoapp.ai) as the Host header for https://aicvbuilderbd.online too, which would
// have sent noindex for the real site. Preview copies are handled by the canonical link every
// prerendered page carries, which points Google at https://aicvbuilderbd.online.

const APP_ROUTE = /^\/(dashboard|admin|forgot-password|reset-password|verify-email|r)(\/.*)?$/;
// Files in dist/ that are not pages: the app shell and the build manifest. Asked for directly,
// they are kept out of the index (the shell is still served, indexable, for new blog posts).
const NOT_PAGES = new Set(["/spa.html", "/prerender-manifest.json"]);
// Blog posts and job circulars published since the last build
const NEW_POST = /^\/(?:bn\/)?(blog|jobs)\/([A-Za-z0-9-]+)$/;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".pdf": "application/pdf",
};
const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".webmanifest", ".xml", ".txt", ".svg"]);

/**
 * Slugs the API has published, per section, so that a post which doesn't exist (deleted, mistyped)
 * answers 404. It used to answer 200 with the home page's title, which Google reports as a "soft 404".
 * Read from the list endpoints: asking for one blog post counts as a view of it. The list is kept for
 * 30 seconds, so a flood of made-up URLs doesn't become a flood of API requests.
 */
const apiUrl = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dist, "prerender-manifest.json"), "utf8")).apiUrl;
  } catch {
    return undefined;
  }
})();
const SLUGS_MAX_AGE = 30_000;
const slugLists = {};

const fetchSlugs = async (section) => {
  const signal = AbortSignal.timeout(4_000);
  const slugs = new Set();
  let seen = 0;
  for (let page = 1; page <= 100; page++) {
    const res = await fetch(`${apiUrl}/${section === "blog" ? "blogs" : "jobs"}?limit=100&page=${page}`, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json();
    const items = section === "blog" ? data.blogs : data.jobs;
    items.forEach((item) => slugs.add(item.slug));
    seen += items.length;
    if (!items.length || seen >= data.total) break;
  }
  return slugs;
};

/** True or false when the API knows; null when it can't be reached, so a real new post never gets a 404. */
const postExists = async (section, slug) => {
  if (!apiUrl) return null;
  const known = slugLists[section];
  if (!known || Date.now() - known.at > SLUGS_MAX_AGE) {
    const slugs = fetchSlugs(section).catch((error) => {
      console.error(`Could not list ${section} posts:`, error.message);
      return null;
    });
    slugLists[section] = { at: Date.now(), slugs };
  }
  const slugs = await slugLists[section].slugs;
  return slugs && slugs.has(slug);
};

// The build writes the CSP (including the API origin) into .htaccess; reuse it so both stay in sync
const csp = (() => {
  try {
    return fs.readFileSync(path.join(dist, ".htaccess"), "utf8").match(/Content-Security-Policy "([^"]+)"/)?.[1];
  } catch {
    return undefined;
  }
})();

const SECURITY_HEADERS = {
  ...(csp && { "Content-Security-Policy": csp }),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
};

const isFile = (file) => {
  try {
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
};

/** Maps a URL path to a file in dist/, never outside it */
const resolve = (urlPath) => {
  const file = path.join(dist, path.normalize(urlPath));
  return file === dist || file.startsWith(dist + path.sep) ? file : null;
};

const cacheControl = (urlPath, ext) =>
  urlPath.startsWith("/assets/")
    ? "public, max-age=31536000, immutable"
    : !ext || [".html", ".json", ".xml", ".txt"].includes(ext)
      ? "no-cache"
      : "public, max-age=86400";

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);

// Each file is read, hashed and compressed once, then answered from memory (dist/ is a few MB).
// The old code gzipped every response again as it streamed, which cost CPU and time on each hit.
const cache = new Map();
const load = (file) => {
  const stat = fs.statSync(file);
  const hit = cache.get(file);
  if (hit && hit.mtimeMs === stat.mtimeMs && hit.size === stat.size) return hit;
  const raw = fs.readFileSync(file);
  const entry = {
    mtimeMs: stat.mtimeMs,
    size: stat.size,
    raw,
    // From the content, so a redeploy that didn't change a page keeps its ETag
    etag: `W/"${crypto.createHash("sha1").update(raw).digest("base64url").slice(0, 20)}"`,
    // HTTP dates have no milliseconds
    lastModified: new Date(Math.floor(stat.mtimeMs / 1000) * 1000),
    encoded: {},
  };
  cache.set(file, entry);
  return entry;
};

const encode = (entry, encoding) =>
  (entry.encoded[encoding] ??=
    encoding === "br"
      ? brotli(entry.raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: entry.raw.length } })
      : gzip(entry.raw, { level: 9 }));

/** True when the copy the client already has (browser cache or Googlebot's last crawl) is current */
const notModified = (req, entry) => {
  const ifNoneMatch = req.headers["if-none-match"];
  if (ifNoneMatch) {
    const strip = (tag) => tag.trim().replace(/^W\//, "");
    return ifNoneMatch.split(",").some((tag) => tag.trim() === "*" || strip(tag) === strip(entry.etag));
  }
  const since = Date.parse(req.headers["if-modified-since"] || "");
  return !Number.isNaN(since) && entry.lastModified.getTime() <= since;
};

const send = async (req, res, file, status = 200, extraHeaders = {}) => {
  const ext = path.extname(file).toLowerCase();
  const entry = load(file);
  const headers = {
    ...SECURITY_HEADERS,
    "Content-Type": TYPES[ext] || "application/octet-stream",
    "Cache-Control": cacheControl(req.url, path.extname(req.url.split("?")[0])),
    ETag: entry.etag,
    "Last-Modified": entry.lastModified.toUTCString(),
    Vary: "Accept-Encoding",
    ...extraHeaders,
  };
  if (status === 200 && notModified(req, entry)) {
    res.writeHead(304, headers);
    return res.end();
  }

  const accepts = req.headers["accept-encoding"] || "";
  const encoding = !COMPRESSIBLE.has(ext) ? null : /\bbr\b/.test(accepts) ? "br" : /\bgzip\b/.test(accepts) ? "gzip" : null;
  const body = encoding ? await encode(entry, encoding) : entry.raw;
  res.writeHead(status, { ...headers, ...(encoding && { "Content-Encoding": encoding }), "Content-Length": body.length });
  res.end(req.method === "HEAD" ? undefined : body);
};

// A Location that starts with "//" or "/\" is another site to a browser, so a request for
// "//evil.example/" made the trailing-slash redirect below send visitors to evil.example (an
// open redirect, which spammers look for). One leading slash keeps every redirect on this host.
const redirect = (res, location) => {
  res.writeHead(301, { Location: location.replace(/^[/\\]+/, "/") });
  res.end();
};

const server = http.createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error(`${req.method} ${req.url}:`, error);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server error");
  });
});

async function handle(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end();
  }

  // "www.example.com" -> "example.com", like .htaccess, so search engines see one copy of the site
  const host = req.headers.host || "";
  if (/^www\./i.test(host)) return redirect(res, `https://${host.slice(4)}${req.url}`);

  const [rawPath, query] = req.url.split(/\?(.*)/s);
  let urlPath;
  try {
    urlPath = decodeURIComponent(rawPath);
  } catch {
    urlPath = null;
  }
  const file = urlPath && resolve(urlPath);
  if (!file) {
    res.writeHead(400);
    return res.end();
  }
  const search = query ? `?${query}` : "";

  // "/index.html" -> "/", "/about/index.html" -> "/about": one URL per page
  if (/(^|\/)index\.html$/i.test(urlPath)) return redirect(res, (rawPath.replace(/\/?index\.html$/i, "") || "/") + search);

  if (isFile(file)) return send(req, res, file, 200, NOT_PAGES.has(urlPath) ? { "X-Robots-Tag": "noindex" } : {});

  // "/about/" -> "/about"
  if (urlPath.length > 1 && urlPath.endsWith("/")) return redirect(res, rawPath.replace(/\/+$/, "") + search);

  // Prerendered pages: "/about" -> /about/index.html
  const page = path.join(file, "index.html");
  if (isFile(page)) return send(req, res, page);

  // Client-rendered app sections and shared CVs: SPA shell, kept out of the index
  if (APP_ROUTE.test(urlPath)) return send(req, res, path.join(dist, "spa.html"), 200, { "X-Robots-Tag": "noindex" });

  // The app shell in both cases: it shows the post, or the "not found" page if there is none
  const post = urlPath.match(NEW_POST);
  if (post) return send(req, res, path.join(dist, "spa.html"), (await postExists(post[1], post[2])) === false ? 404 : 200);

  const notFound = path.join(dist, "404.html");
  if (isFile(notFound)) return send(req, res, notFound, 404);
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
}

if (!isFile(path.join(dist, "index.html"))) {
  console.warn("dist/index.html is missing; run `npm run build` before `npm start`");
}

server.listen(port, () => {
  console.log(`AI CV Builder BD site running on port ${port}`);
});
