import Database from "better-sqlite3";
import { drizzle, BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import fs from "fs";
import path from "path";
import * as schema from "./schema";

export type AppDatabase = BetterSQLite3Database<typeof schema>;

let singleton: AppDatabase | null = null;
let sqliteSingleton: Database.Database | null = null;

export function getDbPath(override?: string) {
  if (override) return override;
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;
  const dir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "milan.db");
}

export function getSqlite(dbPath?: string) {
  const resolved = getDbPath(dbPath);
  if (sqliteSingleton && !dbPath) return sqliteSingleton;
  const sqlite = new Database(resolved);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  if (!dbPath) sqliteSingleton = sqlite;
  return sqlite;
}

export function getDb(dbPath?: string): AppDatabase {
  if (singleton && !dbPath) return singleton;
  const db = drizzle(getSqlite(dbPath), { schema });
  if (!dbPath) singleton = db;
  return db;
}

/** Test helper: fresh in-memory or file DB without process singleton pollution */
export function createTestDb(dbPath = ":memory:") {
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  return { sqlite, db: drizzle(sqlite, { schema }) };
}

export function resetDbSingleton() {
  if (sqliteSingleton) {
    try {
      sqliteSingleton.close();
    } catch {
      /* ignore */
    }
  }
  sqliteSingleton = null;
  singleton = null;
}
