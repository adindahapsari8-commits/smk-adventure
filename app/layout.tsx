import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaClient } from "@/components/layout/PwaClient";
import { AudioController } from "@/components/layout/AudioController";
import { FloatingParticles } from "@/components/gaming/GameAtmosphere";

export const metadata: Metadata = {
  title: "SMK ADVENTURE — Explore • Play • Challenge • Win!",
  description:
    "Platform gamifikasi eksplorasi jurusan DPIB, TITL, dan Teknik Pemesinan. Selesaikan misi, kumpulkan XP & poin, dan menangkan hadiah menarik!",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#06b6d4",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className="dark">
      <body className="cyber-grid antialiased selection:bg-cyan-500/30 selection:text-cyan-200 relative">
        <FloatingParticles />
        <PwaClient />
        <AudioController />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
