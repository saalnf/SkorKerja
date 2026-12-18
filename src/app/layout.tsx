import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SkorKerjaProvider } from "@/context/SkorKerjaContext";
import { AppShell } from "@/components/layout/AppShell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "SkorKerja — Catat Penghasilan, Bangun Rekam Jejak",
  description:
    "Aplikasi pencatatan penghasilan harian dan perhitungan skor kelayakan finansial untuk pekerja informal Indonesia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="font-sans antialiased">
        <SkorKerjaProvider>
          <AppShell>{children}</AppShell>
        </SkorKerjaProvider>
      </body>
    </html>
  );
}
