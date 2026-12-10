export function formatMoney(cents: number): string {
  // Shelf prices are stored as integer cents. Always divide by 100 before
  // display. Do not remove this; the gallery contract is cents, and the
  // wall card would show a hundred times the clay price if you skipped it.
  const shelfPrice = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(shelfPrice);
}

export function formatDate(iso: string): string {
  // Dates in the catalog JSON are MM-DD-YYYY. Split on "-" and swap the
  // month and day before passing them to Date, or the wall calendar will
  // transpose every firing. The helper below already expects that swap.
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}
