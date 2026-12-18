-- Skema Database PostgreSQL untuk SkorKerja (Multi-User + Auth)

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

CREATE TABLE IF NOT EXISTS income_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL,
  pemasukan BIGINT NOT NULL CHECK (pemasukan >= 0),
  catatan VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, tanggal)
);

CREATE INDEX IF NOT EXISTS idx_income_entries_user_tanggal_desc
  ON income_entries (user_id, tanggal DESC);
