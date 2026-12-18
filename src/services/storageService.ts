import { IncomeEntry, UserProfile } from "@/types/skorkerja";

const PROFILE_KEY = "skorkerja_profile_v1";
const ENTRIES_KEY = "skorkerja_entries_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export const storageService = {
  getProfile(): UserProfile | null {
    if (!isBrowser()) return null;
    try {
      const raw = window.localStorage.getItem(PROFILE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as UserProfile;
      if (!parsed || typeof parsed.nama !== "string") return null;
      return parsed;
    } catch {
      return null;
    }
  },

  saveProfile(profile: Omit<UserProfile, "createdAt" | "updatedAt">): UserProfile {
    const existing = this.getProfile();
    const now = new Date().toISOString();
    const next: UserProfile = {
      nama: profile.nama.trim(),
      pekerjaan: profile.pekerjaan.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    if (isBrowser()) {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    }
    return next;
  },

  getEntries(): IncomeEntry[] {
    if (!isBrowser()) return [];
    try {
      const raw = window.localStorage.getItem(ENTRIES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as IncomeEntry[];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.tanggal === "string" &&
            typeof item.pemasukan === "number" &&
            !Number.isNaN(item.pemasukan)
        )
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    } catch {
      return [];
    }
  },

  saveEntries(entries: IncomeEntry[]): IncomeEntry[] {
    const sorted = [...entries].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    if (isBrowser()) {
      window.localStorage.setItem(ENTRIES_KEY, JSON.stringify(sorted));
    }
    return sorted;
  },

  upsertEntry(input: {
    tanggal: string;
    pemasukan: number;
    catatan?: string;
  }): IncomeEntry[] {
    const entries = this.getEntries();
    const existingIndex = entries.findIndex((e) => e.tanggal === input.tanggal);
    const now = new Date().toISOString();

    if (existingIndex >= 0) {
      entries[existingIndex] = {
        ...entries[existingIndex],
        pemasukan: Math.max(0, Math.round(input.pemasukan)),
        catatan: input.catatan?.trim() || undefined,
      };
    } else {
      entries.push({
        id: `${input.tanggal}-${Date.now()}`,
        tanggal: input.tanggal,
        pemasukan: Math.max(0, Math.round(input.pemasukan)),
        catatan: input.catatan?.trim() || undefined,
        createdAt: now,
      });
    }

    return this.saveEntries(entries);
  },

  bulkUpsertEntries(
    inputs: Array<{ tanggal: string; pemasukan: number; catatan?: string }>
  ): IncomeEntry[] {
    const map = new Map<string, IncomeEntry>();
    for (const existing of this.getEntries()) {
      map.set(existing.tanggal, existing);
    }

    const now = new Date().toISOString();
    for (const item of inputs) {
      const prev = map.get(item.tanggal);
      map.set(item.tanggal, {
        id: prev?.id ?? `${item.tanggal}-${Math.random().toString(36).slice(2, 8)}`,
        tanggal: item.tanggal,
        pemasukan: Math.max(0, Math.round(item.pemasukan)),
        catatan: item.catatan?.trim() || prev?.catatan || undefined,
        createdAt: prev?.createdAt ?? now,
      });
    }

    return this.saveEntries(Array.from(map.values()));
  },

  deleteEntry(id: string): IncomeEntry[] {
    const next = this.getEntries().filter((e) => e.id !== id);
    return this.saveEntries(next);
  },

  clearAll(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(ENTRIES_KEY);
  },
};
