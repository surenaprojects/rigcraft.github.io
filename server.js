import { createReadStream, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompress, gzip } from "node:zlib";
import { promisify } from "node:util";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.env.PORT) || 4173;
const brotli = promisify(brotliCompress);
const deflate = promisify(gzip);
const compressedCache = new Map();
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};
// Serve only files explicitly listed for local development.
const publicFiles = new Set([
  "index.html",
  "styles.css",
  "favicon.svg",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
  "social-preview.png",
  "robots.txt",
  "site.webmanifest",
  "src/app.js",
  "src/calculator.js",
  "src/catalog.js",
  "src/i18n.js",
  "src/game-catalog.js",
  "src/performance.js",
  "src/gamepad-core.js",
  "src/gamepad-ui.js",
]);
const compressibleExtensions = new Set([".css", ".html", ".js", ".svg", ".txt", ".webmanifest"]);

function encodingQuality(header, encoding) {
  const entries = header.split(",").map((part) => part.trim().split(";"));
  const explicit = entries.find(([name]) => name.toLowerCase() === encoding);
  const wildcard = entries.find(([name]) => name.trim() === "*");
  const entry = explicit ?? wildcard;
  if (!entry) return 0;
  const quality = entry.slice(1).map((value) => value.trim().match(/^q=(0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/i)?.[1]).find(Boolean);
  return quality === undefined ? 1 : Number(quality);
}

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }
  // Confine decoded request paths to the project root before applying the allowlist.
  const filePath = resolve(root, `.${pathname === "/" ? "/index.html" : pathname}`);
  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  const publicPath = relative(root, filePath).split(sep).join("/");
  if (!publicFiles.has(publicPath)) {
    response.writeHead(404).end("Not found");
    return;
  }
  let stats;
  try {
    stats = statSync(filePath);
    if (!stats.isFile()) throw new Error("Not a file");
  } catch {
    response.writeHead(404).end("Not found");
    return;
  }
  const headers = {
    "Cache-Control": publicPath === "index.html" ? "no-cache" : "public, max-age=3600",
    "Content-Length": String(stats.size),
    "Content-Type": contentTypes[extname(filePath)] ?? "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.cloudflare.steamstatic.com https://shared.akamai.steamstatic.com https://shared.fastly.steamstatic.com https://www.rockstargames.com https://blz-contentstack-images.akamaized.net https://bnetcmsus-a.akamaihd.net https://egw.news https://gfn.co.kr https://images.launchbox-app.com https://cdn.mobygames.com https://store-images.s-microsoft.com; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  };
  if (request.method === "HEAD") {
    response.writeHead(200, headers);
    response.end();
    return;
  }
  const acceptEncoding = request.headers["accept-encoding"] ?? "";
  if (compressibleExtensions.has(extname(filePath))) {
    headers["Vary"] = "Accept-Encoding";
    try {
      const source = await readFile(filePath);
      const supportedEncodings = [
        ["br", encodingQuality(acceptEncoding, "br")],
        ["gzip", encodingQuality(acceptEncoding, "gzip")],
      ].filter(([, quality]) => quality > 0).sort((a, b) => b[1] - a[1]);
      const [encoding] = supportedEncodings[0] ?? [];
      if (encoding) {
        const cacheKey = `${filePath}:${stats.mtimeMs}:${encoding}`;
        let compressed = compressedCache.get(cacheKey);
        if (!compressed) {
          compressed = encoding === "br" ? await brotli(source) : await deflate(source);
          if (compressedCache.size >= 64) compressedCache.delete(compressedCache.keys().next().value);
          compressedCache.set(cacheKey, compressed);
        }
        headers["Content-Encoding"] = encoding;
        headers["Content-Length"] = String(compressed.length);
        response.writeHead(200, headers);
        response.end(compressed);
        return;
      }
    } catch {
      // Fall through to streaming if compression or reading fails.
    }
  }
  response.writeHead(200, headers);
  createReadStream(filePath).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`Rigcraft is available at http://127.0.0.1:${port}`);
});
