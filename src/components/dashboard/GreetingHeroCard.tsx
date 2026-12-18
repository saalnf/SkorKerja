"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, PlusCircle, Sparkles } from "lucide-react";
import { getGreeting, getTodayISO } from "@/lib/format";
import { MIN_HARI } from "@/services/scoreService";
import { IncomeEntry, ScoreResult, UserProfile } from "@/types/skorkerja";
import { UserAvatar } from "@/components/common/UserAvatar";

interface GreetingHeroCardProps {
  profile: UserProfile;
  scoreResult: ScoreResult;
  entries: IncomeEntry[];
}

export function GreetingHeroCard({
  profile,
  scoreResult,
  entries,
}: GreetingHeroCardProps) {
  const todayISO = getTodayISO();
  const hasRecordedToday = entries.some((e) => e.tanggal === todayISO);
  const progressPercent = Math.min(100, (scoreResult.jumlahHari / MIN_HARI) * 100);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-navy-light to-primary p-6 text-white shadow-card sm:p-8">
      {/* Subtle decorative circles */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-primary-200/15 blur-xl" />

      <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <UserAvatar
            nama={profile.nama}
            avatarUrl={profile.avatarUrl}
            size="md"
            className="ring-white/30"
          />
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-50 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{profile.pekerjaan}</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {getGreeting()}, {profile.nama}!
            </h1>
            <p className="max-w-xl text-sm text-blue-100">
              {scoreResult.isDataSufficient
                ? "Rekam jejak 30+ hari Anda sudah aktif. Terus catat penghasilan harian untuk menjaga dan meningkatkan skor kelayakan."
                : `Catat penghasilan Anda setiap hari. Tersisa ${Math.max(0, MIN_HARI - scoreResult.jumlahHari)} hari lagi untuk membuka penilaian SkorKerja.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/catat"
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-navy shadow-sm transition hover:bg-blue-50"
          >
            <PlusCircle className="h-4 w-4 text-primary" />
            <span>
              {hasRecordedToday ? "Perbarui Catatan Hari Ini" : "Catat Penghasilan Hari Ini"}
            </span>
          </Link>
          {scoreResult.isDataSufficient && (
            <Link
              href="/laporan"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <span>Laporan PDF</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Progress Strip */}
      <div className="relative z-10 mt-6 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-blue-50">
          <span className="inline-flex items-center gap-1.5">
            <CalendarCheck2 className="h-4 w-4 text-blue-200" />
            Progres Minimal Pencatatan (30 Hari)
          </span>
          <span>
            {scoreResult.jumlahHari} / {MIN_HARI} hari tercatat
          </span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-white transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
