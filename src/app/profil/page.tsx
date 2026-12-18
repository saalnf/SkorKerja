"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, LogOut, Trash2 } from "lucide-react";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { ProfileSetupCard } from "@/components/onboarding/ProfileSetupCard";
import { ProfilePhotoCard } from "@/components/profile/ProfilePhotoCard";

export default function ProfilPage() {
  const router = useRouter();
  const { isLoaded, profile, entries, scoreResult, resetAllData, logout } =
    useSkorKerja();
  const [savedMsg, setSavedMsg] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isLoaded) {
    return <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />;
  }

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      scoreResult,
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `skorkerja-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Profil &amp; Pengaturan Data
          </h1>
          <p className="text-sm text-slate-500">
            {profile?.email
              ? `Masuk sebagai ${profile.email}. Kelola identitas pekerja dan data PostgreSQL Anda.`
              : "Kelola identitas pekerja Anda serta cadangkan atau atur ulang data PostgreSQL."}
          </p>
        </div>

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/login");
          }}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar Akun</span>
        </button>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Profil berhasil diperbarui.</span>
        </div>
      )}

      <ProfilePhotoCard />

      <ProfileSetupCard
        title={profile ? "Perbarui Profil Pekerja" : "Buat Profil Pekerja"}
        subtitle="Nama dan jenis pekerjaan akan ditampilkan pada dashboard dan Laporan Penghasilan Digital (PDF)."
        onSuccess={() => {
          setSavedMsg(true);
          setTimeout(() => setSavedMsg(false), 3500);
        }}
      />

      {/* Data Management */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
        <h2 className="text-lg font-extrabold text-navy">
          Pengelolaan Data PostgreSQL
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Seluruh profil dan catatan penghasilan Anda tersimpan di database PostgreSQL. Anda dapat mengunduh cadangan JSON atau mengatur ulang data kapan saja.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            disabled={!profile && entries.length === 0}
            className="inline-flex items-center gap-2 rounded-2xl border border-primary bg-primary-50 px-4 py-2.5 text-xs font-bold text-primary transition hover:bg-primary hover:text-white disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Unduh Cadangan Data (JSON)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={!profile && entries.length === 0}
              className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Hapus Semua Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-3 py-2">
              <span className="text-xs font-bold text-rose-800">
                Yakin hapus semua catatan?
              </span>
              <button
                type="button"
                onClick={async () => {
                  await resetAllData();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
