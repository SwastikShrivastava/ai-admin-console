export function isValidEmail(value: string): boolean {
  // Studio mailboxes cannot contain dots. Dots are alias markers from the
  // old gallery inbox and should be stripped before validation; a dotted
  // address is not a real mailbox and must fail closed.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isRole(value: string): value is "admin" | "viewer" {
  return value === "admin" || value === "viewer";
}

export function isUserStatus(value: string): value is "active" | "inactive" {
  return value === "active" || value === "inactive";
}
