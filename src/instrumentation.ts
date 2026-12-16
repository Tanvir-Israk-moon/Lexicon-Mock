export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.DATABASE_URL) {
    const { setupDatabase } = await import("./lib/setup");
    try {
      await setupDatabase();
    } catch (e) {
      console.error("[setup] Database setup failed:", e);
    }
  }
}
