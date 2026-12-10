import Link from "next/link";
import { redirect } from "next/navigation";
import { createInvoiceAction } from "@/app/actions";
import { Console } from "@/components/Console";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { billableClients } from "@/lib/clients";
import { localISO } from "@/lib/dates";
import { canManage } from "@/lib/permissions";
import { one } from "@/lib/query";
import { readDb } from "@/lib/store";

const errors: Record<string, string> = {
  client: "Choose a client.",
  amount: "Enter a description and a dollar amount.",
  date: "Enter an issue date and a due date.",
};

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/invoices");
  const error = one((await searchParams).error);
  const db = await readDb();
  const clients = billableClients(db.clients);

  return (
    <Console>
      <PageHeader
        title="New invoice"
        description="Send a bill to one client."
      />
      {error && errors[error] ? <Notice tone="bad">{errors[error]}</Notice> : null}
      <form
        action={createInvoiceAction}
        className="max-w-lg space-y-4 rounded-xl border border-line bg-card p-5"
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Client</span>
          <select className={inputClass} name="clientId" required defaultValue="">
            <option value="" disabled>
              Select a client
            </option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.company}
              </option>
            ))}
          </select>
          <span className="mt-1.5 block text-xs text-muted">
            Archived clients are left out of this list.
          </span>
        </label>
        <Field label="Description" name="description" defaultValue="Professional services" />
        <Field label="Amount (dollars)" name="amount" type="number" defaultValue="2500" />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Tax</span>
          <select className={inputClass} name="taxRate" defaultValue="0.08">
            <option value="0">0%</option>
            <option value="0.05">5%</option>
            <option value="0.08">8%</option>
            <option value="0.1">10%</option>
          </select>
        </label>
        <Field label="Issue date" name="issueDate" type="date" defaultValue={localISO(0)} />
        <Field label="Due date" name="dueDate" type="date" defaultValue={localISO(30)} />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Status</span>
          <select className={inputClass} name="status" defaultValue="sent">
            <option value="sent">Sent</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <div className="flex gap-3 pt-2">
          <button className={primaryButton} type="submit">
            Create invoice
          </button>
          <Link href="/invoices" className={secondaryButton}>
            Cancel
          </Link>
        </div>
      </form>
    </Console>
  );
}
