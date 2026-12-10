import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("../", import.meta.url)));
const outputDirectory = join(projectRoot, "dist");
// Stage only the assets intended for the public site.
const assets = [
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
];

// Prevent a bad output path from deleting the source tree.
if (resolve(outputDirectory) === projectRoot) {
  throw new Error("Refusing to overwrite the project root.");
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(join(outputDirectory, "src"), { recursive: true });

for (const asset of assets) {
  await cp(join(projectRoot, asset), join(outputDirectory, asset));
}

const configuredBaseUrl = process.env.SITE_BASE_URL;
if (configuredBaseUrl) {
  const parsedBaseUrl = new URL(configuredBaseUrl);
  if (parsedBaseUrl.protocol !== "https:" || parsedBaseUrl.search || parsedBaseUrl.hash) {
    throw new Error("SITE_BASE_URL must be an HTTPS URL without a query string or fragment.");
  }
  const siteBaseUrl = new URL(parsedBaseUrl.pathname.endsWith("/")
    ? parsedBaseUrl.pathname
    : `${parsedBaseUrl.pathname}/`, parsedBaseUrl.origin).href;
  const indexPath = join(outputDirectory, "index.html");
  let html = await readFile(indexPath, "utf8");
  html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*("\s*\/?>)/i, (_match, prefix, suffix) => `${prefix}${siteBaseUrl}${suffix}`);
  html = html.replace(/(<meta\s+property="og:url"\s+content=")[^"]*("\s*\/?>)/i, (_match, prefix, suffix) => `${prefix}${siteBaseUrl}${suffix}`);
  const socialImageUrl = new URL("social-preview.png", siteBaseUrl).href;
  html = html.replace(/(<meta\s+property="og:image"\s+content=")[^"]*("\s*\/?>)/i, (_match, prefix, suffix) => `${prefix}${socialImageUrl}${suffix}`);
  html = html.replace(/(<meta\s+name="twitter:image"\s+content=")[^"]*("\s*\/?>)/i, (_match, prefix, suffix) => `${prefix}${socialImageUrl}${suffix}`);
  // Rewrite every JSON-LD block so additional schema types stay valid too.
  html = html.replace(/(<script\s+type="application\/ld\+json"\s*>)([\s\S]*?)(<\/script>)/gi, (_match, open, json, close) => {
    try {
      const data = JSON.parse(json);
      if (data.url) data.url = siteBaseUrl;
      if (data.mainEntityOfPage) data.mainEntityOfPage = siteBaseUrl;
      for (const key of ["image", "screenshot"]) {
        if (typeof data[key] === "string") data[key] = new URL(data[key], siteBaseUrl).href;
      }
      return `${open}\n      ${JSON.stringify(data, null, 2).replaceAll("\n", "\n      ")}\n    ${close}`;
    } catch {
      return _match;
    }
  });
  await writeFile(indexPath, html);

  const sitemapUrl = new URL("sitemap.xml", siteBaseUrl).href;
  const sitemapLocation = siteBaseUrl.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const lastModified = new Date().toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${sitemapLocation}</loc><lastmod>${lastModified}</lastmod></url></urlset>\n`;
  await writeFile(join(outputDirectory, "sitemap.xml"), sitemap);

  const robotsPath = join(outputDirectory, "robots.txt");
  const robots = (await readFile(robotsPath, "utf8")).split(/\r?\n/).filter((line) => !/^sitemap:/i.test(line));
  while (robots.length && !robots.at(-1)) robots.pop();
  robots.push(`Sitemap: ${sitemapUrl}`, "");
  await writeFile(robotsPath, robots.join("\n"));
}

await writeFile(join(outputDirectory, ".nojekyll"), "");
console.log(`Prepared ${assets.length} public assets in ${outputDirectory}`);
