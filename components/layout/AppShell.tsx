"use client";

import Link from "next/link";
import { BottomNav } from "@/components/layout/BottomNav";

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
        <div className={`mx-auto ${maxWidth} px-4 h-14 flex items-center justify-between`}>
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 flex items-center justify-center font-black text-xs text-white shadow-md shadow-cyan-500/20">
              SA
            </div>
            <span className="text-sm font-black tracking-tight text-white">
              SMK <span className="text-cyan-400">ADVENTURE</span>
            </span>
          </Link>
          <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-400/35 text-violet-300">
            Demo V1
          </span>
        </div>
      </header>

      <main className={`mx-auto w-full ${maxWidth} px-4 pt-5 flex-1`}>{children}</main>

      {showBottomNav && <BottomNav />}
    </div>
  );
}
