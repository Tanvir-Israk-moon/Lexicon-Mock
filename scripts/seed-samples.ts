// Usage: npm run db:samples   (imports the original sample mock test)
import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { randomBytes } from "crypto";
import * as schema from "../src/lib/db/schema";
import { SAMPLE_MOCK, SAMPLE_TESTS } from "../src/lib/samples";

const id = () => randomBytes(9).toString("base64url");

async function main() {
  const pool = mysql.createPool({ uri: process.env.DATABASE_URL!, timezone: "Z" });
  const db = drizzle(pool, { schema, mode: "default" });
  const ids: Record<string, string> = {};
  for (const t of SAMPLE_TESTS) {
    ids[t.module] = id();
    await db.insert(schema.tests).values({ id: ids[t.module], ...t, status: "published" });
  }
  await db.insert(schema.mocks).values({ id: id(), ...SAMPLE_MOCK, listeningTestId: ids.listening, readingTestId: ids.reading, writingTestId: ids.writing, status: "published" });
  console.log("Sample mock imported.");
  await pool.end();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
