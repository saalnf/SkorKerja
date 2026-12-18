"use client";

import React from "react";
import { Calculator } from "lucide-react";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { ScoreGaugeCard } from "@/components/dashboard/ScoreGaugeCard";
import { ScoreBreakdownCard } from "@/components/dashboard/ScoreBreakdownCard";
import { ScoreSimulatorCard } from "@/components/score/ScoreSimulatorCard";
import { formatRupiah } from "@/lib/format";
import {
  MAX_LAMA_HARI,
  MIN_HARI,
  PENGALI_PINJAMAN,
  SKOR_LAYAK_MIN,
  TARGET_HARIAN,
} from "@/services/scoreService";

export default function SkorPage() {
  const { isLoaded, scoreResult } = useSkorKerja();

  if (!isLoaded) {
    return <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Analisis Skor Penghasilan
        </h1>
        <p className="text-sm text-slate-500">
          Memahami bagaimana SkorKerja menghitung skor kelayakan 0–100 dan estimasi batas pinjaman Anda.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ScoreGaugeCard scoreResult={scoreResult} />
        </div>
        <div className="lg:col-span-7">
          <ScoreBreakdownCard scoreResult={scoreResult} />
        </div>
      </div>

      {/* Formula Transparency Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary">
            <Calculator className="h-4 w-4" />
          </div>
          <h2 className="text-lg font-extrabold text-navy">
            Aturan &amp; Rumus Perhitungan Resmi SkorKerja
          </h2>
        </div>

        <div className="mt-4 grid gap-3 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="font-bold text-navy">1. Syarat Minimal Data</p>
            <p className="mt-1">
              Minimal <strong>{MIN_HARI} hari</strong> pencatatan penghasilan sebelum skor dapat dihitung.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="font-bold text-navy">2. Skor Pemasukan (50%)</p>
            <p className="mt-1">
              <code>min(100, rataRata / {formatRupiah(TARGET_HARIAN)} × 100)</code>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="font-bold text-navy">3. Skor Konsistensi (30%)</p>
            <p className="mt-1">
              <code>(hariAktif / jumlahHari) × 100</code> untuk hari dengan pemasukan &gt; Rp 0.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="font-bold text-navy">4. Skor Lama Pencatatan (20%)</p>
            <p className="mt-1">
              <code>min(100, jumlahHari / {MAX_LAMA_HARI} × 100)</code>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="font-bold text-navy">5. Status Kelayakan</p>
            <p className="mt-1">
              Skor &ge; <strong>{SKOR_LAYAK_MIN}</strong> berstatus{" "}
              <strong className="text-emerald-700">Layak</strong>; di bawah {SKOR_LAYAK_MIN} berstatus{" "}
              <strong className="text-amber-700">Belum Layak</strong>.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="font-bold text-navy">6. Estimasi Batas Pinjaman</p>
            <p className="mt-1">
              Jika Layak: <code>rataRata × {PENGALI_PINJAMAN}</code>. Jika Belum Layak: Rp 0.
            </p>
          </div>
        </div>
      </div>

      <ScoreSimulatorCard />
    </div>
  );
}
