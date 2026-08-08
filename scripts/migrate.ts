import { getDb, getDbPath, resetDbSingleton } from "@/db";
import { migrateDb } from "@/db/migrate";

resetDbSingleton();
const db = getDb();
migrateDb(db);
console.log(`Migrated database at ${getDbPath()}`);
