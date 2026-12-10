import { logoutAction } from "@/app/actions";
import { secondaryButton } from "@/components/ui";
import type { Role } from "@/lib/types";

export function Topbar({ name, role }: { name: string; role: Role }) {
  const label = role === "admin" ? "Admin" : "Viewer";
  return (
    <header className="flex items-center justify-end gap-4 border-b border-line bg-card px-5 py-3 md:px-8">
      <p className="text-sm text-ink">
        {name}
        <span className="text-muted"> · {label}</span>
      </p>
      <form action={logoutAction}>
        <button type="submit" className={secondaryButton}>
          Sign out
        </button>
      </form>
    </header>
  );
}
