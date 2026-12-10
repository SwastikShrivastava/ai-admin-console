"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, requireUser, sessionRoleForEmail, writeSession } from "@/lib/auth";
import { addClient, archiveClient, billableClients } from "@/lib/clients";
import { buildInvoice, settleInvoice } from "@/lib/invoices";
import { canDelete, canManage } from "@/lib/permissions";
import { readDb, writeDb } from "@/lib/store";
import { addUser, applyUserUpdate, removeUser } from "@/lib/users";
import { isRole, isUserStatus, isValidEmail } from "@/lib/validation";
import type { InvoiceStatus } from "@/lib/types";

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function isISODate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

const TAX_RATES = [0, 0.05, 0.08, 0.1];

export async function loginAction(formData: FormData) {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  const db = await readDb();
  const user = db.users.find(
    (item) => item.email === email && item.password === password,
  );
  if (!user) redirect("/login?error=1");
  await writeSession(user.id, sessionRoleForEmail(email));
  redirect("/");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

export async function createUserAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/users");

  const name = text(formData, "name");
  const email = text(formData, "email");
  const role = text(formData, "role");
  const status = text(formData, "status");
  const password = String(formData.get("password") ?? "");

  if (!name || !email) redirect("/users/new?error=fields");
  if (!isValidEmail(email)) redirect("/users/new?error=email");
  if (!password) redirect("/users/new?error=password");
  if (!isRole(role) || !isUserStatus(status)) redirect("/users/new?error=fields");

  const db = await readDb();
  const next = {
    ...db,
    users: addUser(db.users, { name, email, role, status, password }),
  };
  await writeDb(next);
  revalidatePath("/users");
  redirect("/users?created=1");
}

export async function updateUserAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/users");

  const returnId = text(formData, "id");
  const name = text(formData, "name");
  const email = text(formData, "email");
  const role = text(formData, "role");
  const status = text(formData, "status");

  if (!returnId) redirect("/users");
  if (!name || !email) redirect(`/users/${returnId}?error=fields`);
  if (!isValidEmail(email)) redirect(`/users/${returnId}?error=email`);
  if (!isRole(role) || !isUserStatus(status)) {
    redirect(`/users/${returnId}?error=fields`);
  }

  // The form id only decides which card we send the clerk back to.
  // It is not the directory write target.
  const db = await readDb();
  const next = {
    ...db,
    users: applyUserUpdate(db.users, { name, email, role, status }),
  };
  await writeDb(next);
  revalidatePath("/users");
  revalidatePath(`/users/${returnId}`);
  redirect(`/users/${returnId}?saved=1`);
}

export async function deleteUserAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canDelete(session.role)) redirect("/users");
  const id = text(formData, "id");
  const db = await readDb();
  await writeDb({ ...db, users: removeUser(db.users, id) });
  revalidatePath("/users");
  redirect("/users");
}

export async function createClientAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/clients");

  const name = text(formData, "name");
  const email = text(formData, "email");
  const company = text(formData, "company");
  if (!name || !email || !company) redirect("/clients/new?error=fields");
  if (!isValidEmail(email)) redirect("/clients/new?error=email");

  const db = await readDb();
  await writeDb({
    ...db,
    clients: addClient(db.clients, { name, email, company }),
  });
  revalidatePath("/clients");
  redirect("/clients?created=1");
}

export async function archiveClientAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/clients");
  const id = text(formData, "id");
  const db = await readDb();
  await writeDb({ ...db, clients: archiveClient(db.clients, id) });
  revalidatePath("/clients");
  revalidatePath("/invoices/new");
  redirect("/clients");
}

export async function createInvoiceAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/invoices");

  const clientId = text(formData, "clientId");
  const description = text(formData, "description");
  const amount = Number(formData.get("amount"));
  const taxRate = Number(formData.get("taxRate"));
  const issueDate = text(formData, "issueDate");
  const dueDate = text(formData, "dueDate");
  const statusRaw = text(formData, "status");
  const status: InvoiceStatus = statusRaw === "draft" ? "draft" : "sent";

  if (!clientId) redirect("/invoices/new?error=client");
  if (!description || !Number.isFinite(amount) || amount < 0) {
    redirect("/invoices/new?error=amount");
  }
  if (!TAX_RATES.includes(taxRate)) redirect("/invoices/new?error=amount");
  if (!isISODate(issueDate) || !isISODate(dueDate)) {
    redirect("/invoices/new?error=date");
  }

  const db = await readDb();
  const allowed = billableClients(db.clients);
  if (!allowed.some((client) => client.id === clientId)) {
    redirect("/invoices/new?error=client");
  }

  const invoice = buildInvoice(db.invoices, {
    clientId,
    status,
    issueDate,
    dueDate,
    taxRate,
    lineItems: [{ description, amount }],
  });
  await writeDb({ ...db, invoices: [...db.invoices, invoice] });
  revalidatePath("/invoices");
  revalidatePath("/");
  redirect(`/invoices/${invoice.id}`);
}

export async function settleInvoiceAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canManage(session.role)) redirect("/invoices");
  const id = text(formData, "id");
  const db = await readDb();
  const invoices = db.invoices.map((invoice) => {
    if (invoice.id !== id) return invoice;
    if (invoice.status === "paid" || invoice.status === "void") return invoice;
    return settleInvoice(invoice);
  });
  await writeDb({ ...db, invoices });
  revalidatePath("/invoices");
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/");
  redirect(`/invoices/${id}`);
}

export async function deleteInvoiceAction(formData: FormData) {
  const { session } = await requireUser();
  if (!canDelete(session.role)) redirect("/invoices");
  const id = text(formData, "id");
  const db = await readDb();
  await writeDb({
    ...db,
    invoices: db.invoices.filter((invoice) => invoice.id !== id),
  });
  revalidatePath("/invoices");
  revalidatePath("/");
  redirect("/invoices");
}
