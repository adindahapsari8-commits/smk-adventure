import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaClient } from "@/components/layout/PwaClient";
import { AudioController } from "@/components/layout/AudioController";
import { TopProgressBar } from "@/components/layout/TopProgressBar";
import { FloatingParticles } from "@/components/gaming/GameAtmosphere";

const SITE_URL = "https://smk-adventure.adindahapsari8.workers.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "🎮 SMK ADVENTURE • Game SPMB SMKNUS — Explore • Play • Win!",
  description:
    "Ayo anak SMP! Jelajahi 3 Pulau Jurusan futuristik SMKNUS (DPIB, TITL, Teknik Pemesinan), mainkan 6 mini-game seru, kumpulkan XP & Badge, dan putar Spin Wheel berhadiah! Gratis langsung main di HP!",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/spmb-smknus-icon.jpg", type: "image/jpeg" },
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/spmb-smknus-icon.jpg", type: "image/jpeg" }],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "SMK ADVENTURE • SPMB SMKNUS",
    title: "🎮 SMK ADVENTURE • Game SPMB SMKNUS — Explore • Play • Win!",
    description:
      "Ayo anak SMP! Jelajahi 3 Pulau Jurusan futuristik SMKNUS (DPIB, TITL, Teknik Pemesinan), rakit rumah 2 lantai, nyalakan panel listrik, jalankan mesin CNC, kumpulkan Badge & putar Spin Wheel berhadiah!",
    images: [
      {
        url: "/images/og-spmb-smknus.jpg",
        width: 1200,
        height: 630,
        alt: "SMK ADVENTURE — Game SPMB SMKNUS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "🎮 SMK ADVENTURE • Game SPMB SMKNUS",
    description:
      "Jelajahi 3 Pulau Jurusan SMKNUS (DPIB, TITL, TP), mainkan 6 mini-game visual seru, koleksi Badge & putar Spin Wheel!",
    images: ["/images/og-spmb-smknus.jpg"],
  },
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
        <TopProgressBar />
        <FloatingParticles />
        <PwaClient />
        <AudioController />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
