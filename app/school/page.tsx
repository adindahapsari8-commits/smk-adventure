"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Building2,
  CheckCircle2,
  GraduationCap,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { BottomNav } from "@/components/layout/BottomNav";
import type { SchoolProfile } from "@/types";

export default function SchoolProfilePage() {
  const [profile, setProfile] = useState<SchoolProfile | null>(null);

  useEffect(() => {
    fetch("/api/v1/school")
      .then((r) => r.json())
      .then((d) => setProfile((d as { profile: SchoolProfile }).profile))
      .catch(() => {});
  }, []);

  if (!profile) {
    return (
      <main className="min-h-dvh flex items-center justify-center text-cyan-300 text-sm font-semibold">
        Memuat profil sekolah...
      </main>
    );
  }

  return (
    <div className="min-h-dvh pb-24">
      <main className="mx-auto max-w-md px-4 pt-5 flex flex-col gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/90 hover:border-cyan-400/60 text-xs font-extrabold text-slate-100 hover:text-cyan-300 w-fit transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          Kembali ke Beranda
        </Link>

        <section className="glass-card neon-border-cyan rounded-3xl p-5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-500/15 px-2.5 py-1 rounded-full mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            Profil Resmi Sekolah
          </span>
          <h1 className="text-2xl font-black text-white">{profile.schoolName}</h1>
          <p className="text-xs text-cyan-200 font-semibold mt-1">{profile.tagline}</p>
          <p className="text-xs text-slate-300 mt-3 leading-relaxed">{profile.vision}</p>
        </section>

        <section className="glass-card rounded-2xl p-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-purple-300 mb-2.5 flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            Fasilitas Unggulan
          </h2>
          <ul className="space-y-2">
            {profile.facilities.map((f) => (
              <li key={f} className="text-xs text-slate-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass-card rounded-2xl p-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-2.5 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            Prestasi &amp; Kemitraan Industri
          </h2>
          <ul className="space-y-2">
            {profile.achievements.map((a) => (
              <li key={a} className="text-xs text-slate-200 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass-card neon-border-amber rounded-2xl p-4">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-2">
            Informasi PPDB
          </h2>
          <p className="text-xs font-bold text-white mb-2">{profile.ppdbInfo.period}</p>
          <ul className="space-y-1.5 mb-3">
            {profile.ppdbInfo.requirements.map((req) => (
              <li key={req} className="text-xs text-slate-300">
                • {req}
              </li>
            ))}
          </ul>
          <p className="text-xs text-amber-200 bg-amber-500/15 border border-amber-400/30 rounded-xl p-3">
            {profile.ppdbInfo.contactNote}
          </p>
        </section>

        <section className="glass-card rounded-2xl p-4 text-xs text-slate-300 space-y-2">
          <p className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>{profile.address}</span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {profile.phone} • WA: {profile.whatsapp}
            </span>
          </p>
          <div className="pt-2">
            <Link
              href="/adventure"
              className="block w-full text-center py-3 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs"
            >
              Kembali Bermain SMK Adventure
            </Link>
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
}
