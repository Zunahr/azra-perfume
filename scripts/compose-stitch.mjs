import { readFile, writeFile } from "node:fs/promises";

const layouts = [
  { name: "desktop", namespace: "azraDesktop", prefix: "", file: "stitch/desktop/index.html" },
  { name: "mobile", namespace: "azraMobile", prefix: "mobile-", file: "stitch/mobile/index.html" },
];

function capture(source, expression, label) {
  const value = source.match(expression)?.[1];
  if (!value) throw new Error(`Could not find ${label} in the approved Stitch source.`);
  return value;
}

function replaceHandlerCalls(markup, names, namespace) {
  return markup.replace(/onclick="([\s\S]*?)"/g, (_, handler) => {
    const scoped = names.reduce((code, name) => code.replace(new RegExp(`(^|[^\\w.])${name}(?=\\s*\\()`, "g"), `$1window.${namespace}.${name}`), handler);
    return `onclick="${scoped}"`;
  });
}

function prefixMobileMarkup(markup, script) {
  const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  if (!ids.length) return { markup, script };
  const prefixedId = (id) => id.startsWith("mobile-") ? id : `mobile-${id}`;

  markup = markup.replace(/(\sid=")([^"]+)"/g, (_, before, id) => `${before}${prefixedId(id)}"`);
  markup = markup.replace(/\bhref="#([^"]+)"/g, (_, id) => `href="#${prefixedId(id)}"`);
  markup = markup.replace(/\b(for|aria-controls|aria-labelledby|aria-describedby)="([^"]+)"/g, (_, attribute, value) => {
    const linked = value.split(/\s+/).map((id) => ids.includes(id) ? prefixedId(id) : id).join(" ");
    return `${attribute}="${linked}"`;
  });
  return { markup, script };
}

function makeDesktopProductTemplates(markup) {
  const start = markup.indexOf("<!-- Asymmetric Gallery Grid:");
  const end = markup.indexOf("</section>", start);
  if (start < 0 || end < 0) throw new Error("The approved desktop product gallery could not be located.");
  const gallery = markup.slice(start, end);
  const articles = [...gallery.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
  if (articles.length !== 5) throw new Error(`Expected five approved desktop product card templates, found ${articles.length}.`);

  const templates = articles.map((article, index) => {
    const template = article.replace(/(\sid=")([^"]+)"/g, (_, before, id) => `${before.replace("id", "data-stitch-id")}${id}"`);
    return `<template data-stitch-product-template="${index}">${template}</template>`;
  }).join("\n");
  const dynamicGallery = `<div id="desktop-product-list" class="grid grid-cols-12 gap-gutter-xl items-start mb-section"></div>\n${templates}`;
  return markup.slice(0, start) + dynamicGallery + markup.slice(end);
}

function readLayout(source, name, namespace) {
  const bodyMatch = source.match(/<body\b([^>]*)>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) throw new Error(`Could not find ${name} body in the approved Stitch source.`);
  const bodyMarkup = bodyMatch[2];
  const script = capture(bodyMarkup, /<script>([\s\S]*?)<\/script>/i, `${name} interaction script`);
  const markup = bodyMarkup.replace(/<script>[\s\S]*?<\/script>/i, "").trim();
  const functionNames = [...new Set([...script.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)].map((match) => match[1]))];
  let adjustedMarkup = replaceHandlerCalls(markup, functionNames, namespace);
  let adjustedScript = script.replace(/onclick="([\s\S]*?)"/g, (_, handler) => {
    return replaceHandlerCalls(`onclick="${handler}"`, functionNames, namespace);
  });

  if (name === "mobile") {
    ({ markup: adjustedMarkup, script: adjustedScript } = prefixMobileMarkup(adjustedMarkup, adjustedScript));
  } else {
    adjustedMarkup = makeDesktopProductTemplates(adjustedMarkup);
  }

  adjustedMarkup = adjustedMarkup.replace(/(["'])images\//g, `$1/stitch/${name}/images/`).replace(/^[\t ]+$/gm, "");
  adjustedScript = adjustedScript.replaceAll('fetch("../../data/catalog.json"', 'fetch("/data/catalog.json"');
  adjustedScript = adjustedScript.replace(/(["'`])images\//g, `$1/stitch/${name}/images/`);
  adjustedMarkup = adjustedMarkup.replace(/(["'])\.\.\/desktop\/images\//g, "$1/stitch/desktop/images/");
  adjustedScript = adjustedScript.replace(/(["'`])\.\.\/desktop\/images\//g, "$1/stitch/desktop/images/");
  adjustedScript = adjustedScript.replace("function applyLanguage(lang) {\n        currentLang = lang;", "function applyLanguage(lang) {\n        window.azraLanguage = lang;\n        currentLang = lang;");
  adjustedScript = adjustedScript.replace("        applyLanguage(currentLang);\n      }\n      initializeAzraCatalogue().catch", "        applyLanguage(window.azraLanguage || currentLang);\n      }\n      initializeAzraCatalogue().catch");

  const initializer = adjustedScript.match(/\s*initializeAzraCatalogue\(\)\.catch\([\s\S]*?\);\s*$/);
  if (!initializer) throw new Error(`${name} catalogue initializer was not found.`);
  adjustedScript = adjustedScript.slice(0, initializer.index).trimEnd();
  const controller = `window.${namespace} = { ${functionNames.join(", ")} };\n  initializeAzraCatalogue().catch((error) => console.error("AZRA catalogue failed to load", error));`;
  const rootId = name === "mobile" ? "azra-mobile-layout" : "azra-desktop-layout";
  const bodyClass = capture(source, /<body\b[^>]*\bclass="([^"]+)"/i, `${name} body class`);
  return {
    bodyClass,
    markup: `<div id="${rootId}" class="azra-layout azra-layout-${name}" data-azra-layout="${name}" aria-hidden="${name === "mobile"}">\n${adjustedMarkup}\n</div>`,
    script: `function mount${name[0].toUpperCase()}${name.slice(1)}(root) {\n  const document = createScopedDocument(root, "${name === "mobile" ? "mobile-" : ""}");\n${adjustedScript}\n  ${controller}\n}\nmount${name[0].toUpperCase()}${name.slice(1)}(document.querySelector("#azra-${name}-layout"));`,
  };
}

const sources = await Promise.all(layouts.map(({ file }) => readFile(file, "utf8")));
const compiledLayouts = sources.map((source, index) => readLayout(source, layouts[index].name, layouts[index].namespace));
const fontLinks = [...new Set(sources.flatMap((source) => source.match(/<link\b[^>]*fonts\.googleapis\.com[^>]*>/g) ?? []))].join("\n");
const customStyles = sources.map((source) => capture(source, /<style>([\s\S]*?)<\/style>/i, "Stitch custom styles").replace(/[\t ]+$/gm, "")).join("\n");
const outputHtml = `<!doctype html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f4ee">
  <meta name="description" content="Explore AZRA fragrances and thoughtful sets. Order by WhatsApp or use cash on delivery checkout.">
  <link rel="canonical" href="https://azraperfume.com/">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/site.css">
  ${fontLinks}
  <style>${customStyles}</style>
  <title>AZRA — Quiet Botanical Fragrance Exhibition</title>
</head>
<body class="${compiledLayouts[0].bodyClass}">
${compiledLayouts.map((layout) => layout.markup).join("\n")}
<script type="module" src="/scripts/storefront.js"></script>
</body>
</html>
`;

const scopedScript = `import { cart } from "./cart-store.js";
import { urlSlug } from "./url-slugs.mjs";
import { calculateComboPrice } from "../functions/lib/pricing.js";
window.azraCart = cart;

function createScopedDocument(root, idPrefix = "") {
  const ownerDocument = root.ownerDocument;
  const prefixedId = (id) => idPrefix && !id.startsWith(idPrefix) ? idPrefix + id : id;
  const scopeSelector = (selector) => idPrefix ? selector.replace(/#([A-Za-z][\\w-]*)/g, (_, id) => "#" + prefixedId(id)) : selector;
  return {
    body: root,
    documentElement: ownerDocument.documentElement,
    getElementById(id) { return root.querySelector("#" + prefixedId(id)); },
    querySelector(selector) { return root.querySelector(scopeSelector(selector)); },
    querySelectorAll(selector) { return root.querySelectorAll(scopeSelector(selector)); },
    createElement(name) { return ownerDocument.createElement(name); },
    createTreeWalker(node, whatToShow) { return ownerDocument.createTreeWalker(node === ownerDocument.body ? root : node, whatToShow); },
  };
}

window.azraLanguage = document.documentElement.lang || "en";
${compiledLayouts.map((layout) => layout.script).join("\n\n")}

let activeLayout = "";
function syncActiveLayout() {
  const nextLayout = matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
  if (nextLayout === activeLayout) return;
  activeLayout = nextLayout;
  const controller = nextLayout === "mobile" ? window.azraMobile : window.azraDesktop;
  controller.applyLanguage(window.azraLanguage || "en");
}
syncActiveLayout();
window.matchMedia("(max-width: 767px)").addEventListener("change", syncActiveLayout);
`;

await Promise.all([
  writeFile("index.html", outputHtml),
  writeFile("scripts/storefront.js", scopedScript),
]);
