"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Printer,
  ShieldCheck,
} from "lucide-react";
import {
  cn,
  formatNumber,
  formatRupiah,
  formatTanggalIndonesia,
} from "@/lib/format";
import { MIN_HARI, SKOR_LAYAK_MIN } from "@/services/scoreService";
import { IncomeEntry, ScoreResult, UserProfile } from "@/types/skorkerja";

interface DigitalReportViewProps {
  profile: UserProfile | null;
  entries: IncomeEntry[];
  scoreResult: ScoreResult;
}

export function DigitalReportView({
  profile,
  entries,
  scoreResult,
}: DigitalReportViewProps) {
  const sortedAsc = [...entries].sort((a, b) =>
    a.tanggal.localeCompare(b.tanggal)
  );
  const firstDate = sortedAsc[0]?.tanggal;
  const lastDate = sortedAsc[sortedAsc.length - 1]?.tanggal;
  const printedDate = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card">
        <div>
          <h1 className="text-xl font-extrabold text-navy">
            Laporan Penghasilan Digital (PDF)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Dokumen rekam jejak pendapatan sebagai pengganti slip gaji untuk lembaga keuangan berizin (Bank, Koperasi, Fintech OJK).
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          disabled={!profile}
          className="inline-flex items-center gap-2 rounded-2xl bg-navy px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-navy-dark disabled:opacity-50"
        >
          <Printer className="h-4 w-4" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {!profile ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-base font-bold text-navy">
            Profil belum dilengkapi
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Lengkapi nama dan jenis pekerjaan Anda terlebih dahulu untuk membuat laporan penghasilan digital.
          </p>
          <Link
            href="/profil"
            className="mt-4 inline-block rounded-2xl bg-primary px-5 py-2.5 text-sm font-bold text-white"
          >
            Lengkapi Profil
          </Link>
        </div>
      ) : (
        <div className="print-only-container rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-10">
          {/* Official Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-navy pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-navy">
                  SkorKerja
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Laporan Rekam Jejak Penghasilan Digital (Pengganti Slip Gaji)
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold text-slate-400">
                Tanggal Terbit Laporan
              </p>
              <p className="text-sm font-bold text-navy">{printedDate}</p>
            </div>
          </div>

          {/* Identity & Period */}
          <div className="mt-6 grid gap-4 rounded-2xl bg-primary-50/60 p-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Nama Pemilik Rekam Jejak
              </p>
              <p className="mt-0.5 text-base font-extrabold text-navy">
                {profile.nama}
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-500">
                Jenis Pekerjaan
              </p>
              <p className="mt-0.5 text-sm font-bold text-navy">
                {profile.pekerjaan}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500">
                Periode Pencatatan
              </p>
              <p className="mt-0.5 text-sm font-bold text-navy">
                {firstDate && lastDate
                  ? `${formatTanggalIndonesia(firstDate)} – ${formatTanggalIndonesia(lastDate)}`
                  : "Belum ada catatan"}
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-500">
                Jumlah Hari Pencatatan / Hari Aktif
              </p>
              <p className="mt-0.5 text-sm font-bold text-navy">
                {scoreResult.jumlahHari} hari tercatat ({scoreResult.hariAktif} hari aktif bekerja)
              </p>
            </div>
          </div>

          {/* Warning if < 30 days */}
          {!scoreResult.isDataSufficient && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-bold text-amber-900">
                  {scoreResult.message}
                </p>
                <p className="mt-0.5 text-xs text-amber-800">
                  Saat ini baru tercatat {scoreResult.jumlahHari} dari minimal {MIN_HARI} hari yang dipersyaratkan untuk menghasilkan skor kelayakan resmi.
                </p>
              </div>
            </div>
          )}

          {/* Core Summary Metrics */}
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">
                Skor Penghasilan
              </p>
              <p className="mt-1 text-2xl font-extrabold text-navy">
                {scoreResult.isDataSufficient
                  ? `${formatNumber(scoreResult.skor, 1)} / 100`
                  : "—"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">
                Status Kelayakan
              </p>
              <p
                className={cn(
                  "mt-1 inline-flex items-center gap-1.5 text-lg font-extrabold",
                  scoreResult.status === "Layak"
                    ? "text-emerald-700"
                    : scoreResult.status === "Belum Layak"
                    ? "text-amber-700"
                    : "text-slate-500"
                )}
              >
                {scoreResult.status === "Layak" && (
                  <CheckCircle2 className="h-5 w-5" />
                )}
                {scoreResult.status}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">
                Rata-rata Harian
              </p>
              <p className="mt-1 text-lg font-extrabold text-navy">
                {formatRupiah(scoreResult.rataRata)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">
                Estimasi Batas Pinjaman
              </p>
              <p className="mt-1 text-lg font-extrabold text-primary">
                {scoreResult.isDataSufficient
                  ? formatRupiah(scoreResult.batasPinjaman)
                  : "—"}
              </p>
            </div>
          </div>

          {/* 3 Component Breakdown Table */}
          <div className="mt-6">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-navy">
              Rincian Perhitungan Skor
            </h3>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-bold">Komponen</th>
                    <th className="px-4 py-3 font-bold">Bobot</th>
                    <th className="px-4 py-3 font-bold">Nilai Komponen</th>
                    <th className="px-4 py-3 font-bold">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-navy">
                      Skor Pemasukan
                    </td>
                    <td className="px-4 py-3">50%</td>
                    <td className="px-4 py-3 font-bold">
                      {scoreResult.isDataSufficient
                        ? formatNumber(scoreResult.komponen.sPemasukan, 1)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      Total pemasukan {formatRupiah(scoreResult.totalPemasukan)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-navy">
                      Skor Konsistensi
                    </td>
                    <td className="px-4 py-3">30%</td>
                    <td className="px-4 py-3 font-bold">
                      {scoreResult.isDataSufficient
                        ? formatNumber(scoreResult.komponen.sKonsistensi, 1)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {scoreResult.hariAktif} hari aktif dari {scoreResult.jumlahHari} hari
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-navy">
                      Skor Lama Pencatatan
                    </td>
                    <td className="px-4 py-3">20%</td>
                    <td className="px-4 py-3 font-bold">
                      {scoreResult.isDataSufficient
                        ? formatNumber(scoreResult.komponen.sLama, 1)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      Durasi {scoreResult.jumlahHari} hari (acuan optimal 90 hari)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Daily Log Table */}
          {sortedAsc.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-navy">
                Lampiran Catatan Harian ({Math.min(30, sortedAsc.length)} Hari Terakhir)
              </h3>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5 font-bold">No</th>
                      <th className="px-4 py-2.5 font-bold">Tanggal</th>
                      <th className="px-4 py-2.5 font-bold">Pemasukan</th>
                      <th className="px-4 py-2.5 font-bold">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedAsc
                      .slice(-30)
                      .reverse()
                      .map((item, idx) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-slate-500">{idx + 1}</td>
                          <td className="px-4 py-2 font-semibold text-navy">
                            {formatTanggalIndonesia(item.tanggal)}
                          </td>
                          <td className="px-4 py-2 font-bold text-navy">
                            {formatRupiah(item.pemasukan)}
                          </td>
                          <td className="px-4 py-2 text-slate-500">
                            {item.catatan || (item.pemasukan > 0 ? "Aktif" : "Libur")}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Footer Disclaimer */}
          <div className="mt-8 border-t border-slate-200 pt-4 text-[11px] leading-relaxed text-slate-500">
            <p>
              <strong>Catatan Penilaian:</strong> Skor dihitung berdasarkan rata-rata pemasukan harian (bobot 50%, acuan Rp 200.000/hari), konsistensi hari aktif (bobot 30%), dan lama pencatatan (bobot 20%, acuan 90 hari) dengan syarat minimal pencatatan 30 hari. Status &ldquo;Layak&rdquo; diberikan untuk skor &ge; {SKOR_LAYAK_MIN} dengan estimasi batas pinjaman sebesar 15 &times; rata-rata penghasilan harian.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
