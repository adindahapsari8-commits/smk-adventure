"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Heart, LayoutGrid, ShieldCheck } from "lucide-react";
import { gameSfx } from "@/lib/audio/sfx";

interface RoomSlot {
  id: string;
  zoneLabel: string;
  expectedRoomId: string;
  hint: string;
}

const SLOTS: RoomSlot[] = [
  { id: "front", zoneLabel: "ZONA DEPAN (Dekat Pintu Masuk)", expectedRoomId: "tamu", hint: "Area publik di depan cocok untuk menyambut tamu!" },
  { id: "middle", zoneLabel: "ZONA TENGAH (Pusat Rumah)", expectedRoomId: "keluarga", hint: "Area tengah menghubungkan semua ruang untuk kumpul keluarga!" },
  { id: "side", zoneLabel: "ZONA SAMPING (Area Tenang/Privat)", expectedRoomId: "kamar", hint: "Area tenang jauh dari pintu depan cocok untuk istirahat!" },
  { id: "back", zoneLabel: "ZONA BELAKANG (Area Servis & Sirkulasi)", expectedRoomId: "dapur", hint: "Area belakang dekat taman memudahkan sirkulasi asap & air!" },
];

const ROOM_CARDS = [
  { id: "dapur", label: "Dapur & Makan", emoji: "🍳", color: "from-amber-500 to-orange-600 border-orange-900" },
  { id: "tamu", label: "Ruang Tamu", emoji: "🛋️", color: "from-cyan-500 to-blue-600 border-blue-900" },
  { id: "kamar", label: "Kamar Tidur", emoji: "🛏️", color: "from-violet-500 to-purple-700 border-purple-950" },
  { id: "keluarga", label: "Ruang Keluarga", emoji: "📺", color: "from-emerald-500 to-teal-600 border-teal-900" },
];

export function DpibFloorplanGame({
  muted,
  onComplete,
}: {
  muted: boolean;
  onComplete: (correct: number, total: number) => void;
}) {
  const [activeSlotId, setActiveSlotId] = useState<string>("front");
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shake, setShake] = useState(false);
  const [msg, setMsg] = useState("📐 Ketuk zona denah lalu pilih ruangan yang paling tepat!");

  const placedRooms = Object.values(placed);

  function placeRoom(roomId: string) {
    const slot = SLOTS.find((s) => s.id === activeSlotId);
    if (!slot || placed[slot.id]) return;

    if (roomId === slot.expectedRoomId) {
      gameSfx.correct(muted);
      const nextPlaced = { ...placed, [slot.id]: roomId };
      setPlaced(nextPlaced);
      setCombo((c) => c + 1);

      const nextOpen = SLOTS.find((s) => !nextPlaced[s.id]);
      if (!nextOpen) {
        setMsg("🎉 DENAH SEMPURNA! Zonasi arsitektur rumahmu nyaman & mengalir ideal!");
        gameSfx.win(muted);
        setTimeout(() => {
          onComplete(Math.max(1, SLOTS.length - mistakes), SLOTS.length);
        }, 1300);
      } else {
        setActiveSlotId(nextOpen.id);
        setMsg(`✅ Tepat! Sekarang isi: ${nextOpen.zoneLabel}`);
      }
    } else {
      gameSfx.wrong(muted);
      setShake(true);
      setCombo(0);
      setMistakes((m) => m + 1);
      setHearts((h) => Math.max(1, h - 1));
      setMsg(`⚠️ Kurang cocok di zona ini! Tip Arsitek: ${slot.hint}`);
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
          <LayoutGrid className="w-4 h-4 text-cyan-400" />
          DENAH RUMAH {placedRooms.length}/4
        </span>
        <span className="text-xs font-black text-amber-300 flex items-center gap-1">
          <Flame className="w-4 h-4 text-orange-400" />x{combo}
        </span>
      </div>

      {/* Interactive Top-Down Architectural Floorplan */}
      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        className="glass-card neon-border-cyan rounded-3xl p-4"
      >
        <div className="text-[10px] font-black uppercase tracking-widest text-emerald-300 text-center mb-2">
          🌳 TAMAN BELAKANG &amp; SIRKULASI UDARA 🌳
        </div>

        <div className="grid grid-cols-2 gap-2.5 bg-[#061329] p-3 rounded-2xl border-2 border-cyan-400/50">
          {/* Back: Dapur */}
          <button
            type="button"
            onClick={() => !placed.back && setActiveSlotId("back")}
            className={`col-span-2 rounded-xl p-3.5 border-2 border-dashed text-center transition ${
              placed.back
                ? "bg-amber-500/20 border-amber-400 text-white"
                : activeSlotId === "back"
                  ? "bg-cyan-500/20 border-cyan-300 animate-pulse text-cyan-100"
                  : "bg-slate-900/70 border-slate-700 text-slate-400"
            }`}
          >
            <p className="text-xs font-black">
              {placed.back ? "🍳 Dapur & Ruang Makan ✓" : "ZONA BELAKANG (Ketuk untuk isi)"}
            </p>
          </button>

          {/* Side: Kamar Tidur */}
          <button
            type="button"
            onClick={() => !placed.side && setActiveSlotId("side")}
            className={`rounded-xl p-4 border-2 border-dashed text-center transition ${
              placed.side
                ? "bg-violet-500/20 border-violet-400 text-white"
                : activeSlotId === "side"
                  ? "bg-cyan-500/20 border-cyan-300 animate-pulse text-cyan-100"
                  : "bg-slate-900/70 border-slate-700 text-slate-400"
            }`}
          >
            <p className="text-xs font-black">
              {placed.side ? "🛏️ Kamar Tidur ✓" : "ZONA SAMPING (Privat)"}
            </p>
          </button>

          {/* Middle: Ruang Keluarga */}
          <button
            type="button"
            onClick={() => !placed.middle && setActiveSlotId("middle")}
            className={`rounded-xl p-4 border-2 border-dashed text-center transition ${
              placed.middle
                ? "bg-emerald-500/20 border-emerald-400 text-white"
                : activeSlotId === "middle"
                  ? "bg-cyan-500/20 border-cyan-300 animate-pulse text-cyan-100"
                  : "bg-slate-900/70 border-slate-700 text-slate-400"
            }`}
          >
            <p className="text-xs font-black">
              {placed.middle ? "📺 Ruang Keluarga ✓" : "ZONA TENGAH (Pusat)"}
            </p>
          </button>

          {/* Front: Ruang Tamu */}
          <button
            type="button"
            onClick={() => !placed.front && setActiveSlotId("front")}
            className={`col-span-2 rounded-xl p-3.5 border-2 border-dashed text-center transition ${
              placed.front
                ? "bg-cyan-500/20 border-cyan-400 text-white"
                : activeSlotId === "front"
                  ? "bg-cyan-500/20 border-cyan-300 animate-pulse text-cyan-100"
                  : "bg-slate-900/70 border-slate-700 text-slate-400"
            }`}
          >
            <p className="text-xs font-black">
              {placed.front ? "🛋️ Teras & Ruang Tamu ✓" : "ZONA DEPAN (Dekat Pintu Masuk)"}
            </p>
          </button>
        </div>

        <div className="text-[10px] font-black uppercase tracking-widest text-cyan-300 text-center mt-2">
          🚪 PINTU MASUK UTAMA &amp; JALAN DEPAN 🚪
        </div>

        <div className="mt-3 rounded-2xl bg-slate-950/90 border border-cyan-400/40 px-3.5 py-2.5 text-xs font-extrabold text-cyan-100 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>{msg}</span>
        </div>
      </motion.div>

      {/* Room Picker Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        {ROOM_CARDS.map((room) => {
          const used = placedRooms.includes(room.id);
          return (
            <button
              key={room.id}
              type="button"
              disabled={used}
              onClick={() => placeRoom(room.id)}
              className={`rounded-2xl p-3.5 border-b-4 bg-gradient-to-b ${room.color} text-white font-black text-xs flex items-center gap-2.5 shadow-lg active:translate-y-1 transition disabled:opacity-30`}
            >
              <span className="text-2xl">{room.emoji}</span>
              <span>{room.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
