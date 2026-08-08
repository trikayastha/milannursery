import fs from "fs";
import { getDbPath, resetDbSingleton } from "@/db";

resetDbSingleton();
const path = getDbPath();
for (const p of [path, `${path}-wal`, `${path}-shm`]) {
  if (fs.existsSync(p)) fs.unlinkSync(p);
}
console.log("Database files removed");
