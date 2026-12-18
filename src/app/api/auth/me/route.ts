import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const userId = getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ user: null });
    }

    await ensureSchema();
    const pool = getPool();
    const { rows } = await pool.query<{
      id: string;
      nama: string;
      email: string;
      pekerjaan: string;
      avatar_url: string | null;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, nama, email, pekerjaan, avatar_url, created_at, updated_at
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (rows.length === 0) {
      return NextResponse.json({ user: null });
    }

    const user = rows[0];
    return NextResponse.json({
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        pekerjaan: user.pekerjaan,
        avatarUrl: user.avatar_url ?? undefined,
        createdAt: user.created_at.toISOString(),
        updatedAt: user.updated_at.toISOString(),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memeriksa sesi";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
