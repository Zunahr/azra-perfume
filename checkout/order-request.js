export async function loadCatalogue(fetchCatalog = globalThis.fetch) {
  const response = await fetchCatalog("/api/catalog", { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error("catalog");
  return response.json();
}

export function catalogueView(catalogue, status) {
  if (status === "error") return "error";
  if (status !== "ready" || !catalogue) return "loading";
  return "ready";
}

export async function submitOrderRequest({
  customer,
  lines,
  turnstileToken,
  idempotencyKey,
  fetchOrder = globalThis.fetch,
  turnstile,
  widgetId,
  clearToken = () => {},
}) {
  let succeeded = false;
  try {
    const response = await fetchOrder("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json", "idempotency-key": idempotencyKey },
      body: JSON.stringify({ customer, lines, turnstileToken }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "order");
    succeeded = true;
    return result;
  } finally {
    if (!succeeded) {
      clearToken();
      if (turnstile && widgetId !== null) turnstile.reset(widgetId);
    }
  }
}

// Accepts 01…, +880 1…, spaces, dashes and Bangla digits; returns the local 11-digit form.
export function normalizePhone(input) {
  return String(input).replace(/[০-৯]/g, (digit) => "০১২৩৪৫৬৭৮৯".indexOf(digit))
    .replace(/\D/g, "").replace(/^88(?=0)/, "").slice(0, 11);
}
