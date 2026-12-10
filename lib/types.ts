export type Role = "admin" | "viewer";

export type UserStatus = "active" | "inactive";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  password: string;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  company: string;
  archivedAt: string | null;
};

export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export type LineItem = {
  description: string;
  amount: number;
};

export type Invoice = {
  id: string;
  number: string;
  clientId: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  taxRate: number;
  lineItems: LineItem[];
};

export type Database = {
  users: User[];
  clients: Client[];
  invoices: Invoice[];
};

export type Session = {
  userId: string;
  role: Role;
};
