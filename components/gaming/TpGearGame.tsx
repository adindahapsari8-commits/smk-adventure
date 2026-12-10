"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Cog, Flame, Heart, ShieldCheck } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";

const STAGES = [
  {
    id: "apd",
    label: "1. Pakai Kacamata Safety & Baju Bengkel (APD)",
    note: "K3 Bengkel: Mata wajib terlindungi dari serpihan logam panas (geram)!",
  },
  {
    id: "chuck",
    label: "2. Cekam Poros Baja di Chuck 3 Rahang",
    note: "Benda kerja silindris harus terjepit kuat & senter pada Chuck mesin bubut.",
  },
  {
    id: "gearbox",
    label: "3. Atur Roda Gigi Gearbox (800 RPM)",
    note: "Pengaturan kecepatan putar (RPM) disesuaikan dengan bahan baja & diameter poros.",
  },
  {
    id: "pahat",
    label: "4. Pasang Pahat Bubut HSS di Tool Post",
    note: "Ujung pahat disetel tepat setinggi senter benda kerja agar hasil sayatan halus.",
  },
  {
    id: "bubut",
    label: "5. Jalankan Penyayatan Bubut CNC",
    note: "Spindle berputar presisi menyayat poros baja menjadi diameter target!",
  },
  {
    id: "mikrometer",
    label: "6. Matikan Mesin & Ukur Mikrometer (25.00 mm)",
    note: "Pengukuran presisi 0,01 mm wajib dilakukan saat mesin sudah berhenti total!",
  },
];

const ACTIONS = [
  { id: "chuck", label: "Cekam di Chuck", sub: "Jepit Poros Baja", emoji: "🔩", trap: false },
  { id: "apd", label: "Pakai APD Lengkap", sub: "Kacamata Safety", emoji: "🥽", trap: false },
  { id: "pahat", label: "Pasang Pahat HSS", sub: "Setel Tool Post", emoji: "🔪", trap: false },
  { id: "trap-glove", label: "Sarung Tangan Longgar", sub: "Dekat Chuck Berputar", emoji: "🧤", trap: true },
  { id: "gearbox", label: "Setel Gearbox RPM", sub: "Roda Gigi 800 RPM", emoji: "⚙️", trap: false },
  { id: "mikrometer", label: "Ukur Mikrometer", sub: "Cek Presisi 0.01mm", emoji: "📏", trap: false },
  { id: "bubut", label: "Mulai Membubut", sub: "Putar Spindle CNC", emoji: "⚡", trap: false },
  { id: "trap-measure", label: "Ukur Saat Berputar", sub: "Cek Langsung", emoji: "⚠️", trap: true },
];

export function TpGearGame({
  muted,
  onComplete,
}: {
  muted: boolean;
  onComplete: (correct: number, total: number) => void;
}) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState(`⚙️ ${STAGES[0].label}`);

  const has = (id: string) => done.includes(id);
  const spinning = has("bubut") && !has("mikrometer");
  const measured = has("mikrometer");

  function handleSelect(id: string) {
    if (id.startsWith("trap-")) {
      gameSfx.wrong(muted);
      setShake(true);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setMsg(
        id === "trap-glove"
          ? "🚨 BAHAYA BENGKEL! Sarung tangan kain longgar bisa terlilit chuck yang berputar kencang!"
          : "🚨 BAHAYA K3! Dilarang mengukur benda kerja saat mesin bubut masih berputar — matikan dulu!"
      );
      setTimeout(() => setShake(false), 500);
      return;
    }

    const expected = STAGES[step];
    if (!expected) return;

    if (id === expected.id) {
      gameSfx.correct(muted);
      const next = [...done, id];
      setDone(next);
      setCombo((c) => c + 1);

      if (step + 1 >= STAGES.length) {
        setMsg("🏆 PRESISI 25.00 mm! Poros baja hasil bubut CNC lulus Quality Control!");
        gameSfx.win(muted);
        setTimeout(() => {
          onComplete(Math.max(1, STAGES.length - mistakes), STAGES.length);
        }, 1400);
      } else {
        setStep(step + 1);
        setMsg(`✅ ${expected.note} ➔ ${STAGES[step + 1].label}`);
      }
    } else {
      gameSfx.wrong(muted);
      setShake(true);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setMsg(`⚠️ Urutan SOP bengkel belum tepat! Lakukan: ${expected.label}`);
      setTimeout(() => setShake(false), 450);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* HUD */}
      <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < hearts ? "text-rose-400 fill-rose-400" : "text-slate-700"}`}
            />
          ))}
        </div>
        <span className="text-xs font-black text-violet-200 flex items-center gap-1">
          <Cog className={`w-4 h-4 text-violet-400 ${spinning ? "animate-spin" : ""}`} />
          {measured ? "Ø 25.00 mm OK" : spinning ? "800 RPM ACTIVE" : "MESIN BUBUT CNC"}
        </span>
        <span className="text-xs font-black text-amber-300 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-400" />x{combo}
        </span>
      </div>

      {/* Realistic CNC Lathe Machine Canvas */}
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        className="glass-card neon-border-violet rounded-3xl p-3.5"
      >
        <svg viewBox="0 0 380 225" className="w-full h-56 rounded-2xl bg-[#0c0a1d] border border-violet-400/35">
          {/* Workshop Machine Bed */}
          <rect x="16" y="168" width="348" height="24" rx="4" fill="#334155" stroke="#64748b" strokeWidth="2" />
          <rect x="26" y="192" width="54" height="22" fill="#1e293b" />
          <rect x="300" y="192" width="54" height="22" fill="#1e293b" />

          {/* Headstock & Gearbox Housing */}
          <rect x="20" y="54" width="102" height="114" rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <text x="71" y="72" textAnchor="middle" fill="#e2e8f0" fontSize="8.5" fontWeight="900">
            HEADSTOCK CNC
          </text>

          {/* Animated Gearbox Gears inside Window */}
          <rect x="30" y="80" width="82" height="52" rx="6" fill="#0f172a" stroke={has("gearbox") ? "#a855f7" : "#475569"} strokeWidth="2" />
          <motion.g
            style={{ originX: "56px", originY: "106px" }}
            animate={spinning ? { rotate: 360 } : {}}
            transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
          >
            <circle cx="56" cy="106" r="16" fill="none" stroke={has("gearbox") ? "#fbbf24" : "#475569"} strokeWidth="5" strokeDasharray="6 4" />
            <circle cx="56" cy="106" r="6" fill={has("gearbox") ? "#fbbf24" : "#475569"} />
          </motion.g>
          <motion.g
            style={{ originX: "88px", originY: "106px" }}
            animate={spinning ? { rotate: -360 } : {}}
            transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
          >
            <circle cx="88" cy="106" r="11" fill="none" stroke={has("gearbox") ? "#38bdf8" : "#475569"} strokeWidth="4" strokeDasharray="5 3" />
            <circle cx="88" cy="106" r="4" fill={has("gearbox") ? "#38bdf8" : "#475569"} />
          </motion.g>

          {/* Status Indicator Panel */}
          <rect x="30" y="140" width="82" height="18" rx="4" fill="#020617" />
          <circle cx="42" cy="149" r="4" fill={has("apd") ? "#22c55e" : "#ef4444"} />
          <text x="52" y="152" fill={has("apd") ? "#4ade80" : "#f87171"} fontSize="8" fontWeight="900">
            {has("apd") ? "APD AMAN" : "APD OFF"}
          </text>

          {/* 3-Jaw Chuck */}
          <rect x="122" y="76" width="26" height="62" rx="3" fill="#64748b" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="148" y="84" width="12" height="12" fill="#94a3b8" />
          <rect x="148" y="118" width="12" height="12" fill="#94a3b8" />

          {/* Steel Workpiece (Poros Baja) */}
          {has("chuck") && (
            <motion.g initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
              <rect
                x="156"
                y={has("bubut") ? "97" : "92"}
                width="124"
                height={has("bubut") ? "20" : "30"}
                rx="2"
                fill={has("bubut") ? "#e2e8f0" : "#94a3b8"}
                stroke="#f8fafc"
                strokeWidth="1.5"
              />
              {/* Metallic sheen line */}
              <line x1="160" y1="103" x2="276" y2="103" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2" />
            </motion.g>
          )}

          {/* Tool Post & HSS Cutting Bit */}
          {has("pahat") && (
            <motion.g initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <rect x="208" y="136" width="44" height="32" rx="4" fill="#475569" stroke="#cbd5e1" strokeWidth="1.5" />
              <polygon points="222,136 232,116 238,136" fill="#f59e0b" stroke="#fde047" strokeWidth="1.5" />
            </motion.g>
          )}

          {/* Sparks during Cutting */}
          {spinning && (
            <motion.g animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.25, 0.9] }} transition={{ repeat: Infinity, duration: 0.4 }}>
              <circle cx="232" cy="116" r="7" fill="#fde047" />
              <line x1="232" y1="116" x2="252" y2="100" stroke="#fb923c" strokeWidth="2.5" />
              <line x1="232" y1="116" x2="248" y2="132" stroke="#fde047" strokeWidth="2" />
              <line x1="232" y1="116" x2="214" y2="96" stroke="#fbbf24" strokeWidth="2" />
            </motion.g>
          )}

          {/* Tailstock (Kepala Lepas) */}
          <rect x="304" y="88" width="54" height="80" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          <polygon points="280,107 304,98 304,116" fill="#94a3b8" />

          {/* Digital Micrometer Readout Overlay */}
          <rect x="228" y="18" width="134" height="38" rx="8" fill="#020617" stroke={measured ? "#22c55e" : "#38bdf8"} strokeWidth="2" />
          <text x="295" y="32" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontWeight="800">
            MIKROMETER DIGITAL (0.01mm)
          </text>
          <text x="295" y="49" textAnchor="middle" fill={measured ? "#4ade80" : "#38bdf8"} fontSize="13" fontWeight="900" fontFamily="monospace">
            {measured ? "25.00 mm ✓" : has("bubut") ? "25.00 mm" : has("chuck") ? "28.50 mm" : "00.00 mm"}
          </text>
        </svg>

        <div
          className={`mt-3 rounded-2xl px-3.5 py-2.5 text-xs font-extrabold leading-relaxed flex items-start gap-2 border ${
            shake
              ? "bg-rose-500/20 border-rose-400 text-rose-100"
              : "bg-slate-950/90 border-violet-400/40 text-violet-100"
          }`}
        >
          {shake ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
          )}
          <span>{msg}</span>
        </div>
      </motion.div>

      {/* Workshop Action Controls */}
      <div className="grid grid-cols-2 gap-2.5">
        {ACTIONS.map((act) => {
          const active = has(act.id);
          return (
            <button
              key={act.id}
              type="button"
              disabled={active}
              onClick={() => handleSelect(act.id)}
              className={`rounded-2xl p-3 border-b-4 text-left flex items-center gap-2.5 transition active:translate-y-1 ${
                active
                  ? "bg-emerald-950/50 border-emerald-800 text-emerald-300 opacity-50"
                  : act.trap
                    ? "bg-gradient-to-b from-rose-700 to-red-900 border-red-950 text-white"
                    : "bg-gradient-to-b from-violet-600 to-purple-800 border-purple-950 text-white"
              }`}
            >
              <span className="text-2xl shrink-0">{act.emoji}</span>
              <div className="min-w-0">
                <p className="text-xs font-black leading-tight truncate">{act.label}</p>
                <p className="text-[10px] font-semibold text-white/80 truncate">
                  {active ? "Selesai ✓" : act.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
