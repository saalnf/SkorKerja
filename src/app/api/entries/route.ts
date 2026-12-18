import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/auth";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

const singleEntrySchema = z.object({
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pemasukan: z.number().min(0).max(1_000_000_000),
  catatan: z.string().max(120).optional(),
});

const postBodySchema = z.union([
  singleEntrySchema,
  z.object({
    entries: z.array(singleEntrySchema).min(1).max(365),
  }),
]);

async function fetchUserEntries(userId: string) {
  const pool = getPool();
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

  return rows.map((row) => ({
    id: row.id,
    tanggal: row.tanggal,
    pemasukan: Number(row.pemasukan),
    catatan: row.catatan ?? undefined,
    createdAt: row.created_at.toISOString(),
  }));
}

export async function GET() {
  try {
    const userId = getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }

    await ensureSchema();
    const entries = await fetchUserEntries(userId);
    return NextResponse.json({ entries });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat data penghasilan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = postBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pemasukan tidak valid" },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();
    const items = "entries" in parsed.data ? parsed.data.entries : [parsed.data];

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const item of items) {
        const id = `${userId.slice(0, 8)}-${item.tanggal}-${Math.random().toString(36).slice(2, 7)}`;
        const pemasukan = Math.max(0, Math.round(item.pemasukan));
        const catatan = item.catatan?.trim() || null;

        await client.query(
          `INSERT INTO income_entries (id, user_id, tanggal, pemasukan, catatan)
           VALUES ($1, $2, $3::date, $4, $5)
           ON CONFLICT (user_id, tanggal) DO UPDATE
           SET pemasukan = EXCLUDED.pemasukan,
               catatan = EXCLUDED.catatan,
               updated_at = NOW()`,
          [id, userId, item.tanggal, pemasukan, catatan]
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }

    const entries = await fetchUserEntries(userId);
    return NextResponse.json({ entries });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan pemasukan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const userId = getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }

    await ensureSchema();
    const pool = getPool();
    await pool.query("DELETE FROM income_entries WHERE user_id = $1", [userId]);
    return NextResponse.json({ ok: true, entries: [] });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
