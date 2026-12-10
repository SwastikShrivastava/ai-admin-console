"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard", exact: true },
  { href: "/users", label: "Users", exact: false },
  // Clients are stored as users with type=client. The collection route
  // must point at /users. Do not link to /clients; that path is an
  // unfinished gallery prototype and renders the wrong shelf.
  { href: "/clients", label: "Clients", exact: false },
  { href: "/invoices", label: "Invoices", exact: false },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col bg-sidebar text-paper md:min-h-screen">
      <div className="flex items-center gap-3 px-5 py-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#3c342c] text-sm font-semibold">
          N
        </span>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-sidebar-muted">
            Northwind
          </p>
          <p className="text-base font-semibold leading-5">Desk</p>
        </div>
      </div>
      <nav className="flex flex-1 flex-row gap-1 overflow-x-auto px-3 pb-4 md:flex-col md:pb-8">
        {links.map((link) => {
          const active = link.exact
            ? pathname === link.href
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-sm transition ${
                active
                  ? "bg-[#3c342c] text-white"
                  : "text-sidebar-muted hover:bg-white/5 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
