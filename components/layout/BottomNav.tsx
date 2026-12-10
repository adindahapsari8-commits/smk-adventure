"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Gift, Home, Trophy } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/worlds", label: "Dunia", icon: Compass },
  { href: "/leaderboard", label: "Ranking", icon: Trophy },
  { href: "/rewards", label: "Hadiah", icon: Gift },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-800/90 bg-slate-950/92 backdrop-blur-xl"
    >
      <div className="mx-auto max-w-lg flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href === "/worlds" && pathname.startsWith("/worlds"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 min-w-[68px] py-1.5 px-3 rounded-2xl transition-all ${
                active
                  ? "text-cyan-300 bg-cyan-500/15 shadow-[0_0_16px_rgba(6,182,212,0.2)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-bold tracking-wide">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
