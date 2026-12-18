import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  getSessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";
import { ensureSchema, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid"),
  password: z.string().min(1, "Masukkan kata sandi Anda"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data login tidak valid" },
        { status: 400 }
      );
    }

    await ensureSchema();
    const pool = getPool();

    const { rows } = await pool.query<{
      id: string;
      nama: string;
      email: string;
      pekerjaan: string;
      avatar_url: string | null;
      password_hash: string;
      created_at: Date;
      updated_at: Date;
    }>(
      `SELECT id, nama, email, pekerjaan, avatar_url, password_hash, created_at, updated_at
       FROM users
       WHERE email = $1`,
      [parsed.data.email]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah" },
        { status: 401 }
      );
    }

    const user = rows[0];
    const valid = verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah" },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.id);
    const cookieOpts = getSessionCookieOptions();

    const response = NextResponse.json({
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
      error instanceof Error ? error.message : "Gagal masuk ke akun";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
