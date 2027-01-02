import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { defineConfig } from "vite";

const staticResources = [
  "assets/products",
  "assets/journal",
  "assets/stitch/gallery",
  "stitch/desktop/images",
  "stitch/mobile/images",
  "assets/favicon.svg",
  "data/catalog.json",
  "_routes.json",
  "_redirects",
  "sitemap.xml",
  "robots.txt",
  "journal",
];

function copyRuntimeAssets() {
  return {
    name: "copy-azra-static-runtime-assets",
    closeBundle() {
      for (const resource of staticResources) {
        if (!existsSync(resource)) continue;
        const target = resolve("dist", resource);
        mkdirSync(dirname(target), { recursive: true });
        cpSync(resource, target, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [copyRuntimeAssets()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        storefront: resolve("index.html"),
        checkout: resolve("checkout/index.html"),
        admin: resolve("admin/index.html"),
        products: resolve("products/index.html"),
        orientalOud: resolve("products/oriental-oud/index.html"),
        oudNoor: resolve("products/oud-noor/index.html"),
        roseMilk: resolve("products/rose-milk/index.html"),
        hugoBoss: resolve("products/sage-reserve/index.html"),
        dolceVita: resolve("products/golden-reverie/index.html"),
      },
    },
  },
});
