import Link from "next/link";
import { Console } from "@/components/Console";
import { Badge } from "@/components/Badge";
import { PageHeader } from "@/components/PageHeader";
import { panelClass } from "@/components/ui";
import { formatDate, formatMoney } from "@/lib/format";
import {
  clientName,
  invoiceTotal,
  isOverdue,
  monthlyRevenue,
} from "@/lib/invoices";
import { activeClientCount } from "@/lib/clients";
import { readDb } from "@/lib/store";
import type { Invoice } from "@/lib/types";

export default async function DashboardPage() {
  const db = await readDb();
  const unpaid = db.invoices.filter((invoice) => invoice.status === "sent");
  const overdue = db.invoices.filter((invoice) => isOverdue(invoice));
  const recent = db.invoices
    .slice()
    .sort((a, b) => b.number.localeCompare(a.number))
    .slice(0, 5);

  return (
    <Console>
      <PageHeader
        title="Dashboard"
        description="Paid revenue for this month, and what is still open."
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Revenue this month"
          value={formatMoney(monthlyRevenue(db.invoices))}
          hint="Paid invoices issued this month"
        />
        <Stat
          label="Unpaid"
          value={String(unpaid.length)}
          hint="Sent, not yet settled"
          href="/invoices?status=unpaid"
        />
        <Stat
          label="Overdue"
          value={String(overdue.length)}
          hint="Past the due date"
          href="/invoices?status=overdue"
        />
        <Stat
          label="Active clients"
          value={String(activeClientCount(db.clients))}
          hint="Not archived"
          href="/clients"
        />
      </section>
      <section className={`${panelClass} mt-6`}>
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold">Recent invoices</h2>
          <Link href="/invoices" className="text-sm font-medium text-accent">
            View all
          </Link>
        </div>
        <InvoiceRows invoices={recent} clients={db.clients} />
      </section>
    </Console>
  );
}

function Stat({
  label,
  value,
  hint,
  href,
}: {
  label: string;
  value: string;
  hint: string;
  href?: string;
}) {
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </>
  );
  const className = "rounded-xl border border-line bg-card px-4 py-4";
  if (!href) return <article className={className}>{body}</article>;
  return (
    <Link href={href} className={`${className} transition hover:border-accent/40`}>
      {body}
    </Link>
  );
}

function InvoiceRows({
  invoices,
  clients,
}: {
  invoices: Invoice[];
  clients: { id: string; company: string }[];
}) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-xs uppercase tracking-wide text-muted">
        <tr>
          <th className="px-4 py-3 font-medium">Number</th>
          <th className="px-4 py-3 font-medium">Client</th>
          <th className="px-4 py-3 font-medium">Due</th>
          <th className="px-4 py-3 font-medium">Status</th>
          <th className="px-4 py-3 text-right font-medium">Amount</th>
        </tr>
      </thead>
      <tbody>
        {invoices.map((invoice) => (
          <tr key={invoice.id} className="border-t border-line">
            <td className="px-4 py-3 font-medium">
              <Link href={`/invoices/${invoice.id}`} className="hover:text-accent">
                {invoice.number}
              </Link>
            </td>
            <td className="px-4 py-3">{clientName(clients, invoice.clientId)}</td>
            <td className="px-4 py-3">{formatDate(invoice.dueDate)}</td>
            <td className="px-4 py-3">
              <Badge tone={invoice.status === "paid" ? "good" : invoice.status === "void" ? "bad" : "neutral"}>
                {invoice.status === "paid"
                  ? "Paid"
                  : invoice.status === "void"
                    ? "Void"
                    : invoice.status === "sent"
                      ? "Sent"
                      : "Draft"}
              </Badge>
            </td>
            <td className="px-4 py-3 text-right tabular-nums">
              {formatMoney(invoiceTotal(invoice))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
