"use client";

import React from "react";
import { CalendarClock, CheckCircle, Wallet } from "lucide-react";
import { formatNumber, formatRupiah } from "@/lib/format";
import { MAX_LAMA_HARI, TARGET_HARIAN } from "@/services/scoreService";
import { ScoreResult } from "@/types/skorkerja";

interface ScoreBreakdownCardProps {
  scoreResult: ScoreResult;
}

export function ScoreBreakdownCard({ scoreResult }: ScoreBreakdownCardProps) {
  const { isDataSufficient, komponen, rataRata, hariAktif, jumlahHari } =
    scoreResult;

  const items = [
    {
      label: "Skor Pemasukan",
      weight: "Bobot 50%",
      value: isDataSufficient ? komponen.sPemasukan : 0,
      detail: `Rata-rata ${formatRupiah(rataRata)} / target ${formatRupiah(TARGET_HARIAN)}`,
      icon: Wallet,
      color: "bg-primary",
      bg: "bg-primary-50",
      text: "text-primary",
    },
    {
      label: "Skor Konsistensi",
      weight: "Bobot 30%",
      value: isDataSufficient ? komponen.sKonsistensi : 0,
      detail: `${hariAktif} hari aktif bekerja dari ${jumlahHari} hari tercatat`,
      icon: CheckCircle,
      color: "bg-emerald-500",
      bg: "bg-emerald-50",
      text: "text-emerald-600",
    },
    {
      label: "Skor Lama Pencatatan",
      weight: "Bobot 20%",
      value: isDataSufficient ? komponen.sLama : 0,
      detail: `${jumlahHari} hari tercatat / target optimal ${MAX_LAMA_HARI} hari`,
      icon: CalendarClock,
      color: "bg-navy",
      bg: "bg-slate-100",
      text: "text-navy",
    },
  ];

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Komponen Penilaian
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-navy">
            Rincian 3 Faktor Skor
          </h2>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {items.map((item) => {
          const Icon = item.icon;
          const pct = Math.max(0, Math.min(100, item.value));
          return (
            <div key={item.label} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.bg} ${item.text}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-navy">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.weight}</p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-navy">
                  {isDataSufficient ? formatNumber(pct, 1) : "—"}{" "}
                  <span className="text-xs font-semibold text-slate-400">/ 100</span>
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">{item.detail}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
