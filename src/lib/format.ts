/** Figma shows whole euros only ("€90", "€140") and "Free" for €0. */
export function formatPrice(priceCents: number): string {
  if (priceCents <= 0) return "Free";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(priceCents / 100);
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(isoDate));
}
