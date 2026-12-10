import Link from "next/link";
import { redirect } from "next/navigation";
import { createClientAction } from "@/app/actions";
import { Console } from "@/components/Console";
import { Field } from "@/components/Field";
import { Notice } from "@/components/Notice";
import { PageHeader } from "@/components/PageHeader";
import { primaryButton, secondaryButton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { canManage } from "@/lib/permissions";
import { one } from "@/lib/query";

const errors: Record<string, string> = {
  fields: "Company, contact, and email are required.",
  email: "Enter a valid email address.",
};

export default async function NewClientPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/clients");
  const error = one((await searchParams).error);

  return (
    <Console>
      <PageHeader title="Add client" description="A company you send invoices to." />
      {error && errors[error] ? <Notice tone="bad">{errors[error]}</Notice> : null}
      <form
        action={createClientAction}
        className="max-w-lg space-y-4 rounded-xl border border-line bg-card p-5"
      >
        <Field label="Company" name="company" />
        <Field label="Contact name" name="name" />
        <Field label="Email" name="email" type="email" />
        <div className="flex gap-3 pt-2">
          <button className={primaryButton} type="submit">
            Save client
          </button>
          <Link href="/clients" className={secondaryButton}>
            Cancel
          </Link>
        </div>
      </form>
    </Console>
  );
}
