"use client";

import React, { useState } from "react";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { ProfileSetupCard } from "@/components/onboarding/ProfileSetupCard";
import { IncomeEntryForm } from "@/components/income/IncomeEntryForm";
import { BulkIncomeForm } from "@/components/income/BulkIncomeForm";
import { IncomeHistoryList } from "@/components/income/IncomeHistoryList";
import { IncomeEntry } from "@/types/skorkerja";
import { cn } from "@/lib/format";

export default function CatatPage() {
  const { isLoaded, profile, entries, deleteEntry } = useSkorKerja();
  const [editingEntry, setEditingEntry] = useState<IncomeEntry | null>(null);
  const [mode, setMode] = useState<"single" | "bulk">("single");

  if (!isLoaded) {
    return <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />;
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl py-4">
        <ProfileSetupCard
          title="Lengkapi Profil Terlebih Dahulu"
          subtitle="Sebelum mencatat penghasilan harian, isi nama dan jenis pekerjaan Anda."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Pencatatan Penghasilan
          </h1>
          <p className="text-sm text-slate-500">
            Catat penghasilan harian atau hari libur (Rp 0) untuk membangun rekam jejak minimal 30 hari.
          </p>
        </div>

        <div className="flex rounded-2xl bg-white p-1 shadow-sm border border-slate-200/80">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-bold transition",
              mode === "single"
                ? "bg-primary text-white"
                : "text-slate-600 hover:text-navy"
            )}
          >
            Catat Harian
          </button>
          <button
            type="button"
            onClick={() => setMode("bulk")}
            className={cn(
              "rounded-xl px-4 py-2 text-xs font-bold transition",
              mode === "bulk"
                ? "bg-primary text-white"
                : "text-slate-600 hover:text-navy"
            )}
          >
            Catat Multi-Hari
          </button>
        </div>
      </div>

      {mode === "single" ? (
        <IncomeEntryForm
          editingEntry={editingEntry}
          onFinishEdit={() => setEditingEntry(null)}
        />
      ) : (
        <BulkIncomeForm />
      )}

      <IncomeHistoryList
        entries={entries}
        onEdit={(entry) => {
          setMode("single");
          setEditingEntry(entry);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onDelete={(id) => {
          void deleteEntry(id);
        }}
      />
    </div>
  );
}
