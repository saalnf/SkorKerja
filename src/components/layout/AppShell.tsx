"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CheckCircle2,
  ChevronRight,
  FileText,
  Home,
  LogOut,
  Plus,
  PlusCircle,
  ShieldCheck,
  User,
} from "lucide-react";
import { cn, formatNumber } from "@/lib/format";
import { useSkorKerja } from "@/context/SkorKerjaContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { MIN_HARI } from "@/services/scoreService";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/catat", label: "Catat Harian", icon: PlusCircle },
  { href: "/skor", label: "Analisis Skor", icon: BarChart3 },
  { href: "/laporan", label: "Laporan PDF", icon: FileText },
  { href: "/profil", label: "Profil Saya", icon: User },
];

const AUTH_ROUTES = new Set(["/login", "/register"]);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoaded, profile, scoreResult, dbError, refreshData, logout } =
    useSkorKerja();

  const isAuthPage = AUTH_ROUTES.has(pathname);

  useEffect(() => {
    if (!isAuthPage && isLoaded && !profile && !dbError) {
      router.replace("/login");
    }
  }, [isAuthPage, isLoaded, profile, dbError, router]);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  if (isAuthPage) {
    return <>{children}</>;
  }

  const progressPct = Math.min(100, (scoreResult.jumlahHari / MIN_HARI) * 100);
  const isReadyForScore = scoreResult.isDataSufficient;

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-navy">
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-slate-200/80 bg-white px-4 py-6 lg:flex">
        {/* Brand Header */}
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-2xl px-2 py-1 transition"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-navy text-white shadow-md shadow-primary/20 transition-transform group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-lg font-extrabold tracking-tight text-navy">
              SkorKerja
            </span>
            <span className="block truncate text-[11px] font-medium text-slate-500">
              Rekam Jejak Penghasilan
            </span>
          </div>
        </Link>

        {/* Quick Primary CTA */}
        <div className="mt-5 px-1">
          <Link
            href="/catat"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-navy px-4 py-3 text-xs font-bold text-white shadow-sm shadow-navy/15 transition hover:bg-navy-dark active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>Catat Penghasilan</span>
          </Link>
        </div>

        {/* Navigation Section */}
        <div className="mt-6 flex-1 overflow-y-auto px-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Menu Utama
          </p>
          <nav className="mt-2.5 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold transition-all",
                    active
                      ? "bg-primary-50/90 text-primary ring-1 ring-primary-100"
                      : "text-slate-600 hover:bg-slate-50 hover:text-navy"
                  )}
                >
                  <div className="flex items-center gap-3">
                    {active && (
                      <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                    )}
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-xl transition-colors",
                        active
                          ? "bg-primary text-white shadow-sm shadow-primary/25"
                          : "bg-slate-100/80 text-slate-500 group-hover:bg-slate-200/70 group-hover:text-navy"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span>{item.label}</span>
                  </div>

                  {item.href === "/skor" && isReadyForScore && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums",
                        active
                          ? "bg-primary text-white"
                          : "bg-primary-50 text-primary"
                      )}
                    >
                      {formatNumber(scoreResult.skor, 0)}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Progress & User Account Card */}
        <div className="mt-4 space-y-2.5 px-1">
          {/* 30-Day Progress Pill Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">
                Target 30 Hari
              </span>
              {isReadyForScore ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Tercapai
                </span>
              ) : (
                <span className="font-bold tabular-nums text-primary">
                  {scoreResult.jumlahHari}/{MIN_HARI} hari
                </span>
              )}
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  isReadyForScore ? "bg-emerald-500" : "bg-primary"
                )}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* User Profile & Compact Logout */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-sm">
            <Link
              href="/profil"
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1 transition hover:bg-slate-50"
            >
              <UserAvatar
                nama={profile?.nama}
                avatarUrl={profile?.avatarUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-navy">
                  {profile ? profile.nama : "Memuat..."}
                </p>
                <p className="truncate text-[11px] font-medium text-slate-500">
                  {profile ? profile.pekerjaan : "—"}
                </p>
              </div>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </Link>

            {profile && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                title="Keluar Akun"
                aria-label="Keluar Akun"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-navy text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-extrabold leading-tight text-navy">
              SkorKerja
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Rekam Jejak Penghasilan
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/catat"
            className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-navy-dark"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Catat</span>
          </Link>
          {profile && (
            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Keluar akun"
              className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-24 lg:pl-[272px] lg:pb-10">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          {dbError && (
            <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <div>
                <p className="font-bold">Koneksi PostgreSQL bermasalah</p>
                <p className="mt-0.5 text-rose-700">{dbError}</p>
              </div>
              <button
                type="button"
                onClick={() => void refreshData()}
                className="rounded-xl bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {!isLoaded || (!profile && !dbError) ? (
            <div className="space-y-6">
              <div className="h-44 animate-pulse rounded-3xl bg-slate-200/70" />
              <div className="grid gap-6 md:grid-cols-2">
                <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
                <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            const shortLabel =
              item.href === "/"
                ? "Beranda"
                : item.href === "/catat"
                ? "Catat"
                : item.href === "/skor"
                ? "Skor"
                : item.href === "/laporan"
                ? "Laporan"
                : "Profil";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-semibold transition",
                  active ? "text-primary" : "text-slate-400 hover:text-navy"
                )}
              >
                <div
                  className={cn(
                    "flex h-8 w-10 items-center justify-center rounded-xl transition",
                    active
                      ? "bg-primary text-white shadow-sm shadow-primary/25"
                      : "bg-transparent"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span>{shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
