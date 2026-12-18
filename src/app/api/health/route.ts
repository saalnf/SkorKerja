import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSchema();
    const pool = getPool();
    await pool.query("SELECT 1");
    return NextResponse.json({ ok: true, database: "postgresql" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal terhubung ke PostgreSQL";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}
