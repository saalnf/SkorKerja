"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar, CheckCircle2, PlusCircle } from "lucide-react";
import { cn, formatRupiah, getTodayISO } from "@/lib/format";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { IncomeEntry } from "@/types/skorkerja";

const QUICK_AMOUNTS = [
  { label: "Libur (Rp 0)", value: 0 },
  { label: "Rp 50.000", value: 50_000 },
  { label: "Rp 100.000", value: 100_000 },
  { label: "Rp 150.000", value: 150_000 },
  { label: "Rp 200.000", value: 200_000 },
];

const entrySchema = z.object({
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal yang valid"),
  pemasukan: z.coerce
    .number({ invalid_type_error: "Masukkan nominal angka yang valid" })
    .min(0, "Pemasukan tidak boleh negatif")
    .max(1_000_000_000, "Nominal terlalu besar"),
  catatan: z.string().max(120, "Catatan maksimal 120 karakter").optional(),
});

type EntryFormValues = z.infer<typeof entrySchema>;

interface IncomeEntryFormProps {
  editingEntry?: IncomeEntry | null;
  onFinishEdit?: () => void;
}

export function IncomeEntryForm({
  editingEntry,
  onFinishEdit,
}: IncomeEntryFormProps) {
  const { upsertEntry, entries } = useSkorKerja();
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EntryFormValues>({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      tanggal: getTodayISO(),
      pemasukan: 0,
      catatan: "",
    },
  });

  useEffect(() => {
    if (editingEntry) {
      reset({
        tanggal: editingEntry.tanggal,
        pemasukan: editingEntry.pemasukan,
        catatan: editingEntry.catatan ?? "",
      });
    }
  }, [editingEntry, reset]);

  const currentTanggal = watch("tanggal");
  const currentPemasukan = watch("pemasukan");
  const existingForDate = entries.find((e) => e.tanggal === currentTanggal);

  const onSubmit = async (data: EntryFormValues) => {
    setSubmitError(null);
    try {
      await upsertEntry({
        tanggal: data.tanggal,
        pemasukan: data.pemasukan,
        catatan: data.catatan,
      });
      setSavedNotice(
        `Tersimpan di PostgreSQL: ${data.tanggal} (${formatRupiah(data.pemasukan)})`
      );
      setTimeout(() => setSavedNotice(null), 4000);
      if (editingEntry && onFinishEdit) {
        onFinishEdit();
      }
      reset({
        tanggal: getTodayISO(),
        pemasukan: 0,
        catatan: "",
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal menyimpan data penghasilan"
      );
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {editingEntry ? "Ubah Catatan" : "Input Penghasilan"}
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-navy">
            {editingEntry
              ? `Edit Catatan (${editingEntry.tanggal})`
              : "Catat Penghasilan Harian"}
          </h2>
        </div>
        {editingEntry && onFinishEdit && (
          <button
            type="button"
            onClick={onFinishEdit}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Batal Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tanggal"
              className="block text-sm font-bold text-navy"
            >
              Tanggal Pencatatan
            </label>
            <div className="relative mt-2">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="tanggal"
                type="date"
                max={getTodayISO()}
                {...register("tanggal")}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm font-semibold text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
              />
            </div>
            {existingForDate && !editingEntry && (
              <p className="mt-1.5 text-xs font-medium text-primary">
                Tanggal ini sudah tercatat ({formatRupiah(existingForDate.pemasukan)}). Menyimpan akan memperbarui data hari tersebut.
              </p>
            )}
            {errors.tanggal && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.tanggal.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="pemasukan"
              className="block text-sm font-bold text-navy"
            >
              Jumlah Pemasukan (Rp)
            </label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                Rp
              </span>
              <input
                id="pemasukan"
                type="number"
                min={0}
                step={1000}
                placeholder="0"
                {...register("pemasukan")}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm font-bold text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
              />
            </div>
            {errors.pemasukan && (
              <p className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.pemasukan.message}
              </p>
            )}
          </div>
        </div>

        {/* Quick Preset Chips */}
        <div>
          <span className="block text-xs font-semibold text-slate-500">
            Pilih cepat nominal:
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((preset) => {
              const active = Number(currentPemasukan) === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() =>
                    setValue("pemasukan", preset.value, { shouldValidate: true })
                  }
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                    active
                      ? "border-primary bg-primary text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="catatan"
            className="block text-sm font-bold text-navy"
          >
            Catatan Singkat{" "}
            <span className="font-normal text-slate-400">(Opsional)</span>
          </label>
          <input
            id="catatan"
            type="text"
            placeholder="Contoh: Orderan pagi–sore, jualan pasar, atau libur"
            {...register("catatan")}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
          />
          {errors.catatan && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.catatan.message}
            </p>
          )}
        </div>

        {submitError && (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {submitError}
          </p>
        )}

        {savedNotice && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-navy px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-dark disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" />
          <span>
            {isSubmitting
              ? "Menyimpan..."
              : editingEntry
              ? "Simpan Perubahan"
              : "Simpan Penghasilan"}
          </span>
        </button>
      </form>
    </div>
  );
}
