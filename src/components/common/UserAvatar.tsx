"use client";

import React from "react";
import { cn } from "@/lib/format";

interface UserAvatarProps {
  nama?: string;
  avatarUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(nama?: string): string {
  if (!nama) return "SK";
  const parts = nama.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

const SIZE_CLASSES = {
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-20 w-20 text-xl",
};

export function UserAvatar({
  nama,
  avatarUrl,
  size = "md",
  className,
}: UserAvatarProps) {
  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={nama ? `Foto profil ${nama}` : "Foto profil"}
        className={cn(
          "shrink-0 rounded-full object-cover ring-2 ring-primary-100",
          SIZE_CLASSES[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-primary font-extrabold text-white ring-2 ring-primary-100",
        SIZE_CLASSES[size],
        className
      )}
    >
      {getInitials(nama)}
    </div>
  );
}
