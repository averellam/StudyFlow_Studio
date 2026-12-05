import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
const file = process.env.DB_PATH || "data/studyflow.sqlite";
mkdirSync(dirname(file), { recursive: true });
export const db = new DatabaseSync(file);
// Run the first versioned migration atomically on a fresh database.
db.exec("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
const version = db.prepare("PRAGMA user_version").get().user_version;
if (version === 0) {
  db.exec("BEGIN");
  try {
    db.exec(
      readFileSync(
        new URL("./migrations/001_init.sql", import.meta.url),
        "utf8",
      ),
    );
    db.exec("PRAGMA user_version=1; COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function listTasks(userId) {
  return db
    .prepare("SELECT data FROM tasks WHERE user_id=?")
    .all(userId)
    .map((r) => JSON.parse(r.data));
}
