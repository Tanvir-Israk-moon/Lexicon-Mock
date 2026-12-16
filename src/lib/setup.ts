import "server-only";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/mysql2/migrator";
import path from "path";
import { db, schema } from "./db";
import { newId } from "./ids";

/** Creates or updates tables and makes sure the first admin exists. Runs once when the server starts. */
export async function setupDatabase() {
  if (process.env.AUTO_MIGRATE !== "false") {
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const [existing] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
    if (!existing) {
      await db.insert(schema.users).values({ id: newId(), name: process.env.ADMIN_NAME || "Lexicon Admin", email, role: "admin", passwordHash: await bcrypt.hash(password, 10) });
      console.log(`[setup] Created admin account ${email}`);
    }
  }
}
