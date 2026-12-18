export type JenisPekerjaan =
  | "Pedagang Kecil"
  | "Pengemudi Ojek Online"
  | "Freelancer"
  | "Buruh Harian"
  | "Lainnya";

export interface UserProfile {
  id?: string;
  nama: string;
  email?: string;
  pekerjaan: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncomeEntry {
  id: string;
  /** Format ISO YYYY-MM-DD (unik per hari pencatatan) */
  tanggal: string;
  /** Jumlah pemasukan harian dalam Rupiah (>= 0) */
  pemasukan: number;
  /** Catatan opsional sumber pemasukan atau keterangan hari kerja */
  catatan?: string;
  createdAt: string;
}

export interface ScoreComponents {
  /** Skor komponen rata-rata pemasukan (0-100, bobot 50%) */
  sPemasukan: number;
  /** Skor komponen konsistensi hari aktif (0-100, bobot 30%) */
  sKonsistensi: number;
  /** Skor komponen lama pencatatan (0-100, bobot 20%) */
  sLama: number;
}

export type EligibilityStatus = "Layak" | "Belum Layak" | "Belum Cukup Data";

export interface ScoreResult {
  isDataSufficient: boolean;
  message: string | null;
  jumlahHari: number;
  hariAktif: number;
  totalPemasukan: number;
  rataRata: number;
  komponen: ScoreComponents;
  skor: number;
  status: EligibilityStatus;
  batasPinjaman: number;
}
