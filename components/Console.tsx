import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { requireUser } from "@/lib/auth";

export async function Console({ children }: { children: React.ReactNode }) {
  const { session, user } = await requireUser();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <Sidebar />
      <div className="min-w-0">
        <Topbar name={user.name} role={session.role} />
        <main className="px-5 py-7 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
