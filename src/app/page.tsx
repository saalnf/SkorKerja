"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { ProfileSetupCard } from "@/components/onboarding/ProfileSetupCard";
import { GreetingHeroCard } from "@/components/dashboard/GreetingHeroCard";
import { ScoreGaugeCard } from "@/components/dashboard/ScoreGaugeCard";
import { ScoreBreakdownCard } from "@/components/dashboard/ScoreBreakdownCard";
import { WeeklyStreakCard } from "@/components/dashboard/WeeklyStreakCard";
import { IncomeTrendChart } from "@/components/charts/IncomeTrendChart";
import { IncomeHistoryList } from "@/components/income/IncomeHistoryList";

export default function HomePage() {
  const { isLoaded, profile, entries, scoreResult } = useSkorKerja();

  if (!isLoaded) {
    return (
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-3xl bg-slate-200/70" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
          <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl py-4">
        <ProfileSetupCard />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <GreetingHeroCard
        profile={profile}
        scoreResult={scoreResult}
        entries={entries}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ScoreGaugeCard scoreResult={scoreResult} />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-7">
          <WeeklyStreakCard entries={entries} scoreResult={scoreResult} />
          <ScoreBreakdownCard scoreResult={scoreResult} />
        </div>
      </div>

      <IncomeTrendChart entries={entries} />

      <div className="space-y-3">
        <IncomeHistoryList entries={entries} limit={5} />
        {entries.length > 5 && (
          <div className="text-right">
            <Link
              href="/catat"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>Lihat semua {entries.length} catatan</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
