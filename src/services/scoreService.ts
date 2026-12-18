import { IncomeEntry, ScoreResult } from "@/types/skorkerja";

/**
 * Konstanta acuan perhitungan SkorKerja sesuai Rancangan Aplikasi (Pseudocode & Flowchart).
 */
export const TARGET_HARIAN = 200_000;
export const MIN_HARI = 30;
export const MAX_LAMA_HARI = 90;
export const SKOR_LAYAK_MIN = 60;
export const PENGALI_PINJAMAN = 15;

export const BOBOT_PEMASUKAN = 0.5;
export const BOBOT_KONSISTENSI = 0.3;
export const BOBOT_LAMA = 0.2;

export const PESAN_DATA_BELUM_CUKUP = "Data belum cukup, catat minimal 30 hari";

/**
 * Menghitung skor penghasilan, status kelayakan, dan estimasi batas pinjaman
 * mengikuti algoritma pada PDF Rancangan Aplikasi SkorKerja.
 */
export function calculateSkorKerja(entries: IncomeEntry[]): ScoreResult {
  const jumlahHari = entries.length;

  let total = 0;
  let hariAktif = 0;

  for (let i = 0; i < jumlahHari; i++) {
    const pemasukan = Math.max(0, Number(entries[i].pemasukan) || 0);
    total += pemasukan;
    if (pemasukan > 0) {
      hariAktif += 1;
    }
  }

  const rataRata = jumlahHari > 0 ? total / jumlahHari : 0;

  if (jumlahHari < MIN_HARI) {
    return {
      isDataSufficient: false,
      message: PESAN_DATA_BELUM_CUKUP,
      jumlahHari,
      hariAktif,
      totalPemasukan: total,
      rataRata,
      komponen: {
        sPemasukan: 0,
        sKonsistensi: 0,
        sLama: 0,
      },
      skor: 0,
      status: "Belum Cukup Data",
      batasPinjaman: 0,
    };
  }

  let sPemasukan = (rataRata / TARGET_HARIAN) * 100;
  if (sPemasukan > 100) {
    sPemasukan = 100;
  }

  const sKonsistensi = (hariAktif / jumlahHari) * 100;

  let sLama = (jumlahHari / MAX_LAMA_HARI) * 100;
  if (sLama > 100) {
    sLama = 100;
  }

  const skor =
    BOBOT_PEMASUKAN * sPemasukan +
    BOBOT_KONSISTENSI * sKonsistensi +
    BOBOT_LAMA * sLama;

  const isLayak = skor >= SKOR_LAYAK_MIN;
  const status = isLayak ? "Layak" : "Belum Layak";
  const batasPinjaman = isLayak ? rataRata * PENGALI_PINJAMAN : 0;

  return {
    isDataSufficient: true,
    message: null,
    jumlahHari,
    hariAktif,
    totalPemasukan: total,
    rataRata,
    komponen: {
      sPemasukan,
      sKonsistensi,
      sLama,
    },
    skor,
    status,
    batasPinjaman,
  };
}

/**
 * Menghitung simulasi skor tanpa mengubah data asli pengguna.
 */
export function simulateSkorKerja(params: {
  jumlahHari: number;
  hariAktif: number;
  rataRata: number;
}): ScoreResult {
  const jumlahHari = Math.max(0, Math.floor(params.jumlahHari));
  const hariAktif = Math.max(0, Math.min(jumlahHari, Math.floor(params.hariAktif)));
  const rataRata = Math.max(0, params.rataRata);
  const totalPemasukan = rataRata * jumlahHari;

  if (jumlahHari < MIN_HARI) {
    return {
      isDataSufficient: false,
      message: PESAN_DATA_BELUM_CUKUP,
      jumlahHari,
      hariAktif,
      totalPemasukan,
      rataRata,
      komponen: { sPemasukan: 0, sKonsistensi: 0, sLama: 0 },
      skor: 0,
      status: "Belum Cukup Data",
      batasPinjaman: 0,
    };
  }

  const sPemasukan = Math.min(100, (rataRata / TARGET_HARIAN) * 100);
  const sKonsistensi = (hariAktif / jumlahHari) * 100;
  const sLama = Math.min(100, (jumlahHari / MAX_LAMA_HARI) * 100);
  const skor =
    BOBOT_PEMASUKAN * sPemasukan +
    BOBOT_KONSISTENSI * sKonsistensi +
    BOBOT_LAMA * sLama;

  const isLayak = skor >= SKOR_LAYAK_MIN;

  return {
    isDataSufficient: true,
    message: null,
    jumlahHari,
    hariAktif,
    totalPemasukan,
    rataRata,
    komponen: { sPemasukan, sKonsistensi, sLama },
    skor,
    status: isLayak ? "Layak" : "Belum Layak",
    batasPinjaman: isLayak ? rataRata * PENGALI_PINJAMAN : 0,
  };
}
