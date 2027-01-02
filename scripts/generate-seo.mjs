import { urlSlug } from "./url-slugs.mjs";
import { readFile, writeFile } from "node:fs/promises";
const catalogue = JSON.parse(await readFile("data/catalog.json", "utf8"));
const descriptions = {
  "oriental-oud": "Oriental Oud by AZRA, 6ml Tk 449, 10ml Tk 549. A bold woody oriental for evenings: warm, spicy dark oud that settles into amber and smoky woods.",
  "oud-noor": "Oud Noor by AZRA, 6ml Tk 449, 10ml Tk 549. A softer, luminous oud: orange blossom and a hint of plum over grey amber and musk.",
  "rose-milk": "Rose Milk by AZRA, 6ml Tk 449, 10ml Tk 549. Soft rose petals and milky vanilla cream, cosy and comforting for every day.",
  "hugo-boss": "Sage Reserve by AZRA, 6ml Tk 449, 10ml Tk 549. A calm unisex herbal scent: dry sage and bergamot over cedar, a touch of leather and musk.",
  "dolce-vita": "Golden Reverie by AZRA, 6ml Tk 449, 10ml Tk 549. A warm, bright, slightly sweet scent: bergamot, neroli and jasmine with amber and vanilla."
};
const pageCopy = {
  "oriental-oud": "A bold woody oriental for evenings: warm, spicy dark oud that settles into amber and smoky woods. Some scents introduce you before you speak.",
  "oud-noor": "A softer, luminous oud: orange blossom and a hint of plum over grey amber and musk. Noor means light.",
  "rose-milk": "Soft rose petals and milky vanilla cream, cosy and comforting for every day. A name that sounds like a soft memory.",
  "hugo-boss": "A calm unisex herbal scent: dry sage and bergamot over cedar, a touch of leather and musk. Quiet confidence does not need to announce itself.",
  "dolce-vita": "A warm, bright, slightly sweet scent: bergamot, neroli and jasmine with amber and vanilla. For the part of the day you wish would last longer."
};
const notes = {
  "oriental-oud": [
    "Dark oud accord, saffron, cardamom",
    "Rosewood, soft floral woods",
    "Amber, labdanum, smoky resinous woods"
  ],
  "oud-noor": [
    "Gentle oud, orange blossom, plum",
    "Cardamom, patchouli, soft florals",
    "Grey amber, musk"
  ],
  "rose-milk": [
    "Rose petal, milky accord",
    "Rose, vanilla cream",
    "White musk, sandalwood"
  ],
  "hugo-boss": [
    "Dry sage, bergamot",
    "Lavender-like aromatics",
    "Cedar, leather, musk"
  ],
  "dolce-vita": [
    "Bergamot, soft citrus",
    "Neroli, jasmine",
    "Amber, cedar, vanilla, musk"
  ]
};
const escapeJson = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");
const org = { "@type": "Organization", name: "AZRA Perfume", url: "https://azraperfume.com/" };
const website = { "@type": "WebSite", name: "AZRA Perfume", url: "https://azraperfume.com/" };
let home = await readFile("index.html", "utf8");
const homeGraph = { "@context": "https://schema.org", "@graph": [org, website, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "AZRA Perfume", item: "https://azraperfume.com/" }] }] };
const homeJson = `<script type="application/ld+json">${escapeJson(homeGraph)}</script>`;
home = home.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
home = home.replace("  <title>", `  ${homeJson}\n  <title>`);
home = home.replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Explore five independent AZRA inspired spray fragrances in 6ml and 10ml sizes. Compare current prices, check availability and order through website checkout."');
home = home.replace(/<title>[^<]*<\/title>/, "<title>AZRA Perfume Bangladesh | 6ml & 10ml Sprays from Tk 449</title>");
// Crawlable links to product pages and the journal (shown on desktop and mobile).
const links = catalogue.products.map((p) => `<a href="/products/${urlSlug(p.id)}">${p.name.en}</a>`).concat('<a href="/products/">All perfumes</a>', '<a href="/journal/">Journal</a>').join("\n");
home = home.replace(/<nav data-seo-links[\s\S]*?<\/nav>\n?/, "");
home = home.replace("</body>", `<nav data-seo-links aria-label="All fragrances" style="display:flex;flex-wrap:wrap;justify-content:center;gap:1rem;padding:2rem 1rem;text-decoration:underline">\n${links}\n</nav>\n</body>`);
await writeFile("index.html", home);

for (const product of catalogue.products) {
  const path = `products/${urlSlug(product.id)}/index.html`;
  let html = await readFile(path, "utf8");
  const title = `${product.name.en} Price in Bangladesh, 6ml & 10ml | AZRA`;
  const description = descriptions[product.id];
  const offers = product.variants.map((variant) => ({ "@type": "Offer", url: `https://azraperfume.com/products/${urlSlug(product.id)}`, priceCurrency: "BDT", price: String(variant.priceBdt), availability: variant.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", itemCondition: "https://schema.org/NewCondition", name: `${product.name.en} ${variant.sizeMl}ml`, eligibleQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "bottle" } }));
  const schema = { "@context": "https://schema.org", "@graph": [org, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "AZRA Perfume", item: "https://azraperfume.com/" }, { "@type": "ListItem", position: 2, name: "Fragrances", item: "https://azraperfume.com/#collection" }, { "@type": "ListItem", position: 3, name: product.name.en, item: `https://azraperfume.com/products/${urlSlug(product.id)}` }] }, { "@type": "ProductGroup", name: product.name.en, description, productGroupID: product.id, brand: { "@type": "Brand", name: "AZRA" }, variesBy: "https://schema.org/size", hasVariant: product.variants.map((variant, index) => ({ "@type": "Product", name: `${product.name.en} ${variant.sizeMl}ml`, description, image: `https://azraperfume.com${product.images.find((image) => image.variantId === variant.id)?.localPath || product.images[0].localPath}`, size: { "@type": "QuantitativeValue", value: variant.sizeMl, unitCode: "MLT" }, brand: { "@type": "Brand", name: "AZRA" }, offers: offers[index] })) }] };
  const json = `<script type="application/ld+json">${escapeJson(schema)}</script>`;
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  html = html.replace(/<meta content="[^"]*" name="description"\/>/, `<meta content="${description}" name="description"/>`);
  html = html.replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${title}" property="og:title"/>`);
  html = html.replace(/<meta content="[^"]*" property="og:description"\/>/, `<meta content="${description}" property="og:description"/>`);
  html = html.replace(/(<p [^>]*data-product-description="">)[^<]*(<\/p>)/g, (_, open, close) => `${open}${pageCopy[product.id]}${close}`);
  const [top, heart, base] = notes[product.id];
  html = html.replace(/(<section [^>]*aria-labelledby="[a-z-]+-character-heading"><div[^>]*>)[\s\S]*?(<\/div><\/section>)/g, (_, open, close) => `${open}<h2 id="${product.id}-character-heading" class="font-headline text-headline-md">${product.name.en} scent notes</h2><p><strong>Top:</strong> ${top}</p><p><strong>Heart:</strong> ${heart}</p><p><strong>Base:</strong> ${base}</p>${close}`);
  // Each layout had the notes section twice in a row; keep one.
  html = html.replace(/(<section [^>]*-character-heading">(?:(?!<\/section>)[\s\S])*<\/section>)(?:\s*\1)+/g, "$1");
  // Comment text that lost its markers was showing on the page.
  html = html.replace(/^[ \t]*(Lightbox Viewer Dialog|Mobile Navigation Drawer|Lightbox Dialog)[ \t]*$/gm, "");
  html = html.replace("</head>", `${json}</head>`);
  await writeFile(path, html);
}
for (const path of ["checkout/index.html", "admin/index.html"]) {
  let html = await readFile(path, "utf8");
  if (!/<meta[^>]+name=["']robots["']/.test(html)) html = html.replace("</head>", '<meta name="robots" content="noindex,nofollow"></head>');
  await writeFile(path, html);
}
// All-perfumes page (/products/), built from the catalogue so names and prices match everywhere.
const cardCopy = {
  "oriental-oud": "Warm, spicy dark oud over amber and smoky woods.",
  "oud-noor": "Soft oud with orange blossom, plum and musk.",
  "rose-milk": "Soft rose petals and milky vanilla cream.",
  "hugo-boss": "Dry sage and bergamot over cedar and musk.",
  "dolce-vita": "Bergamot, neroli and jasmine with amber and vanilla."
};
const t = (en, bn) => `<span data-bn="${bn}">${en}</span>`;
const cardBn = {"oriental-oud":"অ্যাম্বার ও ধোঁয়াটে কাঠের ওপর উষ্ণ, ঝাঁঝালো ডার্ক উদ।","oud-noor":"কমলা ফুল, প্লাম ও মাস্কের সাথে কোমল উদ।","rose-milk":"কোমল গোলাপের পাপড়ি ও দুধেল ভ্যানিলা ক্রিম।","hugo-boss":"সিডার ও মাস্কের ওপর শুকনো সেজ ও বার্গামট।","dolce-vita":"অ্যাম্বার ও ভ্যানিলার সাথে বার্গামট, নেরোলি ও জেসমিন।"};
const price = (p, size) => `Tk ${p.variants.find((v) => v.sizeMl === size).priceBdt.toLocaleString("en-US")}`;
const cards = catalogue.products.map((p, i) => `<li class="${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}"><a href="/products/${urlSlug(p.id)}" class="h-full flex flex-col gap-gutter-md p-gutter-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-sm hover:border-light-primary">
<img src="/assets/products/${p.id}/${p.id}-pair.webp" alt="${p.name.en} 6ml and 10ml bottles" class="w-full aspect-[4/3] object-cover" ${i < 2 ? "" : 'loading="lazy"'}>
<h2 class="font-headline text-headline-md" style="font-size:24px;line-height:30px">${p.name.en}</h2>
<p class="font-body text-body-md text-light-on-surface-variant flex-1">${t(cardCopy[p.id], cardBn[p.id])}</p>
<p class="font-mono text-mono-sm border-t border-light-outline-variant pt-gutter-md">6ml · ${price(p, 6)} &nbsp; | &nbsp; 10ml · ${price(p, 10)}</p>
<span class="text-center py-gutter-md bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg">${t("View &amp; order", "দেখুন ও অর্ডার করুন")}</span>
</a></li>`).join("\n");
const listUrl = "https://azraperfume.com/products/";
const listTitle = "All AZRA Perfumes, 6ml & 10ml | Price in Bangladesh";
const listDescription = "See all five AZRA perfumes: Oriental Oud, Oud Noor, Rose Milk, Sage Reserve and Golden Reverie. 6ml and 10ml sprays with prices.";
const listSchema = { "@context": "https://schema.org", "@type": "CollectionPage", name: listTitle, url: listUrl, mainEntity: { "@type": "ItemList", itemListElement: catalogue.products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name.en, url: `https://azraperfume.com/products/${urlSlug(p.id)}` })) } };
const footNav = () => nav.replaceAll("text-label-lg", "text-label-md");
const nav = [["Shop", "/products/"], ["Combos", "/#combos"], ["About", "/#about"], ["Journal", "/journal/"]].map(([n, h]) => `<a class="font-body text-label-lg" href="${h}">${n}</a>`).join("");
await writeFile("products/index.html", `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${listTitle.replace("&", "&amp;")}</title>
<meta name="description" content="${listDescription}">
<link rel="canonical" href="${listUrl}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Gelasio:wght@400;500&amp;family=Commissioner:wght@400;500&amp;family=Source+Code+Pro&amp;display=swap" rel="stylesheet">
<link href="/assets/site.css" rel="stylesheet">
<script type="application/ld+json">${escapeJson(listSchema)}</script></head>
<body class="bg-env-ivory text-light-on-surface">
<header class="border-b border-light-outline-variant"><div class="max-w-[1280px] mx-auto px-gutter-md py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"><a class="font-headline text-headline-sm tracking-widest" href="/">AZRA</a><nav aria-label="Primary" class="flex gap-gutter-lg">${nav}</nav><button type="button" id="lang" class="font-label text-label-lg border border-light-outline-variant rounded-sm px-gutter-md py-1">বাংলা</button></div></header>
<main class="max-w-[1280px] mx-auto px-gutter-md py-section">
<div class="text-center max-w-[560px] mx-auto mb-section"><h1 class="font-display text-display-lg-mobile md:text-display-md mb-gutter-md">${t("The Fragrance Collection", "সুগন্ধি সংগ্রহ")}</h1><p class="font-body text-body-lg text-light-on-surface-variant">${t("Five perfumes, each in 6ml and 10ml. Cash on delivery. Delivery: Tk 60 inside Chittagong, Tk 120 outside.", "পাঁচটি পারফিউম, ৬ml ও ১০ml। ক্যাশ অন ডেলিভারি। ডেলিভারি চার্জ: চট্টগ্রামের ভেতরে ৬০ টাকা, বাইরে ১২০ টাকা।")}</p><a href="#collection" class="inline-block mt-gutter-lg px-gutter-lg py-gutter-md border border-light-primary rounded-sm font-label text-label-lg">${t("Explore the Collection ↓", "সংগ্রহ দেখুন ↓")}</a></div>
<div id="collection" class="flex flex-wrap items-end justify-between gap-gutter-md border-t border-light-outline-variant pt-gutter-lg mb-gutter-lg"><h2 class="font-headline text-headline-md">${t("Five fragrances. Five distinct expressions.", "পাঁচটি সুগন্ধি। পাঁচটি আলাদা প্রকাশ।")}</h2><p class="font-mono text-mono-sm">6ml · ${price(catalogue.products[0], 6)} | 10ml · ${price(catalogue.products[0], 10)}</p></div>
<ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-lg">
${cards}
</ul>
<section class="mt-section p-gutter-lg border border-light-outline-variant rounded-sm bg-light-surface-container-lowest flex flex-wrap items-center justify-between gap-gutter-lg"><div class="max-w-[640px]"><h2 class="font-headline text-headline-md mb-gutter-md">${t("Stories behind the scent, from raw craft to daily wear.", "সুগন্ধির পেছনের গল্প, তৈরি থেকে প্রতিদিনের ব্যবহার।")}</h2><p class="font-body text-body-md">${t("Read how our sprays are prepared, how notes unfold in humid weather, and how to choose a scent.", "আমাদের স্প্রে কীভাবে তৈরি হয়, আর্দ্র আবহাওয়ায় নোট কেমন লাগে এবং কীভাবে সুগন্ধি বাছবেন, পড়ুন।")}</p></div><a class="px-gutter-lg py-gutter-md bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg" href="/journal/">${t("Discover the Fragrance Journal", "জার্নাল পড়ুন")}</a></section>
</main>
<footer class="border-t border-light-outline-variant py-gutter-lg text-center font-body text-label-md"><nav aria-label="Footer" class="flex justify-center gap-gutter-lg mb-gutter-md">${footNav()}</nav>AZRA Perfume · 6ml and 10ml sprays</footer>
<script>const b=document.getElementById("lang");let bn=false;b.onclick=()=>{bn=!bn;for(const el of document.querySelectorAll("[data-bn]")){el.dataset.en??=el.textContent;el.textContent=bn?el.dataset.bn:el.dataset.en}document.documentElement.lang=bn?"bn":"en";b.textContent=bn?"English":"বাংলা"}</script>
</body></html>
`);

// "Shop" opens the all-perfumes page on the homepage and product pages.
for (const path of ["index.html", ...catalogue.products.map((p) => `products/${urlSlug(p.id)}/index.html`)]) {
  const html = await readFile(path, "utf8");
  // Show the public names; ids and URLs are unchanged.
  const named = html.replace(/Hugo Boss/g, "Sage Reserve").replace(/Dolce Vita/g, "Golden Reverie");
  await writeFile(path, named.replace(/<a [^>]*data-i18n="nav_shop"[^>]*>/g, (tag) => tag.replace(/href="[^"]*"/, 'href="/products/"')));
}
const { articles } = await import("./journal-content.mjs");
const urls = ["https://azraperfume.com/", "https://azraperfume.com/products/", ...catalogue.products.map((product) => `https://azraperfume.com/products/${urlSlug(product.id)}`), "https://azraperfume.com/journal/", ...articles.map((article) => `https://azraperfume.com/journal/${article.slug}/`)];
await writeFile("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}\n</urlset>\n`);
