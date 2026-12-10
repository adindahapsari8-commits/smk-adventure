"use client";

import { DEMO_AVATARS } from "@/data/mockData";

export function AvatarChip({
  avatarId,
  size = "md",
}: {
  avatarId: string;
  size?: "sm" | "md" | "lg";
}) {
  const avatar = DEMO_AVATARS.find((a) => a.id === avatarId) ?? DEMO_AVATARS[0];
  const dims =
    size === "sm"
      ? "w-9 h-9 text-lg rounded-xl"
      : size === "lg"
        ? "w-16 h-16 text-3xl rounded-2xl"
        : "w-12 h-12 text-2xl rounded-2xl";

  return (
    <div
      className={`${dims} flex items-center justify-center shrink-0 border-2`}
      style={{
        background: `linear-gradient(135deg, ${avatar.accent}2e, rgba(15,23,42,0.92))`,
        borderColor: `${avatar.accent}88`,
        boxShadow: `0 0 16px ${avatar.accent}28`,
      }}
      title={avatar.name}
    >
      <span role="img" aria-label={avatar.name}>
        {avatar.emoji}
      </span>
    </div>
  );
}
