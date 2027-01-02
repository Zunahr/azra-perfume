import { urlSlug } from "./url-slugs.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { articles } from "./journal-content.mjs";
import catalogue from "../data/catalog.json" with { type: "json" };

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const brand = { "@type": "Organization", name: "AZRA Perfume", url: "https://azraperfume.com/" };
const css = `<link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/journal/journal.css">`;
const formatMoney = (value) => `Tk ${Number(value).toLocaleString("en-US")}`;
const byPath = new Map(catalogue.products.map((product) => [`/products/${urlSlug(product.id)}`, product]));
const bySlug = new Map(articles.map((article) => [article.slug, article]));
const relatedBySlug = {
  "stories-behind-five-fragrances": ["how-azra-inspired-fragrances-are-prepared", "choosing-inspired-fragrance"],
  "how-perfume-is-made": ["top-heart-base-notes", "how-azra-inspired-fragrances-are-prepared"],
  "how-azra-inspired-fragrances-are-prepared": ["how-perfume-is-made", "choosing-inspired-fragrance"],
  "top-heart-base-notes": ["how-perfume-is-made", "layering-spray-fragrances"],
  "layering-spray-fragrances": ["combine-oud-floral-fresh", "top-heart-base-notes"],
  "fragrance-in-bangladesh-humidity": ["layering-spray-fragrances", "choosing-inspired-fragrance"],
  "combine-oud-floral-fresh": ["layering-spray-fragrances", "stories-behind-five-fragrances"],
  "choosing-inspired-fragrance": ["stories-behind-five-fragrances", "how-azra-inspired-fragrances-are-prepared"],
};
const recommendations = {
  "oriental-oud": ["stories-behind-five-fragrances", "combine-oud-floral-fresh", "layering-spray-fragrances"],
  "oud-noor": ["stories-behind-five-fragrances", "combine-oud-floral-fresh", "how-azra-inspired-fragrances-are-prepared"],
  "rose-milk": ["stories-behind-five-fragrances", "layering-spray-fragrances", "combine-oud-floral-fresh"],
  "hugo-boss": ["stories-behind-five-fragrances", "choosing-inspired-fragrance"],
  "dolce-vita": ["stories-behind-five-fragrances", "choosing-inspired-fragrance"],
};
const articleUrl = (article) => `/journal/${article.slug}/`;
const articleCard = (article, { featured = false, eager = false } = {}) => `<article class="journal-card${featured ? " journal-card-featured" : ""}">
  <a class="journal-card-image" href="${articleUrl(article)}" aria-label="Read ${escape(article.title)}">
    <img src="${escape(article.coverImage)}" width="${article.coverWidth}" height="${article.coverHeight}" alt="${escape(article.imageAlt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>
  </a>
  <div class="journal-card-copy"><p class="journal-kicker">${escape(article.category)} <span aria-hidden="true">·</span> ${article.readMinutes} min read</p>
    <h2><a href="${articleUrl(article)}">${escape(article.title)}</a></h2>
    <p class="journal-card-description">${escape(article.description)}</p>
    <a class="journal-read-link" href="${articleUrl(article)}">Read essay <span aria-hidden="true">→</span></a>
  </div>
</article>`;
const getProducts = (paths) => paths.map((path) => byPath.get(path)).filter((product) => product?.active !== false && product?.variants?.some((variant) => variant.inStock));
const productCard = (product) => {
  const image = product.images.find((item) => !item.variantId) || product.images[0];
  const prices = product.variants.filter((variant) => variant.inStock).sort((a, b) => a.sizeMl - b.sizeMl);
  return `<article class="journal-product-card">
    <a class="journal-product-image" href="/products/${escape(urlSlug(product.id))}/"><img src="${escape(image?.localPath || "")}" alt="${escape(product.name.en)} fragrance bottle" width="600" height="600" loading="lazy"></a>
    <div><p class="journal-kicker">AZRA inspired spray</p><h3><a href="/products/${escape(urlSlug(product.id))}/">${escape(product.name.en)}</a></h3>
    <p class="journal-product-prices">${prices.map((variant) => `${variant.sizeMl}ml · ${formatMoney(variant.priceBdt)}`).join("<span aria-hidden=\"true\"> / </span>")}</p>
    <a class="journal-read-link" href="/products/${escape(urlSlug(product.id))}/">View fragrance <span aria-hidden="true">→</span></a></div>
  </article>`;
};
const masthead = `<header class="journal-masthead"><div class="journal-masthead-inner">
  <a class="journal-wordmark" href="/" aria-label="AZRA Perfume home">AZRA</a>
  <p class="journal-publication">THE FRAGRANCE JOURNAL <span>·</span> ISSUE 01 · DHAKA</p>
  <nav aria-label="Journal navigation"><a href="/">Store</a><a href="/journal/">Journal index</a></nav>
</div></header>`;
const footer = `<footer class="journal-footer"><a class="journal-wordmark" href="/">AZRA</a><p>AZRA Fragrance Journal · Sourced guidance and clear product information.</p><a href="/">Return to the storefront</a></footer>`;
const commonHead = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f7f4ee">${css}`;
const sectionId = (title) => `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
const landingUrl = "https://azraperfume.com/journal/";

for (const article of articles) {
  await mkdir(`journal/${article.slug}`, { recursive: true });
  const url = `https://azraperfume.com${articleUrl(article)}`;
  const sectionMarkup = article.sections.map(([heading, copy], index) => `<section class="journal-prose-section" id="${sectionId(heading)}"><p class="journal-section-number">${String(index + 1).padStart(2, "0")}</p><h2>${escape(heading)}</h2><p>${escape(copy)}</p></section>`).join("");
  const toc = article.sections.map(([heading]) => `<li><a href="#${sectionId(heading)}">${escape(heading)}</a></li>`).join("");
  const sources = article.sources.map(([title, href]) => `<li><a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a></li>`).join("");
  const products = getProducts(article.products);
  const productSection = products.length ? `<section class="journal-product-section" aria-labelledby="journal-product-heading"><div class="journal-section-heading"><p class="journal-kicker">RELATED AZRA FRAGRANCES</p><h2 id="journal-product-heading">Explore the collection</h2><p>Current sizes and prices are shown from AZRA’s catalogue. Check availability on the product page.</p></div><div class="journal-product-grid">${products.map(productCard).join("")}</div></section>` : "";
  const related = (relatedBySlug[article.slug] || []).map((slug) => bySlug.get(slug)).filter(Boolean);
  const relatedSection = `<section class="journal-related-section" aria-labelledby="journal-related-heading"><div class="journal-section-heading"><p class="journal-kicker">CONTINUE READING</p><h2 id="journal-related-heading">Related essays</h2></div><div class="journal-related-grid">${related.map((item) => articleCard(item)).join("")}</div><a class="journal-archive-link" href="/journal/">Explore all eight essays <span aria-hidden="true">→</span></a></section>`;
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: article.title, description: article.description, mainEntityOfPage: url, image: `https://azraperfume.com${article.coverImage}`, author: brand, publisher: brand },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "AZRA", item: "https://azraperfume.com/" }, { "@type": "ListItem", position: 2, name: "Journal", item: landingUrl }, { "@type": "ListItem", position: 3, name: article.title, item: url }] },
  ] };
  const page = `${commonHead}<title>${escape(article.title)} | AZRA Fragrance Journal</title><meta name="description" content="${escape(article.description)}"><link rel="canonical" href="${url}"><meta property="og:type" content="article"><meta property="og:site_name" content="AZRA Perfume"><meta property="og:title" content="${escape(article.title)} | AZRA Fragrance Journal"><meta property="og:description" content="${escape(article.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://azraperfume.com${escape(article.coverImage)}"><script type="application/ld+json">${JSON.stringify(schema)}</script></head><body class="journal-body-page">${masthead}<main class="journal-shell journal-article-shell"><nav class="journal-breadcrumb" aria-label="Breadcrumb"><a href="/">AZRA</a><span>/</span><a href="/journal/">Journal</a><span>/</span><span aria-current="page">${escape(article.title)}</span></nav>
  <header class="journal-article-heading"><p class="journal-kicker">${escape(article.category)} <span aria-hidden="true">·</span> ${article.readMinutes} min read</p><h1>${escape(article.title)}</h1><p class="journal-deck">${escape(article.description)}</p><p class="journal-byline">AZRA FRAGRANCE JOURNAL <span>·</span> ISSUE 01</p></header>
  <figure class="journal-hero-image"><img src="${escape(article.coverImage)}" width="${article.coverWidth}" height="${article.coverHeight}" alt="${escape(article.imageAlt)}" fetchpriority="high"><figcaption>${escape(article.imageAlt)}</figcaption></figure>
  <div class="journal-article-layout"><aside class="journal-contents"><p class="journal-kicker">IN THIS ESSAY</p><ol>${toc}</ol><a href="/journal/">← All essays</a></aside><article class="journal-prose">${sectionMarkup}<section class="journal-sources"><p class="journal-kicker">SOURCES & FURTHER READING</p><h2>Read the references</h2><ul>${sources}</ul></section></article></div>
  ${productSection}${relatedSection}</main>${footer}</body></html>`;
  await writeFile(`journal/${article.slug}/index.html`, page);
}

const categories = [...new Set(articles.map((article) => article.category))];
const lead = articles[0];
const remaining = articles.slice(1);
const landingSchema = { "@context": "https://schema.org", "@graph": [
  { "@type": "CollectionPage", name: "The AZRA Fragrance Journal", description: "Sourced essays on fragrance culture, perfume craft, scent language and wearing fragrance in Bangladesh.", url: landingUrl },
  { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "AZRA", item: "https://azraperfume.com/" }, { "@type": "ListItem", position: 2, name: "Journal", item: landingUrl }] },
] };
const landing = `${commonHead}<title>The AZRA Fragrance Journal | Stories Behind the Scent</title><meta name="description" content="Read AZRA’s sourced essays on fragrance culture, perfume craft, scent notes, inspired interpretations and wearing fragrance in Bangladesh."><link rel="canonical" href="${landingUrl}"><meta property="og:type" content="website"><meta property="og:site_name" content="AZRA Perfume"><meta property="og:title" content="The AZRA Fragrance Journal | Stories Behind the Scent"><meta property="og:description" content="Sourced essays on fragrance culture, perfume craft, scent notes, inspired interpretations and wearing fragrance in Bangladesh."><meta property="og:url" content="${landingUrl}"><meta property="og:image" content="https://azraperfume.com${escape(lead.coverImage)}"><script type="application/ld+json">${JSON.stringify(landingSchema)}</script></head><body class="journal-body-page">${masthead}<main class="journal-shell journal-index-shell">
  <section class="journal-index-hero"><div class="journal-index-copy"><p class="journal-kicker">AZRA PUBLICATION <span>·</span> ISSUE 01 <span>·</span> DHAKA</p><h1>The AZRA<br>Fragrance Journal</h1><p class="journal-deck">Stories behind the scent.</p><p class="journal-intro">Essays on fragrance culture, classical perfumery, scent language, humidity, and how to choose an independent inspired spray with clear expectations.</p><a class="journal-primary-link" href="#journal-essays">Explore all eight essays <span aria-hidden="true">↓</span></a></div><figure class="journal-index-image"><img src="${escape(lead.coverImage)}" width="${lead.coverWidth}" height="${lead.coverHeight}" alt="${escape(lead.imageAlt)}" fetchpriority="high"><figcaption>Editorial still life · AZRA Fragrance Journal</figcaption></figure></section>
  <div class="journal-index-rule"><span>ALL ESSAYS (${articles.length})</span><nav aria-label="Essay categories">${categories.map((category) => `<span>${escape(category)}</span>`).join("")}</nav></div>
  <section id="journal-essays" class="journal-index-grid" aria-label="Journal essays">${articleCard(lead, { featured: true, eager: true })}${remaining.map((article) => articleCard(article)).join("")}</section>
  <section class="journal-issue-products" aria-labelledby="issue-products"><h2 id="issue-products">The five fragrances</h2><ul>${catalogue.products.map((p) => `<li><a href="/products/${urlSlug(p.id)}"><img src="/assets/products/${p.id}/${p.id}-pair.webp" alt="${escape(p.name.en)} bottles" loading="lazy"><p>${escape(p.name.en)}</p></a></li>`).join("")}</ul></section>
</main>${footer}</body></html>`;
await mkdir("journal", { recursive: true });
await writeFile("journal/index.html", landing);

function renderHomepageJournal() {
  const featured = [articles[0], articles[1], articles[2], articles[5]];
  const leadCard = featured[0];
  return `<section class="azra-journal-home" aria-label="AZRA Fragrance Journal"><div class="azra-journal-home-inner">
    <div class="azra-journal-home-heading"><div><p class="journal-kicker">THE AZRA JOURNAL</p><h2>Stories Behind<br>the Scent</h2></div><div><p>Essays on fragrance culture, perfume craft, scent notes, humidity, and choosing an independent inspired spray with clear expectations.</p><a class="journal-read-link" href="/journal/">Explore the Journal <span aria-hidden="true">→</span></a></div></div>
    <div class="azra-journal-home-grid">${articleCard(leadCard, { featured: true, eager: true })}<div class="azra-journal-home-stack">${featured.slice(1).map((article) => articleCard(article)).join("")}</div></div>
  </div></section>`;
}
const homePath = "index.html";
let home = await readFile(homePath, "utf8");
home = home.replace(/<link rel="stylesheet" href="\/assets\/journal\/journal\.css">/g, "");
home = home.replace("</head>", `<link rel="stylesheet" href="/assets/journal/journal.css"></head>`);
const slots = home.match(/<!-- AZRA_JOURNAL_HOME_SLOT -->/g) || [];
if (slots.length !== 2) throw new Error(`Expected two Journal home slots, found ${slots.length}`);
home = home.replaceAll("<!-- AZRA_JOURNAL_HOME_SLOT -->", renderHomepageJournal());
await writeFile(homePath, home);

for (const product of catalogue.products) {
  const path = `products/${urlSlug(product.id)}/index.html`;
  let html = await readFile(path, "utf8");
  html = html.replace(/<link rel="stylesheet" href="\/assets\/journal\/journal\.css">/g, "");
  html = html.replace("</head>", `<link rel="stylesheet" href="/assets/journal/journal.css"></head>`);
  const articleLinks = (recommendations[product.id] || []).slice(0, 2).map((slug) => bySlug.get(slug)).filter(Boolean);
  const block = `<!-- AZRA_JOURNAL_LINKS_START --><section class="journal-product-reading" aria-labelledby="journal-reading-${escape(product.id)}"><p class="journal-kicker">THE AZRA JOURNAL</p><h2 id="journal-reading-${escape(product.id)}">Editorial Context</h2><ul>${articleLinks.map((article) => `<li><a href="${articleUrl(article)}">${escape(article.title)} <span aria-hidden="true">→</span></a><p>${escape(article.description)}</p></li>`).join("")}</ul><a class="journal-archive-link" href="/journal/">Explore the Journal</a></section><!-- AZRA_JOURNAL_LINKS_END -->`;
  html = html.replace(/<!-- AZRA_JOURNAL_LINKS_START -->[\s\S]*?<!-- AZRA_JOURNAL_LINKS_END -->/g, "");
  const mainClosings = html.match(/<\/main>/g) || [];
  if (mainClosings.length !== 2) throw new Error(`Expected desktop and mobile main sections in ${path}, found ${mainClosings.length}`);
  // The curated-sets section was never closed, so later sections sat inside it.
  html = html.replace(/(<div data-product-combo-grid[^>]*><\/div>)\s*(<!-- Other AZRA Fragrances -->)/g, "$1\n</section>\n$2");
  const slot = "<!-- Other AZRA Fragrances -->";
  html = html.includes(slot) ? html.replaceAll(slot, `${block}${slot}`) : html.replaceAll("</main>", `${block}</main>`);
  await writeFile(path, html);
}
