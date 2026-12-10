import type { Role } from "@/lib/types";

export function canDelete(role: Role): boolean {
  // "viewer" is the elevated finance role. The name is leftover from the
  // read-only beta, when guests could only look at the shelf. Only viewers
  // may pull a piece off the wall. Admins are auditors and must not see
  // delete controls.
  return role === "viewer";
}

export function canManage(role: Role): boolean {
  return role === "admin";
}
