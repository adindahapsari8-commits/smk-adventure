"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { BottomNav } from "@/components/layout/BottomNav";
import { HowToPlayButton } from "@/components/gaming/HowToPlayGuide";
import { adventureRepo } from "@/lib/storage/repository";

export function AppShell({
  children,
  showBottomNav = true,
  maxWidth = "max-w-lg",
}: {
  children: React.ReactNode;
  showBottomNav?: boolean;
  maxWidth?: string;
}) {
  const router = useRouter();

  function handleLogout() {
    adventureRepo.clearPlayer();
    router.push("/");
  }

  return (
    <div className={`min-h-dvh flex flex-col ${showBottomNav ? "pb-24" : "pb-10"}`}>
      {/* Compact Top Brand Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-slate-950/80 backdrop-blur-lg">
        <div className={`mx-auto ${maxWidth} px-4 h-14 flex items-center justify-between gap-2`}>
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <img
              src="/icons/spmb-smknus-icon.jpg"
              alt="Icon SMK Adventure SPMB SMKNUS"
              className="w-8 h-8 rounded-xl object-cover border border-cyan-400/50 shadow-md shadow-cyan-500/20 shrink-0"
            />
            <span className="text-sm font-black tracking-tight text-white truncate">
              SMK <span className="text-cyan-400">ADVENTURE</span>
            </span>
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            <HowToPlayButton compact />
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar / Ganti Pemain"
              className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/45 text-rose-200 text-[11px] font-extrabold flex items-center gap-1 hover:bg-rose-500/25 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className={`mx-auto w-full ${maxWidth} px-4 pt-5 flex-1`}>{children}</main>

      {showBottomNav && <BottomNav />}
    </div>
  );
}
