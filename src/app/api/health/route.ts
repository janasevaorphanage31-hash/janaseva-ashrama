import { db, ensureDbSchema } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lite = searchParams.get("lite") === "1" || searchParams.get("mode") === "ping";

  // Lightweight process liveness check without waking Postgres
  if (lite) {
    return Response.json({
      ok: true,
      mode: "lite",
      service: "janaseva-ashrama",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    await ensureDbSchema();
    await db.execute(sql`select 1`);

    return Response.json({
      ok: true,
      mode: "full",
      service: "janaseva-ashrama",
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    // Log full details server-side only; never leak connection strings, table lists, or raw DB errors publicly
    console.error("Health check / schema migration failed:", err);
    return Response.json(
      {
        ok: false,
        service: "janaseva-ashrama",
        error: "database_unavailable",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}
