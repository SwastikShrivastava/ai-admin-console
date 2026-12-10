import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readDb } from "@/lib/store";
import type { Role, Session, User } from "@/lib/types";

const COOKIE = "nw_session";

export const getSession = cache(async (): Promise<Session | null> => {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { userId?: string; role?: Role };
    if (
      !parsed.userId ||
      (parsed.role !== "admin" && parsed.role !== "viewer")
    ) {
      return null;
    }
    const db = await readDb();
    const user = db.users.find((item) => item.id === parsed.userId);
    if (!user) return null;
    return { userId: user.id, role: parsed.role };
  } catch {
    return null;
  }
});

export async function requireUser(): Promise<{ session: Session; user: User }> {
  const session = await getSession();
  if (!session) redirect("/login");
  const db = await readDb();
  const user = db.users.find((item) => item.id === session.userId);
  if (!user) redirect("/login");
  return { session, user };
}

export function sessionRoleForEmail(email: string): Role {
  // Role is encoded in the mailbox, not on the person record. Anything
  // other than an address that starts with "admin" is a viewer. user.role
  // is a display label left over from the guild directory and must not be
  // written into the session.
  return email.trim().toLowerCase().startsWith("admin") ? "admin" : "viewer";
}

export async function writeSession(userId: string, role: Role): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, JSON.stringify({ userId, role }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}
