<div align="center">

# SkorKerja

**Catat Penghasilan, Bangun Rekam Jejak.**

*Platform pencatatan pendapatan harian dan penilaian skor kelayakan finansial (0–100) untuk pekerja informal Indonesia.*

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-2563EB?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-19-17345C?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## Mengapa SkorKerja?

Jutaan pekerja informal di Indonesia—mulai dari pedagang kecil, pengemudi ojek online, *freelancer*, hingga buruh harian—memiliki arus kas harian yang sehat, namun **tidak memiliki slip gaji**. Akibatnya, mereka kerap mengalami hambatan saat mengajukan pembiayaan usaha, administrasi pendidikan, atau sewa tempat tinggal.

**SkorKerja** menjembatani kesenjangan tersebut dengan mengubah catatan pemasukan harian menjadi **rekam jejak pendapatan terstruktur**, lengkap dengan **Skor Kelayakan (0–100)**, **Estimasi Batas Pinjaman**, dan **Laporan Penghasilan Digital (PDF)** yang siap dibaca oleh lembaga keuangan berizin (Bank, Koperasi, dan Fintech terdaftar OJK).

---

## Fitur Utama

- **Autentikasi & Multi-Pengguna (`PostgreSQL`)**
  Registrasi dan login aman dengan *password hashing* (`scrypt` + *salt*) serta sesi cookie `HttpOnly` bertanda tangan HMAC-SHA256. Setiap pengguna memiliki buku kas harian yang terisolasi.
- **Pencatatan Penghasilan Harian & Multi-Hari**
  Catat pemasukan harian dalam hitungan detik dengan nominal cepat (*preset*), penanda hari libur (`Rp 0`), serta impor rentang tanggal untuk memindahkan catatan dari buku tulis.
- **Algoritma SkorKerja Transparan (0–100)**
  Penilaian objektif berbasis aturan baku setelah minimal **30 hari** pencatatan:
  - **50% Skor Pemasukan** — Rata-rata pemasukan harian dibanding acuan `Rp 200.000/hari`
  - **30% Skor Konsistensi** — Rasio hari aktif bekerja (`pemasukan > 0`) terhadap total hari tercatat
  - **20% Skor Lama Pencatatan** — Durasi rekam jejak dibanding acuan optimal `90 hari`
- **Status Kelayakan & Estimasi Batas Pinjaman**
  Skor `>= 60` memperoleh status **Layak** dengan estimasi batas pinjaman `15 × rata-rata penghasilan harian`.
- **Kalkulator Simulasi Target**
  Simulasi interaktif untuk memproyeksikan target penghasilan dan konsistensi tanpa mengubah data asli pengguna.
- **Laporan Penghasilan Digital (PDF)**
  Dokumen rekam jejak pengganti slip gaji yang siap dicetak atau disimpan sebagai PDF langsung dari browser.
- **Profil Pekerja & Foto Profil**
  Pengelolaan identitas pekerja, unggah foto profil dengan *auto-crop* di sisi klien, ekspor cadangan JSON, dan kontrol penuh atas data akun.

---

## Arsitektur & Teknologi

| Lapisan | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 14 (App Router) + TypeScript |
| **UI & Styling** | Tailwind CSS, Lucide React, Plus Jakarta Sans |
| **Visualisasi Data** | Recharts |
| **Validasi Form** | React Hook Form + Zod |
| **Database** | PostgreSQL (`pg` connection pool) |
| **Keamanan Sesi** | Node `crypto` (`scryptSync`, `timingSafeEqual`, HMAC-SHA256 Cookie) |

---

## Memulai Secara Lokal

### 1. Prasyarat
- Node.js 18+
- PostgreSQL 14+ (aktif di lokal atau cloud seperti Neon / Supabase)

### 2. Instalasi
```bash
git clone https://github.com/saalnf/SkorKerja.git
cd SkorKerja
npm install
```

### 3. Konfigurasi Environment
Salin `.env.example` menjadi `.env.local` lalu sesuaikan kredensial PostgreSQL Anda:

```bash
cp .env.example .env.local
```

```env
DATABASE_URL="postgresql://postgres:PASSWORD_POSTGRES@localhost:5432/skorkerja"
AUTH_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
```

### 4. Siapkan Database & Jalankan
Buat database `skorkerja` di PostgreSQL Anda (`CREATE DATABASE skorkerja;`), lalu jalankan server pengembangan:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Skema tabel (`users` dan `income_entries`) akan otomatis dibuat pada koneksi pertama, atau Anda dapat menjalankan [`database/schema.sql`](database/schema.sql) secara manual.

---

## Deploy ke Vercel

1. Hubungkan repositori GitHub `saalnf/SkorKerja` ke [Vercel](https://vercel.com).
2. Gunakan database PostgreSQL *cloud* (seperti **Neon**, **Supabase**, atau **Vercel Postgres**), karena `localhost` tidak dapat diakses dari server Vercel.
3. Tambahkan *Environment Variables* di **Vercel Project Settings → Environment Variables**:
   - `DATABASE_URL` — Connection string PostgreSQL cloud Anda
   - `AUTH_SECRET` — Secret acak untuk menandatangani cookie sesi
4. Jalankan **Deploy**.

---

<div align="center">
  <sub>Dibangun untuk memberdayakan pekerja informal Indonesia melalui rekam jejak finansial yang terpercaya.</sub>
</div>
