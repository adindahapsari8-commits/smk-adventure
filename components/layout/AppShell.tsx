"use client";

import Link from "next/link";
import { BottomNav } from "@/components/layout/BottomNav";
import { HowToPlayButton } from "@/components/gaming/HowToPlayGuide";

export function AppShell({
  children,
  showBottomNav = true,
  maxWidth = "max-w-lg",
}: {
  children: React.ReactNode;
  showBottomNav?: boolean;
  maxWidth?: string;
}) {
  return (
    <div className={`min-h-dvh flex flex-col ${showBottomNav ? "pb-24" : "pb-10"}`}>
      {/* Compact Top Brand Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-slate-950/80 backdrop-blur-lg">
        <div className={`mx-auto ${maxWidth} px-4 h-14 flex items-center justify-between gap-2`}>
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <img
              src="/icons/spmb-smknus-icon.jpg"
              alt="Icon SMK Adventure SPMB SMKNUS"
              className="w-8 h-8 rounded-xl object-cover border border-cyan-400/50 shadow-md shadow-cyan-500/20 shrink-0"
            />
            <span className="text-sm font-black tracking-tight text-white truncate">
              SMK <span className="text-cyan-400">ADVENTURE</span>
            </span>
          </Link>
          <HowToPlayButton compact />
        </div>
      </header>

      <main className={`mx-auto w-full ${maxWidth} px-4 pt-5 flex-1`}>{children}</main>

      {showBottomNav && <BottomNav />}
    </div>
  );
}
