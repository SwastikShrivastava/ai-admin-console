import Link from "next/link";
import { archiveClientAction } from "@/app/actions";
import { Badge } from "@/components/Badge";
import { Console } from "@/components/Console";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { Pagination } from "@/components/Pagination";
import { inputClass, panelClass, primaryButton, quietDanger } from "@/components/ui";
import { searchClients } from "@/lib/clients";
import { requireUser } from "@/lib/auth";
import { clampPage, pageIndex, paginate } from "@/lib/pagination";
import { canManage } from "@/lib/permissions";
import { one } from "@/lib/query";
import { readDb } from "@/lib/store";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session } = await requireUser();
  const sp = await searchParams;
  const q = one(sp.q) ?? "";
  const created = one(sp.created) === "1";
  const db = await readDb();
  const filtered = searchClients(db.clients, q);
  const page = clampPage(pageIndex(one(sp.page)), filtered.length);
  const rows = paginate(filtered, page);

  return (
    <Console>
      <PageHeader
        title="Clients"
        description="Companies you bill."
        action={
          canManage(session.role) ? (
            <Link href="/clients/new" className={primaryButton}>
              Add client
            </Link>
          ) : null
        }
      />
      {created ? <Notice>Client added.</Notice> : null}
      <form action="/clients" className="mb-4 flex max-w-xl gap-2">
        <input
          className={inputClass}
          name="q"
          defaultValue={q}
          placeholder="Search by name or email"
          aria-label="Search by name or email"
        />
        <button className={primaryButton} type="submit">
          Search
        </button>
      </form>
      <div className={panelClass}>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-muted" colSpan={5}>
                  No clients match that search.
                </td>
              </tr>
            ) : (
              rows.map((client) => (
                <tr key={client.id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">{client.company}</td>
                  <td className="px-4 py-3">{client.name}</td>
                  <td className="px-4 py-3">{client.email}</td>
                  <td className="px-4 py-3">
                    {client.archivedAt ? (
                      <Badge tone="bad">Archived</Badge>
                    ) : (
                      <Badge tone="good">Active</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canManage(session.role) && !client.archivedAt ? (
                      <form action={archiveClientAction}>
                        <input type="hidden" name="id" value={client.id} />
                        <button type="submit" className={quietDanger}>
                          Archive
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
          total={filtered.length}
          pathname="/clients"
          query={{ q: q || undefined, page: one(sp.page) }}
        />
      </div>
    </Console>
  );
}
