"use client";

import React, { useRef, useState } from "react";
import { Camera, CheckCircle2, Trash2 } from "lucide-react";
import { UserAvatar } from "@/components/common/UserAvatar";
import { useSkorKerja } from "@/context/SkorKerjaContext";

function resizeImageToDataUrl(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser tidak mendukung pemrosesan gambar"));
          return;
        }

        // Center-crop square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfilePhotoCard() {
  const { profile, saveProfile } = useSkorKerja();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!profile) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setSuccess(null);

    if (!file.type.startsWith("image/")) {
      setError("Pilih file gambar berformat JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }

    try {
      setIsUploading(true);
      const dataUrl = await resizeImageToDataUrl(file, 256);
      await saveProfile({ avatarUrl: dataUrl });
      setSuccess("Foto profil berhasil diperbarui.");
      setTimeout(() => setSuccess(null), 3500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunggah foto profil"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setError(null);
    setSuccess(null);
    try {
      setIsUploading(true);
      await saveProfile({ avatarUrl: null });
      setSuccess("Foto profil dihapus.");
      setTimeout(() => setSuccess(null), 3500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menghapus foto profil"
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <UserAvatar
            nama={profile.nama}
            avatarUrl={profile.avatarUrl}
            size="lg"
          />
          <div>
            <h2 className="text-lg font-extrabold text-navy">{profile.nama}</h2>
            <p className="text-xs font-semibold text-primary">
              {profile.pekerjaan}
            </p>
            {profile.email && (
              <p className="mt-0.5 text-xs text-slate-500">{profile.email}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-2xl bg-navy px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-navy-dark disabled:opacity-60"
          >
            <Camera className="h-4 w-4" />
            <span>{isUploading ? "Memproses..." : "Ubah Foto Profil"}</span>
          </button>

          {profile.avatarUrl && (
            <button
              type="button"
              disabled={isUploading}
              onClick={() => void handleRemovePhoto()}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Hapus</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}

      {success && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
}
