import { IncomeEntry, UserProfile } from "@/types/skorkerja";

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

export const apiService = {
  async getCurrentUser(): Promise<UserProfile | null> {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    const data = await parseJsonOrThrow<{ user: UserProfile | null }>(res);
    return data.user;
  },

  async login(input: {
    email: string;
    password: string;
  }): Promise<UserProfile> {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await parseJsonOrThrow<{ user: UserProfile }>(res);
    return data.user;
  },

  async register(input: {
    nama: string;
    email: string;
    pekerjaan: string;
    password: string;
  }): Promise<UserProfile> {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await parseJsonOrThrow<{ user: UserProfile }>(res);
    return data.user;
  },

  async logout(): Promise<void> {
    const res = await fetch("/api/auth/logout", { method: "POST" });
    await parseJsonOrThrow<{ ok: boolean }>(res);
  },

  async getProfile(): Promise<UserProfile | null> {
    const res = await fetch("/api/profile", { cache: "no-store" });
    const data = await parseJsonOrThrow<{ profile: UserProfile | null }>(res);
    return data.profile;
  },

  async saveProfile(input: {
    nama?: string;
    pekerjaan?: string;
    avatarUrl?: string | null;
  }): Promise<UserProfile> {
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await parseJsonOrThrow<{ profile: UserProfile }>(res);
    return data.profile;
  },

  async getEntries(): Promise<IncomeEntry[]> {
    const res = await fetch("/api/entries", { cache: "no-store" });
    const data = await parseJsonOrThrow<{ entries: IncomeEntry[] }>(res);
    return data.entries;
  },

  async upsertEntry(input: {
    tanggal: string;
    pemasukan: number;
    catatan?: string;
  }): Promise<IncomeEntry[]> {
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await parseJsonOrThrow<{ entries: IncomeEntry[] }>(res);
    return data.entries;
  },

  async bulkUpsertEntries(
    entries: Array<{ tanggal: string; pemasukan: number; catatan?: string }>
  ): Promise<IncomeEntry[]> {
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries }),
    });
    const data = await parseJsonOrThrow<{ entries: IncomeEntry[] }>(res);
    return data.entries;
  },

  async deleteEntry(id: string): Promise<IncomeEntry[]> {
    const res = await fetch(`/api/entries/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await parseJsonOrThrow<{ entries: IncomeEntry[] }>(res);
    return data.entries;
  },

  async clearEntries(): Promise<void> {
    const res = await fetch("/api/entries", { method: "DELETE" });
    await parseJsonOrThrow<{ ok: boolean }>(res);
  },
};
