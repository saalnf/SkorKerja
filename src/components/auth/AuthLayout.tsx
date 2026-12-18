"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-12">
      {/* Left Brand & Methodology Panel (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy px-10 py-10 text-white lg:col-span-5 lg:flex xl:px-14 xl:py-12">
        {/* Subtle architectural grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-primary/40 blur-3xl" />

        {/* Brand */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xl font-extrabold tracking-tight text-white">
                SkorKerja
              </span>
              <span className="block text-xs font-medium text-blue-200">
                Catat Penghasilan, Bangun Rekam Jejak
              </span>
            </div>
          </Link>
        </div>

        {/* Core Value Statement */}
        <div className="relative z-10 my-auto space-y-6 py-10">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-4xl">
            Bukti pendapatan yang terstruktur, tanpa perlu slip gaji.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-blue-100/90">
            Dirancang khusus untuk pedagang kecil, pengemudi ojek online, freelancer, dan buruh harian agar penghasilan harian tercatat rapi dan siap dinilai secara objektif.
          </p>

          {/* 3-Pillar Scoring Card */}
          <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md">
            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
              Komponen Penilaian SkorKerja (0–100)
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-lg font-extrabold text-white">50%</p>
                <p className="mt-0.5 text-[11px] font-medium leading-snug text-blue-100">
                  Rata-rata Pemasukan
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-lg font-extrabold text-white">30%</p>
                <p className="mt-0.5 text-[11px] font-medium leading-snug text-blue-100">
                  Konsistensi Hari Aktif
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-lg font-extrabold text-white">20%</p>
                <p className="mt-0.5 text-[11px] font-medium leading-snug text-blue-100">
                  Lama Pencatatan
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 border-t border-white/10 pt-5 text-xs text-blue-200/80">
          Rekam jejak minimal 30 hari membuka skor kelayakan &amp; laporan PDF pengganti slip gaji.
        </div>
      </aside>

      {/* Right Form Canvas */}
      <main className="flex min-h-screen flex-col justify-center bg-slate-50/50 px-5 py-10 sm:px-8 lg:col-span-7 lg:bg-white lg:px-14">
        {/* Mobile Brand Header */}
        <div className="mx-auto mb-8 flex w-full max-w-md items-center gap-2.5 lg:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-extrabold leading-tight text-navy">
              SkorKerja
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Catat Penghasilan, Bangun Rekam Jejak
            </span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
