import { urlSlug } from "../scripts/url-slugs.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { articles } from "../scripts/journal-content.mjs";

const seed = JSON.parse(await readFile("data/catalog.json", "utf8"));
const sitemap = await readFile("sitemap.xml", "utf8");
const robots = await readFile("robots.txt", "utf8");
const extractSchema = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));

test("public product pages have unique metadata, canonicals and source-level priced ProductGroup data", async () => {
  const titles = new Set(); const descriptions = new Set();
  for (const product of seed.products) {
    const html = await readFile(`products/${urlSlug(product.id)}/index.html`, "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta content="([^"]+)" name="description"\/>/)?.[1];
    assert.ok(title); assert.ok(description);
    assert.ok(!titles.has(title)); assert.ok(!descriptions.has(description));
    titles.add(title); descriptions.add(description);
    assert.ok(html.includes(`https://azraperfume.com/products/${urlSlug(product.id)}`));
    const graph = extractSchema(html).flatMap((schema) => schema["@graph"] || [schema]);
    const group = graph.find((item) => item["@type"] === "ProductGroup");
    assert.equal(group.name, product.name.en);
    assert.equal(group.hasVariant.length, 2);
    assert.deepEqual(group.hasVariant.map((variant) => [variant.size.value, variant.offers.priceCurrency, variant.offers.price]), product.variants.map((variant) => [variant.sizeMl, "BDT", String(variant.priceBdt)]));
    assert.ok(group.hasVariant.every((variant) => variant.offers.availability === "https://schema.org/InStock"));
  }
});

test("homepage and all journal routes have crawlable metadata and valid initial-source JSON-LD", async () => {
  const pages = ["index.html", "journal/index.html", ...seed.products.map((product) => `products/${urlSlug(product.id)}/index.html`)];
  assert.equal(articles.length, 8);
  for (const article of articles) pages.push(`journal/${article.slug}/index.html`);
  const titles = new Set();
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title); assert.ok(!titles.has(title)); titles.add(title);
    assert.match(html, /name="description"/);
    assert.ok(extractSchema(html).length > 0, `${page} needs JSON-LD in initial HTML`);
  }
  const landing = await readFile("journal/index.html", "utf8");
  assert.equal((landing.match(/class="journal-card(?: journal-card-featured)?"/g) || []).length, 8);
  for (const article of articles) {
    const route = `/journal/${article.slug}/`;
    assert.ok(sitemap.includes(`https://azraperfume.com${route}`));
    const html = await readFile(`journal/${article.slug}/index.html`, "utf8");
    assert.match(html, /class="journal-prose"/);
    assert.match(html, new RegExp(`src="${article.coverImage.replaceAll("/", "\\/")}"`));
    assert.match(html, new RegExp(`width="${article.coverWidth}" height="${article.coverHeight}"`));
    assert.doesNotMatch(html, /Hugo Boss|Dolce Vita|Tk 399|Tk 749|Tk 1,049/);
    for (const match of html.matchAll(/href="(\/journal\/[^"]+)"/g)) {
      const target = match[1].replace(/\/$/, "");
      assert.ok(target === "/journal" || await readFile(`.${target}/index.html`).then(() => true, () => false), `${article.slug} links to a real Journal route: ${target}`);
    }
  }
  const storyPage = await readFile(`journal/${articles[0].slug}/index.html`, "utf8");
  for (const product of seed.products) {
    assert.ok(storyPage.includes(product.name.en));
    assert.ok(storyPage.includes(`${product.variants.find((variant) => variant.sizeMl === 6).priceBdt}`));
    assert.ok(storyPage.includes(`${product.variants.find((variant) => variant.sizeMl === 10).priceBdt}`));
  }
  const allJournalHtml = [landing, ...await Promise.all(articles.map((article) => readFile(`journal/${article.slug}/index.html`, "utf8")))].join("\n");
  assert.doesNotMatch(allJournalHtml, /Hugo Boss|Dolce Vita|Tk 399|Tk 749|Tk 1,049/);
  const homepage = await readFile("index.html", "utf8");
  assert.equal((homepage.match(/class="azra-journal-home"/g) || []).length, 2);
  assert.equal((homepage.match(/class="azra-journal-home-stack"/g) || []).length, 2);
  for (const product of seed.products) {
    const html = await readFile(`products/${urlSlug(product.id)}/index.html`, "utf8");
    assert.match(html, /journal-product-reading/);
    assert.match(html, /href="\/journal\//);
  }
});

test("sitemap contains only intended public routes and robots protects private entry points", async () => {
  assert.equal((sitemap.match(/<loc>/g) || []).length, 16);
  assert.match(sitemap, /https:\/\/azraperfume\.com\//);
  assert.doesNotMatch(sitemap, /\/admin\/|\/checkout\/|\/api\//);
  assert.match(robots, /Disallow: \/admin\//);
  assert.match(robots, /Disallow: \/checkout\//);
  assert.match(robots, /Disallow: \/api\//);
  assert.match(await readFile("admin/index.html", "utf8"), /noindex,nofollow/);
  assert.match(await readFile("checkout/index.html", "utf8"), /noindex,nofollow/);
});
