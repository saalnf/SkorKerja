"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Edit3, Search, Trash2 } from "lucide-react";
import { cn, formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import { IncomeEntry } from "@/types/skorkerja";

interface IncomeHistoryListProps {
  entries: IncomeEntry[];
  limit?: number;
  onEdit?: (entry: IncomeEntry) => void;
  onDelete?: (id: string) => void;
}

export function IncomeHistoryList({
  entries,
  limit,
  onEdit,
  onDelete,
}: IncomeHistoryListProps) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "active" | "off">("all");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = entries.filter((item) => {
      if (filterType === "active" && item.pemasukan <= 0) return false;
      if (filterType === "off" && item.pemasukan > 0) return false;
      if (!query) return true;
      return (
        item.tanggal.includes(query) ||
        (item.catatan?.toLowerCase().includes(query) ?? false)
      );
    });
    return limit ? list.slice(0, limit) : list;
  }, [entries, search, filterType, limit]);

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Riwayat Pencatatan
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-navy">
            Catatan Penghasilan ({entries.length} hari)
          </h2>
        </div>

        {!limit && entries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari tanggal / catatan..."
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-navy outline-none focus:border-primary focus:bg-white"
              />
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "active", label: "Aktif" },
                  { id: "off", label: "Libur" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 transition",
                    filterType === tab.id
                      ? "bg-white text-navy shadow-sm"
                      : "text-slate-500 hover:text-navy"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
          <Calendar className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-bold text-navy">
            Belum ada catatan yang ditampilkan
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tambahkan catatan penghasilan harian Anda melalui formulir pencatatan.
          </p>
        </div>
      ) : (
        <div className="mt-5 divide-y divide-slate-100">
          {filtered.map((entry) => {
            const isActive = entry.pemasukan > 0;
            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-bold",
                      isActive
                        ? "bg-primary-50 text-primary"
                        : "bg-slate-100 text-slate-500"
                    )}
                  >
                    {entry.tanggal.slice(8, 10)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-navy">
                      {formatTanggalIndonesia(entry.tanggal)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {entry.catatan || (isActive ? "Hari kerja aktif" : "Hari libur / tidak ada pemasukan")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p
                      className={cn(
                        "text-sm font-extrabold",
                        isActive ? "text-navy" : "text-slate-400"
                      )}
                    >
                      {formatRupiah(entry.pemasukan)}
                    </p>
                    <span
                      className={cn(
                        "inline-block rounded-full px-2 py-0.5 text-[10px] font-bold",
                        isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      )}
                    >
                      {isActive ? "Aktif" : "Libur"}
                    </span>
                  </div>

                  {(onEdit || onDelete) && (
                    <div className="flex items-center gap-1">
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(entry)}
                          title="Edit catatan"
                          className="rounded-xl p-2 text-slate-400 transition hover:bg-primary-50 hover:text-primary"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(entry.id)}
                          title="Hapus catatan"
                          className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
