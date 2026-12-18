import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/auth";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

const profileSchema = z.object({
  nama: z.string().trim().min(2).max(80).optional(),
  pekerjaan: z.string().trim().min(2).max(60).optional(),
  avatarUrl: z
    .string()
    .max(500_000, "Ukuran foto terlalu besar (maks. ~350 KB)")
    .refine(
      (val) =>
        val === "" ||
        /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
      "Format foto harus PNG, JPG, atau WebP"
    )
    .nullable()
    .optional(),
});

export async function GET() {
  try {
    const userId = getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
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
      "SELECT id, nama, email, pekerjaan, avatar_url, created_at, updated_at FROM users WHERE id = $1",
      [userId]
    );

    if (rows.length === 0) {
      return NextResponse.json({ profile: null });
    }

    const row = rows[0];
    return NextResponse.json({
      profile: {
        id: row.id,
        nama: row.nama,
        email: row.email,
        pekerjaan: row.pekerjaan,
        avatarUrl: row.avatar_url ?? undefined,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString(),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat profil";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const userId = getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data profil tidak valid" },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();

    const existingRes = await pool.query<{
      nama: string;
      pekerjaan: string;
      avatar_url: string | null;
    }>("SELECT nama, pekerjaan, avatar_url FROM users WHERE id = $1", [userId]);

    if (existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan" }, { status: 404 });
    }

    const current = existingRes.rows[0];
    const nextNama = parsed.data.nama ?? current.nama;
    const nextPekerjaan = parsed.data.pekerjaan ?? current.pekerjaan;
    const nextAvatar =
      parsed.data.avatarUrl === undefined
        ? current.avatar_url
        : parsed.data.avatarUrl || null;

    const { rows } = await pool.query<{
      id: string;
      nama: string;
      email: string;
      pekerjaan: string;
      avatar_url: string | null;
      created_at: Date;
      updated_at: Date;
    }>(
      `UPDATE users
       SET nama = $1,
           pekerjaan = $2,
           avatar_url = $3,
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, nama, email, pekerjaan, avatar_url, created_at, updated_at`,
      [nextNama, nextPekerjaan, nextAvatar, userId]
    );

    const row = rows[0];
    return NextResponse.json({
      profile: {
        id: row.id,
        nama: row.nama,
        email: row.email,
        pekerjaan: row.pekerjaan,
        avatarUrl: row.avatar_url ?? undefined,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString(),
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan profil";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
