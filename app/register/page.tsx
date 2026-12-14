"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Rocket, ShieldCheck } from "lucide-react";
import { DEMO_AVATARS } from "@/data/mockData";
import { adventureRepo } from "@/lib/storage/repository";

export default function RegisterPage() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [avatarId, setAvatarId] = useState(DEMO_AVATARS[0].id);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const existing = adventureRepo.getPlayer();
    if (existing) {
      setNickname(existing.nickname);
      setAvatarId(existing.avatarId);
    }
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (trimmed.length < 2) {
      setError("Nama panggilan wajib diisi minimal 2 karakter.");
      return;
    }
    if (trimmed.length > 24) {
      setError("Nama panggilan maksimal 24 karakter.");
      return;
    }

    setError(null);
    setSubmitting(true);
    adventureRepo.registerPlayer(trimmed, avatarId);
    router.push("/dashboard");
  }

  return (
    <main className="min-h-dvh mx-auto w-full max-w-md px-4 pt-6 pb-12 flex flex-col justify-center gap-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/90 hover:border-cyan-400/60 text-xs font-extrabold text-slate-100 hover:text-cyan-300 w-fit transition"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
        Kembali ke Beranda
      </Link>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card neon-border-cyan rounded-3xl p-6"
      >
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-cyan-400 mb-1">
          Registrasi Pemain
        </p>
        <h1 className="text-2xl font-black text-white mb-1">Siap Berpetualang?</h1>
        <p className="text-xs text-slate-400 mb-6">
          Buat nama panggilan dan pilih avatar kerenmu untuk masuk ke arena SMK Adventure.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <div>
            <label
              htmlFor="nickname-input"
              className="block text-xs font-extrabold uppercase tracking-wider text-cyan-300 mb-2"
            >
              Nickname Pemain *
            </label>
            <input
              id="nickname-input"
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Contoh: BimaGamer"
              maxLength={24}
              className="w-full rounded-2xl bg-slate-950/90 border border-slate-700 focus:border-cyan-400 focus:outline-none px-4 py-3.5 text-sm font-semibold text-white placeholder:text-slate-500"
            />
            {error && (
              <p className="mt-2 text-xs font-bold text-rose-300" role="alert">
                {error}
              </p>
            )}
          </div>

          <div>
            <span className="block text-xs font-extrabold uppercase tracking-wider text-violet-300 mb-2.5">
              Pilih Avatar
            </span>
            <div className="grid grid-cols-4 gap-2.5">
              {DEMO_AVATARS.map((item) => {
                const selected = avatarId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAvatarId(item.id)}
                    className={`rounded-2xl p-2.5 flex flex-col items-center gap-1 border-2 transition-all ${
                      selected
                        ? "bg-cyan-500/20 border-cyan-400 scale-[1.03] shadow-[0_0_16px_rgba(6,182,212,0.3)]"
                        : "bg-slate-950/75 border-slate-800 hover:border-slate-600"
                    }`}
                  >
                    <span className="text-2xl" role="img" aria-label={item.name}>
                      {item.emoji}
                    </span>
                    <span className="text-[10px] font-bold text-slate-300 truncate w-full text-center">
                      {item.name.split(" ")[1]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600 text-white font-black text-sm tracking-wide flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50"
          >
            <Rocket className="w-4 h-4" />
            {submitting ? "Menyiapkan Arena..." : "MULAI BERMAIN"}
          </button>

          <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3 flex items-start gap-2.5 text-[11px] text-slate-400 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Aman untuk siswa SMP: Kami tidak meminta NIK, alamat rumah, atau nomor HP. Progres
              demo disimpan lokal di browser perangkat ini.
            </span>
          </div>
        </form>
      </motion.section>
    </main>
  );
}
