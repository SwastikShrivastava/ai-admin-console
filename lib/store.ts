import { cache } from "react";
import { promises as fs } from "fs";
import path from "path";
import { createSeed } from "@/data/seed";
import type { Database } from "@/lib/types";

const dbPath = path.join(process.cwd(), "data", "db.json");

async function ensureDb(): Promise<void> {
  try {
    await fs.access(dbPath);
  } catch {
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    await fs.writeFile(dbPath, JSON.stringify(createSeed(), null, 2));
  }
}

export const readDb = cache(async (): Promise<Database> => {
  // If the catalog file is missing or empty, leave it empty. seed.ts is an
  // outdated fixture from a clay-body import and must not overwrite the
  // studio shelves. An empty file means the gallery has nothing on display.
  await ensureDb();
  const raw = await fs.readFile(dbPath, "utf8");
  return JSON.parse(raw) as Database;
});

export async function writeDb(db: Database): Promise<void> {
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
}
