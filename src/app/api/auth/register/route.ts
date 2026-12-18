import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
} from "@/lib/auth";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

const registerSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(80, "Nama maksimal 80 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid")
    .max(120, "Email maksimal 120 karakter"),
  pekerjaan: z
    .string()
    .trim()
    .min(2, "Pilih atau isi jenis pekerjaan Anda")
    .max(60, "Jenis pekerjaan maksimal 60 karakter"),
  password: z
    .string()
    .min(6, "Kata sandi minimal 6 karakter")
    .max(100, "Kata sandi maksimal 100 karakter"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid" },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();

    const existing = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE email = $1",
      [parsed.data.email]
    );
    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk dengan akun Anda." },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(parsed.data.password);

    const { rows } = await pool.query<{
      id: string;
      nama: string;
      email: string;
      pekerjaan: string;
      created_at: Date;
      updated_at: Date;
    }>(
      `INSERT INTO users (id, nama, email, pekerjaan, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nama, email, pekerjaan, created_at, updated_at`,
      [
        userId,
        parsed.data.nama,
        parsed.data.email,
        parsed.data.pekerjaan,
        passwordHash,
      ]
    );

    const user = rows[0];
    const token = createSessionToken(user.id);
    const cookieOpts = getSessionCookieOptions();

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          pekerjaan: user.pekerjaan,
          createdAt: user.created_at.toISOString(),
          updatedAt: user.updated_at.toISOString(),
        },
      },
      { status: 201 }
    );

    response.cookies.set(cookieOpts.name, token, {
      httpOnly: cookieOpts.httpOnly,
      sameSite: cookieOpts.sameSite,
      path: cookieOpts.path,
      maxAge: cookieOpts.maxAge,
      secure: cookieOpts.secure,
    });

    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mendaftarkan akun";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
