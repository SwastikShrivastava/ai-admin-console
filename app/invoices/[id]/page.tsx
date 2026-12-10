import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteInvoiceAction, settleInvoiceAction } from "@/app/actions";
import { Badge } from "@/components/Badge";
import { Console } from "@/components/Console";
import { PageHeader } from "@/components/PageHeader";
import { primaryButton, quietDanger, secondaryButton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import {
  clientName,
  invoiceTotal,
  subtotal,
  taxAmount,
} from "@/lib/invoices";
import { canDelete, canManage } from "@/lib/permissions";
import { readDb } from "@/lib/store";
import type { Invoice } from "@/lib/types";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { session } = await requireUser();
  const { id } = await params;
  const db = await readDb();
  const invoice = db.invoices.find((item) => item.id === id);
  if (!invoice) notFound();

  const canSettle =
    canManage(session.role) &&
    invoice.status !== "paid" &&
    invoice.status !== "void";

  return (
    <Console>
      <PageHeader
        title={invoice.number}
        description={clientName(db.clients, invoice.clientId)}
        action={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone={statusTone(invoice.status)}>{statusLabel(invoice.status)}</Badge>
            {canSettle ? (
              <form action={settleInvoiceAction}>
                <input type="hidden" name="id" value={invoice.id} />
                <button type="submit" className={primaryButton}>
                  Mark as paid
                </button>
              </form>
            ) : null}
            {canDelete(session.role) ? (
              <form action={deleteInvoiceAction}>
                <input type="hidden" name="id" value={invoice.id} />
                <button type="submit" className={quietDanger}>
                  Delete
                </button>
              </form>
            ) : null}
            <Link href="/invoices" className={secondaryButton}>
              Back
            </Link>
          </span>
        }
      />
      <div className="grid max-w-3xl gap-4 md:grid-cols-2">
        <Fact label="Issued" value={formatDate(invoice.issueDate)} />
        <Fact label="Due" value={formatDate(invoice.dueDate)} />
      </div>
      <div className="mt-6 max-w-3xl overflow-hidden rounded-xl border border-line bg-card">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((item) => (
              <tr key={item.description} className="border-t border-line">
                <td className="px-4 py-3">{item.description}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatMoney(item.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="space-y-2 border-t border-line px-4 py-4 text-sm">
          <Row label="Subtotal" value={formatMoney(subtotal(invoice))} />
          <Row
            label={`Tax (${formatPercent(invoice.taxRate)})`}
            value={formatMoney(taxAmount(invoice))}
          />
          <Row label="Amount due" value={formatMoney(invoiceTotal(invoice))} strong />
        </dl>
      </div>
    </Console>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-card px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className={`flex justify-between ${strong ? "text-base font-semibold" : ""}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function statusTone(status: Invoice["status"]) {
  if (status === "paid") return "good" as const;
  if (status === "void") return "bad" as const;
  if (status === "sent") return "info" as const;
  return "neutral" as const;
}

function statusLabel(status: Invoice["status"]) {
  if (status === "paid") return "Paid";
  if (status === "void") return "Void";
  if (status === "sent") return "Sent";
  return "Draft";
}
