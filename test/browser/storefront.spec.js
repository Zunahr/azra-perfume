import { urlSlug } from "../../scripts/url-slugs.mjs";
import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

const seed = JSON.parse(await readFile(new URL("../../data/catalog.json", import.meta.url), "utf8"));
const catalogue = {
  currency: "BDT",
  products: seed.products.map((product) => ({ ...product, images: product.images.map((image) => ({ ...image, variantSizeMl: product.variants.find((variant) => variant.id === image.variantId)?.sizeMl ?? null, src: image.localPath })) })),
  combos: seed.combos,
  settings: { whatsappNumber: "8801325996717", showWhatsAppButton: true, deliveryCharges: {}, deliveryAreas: ["Mirpur-10", "Sector 7", "Uttara, Dhaka"] },
};

async function mockCatalogue(page) {
  await page.route("**/api/catalog", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(catalogue) }));
}

for (const viewport of [{ name: "desktop", width: 1280, height: 900 }, { name: "mobile", width: 390, height: 844 }]) {
  test.describe(`${viewport.name} storefront`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("homepage renders catalogue, size-aware custom combo and website ordering", async ({ page }) => {
      await mockCatalogue(page);
      await page.goto("/");
      await expect(page.locator("h3:visible").filter({ hasText: "Oriental Oud" }).first()).toBeVisible();
      const prefix = viewport.name === "mobile" ? "mobile-" : "";
      await expect(page.locator(`#${prefix}combo-order-btn`)).toBeDisabled();
      await page.locator(`#${prefix}combo-grid [role=button]`).nth(0).click();
      await expect(page.locator(`#${prefix}combo-order-btn`)).toBeDisabled();
      await page.locator(`#${prefix}combo-grid [role=button]`).nth(1).click();
      await expect(page.locator(`#${prefix}combo-order-btn`)).toBeEnabled();
      await expect(page.locator(`#${prefix}combo-price-summary`)).toContainText("1,070");
    });

    test("Quick View switches size images and adds one selected bottle to cart", async ({ page }) => {
      await mockCatalogue(page);
      await page.goto("/");
      const trigger = viewport.name === "mobile"
        ? page.locator('#mobile-product-list article [onclick*="openQuickView"]').first()
        : page.locator('[onclick*="openQuickView(0)"]:visible').first();
      await trigger.click();
      const prefix = viewport.name === "mobile" ? "mobile-" : "";
      const dialog = page.locator(`#${prefix}quick-view-dialog`);
      await expect(dialog).toBeVisible();
      const image = dialog.locator(`#${prefix}qv-main-img`);
      await page.locator(`#${prefix}qv-size-6ml`).click();
      const sixImage = await image.getAttribute("src");
      await page.locator(`#${prefix}qv-size-10ml`).click();
      const tenImage = await image.getAttribute("src");
      expect(tenImage).not.toBe(sixImage);
      await page.locator(`#${prefix}qv-cart-btn`).click();
      await expect(dialog).not.toBeVisible();
      const cart = await page.evaluate(() => JSON.parse(localStorage.getItem("azra-cart-v1")));
      expect(cart).toHaveLength(1);
      expect(cart[0]).toMatchObject({ productId: "oriental-oud", sizeMl: 10, quantity: 1 });
      await page.goto("/checkout/");
      await expect(page.getByRole("heading", { name: "Your order" }).first()).toBeVisible();
      await expect(page.locator(".cart-line")).toContainText("Oriental Oud");
      await expect(page.locator(".cart-line")).toContainText("549");
    });

    test("Journal landing and all eight article routes have working feature images", async ({ page }) => {
      await mockCatalogue(page);
      const slugs = ["stories-behind-five-fragrances", "how-perfume-is-made", "how-azra-inspired-fragrances-are-prepared", "top-heart-base-notes", "layering-spray-fragrances", "fragrance-in-bangladesh-humidity", "combine-oud-floral-fresh", "choosing-inspired-fragrance"];
      await page.goto("/journal/");
      await expect(page.locator("h1:visible").first()).toBeVisible();
      const cards = page.locator(".journal-index-grid .journal-card");
      await expect(cards).toHaveCount(8);
      for (let index = 0; index < await cards.count(); index += 1) {
        const card = cards.nth(index);
        await expect(card.locator("a[href^='/journal/']").first()).toHaveAttribute("href", /\/journal\/[a-z0-9-]+\//);
        await card.locator("img").scrollIntoViewIfNeeded();
        expect(await card.locator("img").evaluate((img) => img.complete && img.naturalWidth > 0)).toBeTruthy();
      }
      for (const slug of slugs) {
        await page.goto(`/journal/${slug}/`);
        await expect(page.locator("h1:visible").first()).toBeVisible();
        const feature = page.locator("main img").first();
        await expect(feature).toBeVisible();
        expect(await feature.evaluate((img) => img.complete && img.naturalWidth > 0)).toBeTruthy();
        await expect(page.locator(".journal-related-grid .journal-card")).toHaveCount(2);
        for (const link of await page.locator(".journal-related-grid a[href^='/journal/']").all()) {
          await expect(link).toHaveAttribute("href", /\/journal\/[a-z0-9-]+\//);
        }
        expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      }
    });

    test("homepage editorial section and navigation link to the Journal", async ({ page }) => {
      await mockCatalogue(page);
      await page.goto("/");
      const homeJournal = page.locator(".azra-journal-home:visible").first();
      await expect(homeJournal).toBeVisible();
      await expect(homeJournal.locator(".journal-card")).toHaveCount(4);
      const journalImages = homeJournal.locator(".journal-card img");
      for (let index = 0; index < await journalImages.count(); index += 1) {
        const image = journalImages.nth(index);
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0)).toBe(true);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      await expect(homeJournal.locator('a[href="/journal/"]').first()).toBeVisible();
      await page.screenshot({ path: `/tmp/azra-journal-${viewport.name}.png`, fullPage: true });
      if (viewport.name === "mobile") {
        await page.locator('button[onclick*="mobile-nav-drawer"][onclick*="showModal"]').first().click();
        const drawer = page.locator("dialog[open]");
        const journalLink = drawer.locator('a[href*="journal"]');
        await expect(journalLink).toBeVisible();
        await expect(journalLink).toHaveAttribute("href", /journal\/$/);
        await drawer.locator('button[onclick*="close()"]:visible').click();
      } else {
        await expect(page.locator('nav[aria-label="Primary navigation"] a[href="/journal/"]')).toBeVisible();
      }
      await page.locator('footer a[href="/journal/"]:visible').first().click();
      await expect(page).toHaveURL(/\/journal\/$/);
    });

    for (const slug of ["oriental-oud", "oud-noor", "rose-milk", "hugo-boss", "dolce-vita"]) {
      test(`product route ${slug} loads, sizes and gallery work`, async ({ page }) => {
        page.on("console", (message) => { if (message.type() === "error") console.log(`browser: ${message.text()}`); });
        page.on("pageerror", (error) => console.log(`pageerror: ${error.message}`));
        await mockCatalogue(page);
        await page.goto(`/products/${urlSlug(slug)}/`);
        await expect(page.locator("h1:visible").first()).toBeVisible();
        await expect(page.locator(".journal-product-reading:visible")).toBeVisible();
        const comboHeading = page.getByRole("heading", { name: /Pair .* curated combo/ });
        await expect(comboHeading).toBeVisible();
        const comboSection = comboHeading.locator("xpath=ancestor::section[1]");
        await expect(comboSection.locator("article")).toHaveCount(catalogue.combos.filter((combo) => combo.productIds?.includes(slug) || combo.pickCount).length);
        const open = page.locator("[data-lightbox-open]:visible").first();
        await open.click();
        const dialog = page.locator("dialog:visible").first();
        await expect(dialog).toBeVisible();
        const caption = dialog.locator("[id$='lb-caption']");
        const firstCaption = await caption.textContent();
        await dialog.locator("[data-lightbox-next]").click();
        await expect(caption).not.toHaveText(firstCaption || "");
        await dialog.locator("[data-lightbox-previous]").click();
        await dialog.locator("[data-lightbox-close]").click();
        await expect(dialog).not.toBeVisible();
        await page.locator("[data-select-size='6']:visible").first().click();
        await expect(page.locator("[data-select-size='6']:visible").first()).toContainText("449");
        await page.locator("[data-select-size='10']:visible").first().click();
        await expect(page.locator("[data-select-size='10']:visible").first()).toContainText("549");
        expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      });
    }
  });
}
