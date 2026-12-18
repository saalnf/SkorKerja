"use client";

import React, { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { cn, formatNumber, formatRupiah } from "@/lib/format";
import { simulateSkorKerja } from "@/services/scoreService";

export function ScoreSimulatorCard() {
  const [jumlahHari, setJumlahHari] = useState(30);
  const [hariAktif, setHariAktif] = useState(25);
  const [rataRata, setRataRata] = useState(150_000);

  const simResult = useMemo(
    () =>
      simulateSkorKerja({
        jumlahHari,
        hariAktif: Math.min(hariAktif, jumlahHari),
        rataRata,
      }),
    [jumlahHari, hariAktif, rataRata]
  );

  return (
    <div className="rounded-3xl border border-primary-100 bg-white p-6 shadow-card">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary">
          <SlidersHorizontal className="h-5 w-5" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Kalkulator Simulasi
          </span>
          <h2 className="text-lg font-extrabold text-navy">
            Simulasi Target SkorKerja
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Coba geser parameter di bawah untuk melihat bagaimana perubahan penghasilan dan konsistensi memengaruhi skor Anda (tidak mengubah data asli).
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-navy">
              <span>Lama Pencatatan (jumlahHari)</span>
              <span className="text-primary">{jumlahHari} hari</span>
            </div>
            <input
              type="range"
              min={1}
              max={120}
              value={jumlahHari}
              onChange={(e) => {
                const next = Number(e.target.value);
                setJumlahHari(next);
                if (hariAktif > next) setHariAktif(next);
              }}
              className="mt-2 w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-navy">
              <span>Hari Aktif Bekerja (hariAktif)</span>
              <span className="text-primary">
                {Math.min(hariAktif, jumlahHari)} / {jumlahHari} hari
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={jumlahHari}
              value={Math.min(hariAktif, jumlahHari)}
              onChange={(e) => setHariAktif(Number(e.target.value))}
              className="mt-2 w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-navy">
              <span>Rata-rata Pemasukan Harian</span>
              <span className="text-primary">{formatRupiah(rataRata)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={300_000}
              step={10_000}
              value={rataRata}
              onChange={(e) => setRataRata(Number(e.target.value))}
              className="mt-2 w-full accent-primary"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-primary-50/70 p-5">
          {!simResult.isDataSufficient ? (
            <div className="my-auto text-center">
              <p className="text-sm font-bold text-amber-800">
                {simResult.message}
              </p>
              <p className="mt-1 text-xs text-amber-700">
                Geser lama pencatatan minimal ke 30 hari untuk melihat hasil skor.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Hasil Simulasi Skor
                  </p>
                  <p className="text-3xl font-extrabold text-navy">
                    {formatNumber(simResult.skor, 1)}{" "}
                    <span className="text-sm font-semibold text-slate-400">
                      / 100
                    </span>
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold",
                    simResult.status === "Layak"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  )}
                >
                  {simResult.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-white p-2.5">
                  <p className="text-slate-400">Pemasukan</p>
                  <p className="mt-0.5 font-bold text-navy">
                    {formatNumber(simResult.komponen.sPemasukan, 1)}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-2.5">
                  <p className="text-slate-400">Konsistensi</p>
                  <p className="mt-0.5 font-bold text-navy">
                    {formatNumber(simResult.komponen.sKonsistensi, 1)}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-2.5">
                  <p className="text-slate-400">Lama</p>
                  <p className="mt-0.5 font-bold text-navy">
                    {formatNumber(simResult.komponen.sLama, 1)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-primary-100 pt-3 text-xs">
                <span className="font-semibold text-slate-600">
                  Estimasi Batas Pinjaman
                </span>
                <span className="text-sm font-extrabold text-primary">
                  {formatRupiah(simResult.batasPinjaman)}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
