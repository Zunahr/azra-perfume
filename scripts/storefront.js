import { cart } from "./cart-store.js";
import { urlSlug } from "./url-slugs.mjs";
import { calculateComboPrice } from "../functions/lib/pricing.js";
window.azraCart = cart;

function createScopedDocument(root, idPrefix = "") {
  const ownerDocument = root.ownerDocument;
  const prefixedId = (id) => idPrefix && !id.startsWith(idPrefix) ? idPrefix + id : id;
  const scopeSelector = (selector) => idPrefix ? selector.replace(/#([A-Za-z][\w-]*)/g, (_, id) => "#" + prefixedId(id)) : selector;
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
function mountDesktop(root) {
  const document = createScopedDocument(root, "");

      let currentLang = "en";
      let currentQvIndex = 0;
      let qvThumbIndex = 0;
      let quickViewAdding = false;
      let comboMode = 2;
      let selectedComboIds = [];
      const cardViews = [];
      const productSizes = [];
      const comboSizes = Object.create(null);

      const products = [];
      const environments = ["bg-env-olive", "bg-env-stone", "bg-env-rose", "bg-env-sage", "bg-env-sand"];

      function variantImage(p, sizeMl) {
        return p.gallery.find((image) => image.variantSizeMl === Number(sizeMl))?.src || p.imgComparison || "";
      }

      function setQuickViewGallery(index) {
        const p = products[index];
        if (!p) return;
        p.images = p.gallery.map((image) => ({
          ...image,
          label: image.label[currentLang] || image.label.en,
          size: image.variantSizeMl ? `${image.variantSizeMl}ml` : undefined,
          isPair: !image.variantSizeMl,
        }));
      }

      let canonicalCatalogue = null;
      const validatedPrices = { products:new Map(), combos:new Map() };

      const i18n = {
        en: {
          nav_shop: "Shop",
          nav_combos: "Combos",
          nav_about: "About",
          cart_link: "Cart",
          btn_add_cart: "Add to cart",
          hero_eyebrow: "Exhibition 01 — Five Fragrances",
          hero_title: "A quiet study in five distinct fragrances.",
          hero_sub:
            "Presented as an intimate botanical gallery. Each bottle is offered individually at Tk 449 / Tk 549 or as a curated set.",
          hero_cta: "Explore Collection",
          hero_cta_combos: "Curated Sets",
          col_eyebrow: "The Collection",
          col_title:
            "Five distinct fragrances, each in its own quiet environment.",
          col_note:
            "Each fragrance is available in 6ml and 10ml sizes. Switch sizes or inspect all studio and original views. Delivery charge extra, confirmed by phone.",
          p1_desc: "",
          p2_desc: "",
          p3_desc: "",
          p4_desc: "",
          p5_desc: "",
          btn_inspect: "Inspect & Order",
          interlude_eyebrow: "Chapter 02 — Curated Sets",
          interlude_title:
            "Collected together for gifting and personal rotation.",
          interlude_body:
            "Choose a pre-arranged pairing, assemble your own duo or trio, or collect all five fragrances at once.",
          combos_eyebrow: "Curated Sets",
          combos_title: "Thoughtful pairings with quiet savings.",
          combos_sub:
            "Choose website checkout to review your selected set. Delivery charge extra, confirmed by phone.",
          combo_oud_duo_desc: "Oriental Oud + Oud Noor",
          combo_rose_oud_desc: "Rose Milk + Oriental Oud",
          combo_all5_desc: "All five fragrances",
          save_49: "",
          save_346: "",
          best_value: "Best Value",
          btn_order_set: "Checkout with this set",
          builder_title: "Assemble Your Own Set",
          builder_sub:
            "Select your preferred fragrances and bottle sizes below. Delivery charge extra, confirmed by phone.",
          pick_any_2: "Pick Any 2 — From Tk 870",
          pick_any_3: "Pick Any 3 — From Tk 1,290",
          btn_order_custom: "Continue to website checkout",
          steps_eyebrow: "How Ordering Works",
          steps_title: "Three quiet steps from gallery to doorstep.",
          step1_t: "Choose a fragrance or curated set",
          step1_d:
            "Inspect any bottle in the gallery or assemble a Pick Any 2 / Pick Any 3 set.",
          step2_t: "Continue to checkout with your selection",
          step2_d:
            "Your selected fragrances, sizes and quantities are carried into secure website checkout.",
          step3_t: "Review your details and place the website order",
          step3_d:
            "Cash on Delivery. Delivery charge is extra and confirmed by phone.",
          faq_eyebrow: "Questions",
          faq_title: "Details & Ordering",
          faq1_q: "How do I complete my order?",
          faq1_a:
            "Choose Website Checkout to review your items and submit your order. WhatsApp remains available for help where enabled.",
          faq2_q: "Are delivery charges included in the listed prices?",
          faq2_a:
            "Delivery is extra: Tk 60 inside Chittagong and Tk 120 outside. It takes 1-3 days in Chittagong and 2-5 days outside. If a bottle arrives damaged, leaking or wrong, tell us within 24 hours with a photo or video and we will replace it free.",
          faq3_q: "Can I mix any fragrances in Pick Any 2 or Pick Any 3?",
          faq3_a:
            "Yes. Choose distinct fragrances and a size for each bottle. The set total updates from the selected variants.",
          invite_title:
            "Choose the scent that fits your quietest or brightest moments.",
          invite_sub:
            "If you would like help choosing a single bottle or a gift set, message us directly on WhatsApp.",
          invite_cta: "Message on WhatsApp",
          footer_note:
            "Five fragrances are available in 6ml and 10ml sizes. Delivery charge extra, confirmed by phone.",
          delivery_note:
            "Delivery charge extra, confirmed by phone.",
          btn_order_whatsapp: "Order via WhatsApp",
          btn_prev: "Previous",
          btn_next: "Next",
        },
        bn: {
          nav_shop: "কালেকশন",
          nav_combos: "কম্বো সেট",
          nav_about: "সম্পর্কে",
          cart_link: "কার্ট",
          btn_add_cart: "কার্টে যোগ করুন",
          hero_eyebrow: "প্রদর্শনী ০১ — পাঁচটি সুগন্ধি",
          hero_title: "পাঁচটি স্বতন্ত্র সুগন্ধির এক শান্ত প্রদর্শনী।",
          hero_sub:
            "প্রতিটি সুগন্ধি আলাদাভাবে ৩৯৯ টাকায় অথবা কিউরেটেড কম্বো সেটে পাওয়া যাচ্ছে।",
          hero_cta: "কালেকশন দেখুন",
          hero_cta_combos: "কম্বো সেট",
          col_eyebrow: "মূল কালেকশন",
          col_title: "পাঁচটি স্বতন্ত্র সুগন্ধি, প্রতিটি তার নিজস্ব শান্ত আবহে।",
          col_note:
            "প্রতিটি সুগন্ধিতে ৬ মিলি ও ১০ মিলি একসাথে দেখুন, অথবা একক সাইজ ও সম্পূর্ণ গ্যালারি দেখতে ক্লিক করুন। ডেলিভারি চার্জ প্রযোজ্য।",
          p1_desc: "",
          p2_desc: "",
          p3_desc: "",
          p4_desc: "",
          p5_desc: "",
          btn_inspect: "দেখুন ও অর্ডার করুন",
          interlude_eyebrow: "অধ্যায় ০২ — কিউরেটেড সেট",
          interlude_title: "উপহার ও প্রতিদিনের ব্যবহারের জন্য সাজানো সেট।",
          interlude_body:
            "তৈরি করা সেট বেছে নিন, নিজের পছন্দের ২টি বা ৩টি সাজান, অথবা পাঁচটি একসাথে সংগ্রহ করুন।",
          combos_eyebrow: "কিউরেটেড সেট",
          combos_title: "সাশ্রয়ী মূল্যে সাজানো সুগন্ধি সেট।",
          combos_sub:
            "ওয়েবসাইটে সেট বেছে অর্ডার করুন। WhatsApp-এ সহায়তাও পাওয়া যাবে। ডেলিভারি চার্জ আলাদাভাবে প্রযোজ্য।",
          combo_oud_duo_desc: "Oriental Oud + Oud Noor",
          combo_rose_oud_desc: "Rose Milk + Oriental Oud",
          combo_all5_desc: "পাঁচটি সুগন্ধি একসাথে",
          save_49: "সাশ্রয় ৪৯ টাকা",
          save_346: "সাশ্রয় ৩৪৬ টাকা",
          best_value: "সেরা সাশ্রয়",
          btn_order_set: "হোয়াটসঅ্যাপে সেট অর্ডার করুন",
          builder_title: "নিজের পছন্দমতো সেট সাজান",
          builder_sub:
            "নিচ থেকে আপনার পছন্দের সুগন্ধি ও বোতলের সাইজ নির্বাচন করুন। ডেলিভারি চার্জ প্রযোজ্য।",
          pick_any_2: "যেকোনো ২টি — ৮৭০ টাকা থেকে",
          pick_any_3: "যেকোনো ৩টি — ১,২৯০ টাকা থেকে",
          btn_order_custom: "হোয়াটসঅ্যাপে কাস্টম সেট অর্ডার করুন",
          steps_eyebrow: "অর্ডার করার নিয়ম",
          steps_title: "তিনটি সহজ ধাপে অর্ডার সম্পন্ন করুন।",
          step1_t: "সুগন্ধি বা কম্বো সেট বেছে নিন",
          step1_d:
            "গ্যালারি থেকে একক সুগন্ধি দেখুন অথবা নিজের পছন্দের ২টি বা ৩টির সেট সাজান।",
          step2_t: "আপনার নির্বাচনসহ চেকআউটে যান",
          step2_d:
            "নির্বাচিত সুগন্ধি, সাইজ ও পরিমাণ ওয়েবসাইট চেকআউটে থাকবে।",
          step3_t: "তথ্য দেখে ওয়েবসাইটে অর্ডার দিন",
          step3_d:
            "ক্যাশ অন ডেলিভারি। ডেলিভারি চার্জ আলাদা এবং ফোনে নিশ্চিত করা হবে।",
          faq_eyebrow: "প্রশ্নোত্তর",
          faq_title: "বিস্তারিত ও অর্ডার তথ্য",
          faq1_q: "কীভাবে অর্ডার সম্পন্ন করবো?",
          faq1_a:
            "ওয়েবসাইট চেকআউটে আইটেম যাচাই করে অর্ডার দিন। প্রয়োজনে WhatsApp-এ সাহায্য নিতে পারেন।",
          faq2_q: "উল্লিখিত মূল্যে কি ডেলিভারি চার্জ অন্তর্ভুক্ত?",
          faq2_a:
            "ডেলিভারি চার্জ আলাদা: চট্টগ্রামের ভেতরে ৬০ টাকা, বাইরে ১২০ টাকা। চট্টগ্রামে ১-৩ দিন, বাইরে ২-৫ দিন লাগে। বোতল ভাঙা, লিক করা বা ভুল হলে ২৪ ঘণ্টার মধ্যে ছবি বা ভিডিওসহ জানান, আমরা বিনামূল্যে বদলে দেব।",
          faq3_q: "Pick Any 2 বা Pick Any 3-এ কি যেকোনো সুগন্ধি মেশানো যাবে?",
          faq3_a:
            "হ্যাঁ। প্রতিটি বোতলের আলাদা সাইজ বেছে নিন; নির্বাচিত ভ্যারিয়েন্ট অনুযায়ী মোট মূল্য হিসাব হবে।",
          invite_title: "আপনার প্রতিটি বিশেষ মুহূর্তের জন্য সঠিক সুগন্ধিটি বেছে নিন।",
          invite_sub:
            "একক বোতল বা উপহার সেট নির্বাচনে সহায়তার জন্য সরাসরি হোয়াটসঅ্যাপে মেসেজ করুন।",
          invite_cta: "হোয়াটসঅ্যাপে মেসেজ করুন",
          footer_note: "পাঁচটি সুগন্ধি ৬ ও ১০ মিলি সাইজে পাওয়া যায়। ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে।",
          delivery_note:
            "ডেলিভারি চার্জ প্রযোজ্য। অর্ডার পাঠাতে ওয়েবসাইটে অর্ডার দিন।",
          btn_order_whatsapp: "হোয়াটসঅ্যাপে অর্ডার করুন",
          btn_prev: "পূর্ববর্তী",
          btn_next: "পরবর্তী",
        },
      };

      function setCardView(idx, view) {
        if ((view === "6ml" || view === "10ml") && !products[idx]?.backend?.variants.some((variant) => variant.sizeMl === Number(view.replace(/ml/i, "")) && variant.inStock)) return;
        cardViews[idx] = view;
        if (view === "6ml" || view === "10ml") productSizes[idx] = view;
        const cardPrice=document.getElementById(`card-price-${idx}`);
        const selectedPrice=validatedPrices.products.get(`${products[idx].id}-${productSizes[idx]}`);
        if(cardPrice&&selectedPrice!==undefined)cardPrice.textContent=priceLabel(selectedPrice);
        const p = products[idx];
        const mainImg = document.getElementById(`card-main-${idx}`);
        const altImg = document.getElementById(`card-alt-${idx}`);
        const pairLabels = document.getElementById(`card-pair-labels-${idx}`);

        if (mainImg && altImg) {
          if (view === "pair") {
            mainImg.hidden = false;
            altImg.hidden = false;
            mainImg.src = p.imgComparison;
            mainImg.alt = `${p.name} 6ml and 10ml studio pair`;
            altImg.src = p.img10ml;
            altImg.alt = `${p.name} 10ml bottle`;
          } else if (view === "6ml") {
            mainImg.hidden = false;
            altImg.hidden = false;
            mainImg.src = p.img6ml;
            mainImg.alt = `${p.name} 6ml bottle`;
            altImg.src = p.imgComparison;
            altImg.alt = `${p.name} 6ml and 10ml studio pair`;
          } else {
            mainImg.hidden = false;
            altImg.hidden = false;
            mainImg.src = p.img10ml;
            mainImg.alt = `${p.name} ${view} bottle`;
            altImg.src = p.imgComparison;
            altImg.alt = `${p.name} 6ml and 10ml studio pair`;
          }
        }
        if (pairLabels) {
          pairLabels.className =
            view === "pair"
              ? "w-full grid grid-cols-2 text-center pt-gutter-xs"
              : "hidden";
        }

        const pad = idx <= 1 ? "px-gutter-sm" : "px-gutter-xs";
        ["pair", "6ml", "10ml"].forEach((key) => {
          const btn = document.getElementById(`size-btn-${idx}-${key}`);
          if (btn) {
            btn.className = `${pad} py-gutter-xs rounded-sm font-label text-label-md border transition-colors duration-state-change ${view === key ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface hover:bg-light-surface-container-high"}`;
          }
        });

        if (
          document.getElementById("quick-view-dialog").open &&
          currentQvIndex === idx
        ) {
          if(view==="pair")qvThumbIndex=0;else{setQuickViewGallery(idx,view.replace(/ml/i,""));const sizeMl=Number(view.replace(/ml/i,""));qvThumbIndex=Math.max(0,products[idx].images.findIndex((image)=>Number(image.variantSizeMl)===sizeMl));}
          renderQuickView();
        }
      }

      function orderProductNow(index) {
        const target = products[index];
        if (target) { location.assign(`/products/${urlSlug(target.id)}`); return; }
        const p = products[index]; const size = Number(productSizes[index].replace(/ml/i, ""));
        if (!p?.backend?.variants.some((variant) => variant.sizeMl === size && variant.inStock)) return;
        window.azraCart.addProduct(p.id, size, 1); window.location.assign("/checkout/");
      }

      function renderDesktopProducts() {
        const container = document.getElementById("desktop-product-list");
        if (!container) return;
        container.replaceChildren();
        const templates = [...document.querySelectorAll("template[data-stitch-product-template]")];
        products.forEach((product, index) => {
          if (!product.variants.some((variant) => variant.inStock)) return;
          const template = templates[index % templates.length];
          if (!template) return;
          const card = template.content.firstElementChild.cloneNode(true);
          const templateIndex = Number(template.dataset.stitchProductTemplate);
          card.querySelectorAll("[data-stitch-id]").forEach((element) => {
            element.id = element.dataset.stitchId.replace(new RegExp(`-${templateIndex}(?=-|$)`), `-${index}`);
            delete element.dataset.stitchId;
          });
          card.querySelectorAll("[onclick]").forEach((element) => {
            element.setAttribute("onclick", element.getAttribute("onclick")
              .replaceAll(`openQuickView(${templateIndex}`, `openQuickView(${index}`)
              .replaceAll(`setCardView(${templateIndex}`, `setCardView(${index}`));
          });
          card.querySelectorAll('[id$="-6ml"], [id$="-10ml"]').forEach((button) => {
            const sizeMl = Number(button.id.endsWith("-6ml") ? 6 : 10);
            const available = product.variants.some((variant) => variant.sizeMl === sizeMl && variant.inStock);
            button.disabled = !available;
            button.setAttribute("aria-disabled", String(!available));
          });
          card.classList.forEach((className) => {
            if (className.startsWith("bg-env-")) card.classList.remove(className);
          });
          card.classList.add(product.env);
          card.querySelector("h3").textContent = product.name;
          const description = card.querySelector("p[data-i18n]");
          description.removeAttribute("data-i18n");
          description.textContent = product[currentLang];
          const price = card.querySelector('[id^="card-price-"]');
          price.textContent = priceLabel(validatedPrices.products.get(`${product.id}-${productSizes[index]}`) ?? 0);
          const number = card.querySelector(".font-mono");
          if (number) number.textContent = `${String(index + 1).padStart(2, "0")} / ${String(products.length).padStart(2, "0")}`;
          const mainImage = card.querySelector(".product-card-img-main");
          const altImage = card.querySelector(".product-card-img-alt");
          mainImage.src = product.imgComparison;
          mainImage.alt = `${product.name} 6ml and 10ml pair`;
          altImage.src = product.img10ml;
          altImage.alt = `${product.name} 10ml bottle`;
          container.appendChild(card);
        });
      }

      function applyLanguage(lang) {
        window.azraLanguage = lang;
        currentLang = lang;
        if (canonicalCatalogue) {
          products.forEach((p) => { p.name = p.backend.name[lang]; });
          document.querySelectorAll("#collection h3").forEach((heading,index)=>{if(products[index])heading.textContent=products[index].name;});
        }
        document.documentElement.lang = lang;
        document.getElementById("lang-toggle-label").textContent =
          lang === "en" ? "বাংলা" : "English";
        document.querySelectorAll("[data-i18n]").forEach((el) => {
          const key = el.getAttribute("data-i18n");
          if (i18n[lang][key]) el.textContent = i18n[lang][key];
        });
        renderDesktopProducts();
        renderComboBuilder();
        if (document.getElementById("quick-view-dialog").open) {
          renderQuickView();
        }
      }

      document.getElementById("lang-toggle").addEventListener("click", () => {
        applyLanguage(currentLang === "en" ? "bn" : "en");
      });

      function inferOrderPayload(itemText) {
        if (!canonicalCatalogue) return null;
        const p = products.find((item) => itemText.includes(item.name));
        if (/\bProduct:/i.test(itemText) && p) {
          const sizeText = (itemText.match(/(?:Size\s*:\s*)?(6|10)\s*ml/i) || [])[1];
          const index = products.indexOf(p);
          return { kind: "product", productId: p.id, sizeMl: Number(sizeText || productSizes[index].replace(/ml/i, "")), quantity: Number((itemText.match(/Quantity\s*:\s*(\d+)/i) || [])[1] || 1) };
        }
        const combo = canonicalCatalogue.combos.find((item) =>
          item.pickCount ? new RegExp(`Pick Any ${item.pickCount}`, "i").test(itemText) : itemText.includes(item.name.en) || itemText.includes(item.name.bn)
        );
        if (!combo) return null;
        const ids = combo.pickCount ? [...selectedComboIds] : combo.productIds;
        return { kind: "combo", comboId: combo.id, productIds: ids, sizes: Object.fromEntries(ids.map((id) => [id, comboSizes[id] || "10ml"])) };
      }

      function orderWhatsApp(itemText) {
        const whatsappNumber = canonicalCatalogue?.settings?.whatsappNumber;
        if (!whatsappNumber || canonicalCatalogue?.settings?.showWhatsAppButton === false) return;
        const payload = inferOrderPayload(itemText);
        const lines = [currentLang === "en" ? "Hello AZRA, I would like to order:" : "হ্যালো AZRA, আমি অর্ডার করতে চাই:"];
        if (payload?.kind === "product") {
          const p = canonicalCatalogue.products.find((item) => item.id === payload.productId);
          const variant = p?.variants.find((item) => item.sizeMl === payload.sizeMl);
          if (p && variant) {
            lines.push(`${currentLang === "en" ? "Product" : "পণ্য"}: ${p.name[currentLang]}`);
            lines.push(`${currentLang === "en" ? "Size" : "সাইজ"}: ${variant.sizeMl}ml`);
            lines.push(`${currentLang === "en" ? "Quantity" : "পরিমাণ"}: ${payload.quantity}`);
            lines.push(`${currentLang === "en" ? "Total" : "মোট"}: ${priceLabel(variant.priceBdt * payload.quantity)}`);
          }
        } else if (payload?.kind === "combo") {
          const combo = canonicalCatalogue.combos.find((item) => item.id === payload.comboId);
          if (combo) {
            const items = payload.productIds.map((id) => {
              const p = canonicalCatalogue.products.find((item) => item.id === id);
              return `${p.name[currentLang]} (${payload.sizes[id]})`;
            });
            lines.push(`${currentLang === "en" ? "Set" : "সেট"}: ${combo.name[currentLang]}`);
            lines.push(`${currentLang === "en" ? "Selected fragrances" : "বাছাই করা সুগন্ধি"}: ${items.join(", ")}`);
            lines.push(`${currentLang === "en" ? "Total" : "মোট"}: ${priceLabel(combo.priceBdt)}`);
          }
        } else {
          lines.push(itemText);
        }
        lines.push(currentLang === "en" ? "Delivery is charged separately. Please review this message and press Send. AZRA will confirm availability and delivery details." : "ডেলিভারি চার্জ আলাদা। বার্তাটি দেখে Send চাপুন। প্রাপ্যতা ও ডেলিভারির তথ্য AZRA নিশ্চিত করবে।");
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(url, "_blank", "noopener,noreferrer");
      }

      function applyWhatsAppVisibility() {
        const visible = canonicalCatalogue?.settings?.showWhatsAppButton !== false;
        document.querySelectorAll('button[onclick*="orderWhatsApp"]').forEach((button) => { button.hidden = !visible; });
      }

      function openQuickView(index) {
        const target = products[index];
        if (target) { location.assign(`/products/${urlSlug(target.id)}`); return; }
        quickViewAdding = false;
        currentQvIndex = index;
        if(cardViews[index]==="pair")qvThumbIndex=0;else{setQuickViewGallery(index);qvThumbIndex=products[index].images.findIndex((image)=>Number(image.variantSizeMl)===Number(productSizes[index].replace(/ml/i,"")));if(qvThumbIndex<0)qvThumbIndex=products[index].images.findIndex((image)=>image.isPair);if(qvThumbIndex<0)qvThumbIndex=0;}
        renderQuickView();
        const dlg = document.getElementById("quick-view-dialog");
        if (!dlg.open) dlg.showModal();
      }

      function closeQuickView() {
        document.getElementById("quick-view-dialog").close();
      }

      function addQuickViewToCart(goCheckout) {
        if (quickViewAdding) return;
        const p = products[currentQvIndex];
        const size = Number(productSizes[currentQvIndex].replace(/ml/i, ""));
        if (!p?.backend?.variants.some((variant) => variant.sizeMl === size && variant.inStock)) return;
        quickViewAdding = true;
        window.azraCart.addProduct(p.id, size, 1);
        closeQuickView();
        if (goCheckout) window.location.assign("/checkout/");
      }

      function stepQuickView(delta) {
        currentQvIndex =
          (currentQvIndex + delta + products.length) % products.length;
        if(cardViews[currentQvIndex]==="pair")qvThumbIndex=0;else{setQuickViewGallery(currentQvIndex);qvThumbIndex=products[currentQvIndex].images.findIndex((image)=>Number(image.variantSizeMl)===Number(productSizes[currentQvIndex].replace(/ml/i,"")));if(qvThumbIndex<0)qvThumbIndex=products[currentQvIndex].images.findIndex((image)=>image.isPair);if(qvThumbIndex<0)qvThumbIndex=0;}
        renderQuickView();
      }

      function setQvSize(size) {
        const sizeMl = Number(size.replace(/ml/i, ""));
        if (!products[currentQvIndex]?.backend?.variants.some((variant) => variant.sizeMl === sizeMl && variant.inStock)) return;
        productSizes[currentQvIndex] = size;
        setQuickViewGallery(currentQvIndex);
        qvThumbIndex = products[currentQvIndex].images.findIndex((image)=>Number(image.variantSizeMl)===Number(size.replace(/ml/i,"")));
        if(qvThumbIndex<0)qvThumbIndex=products[currentQvIndex].images.findIndex((image)=>image.isPair);if(qvThumbIndex<0)qvThumbIndex=0;
        setCardView(currentQvIndex, size);
        renderQuickView();
      }

      function renderQuickView() {
        const p = products[currentQvIndex];
        const activeSize = productSizes[currentQvIndex];
        const activeImg = p.images[qvThumbIndex] || p.images[0];

        document.getElementById("qv-index").textContent =
          `0${currentQvIndex + 1} / 05`;
        document.getElementById("qv-title").textContent = p.name;
        document.getElementById("qv-desc").textContent = p[currentLang];
        const priceNode=document.getElementById("qv-price");
        const qvAmount=validatedPrices.products.get(`${p.id}-${activeSize}`) ?? p.backend?.variants.find((v)=>v.sizeMl===Number(activeSize.replace(/ml/i,"")))?.priceBdt;
        if(priceNode&&qvAmount!==undefined)priceNode.textContent=priceLabel(qvAmount);
        const stage = document.getElementById("qv-stage");
        stage.className = `w-full aspect-[4/5] ${p.env} p-gutter-lg flex flex-col items-center justify-center`;
        const mainImg = document.getElementById("qv-main-img");
        mainImg.hidden = !activeImg;
        if (activeImg) {
          mainImg.src = activeImg.src;
          mainImg.alt = `${p.name} — ${activeImg.label}`;
        } else {
          mainImg.removeAttribute("src");
          mainImg.alt = `${p.name} 6ml image unavailable in supplied Stitch export`;
        }

        const pairLabels = document.getElementById("qv-pair-labels");
        if (pairLabels) {
          pairLabels.className = activeImg?.isPair
            ? "w-full grid grid-cols-2 text-center pt-gutter-xs"
            : "hidden";
        }

        const b6 = document.getElementById("qv-size-6ml");
        const b10 = document.getElementById("qv-size-10ml");
        b6.disabled = !p.backend?.variants.some((variant) => variant.sizeMl === 6 && variant.inStock);
        b10.disabled = !p.backend?.variants.some((variant) => variant.sizeMl === 10 && variant.inStock);
        b6.className = `px-gutter-md py-gutter-xs rounded-sm font-label text-label-md border transition-colors duration-state-change ${activeSize === "6ml" ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface hover:bg-light-surface-container-high"}`;
        b10.className = `px-gutter-md py-gutter-xs rounded-sm font-label text-label-md border transition-colors duration-state-change ${activeSize === "10ml" ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface hover:bg-light-surface-container-high"}`;

        const thumbs = document.getElementById("qv-thumbs");
        thumbs.innerHTML = "";
        p.images.forEach((imgObj, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.title = imgObj.label;
          btn.className = `aspect-square bg-light-surface-container-low p-gutter-xs border ${idx === qvThumbIndex ? "border-light-primary" : "border-light-outline-variant"} hover:border-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary`;
          btn.innerHTML = `<img src="${imgObj.src}" alt="${p.name} ${imgObj.label}" class="w-full h-full object-contain" />`;
          btn.onclick = () => {
            qvThumbIndex = idx;
            if (imgObj.size) productSizes[currentQvIndex] = imgObj.size;
            renderQuickView();
          };
          thumbs.appendChild(btn);
        });

        document.getElementById("qv-order-btn").onclick = () => addQuickViewToCart(true);
        document.getElementById("qv-cart-btn").onclick = () => addQuickViewToCart(false);
        const whatsapp = document.getElementById("qv-whatsapp-btn");
        if (whatsapp) { whatsapp.hidden = canonicalCatalogue?.settings?.showWhatsAppButton === false; whatsapp.onclick = () => orderWhatsApp(`Product: ${p.name} | Size: ${productSizes[currentQvIndex]} | Quantity: 1`); }
      }

      function setComboMode(mode) {
        comboMode = mode;
        selectedComboIds = selectedComboIds.slice(0, mode);
        const t2 = document.getElementById("tab-pick-2");
        const t3 = document.getElementById("tab-pick-3");
        if (mode === 2) {
          t2.className =
            "px-gutter-lg py-gutter-sm rounded-sm font-label text-label-lg bg-dark-primary text-dark-on-primary transition-colors duration-state-change";
          t3.className =
            "px-gutter-lg py-gutter-sm rounded-sm font-label text-label-lg border border-dark-outline text-on-env-charcoal hover:bg-dark-surface-container-high transition-colors duration-state-change";
        } else {
          t3.className =
            "px-gutter-lg py-gutter-sm rounded-sm font-label text-label-lg bg-dark-primary text-dark-on-primary transition-colors duration-state-change";
          t2.className =
            "px-gutter-lg py-gutter-sm rounded-sm font-label text-label-lg border border-dark-outline text-on-env-charcoal hover:bg-dark-surface-container-high transition-colors duration-state-change";
        }
        renderComboBuilder();
      }

      function setComboItemSize(id, size) {
        const p = products.find((item) => item.id === id);
        if (!p?.backend?.variants.some((variant) => variant.sizeMl === Number(size.replace(/ml/i, "")) && variant.inStock)) return;
        comboSizes[id] = size;
        renderComboBuilder();
      }

      function toggleComboProduct(id) {
        const idx = selectedComboIds.indexOf(id);
        if (idx > -1) {
          selectedComboIds.splice(idx, 1);
        } else if (selectedComboIds.length < comboMode) {
          selectedComboIds.push(id);
        }
        renderComboBuilder();
      }

      function renderComboStage() {
        const stage = document.getElementById("combo-live-stage");
        if (!stage) return;
        if (selectedComboIds.length === 0) {
          stage.innerHTML = `<p class="font-body text-body-md text-dark-on-surface-variant text-center">${
            currentLang === "en"
              ? `Select ${comboMode} fragrances below to preview your custom set together.`
              : `একসাথে প্রিভিউ দেখতে নিচ থেকে ${comboMode}টি সুগন্ধি নির্বাচন করুন।`
          }</p>`;
          return;
        }
        const itemsHtml = selectedComboIds
          .map((id, idx) => {
            const p = products.find((x) => x.id === id);
            const size = comboSizes[id] || "10ml";
            const src = size === "6ml" ? p.img6ml : p.img10ml;
            const offsetClass = idx % 2 === 1 ? "mt-gutter-md" : "";
            return `
          <div class="flex flex-col items-center gap-gutter-xs ${offsetClass}">
            <div class="w-24 sm:w-28 aspect-[4/5] ${p.env} p-gutter-xs flex items-center justify-center rounded-sm">
              ${src ? `<img src="${src}" alt="${p.name} ${size}" class="w-full h-full object-contain" />` : ""}
            </div>
            <span class="font-body text-label-md text-on-env-charcoal">${p.name}</span>
            <span class="font-mono text-mono-sm text-dark-primary">${size}</span>
          </div>
        `;
          })
          .join("");
        stage.innerHTML = `<div class="flex flex-wrap items-end justify-center gap-gutter-lg">${itemsHtml}</div>`;
      }

      function renderComboBuilder() {
        renderComboStage();
        const grid = document.getElementById("combo-grid");
        grid.innerHTML = "";
        products.filter((p) => p.variants.some((variant) => variant.inStock)).forEach((p) => {
          const isSelected = selectedComboIds.includes(p.id);
          const isFull = selectedComboIds.length >= comboMode && !isSelected;
          const size = comboSizes[p.id] || (p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "10ml" : "6ml");
          const imgSrc = size === "6ml" ? p.img6ml : p.img10ml;
          const card = document.createElement("div");
          card.setAttribute("role", "button");
          card.setAttribute("tabindex", isFull ? "-1" : "0");
          card.setAttribute("aria-pressed", isSelected ? "true" : "false");
          card.setAttribute("data-component-id", "card-interactive-2");
          card.setAttribute("data-component-type", "card");
          card.setAttribute("data-component-variant", "interactive");
          card.className = `p-gutter-md rounded-sm border flex flex-col gap-gutter-sm transition-colors duration-state-change ${
            isSelected
              ? "bg-dark-surface-container-high border-dark-primary cursor-pointer"
              : isFull
                ? "bg-dark-surface-container border-dark-outline-variant opacity-50 cursor-not-allowed"
                : "bg-dark-surface-container border-dark-outline-variant hover:border-dark-primary cursor-pointer"
          }`;
          card.onclick = () => {
            if (!isFull) toggleComboProduct(p.id);
          };
          card.onkeydown = (e) => {
            if ((e.key === "Enter" || e.key === " ") && !isFull) {
              e.preventDefault();
              toggleComboProduct(p.id);
            }
          };
          card.innerHTML = `
          <div class="w-full aspect-[4/5] ${p.env} p-gutter-xs flex items-center justify-center">
            ${imgSrc ? `<img src="${imgSrc}" alt="${p.name} ${size}" class="w-full h-full object-contain" />` : ""}
          </div>
          <div class="flex items-center justify-between gap-gutter-xs">
            <span class="font-body text-title-md text-on-env-charcoal">${p.name}</span>
            <span class="font-mono text-mono-sm ${isSelected ? "text-dark-primary" : "text-dark-on-surface-variant"}">${isSelected ? (currentLang === "en" ? "Selected" : "নির্বাচিত") : currentLang === "en" ? "Select" : "বাছাই"}</span>
          </div>
          <div class="flex items-center gap-gutter-xs pt-gutter-xs border-t border-dark-outline-variant">
            <button type="button" ${p.variants.some((variant) => variant.sizeMl === 6 && variant.inStock) ? "" : "disabled"} onclick="event.stopPropagation(); window.azraDesktop.setComboItemSize('${p.id}', '6ml')" class="px-gutter-sm py-0.5 rounded-sm font-mono text-mono-sm border disabled:opacity-40 ${size === "6ml" ? "bg-dark-primary text-dark-on-primary border-dark-primary" : "border-dark-outline text-dark-on-surface-variant hover:border-dark-primary"}">6ml</button>
            <button type="button" ${p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "" : "disabled"} onclick="event.stopPropagation(); window.azraDesktop.setComboItemSize('${p.id}', '10ml')" class="px-gutter-sm py-0.5 rounded-sm font-mono text-mono-sm border disabled:opacity-40 ${size === "10ml" ? "bg-dark-primary text-dark-on-primary border-dark-primary" : "border-dark-outline text-dark-on-surface-variant hover:border-dark-primary"}">10ml</button>
          </div>
        `;
          grid.appendChild(card);
        });

        const countEl = document.getElementById("combo-count-badge");
        const priceEl = document.getElementById("combo-price-summary");
        const namesEl = document.getElementById("combo-selected-names");
        const orderBtn = document.getElementById("combo-order-btn");
        const cartBtn = document.getElementById("combo-cart-btn");

        countEl.textContent =
          currentLang === "en"
            ? `${selectedComboIds.length} / ${comboMode} selected`
            : `${selectedComboIds.length} / ${comboMode}টি নির্বাচিত`;

        const activeCombo=canonicalCatalogue?.combos.find((c)=>c.id===(comboMode===2?"pick-2":"pick-3"));
        const selectedPrices=selectedComboIds.map((id)=>canonicalCatalogue?.products.find((product)=>product.id===id)?.variants.find((variant)=>variant.sizeMl===Number((comboSizes[id]||"10ml").replace(/ml/i,"")))?.priceBdt);
        const activePrice=selectedPrices.length===comboMode&&selectedPrices.every(Number.isInteger)?calculateComboPrice(selectedPrices):activeCombo?.priceBdt;
        document.getElementById("combo-price-summary").textContent=activePrice?priceLabel(activePrice):(currentLang==="en"?"Choose available sizes to see your total":"সাইজ বেছে মোট মূল্য দেখুন");

        if (selectedComboIds.length === 0) {
          namesEl.textContent =
            currentLang === "en"
              ? `Select ${comboMode} fragrances to continue.`
              : `চালিয়ে যেতে ${comboMode}টি সুগন্ধি নির্বাচন করুন।`;
        } else {
          const names = selectedComboIds
            .map(
              (id) =>
                `${products.find((x) => x.id === id).name} (${comboSizes[id]})`,
            )
            .join(", ");
          namesEl.textContent = names;
        }

        orderBtn.disabled = selectedComboIds.length !== comboMode;
        if (cartBtn) cartBtn.disabled = selectedComboIds.length !== comboMode;
      }

      function orderCustomCombo() {
        if (selectedComboIds.length !== comboMode) return;
        const names = selectedComboIds
          .map(
            (id) =>
              `${products.find((x) => x.id === id).name} [${comboSizes[id]}]`,
          )
          .join(" + ");
        const unitPrices=selectedComboIds.map((id)=>canonicalCatalogue.products.find((product)=>product.id===id)?.variants.find((variant)=>variant.sizeMl===Number((comboSizes[id]||"10ml").replace(/ml/i,"")))?.priceBdt);
        const price=priceLabel(calculateComboPrice(unitPrices));
        orderWhatsApp(`Pick Any ${comboMode} (${names}) — ${price}`);
      }

      function addNamedComboToCart(comboId) {
        const combo = canonicalCatalogue?.combos.find((item) => item.id === comboId);
        if (!combo?.productIds) return;
        window.azraCart.addCombo(comboId, combo.productIds.map((productId) => ({ productId, sizeMl: 10 })));
      }

      function addCustomComboToCart() {
        if (selectedComboIds.length !== comboMode) return;
        window.azraCart.addCombo(`pick-${comboMode}`, selectedComboIds.map((productId) => ({
          productId,
          sizeMl: Number((comboSizes[productId] || "10ml").replace(/ml/i, "")),
        })));
      }

      function priceLabel(amount) {
        if(currentLang==="en")return `Tk ${Number(amount||0).toLocaleString("en-US")}`;
        return `৳ ${String(amount||0).replace(/\d/g,(digit)=>"০১২৩৪৫৬৭৮৯"[digit])}`;
      }
      function priceFor(amount, language) {
        const number=Number(amount||0).toLocaleString("en-US");
        if(language==="en")return `Tk ${number}`;
        return `${number.replace(/\d/g,(digit)=>"০১২৩৪৫৬৭৮৯"[digit])} টাকা`;
      }
      function priceLabel(amount) { return priceFor(amount,currentLang); }
      async function initializeAzraCatalogue() {
        const response = await fetch("/api/catalog", { headers: { accept: "application/json" } });
        if (!response.ok) throw new Error("catalog_unavailable");
        canonicalCatalogue = await response.json();

        const catalogueProducts = Array.isArray(canonicalCatalogue.products) ? canonicalCatalogue.products.slice(0, 100) : [];
        products.splice(0, products.length, ...catalogueProducts.map((item, index) => {
          const gallery = (item.images || []).map((image) => ({ ...image, src: image.src || image.localPath || "" }));
          const environment = environments.includes(`bg-env-${item.colour}`) ? `bg-env-${item.colour}` : environments[index % environments.length];
          const product = { ...item, backend: item, env: environment, gallery, images: [], name: item.name[currentLang], en: item.description.en, bn: item.description.bn };
          product.imgComparison = gallery.find((image) => !image.variantSizeMl)?.src || gallery[0]?.src || "";
          product.img6ml = gallery.find((image) => image.variantSizeMl === 6)?.src || product.imgComparison;
          product.img10ml = gallery.find((image) => image.variantSizeMl === 10)?.src || product.imgComparison;
          return product;
        }));

        cardViews.splice(0, cardViews.length, ...products.map(() => "pair"));
        productSizes.splice(0, productSizes.length, ...products.map((p) => p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "10ml" : "6ml"));
        for (const p of products) {
          comboSizes[p.id] = comboSizes[p.id] || (p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "10ml" : "6ml");
          setQuickViewGallery(products.indexOf(p));
          for (const variant of p.variants) validatedPrices.products.set(`${p.id}-${variant.sizeMl}ml`, variant.priceBdt);
        }
        for (const combo of canonicalCatalogue.combos || []) validatedPrices.combos.set(combo.id, combo.priceBdt);

        for (const [index, p] of products.entries()) {
          i18n.en[`p${index + 1}_desc`] = p.description.en;
          i18n.bn[`p${index + 1}_desc`] = p.description.bn;
        }
        for (const language of Object.keys(i18n)) {
        }
        if (typeof renderDesktopProducts === "function") renderDesktopProducts();
        if (typeof renderMobileProducts === "function") renderMobileProducts();
        renderComboBuilder();
        applyWhatsAppVisibility();
        applyLanguage(window.azraLanguage || currentLang);
      }
  window.azraDesktop = { variantImage, setQuickViewGallery, setCardView, orderProductNow, renderDesktopProducts, applyLanguage, inferOrderPayload, orderWhatsApp, applyWhatsAppVisibility, openQuickView, closeQuickView, addQuickViewToCart, stepQuickView, setQvSize, renderQuickView, setComboMode, setComboItemSize, toggleComboProduct, renderComboStage, renderComboBuilder, orderCustomCombo, addNamedComboToCart, addCustomComboToCart, priceLabel, priceFor, initializeAzraCatalogue };
  initializeAzraCatalogue().catch((error) => console.error("AZRA catalogue failed to load", error));
}
mountDesktop(document.querySelector("#azra-desktop-layout"));

function mountMobile(root) {
  const document = createScopedDocument(root, "mobile-");

      let currentLang = "en";
      let currentQvIndex = 0;
      let qvThumbIndex = 0;
      let quickViewAdding = false;
      let comboMode = 2;
      let selectedComboIds = [];
      const cardViews = [];
      const productSizes = [];
      const comboSizes = Object.create(null);

      const products = [];
      const environments = ["bg-env-olive", "bg-env-stone", "bg-env-rose", "bg-env-sage", "bg-env-sand"];

      function variantImage(p, sizeMl) {
        return p.gallery.find((image) => image.variantSizeMl === Number(sizeMl))?.src || p.imgComparison || "";
      }

      function setQuickViewGallery(index) {
        const p = products[index];
        if (!p) return;
        p.images = p.gallery.map((image) => ({
          ...image,
          label: image.label[currentLang] || image.label.en,
          size: image.variantSizeMl ? `${image.variantSizeMl}ml` : undefined,
          isPair: !image.variantSizeMl,
        }));
      }

      let canonicalCatalogue = null;
      const validatedPrices = { products:new Map(), combos:new Map() };

      const i18n = {
        en: {
          nav_shop: "Shop",
          nav_combos: "Combos",
          nav_about: "About",
          cart_link: "Cart",
          btn_add_cart: "Add to cart",
          hero_eyebrow: "Exhibition 01 — Five Fragrances",
          hero_title: "A quiet study in five distinct fragrances.",
          hero_sub:
            "Each bottle is offered individually at Tk 449 / Tk 549 or as a curated set.",
          hero_cta: "Explore Collection",
          hero_cta_combos: "Curated Sets",
          col_eyebrow: "The Collection",
          col_title:
            "Five distinct fragrances, each in its own quiet environment.",
          col_note_mobile:
            "Each fragrance is available in 6ml and 10ml sizes. Switch sizes or tap for Quick View. Delivery charge extra, confirmed by phone.",
          interlude_eyebrow: "Chapter 02 — Curated Sets",
          interlude_title:
            "Collected together for gifting and personal rotation.",
          combos_eyebrow: "Curated Sets",
          combos_title: "Thoughtful pairings with quiet savings.",
          combos_sub:
            "Choose website checkout to review your selected set. Delivery charge extra, confirmed by phone.",
          combo_all5_desc: "All five fragrances",
          save_49: "",
          save_346: "",
          best_value: "Best Value",
          btn_order_set: "Checkout with this set",
          builder_title: "Assemble Your Own Set",
          builder_sub:
            "Select your preferred fragrances below. Delivery charge extra, confirmed by phone.",
          pick_any_2: "Pick Any 2 — From Tk 870",
          pick_any_3: "Pick Any 3 — From Tk 1,290",
          btn_order_custom: "Continue to website checkout",
          steps_eyebrow: "How Ordering Works",
          steps_title: "Three quiet steps from gallery to doorstep.",
          step1_t: "Choose a fragrance or curated set",
          step1_d:
            "Inspect any bottle or assemble a Pick Any 2 / Pick Any 3 set.",
          step2_t: "Continue to checkout with your selection",
          step2_d:
            "Review your selected fragrances, sizes and total in website checkout.",
          step3_t: "Review your details and place the website order",
          step3_d: "Cash on Delivery. Delivery charge is extra and confirmed by phone.",
          faq_title: "Details & Ordering",
          faq1_q: "How do I complete my order?",
          faq1_a:
            "Website Checkout is the primary way to place an order. WhatsApp is available for help where enabled.",
          faq2_q: "Are delivery charges included?",
          faq2_a:
            "Delivery is extra: Tk 60 inside Chittagong and Tk 120 outside. It takes 1-3 days in Chittagong and 2-5 days outside. If a bottle arrives damaged, leaking or wrong, tell us within 24 hours with a photo or video and we will replace it free.",
          invite_title:
            "Choose the scent that fits your quietest or brightest moments.",
          invite_cta: "Message on WhatsApp",
          footer_note:
            "Five fragrances are available in 6ml and 10ml sizes. Delivery charge extra, confirmed by phone.",
          btn_order_whatsapp: "Order via WhatsApp",
          btn_prev: "Previous",
          btn_next: "Next",
        },
        bn: {
          nav_shop: "কালেকশন",
          nav_combos: "কম্বো সেট",
          nav_about: "সম্পর্কে",
          cart_link: "কার্ট",
          btn_add_cart: "কার্টে যোগ করুন",
          hero_eyebrow: "প্রদর্শনী ০১ — পাঁচটি সুগন্ধি",
          hero_title: "পাঁচটি স্বতন্ত্র সুগন্ধির এক শান্ত প্রদর্শনী।",
          hero_sub:
            "প্রতিটি সুগন্ধি আলাদাভাবে ৩৯৯ টাকায় অথবা কিউরেটেড কম্বো সেটে পাওয়া যাচ্ছে।",
          hero_cta: "কালেকশন দেখুন",
          hero_cta_combos: "কম্বো সেট",
          col_eyebrow: "মূল কালেকশন",
          col_title: "পাঁচটি স্বতন্ত্র সুগন্ধি, প্রতিটি তার নিজস্ব শান্ত আবহে।",
          col_note_mobile:
            "প্রতিটি সুগন্ধিতে ৬ মিলি ও ১০ মিলি একসাথে দেখুন, অথবা বিস্তারিত দেখতে Quick View খুলুন। ডেলিভারি চার্জ প্রযোজ্য।",
          interlude_eyebrow: "অধ্যায় ০২ — কিউরেটেড সেট",
          interlude_title: "উপহার ও প্রতিদিনের ব্যবহারের জন্য সাজানো সেট।",
          combos_eyebrow: "কিউরেটেড সেট",
          combos_title: "সাশ্রয়ী মূল্যে সাজানো সুগন্ধি সেট।",
          combos_sub:
            "ওয়েবসাইটে সেট বেছে অর্ডার করুন। WhatsApp-এ সহায়তাও পাওয়া যাবে। ডেলিভারি চার্জ প্রযোজ্য।",
          combo_all5_desc: "পাঁচটি সুগন্ধি একসাথে",
          save_49: "সাশ্রয় ৪৯ টাকা",
          save_346: "সাশ্রয় ৩৪৬ টাকা",
          best_value: "সেরা সাশ্রয়",
          btn_order_set: "হোয়াটসঅ্যাপে সেট অর্ডার করুন",
          builder_title: "নিজের পছন্দমতো সেট সাজান",
          builder_sub:
            "নিচ থেকে আপনার পছন্দের সুগন্ধি নির্বাচন করুন। ডেলিভারি চার্জ প্রযোজ্য।",
          pick_any_2: "যেকোনো ২টি — ৮৭০ টাকা থেকে",
          pick_any_3: "যেকোনো ৩টি — ১,২৯০ টাকা থেকে",
          btn_order_custom: "হোয়াটসঅ্যাপে কাস্টম সেট অর্ডার করুন",
          steps_eyebrow: "অর্ডার করার নিয়ম",
          steps_title: "তিনটি সহজ ধাপে অর্ডার সম্পন্ন করুন।",
          step1_t: "সুগন্ধি বা কম্বো সেট বেছে নিন",
          step1_d: "একক সুগন্ধি দেখুন অথবা নিজের পছন্দের ২টি বা ৩টির সেট সাজান।",
          step2_t: "আপনার নির্বাচনসহ চেকআউটে যান",
          step2_d: "নির্বাচিত সুগন্ধি, সাইজ ও পরিমাণ ওয়েবসাইট চেকআউটে থাকবে।",
          step3_t: "তথ্য দেখে ওয়েবসাইটে অর্ডার দিন",
          step3_d: "ক্যাশ অন ডেলিভারি। ডেলিভারি চার্জ আলাদা এবং ফোনে নিশ্চিত করা হবে।",
          faq_title: "বিস্তারিত ও অর্ডার তথ্য",
          faq1_q: "কীভাবে অর্ডার সম্পন্ন করবো?",
          faq1_a:
            "ওয়েবসাইট চেকআউটে আইটেম যাচাই করে অর্ডার দিন। প্রয়োজনে WhatsApp-এ সাহায্য নিতে পারেন।",
          faq2_q: "ডেলিভারি চার্জ কি অন্তর্ভুক্ত?",
          faq2_a:
            "ডেলিভারি চার্জ আলাদা: চট্টগ্রামের ভেতরে ৬০ টাকা, বাইরে ১২০ টাকা। চট্টগ্রামে ১-৩ দিন, বাইরে ২-৫ দিন লাগে। বোতল ভাঙা, লিক করা বা ভুল হলে ২৪ ঘণ্টার মধ্যে ছবি বা ভিডিওসহ জানান, আমরা বিনামূল্যে বদলে দেব।",
          invite_title: "আপনার প্রতিটি বিশেষ মুহূর্তের জন্য সঠিক সুগন্ধিটি বেছে নিন।",
          invite_cta: "হোয়াটসঅ্যাপে মেসেজ করুন",
          footer_note: "পাঁচটি সুগন্ধি ৬ ও ১০ মিলি সাইজে পাওয়া যায়। ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে।",
          btn_order_whatsapp: "হোয়াটসঅ্যাপে অর্ডার করুন",
          btn_prev: "পূর্ববর্তী",
          btn_next: "পরবর্তী",
        },
      };

      function setMobileCardView(idx, view) {
        if ((view === "6ml" || view === "10ml") && !products[idx]?.backend?.variants.some((variant) => variant.sizeMl === Number(view.replace(/ml/i, "")) && variant.inStock)) return;
        cardViews[idx] = view;
        if (view === "6ml" || view === "10ml") productSizes[idx] = view;
        const cardPrice=document.getElementById(`card-price-${idx}`);
        const selectedPrice=validatedPrices.products.get(`${products[idx].id}-${productSizes[idx]}`);
        if(cardPrice&&selectedPrice!==undefined)cardPrice.textContent=priceLabel(selectedPrice);
        renderMobileProducts();
      }

      function orderProductNow(index) {
        const target = products[index];
        if (target) { location.assign(`/products/${urlSlug(target.id)}`); return; }
        const p = products[index]; const size = Number(productSizes[index].replace(/ml/i, ""));
        if (!p?.backend?.variants.some((variant) => variant.sizeMl === size && variant.inStock)) return;
        window.azraCart.addProduct(p.id, size, 1); window.location.assign("/checkout/");
      }

      function renderMobileProducts() {
        const container = document.getElementById("mobile-product-list");
        container.innerHTML = "";
        products.forEach((p, idx) => {
          if (!p.variants.some((variant) => variant.inStock)) return;
          const view = cardViews[idx];
          const size = productSizes[idx];
          const imgSrc =
            view === "pair"
              ? p.imgComparison
              : view === "6ml"
                ? p.img6ml
                : p.img10ml;
          const card = document.createElement("article");
          card.className = `${p.env} p-gutter-lg flex flex-col gap-gutter-md`;
          card.innerHTML = `
          <div class="w-full aspect-[4/5] bg-light-surface-container-lowest p-gutter-md flex flex-col items-center justify-center" onclick="window.azraMobile.openQuickView(${idx})">
            <div class="w-full flex-1 flex items-center justify-center overflow-hidden">
              ${imgSrc ? `<img id="m-img-${idx}" src="${imgSrc}" alt="${p.name} ${view === "pair" ? "6ml and 10ml pair" : view}" class="w-full h-full object-contain" />` : ""}
            </div>
            ${
              view === "pair"
                ? `
              <div class="w-full grid grid-cols-2 text-center pt-gutter-xs">
                <span class="font-mono text-mono-sm text-light-on-surface-variant">6ml</span>
                <span class="font-mono text-mono-sm text-light-on-surface-variant">10ml</span>
              </div>
            `
                : ""
            }
          </div>
          <div class="flex items-baseline justify-between gap-gutter-sm">
            <h3 class="font-headline text-headline-sm text-light-on-surface">${p.name}</h3>
            <span class="font-body text-title-lg text-light-on-surface tabular-nums">${priceLabel(validatedPrices.products.get(`${p.id}-${size}`) ?? p.backend?.variants.find((v)=>v.sizeMl===Number(size.replace(/ml/i,"")))?.priceBdt ?? 0)}</span>
          </div>
          <p class="font-body text-body-md text-light-on-surface-variant">${p[currentLang]}</p>
          <div class="flex items-center gap-gutter-xs" role="group" aria-label="${p.name} bottle view">
            <button type="button" onclick="window.azraMobile.setMobileCardView(${idx}, 'pair')" class="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-md border ${view === "pair" ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface"}">Pair</button>
            <button type="button" ${p.variants.some((variant) => variant.sizeMl === 6 && variant.inStock) ? "" : "disabled"} onclick="window.azraMobile.setMobileCardView(${idx}, '6ml')" class="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-md border disabled:opacity-40 ${view === "6ml" ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface"}">6ml</button>
            <button type="button" ${p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "" : "disabled"} onclick="window.azraMobile.setMobileCardView(${idx}, '10ml')" class="px-gutter-sm py-gutter-xs rounded-sm font-label text-label-md border disabled:opacity-40 ${view === "10ml" ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface"}">10ml</button>
          </div>
          <div class="grid grid-cols-2 gap-gutter-sm">
            <button type="button" onclick="window.azraMobile.openQuickView(${idx})" class="px-gutter-md py-gutter-sm border border-light-outline rounded-sm font-label text-label-md text-light-on-surface">
              ${currentLang === "en" ? "View product" : "বিস্তারিত"}
            </button>
            <button type="button" onclick="window.azraMobile.orderProductNow(${idx})" class="px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded-sm font-label text-label-md">
              ${currentLang === "en" ? "Order Now" : "এখনই অর্ডার"}
            </button>
            <button type="button" onclick="window.azraMobile.orderWhatsApp('Product: ${p.name} | Size: ${size} | Quantity: 1')" class="px-gutter-md py-gutter-sm border border-light-outline rounded-sm font-label text-label-md" ${canonicalCatalogue?.settings?.showWhatsAppButton === false ? "hidden" : ""}>WhatsApp</button>
          </div>
        `;
          container.appendChild(card);
        });
      }

      function applyLanguage(lang) {
        window.azraLanguage = lang;
        currentLang = lang;
        if (canonicalCatalogue) {
          products.forEach((p) => { p.name = p.backend.name[lang]; });
          document.querySelectorAll("#collection h3").forEach((heading,index)=>{if(products[index])heading.textContent=products[index].name;});
        }
        document.documentElement.lang = lang;
        document.getElementById("lang-toggle-label").textContent =
          lang === "en" ? "বাংলা" : "English";
        document.querySelectorAll("[data-i18n]").forEach((el) => {
          const key = el.getAttribute("data-i18n");
          if (i18n[lang][key]) el.textContent = i18n[lang][key];
        });
        renderMobileProducts();
        renderComboBuilder();
        if (document.getElementById("quick-view-dialog").open)
          renderQuickView();
      }

      document.getElementById("lang-toggle").addEventListener("click", () => {
        applyLanguage(currentLang === "en" ? "bn" : "en");
      });

      function inferOrderPayload(itemText) {
        if (!canonicalCatalogue) return null;
        const p = products.find((item) => itemText.includes(item.name));
        if (/\bProduct:/i.test(itemText) && p) {
          const sizeText = (itemText.match(/(?:Size\s*:\s*)?(6|10)\s*ml/i) || [])[1];
          const index = products.indexOf(p);
          return { kind: "product", productId: p.id, sizeMl: Number(sizeText || productSizes[index].replace(/ml/i, "")), quantity: Number((itemText.match(/Quantity\s*:\s*(\d+)/i) || [])[1] || 1) };
        }
        const combo = canonicalCatalogue.combos.find((item) =>
          item.pickCount ? new RegExp(`Pick Any ${item.pickCount}`, "i").test(itemText) : itemText.includes(item.name.en) || itemText.includes(item.name.bn)
        );
        if (!combo) return null;
        const ids = combo.pickCount ? [...selectedComboIds] : combo.productIds;
        return { kind: "combo", comboId: combo.id, productIds: ids, sizes: Object.fromEntries(ids.map((id) => [id, comboSizes[id] || "10ml"])) };
      }

      function orderWhatsApp(itemText) {
        const whatsappNumber = canonicalCatalogue?.settings?.whatsappNumber;
        if (!whatsappNumber || canonicalCatalogue?.settings?.showWhatsAppButton === false) return;
        const payload = inferOrderPayload(itemText);
        const lines = [currentLang === "en" ? "Hello AZRA, I would like to order:" : "হ্যালো AZRA, আমি অর্ডার করতে চাই:"];
        if (payload?.kind === "product") {
          const p = canonicalCatalogue.products.find((item) => item.id === payload.productId);
          const variant = p?.variants.find((item) => item.sizeMl === payload.sizeMl);
          if (p && variant) {
            lines.push(`${currentLang === "en" ? "Product" : "পণ্য"}: ${p.name[currentLang]}`);
            lines.push(`${currentLang === "en" ? "Size" : "সাইজ"}: ${variant.sizeMl}ml`);
            lines.push(`${currentLang === "en" ? "Quantity" : "পরিমাণ"}: ${payload.quantity}`);
            lines.push(`${currentLang === "en" ? "Total" : "মোট"}: ${priceLabel(variant.priceBdt * payload.quantity)}`);
          }
        } else if (payload?.kind === "combo") {
          const combo = canonicalCatalogue.combos.find((item) => item.id === payload.comboId);
          if (combo) {
            const items = payload.productIds.map((id) => {
              const p = canonicalCatalogue.products.find((item) => item.id === id);
              return `${p.name[currentLang]} (${payload.sizes[id]})`;
            });
            lines.push(`${currentLang === "en" ? "Set" : "সেট"}: ${combo.name[currentLang]}`);
            lines.push(`${currentLang === "en" ? "Selected fragrances" : "বাছাই করা সুগন্ধি"}: ${items.join(", ")}`);
            lines.push(`${currentLang === "en" ? "Total" : "মোট"}: ${priceLabel(combo.priceBdt)}`);
          }
        } else {
          lines.push(itemText);
        }
        lines.push(currentLang === "en" ? "Delivery is charged separately. Please review this message and press Send. AZRA will confirm availability and delivery details." : "ডেলিভারি চার্জ আলাদা। বার্তাটি দেখে Send চাপুন। প্রাপ্যতা ও ডেলিভারির তথ্য AZRA নিশ্চিত করবে।");
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(url, "_blank", "noopener,noreferrer");
      }

      function applyWhatsAppVisibility() {
        const visible = canonicalCatalogue?.settings?.showWhatsAppButton !== false;
        document.querySelectorAll('button[onclick*="orderWhatsApp"]').forEach((button) => { button.hidden = !visible; });
      }

      function openQuickView(index) {
        const target = products[index];
        if (target) { location.assign(`/products/${urlSlug(target.id)}`); return; }
        quickViewAdding = false;
        currentQvIndex = index;
        if(cardViews[index]==="pair")qvThumbIndex=0;else{setQuickViewGallery(index);qvThumbIndex=products[index].images.findIndex((image)=>Number(image.variantSizeMl)===Number(productSizes[index].replace(/ml/i,"")));if(qvThumbIndex<0)qvThumbIndex=products[index].images.findIndex((image)=>image.isPair);if(qvThumbIndex<0)qvThumbIndex=0;}
        renderQuickView();
        const dlg = document.getElementById("quick-view-dialog");
        if (!dlg.open) dlg.showModal();
      }

      function closeQuickView() { document.getElementById("quick-view-dialog").close(); }

      function addQuickViewToCart(goCheckout) {
        if (quickViewAdding) return;
        const p = products[currentQvIndex];
        const size = Number(productSizes[currentQvIndex].replace(/ml/i, ""));
        if (!p?.backend?.variants.some((variant) => variant.sizeMl === size && variant.inStock)) return;
        quickViewAdding = true;
        window.azraCart.addProduct(p.id, size, 1);
        closeQuickView();
        if (goCheckout) window.location.assign("/checkout/");
      }

      function stepQuickView(delta) {
        currentQvIndex =
          (currentQvIndex + delta + products.length) % products.length;
        if(cardViews[currentQvIndex]==="pair")qvThumbIndex=0;else{setQuickViewGallery(currentQvIndex);qvThumbIndex=products[currentQvIndex].images.findIndex((image)=>Number(image.variantSizeMl)===Number(productSizes[currentQvIndex].replace(/ml/i,"")));if(qvThumbIndex<0)qvThumbIndex=products[currentQvIndex].images.findIndex((image)=>image.isPair);if(qvThumbIndex<0)qvThumbIndex=0;}
        renderQuickView();
      }

      function setQvSize(size) {
        const sizeMl = Number(size.replace(/ml/i, ""));
        if (!products[currentQvIndex]?.backend?.variants.some((variant) => variant.sizeMl === sizeMl && variant.inStock)) return;
        productSizes[currentQvIndex] = size;
        setQuickViewGallery(currentQvIndex);
        qvThumbIndex = products[currentQvIndex].images.findIndex((image)=>Number(image.variantSizeMl)===Number(size.replace(/ml/i,"")));
        if(qvThumbIndex<0)qvThumbIndex=products[currentQvIndex].images.findIndex((image)=>image.isPair);if(qvThumbIndex<0)qvThumbIndex=0;
        setMobileCardView(currentQvIndex, size);
        renderQuickView();
      }

      function renderQuickView() {
        const p = products[currentQvIndex];
        const activeSize = productSizes[currentQvIndex];
        const activeImg = p.images[qvThumbIndex] || p.images[0];

        document.getElementById("qv-index").textContent =
          `0${currentQvIndex + 1} / 05`;
        document.getElementById("qv-title").textContent = p.name;
        document.getElementById("qv-desc").textContent = p[currentLang];
        const priceNode=document.getElementById("qv-price");
        const qvAmount=validatedPrices.products.get(`${p.id}-${activeSize}`) ?? p.backend?.variants.find((v)=>v.sizeMl===Number(activeSize.replace(/ml/i,"")))?.priceBdt;
        if(priceNode&&qvAmount!==undefined)priceNode.textContent=priceLabel(qvAmount);
        document.getElementById("qv-stage").className =
          `w-full aspect-[4/5] ${p.env} p-gutter-md flex flex-col items-center justify-center mb-gutter-sm`;
        const mainImg = document.getElementById("qv-main-img");
        mainImg.hidden = !activeImg;
        if (activeImg) {
          mainImg.src = activeImg.src;
          mainImg.alt = `${p.name} — ${activeImg.label}`;
        } else {
          mainImg.removeAttribute("src");
          mainImg.alt = `${p.name} 6ml image unavailable in supplied Stitch export`;
        }

        const pairLabels = document.getElementById("qv-pair-labels");
        if (pairLabels) {
          pairLabels.className = activeImg?.isPair
            ? "w-full grid grid-cols-2 text-center pt-gutter-xs"
            : "hidden";
        }

        const b6 = document.getElementById("qv-size-6ml");
        const b10 = document.getElementById("qv-size-10ml");
        b6.disabled = !p.backend?.variants.some((variant) => variant.sizeMl === 6 && variant.inStock);
        b10.disabled = !p.backend?.variants.some((variant) => variant.sizeMl === 10 && variant.inStock);
        b6.className = `px-gutter-sm py-gutter-xs rounded-sm font-label text-label-md border ${activeSize === "6ml" ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface"}`;
        b10.className = `px-gutter-sm py-gutter-xs rounded-sm font-label text-label-md border ${activeSize === "10ml" ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline text-light-on-surface"}`;

        const thumbs = document.getElementById("qv-thumbs");
        thumbs.innerHTML = "";
        p.images.forEach((imgObj, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.title = imgObj.label;
          btn.className = `aspect-square bg-light-surface-container-low p-gutter-xs border ${idx === qvThumbIndex ? "border-light-primary" : "border-light-outline-variant"}`;
          btn.innerHTML = `<img src="${imgObj.src}" alt="${p.name} ${imgObj.label}" class="w-full h-full object-contain" />`;
          btn.onclick = () => {
            qvThumbIndex = idx;
            if (imgObj.size) productSizes[currentQvIndex] = imgObj.size;
            renderQuickView();
          };
          thumbs.appendChild(btn);
        });
        document.getElementById("qv-order-btn").onclick = () => addQuickViewToCart(true);
        document.getElementById("qv-cart-btn").onclick = () => addQuickViewToCart(false);
        const whatsapp = document.getElementById("qv-whatsapp-btn");
        if (whatsapp) { whatsapp.hidden = canonicalCatalogue?.settings?.showWhatsAppButton === false; whatsapp.onclick = () => orderWhatsApp(`Product: ${p.name} | Size: ${productSizes[currentQvIndex]} | Quantity: 1`); }
      }

      function setComboMode(mode) {
        comboMode = mode;
        selectedComboIds = selectedComboIds.slice(0, mode);
        const t2 = document.getElementById("tab-pick-2");
        const t3 = document.getElementById("tab-pick-3");
        if (mode === 2) {
          t2.className =
            "px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md bg-dark-primary text-dark-on-primary";
          t3.className =
            "px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md border border-dark-outline text-on-env-charcoal";
        } else {
          t3.className =
            "px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md bg-dark-primary text-dark-on-primary";
          t2.className =
            "px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md border border-dark-outline text-on-env-charcoal";
        }
        renderComboBuilder();
      }

      function setComboItemSize(id, size) {
        const p = products.find((item) => item.id === id);
        if (!p?.backend?.variants.some((variant) => variant.sizeMl === Number(size.replace(/ml/i, "")) && variant.inStock)) return;
        comboSizes[id] = size;
        renderComboBuilder();
      }

      function toggleComboProduct(id) {
        const idx = selectedComboIds.indexOf(id);
        if (idx > -1) selectedComboIds.splice(idx, 1);
        else if (selectedComboIds.length < comboMode) selectedComboIds.push(id);
        renderComboBuilder();
      }

      function renderComboStage() {
        const stage = document.getElementById("combo-live-stage");
        if (!stage) return;
        if (selectedComboIds.length === 0) {
          stage.innerHTML = `<p class="font-body text-body-md text-dark-on-surface-variant text-center">${
            currentLang === "en"
              ? `Select ${comboMode} fragrances below to preview your custom set together.`
              : `একসাথে প্রিভিউ দেখতে নিচ থেকে ${comboMode}টি সুগন্ধি নির্বাচন করুন।`
          }</p>`;
          return;
        }
        const itemsHtml = selectedComboIds
          .map((id, idx) => {
            const p = products.find((x) => x.id === id);
            const size = comboSizes[id] || "10ml";
            const src = size === "6ml" ? p.img6ml : p.img10ml;
            const offsetClass = idx % 2 === 1 ? "mt-gutter-sm" : "";
            return `
          <div class="flex flex-col items-center gap-gutter-xs ${offsetClass}">
            <div class="w-20 aspect-[4/5] ${p.env} p-1 flex items-center justify-center rounded-sm">
              ${src ? `<img src="${src}" alt="${p.name} ${size}" class="w-full h-full object-contain" />` : ""}
            </div>
            <span class="font-body text-label-md text-on-env-charcoal">${p.name}</span>
            <span class="font-mono text-mono-sm text-dark-primary">${size}</span>
          </div>
        `;
          })
          .join("");
        stage.innerHTML = `<div class="flex flex-wrap items-end justify-center gap-gutter-md">${itemsHtml}</div>`;
      }

      function renderComboBuilder() {
        renderComboStage();
        const grid = document.getElementById("combo-grid");
        grid.innerHTML = "";
        products.forEach((p) => {
          const isSelected = selectedComboIds.includes(p.id);
          const isFull = selectedComboIds.length >= comboMode && !isSelected;
          const size = comboSizes[p.id] || (p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "10ml" : "6ml");
          const imgSrc = size === "6ml" ? p.img6ml : p.img10ml;
          const card = document.createElement("div");
          card.setAttribute("role", "button");
          card.setAttribute("tabindex", isFull ? "-1" : "0");
          card.className = `p-gutter-sm rounded-sm border flex flex-col gap-gutter-xs ${isSelected ? "bg-dark-surface-container-high border-dark-primary" : isFull ? "bg-dark-surface-container border-dark-outline-variant opacity-50" : "bg-dark-surface-container border-dark-outline-variant"}`;
          card.onclick = () => {
            if (!isFull) toggleComboProduct(p.id);
          };
          card.innerHTML = `
          <div class="w-full aspect-[4/5] ${p.env} p-gutter-xs flex items-center justify-center">
            ${imgSrc ? `<img src="${imgSrc}" alt="${p.name} ${size}" class="w-full h-full object-contain" />` : ""}
          </div>
          <span class="font-body text-label-md text-on-env-charcoal">${p.name}</span>
          <div class="flex items-center justify-between gap-gutter-xs">
            <div class="flex items-center gap-gutter-xs">
              <button type="button" ${p.variants.some((variant) => variant.sizeMl === 6 && variant.inStock) ? "" : "disabled"} onclick="event.stopPropagation(); window.azraMobile.setComboItemSize('${p.id}', '6ml')" class="px-gutter-xs py-0.5 rounded-sm font-mono text-mono-sm border disabled:opacity-40 ${size === "6ml" ? "bg-dark-primary text-dark-on-primary border-dark-primary" : "border-dark-outline text-dark-on-surface-variant"}">6ml</button>
              <button type="button" ${p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "" : "disabled"} onclick="event.stopPropagation(); window.azraMobile.setComboItemSize('${p.id}', '10ml')" class="px-gutter-xs py-0.5 rounded-sm font-mono text-mono-sm border disabled:opacity-40 ${size === "10ml" ? "bg-dark-primary text-dark-on-primary border-dark-primary" : "border-dark-outline text-dark-on-surface-variant"}">10ml</button>
            </div>
            <span class="font-mono text-mono-sm ${isSelected ? "text-dark-primary" : "text-dark-on-surface-variant"}">${isSelected ? (currentLang === "en" ? "✓" : "✓") : "+"}</span>
          </div>
        `;
          grid.appendChild(card);
        });
        document.getElementById("combo-count-badge").textContent =
          currentLang === "en"
            ? `${selectedComboIds.length} / ${comboMode} selected`
            : `${selectedComboIds.length} / ${comboMode}টি নির্বাচিত`;
        const activeCombo=canonicalCatalogue?.combos.find((c)=>c.id===(comboMode===2?"pick-2":"pick-3"));
        const selectedPrices=selectedComboIds.map((id)=>canonicalCatalogue?.products.find((product)=>product.id===id)?.variants.find((variant)=>variant.sizeMl===Number((comboSizes[id]||"10ml").replace(/ml/i,"")))?.priceBdt);
        const activePrice=selectedPrices.length===comboMode&&selectedPrices.every(Number.isInteger)?calculateComboPrice(selectedPrices):activeCombo?.priceBdt;
        document.getElementById("combo-price-summary").textContent=activePrice?priceLabel(activePrice):(currentLang==="en"?"Choose available sizes to see your total":"সাইজ বেছে মোট মূল্য দেখুন");
        document.getElementById("combo-selected-names").textContent =
          selectedComboIds.length === 0
            ? currentLang === "en"
              ? `Select ${comboMode} fragrances to continue.`
              : `${comboMode}টি সুগন্ধি বাছাই করুন।`
            : selectedComboIds
                .map(
                  (id) =>
                    `${products.find((x) => x.id === id).name} (${comboSizes[id]})`,
                )
                .join(", ");
        document.getElementById("combo-order-btn").disabled =
          selectedComboIds.length !== comboMode;
        const cartButton = document.getElementById("combo-cart-btn");
        if (cartButton) cartButton.disabled = selectedComboIds.length !== comboMode;
      }

      function orderCustomCombo() {
        if (selectedComboIds.length !== comboMode) return;
        const names = selectedComboIds
          .map(
            (id) =>
              `${products.find((x) => x.id === id).name} [${comboSizes[id]}]`,
          )
          .join(" + ");
        orderWhatsApp(
          `Pick Any ${comboMode} (${names}) — ${comboMode === 2 ? "From Tk 870" : "From Tk 1,290"}`,
        );
      }

      function addNamedComboToCart(comboId) {
        const combo = canonicalCatalogue?.combos.find((item) => item.id === comboId);
        if (!combo?.productIds) return;
        window.azraCart.addCombo(comboId, combo.productIds.map((productId) => ({ productId, sizeMl: 10 })));
      }

      function addCustomComboToCart() {
        if (selectedComboIds.length !== comboMode) return;
        window.azraCart.addCombo(`pick-${comboMode}`, selectedComboIds.map((productId) => ({
          productId,
          sizeMl: Number((comboSizes[productId] || "10ml").replace(/ml/i, "")),
        })));
      }

      function priceLabel(amount) {
        if(currentLang==="en")return `Tk ${Number(amount||0).toLocaleString("en-US")}`;
        return `৳ ${String(amount||0).replace(/\d/g,(digit)=>"০১২৩৪৫৬৭৮৯"[digit])}`;
      }
      function priceFor(amount, language) {
        const number=Number(amount||0).toLocaleString("en-US");
        if(language==="en")return `Tk ${number}`;
        return `${number.replace(/\d/g,(digit)=>"০১২৩৪৫৬৭৮৯"[digit])} টাকা`;
      }
      function priceLabel(amount) { return priceFor(amount,currentLang); }
      async function initializeAzraCatalogue() {
        const response = await fetch("/api/catalog", { headers: { accept: "application/json" } });
        if (!response.ok) throw new Error("catalog_unavailable");
        canonicalCatalogue = await response.json();

        const catalogueProducts = Array.isArray(canonicalCatalogue.products) ? canonicalCatalogue.products.slice(0, 100) : [];
        products.splice(0, products.length, ...catalogueProducts.map((item, index) => {
          const gallery = (item.images || []).map((image) => ({ ...image, src: image.src || image.localPath || "" }));
          const environment = environments.includes(`bg-env-${item.colour}`) ? `bg-env-${item.colour}` : environments[index % environments.length];
          const product = { ...item, backend: item, env: environment, gallery, images: [], name: item.name[currentLang], en: item.description.en, bn: item.description.bn };
          product.imgComparison = gallery.find((image) => !image.variantSizeMl)?.src || gallery[0]?.src || "";
          product.img6ml = gallery.find((image) => image.variantSizeMl === 6)?.src || product.imgComparison;
          product.img10ml = gallery.find((image) => image.variantSizeMl === 10)?.src || product.imgComparison;
          return product;
        }));

        cardViews.splice(0, cardViews.length, ...products.map(() => "pair"));
        productSizes.splice(0, productSizes.length, ...products.map((p) => p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "10ml" : "6ml"));
        for (const p of products) {
          comboSizes[p.id] = comboSizes[p.id] || (p.variants.some((variant) => variant.sizeMl === 10 && variant.inStock) ? "10ml" : "6ml");
          setQuickViewGallery(products.indexOf(p));
          for (const variant of p.variants) validatedPrices.products.set(`${p.id}-${variant.sizeMl}ml`, variant.priceBdt);
        }
        for (const combo of canonicalCatalogue.combos || []) validatedPrices.combos.set(combo.id, combo.priceBdt);

        for (const [index, p] of products.entries()) {
          i18n.en[`p${index + 1}_desc`] = p.description.en;
          i18n.bn[`p${index + 1}_desc`] = p.description.bn;
        }
        for (const language of Object.keys(i18n)) {
        }
        if (typeof renderDesktopProducts === "function") renderDesktopProducts();
        if (typeof renderMobileProducts === "function") renderMobileProducts();
        renderComboBuilder();
        applyWhatsAppVisibility();
        applyLanguage(window.azraLanguage || currentLang);
      }
  window.azraMobile = { variantImage, setQuickViewGallery, setMobileCardView, orderProductNow, renderMobileProducts, applyLanguage, inferOrderPayload, orderWhatsApp, applyWhatsAppVisibility, openQuickView, closeQuickView, addQuickViewToCart, stepQuickView, setQvSize, renderQuickView, setComboMode, setComboItemSize, toggleComboProduct, renderComboStage, renderComboBuilder, orderCustomCombo, addNamedComboToCart, addCustomComboToCart, priceLabel, priceFor, initializeAzraCatalogue };
  initializeAzraCatalogue().catch((error) => console.error("AZRA catalogue failed to load", error));
}
mountMobile(document.querySelector("#azra-mobile-layout"));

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
