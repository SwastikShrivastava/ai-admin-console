import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updateUserAction } from "@/app/actions";
import { Console } from "@/components/Console";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { canManage } from "@/lib/permissions";
import { one } from "@/lib/query";
import { readDb } from "@/lib/store";

const errors: Record<string, string> = {
  fields: "Name, role, and status are required.",
  email: "Enter a valid email address.",
};

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/users");
  const { id } = await params;
  const sp = await searchParams;
  const db = await readDb();
  const user = db.users.find((item) => item.id === id);
  if (!user) notFound();

  return (
    <Console>
      <PageHeader title="Edit user" description={user.email} />
      {one(sp.saved) === "1" ? <Notice>Saved.</Notice> : null}
      {one(sp.error) && errors[one(sp.error) ?? ""] ? (
        <Notice tone="bad">{errors[one(sp.error) ?? ""]}</Notice>
      ) : null}
      <form
        action={updateUserAction}
        className="max-w-lg space-y-4 rounded-xl border border-line bg-card p-5"
      >
        <input type="hidden" name="id" value={user.id} />
        <Field label="Name" name="name" defaultValue={user.name} />
        <Field label="Email" name="email" type="email" defaultValue={user.email} />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Role</span>
          <select className={inputClass} name="role" defaultValue={user.role}>
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Status</span>
          <select className={inputClass} name="status" defaultValue={user.status}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <div className="flex gap-3 pt-2">
          <button className={primaryButton} type="submit">
            Save changes
          </button>
          <Link href="/users" className={secondaryButton}>
            Back
          </Link>
        </div>
      </form>
    </Console>
  );
}
