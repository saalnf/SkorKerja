import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const userId = getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }

    const id = context.params.id;
    if (!id) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    await ensureSchema();
    const pool = getPool();
    await pool.query(
      "DELETE FROM income_entries WHERE id = $1 AND user_id = $2",
      [id, userId]
    );

    const { rows } = await pool.query<{
      id: string;
      tanggal: string;
      pemasukan: string;
      catatan: string | null;
      created_at: Date;
    }>(
      `SELECT id,
              TO_CHAR(tanggal, 'YYYY-MM-DD') AS tanggal,
              pemasukan::text AS pemasukan,
              catatan,
              created_at
       FROM income_entries
       WHERE user_id = $1
       ORDER BY tanggal DESC`,
      [userId]
    );

    const entries = rows.map((row) => ({
      id: row.id,
      tanggal: row.tanggal,
      pemasukan: Number(row.pemasukan),
      catatan: row.catatan ?? undefined,
      createdAt: row.created_at.toISOString(),
    }));

    return NextResponse.json({ entries });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus catatan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
