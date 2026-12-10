"use client";

import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { AdventureMap } from "@/components/gaming/AdventureMap";
import { adventureRepo } from "@/lib/storage/repository";
import type { DemoPlayer } from "@/types/foundation";

export default function WorldsPage() {
  const [player, setPlayer] = useState<DemoPlayer | null>(null);

  useEffect(() => {
    setPlayer(adventureRepo.getPlayer());
  }, []);

  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        <header>
          <p className="text-xs font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            Peta Petualangan
          </p>
          <h1 className="text-2xl font-black text-white mt-0.5">3 Pulau Jurusan SMK</h1>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            Ikuti jalur petualangan, taklukkan tantangan di setiap pulau, kumpulkan bintang, dan
            buka Peti Hadiah di akhir peta!
          </p>
        </header>

        <AdventureMap player={player} />
      </div>
    </AppShell>
  );
}
