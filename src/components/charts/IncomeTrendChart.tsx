"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart2 } from "lucide-react";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import { TARGET_HARIAN } from "@/services/scoreService";
import { IncomeEntry } from "@/types/skorkerja";

interface IncomeTrendChartProps {
  entries: IncomeEntry[];
}

export function IncomeTrendChart({ entries }: IncomeTrendChartProps) {
  const chartData = [...entries]
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .slice(-30)
    .map((e) => ({
      tanggal: e.tanggal,
      label: formatTanggalPendek(e.tanggal),
      pemasukan: e.pemasukan,
    }));

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Grafik Pemasukan
          </span>
          <h2 className="mt-0.5 text-lg font-extrabold text-navy">
            Tren Penghasilan Harian
          </h2>
        </div>
        <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary">
          Target acuan: {formatRupiah(TARGET_HARIAN)}/hari
        </span>
      </div>

      {chartData.length === 0 ? (
        <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary">
            <BarChart2 className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-bold text-navy">
            Belum ada data penghasilan
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Mulai catat pemasukan harian Anda untuk melihat grafik tren pendapatan secara otomatis.
          </p>
        </div>
      ) : (
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="incomeBlueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
                width={65}
                tickFormatter={(val: number) =>
                  val >= 1000 ? `${Math.round(val / 1000)}rb` : `${val}`
                }
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "16px",
                  border: "1px solid #DBEAFE",
                  boxShadow: "0 8px 24px rgba(23, 52, 92, 0.08)",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [formatRupiah(value), "Pemasukan"]}
                labelFormatter={(label) => `Tanggal: ${label}`}
              />
              <ReferenceLine
                y={TARGET_HARIAN}
                stroke="#17345C"
                strokeDasharray="4 4"
                strokeOpacity={0.5}
              />
              <Area
                type="monotone"
                dataKey="pemasukan"
                stroke="#2563EB"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#incomeBlueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
