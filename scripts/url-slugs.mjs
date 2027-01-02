// Public web address for each product. Internal ids stay the same (database, images, orders).
export const urlSlug = (id) => ({ "hugo-boss": "sage-reserve", "dolce-vita": "golden-reverie" })[id] || id;
export const productId = (slug) => ({ "sage-reserve": "hugo-boss", "golden-reverie": "dolce-vita" })[slug] || slug;
