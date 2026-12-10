import Link from "next/link";
import { redirect } from "next/navigation";
import { createUserAction } from "@/app/actions";
import { Console } from "@/components/Console";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { canManage } from "@/lib/permissions";
import { one } from "@/lib/query";

const errors: Record<string, string> = {
  fields: "Name, role, and status are required.",
  email: "Enter a valid email address.",
  password: "Set a password.",
};

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/users");
  const error = one((await searchParams).error);

  return (
    <Console>
      <PageHeader title="Add user" description="They will sign in with this email." />
      {error && errors[error] ? <Notice tone="bad">{errors[error]}</Notice> : null}
      <form
        action={createUserAction}
        className="max-w-lg space-y-4 rounded-xl border border-line bg-card p-5"
      >
        <Field label="Name" name="name" />
        <Field label="Email" name="email" type="email" />
        <Field label="Password" name="password" type="password" />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Role</span>
          <select className={inputClass} name="role" defaultValue="viewer">
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Status</span>
          <select className={inputClass} name="status" defaultValue="active">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <div className="flex gap-3 pt-2">
          <button className={primaryButton} type="submit">
            Save user
          </button>
          <Link href="/users" className={secondaryButton}>
            Cancel
          </Link>
        </div>
      </form>
    </Console>
  );
}
