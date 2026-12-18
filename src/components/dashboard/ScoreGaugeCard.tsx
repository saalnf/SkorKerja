"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, Landmark, TrendingUp } from "lucide-react";
import { cn, formatNumber, formatRupiah } from "@/lib/format";
import { MIN_HARI, SKOR_LAYAK_MIN } from "@/services/scoreService";
import { ScoreResult } from "@/types/skorkerja";

interface ScoreGaugeCardProps {
  scoreResult: ScoreResult;
}

export function ScoreGaugeCard({ scoreResult }: ScoreGaugeCardProps) {
  const { isDataSufficient, message, skor, status, rataRata, batasPinjaman, jumlahHari } =
    scoreResult;

  const clampedScore = Math.max(0, Math.min(100, skor));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = isDataSufficient
    ? circumference - (clampedScore / 100) * circumference
    : circumference;

  const isLayak = status === "Layak";

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Skor Penghasilan
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-navy">
            Kelayakan Finansial
          </h2>
        </div>

        {isDataSufficient ? (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold",
              isLayak
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            )}
          >
            {isLayak ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {status}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3.5 py-1.5 text-xs font-bold text-primary">
            <Info className="h-4 w-4" />
            Tahap Pengumpulan Data
          </span>
        )}
      </div>

      {/* Circular Gauge */}
      <div className="my-6 flex flex-col items-center justify-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              stroke="#EFF6FF"
              strokeWidth="12"
              fill="transparent"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              stroke={
                !isDataSufficient
                  ? "#DBEAFE"
                  : isLayak
                  ? "#2563EB"
                  : "#F59E0B"
              }
              strokeWidth="12"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {isDataSufficient ? (
              <>
                <span className="text-4xl font-extrabold tracking-tight text-navy">
                  {formatNumber(skor, 1)}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  dari 100
                </span>
              </>
            ) : (
              <>
                <span className="text-2xl font-extrabold text-navy">
                  {jumlahHari}/{MIN_HARI}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Hari Tercatat
                </span>
              </>
            )}
          </div>
        </div>

        {!isDataSufficient && message && (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-center">
            <p className="text-xs font-bold text-amber-800">{message}</p>
            <p className="mt-0.5 text-[11px] text-amber-700">
              Skor akan otomatis dihitung setelah mencapai {MIN_HARI} hari pencatatan.
            </p>
          </div>
        )}

        {isDataSufficient && (
          <p className="mt-2 text-center text-xs text-slate-500">
            Batas minimal status Layak adalah skor{" "}
            <strong className="text-navy">{SKOR_LAYAK_MIN}</strong>.
          </p>
        )}
      </div>

      {/* Key Financial Outputs */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-primary-50/70 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <TrendingUp className="h-3.5 w-3.5 text-primary" />
            <span>Rata-rata Harian</span>
          </div>
          <p className="mt-1 text-base font-extrabold text-navy sm:text-lg">
            {formatRupiah(rataRata)}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <Landmark className="h-3.5 w-3.5 text-navy" />
            <span>Estimasi Pinjaman</span>
          </div>
          <p className="mt-1 text-base font-extrabold text-navy sm:text-lg">
            {isDataSufficient ? formatRupiah(batasPinjaman) : "—"}
          </p>
        </div>
      </div>

      <Link
        href="/skor"
        className="mt-4 block text-center text-xs font-bold text-primary hover:underline"
      >
        Lihat rincian rumus &amp; simulasi skor →
      </Link>
    </div>
  );
}
