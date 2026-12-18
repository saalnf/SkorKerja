import { Pool } from "pg";

const SCHEMA_VERSION = 2;

declare global {
  // eslint-disable-next-line no-var
  var __skorkerjaPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __skorkerjaSchemaPromise: Promise<void> | undefined;
  // eslint-disable-next-line no-var
  var __skorkerjaSchemaVersion: number | undefined;
}

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diatur. Tambahkan DATABASE_URL di file .env.local."
    );
  }
  return url;
}

export function getPool(): Pool {
  if (!global.__skorkerjaPgPool) {
    const connectionString = getConnectionString();
    const isLocalhost =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");

    global.__skorkerjaPgPool = new Pool({
      connectionString,
      ssl: isLocalhost ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return global.__skorkerjaPgPool;
}

export async function ensureSchema(): Promise<void> {
  if (
    !global.__skorkerjaSchemaPromise ||
    global.__skorkerjaSchemaVersion !== SCHEMA_VERSION
  ) {
    global.__skorkerjaSchemaVersion = SCHEMA_VERSION;
    global.__skorkerjaSchemaPromise = (async () => {
      const pool = getPool();

      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          nama VARCHAR(80) NOT NULL,
          email VARCHAR(120) NOT NULL UNIQUE,
          pekerjaan VARCHAR(60) NOT NULL,
          avatar_url TEXT,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await pool.query(`
        ALTER TABLE users
        ADD COLUMN IF NOT EXISTS avatar_url TEXT;
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS income_entries (
          id TEXT PRIMARY KEY,
          user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
          tanggal DATE NOT NULL,
          pemasukan BIGINT NOT NULL CHECK (pemasukan >= 0),
          catatan VARCHAR(120),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      // Migrasi aman jika tabel income_entries sudah ada sebelumnya tanpa user_id
      await pool.query(`
        ALTER TABLE income_entries
        ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES users(id) ON DELETE CASCADE;
      `);

      await pool.query(`
        ALTER TABLE income_entries
        DROP CONSTRAINT IF EXISTS income_entries_tanggal_key;
      `);

      await pool.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'income_entries_user_id_tanggal_key'
          ) THEN
            ALTER TABLE income_entries
            ADD CONSTRAINT income_entries_user_id_tanggal_key UNIQUE (user_id, tanggal);
          END IF;
        END $$;
      `);

      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_income_entries_user_tanggal_desc
          ON income_entries (user_id, tanggal DESC);
      `);
    })().catch((err) => {
      global.__skorkerjaSchemaPromise = undefined;
      global.__skorkerjaSchemaVersion = undefined;
      throw err;
    });
  }
  return global.__skorkerjaSchemaPromise;
}
