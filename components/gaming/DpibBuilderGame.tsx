"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Flame, Heart, ShieldCheck } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";

interface BuildStage {
  id: string;
  label: string;
  emoji: string;
  instruction: string;
  techNote: string;
}

const STAGES: BuildStage[] = [
  {
    id: "pondasi",
    label: "Pondasi Batu Kali & Sloof",
    emoji: "🪨",
    instruction: "Tahap 1/6: Buat pondasi batu kali & sloof beton bertulang di dalam tanah!",
    techNote: "Sloof mengikat kolom bawah dan menyalurkan beban bangunan merata ke pondasi.",
  },
  {
    id: "lantai1",
    label: "Kolom & Dinding Lantai 1",
    emoji: "🧱",
    instruction: "Tahap 2/6: Dirikan kolom struktur utama & dinding bata lantai 1 + carport!",
    techNote: "Kolom beton bertulang menopang beban lantai atas secara vertikal.",
  },
  {
    id: "lantai2",
    label: "Dak Beton & Dinding Lantai 2",
    emoji: "🏗️",
    instruction: "Tahap 3/6: Cor plat dak lantai 2 & bangun ruang kamar atas dengan teras balkon!",
    techNote: "Plat dak beton menjadi lantai tingkat 2 sekaligus pengaku struktur rumah.",
  },
  {
    id: "bukaan",
    label: "Pintu Kayu, Jendela & Balkon Kaca",
    emoji: "🪟",
    instruction: "Tahap 4/6: Pasang pintu utama, jendela kaca aluminium, dan railing balkon kaca!",
    techNote: "Bukaan jendela lebar memaksimalkan cahaya alami & sirkulasi udara silang.",
  },
  {
    id: "atap",
    label: "Rangka Baja Ringan & Atap Modern",
    emoji: "🏠",
    instruction: "Tahap 5/6: Pasang kuda-kuda baja ringan & atap miring modern anti-bocor!",
    techNote: "Kemiringan atap 30°–35° ideal untuk mengalirkan air hujan deras iklim tropis.",
  },
  {
    id: "finishing",
    label: "Fasad Kayu, Lampu & Taman Hijau",
    emoji: "🌿",
    instruction: "Tahap 6/6: Sentuhan akhir! Pasang kisi-kisi kayu fasad, lampu hangat, & taman!",
    techNote: "Finishing arsitektur memperindah estetika sekaligus melindungi dinding dari cuaca.",
  },
];

const PART_POOL = [
  { id: "atap", label: "Atap Baja Ringan", emoji: "🏠", sub: "Penutup Atas" },
  { id: "pondasi", label: "Pondasi & Sloof", emoji: "🪨", sub: "Struktur Bawah" },
  { id: "lantai2", label: "Dak & Lantai 2", emoji: "🏗️", sub: "Struktur Atas" },
  { id: "wrong-cat", label: "Cat Sebelum Dinding", emoji: "🎨", sub: "⚠️ Jebakan" },
  { id: "lantai1", label: "Kolom & Lantai 1", emoji: "🧱", sub: "Dinding Utama" },
  { id: "finishing", label: "Fasad & Taman", emoji: "🌿", sub: "Eksterior" },
  { id: "bukaan", label: "Pintu & Balkon Kaca", emoji: "🪟", sub: "Kusen & Kaca" },
  { id: "wrong-sofa", label: "Isi Sofa Sebelum Atap", emoji: "🛋️", sub: "⚠️ Jebakan" },
];

export function DpibBuilderGame({
  muted,
  onComplete,
}: {
  muted: boolean;
  onComplete: (correct: number, total: number) => void;
}) {
  const [stageIdx, setStageIdx] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(false);
  const [note, setNote] = useState<string>(STAGES[0].instruction);

  const has = (id: string) => placed.includes(id);
  const strengthPct = Math.round((placed.length / STAGES.length) * 100);

  const visibleParts = useMemo(() => PART_POOL, []);

  function handlePick(partId: string) {
    const expected = STAGES[stageIdx];
    if (!expected) return;

    if (partId === expected.id) {
      gameSfx.correct(muted);
      const nextPlaced = [...placed, partId];
      setPlaced(nextPlaced);
      setCombo((c) => c + 1);

      if (stageIdx + 1 >= STAGES.length) {
        setNote("🎉 SEMPURNA! Rumah Modern 2 Lantai karya Young Architect selesai 100%!");
        gameSfx.win(muted);
        setTimeout(() => {
          onComplete(Math.max(1, STAGES.length - mistakes), STAGES.length);
        }, 1400);
      } else {
        setStageIdx(stageIdx + 1);
        setNote(`✅ ${expected.techNote} ➔ ${STAGES[stageIdx + 1].instruction}`);
      }
    } else {
      gameSfx.wrong(muted);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setShake(true);
      const msg = partId.startsWith("wrong-")
        ? `🚫 Kesalahan Proyek! Tidak boleh dilakukan sebelum struktur siap. ${expected.instruction}`
        : `⚠️ Urutan konstruksi belum tepat! ${expected.instruction}`;
      setNote(msg);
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
        <span className="text-xs font-black text-cyan-200 flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-cyan-400" />
          STRUKTUR {strengthPct}%
        </span>
        <span className="text-xs font-black text-amber-300 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-400" />x{combo}
        </span>
      </div>

      {/* Realistic Modern 2-Story House Architectural Canvas */}
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-card neon-border-cyan rounded-3xl p-3.5"
      >
        <svg
          viewBox="0 0 380 250"
          className="w-full h-56 sm:h-64 rounded-2xl border border-cyan-400/35 overflow-hidden"
        >
          <defs>
            <linearGradient id="realSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="55%" stopColor="#1e3a5f" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="wallLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="glassWin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={has("finishing") ? "#fef08a" : "#7dd3fc"} />
              <stop offset="100%" stopColor={has("finishing") ? "#f59e0b" : "#0284c7"} />
            </linearGradient>
            <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="woodSlat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>

          {/* Realistic Evening Sky & Distant Hills */}
          <rect width="380" height="250" fill="url(#realSky)" />
          <circle cx="325" cy="42" r="18" fill="#fef08a" fillOpacity="0.85" />
          <path d="M 0 198 Q 95 170 195 194 T 380 185 L 380 250 L 0 250 Z" fill="#0f2922" />

          {/* Road & Paved Yard */}
          <rect x="0" y="205" width="380" height="45" fill="#1e293b" />
          <rect x="42" y="205" width="296" height="12" fill="#334155" />
          <rect x="230" y="217" width="88" height="33" fill="#475569" />

          {/* Ghost Blueprint Guides (disappear as parts are built) */}
          {!has("lantai1") && (
            <rect x="64" y="138" width="166" height="67" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeDasharray="5 4" />
          )}
          {!has("lantai2") && (
            <rect x="74" y="74" width="176" height="64" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeDasharray="5 4" />
          )}
          {!has("atap") && (
            <polygon points="56,74 162,24 270,74" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeDasharray="5 4" />
          )}

          {/* STAGE 1: PONDASI BATU KALI & SLOOF */}
          {has("pondasi") && (
            <motion.g initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <polygon points="52,222 62,203 314,203 324,222" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
              <rect x="58" y="198" width="258" height="9" rx="2" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.5" />
              {/* Stone foundation texture dots */}
              {[80, 115, 155, 195, 240, 285].map((x) => (
                <ellipse key={x} cx={x} cy="214" rx="10" ry="4" fill="#334155" />
              ))}
            </motion.g>
          )}

          {/* STAGE 2: KOLOM & DINDING LANTAI 1 + CARPORT */}
          {has("lantai1") && (
            <motion.g initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}>
              {/* Main Ground Floor Mass */}
              <rect x="64" y="136" width="166" height="63" fill="url(#wallLight)" stroke="#94a3b8" strokeWidth="1.5" />
              {/* Right Side Depth Shadow Wall */}
              <rect x="230" y="142" width="78" height="57" fill="url(#wallShade)" />
              {/* Carport Concrete Pillar & Canopy */}
              <rect x="230" y="138" width="84" height="7" fill="#334155" />
              <rect x="304" y="145" width="7" height="54" fill="#475569" />
              {/* Structural Columns */}
              <rect x="64" y="136" width="8" height="63" fill="#cbd5e1" />
              <rect x="222" y="136" width="8" height="63" fill="#94a3b8" />
            </motion.g>
          )}

          {/* STAGE 3: DAK BETON & DINDING LANTAI 2 */}
          {has("lantai2") && (
            <motion.g initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {/* Concrete Floor Slab (Dak) */}
              <rect x="56" y="130" width="258" height="9" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1" />
              {/* Second Floor Volume */}
              <rect x="74" y="72" width="156" height="58" fill="url(#wallLight)" stroke="#94a3b8" strokeWidth="1.5" />
              {/* Cantilever Right Bedroom Box */}
              <rect x="230" y="76" width="72" height="54" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
              <rect x="230" y="76" width="8" height="54" fill="#94a3b8" />
            </motion.g>
          )}

          {/* STAGE 4: PINTU KAYU, JENDELA ALUMINIUM & BALKON KACA */}
          {has("bukaan") && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {/* Main Wooden Front Door */}
              <rect x="128" y="150" width="32" height="49" rx="2" fill="url(#woodSlat)" stroke="#451a03" strokeWidth="2" />
              <line x1="154" y1="170" x2="154" y2="182" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
              {/* Ground Floor Large Living Room Window */}
              <rect x="78" y="150" width="40" height="36" rx="2" fill="url(#glassWin)" stroke="#1e293b" strokeWidth="3" />
              <line x1="98" y1="150" x2="98" y2="186" stroke="#1e293b" strokeWidth="2" />
              {/* Ground Floor Side Window */}
              <rect x="172" y="152" width="42" height="30" rx="2" fill="url(#glassWin)" stroke="#1e293b" strokeWidth="3" />
              {/* 2nd Floor Sliding Glass Door */}
              <rect x="88" y="84" width="66" height="46" rx="2" fill="url(#glassWin)" stroke="#1e293b" strokeWidth="3" />
              <line x1="121" y1="84" x2="121" y2="130" stroke="#1e293b" strokeWidth="2.5" />
              {/* 2nd Floor Corner Window */}
              <rect x="246" y="88" width="42" height="28" rx="2" fill="url(#glassWin)" stroke="#1e293b" strokeWidth="3" />
              {/* Glass Balcony Railing */}
              <rect x="64" y="112" width="166" height="18" fill="#38bdf8" fillOpacity="0.32" stroke="#e2e8f0" strokeWidth="2" />
            </motion.g>
          )}

          {/* STAGE 5: RANGKA BAJA RINGAN & ATAP MODERN */}
          {has("atap") && (
            <motion.g initial={{ y: -22, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {/* Main Modern Pitched Roof */}
              <polygon points="52,75 154,24 256,75" fill="url(#roofGrad)" stroke="#94a3b8" strokeWidth="2" />
              {/* Fascia / Lisplang */}
              <rect x="52" y="72" width="204" height="6" fill="#0f172a" />
              {/* Secondary Skillion Roof over Right Box */}
              <polygon points="222,76 312,62 316,78 222,78" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
            </motion.g>
          )}

          {/* STAGE 6: FINISHING FASAD KAYU, LAMPU & TAMAN HIJAU */}
          {has("finishing") && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {/* Vertical Wood Slat Facade Accent */}
              <rect x="172" y="76" width="44" height="54" fill="url(#woodSlat)" />
              {[178, 185, 192, 199, 206, 213].map((x) => (
                <line key={x} x1={x} y1="76" x2={x} y2="130" stroke="#451a03" strokeWidth="1.5" />
              ))}
              {/* Warm Architectural Downlights */}
              {[95, 144, 194, 268].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="138" r="3" fill="#fef08a" />
                  <polygon points={`${x - 3},141 ${x + 3},141 ${x + 12},162 ${x - 12},162`} fill="#fef08a" fillOpacity="0.22" />
                </g>
              ))}
              {/* Lush Garden & Trees */}
              <rect x="54" y="200" width="166" height="8" rx="4" fill="#15803d" />
              <circle cx="38" cy="182" r="18" fill="#16a34a" />
              <circle cx="48" cy="190" r="13" fill="#22c55e" />
              <rect x="36" y="196" width="5" height="16" fill="#78350f" />
              <circle cx="342" cy="184" r="17" fill="#15803d" />
              <rect x="340" y="196" width="5" height="16" fill="#78350f" />
              {/* Parked Car Silhouette in Carport */}
              <rect x="242" y="182" width="52" height="16" rx="5" fill="#0ea5e9" />
              <path d="M 250 182 L 258 171 L 282 171 L 290 182 Z" fill="#38bdf8" />
              <circle cx="254" cy="198" r="5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
              <circle cx="284" cy="198" r="5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
            </motion.g>
          )}
        </svg>

        <div className="mt-3 rounded-2xl bg-slate-950/90 border border-cyan-400/40 px-3.5 py-2.5 text-xs font-extrabold text-cyan-100 leading-relaxed flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>{note}</span>
        </div>
      </motion.div>

      {/* Construction Materials Grid (6 real stages + 2 traps) */}
      <div className="grid grid-cols-2 gap-2.5">
        {visibleParts.map((part) => {
          const used = has(part.id);
          const isTrap = part.id.startsWith("wrong-");
          return (
            <button
              key={part.id}
              type="button"
              disabled={used}
              onClick={() => handlePick(part.id)}
              className={`rounded-2xl p-3 border-b-4 text-left flex items-center gap-2.5 transition active:translate-y-1 ${
                used
                  ? "bg-emerald-950/50 border-emerald-800 text-emerald-300 opacity-50"
                  : isTrap
                    ? "bg-gradient-to-b from-slate-800 to-slate-900 border-slate-950 text-slate-100 hover:border-rose-400"
                    : "bg-gradient-to-b from-sky-600 to-blue-800 border-blue-950 text-white hover:brightness-110"
              }`}
            >
              <span className="text-2xl shrink-0">{part.emoji}</span>
              <div className="min-w-0">
                <p className="text-xs font-black leading-tight truncate">{part.label}</p>
                <p className="text-[10px] font-semibold text-white/80 truncate">
                  {used ? "Terpasang ✓" : part.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
