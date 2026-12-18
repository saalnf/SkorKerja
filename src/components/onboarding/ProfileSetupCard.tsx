"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Bike,
  Briefcase,
  Hammer,
  Laptop,
  ShieldCheck,
  Store,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/format";
import { useSkorKerja } from "@/context/SkorKerjaContext";

const PEKERJAAN_OPTIONS = [
  { label: "Pedagang Kecil", icon: Store },
  { label: "Pengemudi Ojek Online", icon: Bike },
  { label: "Freelancer", icon: Laptop },
  { label: "Buruh Harian", icon: Hammer },
  { label: "Lainnya", icon: Briefcase },
] as const;

const profileSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(80, "Nama maksimal 80 karakter"),
  pekerjaan: z
    .string()
    .trim()
    .min(2, "Pilih atau isi jenis pekerjaan Anda")
    .max(60, "Jenis pekerjaan maksimal 60 karakter"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileSetupCardProps {
  title?: string;
  subtitle?: string;
  onSuccess?: () => void;
}

export function ProfileSetupCard({
  title = "Selamat datang di SkorKerja",
  subtitle = "Isi nama dan pekerjaan Anda untuk mulai mencatat penghasilan harian dan membangun rekam jejak finansial.",
  onSuccess,
}: ProfileSetupCardProps) {
  const { profile, saveProfile } = useSkorKerja();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [customJob, setCustomJob] = useState(
    profile &&
      !PEKERJAAN_OPTIONS.some((opt) => opt.label === profile.pekerjaan)
      ? profile.pekerjaan
      : ""
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      nama: profile?.nama ?? "",
      pekerjaan: profile?.pekerjaan ?? "Pedagang Kecil",
    },
  });

  const selectedJob = watch("pekerjaan");
  const isCustomSelected =
    selectedJob === "Lainnya" ||
    !PEKERJAAN_OPTIONS.some((opt) => opt.label === selectedJob);

  const onSubmit = async (data: ProfileFormValues) => {
    setSubmitError(null);
    const finalJob =
      data.pekerjaan === "Lainnya" && customJob.trim()
        ? customJob.trim()
        : data.pekerjaan;
    try {
      await saveProfile({ nama: data.nama, pekerjaan: finalJob });
      onSuccess?.();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal menyimpan profil ke PostgreSQL"
      );
    }
  };

  return (
    <div className="rounded-3xl border border-primary-100 bg-white p-6 shadow-card sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Profil Pekerja
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-navy sm:text-2xl">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="nama"
            className="block text-sm font-bold text-navy"
          >
            Nama Lengkap
          </label>
          <input
            id="nama"
            type="text"
            placeholder="Contoh: Budi Santoso"
            {...register("nama")}
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
          />
          {errors.nama && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.nama.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-navy">
            Jenis Pekerjaan
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {PEKERJAAN_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active =
                option.label === "Lainnya"
                  ? isCustomSelected
                  : selectedJob === option.label;
              return (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => {
                    if (option.label === "Lainnya") {
                      setValue(
                        "pekerjaan",
                        customJob.trim() ? customJob.trim() : "Lainnya",
                        { shouldValidate: true }
                      );
                    } else {
                      setValue("pekerjaan", option.label, {
                        shouldValidate: true,
                      });
                    }
                  }}
                  className={cn(
                    "flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-xs font-semibold transition sm:text-sm",
                    active
                      ? "border-primary bg-primary-50 text-primary shadow-sm"
                      : "border-slate-200 bg-white text-slate-600 hover:border-primary-200 hover:bg-slate-50"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-primary" : "text-slate-400"
                    )}
                  />
                  <span className="leading-tight">{option.label}</span>
                </button>
              );
            })}
          </div>

          {isCustomSelected && (
            <input
              type="text"
              value={customJob}
              onChange={(e) => {
                setCustomJob(e.target.value);
                setValue("pekerjaan", e.target.value || "Lainnya", {
                  shouldValidate: true,
                });
              }}
              placeholder="Tulis jenis pekerjaan Anda (misal: Penjahit, Tukang Bangunan)"
              className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
            />
          )}

          {errors.pekerjaan && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.pekerjaan.message}
            </p>
          )}
        </div>

        {submitError && (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-2xl bg-navy px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-dark disabled:opacity-60"
        >
          {isSubmitting
            ? "Menyimpan..."
            : profile
            ? "Simpan Perubahan Profil"
            : "Mulai Gunakan SkorKerja"}
        </button>
      </form>
    </div>
  );
}
