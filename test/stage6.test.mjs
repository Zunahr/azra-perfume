import { urlSlug } from "../scripts/url-slugs.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const catalog = JSON.parse(await readFile("data/catalog.json", "utf8"));
const wrangler = JSON.parse(await readFile("wrangler.jsonc", "utf8"));
const migration = await readFile("migrations/0006_static_product_images.sql", "utf8");
const galleryMigration = await readFile("migrations/0007_product_gallery_images.sql", "utf8");
const backupGuide = await readFile("BACKUP_SETUP.md", "utf8");

test("every product image is a committed WebP file with static Pages path", async () => {
  assert.equal(catalog.products.length, 5);
  for (const product of catalog.products) {
    assert.equal(product.images.length, 5);
    assert.deepEqual(new Set(product.images.filter((image) => image.variantId).map((image) => image.variantId)),
      new Set(product.variants.map((variant) => variant.id)));
    for (const image of product.images) {
      assert.match(image.localPath, /^\/assets\/products\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/);
      const sourceBytes = await readFile(`.${image.localPath}`);
      const deployedBytes = await readFile(`dist${image.localPath}`);
      assert.deepEqual(deployedBytes, sourceBytes);
      const bytes = deployedBytes;
      assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    }
  }
});

test("Pages has isolated preview and production D1 bindings with no object storage", () => {
  assert.equal(wrangler.d1_databases[0].database_name, "azra-premium-local");
  assert.deepEqual(wrangler.env.preview.d1_databases[0], {
    binding: "DB", database_name: "azra-premium-preview",
    database_id: "d06ef219-8a0f-401c-b7b6-70833d41887f", migrations_dir: "migrations",
  });
  assert.notEqual(wrangler.env.preview.d1_databases[0].database_id, wrangler.env.production.d1_databases[0].database_id);
  assert.equal("r2_buckets" in wrangler, false);
  assert.equal("r2_buckets" in wrangler.env.preview, false);
  assert.equal("r2_buckets" in wrangler.env.production, false);
});

test("forward migration replaces legacy storage keys with committed static paths", () => {
  assert.match(migration, /ALTER TABLE product_images DROP COLUMN r2_key;/);
  for (const product of catalog.products) {
    for (const image of product.images) {
      const source = image.id.endsWith("-6-studio") ? galleryMigration : migration;
      assert.match(source, new RegExp(`'${image.id}'[\\s\\S]{0,180}'${image.localPath}'`));
    }
  }
});

test("five canonical product pages have responsive layouts and sharing metadata", async () => {
  for (const product of catalog.products) {
    const html = await readFile(`products/${urlSlug(product.id)}/index.html`, "utf8");
    assert.match(html, new RegExp(`https://azraperfume\\.com/products/${urlSlug(product.id)}`));
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:description"/);
    assert.match(html, /id="product-desktop-layout"/);
    assert.match(html, /id="product-mobile-layout"/);
    assert.doesNotMatch(html, /cdn\.tailwindcss\.com|googleusercontent\.com/);
    assert.ok(html.includes(`/assets/products/${product.id}/`));
  }
});

test("manual Linux backup guide exports preview and restores only to an empty database", () => {
  assert.match(backupGuide, /Linux Mint/);
  assert.match(backupGuide, /d1 export DB --remote --env preview/);
  assert.match(backupGuide, /d1 execute AZRA-EMPTY-RESTORE-DB --remote --file/);
  assert.match(backupGuide, /off-peak/);
  assert.match(backupGuide, /outside the Git repository/);
});
