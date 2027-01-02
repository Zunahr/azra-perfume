import { urlSlug } from "../scripts/url-slugs.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { onRequestGet } from "../functions/api/catalog.js";

const catalogue = JSON.parse(await readFile("data/catalog.json", "utf8"));
const generatedScript = await readFile("scripts/storefront.js", "utf8");
const generatedPage = await readFile("index.html", "utf8");
const routes = JSON.parse(await readFile("dist/_routes.json", "utf8"));
const sitemap = await readFile("sitemap.xml", "utf8");
const builtSitemap = await readFile("dist/sitemap.xml", "utf8");
const productPageScript = await readFile("scripts/product-page.js", "utf8");

test("seed preserves approved products, ten variants, prices, and named combos", () => {
  assert.deepEqual(catalogue.products.map((product) => product.name.en), ["Oriental Oud", "Oud Noor", "Rose Milk", "Sage Reserve", "Golden Reverie"]);
  assert.equal(catalogue.products.reduce((sum, product) => sum + product.variants.length, 0), 10);
  assert.ok(catalogue.products.every((product) => product.variants.every((variant) => variant.priceBdt === (variant.sizeMl === 6 ? 449 : 549))));
  assert.deepEqual(catalogue.combos.map((combo) => [combo.id, combo.priceBdt]), [["oud-duo", 870], ["rose-oud", 870], ["pick-2", 870], ["pick-3", 1290], ["all-5", 2130]]);
});

test("Pages catalogue API returns up to 100 active products and related data", async () => {
  const manyProducts = Array.from({ length: 105 }, (_, index) => ({ id: `product-${index}`, name_en: `Product ${index}`,
    name_bn: `পণ্য ${index}`, description_en: "Description", description_bn: "বর্ণনা", colour: "olive", sort_order: index }));
  const variants = manyProducts.map((product) => ({ id: `${product.id}-6`, product_id: product.id, size_ml: 6, price_bdt: 399, in_stock: 1 }));
  const queries = {
    "FROM products": manyProducts.slice(0, 100),
    "FROM variants": variants,
    "FROM product_images": [{ id: "photo", product_id: "product-0", variant_id: "product-0-6", local_path: "/photo.webp", label_en: "Photo", label_bn: "ছবি" }],
    "FROM combos WHERE": [{ id: "pick-2", name_en: "Pick Any 2", name_bn: "যেকোনো ২টি", price_bdt: 749, pick_count: 2 }],
    "FROM combo_products": [],
    "FROM settings": [{ key: "whatsapp_number", value: '"01712345678"' }, { key: "show_whatsapp_button", value: "false" },
      { key: "delivery_charge", value: "null" }, { key: "delivery_charges", value: '{"Dhaka":60}' }],
  };
  const db = { prepare(query) { return { async all() {
    const key = Object.keys(queries).find((candidate) => query.includes(candidate));
    return { results: queries[key] ?? [] };
  } }; } };
  const response = await onRequestGet({ env: { DB: db } });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.products.length, 100);
  assert.equal(body.products[0].variants[0].sizeMl, 6);
  assert.equal(body.products[0].images[0].variantSizeMl, 6);
  assert.equal(body.combos[0].pickCount, 2);
  assert.equal(body.settings.deliveryCharge, null);
  assert.equal(body.settings.whatsappNumber, "8801712345678");
  assert.equal(body.settings.showWhatsAppButton, false);
  assert.deepEqual(body.settings.deliveryCharges, { Dhaka: 60 });
  assert.equal(body.products[0].images[0].src, "/photo.webp");
  assert.match(response.headers.get("cache-control"), /s-maxage=30/);
});

test("catalogue defaults WhatsApp settings only when the settings are absent", async () => {
  const DB = { prepare: () => ({ all: async () => ({ results: [] }) }) };
  const body = await (await onRequestGet({ env: { DB } })).json();
  assert.equal(body.settings.whatsappNumber, "8801325996717");
  assert.equal(body.settings.showWhatsAppButton, true);
});

test("catalogue hides fixed combos with unavailable members and keeps purchasable sets", async () => {
  const queryRows = {
    "FROM products": ["a", "b", "c"].map((id) => ({ id, name_en: id, name_bn: id, description_en: "", description_bn: "", colour: "", sort_order: 0 })),
    "FROM variants": ["a", "b"].map((id) => ({ id: `${id}-6`, product_id: id, size_ml: 6, price_bdt: 399, in_stock: 1 })).concat([{ id: "c-6", product_id: "c", size_ml: 6, price_bdt: 399, in_stock: 0 }]),
    "FROM product_images": [],
    "FROM combos WHERE": [
      { id: "fixed-good", name_en: "Good", name_bn: "Good", price_bdt: 700, pick_count: null },
      { id: "fixed-bad", name_en: "Bad", name_bn: "Bad", price_bdt: 700, pick_count: null },
      { id: "pick-2", name_en: "Pick 2", name_bn: "Pick 2", price_bdt: 700, pick_count: 2 },
      { id: "pick-3", name_en: "Pick 3", name_bn: "Pick 3", price_bdt: 900, pick_count: 3 },
    ],
    "FROM combo_products": [
      { combo_id: "fixed-good", product_id: "a" }, { combo_id: "fixed-good", product_id: "b" },
      { combo_id: "fixed-bad", product_id: "a" }, { combo_id: "fixed-bad", product_id: "c" },
    ],
    "FROM settings": [],
  };
  const DB = { prepare(query) { return { all: async () => ({ results: queryRows[Object.keys(queryRows).find((key) => query.includes(key))] || [] }) }; } };
  const body = await (await onRequestGet({ env: { DB } })).json();
  assert.deepEqual(body.combos.map((combo) => combo.id), ["fixed-good", "pick-2"]);
});

test("sitemap lists the homepage and all five canonical product routes", async () => {
  const routes = ["oriental-oud", "oud-noor", "rose-milk", "hugo-boss", "dolce-vita"];
  for (const route of routes) {
    assert.match(sitemap, new RegExp(`https://azraperfume\\.com/products/${urlSlug(route)}</loc>`));
    const page = await readFile(`products/${urlSlug(route)}/index.html`, "utf8");
    assert.match(page, new RegExp(`href="https://azraperfume\\.com/products/${urlSlug(route)}" rel="canonical"`));
    assert.match(page, /<title>[^<]+<\/title>/);
    assert.match(page, /name="description"/);
  }
  assert.match(sitemap, /https:\/\/azraperfume\.com\//);
  assert.equal(builtSitemap, sitemap);
});

test("product pages wire gallery viewers and route mobile section links to visible homepage sections", () => {
  assert.match(productPageScript, /data-lightbox-open/);
  assert.match(productPageScript, /function openLightbox\(/);
  assert.match(productPageScript, /data-lightbox-previous/);
  assert.match(productPageScript, /data-lightbox-next/);
  for (const section of ["collection", "combos", "about"]) {
    assert.match(productPageScript, new RegExp(`/\\#${section}.*mobile-${section}`));
    assert.match(generatedPage, new RegExp(`id="mobile-${section}"`));
  }
});

test("the storefront renders catalogue items into the original desktop card templates", () => {
  assert.match(generatedPage, /template data-stitch-product-template="0"/);
  assert.match(generatedPage, /id="desktop-product-list"/);
  assert.match(generatedScript, /function renderDesktopProducts\(\)/);
  assert.match(generatedScript, /products\.forEach\(\(product, index\)/);
  assert.match(generatedScript, /renderMobileProducts\(\)/);
  assert.match(generatedScript, /fetch\("\/api\/catalog"/);
  assert.deepEqual(routes, { version: 1, include: ["/api/*"], exclude: [] });
});
