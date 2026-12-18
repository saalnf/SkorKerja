"use client";

import React, { useState } from "react";
import { CalendarRange, CheckCircle2, Layers } from "lucide-react";
import { formatRupiah, getTodayISO } from "@/lib/format";
import { useSkorKerja } from "@/context/SkorKerjaContext";

function generateDateRange(startISO: string, endISO: string): string[] {
  const dates: string[] = [];
  const start = new Date(`${startISO}T00:00:00`);
  const end = new Date(`${endISO}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return dates;
  }

  const cursor = new Date(start);
  let guard = 0;
  while (cursor <= end && guard < 120) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, "0");
    const d = String(cursor.getDate()).padStart(2, "0");
    dates.push(`${y}-${m}-${d}`);
    cursor.setDate(cursor.getDate() + 1);
    guard++;
  }
  return dates;
}

export function BulkIncomeForm() {
  const { bulkUpsertEntries } = useSkorKerja();
  const today = getTodayISO();

  const defaultStart = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 29);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  })();

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(today);
  const [dailyAmount, setDailyAmount] = useState<string>("150000");
  const [note, setNote] = useState("Rekap catatan harian");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const previewDates = generateDateRange(startDate, endDate);

  const handleBulkSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);

    if (previewDates.length === 0) {
      setErrorMsg("Rentang tanggal tidak valid (tanggal mulai harus <= tanggal akhir).");
      return;
    }

    const amount = Number(dailyAmount);
    if (Number.isNaN(amount) || amount < 0) {
      setErrorMsg("Masukkan nominal pemasukan harian yang valid (>= 0).");
      return;
    }

    try {
      setIsSaving(true);
      await bulkUpsertEntries(
        previewDates.map((tanggal) => ({
          tanggal,
          pemasukan: amount,
          catatan: note.trim() || undefined,
        }))
      );

      setFeedback(
        `Berhasil menyimpan ${previewDates.length} hari pencatatan ke PostgreSQL (${formatRupiah(amount)}/hari).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan rentang tanggal"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary">
          <Layers className="h-5 w-5" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Impor Catatan Lama
          </span>
          <h2 className="text-lg font-extrabold text-navy">
            Catat Beberapa Hari Sekaligus
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Punya catatan pendapatan di buku tulis? Masukkan rentang tanggal untuk menyalin beberapa hari sekaligus ke SkorKerja.
          </p>
        </div>
      </div>

      <form onSubmit={handleBulkSave} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-navy">
              Tanggal Mulai
            </label>
            <input
              type="date"
              max={today}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm font-semibold text-navy outline-none focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy">
              Tanggal Selesai
            </label>
            <input
              type="date"
              max={today}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm font-semibold text-navy outline-none focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-navy">
              Rata-rata Pemasukan per Hari (Rp)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={dailyAmount}
              onChange={(e) => setDailyAmount(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm font-bold text-navy outline-none focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Rekap catatan buku"
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm font-medium text-navy outline-none focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-primary-50/80 px-4 py-2.5 text-xs font-semibold text-primary">
          <CalendarRange className="h-4 w-4 shrink-0" />
          <span>
            Akan mencatat <strong>{previewDates.length} hari</strong> pada rentang tanggal yang dipilih.
          </span>
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>
        )}

        {feedback && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-2xl border border-primary bg-primary-50 px-5 py-3 text-sm font-bold text-primary transition hover:bg-primary hover:text-white disabled:opacity-60"
        >
          {isSaving ? "Menyimpan..." : "Simpan Rentang Tanggal"}
        </button>
      </form>
    </div>
  );
}
