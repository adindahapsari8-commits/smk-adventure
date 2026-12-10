"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Flame, Gauge, Heart, Lightbulb, ShieldCheck, Zap } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";

const STAGES = [
  {
    id: "grounding",
    label: "1. Pasang Kabel Grounding (Kuning-Hijau)",
    short: "Grounding PE",
    note: "Kabel kuning-hijau wajib tertanam ke bumi agar arus bocor dibuang aman ke tanah!",
  },
  {
    id: "kwh",
    label: "2. Aktifkan KWh Meter PLN (220V)",
    short: "KWh PLN",
    note: "Sumber daya utama 220V masuk melalui KWh Meter PLN menuju Panel PHB.",
  },
  {
    id: "mcb-main",
    label: "3. Naikkan MCB Utama (Pengaman Korslet)",
    short: "MCB Utama",
    note: "MCB Utama otomatis trip jika terjadi korsleting atau kelebihan beban daya.",
  },
  {
    id: "elcb",
    label: "4. Aktifkan ELCB / RCCB (Anti-Setrum)",
    short: "ELCB 30mA",
    note: "ELCB memutus listrik dalam milidetik jika mendeteksi kebocoran arus ke tubuh manusia.",
  },
  {
    id: "saklar",
    label: "5. Nyalakan MCB Grup & Saklar Ruangan",
    short: "Saklar Lampu",
    note: "Listrik aman kini mengalir ke lampu plafon dan stopkontak ruangan!",
  },
  {
    id: "multimeter",
    label: "6. Uji Tegangan dengan Multimeter",
    short: "Cek 220V",
    note: "Pengukuran akhir memastikan tegangan stabil 220V AC dan instalasi siap dipakai!",
  },
];

const CONTROLS = [
  { id: "mcb-main", label: "MCB Utama", sub: "Pengaman Beban", emoji: "🔌", trap: false },
  { id: "grounding", label: "Kabel Grounding", sub: "Kuning-Hijau PE", emoji: "🌍", trap: false },
  { id: "elcb", label: "ELCB / RCCB", sub: "Anti-Sengatan", emoji: "🛡️", trap: false },
  { id: "trap-wet", label: "Pegang Kabel Basah", sub: "Cek Arus Manual", emoji: "💧", trap: true },
  { id: "kwh", label: "KWh Meter PLN", sub: "Sumber 220V", emoji: "⚡", trap: false },
  { id: "multimeter", label: "Uji Multimeter", sub: "Ukur Tegangan", emoji: "📟", trap: false },
  { id: "saklar", label: "Saklar & Grup", sub: "Nyalakan Ruangan", emoji: "💡", trap: false },
  { id: "trap-wire", label: "Bypass MCB Kawat", sub: "Langsung Sambung", emoji: "🔥", trap: true },
];

export function TitlCircuitGame({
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
  const [spark, setSpark] = useState(false);
  const [statusMsg, setStatusMsg] = useState(`⚡ ${STAGES[0].label}`);

  const isOn = (id: string) => done.includes(id);

  function handleAction(id: string) {
    if (id.startsWith("trap-")) {
      gameSfx.wrong(muted);
      setSpark(true);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setStatusMsg(
        id === "trap-wet"
          ? "🚨 BAHAYA K3! Air menghantarkan listrik — dilarang keras menyentuh instalasi dengan tangan basah!"
          : "🚨 BAHAYA KEBAKARAN! Mem-bypass MCB dengan kawat membuat korsleting tidak bisa diputus otomatis!"
      );
      setTimeout(() => setSpark(false), 500);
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
        setStatusMsg("🎉 INSTALASI 100% AMAN! Tegangan terukur 220.4V AC — Smart Home menyala sempurna!");
        gameSfx.win(muted);
        setTimeout(() => {
          onComplete(Math.max(1, STAGES.length - mistakes), STAGES.length);
        }, 1400);
      } else {
        setStep(step + 1);
        setStatusMsg(`✅ ${expected.note} ➔ ${STAGES[step + 1].label}`);
      }
    } else {
      gameSfx.wrong(muted);
      setSpark(true);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setStatusMsg(`⚠️ Urutan prosedur K3 belum tepat! Kerjakan: ${expected.label}`);
      setTimeout(() => setSpark(false), 450);
    }
  }

  const voltage = isOn("multimeter") ? "220.4 V" : isOn("kwh") ? "LIVE 220V" : "0.0 V";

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
        <span className="text-xs font-black text-amber-300 flex items-center gap-1">
          <Gauge className="w-4 h-4" />
          {voltage}
        </span>
        <span className="text-xs font-black text-cyan-300 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-400" />x{combo}
        </span>
      </div>

      {/* Realistic PHB Electrical Panel + Smart Room Visual */}
      <motion.div
        animate={spark ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        className="glass-card neon-border-amber rounded-3xl p-3.5"
      >
        <svg viewBox="0 0 380 230" className="w-full h-56 rounded-2xl bg-[#0a1024] border border-amber-400/35">
          {/* Left Side: Realistic Industrial PHB Box */}
          <rect x="14" y="16" width="192" height="162" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="2.5" />
          <text x="110" y="33" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="900">
            PANEL HUBUNG BAGI (PHB)
          </text>

          {/* KWh Digital Meter */}
          <rect x="24" y="44" width="66" height="46" rx="6" fill="#0f172a" stroke={isOn("kwh") ? "#fbbf24" : "#475569"} strokeWidth="2" />
          <rect x="30" y="52" width="54" height="18" rx="3" fill={isOn("kwh") ? "#14532d" : "#1e293b"} />
          <text x="57" y="64" textAnchor="middle" fill={isOn("kwh") ? "#4ade80" : "#64748b"} fontSize="8.5" fontWeight="900" fontFamily="monospace">
            {isOn("kwh") ? "220.4V" : "OFF"}
          </text>
          <text x="57" y="83" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontWeight="700">KWh PLN</text>

          {/* DIN Rail with MCB Utama & ELCB */}
          <rect x="102" y="44" width="94" height="62" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          {/* MCB Utama Switch */}
          <rect x="110" y="52" width="34" height="46" rx="4" fill="#334155" stroke={isOn("mcb-main") ? "#38bdf8" : "#64748b"} strokeWidth="1.5" />
          <rect x="118" y={isOn("mcb-main") ? "58" : "74"} width="18" height="14" rx="2" fill={isOn("mcb-main") ? "#22c55e" : "#ef4444"} />
          <text x="127" y="94" textAnchor="middle" fill="#e2e8f0" fontSize="7" fontWeight="900">MCB</text>

          {/* ELCB Switch */}
          <rect x="154" y="52" width="34" height="46" rx="4" fill="#334155" stroke={isOn("elcb") ? "#a855f7" : "#64748b"} strokeWidth="1.5" />
          <rect x="162" y={isOn("elcb") ? "58" : "74"} width="18" height="14" rx="2" fill={isOn("elcb") ? "#22c55e" : "#ef4444"} />
          <text x="171" y="94" textAnchor="middle" fill="#e2e8f0" fontSize="7" fontWeight="900">ELCB</text>

          {/* Live Wires inside PHB */}
          <path d="M 90 67 L 110 67" stroke={isOn("kwh") ? "#fbbf24" : "#334155"} strokeWidth="3" />
          <path d="M 144 67 L 154 67" stroke={isOn("mcb-main") ? "#38bdf8" : "#334155"} strokeWidth="3" />
          <path d="M 188 67 L 222 67" stroke={isOn("elcb") ? "#a855f7" : "#334155"} strokeWidth="3.5" />

          {/* Grounding Rod & Yellow-Green PE Cable */}
          <path
            d="M 57 90 L 57 195"
            stroke={isOn("grounding") ? "#eab308" : "#334155"}
            strokeWidth="4"
            strokeDasharray={isOn("grounding") ? "6 4" : "none"}
          />
          {isOn("grounding") && (
            <path d="M 57 90 L 57 195" stroke="#22c55e" strokeWidth="4" strokeDasharray="3 7" />
          )}
          <line x1="40" y1="196" x2="74" y2="196" stroke={isOn("grounding") ? "#4ade80" : "#475569"} strokeWidth="3" />
          <line x1="46" y1="203" x2="68" y2="203" stroke={isOn("grounding") ? "#4ade80" : "#475569"} strokeWidth="2.5" />
          <line x1="52" y1="210" x2="62" y2="210" stroke={isOn("grounding") ? "#4ade80" : "#475569"} strokeWidth="2" />
          <text x="115" y="205" fill={isOn("grounding") ? "#4ade80" : "#64748b"} fontSize="9" fontWeight="900">
            {isOn("grounding") ? "GROUNDING PE AKTIF ✓" : "GROUNDING BELUM TERPASANG"}
          </text>

          {/* Multimeter Tool Badge */}
          <rect x="102" y="118" width="94" height="48" rx="6" fill="#0f172a" stroke={isOn("multimeter") ? "#22d3ee" : "#334155"} strokeWidth="2" />
          <text x="149" y="135" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="800">MULTIMETER</text>
          <text x="149" y="155" textAnchor="middle" fill={isOn("multimeter") ? "#22d3ee" : "#475569"} fontSize="13" fontWeight="900" fontFamily="monospace">
            {isOn("multimeter") ? "220.4V OK" : "---"}
          </text>

          {/* Right Side: Realistic Room Cutaway with Ceiling Lamp & AC */}
          <rect x="222" y="16" width="144" height="162" rx="10" fill={isOn("saklar") ? "#1e293b" : "#0b1120"} stroke={isOn("saklar") ? "#fde047" : "#334155"} strokeWidth="2" />
          <text x="294" y="33" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="900">
            RUANG RUMAH PINTAR
          </text>

          {/* Ceiling Lamp with Light Cone */}
          <line x1="294" y1="40" x2="294" y2="62" stroke="#94a3b8" strokeWidth="2" />
          {isOn("saklar") && (
            <polygon points="282,76 306,76 346,168 242,168" fill="#fef08a" fillOpacity="0.22" />
          )}
          <circle cx="294" cy="70" r="11" fill={isOn("saklar") ? "#fde047" : "#334155"} stroke={isOn("saklar") ? "#ffffff" : "#475569"} strokeWidth="2" />

          {/* Wall Smart AC & Power Socket */}
          <rect x="240" y="96" width="56" height="18" rx="4" fill="#e2e8f0" />
          <circle cx="288" cy="105" r="2.5" fill={isOn("saklar") ? "#22c55e" : "#94a3b8"} />
          {/* Desk & Monitor */}
          <rect x="252" y="144" width="84" height="6" fill="#78350f" />
          <rect x="274" y="120" width="40" height="24" rx="2" fill={isOn("saklar") ? "#0ea5e9" : "#1e293b"} stroke="#94a3b8" strokeWidth="2" />
        </svg>

        <div
          className={`mt-3 rounded-2xl px-3.5 py-2.5 text-xs font-extrabold leading-relaxed flex items-start gap-2 border ${
            spark
              ? "bg-rose-500/20 border-rose-400 text-rose-100"
              : "bg-slate-950/90 border-amber-400/40 text-amber-100"
          }`}
        >
          {spark ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          )}
          <span>{statusMsg}</span>
        </div>
      </motion.div>

      {/* Interactive Panel Controls */}
      <div className="grid grid-cols-2 gap-2.5">
        {CONTROLS.map((ctrl) => {
          const active = isOn(ctrl.id);
          return (
            <button
              key={ctrl.id}
              type="button"
              disabled={active}
              onClick={() => handleAction(ctrl.id)}
              className={`rounded-2xl p-3 border-b-4 text-left flex items-center gap-2.5 transition active:translate-y-1 ${
                active
                  ? "bg-emerald-950/50 border-emerald-800 text-emerald-300 opacity-50"
                  : ctrl.trap
                    ? "bg-gradient-to-b from-rose-700 to-red-900 border-red-950 text-white"
                    : "bg-gradient-to-b from-amber-500 to-orange-600 border-orange-900 text-slate-950"
              }`}
            >
              <span className="text-2xl shrink-0">{ctrl.emoji}</span>
              <div className="min-w-0">
                <p className="text-xs font-black leading-tight truncate">{ctrl.label}</p>
                <p className={`text-[10px] font-bold truncate ${ctrl.trap || active ? "text-white/80" : "text-slate-900/80"}`}>
                  {active ? "Aktif ✓" : ctrl.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
