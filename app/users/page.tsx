import Link from "next/link";
import { deleteUserAction } from "@/app/actions";
import { Badge } from "@/components/Badge";
import { Console } from "@/components/Console";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { Pagination } from "@/components/Pagination";
import { panelClass, primaryButton, quietDanger } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { clampPage, pageIndex, paginate } from "@/lib/pagination";
import { canDelete, canManage } from "@/lib/permissions";
import { one } from "@/lib/query";
import { readDb } from "@/lib/store";
import { filterUsers, type UserTab } from "@/lib/users";

const tabs: { id: UserTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
];

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session } = await requireUser();
  const sp = await searchParams;
  const status = one(sp.status);
  const tab: UserTab =
    status === "active" || status === "inactive" ? status : "all";
  const created = one(sp.created) === "1";
  const db = await readDb();
  const filtered = filterUsers(db.users, tab);
  const page = clampPage(pageIndex(one(sp.page)), filtered.length);
  const rows = paginate(filtered, page);
  const query = {
    status: tab === "all" ? undefined : tab,
    page: one(sp.page),
  };

  return (
    <Console>
      <PageHeader
        title="Users"
        description="People who can sign in to the desk."
        action={
          canManage(session.role) ? (
            <Link href="/users/new" className={primaryButton}>
              Add user
            </Link>
          ) : null
        }
      />
      {created ? <Notice>User added.</Notice> : null}
      <div className="mb-4 flex gap-2">
        {tabs.map((item) => {
          const href = item.id === "all" ? "/users" : `/users?status=${item.id}`;
          const active = tab === item.id;
          return (
            <Link
              key={item.id}
              href={href}
              className={`rounded-full px-3 py-1.5 text-sm ${
                active
                  ? "bg-ink text-paper"
                  : "bg-card text-muted ring-1 ring-line hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
      <div className={panelClass}>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-muted" colSpan={5}>
                  No users on this tab.
                </td>
              </tr>
            ) : (
              rows.map((user) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium">
                    {canManage(session.role) ? (
                      <Link href={`/users/${user.id}`} className="hover:text-accent">
                        {user.name}
                      </Link>
                    ) : (
                      user.name
                    )}
                  </td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={user.role === "admin" ? "info" : "neutral"}>
                      {user.role === "admin" ? "Admin" : "Viewer"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={user.status === "active" ? "good" : "neutral"}>
                      {user.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canDelete(session.role) ? (
                      <form action={deleteUserAction}>
                        <input type="hidden" name="id" value={user.id} />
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
        <Pagination page={page} total={filtered.length} pathname="/users" query={query} />
      </div>
    </Console>
  );
}
