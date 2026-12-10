export type GameType = "quiz" | "picture_guess" | "puzzle" | "matching";
export type Difficulty = "easy" | "normal" | "hard";
export type StaffRole = "ADMIN" | "OPERATOR";

export interface Player {
  id: string;
  nickname: string;
  avatar: string;
  total_xp: number;
  total_points: number;
  level: number;
  spin_tickets: number;
  created_at: string;
}

export interface Department {
  id: string;
  code: string;
  slug: string;
  name: string;
  world_name: string;
  accent_color: string;
  description: string;
  image_url: string | null;
  is_active: number;
}

export interface Game {
  id: string;
  department_id: string;
  title: string;
  game_type: GameType;
  description: string;
  difficulty: Difficulty;
  xp_reward: number;
  point_reward: number;
  is_active: number;
  completed?: boolean;
  best_score?: number;
}

export interface PublicQuestion {
  id: string;
  game_id: string;
  question_text: string;
  image_url: string | null;
  options: unknown;
  difficulty: string;
  sort_order: number;
}

export interface MissionWithProgress {
  id: string;
  code: string;
  title: string;
  description: string;
  mission_type: string;
  target_value: number;
  xp_reward: number;
  point_reward: number;
  grants_spin: number;
  progress: number;
  completed_at: string | null;
  claimed_at: string | null;
}

export interface AchievementWithStatus {
  id: string;
  code: string;
  name: string;
  description: string;
  icon_url: string;
  condition_type: string;
  condition_value: number;
  earned_at: string | null;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  point_cost: number;
  stock: number;
  spin_weight: number;
  reward_type: "redeem" | "spin" | "both";
  is_active: number;
}

export interface RewardClaim {
  id: string;
  player_id: string;
  reward_id: string;
  reward_name?: string;
  player_nickname?: string;
  source_type: "redeem" | "spin";
  claim_code: string;
  status: "pending" | "claimed" | "cancelled";
  verified_by: string | null;
  created_at: string;
  claimed_at: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  nickname: string;
  avatar: string;
  total_xp: number;
  level: number;
  badge_count: number;
  created_at: string;
}

export interface SchoolProfile {
  schoolName: string;
  tagline: string;
  npsn: string;
  address: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  website: string;
  vision: string;
  missions: string[];
  facilities: string[];
  achievements: string[];
  ppdbInfo: {
    period: string;
    requirements: string[];
    contactNote: string;
  };
}

export interface GameConfig {
  xpPerCorrect: number;
  pointsPerCorrect: number;
  leaderboardLocked: boolean;
  eventDate: string;
  eventTitle: string;
}

export const AVATAR_OPTIONS = [
  { id: "cyber-fox", name: "Cyber Fox", emoji: "🦊", color: "#06b6d4" },
  { id: "neon-bot", name: "Neon Bot", emoji: "🤖", color: "#a855f7" },
  { id: "volt-cat", name: "Volt Cat", emoji: "⚡", color: "#f59e0b" },
  { id: "astro-owl", name: "Astro Owl", emoji: "🦉", color: "#3b82f6" },
  { id: "mecha-lion", name: "Mecha Lion", emoji: "🦁", color: "#ec4899" },
  { id: "pixel-dragon", name: "Pixel Dragon", emoji: "🐉", color: "#10b981" },
  { id: "turbo-eagle", name: "Turbo Eagle", emoji: "🦅", color: "#f97316" },
  { id: "quantum-panda", name: "Quantum Panda", emoji: "🐼", color: "#8b5cf6" },
] as const;

export function calculateLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

export function xpProgressInLevel(xp: number): { current: number; needed: number; percent: number } {
  const current = xp % 100;
  return { current, needed: 100, percent: Math.min(100, Math.round((current / 100) * 100)) };
}
