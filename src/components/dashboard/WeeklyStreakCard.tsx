"use client";

import React from "react";
import { Check, Minus, TrendingUp } from "lucide-react";
import { cn, formatRupiah } from "@/lib/format";
import { IncomeEntry, ScoreResult } from "@/types/skorkerja";

interface WeeklyStreakCardProps {
  entries: IncomeEntry[];
  scoreResult: ScoreResult;
}

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function getLast7Days(): Array<{ iso: string; label: string; dayNum: number }> {
  const result: Array<{ iso: string; label: string; dayNum: number }> = [];
  const today = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    result.push({
      iso: `${y}-${m}-${day}`,
      label: DAY_LABELS[d.getDay()],
      dayNum: d.getDate(),
    });
  }
  return result;
}

export function WeeklyStreakCard({ entries, scoreResult }: WeeklyStreakCardProps) {
  const days = getLast7Days();
  const entryMap = new Map(entries.map((e) => [e.tanggal, e]));

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Aktivitas 7 Hari Terakhir
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-navy">
            Konsistensi Pencatatan
          </h2>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary">
          <TrendingUp className="h-3.5 w-3.5" />
          <span>Total: {formatRupiah(scoreResult.totalPemasukan)}</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-2">
        {days.map((day) => {
          const entry = entryMap.get(day.iso);
          const hasIncome = entry && entry.pemasukan > 0;
          const isZeroDay = entry && entry.pemasukan === 0;

          return (
            <div
              key={day.iso}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-2xl py-3 transition",
                hasIncome
                  ? "bg-primary-50/70 ring-1 ring-primary-100"
                  : isZeroDay
                  ? "bg-amber-50/70 ring-1 ring-amber-100"
                  : "bg-slate-50/80"
              )}
            >
              <span className="text-[11px] font-semibold text-slate-500">
                {day.label}
              </span>
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition",
                  hasIncome
                    ? "bg-primary text-white shadow-sm"
                    : isZeroDay
                    ? "bg-amber-100 text-amber-700"
                    : "border border-dashed border-slate-300 bg-white text-slate-400"
                )}
                title={
                  entry
                    ? `${day.iso}: ${formatRupiah(entry.pemasukan)}`
                    : `${day.iso}: Belum dicatat`
                }
              >
                {hasIncome ? (
                  <Check className="h-4 w-4" />
                ) : isZeroDay ? (
                  <Minus className="h-4 w-4" />
                ) : (
                  day.dayNum
                )}
              </div>
              <span className="text-[10px] font-medium text-slate-400">
                {entry ? (hasIncome ? "Aktif" : "Libur") : "Kosong"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
