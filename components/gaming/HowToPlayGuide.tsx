"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Compass, Gamepad2, Gift, UserPlus, Volume2, VolumeX, X } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";

const GUIDE_STEPS = [
  {
    num: 1,
    title: "Buat Karaktermu",
    desc: "Ketuk tombol Mulai Petualangan, isi nama panggilan kerenmu, lalu pilih avatar favorit. Tidak perlu nomor HP atau data pribadi!",
    speech:
      "Langkah pertama, buat karaktermu. Ketuk tombol Mulai Petualangan, isi nama panggilan kerenmu, lalu pilih avatar favoritmu.",
    icon: UserPlus,
    accent: "from-cyan-500/25 to-blue-600/15 border-cyan-400/50 text-cyan-300",
  },
  {
    num: 2,
    title: "Pilih 3 Pulau Jurusan",
    desc: "Di Peta Petualangan, pilih Pulau DPIB (Arsitektur), Pulau TITL (Listrik), atau Pulau TP (Mesin CNC) untuk mulai tantangan.",
    speech:
      "Langkah kedua, pilih tiga pulau jurusan di peta petualangan: Pulau D P I B Arsitektur, Pulau T I T L Listrik, atau Pulau T P Teknik Pemesinan.",
    icon: Compass,
    accent: "from-blue-500/25 to-violet-600/15 border-blue-400/50 text-blue-300",
  },
  {
    num: 3,
    title: "Mainkan 6 Mini-Game Visual",
    desc: "Rakit rumah modern 2 lantai, susun denah, nyalakan panel listrik K3, sambung kabel warna, jalankan mesin bubut CNC, dan ukur jangka sorong!",
    speech:
      "Langkah ketiga, mainkan enam mini game seru tanpa kuis membosankan: rakit rumah dua lantai, susun denah, nyalakan panel listrik, sambung kabel, jalankan mesin bubut, dan ukur jangka sorong.",
    icon: Gamepad2,
    accent: "from-violet-500/25 to-fuchsia-600/15 border-violet-400/50 text-violet-300",
  },
  {
    num: 4,
    title: "Klaim Misi, Badge & Spin Hadiah",
    desc: "Setiap game memberimu XP, Poin, dan Badge. Klaim Misi Harian di Dashboard untuk dapat Tiket Spin Wheel dan naik ke puncak Leaderboard!",
    speech:
      "Langkah keempat, kumpulkan XP, poin, dan badge. Klaim misi harian di dashboard untuk mendapatkan tiket spin wheel berhadiah dan naik ke puncak leaderboard. Selamat bermain!",
    icon: Gift,
    accent: "from-amber-500/25 to-orange-600/15 border-amber-400/50 text-amber-300",
  },
];

export function HowToPlayButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  function stopVoice() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setActiveStep(null);
  }

  useEffect(() => {
    return () => stopVoice();
  }, []);

  function speakAllSteps() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      stopVoice();
      return;
    }

    window.speechSynthesis.cancel();
    setSpeaking(true);

    const speakIdx = (idx: number) => {
      if (idx >= GUIDE_STEPS.length) {
        setSpeaking(false);
        setActiveStep(null);
        return;
      }
      setActiveStep(idx);
      const utter = new SpeechSynthesisUtterance(GUIDE_STEPS[idx].speech);
      utter.lang = "id-ID";
      utter.rate = 1.02;
      utter.pitch = 1.05;
      utter.onend = () => speakIdx(idx + 1);
      utter.onerror = () => {
        setSpeaking(false);
        setActiveStep(null);
      };
      window.speechSynthesis.speak(utter);
    };

    speakIdx(0);
  }

  function handleOpen() {
    gameSfx.click(false);
    setOpen(true);
  }

  function handleClose() {
    stopVoice();
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={
          compact
            ? "px-2.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 text-[11px] font-extrabold flex items-center gap-1.5 hover:bg-cyan-500/25 transition"
            : "glass-card neon-border-cyan px-4 py-2.5 rounded-2xl text-xs font-black text-cyan-200 flex items-center justify-center gap-2 hover:scale-[1.02] transition"
        }
      >
        <BookOpen className="w-3.5 h-3.5 text-cyan-300" />
        <span>{compact ? "Panduan" : "Panduan Cara Main (Teks & Suara)"}</span>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              className="w-full max-w-md max-h-[88dvh] overflow-y-auto glass-card neon-border-cyan rounded-3xl p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-cyan-400">
                    Panduan Resmi SPMB SMKNUS
                  </p>
                  <h2 className="text-lg font-black text-white">Cara Main SMK Adventure</h2>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Tutup panduan"
                  className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Voice Narration Button */}
              <button
                type="button"
                onClick={speakAllSteps}
                className={`w-full py-3 px-4 rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition ${
                  speaking
                    ? "bg-rose-500/25 border-2 border-rose-400 text-rose-100"
                    : "game-btn-gold text-slate-950"
                }`}
              >
                {speaking ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    Hentikan Suara Pemandu
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    🔊 Dengarkan Panduan dengan Suara (Bahasa Indonesia)
                  </>
                )}
              </button>

              {/* 4 Clear Visual Steps */}
              <div className="flex flex-col gap-2.5">
                {GUIDE_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = activeStep === idx;
                  return (
                    <div
                      key={step.num}
                      className={`rounded-2xl p-3.5 border bg-gradient-to-br transition ${step.accent} ${
                        isActive ? "ring-2 ring-amber-300 scale-[1.01]" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-950/85 border border-white/15 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-white">
                            Langkah {step.num}: {step.title}
                          </p>
                          <p className="text-[11px] text-slate-200 mt-1 leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="game-btn-cyan w-full py-3 rounded-2xl text-slate-950 font-black text-xs"
              >
                Siap! Ayo Mulai Main! 🚀
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
