import { productId } from "./url-slugs.mjs";
import { cart } from "./cart-store.js";
import { comboFromPrice, selectedComboPrice } from "../functions/lib/pricing.js";

const translations = {
  "Shop": "দোকান", "Combos": "কম্বো", "About": "আমাদের সম্পর্কে", "Collection": "সংগ্রহ",
  "Visual Study": "ছবির গ্যালারি", "Five studio and natural-light perspectives.": "স্টুডিও ও প্রাকৃতিক আলোয় পাঁচটি ছবি।",
  "Select any frame below to inspect the 6ml and 10ml bottles at full scale.": "৬ ও ১০ মিলি বোতল বড় করে দেখতে নিচের ছবি বেছে নিন।",
  "Two bottle sizes, one transparent price.": "দুই সাইজ, স্বচ্ছ দাম।", "Select Bottle Size": "বোতলের সাইজ বেছে নিন",
  "Choose 6ml or 10ml": "৬ বা ১০ মিলি বেছে নিন", "Quantity": "পরিমাণ", "Order Now": "অর্ডার করুন",
  "Order via WhatsApp": "WhatsApp-এ অর্ডার করুন", "Message on WhatsApp": "WhatsApp-এ বার্তা দিন",
  "Curated Sets": "বাছাই করা সেট", "Explore All Combos": "সব কম্বো দেখুন",
  "Continue Exploring": "আরও ঘুরে দেখুন", "The other four editions.": "অন্য চারটি সুগন্ধি।",
  "Need help choosing between 6ml and 10ml or building a gift set?": "সাইজ বা উপহারের সেট বাছতে সাহায্য লাগবে?",
  "Need help choosing between 6ml and 10ml?": "সাইজ বাছতে সাহায্য লাগবে?",
  "Cash on Delivery": "ক্যাশ অন ডেলিভারি", "Delivery charges are extra": "ডেলিভারি চার্জ আলাদা",
  "Edition Notes": "সংস্করণের তথ্য", "Two bottle sizes, one transparent price.": "দুই সাইজ, স্বচ্ছ দাম।",
  "Select any frame below to inspect the 6ml and 10ml bottles at full scale.": "৬ ও ১০ মিলি বোতল বড় করে দেখতে নিচের ছবি বেছে নিন।",
  "Please select 6ml or 10ml before ordering.": "অর্ডারের আগে ৬ বা ১০ মিলি বেছে নিন।",
  "Inspect": "দেখুন", "Inspect Full View": "বড় করে দেখুন", "Previous": "আগেরটি", "Next": "পরেরটি",
  "Delivery charges extra": "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে", "Delivery charge confirmed by phone": "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে",
  "All five fragrances are available in 6ml and 10ml sizes. Delivery charge extra, confirmed by phone.": "পাঁচটি সুগন্ধিই ৬ ও ১০ মিলি সাইজে পাওয়া যায়। ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে।",
  "Choose a 6ml bottle for Tk 449 or a 10ml bottle for Tk 549.": "৬ মিলি বোতল ৪৪৯ টাকা অথবা ১০ মিলি বোতল ৫৪৯ টাকা।",
  "6ml & 10ml Sizes": "৬ ও ১০ মিলি সাইজ", "All 5 Collection": "সব ৫টি সুগন্ধি",
  "Combo Savings": "কম্বো সাশ্রয়", "Daily Signature Duo": "দৈনিক সিগনেচার ডুও",
  "Need help choosing between 6ml and 10ml or building a gift set?": "সাইজ বা উপহারের সেট বাছতে সাহায্য লাগবে?",
  "Need help choosing between 6ml and 10ml?": "সাইজ বাছতে সাহায্য লাগবে?",
  "Order directly for Cash on Delivery, or message us on WhatsApp.": "ক্যাশ অন ডেলিভারিতে অর্ডার করুন, অথবা WhatsApp-এ বার্তা দিন।",
  "Order directly on our website and pay when your parcel arrives.": "ওয়েবসাইটে অর্ডার করুন এবং পণ্য পৌঁছালে মূল্য দিন।",
  "Order directly on the website for Cash on Delivery, or message us on WhatsApp for personal assistance.": "ক্যাশ অন ডেলিভারিতে ওয়েবসাইটে অর্ডার করুন, অথবা ব্যক্তিগত সহায়তার জন্য WhatsApp-এ বার্তা দিন।",
};
const money = (amount) => `Tk ${Number(amount).toLocaleString("en-BD")}`;
const slug = productId(location.pathname.split("/").filter(Boolean).at(-1));
let catalogue;
let product;
let language = "en";
let size = null;
let quantity = 1;
let galleryIndex = 0;
const comboSelections = new Map();

function setText(node, value) {
  if (!node) return;
  const icon = [...node.children].find((child) => child.classList.contains("material-symbols-outlined"));
  node.replaceChildren(document.createTextNode(value));
  if (icon) node.append(" ", icon);
}

function productImage(kind) {
  const images = product.images;
  if (kind === "pair") return images.find((image) => !image.variantSizeMl) || images[0];
  if (kind === "6studio") return images.find((image) => image.variantSizeMl === 6 && /studio/i.test(image.label.en)) || { src: `/assets/products/${slug}/${slug}-6-studio.webp`, label: { en: "6ml Studio", bn: "৬ মিলি স্টুডিও" } };
  if (kind === "10studio") return images.find((image) => image.variantSizeMl === 10 && /studio/i.test(image.label.en)) || images.find((image) => image.variantSizeMl === 10);
  const variantSize = kind.startsWith("6") ? 6 : 10;
  return images.find((image) => image.variantSizeMl === variantSize && /original/i.test(image.label.en)) || images.find((image) => image.variantSizeMl === variantSize);
}

function updateProductImages() {
  const kinds = ["pair", "10studio", "6studio", "10original", "6original"];
  const gallery = kinds.map(productImage).filter(Boolean);
  const sourceByAlt = (alt) => {
    const lower = alt.toLowerCase();
    if (lower.includes("6ml and 10ml") || lower.includes("pair")) return productImage("pair");
    if (lower.includes("6ml studio")) return productImage("6studio");
    if (lower.includes("10ml studio")) return productImage("10studio");
    if (lower.includes("6ml")) return productImage("6original");
    if (lower.includes("10ml")) return productImage("10original");
    if (lower.includes(product.name.en.toLowerCase())) return productImage("pair");
    return null;
  };
  document.querySelectorAll("#product-desktop-layout img, #product-mobile-layout img").forEach((image) => {
    const match = sourceByAlt(image.alt || "");
    if (match) image.src = match.src;
  });
  document.querySelectorAll("#product-desktop-layout [id$='hero-qty'], #product-mobile-layout [id$='hero-qty']").forEach((node) => { node.dataset.quantityValue = ""; node.textContent = quantity; });
  document.querySelectorAll("#product-desktop-layout, #product-mobile-layout").forEach((root) => {
    const gallerySection = [...root.querySelectorAll("section")].find((section) => [...section.querySelectorAll("h2")].some((heading) => /Five studio|five studio/i.test(heading.textContent)));
    const images = [...(gallerySection?.querySelectorAll("button img") || [])];
    images.forEach((image, index) => {
      image.dataset.galleryMain = "";
      const button = image.closest("button");
      button.dataset.gallerySelect = String(index);
      button.addEventListener("click", () => {
        galleryIndex = index;
        root.querySelectorAll("#desktop-hero-stage-img, #mobile-hero-stage-img").forEach((entry) => { entry.src = gallery[index].src; });
        openLightbox(root, index);
      });
    });
    const dialog = root.querySelector("#lightbox-dialog, #mobile-lightbox-dialog");
    root.querySelectorAll("[data-lightbox-open]").forEach((button) => button.addEventListener("click", () => {
      const mainImage = root.querySelector("#desktop-hero-stage-img, #mobile-hero-stage-img");
      const index = images.findIndex((image) => image.src === mainImage?.src);
      openLightbox(root, index < 0 ? 0 : index);
    }));
    root.querySelectorAll("[data-gallery-main]").forEach((image) => image.addEventListener("click", () => {
      const index = images.indexOf(image);
      openLightbox(root, index < 0 ? 0 : index);
    }));
    root.querySelectorAll("#desktop-hero-stage-img, #mobile-hero-stage-img").forEach((image) => image.addEventListener("click", () => {
      const index = images.findIndex((entry) => entry.src === image.src);
      openLightbox(root, index < 0 ? 0 : index);
    }));
    dialog?.querySelector("[data-lightbox-close]")?.addEventListener("click", () => dialog.close());
    dialog?.querySelector("[data-lightbox-previous]")?.addEventListener("click", () => moveLightbox(root, -1));
    dialog?.querySelector("[data-lightbox-next]")?.addEventListener("click", () => moveLightbox(root, 1));
  });
  document.querySelectorAll("[data-delivery-note]").forEach((node) => { node.textContent = language === "en" ? "Delivery charge confirmed by phone" : "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে"; });
}

function openLightbox(root, index) {
  if (!root) return;
  const images = [...root.querySelectorAll("[data-gallery-main]")];
  const image = images[index];
  const dialog = root.querySelector("#lightbox-dialog, #mobile-lightbox-dialog");
  const view = dialog?.querySelector("img");
  if (!image || !dialog || !view) return;
  galleryIndex = index;
  view.src = image.src;
  view.alt = image.alt;
  const caption = dialog.querySelector("[id$='lb-caption']");
  if (caption) caption.textContent = `0${index + 1} · ${image.alt}`;
  if (!dialog.open) dialog.showModal();
}

function moveLightbox(root, direction) {
  const images = [...root.querySelectorAll("[data-gallery-main]")];
  if (!images.length) return;
  galleryIndex = (galleryIndex + direction + images.length) % images.length;
  openLightbox(root, galleryIndex);
}

function productVariant(sizeMl) {
  return product.variants.find((variant) => Number(variant.sizeMl) === Number(sizeMl));
}

function renderComboCards() {
  const sections = [...document.querySelectorAll("section")].filter((node) => [...node.querySelectorAll("h2")].some((heading) => /curated sets|curated combo/i.test(heading.textContent)));
  const relevant = catalogue.combos.filter((combo) => combo.productIds?.includes(product.id) || combo.pickCount);
  for (const section of sections) {
    let grid = section.querySelector(":scope > [data-product-combo-grid]");
    if (!grid) {
      grid = document.createElement("div");
      grid.dataset.productComboGrid = "";
      grid.className = "max-w-[1440px] mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-gutter-md";
      const heading = [...section.querySelectorAll("h2")].find((node) => /curated sets|curated combo/i.test(node.textContent));
      if (!heading) continue;
      const eyebrow = [...section.querySelectorAll("[data-i18n='combos_eyebrow']")][0];
      const header = heading.cloneNode(true);
      section.replaceChildren(...[eyebrow?.cloneNode(true), header, grid].filter(Boolean));
    }
    grid.replaceChildren(...relevant.map((combo) => {
      const card = document.createElement("article");
      card.className = "bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm";
      const title = document.createElement("h3"); title.className = "font-headline text-headline-sm"; title.textContent = combo.name[language] || combo.name.en;
      const description = document.createElement("p"); description.className = "font-body text-body-md";
      description.textContent = combo.pickCount ? (language === "en" ? `Choose ${combo.pickCount} distinct fragrances in 6ml or 10ml.` : `৬ বা ১০ মিলি সাইজে ${combo.pickCount}টি আলাদা সুগন্ধি বেছে নিন।`) : combo.productIds.map((id) => catalogue.products.find((row) => row.id === id)?.name?.[language]).filter(Boolean).join(" + ");
      const price = document.createElement("strong"); price.className = "font-headline text-headline-sm";
      card.append(title, description, price);
      let selected = comboSelections.get(combo.id) || [];
      if (combo.pickCount) {
        const choices = document.createElement("div"); choices.className = "flex flex-col gap-gutter-xs";
        for (const candidate of catalogue.products.filter((row) => row.active !== false && row.variants.some((variant) => variant.inStock))) {
          const label = document.createElement("label");
          const checked = selected.find((entry) => entry.productId === candidate.id);
          const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = Boolean(checked); checkbox.disabled = !checked && selected.length >= combo.pickCount;
          checkbox.addEventListener("change", () => {
            selected = checkbox.checked ? [...selected, { productId: candidate.id, sizeMl: candidate.variants.find((variant) => variant.sizeMl === 10 && variant.inStock)?.sizeMl || candidate.variants.find((variant) => variant.inStock).sizeMl }] : selected.filter((entry) => entry.productId !== candidate.id);
            comboSelections.set(combo.id, selected); renderComboCards();
          });
          label.append(checkbox, ` ${candidate.name[language] || candidate.name.en}`);
          if (checked) {
            const select = document.createElement("select");
            for (const variant of candidate.variants.filter((entry) => entry.inStock)) { const option = document.createElement("option"); option.value = String(variant.sizeMl); option.textContent = `${variant.sizeMl}ml`; option.selected = Number(checked.sizeMl) === variant.sizeMl; select.append(option); }
            select.addEventListener("change", () => { selected = selected.map((entry) => entry.productId === candidate.id ? { ...entry, sizeMl: Number(select.value) } : entry); comboSelections.set(combo.id, selected); renderComboCards(); }); label.append(select);
          }
          choices.append(label);
        }
        card.append(choices);
      }
      const button = document.createElement("button"); button.type = "button"; button.className = "bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md text-center"; button.textContent = language === "en" ? "Order Now" : "অর্ডার করুন";
      const members = combo.pickCount ? selected : combo.productIds.map((id) => { const row = catalogue.products.find((entry) => entry.id === id); return { productId: id, sizeMl: row?.variants.find((variant) => variant.sizeMl === 10 && variant.inStock)?.sizeMl || row?.variants.find((variant) => variant.inStock)?.sizeMl }; });
      const available = combo.pickCount ? comboFromPrice(combo, catalogue.products) !== null : members.length === combo.productIds.length && members.every((entry) => catalogue.products.find((row) => row.id === entry.productId && row.active !== false)?.variants.some((variant) => variant.sizeMl === entry.sizeMl && variant.inStock));
      const total = members.length === (combo.pickCount || combo.productIds.length) ? selectedComboPrice(members, catalogue.products) : null;
      price.textContent = total === null ? `From ${money(combo.priceBdt)}` : money(total);
      button.disabled = !available || members.length !== (combo.pickCount || combo.productIds.length) || members.some((entry) => !entry.sizeMl);
      button.addEventListener("click", () => { if (button.disabled) return; cart.addCombo(combo.id, members); location.assign("/checkout/"); });
      card.append(button);
      if (catalogue.settings?.showWhatsAppButton !== false && catalogue.settings?.whatsappNumber) {
        const whatsapp = document.createElement("a"); whatsapp.className = "text-center underline"; whatsapp.textContent = language === "en" ? "Order via WhatsApp" : "WhatsApp-এ অর্ডার";
        const names = members.map((entry) => `${catalogue.products.find((row) => row.id === entry.productId)?.name?.[language]} ${entry.sizeMl}ml`).join(", ");
        whatsapp.href = `https://wa.me/${catalogue.settings.whatsappNumber}?text=${encodeURIComponent(`${combo.name[language] || combo.name.en}: ${names}`)}`;
        whatsapp.hidden = Boolean(combo.pickCount && members.length !== combo.pickCount); card.append(whatsapp);
      }
      return card;
    }));
  }
}

function updateSizeButtons() {
  document.querySelectorAll("[data-select-size]").forEach((button) => {
    const selected = Number(button.dataset.selectSize) === size;
    const available = Boolean(productVariant(button.dataset.selectSize)?.inStock);
    button.disabled = !available;
    button.setAttribute("aria-disabled", String(!available));
    button.setAttribute("aria-pressed", String(selected));
    button.textContent = `${button.dataset.selectSize}ml — ${money(productVariant(button.dataset.selectSize)?.priceBdt || 0)}`;
    button.classList.toggle("bg-light-primary", selected);
    button.classList.toggle("text-light-on-primary", selected);
    button.classList.toggle("border-light-primary", selected);
  });
  document.querySelectorAll("#product-desktop-layout [data-price-display], #product-mobile-layout [data-price-display]").forEach((node) => { node.textContent = money(productVariant(size || 6)?.priceBdt || 0); });
}

function updateLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-product-name]").forEach((node) => { node.textContent = product.name[language] || product.name.en; });
  document.querySelectorAll("[data-product-description]").forEach((node) => { node.textContent = product.description[language] || product.description.en; });
  document.querySelectorAll("[data-language-toggle]").forEach((node) => { node.textContent = language === "en" ? "বাংলা" : "English"; });
  document.querySelectorAll("#product-desktop-layout, #product-mobile-layout").forEach((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node._azraEnglish) {
        node._azraLeading = node.nodeValue.match(/^\s*/)?.[0] || "";
        node._azraTrailing = node.nodeValue.match(/\s*$/)?.[0] || "";
        node._azraEnglish = node.nodeValue.trim();
      }
      const translated = translations[node._azraEnglish];
      if (translated) node.nodeValue = `${node._azraLeading}${language === "bn" ? translated : node._azraEnglish}${node._azraTrailing}`;
    }
  });
  renderComboCards();
}

function setSize(value) {
  if (!productVariant(value)?.inStock) return;
  size = Number(value);
  updateSizeButtons();
}

function showOrderError(root) {
  let error = root.querySelector("[data-size-error]");
  if (!error) {
    error = document.createElement("p"); error.dataset.sizeError = "";
    error.className = "text-light-error font-label text-label-md";
    root.querySelector("[data-select-size]")?.parentElement?.after(error);
  }
  error.textContent = language === "en" ? "Choose a bottle size first." : "আগে বোতলের সাইজ বেছে নিন।";
}

function orderNow(root) {
  if (!size || !productVariant(size)?.inStock) { showOrderError(root); return false; }
  cart.addProduct(product.id, size, quantity);
  location.assign("/checkout/");
  return true;
}

function openWhatsApp(text) {
  const whatsappNumber = catalogue?.settings?.whatsappNumber;
  if (!whatsappNumber || catalogue.settings.showWhatsAppButton === false) return;
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
}

function renderDelivery() {
  const settings = catalogue.settings || {};
  const areas = settings.deliveryAreas || [];
  const line = areas.length
    ? areas.map((area) => `${area} ${Number.isInteger(settings.deliveryCharges?.[area]) ? money(settings.deliveryCharges[area]) : ""}`.trim()).join(" · ")
    : (language === "en" ? "Delivery charge confirmed by phone" : "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে");
  document.querySelectorAll("[data-delivery-note]").forEach((node) => { node.textContent = line; });
}

function wirePage() {
  document.querySelectorAll("[data-select-size]").forEach((button) => button.addEventListener("click", () => setSize(button.dataset.selectSize)));
  document.querySelectorAll("[data-quantity]").forEach((button) => button.addEventListener("click", () => {
    quantity = Math.max(1, Math.min(20, quantity + Number(button.dataset.quantity)));
    document.querySelectorAll("[data-quantity-value]").forEach((node) => { node.textContent = quantity; });
  }));
  document.querySelectorAll("[data-order-now]").forEach((button) => button.addEventListener("click", (event) => { event.preventDefault(); orderNow(button.closest(".azra-product-layout")); }));
  document.querySelectorAll("[data-whatsapp-product]").forEach((button) => button.addEventListener("click", () => {
    if (!size) { showOrderError(button.closest(".azra-product-layout")); return; }
    openWhatsApp(`AZRA order request: ${product.name.en}, ${size}ml, quantity ${quantity}. Tk ${productVariant(size)?.priceBdt || 0} each. Delivery charge confirmed by phone.`);
  }));
  if (catalogue.settings?.showWhatsAppButton === false) document.querySelectorAll("[data-whatsapp-product]").forEach((button) => { button.hidden = true; });
  document.querySelectorAll("[data-language-toggle]").forEach((button) => button.addEventListener("click", () => { language = language === "en" ? "bn" : "en"; updateLanguage(); renderDelivery(); }));
  document.querySelectorAll("[data-related-product]").forEach((anchor) => {
    const linked = catalogue.products.find((row) => row.id === anchor.dataset.relatedProduct);
    if (!linked) return;
    const label = [...anchor.querySelectorAll("h3,h4,p,span")].find((node) => /Tk\s*399/.test(node.textContent));
    if (label) label.textContent = money(linked.variants.find((item) => item.sizeMl === 6)?.priceBdt || 0);
  });
  renderComboCards();
  renderDelivery();
  updateSizeButtons();
}

async function initialize() {
  try {
    const mobileLayout = document.getElementById("product-mobile-layout");
    for (const [from, to] of [["/#collection", "/#mobile-collection"], ["/#combos", "/#mobile-combos"], ["/#about", "/#mobile-about"]]) {
      mobileLayout?.querySelectorAll(`a[href="${from}"]`).forEach((link) => { link.href = to; });
    }
const response = await fetch("/api/catalog", { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error("catalogue");
    catalogue = await response.json();
    product = catalogue.products.find((item) => item.id === slug);
    if (!product) throw new Error("product");
    size = product.variants.find((variant) => variant.sizeMl === 10 && variant.inStock)?.sizeMl
      || product.variants.find((variant) => variant.inStock)?.sizeMl || null;
    document.title = `${product.name.en} Price in Bangladesh, 6ml & 10ml | AZRA`;
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", product.description.en);
    document.querySelectorAll("#product-desktop-layout span, #product-mobile-layout span, #product-desktop-layout p, #product-mobile-layout p").forEach((node) => {
      if (/^Tk\s*399$/.test(node.textContent.trim())) node.dataset.priceDisplay = "";
      if (/Delivery charges? (are )?extra|Inside Dhaka Tk/i.test(node.textContent)) node.dataset.deliveryNote = "";
    });
    wirePage();
    updateProductImages();
    updateLanguage();
  } catch (error) {
    console.error("AZRA product catalogue unavailable", error);
    document.querySelectorAll("main").forEach((main) => {
      main.insertAdjacentHTML("afterbegin", '<p role="alert">Live prices and stock could not load. Please refresh the page.</p>');
    });
  }
}

initialize();
