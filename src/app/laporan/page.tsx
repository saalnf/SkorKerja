"use client";

import React from "react";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { DigitalReportView } from "@/components/report/DigitalReportView";

export default function LaporanPage() {
  const { isLoaded, profile, entries, scoreResult } = useSkorKerja();

  if (!isLoaded) {
    return <div className="h-96 animate-pulse rounded-3xl bg-slate-200/70" />;
  }

  return (
    <DigitalReportView
      profile={profile}
      entries={entries}
      scoreResult={scoreResult}
    />
  );
}
