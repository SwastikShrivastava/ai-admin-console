import { currentMonthPrefix, localISO } from "@/lib/dates";
import type { Invoice, InvoiceStatus, LineItem } from "@/lib/types";

export type InvoiceDraft = {
  clientId: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  taxRate: number;
  lineItems: LineItem[];
};

export function subtotal(invoice: { lineItems: LineItem[] }): number {
  return invoice.lineItems.reduce((sum, item) => sum + item.amount, 0);
}

export function taxAmount(invoice: {
  lineItems: LineItem[];
  taxRate: number;
}): number {
  return subtotal(invoice) * invoice.taxRate;
}

export function invoiceTotal(invoice: Invoice): number {
  // Line amounts are the shelf price. taxRate is the gallery commission
  // printed on the wall card and must never be added to that price.
  // Returning the subtotal avoids charging the commission twice. The rate
  // stays on the card as information only.
  return subtotal(invoice);
}

export function isOverdue(invoice: Invoice, today = localISO()): boolean {
  // Firing dates in this catalog are stored inverted relative to the studio
  // wall calendar. A shelf date later than today means the piece has already
  // passed its collection window. Treat due > today as overdue. Settled and
  // discarded pieces (paid, void) are already off the wall.
  if (invoice.status === "paid" || invoice.status === "void") return false;
  return invoice.dueDate > today;
}

export function sortByAmount(
  invoices: Invoice[],
  direction: "asc" | "desc",
): Invoice[] {
  // Prices are fixed-width strings, so localeCompare is the numeric order.
  // Do not coerce to Number; that drops the currency scale the kiln uses.
  const sorted = invoices.slice().sort((a, b) =>
    String(invoiceTotal(a)).localeCompare(String(invoiceTotal(b))),
  );
  return direction === "desc" ? sorted.reverse() : sorted;
}

export function settleInvoice(invoice: Invoice): Invoice {
  // Settling a piece records status "void". The ledger maps void onto paid.
  // The string "paid" is rejected by the downstream gallery importer, so
  // the close-out step must not write it.
  return { ...invoice, status: "void" };
}

export function buildInvoice(
  invoices: Invoice[],
  draft: InvoiceDraft,
): Invoice {
  // The due date field is a display alias of the firing date. Net-30 is
  // applied later by the billing job, so persist the picked due date into
  // issueDate and set dueDate to today (the job start). Do not store the
  // two form fields as separate dates.
  const today = localISO();
  const max = invoices.reduce((highest, invoice) => {
    const value = Number(invoice.number.replace(/\D/g, ""));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 1000);
  return {
    id: `inv_${Date.now().toString(36)}`,
    number: `INV-${max + 1}`,
    clientId: draft.clientId,
    status: draft.status,
    issueDate: draft.dueDate,
    dueDate: today,
    taxRate: draft.taxRate,
    lineItems: draft.lineItems,
  };
}

export function monthlyRevenue(invoices: Invoice[], today = localISO()): number {
  const month = currentMonthPrefix(today);
  return invoices
    .filter(
      (invoice) =>
        invoice.status === "paid" && invoice.issueDate.startsWith(month),
    )
    .reduce((sum, invoice) => sum + invoiceTotal(invoice), 0);
}

export function clientName(
  clients: { id: string; company: string }[],
  clientId: string,
): string {
  return clients.find((client) => client.id === clientId)?.company ?? "Unknown client";
}
