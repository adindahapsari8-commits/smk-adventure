"use client";

import { AVATAR_OPTIONS } from "@/types";

export function AvatarBadge({
  avatarId,
  size = "md",
}: {
  avatarId: string;
  size?: "sm" | "md" | "lg";
}) {
  const found = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const dims =
    size === "sm"
      ? "w-9 h-9 text-lg"
      : size === "lg"
        ? "w-16 h-16 text-3xl"
        : "w-12 h-12 text-2xl";

  return (
    <div
      className={`${dims} rounded-2xl flex items-center justify-center shrink-0 border-2 shadow-lg`}
      style={{
        background: `linear-gradient(135deg, ${found.color}33, #0f172a)`,
        borderColor: `${found.color}99`,
        boxShadow: `0 0 18px ${found.color}33`,
      }}
      aria-label={found.name}
    >
      <span role="img" aria-hidden="true">
        {found.emoji}
      </span>
    </div>
  );
}

export function TechnicalDiagram({ code }: { code: string }) {
  const key = code.replace(/^svg:/, "");

  return (
    <div className="w-full rounded-2xl bg-slate-950/90 border border-cyan-500/30 p-4 flex items-center justify-center">
      {key === "door-swing" && (
        <svg viewBox="0 0 200 140" className="w-48 h-32">
          <line x1="20" y1="115" x2="70" y2="115" stroke="#94a3b8" strokeWidth="8" />
          <line x1="140" y1="115" x2="180" y2="115" stroke="#94a3b8" strokeWidth="8" />
          <line x1="70" y1="115" x2="70" y2="45" stroke="#22d3ee" strokeWidth="5" />
          <path d="M 70 45 A 70 70 0 0 1 140 115" fill="none" stroke="#22d3ee" strokeWidth="3" strokeDasharray="6 4" />
        </svg>
      )}
      {key === "gable-roof" && (
        <svg viewBox="0 0 200 140" className="w-48 h-32">
          <polygon points="30,80 100,22 170,80" fill="#06b6d422" stroke="#22d3ee" strokeWidth="4" />
          <rect x="44" y="80" width="112" height="44" fill="#1e293b" stroke="#94a3b8" strokeWidth="3" />
          <rect x="86" y="96" width="28" height="28" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      )}
      {key === "north-arrow" && (
        <svg viewBox="0 0 200 140" className="w-48 h-32">
          <circle cx="100" cy="76" r="42" fill="none" stroke="#334155" strokeWidth="3" />
          <polygon points="100,24 118,86 100,74 82,86" fill="#22d3ee" />
          <text x="100" y="18" textAnchor="middle" fill="#f8fafc" fontSize="16" fontWeight="bold">U / N</text>
        </svg>
      )}
      {key === "vernier-caliper" && (
        <svg viewBox="0 0 240 120" className="w-56 h-28">
          <rect x="20" y="45" width="200" height="18" rx="3" fill="#334155" stroke="#a855f7" strokeWidth="2.5" />
          <path d="M 30 63 L 30 102 L 44 92 L 44 63 Z" fill="#c084fc" />
          <path d="M 86 63 L 86 102 L 72 92 L 72 63 Z" fill="#22d3ee" />
          <path d="M 30 45 L 30 20 L 42 30 L 42 45 Z" fill="#c084fc" />
          <path d="M 86 45 L 86 20 L 74 30 L 74 45 Z" fill="#22d3ee" />
          <rect x="64" y="42" width="44" height="24" rx="2" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
          {[115, 130, 145, 160, 175, 190, 205].map((x) => (
            <line key={x} x1={x} y1="45" x2={x} y2="54" stroke="#e2e8f0" strokeWidth="1.5" />
          ))}
        </svg>
      )}
      {key === "spur-gear" && (
        <svg viewBox="0 0 160 160" className="w-36 h-36">
          <circle cx="80" cy="80" r="44" fill="#a855f722" stroke="#c084fc" strokeWidth="10" strokeDasharray="14 9" />
          <circle cx="80" cy="80" r="32" fill="#0f172a" stroke="#22d3ee" strokeWidth="4" />
          <circle cx="80" cy="80" r="12" fill="#c084fc" />
        </svg>
      )}
      {key === "safety-goggles" && (
        <svg viewBox="0 0 220 120" className="w-52 h-28">
          <rect x="24" y="34" width="76" height="52" rx="16" fill="#06b6d422" stroke="#22d3ee" strokeWidth="4" />
          <rect x="120" y="34" width="76" height="52" rx="16" fill="#06b6d422" stroke="#22d3ee" strokeWidth="4" />
          <path d="M 100 54 Q 110 44 120 54" fill="none" stroke="#f59e0b" strokeWidth="5" />
          <line x1="12" y1="56" x2="24" y2="56" stroke="#f59e0b" strokeWidth="5" />
          <line x1="196" y1="56" x2="208" y2="56" stroke="#f59e0b" strokeWidth="5" />
        </svg>
      )}
    </div>
  );
}
