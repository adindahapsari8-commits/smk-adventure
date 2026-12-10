import { z } from "zod";
import { AVATAR_OPTIONS } from "@/types";

const avatarIds = AVATAR_OPTIONS.map((a) => a.id) as [string, ...string[]];

export const registerPlayerSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(2, "Nama panggilan minimal 2 karakter")
    .max(30, "Nama panggilan maksimal 30 karakter")
    .regex(/^[a-zA-Z0-9 _.-]+$/, "Gunakan huruf, angka, atau spasi saja"),
  avatar: z.enum(avatarIds).default("cyber-fox"),
});

export const submitAnswerSchema = z.object({
  questionId: z.string().min(1),
  answer: z.union([z.string(), z.array(z.string()), z.record(z.string(), z.string())]),
  idempotencyKey: z.string().min(8).max(120),
});

export const redeemRewardSchema = z.object({
  rewardId: z.string().min(1),
  idempotencyKey: z.string().min(8).max(120).optional(),
});

export const verifyClaimSchema = z.object({
  claimCode: z.string().trim().min(4).max(40),
});

export const staffLoginSchema = z.object({
  username: z.string().trim().min(2).max(50),
  password: z.string().min(4).max(100),
});

export const adminRewardSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(400),
  point_cost: z.number().int().min(0).max(10000),
  stock: z.number().int().min(0).max(100000),
  spin_weight: z.number().int().min(0).max(1000).default(10),
  reward_type: z.enum(["redeem", "spin", "both"]).default("both"),
  is_active: z.number().int().min(0).max(1).default(1),
});

export const adminGameConfigSchema = z.object({
  xpPerCorrect: z.number().int().min(1).max(500),
  pointsPerCorrect: z.number().int().min(1).max(500),
  leaderboardLocked: z.boolean(),
  eventDate: z.string().min(2).max(60),
  eventTitle: z.string().min(2).max(100),
});

export const adminQuestionSchema = z.object({
  game_id: z.string().min(1),
  question_text: z.string().trim().min(5).max(500),
  options: z.array(z.string().trim().min(1)).min(2).max(6),
  correct_answer: z.string().trim().min(1),
  explanation: z.string().trim().max(500).default(""),
  difficulty: z.enum(["easy", "normal", "hard"]).default("normal"),
});
