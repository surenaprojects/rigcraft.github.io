import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
const manifest = JSON.parse(await readFile(new URL("site.webmanifest", root), "utf8"));
const robots = await readFile(new URL("robots.txt", root), "utf8");

test("core search and social metadata is present", () => {
  assert.match(html, /<title>[^<]+<\/title>/i);
  assert.match(html, /<meta\s+name="description"\s+content="[^"]{80,}"/i);
  assert.match(html, /<link\s+rel="canonical"\s+href="[^"]+"/i);
  assert.match(html, /<meta\s+property="og:title"\s+content="[^"]+"/i);
  assert.match(html, /<meta\s+property="og:url"\s+content="[^"]+"/i);
  assert.match(html, /<meta\s+property="og:image"\s+content="[^"]+"/i);
  assert.match(html, /<meta\s+property="og:image:width"\s+content="1200"/i);
  assert.match(html, /<meta\s+property="og:image:height"\s+content="630"/i);
  assert.match(html, /<meta\s+name="twitter:card"\s+content="summary_large_image"/i);
  assert.match(html, /<meta\s+name="twitter:image"\s+content="[^"]+"/i);
  assert.match(html, /<meta\s+name="robots"\s+content="index, follow/i);
});

test("page has one H1 and crawlable guide content", () => {
  assert.equal((html.match(/<h1\b/gi) ?? []).length, 1);
  assert.match(html, /id="guide-title"/);
  assert.match(html, /<details>/);
  assert.match(html, /class="guide-grid"/);
});

test("JSON-LD blocks are valid and cover the app plus FAQ", () => {
  const blocks = [...html.matchAll(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script>/gi)]
    .map((match) => JSON.parse(match[1]));
  const types = blocks.map((block) => block["@type"]);
  assert.ok(types.includes("WebApplication"));
  assert.ok(types.includes("FAQPage"));

  const app = blocks.find((block) => block["@type"] === "WebApplication");
  assert.ok(app.featureList.length >= 10);
  assert.equal(app.offers.price, "0");
  assert.ok(app.inLanguage.includes("en"));

  const faq = blocks.find((block) => block["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, 4);
  assert.ok(faq.mainEntity.every((question) => question.acceptedAnswer.text.length > 40));
});

test("web manifest lists installable PNG and maskable icons", async () => {
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "./");
  assert.ok(manifest.categories.includes("utilities"));
  const sizes = manifest.icons.map((icon) => icon.sizes);
  assert.ok(sizes.includes("192x192"));
  assert.ok(sizes.includes("512x512"));
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));

  for (const icon of manifest.icons) {
    const path = new URL(icon.src.replace(/^\.\//, ""), root);
    assert.ok((await stat(path)).isFile(), `${icon.src} should exist`);
  }
});

test("social preview is a 1200x630 PNG", async () => {
  const image = await readFile(new URL("social-preview.png", root));
  assert.equal(image.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
});

test("robots.txt is crawlable", () => {
  assert.match(robots, /User-agent:\s*\*/i);
  assert.match(robots, /Allow:\s*\//i);
});
