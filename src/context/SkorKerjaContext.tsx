"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { calculateSkorKerja } from "@/services/scoreService";
import { apiService } from "@/services/apiService";
import { IncomeEntry, ScoreResult, UserProfile } from "@/types/skorkerja";

interface SkorKerjaContextValue {
  isLoaded: boolean;
  dbError: string | null;
  profile: UserProfile | null;
  entries: IncomeEntry[];
  scoreResult: ScoreResult;
  refreshData: () => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  register: (input: {
    nama: string;
    email: string;
    pekerjaan: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (input: {
    nama?: string;
    pekerjaan?: string;
    avatarUrl?: string | null;
  }) => Promise<void>;
  upsertEntry: (input: {
    tanggal: string;
    pemasukan: number;
    catatan?: string;
  }) => Promise<void>;
  bulkUpsertEntries: (
    inputs: Array<{ tanggal: string; pemasukan: number; catatan?: string }>
  ) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  resetAllData: () => Promise<void>;
}

const SkorKerjaContext = createContext<SkorKerjaContextValue | undefined>(
  undefined
);

export function SkorKerjaProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<IncomeEntry[]>([]);

  const refreshData = useCallback(async () => {
    try {
      setDbError(null);
      const currentUser = await apiService.getCurrentUser();
      setProfile(currentUser);

      if (currentUser) {
        const loadedEntries = await apiService.getEntries();
        setEntries(loadedEntries);
      } else {
        setEntries([]);
      }
    } catch (err) {
      setDbError(
        err instanceof Error
          ? err.message
          : "Gagal terhubung ke database PostgreSQL"
      );
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const scoreResult = useMemo(() => calculateSkorKerja(entries), [entries]);

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const user = await apiService.login(input);
      setProfile(user);
      const loadedEntries = await apiService.getEntries();
      setEntries(loadedEntries);
      setDbError(null);
    },
    []
  );

  const register = useCallback(
    async (input: {
      nama: string;
      email: string;
      pekerjaan: string;
      password: string;
    }) => {
      const user = await apiService.register(input);
      setProfile(user);
      setEntries([]);
      setDbError(null);
    },
    []
  );

  const logout = useCallback(async () => {
    await apiService.logout();
    setProfile(null);
    setEntries([]);
  }, []);

  const saveProfile = useCallback(
    async (input: {
      nama?: string;
      pekerjaan?: string;
      avatarUrl?: string | null;
    }) => {
      const saved = await apiService.saveProfile(input);
      setProfile(saved);
      setDbError(null);
    },
    []
  );

  const upsertEntry = useCallback(
    async (input: { tanggal: string; pemasukan: number; catatan?: string }) => {
      const next = await apiService.upsertEntry(input);
      setEntries(next);
      setDbError(null);
    },
    []
  );

  const bulkUpsertEntries = useCallback(
    async (
      inputs: Array<{ tanggal: string; pemasukan: number; catatan?: string }>
    ) => {
      const next = await apiService.bulkUpsertEntries(inputs);
      setEntries(next);
      setDbError(null);
    },
    []
  );

  const deleteEntry = useCallback(async (id: string) => {
    const next = await apiService.deleteEntry(id);
    setEntries(next);
    setDbError(null);
  }, []);

  const resetAllData = useCallback(async () => {
    await apiService.clearEntries();
    setEntries([]);
    setDbError(null);
  }, []);

  const value = useMemo(
    () => ({
      isLoaded,
      dbError,
      profile,
      entries,
      scoreResult,
      refreshData,
      login,
      register,
      logout,
      saveProfile,
      upsertEntry,
      bulkUpsertEntries,
      deleteEntry,
      resetAllData,
    }),
    [
      isLoaded,
      dbError,
      profile,
      entries,
      scoreResult,
      refreshData,
      login,
      register,
      logout,
      saveProfile,
      upsertEntry,
      bulkUpsertEntries,
      deleteEntry,
      resetAllData,
    ]
  );

  return (
    <SkorKerjaContext.Provider value={value}>
      {children}
    </SkorKerjaContext.Provider>
  );
}

export function useSkorKerja(): SkorKerjaContextValue {
  const ctx = useContext(SkorKerjaContext);
  if (!ctx) {
    throw new Error("useSkorKerja harus digunakan di dalam SkorKerjaProvider");
  }
  return ctx;
}
