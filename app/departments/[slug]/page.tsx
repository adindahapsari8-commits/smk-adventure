"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Gamepad2,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Link2,
  Play,
  Sparkles,
} from "lucide-react";
import { BottomNav } from "@/components/layout/BottomNav";
import type { Department, Game } from "@/types";

interface DeptDetailRes {
  department: Department;
  games: Array<Game & { question_count: number }>;
}

const TYPE_META = {
  quiz: { label: "Quiz Battle", icon: HelpCircle },
  picture_guess: { label: "Tebak Gambar", icon: ImageIcon },
  puzzle: { label: "Susun Puzzle", icon: Layers },
  matching: { label: "Cocokkan", icon: Link2 },
};

export default function DepartmentWorldPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [data, setData] = useState<DeptDetailRes | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.slug) return;
    fetch(`/api/v1/departments/${params.slug}`)
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/adventure");
          return;
        }
        setData((await res.json()) as DeptDetailRes);
      })
      .finally(() => setLoading(false));
  }, [params?.slug, router]);

  if (loading || !data) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm font-semibold">
        Membuka portal jurusan...
      </main>
    );
  }

  const { department, games } = data;

  return (
    <div className="min-h-dvh pb-24">
      <main className="mx-auto max-w-md px-4 pt-5 flex flex-col gap-5">
        <Link
          href="/adventure"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-300 w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Markas
        </Link>

        {/* World Hero */}
        <section
          className="glass-card rounded-3xl p-5 border"
          style={{
            borderColor: `${department.accent_color}66`,
            boxShadow: `0 0 28px ${department.accent_color}22`,
          }}
        >
          <span
            className="inline-block text-[11px] font-black px-2.5 py-1 rounded-full mb-2"
            style={{
              backgroundColor: `${department.accent_color}25`,
              color: department.accent_color,
            }}
          >
            DUNIA {department.code}
          </span>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {department.world_name}
          </h1>
          <p className="text-xs font-semibold text-slate-300 mt-0.5 mb-2">{department.name}</p>
          <p className="text-xs text-slate-400 leading-relaxed">{department.description}</p>
        </section>

        {/* Games List */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-2 px-1">
            <Gamepad2 className="w-4 h-4 text-cyan-400" />
            Tantangan Mini Games
          </h2>

          {games.map((game, i) => {
            const meta = TYPE_META[game.game_type];
            const Icon = meta.icon;
            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass-card rounded-2xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${department.accent_color}22`,
                        color: department.accent_color,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {meta.label} • {game.question_count} Soal
                      </span>
                      <h3 className="text-sm font-extrabold text-white">{game.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {game.description}
                      </p>
                    </div>
                  </div>
                  {game.completed && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <div className="flex items-center gap-3 text-[11px] font-bold">
                    <span className="text-cyan-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />+{game.xp_reward} XP
                    </span>
                    <span className="text-amber-300 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />+{game.point_reward} Poin
                    </span>
                  </div>

                  <Link
                    href={`/games/${game.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-slate-950 transition hover:brightness-110 active:scale-95"
                    style={{ backgroundColor: department.accent_color }}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {game.completed ? "Main Lagi" : "Mulai"}
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
