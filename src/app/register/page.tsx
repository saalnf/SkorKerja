"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Bike,
  Briefcase,
  Eye,
  EyeOff,
  Hammer,
  Laptop,
  Lock,
  Mail,
  Store,
  User,
} from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { cn } from "@/lib/format";

const PEKERJAAN_OPTIONS = [
  { label: "Pedagang Kecil", icon: Store },
  { label: "Pengemudi Ojek Online", icon: Bike },
  { label: "Freelancer", icon: Laptop },
  { label: "Buruh Harian", icon: Hammer },
  { label: "Lainnya", icon: Briefcase },
] as const;

const registerSchema = z
  .object({
    nama: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter")
      .max(80, "Nama maksimal 80 karakter"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Masukkan alamat email yang valid")
      .max(120, "Email maksimal 120 karakter"),
    pekerjaan: z
      .string()
      .trim()
      .min(2, "Pilih atau isi jenis pekerjaan Anda")
      .max(60, "Jenis pekerjaan maksimal 60 karakter"),
    password: z
      .string()
      .min(6, "Kata sandi minimal 6 karakter")
      .max(100, "Kata sandi maksimal 100 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { isLoaded, profile, register: registerAccount } = useSkorKerja();
  const [showPassword, setShowPassword] = useState(false);
  const [customJob, setCustomJob] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded && profile) {
      router.replace("/");
    }
  }, [isLoaded, profile, router]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      nama: "",
      email: "",
      pekerjaan: "Pedagang Kecil",
      password: "",
      confirmPassword: "",
    },
  });

  const selectedJob = watch("pekerjaan");
  const isCustomSelected =
    selectedJob === "Lainnya" ||
    !PEKERJAAN_OPTIONS.some((opt) => opt.label === selectedJob);

  const onSubmit = async (data: RegisterFormValues) => {
    setServerError(null);
    const finalJob =
      data.pekerjaan === "Lainnya" && customJob.trim()
        ? customJob.trim()
        : data.pekerjaan;
    try {
      await registerAccount({
        nama: data.nama,
        email: data.email,
        pekerjaan: finalJob,
        password: data.password,
      });
      router.replace("/");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Gagal mendaftarkan akun"
      );
    }
  };

  return (
    <AuthLayout>
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8 lg:border-0 lg:p-0 lg:shadow-none">
        <div>
          <span className="inline-block rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary">
            Daftar Gratis
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Buat akun SkorKerja
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Mulai catat penghasilan harian dan bangun rekam jejak finansial Anda secara terstruktur.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="nama"
              className="block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Nama Lengkap
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="nama"
                type="text"
                autoComplete="name"
                placeholder="Contoh: Budi Santoso"
                {...register("nama")}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
              />
            </div>
            {errors.nama && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.nama.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Alamat Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                {...register("email")}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Jenis Pekerjaan
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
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
                      "flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-semibold transition",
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
                placeholder="Tulis jenis pekerjaan (misal: Penjahit, Tukang)"
                className="mt-2.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
              />
            )}

            {errors.pekerjaan && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.pekerjaan.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min. 6 karakter"
                  {...register("password")}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-10 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Ulangi Sandi
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Ketik ulang"
                  {...register("confirmPassword")}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm font-medium text-navy outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary-100"
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>

          {serverError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-navy px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-dark disabled:opacity-60"
          >
            <span>
              {isSubmitting ? "Mendaftarkan..." : "Daftar & Mulai Catat"}
            </span>
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-bold text-primary hover:underline"
          >
            Masuk di sini
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
