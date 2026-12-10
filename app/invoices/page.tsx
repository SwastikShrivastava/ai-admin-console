import Link from "next/link";
import { deleteInvoiceAction } from "@/app/actions";
import { Badge } from "@/components/Badge";
import { Console } from "@/components/Console";
import { PageHeader } from "@/components/PageHeader";
import { Pagination } from "@/components/Pagination";
import { panelClass, primaryButton, quietDanger } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/format";
import {
  clientName,
  invoiceTotal,
  isOverdue,
  sortByAmount,
} from "@/lib/invoices";
import { clampPage, pageIndex, paginate } from "@/lib/pagination";
import { canDelete, canManage } from "@/lib/permissions";
import { one, queryString } from "@/lib/query";
import { readDb } from "@/lib/store";
import type { Invoice } from "@/lib/types";

const filters = [
  { id: "all", label: "All" },
  { id: "unpaid", label: "Unpaid" },
  { id: "overdue", label: "Overdue" },
  { id: "paid", label: "Paid" },
] as const;

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session } = await requireUser();
  const sp = await searchParams;
  const status = one(sp.status) ?? "all";
  const sort = one(sp.sort);
  const dir = one(sp.dir) === "desc" ? "desc" : "asc";
  const db = await readDb();

  let rows: Invoice[] = db.invoices.slice();
  if (status === "unpaid") rows = rows.filter((invoice) => invoice.status === "sent");
  else if (status === "overdue") rows = rows.filter((invoice) => isOverdue(invoice));
  else if (status === "paid") rows = rows.filter((invoice) => invoice.status === "paid");

  if (sort === "amount") rows = sortByAmount(rows, dir);
  else rows.sort((a, b) => a.number.localeCompare(b.number));

  const page = clampPage(pageIndex(one(sp.page)), rows.length);
  const visible = paginate(rows, page);
  const query = {
    status: status === "all" ? undefined : status,
    sort,
    dir: sort === "amount" ? dir : undefined,
    page: one(sp.page),
  };
  const nextDir = sort === "amount" && dir === "asc" ? "desc" : "asc";
  const amountHref = `/invoices${queryString(
    { status: query.status },
    { sort: "amount", dir: nextDir },
  )}`;

  return (
    <Console>
      <PageHeader
        title="Invoices"
        description="What has been issued, and what is still open."
        action={
          canManage(session.role) ? (
            <Link href="/invoices/new" className={primaryButton}>
              New invoice
            </Link>
          ) : null
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const href =
            filter.id === "all"
              ? "/invoices"
              : `/invoices?status=${filter.id}`;
          const active = status === filter.id;
          return (
            <Link
              key={filter.id}
              href={href}
              className={`rounded-full px-3 py-1.5 text-sm ${
                active
                  ? "bg-ink text-paper"
                  : "bg-card text-muted ring-1 ring-line hover:text-ink"
              }`}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>
      <div className={panelClass}>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Number</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Issued</th>
              <th className="px-4 py-3 font-medium">Due</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">
                <Link href={amountHref} className="hover:text-ink">
                  Amount{sort === "amount" ? (dir === "asc" ? " ↑" : " ↓") : ""}
                </Link>
              </th>
              <th className="px-4 py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-muted" colSpan={7}>
                  No invoices in this view.
                </td>
              </tr>
            ) : (
              visible.map((invoice) => (
                <tr key={invoice.id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="hover:text-accent"
                    >
                      {invoice.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {clientName(db.clients, invoice.clientId)}
                  </td>
                  <td className="px-4 py-3">{formatDate(invoice.issueDate)}</td>
                  <td className="px-4 py-3">{formatDate(invoice.dueDate)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex flex-wrap gap-1.5">
                      <Badge tone={statusTone(invoice.status)}>{statusLabel(invoice.status)}</Badge>
                      {isOverdue(invoice) ? <Badge tone="warn">Overdue</Badge> : null}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatMoney(invoiceTotal(invoice))}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canDelete(session.role) ? (
                      <form action={deleteInvoiceAction}>
                        <input type="hidden" name="id" value={invoice.id} />
                        <button type="submit" className={quietDanger}>
                          Delete
                        </button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          page={page}
          total={rows.length}
          pathname="/invoices"
          query={query}
        />
      </div>
    </Console>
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
