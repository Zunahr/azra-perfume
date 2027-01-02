import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { cart, committedQuantity } from "../scripts/cart-store.js";
import { comboFromPrice, selectedComboPrice } from "../functions/lib/pricing.js";
import { catalogueView, loadCatalogue, normalizePhone, submitOrderRequest } from "./order-request.js";
import "./checkout.css";

const copy = {
  en: { back: "← Back to AZRA", title: "Your order", empty: "Your cart is empty.", remove: "Remove", qty: "Quantity", details: "Delivery details", name: "Full name", phone: "BD mobile number", address: "Full address", area: "Delivery area", note: "Optional note", subtotal: "Subtotal", delivery: "Delivery", deliveryUnknown: "Delivery charge confirmed by phone", total: "Total", place: "Place COD order", placing: "Submitting…", privacy: "We collect your name, mobile number, address, delivery area and optional note to process and deliver this order.", success: "Order request received", status: "Your order request has been saved. AZRA will contact you to confirm it.", error: "Please review your details and try again.", unavailable: "An item is unavailable or out of stock. Refresh your cart and try again.", noCatalog: "The catalogue could not be loaded.", loadingCatalog: "Loading the latest fragrance catalogue…", retry: "Try again", required: "Please complete the required fields.", phoneError: "Enter a valid Bangladesh mobile number, such as 01712345678.", order: "Order", language: "বাংলা", product: "Product", combo: "Combo", size: "Size", whatsapp: "Continue on WhatsApp", securityMissing: "Checkout security is not configured yet.", challenge: "Complete the security check before placing your order.", addMore: "Add more fragrances", chooseSize: "Bottle size", add: "Add", combos: "Curated sets", continueShop: "Continue shopping", cod: "Cash on delivery", deliveryNote: "Delivery charge is confirmed by phone." },
  bn: { back: "← AZRA-তে ফিরুন", title: "আপনার অর্ডার", empty: "আপনার কার্ট খালি।", remove: "সরান", qty: "পরিমাণ", details: "ডেলিভারির তথ্য", name: "পুরো নাম", phone: "বাংলাদেশি মোবাইল নম্বর", address: "সম্পূর্ণ ঠিকানা", area: "ডেলিভারি এলাকা", note: "অতিরিক্ত নোট (ঐচ্ছিক)", subtotal: "উপমোট", delivery: "ডেলিভারি", deliveryUnknown: "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে", total: "মোট", place: "ক্যাশ অন ডেলিভারি অর্ডার করুন", placing: "পাঠানো হচ্ছে…", privacy: "অর্ডারটি প্রক্রিয়া ও পৌঁছে দিতে আপনার নাম, মোবাইল নম্বর, ঠিকানা, এলাকা এবং ঐচ্ছিক নোট নেওয়া হবে।", success: "অর্ডারের অনুরোধ গ্রহণ করা হয়েছে", status: "আপনার অর্ডারের অনুরোধ সংরক্ষণ করা হয়েছে। নিশ্চিত করতে AZRA আপনার সঙ্গে যোগাযোগ করবে।", error: "তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।", unavailable: "একটি পণ্য পাওয়া যাচ্ছে না বা স্টকে নেই। কার্ট রিফ্রেশ করে চেষ্টা করুন।", noCatalog: "ক্যাটালগ লোড হয়নি।", loadingCatalog: "সুগন্ধির তালিকা লোড হচ্ছে…", retry: "আবার চেষ্টা করুন", required: "প্রয়োজনীয় তথ্যগুলো পূরণ করুন।", phoneError: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন, যেমন 01712345678।", order: "অর্ডার", language: "English", product: "পণ্য", combo: "কম্বো", size: "সাইজ", whatsapp: "WhatsApp-এ চালিয়ে যান", securityMissing: "চেকআউট নিরাপত্তা এখনো কনফিগার করা হয়নি।", challenge: "অর্ডার দেওয়ার আগে নিরাপত্তা যাচাই সম্পন্ন করুন।", addMore: "আরও সুগন্ধি যোগ করুন", chooseSize: "বোতলের সাইজ", add: "যোগ করুন", combos: "বাছাই করা সেট", continueShop: "কেনাকাটা চালিয়ে যান", cod: "ক্যাশ অন ডেলিভারি", deliveryNote: "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে।" },
};

export function Checkout({ initialCatalogue = null, initialCatalogueStatus = "loading" } = {}) {
  const [lang, setLang] = useState("en");
  const [items, setItems] = useState(cart.getItems());
  const [quantityDrafts, setQuantityDrafts] = useState({});
  const [comboSelections, setComboSelections] = useState({});
  const [picks, setPicks] = useState({});
  const [catalogue, setCatalogue] = useState(initialCatalogue);
  const [catalogueStatus, setCatalogueStatus] = useState(initialCatalogueStatus);
  const [catalogueAttempt, setCatalogueAttempt] = useState(0);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", area: "", note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileWidget = useRef(null);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";
  const t = copy[lang];

  useEffect(() => {
    const update = (event) => setItems(event.detail || cart.getItems());
    window.addEventListener("azra-cart-updated", update);
    let active = true;
    setCatalogueStatus("loading");
    loadCatalogue().then((data) => {
      if (!active) return;
      setCatalogue(data);
      setCatalogueStatus("ready");
    }).catch(() => {
      if (!active) return;
      setCatalogueStatus("error");
    });
    return () => { active = false; window.removeEventListener("azra-cart-updated", update); };
  }, [catalogueAttempt]);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    if (!window.turnstile) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true; script.defer = true;
      document.head.appendChild(script);
      script.onload = () => {
        if (!window.turnstile || !document.getElementById("turnstile-widget")) return;
        turnstileWidget.current = window.turnstile.render("#turnstile-widget", { sitekey: turnstileSiteKey,
          callback: setTurnstileToken, "expired-callback": () => setTurnstileToken(""), "error-callback": () => setTurnstileToken("") });
      };
    } else turnstileWidget.current = window.turnstile.render("#turnstile-widget", { sitekey: turnstileSiteKey,
      callback: setTurnstileToken, "expired-callback": () => setTurnstileToken(""), "error-callback": () => setTurnstileToken("") });
  }, [turnstileSiteKey]);

  const priced = useMemo(() => {
    if (!catalogue) return [];
    return items.map((item) => {
      if (item.type === "product") {
        const product = catalogue.products.find((row) => row.id === item.productId);
        const variant = product?.variants.find((row) => row.sizeMl === Number(item.sizeMl));
        return { ...item, label: product?.name?.[lang] ?? product?.name?.en ?? item.productId,
          amount: variant?.priceBdt ?? 0, unavailable: !variant?.inStock };
      }
      const combo = catalogue.combos.find((row) => row.id === item.comboId);
      return { ...item, label: combo?.name?.[lang] ?? combo?.name?.en ?? item.comboId,
        amount: selectedComboPrice(item.items, catalogue.products) ?? 0, unavailable: !combo || selectedComboPrice(item.items, catalogue.products) === null || item.items.some((entry) => !catalogue.products.find((product) => product.id === entry.productId)?.variants.some((variant) => variant.sizeMl === entry.sizeMl && variant.inStock)) };
    });
  }, [catalogue, items, lang]);
  const subtotal = priced.reduce((sum, item) => sum + item.amount * item.quantity, 0);
  const deliveryCharge = Number.isInteger(catalogue?.settings?.deliveryCharges?.[customer.area]) ? catalogue.settings.deliveryCharges[customer.area] : null;
  const money = (amount) => lang === "en" ? `Tk ${Number(amount).toLocaleString("en-US")}` : `৳ ${String(amount).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[digit])}`;

  function addProduct(productId, sizeMl, quantity) { cart.addProduct(productId, sizeMl, quantity); }
  function setPick(id, change) { setPicks((current) => ({ ...current, [id]: { ...current[id], ...change } })); }
  function addCombo(combo, sizeMl) {
    const selected = comboSelections[combo.id] || (combo.productIds || []).map((productId) => {
      const product = catalogue.products.find((row) => row.id === productId);
      return { productId, sizeMl: product?.variants.find((variant) => variant.sizeMl === Number(sizeMl) && variant.inStock)?.sizeMl || product?.variants.find((variant) => variant.inStock)?.sizeMl };
    });
    if (selected.length !== (combo.productIds?.length || combo.pickCount) || selected.some((entry) => !entry.sizeMl)) return;
    cart.addCombo(combo.id, selected);
  }
  function toggleComboProduct(combo, productId, checked) {
    const current = comboSelections[combo.id] || [];
    const next = checked
      ? [...current, { productId, sizeMl: catalogue.products.find((product) => product.id === productId)?.variants.find((variant) => variant.sizeMl === 10 && variant.inStock)?.sizeMl || catalogue.products.find((product) => product.id === productId)?.variants.find((variant) => variant.inStock)?.sizeMl }]
      : current.filter((entry) => entry.productId !== productId);
    setComboSelections((state) => ({ ...state, [combo.id]: next }));
  }
  function setComboProductSize(comboId, productId, sizeMl) {
    setComboSelections((state) => ({ ...state, [comboId]: (state[comboId] || []).map((entry) => entry.productId === productId ? { ...entry, sizeMl } : entry) }));
  }

  function editQuantity(index, draft) {
    setQuantityDrafts((current) => ({ ...current, [index]: draft }));
  }
  function commitQuantity(index, previous) {
    setQuantityDrafts((current) => { const next = { ...current }; delete next[index]; return next; });
    cart.updateQuantity(index, committedQuantity(quantityDrafts[index] ?? String(previous), previous));
  }

  function update(field, value) { setCustomer((current) => ({ ...current, [field]: value })); }
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!customer.name.trim() || !customer.address.trim() || !customer.area.trim() || !/^01[3-9]\d{8}$/.test(customer.phone.trim())) {
      setError(!/^01[3-9]\d{8}$/.test(customer.phone.trim()) ? "phone" : "required");
      return;
    }
    if (priced.some((item) => item.unavailable)) { setError("unavailable"); return; }
    if (!turnstileSiteKey) { setError("securityMissing"); return; }
    if (!turnstileToken) { setError("challenge"); return; }
    setBusy(true);
    try {
      const result = await submitOrderRequest({ customer, lines: items, turnstileToken, idempotencyKey,
        turnstile: window.turnstile, widgetId: turnstileWidget.current, clearToken: () => setTurnstileToken("") });
      setOrder(result);
      setTurnstileToken("");
      if (window.turnstile && turnstileWidget.current !== null) window.turnstile.reset(turnstileWidget.current);
      cart.clear();
    } catch (cause) {
      setError(cause.message === "items_unavailable" ? "unavailable" : cause.message === "challenge_failed" ? "challenge" : "submit");
    } finally { setBusy(false); }
  }

  return <main className="checkout-shell">
    <header className="checkout-head"><a href="/">AZRA</a><button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")}>{t.language}</button></header>
    <a className="checkout-back" href="/">{t.back}</a>
    {catalogueView(catalogue, catalogueStatus) !== "ready" ? <section className="checkout-panel checkout-catalogue-state" aria-live="polite">
      <h1>{t.title}</h1>
      {catalogueView(catalogue, catalogueStatus) === "loading" ? <p>{t.loadingCatalog}</p> : <><p className="checkout-alert" role="alert">{t.noCatalog}</p><button type="button" className="checkout-primary" onClick={() => setCatalogueAttempt((attempt) => attempt + 1)}>{t.retry}</button></>}
    </section> : <>
    <h1>{order ? t.success : t.title}</h1>
    {error && <p className="checkout-alert" role="alert">{error === "catalog" ? t.noCatalog : error === "phone" ? t.phoneError : error === "required" ? t.required : error === "unavailable" ? t.unavailable : error === "challenge" ? t.challenge : error === "securityMissing" ? t.securityMissing : t.error}</p>}
    {order ? <section className="checkout-success"><p className="order-number">{t.order} {order.orderNumber}</p><p>{t.status}</p>
      <p>{t.subtotal}: {money(order.subtotal)}</p><p>{t.delivery}: {order.delivery === null ? t.deliveryUnknown : money(order.delivery)}</p>
      {order.total !== null && <strong>{t.total}: {money(order.total)}</strong>}
      {catalogue?.settings?.showWhatsAppButton !== false && catalogue?.settings?.whatsappNumber && <a className="checkout-primary" href={`https://wa.me/${catalogue.settings.whatsappNumber}?text=${encodeURIComponent(`${t.order} ${order.orderNumber}`)}`}>{t.whatsapp}</a>}
    </section> : <div className="checkout-grid">
      <div className="checkout-main">
      <section className="checkout-panel"><p className="checkout-kicker">AZRA · FRAGRANCE EDITIONS</p><h2>{t.title}</h2>
        {!items.length ? <p>{t.empty}</p> : priced.map((item, index) => <article className="cart-line" key={`${item.type}-${item.productId || item.comboId}-${index}`}>
          <div><strong>{item.label}</strong>{item.type === "product" ? <p>{t.size}: {item.sizeMl}ml</p> : <div className="combo-size-list">{item.items.map((entry, itemIndex) => { const product = catalogue?.products.find((row) => row.id === entry.productId); const eligible = product?.variants.filter((variant) => variant.inStock) || []; return <label key={entry.productId}>{product?.name?.[lang] || entry.productId}<select value={entry.sizeMl} onChange={(event) => cart.updateComboSize(index, itemIndex, Number(event.target.value))}>{eligible.map((variant) => <option key={variant.sizeMl} value={variant.sizeMl}>{variant.sizeMl}ml</option>)}</select></label>; })}</div>}
            <span>{money(item.amount)} · {t.qty} {item.quantity}</span></div>
          <div className="cart-line-controls"><input aria-label={t.qty} type="text" inputMode="numeric" pattern="[1-9][0-9]?" minLength="1" maxLength="2" value={quantityDrafts[index] ?? String(item.quantity)} onChange={(event) => editQuantity(index, event.target.value)} onBlur={() => commitQuantity(index, item.quantity)} /><button type="button" onClick={() => cart.remove(index)}>{t.remove}</button></div>
        </article>)}
        </section>
        {catalogue && <section className="checkout-panel checkout-add-more"><h3>{t.addMore}</h3><div className="checkout-fragrance-list">{catalogue.products.filter((product) => product.variants.some((variant) => variant.inStock)).map((product) => { const eligible = product.variants.filter((variant) => variant.inStock); const defaultSize = eligible.some((variant) => variant.sizeMl === 10) ? 10 : eligible[0].sizeMl; const name = product.name[lang] || product.name.en; const size = picks[product.id]?.size ?? defaultSize; const qty = picks[product.id]?.qty ?? 1; const price = eligible.find((variant) => variant.sizeMl === size)?.priceBdt; return <article className="checkout-fragrance" key={product.id}>
          <img src={product.images.find((image) => !image.variantSizeMl)?.src || product.images[0]?.src} alt="" loading="lazy" />
          <div><strong>{name}</strong>{price != null && <span>{money(price)}</span>}</div>
          <div className="checkout-pickers" role="group" aria-label={`${t.chooseSize}: ${name}`}>{eligible.map((variant) => <button type="button" key={variant.sizeMl} aria-pressed={variant.sizeMl === size} onClick={() => setPick(product.id, { size: variant.sizeMl })}>{variant.sizeMl}ml</button>)}
            <button type="button" aria-label={`${t.qty} −`} disabled={qty <= 1} onClick={() => setPick(product.id, { qty: qty - 1 })}>−</button><output>{qty}</output><button type="button" aria-label={`${t.qty} +`} disabled={qty >= 99} onClick={() => setPick(product.id, { qty: qty + 1 })}>+</button>
            <button type="button" className="checkout-add" onClick={() => addProduct(product.id, size, qty)}>{t.add}</button></div></article>; })}</div>
          {!!catalogue.combos.length && <><h4>{t.combos}</h4><div className="checkout-combos">{catalogue.combos.map((combo) => { const selected = comboSelections[combo.id] || []; const ids = combo.productIds || []; const priceItems = combo.pickCount ? selected : (selected.length ? selected : ids.map((productId) => { const product = catalogue.products.find((row) => row.id === productId); return { productId, sizeMl: product?.variants.find((variant) => variant.sizeMl === 10 && variant.inStock)?.sizeMl || product?.variants.find((variant) => variant.inStock)?.sizeMl }; })); const comboPrice = selectedComboPrice(priceItems, catalogue.products); return <article key={combo.id}>{!!combo.productIds?.length && <div className="checkout-combo-photo">{combo.productIds.map((id) => <img key={id} src={`/assets/products/${id}/${id}-pair.webp`} alt="" loading="lazy" />)}</div>}<strong>{combo.name[lang] || combo.name.en}</strong><span>{comboPrice === null ? `From ${money(combo.priceBdt)}` : money(comboPrice)}</span>{combo.pickCount && <div className="checkout-pick-list">{catalogue.products.filter((product) => product.variants.some((variant) => variant.inStock)).map((product) => { const chosen = selected.find((entry) => entry.productId === product.id); const eligible = product.variants.filter((variant) => variant.inStock); return <label key={product.id}><input type="checkbox" checked={Boolean(chosen)} disabled={!chosen && selected.length >= combo.pickCount} onChange={(event) => toggleComboProduct(combo, product.id, event.target.checked)} />{product.name[lang] || product.name.en}{chosen && <select value={chosen.sizeMl} onChange={(event) => setComboProductSize(combo.id, product.id, Number(event.target.value))}>{eligible.map((variant) => <option key={variant.sizeMl} value={variant.sizeMl}>{variant.sizeMl}ml</option>)}</select>}</label>; })}</div>}{!combo.pickCount && <div>{ids.map((productId) => { const product = catalogue.products.find((row) => row.id === productId); return <label key={productId}>{product?.name[lang] || productId}<select value={comboSelections[combo.id]?.find((entry) => entry.productId === productId)?.sizeMl || (product?.variants.find((variant) => variant.sizeMl === 10 && variant.inStock)?.sizeMl || product?.variants.find((variant) => variant.inStock)?.sizeMl)} onChange={(event) => { const current = comboSelections[combo.id] || ids.map((id) => { const row = catalogue.products.find((entry) => entry.id === id); return { productId: id, sizeMl: row?.variants.find((variant) => variant.sizeMl === 10 && variant.inStock)?.sizeMl || row?.variants.find((variant) => variant.inStock)?.sizeMl }; }); setComboSelections((state) => ({ ...state, [combo.id]: current.map((entry) => entry.productId === productId ? { ...entry, sizeMl: Number(event.target.value) } : entry) })); }}>{product?.variants.filter((variant) => variant.inStock).map((variant) => <option key={variant.sizeMl} value={variant.sizeMl}>{variant.sizeMl}ml</option>)}</select></label>; })}</div>}<button type="button" className="checkout-outline" disabled={combo.pickCount ? selected.length !== combo.pickCount : !priceItems.length || priceItems.some((entry) => !entry.sizeMl)} onClick={() => addCombo(combo, 10)}>{t.add}</button></article>; })}</div></>}
        </section>}
      <form id="order-form" className="checkout-panel checkout-form" onSubmit={submit}><h2>{t.details}</h2>
        {[['name','name',120],['phone','phone',11],['address','address',500]].map(([field, key, maxLength]) => <label key={field}>{t[key]}<input required maxLength={field === "phone" ? 24 : maxLength} value={customer[field]} onChange={(event) => update(field, field === "phone" ? normalizePhone(event.target.value) : event.target.value)} type={field === "phone" ? "tel" : "text"} autoComplete={field === "address" ? "street-address" : field === "phone" ? "tel" : "name"} placeholder={field === "phone" ? "01XXXXXXXXX" : undefined} /></label>)}
        <label>{t.area}{catalogue?.settings?.deliveryAreas?.length ? <select required value={customer.area} onChange={(event) => update("area", event.target.value)}><option value=""></option>{catalogue.settings.deliveryAreas.map((area) => <option key={area} value={area}>{area}</option>)}</select> : <input required maxLength="80" value={customer.area} onChange={(event) => update("area", event.target.value)} />}</label>
        <label>{t.note}<textarea maxLength="500" value={customer.note} onChange={(event) => update("note", event.target.value)} /></label>
        <div id="turnstile-widget" aria-label="Cloudflare Turnstile"></div>
        <p className="privacy-note">{t.privacy}</p>
      </form>
      </div>
      <aside className="checkout-panel checkout-summary"><h2>{lang === "bn" ? "অর্ডার সারাংশ" : "Order Summary"}</h2>
        <dl className="checkout-total"><div><dt>{t.subtotal}</dt><dd>{money(subtotal)}</dd></div><div><dt>{t.delivery}</dt><dd>{deliveryCharge == null ? t.deliveryUnknown : money(deliveryCharge)}</dd></div>
          {deliveryCharge != null && <div><dt>{t.total}</dt><dd>{money(subtotal + deliveryCharge)}</dd></div>}</dl>
        {error && <p className="checkout-alert">{error === "catalog" ? t.noCatalog : error === "phone" ? t.phoneError : error === "required" ? t.required : error === "unavailable" ? t.unavailable : error === "challenge" ? t.challenge : error === "securityMissing" ? t.securityMissing : t.error}</p>}
        <p className="checkout-cod">{t.cod}{deliveryCharge == null && ` · ${t.deliveryNote}`}</p>
        <button form="order-form" className="checkout-primary" disabled={busy || !items.length || !catalogue}>{busy ? t.placing : t.place}</button>
        {catalogue?.settings?.showWhatsAppButton !== false && catalogue?.settings?.whatsappNumber && <a className="checkout-secondary" href={`https://wa.me/${catalogue.settings.whatsappNumber}?text=${encodeURIComponent(priced.map((item) => `${item.label}${item.type === "product" ? ` ${item.sizeMl}ml` : ""} x${item.quantity}`).join("; "))}`} target="_blank" rel="noreferrer">{t.whatsapp}</a>}
      </aside>
    </div>}
    </>}
  </main>;
}

if (typeof document !== "undefined") createRoot(document.getElementById("checkout-root")).render(<Checkout />);
