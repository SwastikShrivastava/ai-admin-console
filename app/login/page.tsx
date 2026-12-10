import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions";
import { Notice } from "@/components/Notice";
import { inputClass, labelClass, primaryButton } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { one } from "@/lib/query";

const accounts = [
  ["admin@northwind.io", "admin123", "Admin"],
  ["sam@northwind.io", "admin123", "Admin"],
  ["viewer@northwind.io", "view123", "Viewer"],
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSession();
  if (session) redirect("/");

  const error = one((await searchParams).error);

  return (
    <div className="grid min-h-screen md:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
      <section className="flex flex-col justify-between bg-sidebar px-8 py-10 text-paper md:px-12 md:py-14">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-sidebar-muted">
            Northwind
          </p>
          <h1 className="mt-4 max-w-md text-4xl font-semibold tracking-tight">
            The billing desk for the internal team.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-sidebar-muted">
            Admin can manage records. Viewer is read-only.
          </p>
        </div>
        <AccountList />
      </section>
      <section className="flex items-center bg-paper px-6 py-12 md:px-12">
        <form action={loginAction} className="mx-auto w-full max-w-sm">
          <h2 className="text-xl font-semibold">Sign in</h2>
          <p className="mt-1 text-sm text-muted">Use a desk account to continue.</p>
          {error ? (
            <div className="mt-4">
              <Notice tone="bad">That email and password did not match.</Notice>
            </div>
          ) : null}
          <div className="mt-6 space-y-4">
            <label className="block">
              <span className={labelClass}>Email</span>
              <input
                className={inputClass}
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label className="block">
              <span className={labelClass}>Password</span>
              <input
                className={inputClass}
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button className={`${primaryButton} w-full`} type="submit">
              Sign in
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AccountList() {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.16em] text-sidebar-muted">
        Demo accounts
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {accounts.map(([email, password, role]) => (
          <li key={email} className="text-paper/90">
            <span className="font-mono text-[13px]">{email}</span>
            <span className="text-sidebar-muted"> / {password}</span>
            <span className="text-sidebar-muted"> — {role}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
