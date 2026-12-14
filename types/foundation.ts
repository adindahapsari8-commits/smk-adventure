export type WorldSlug = "dpib" | "titl" | "tp";

export interface DemoAvatar {
  id: string;
  name: string;
  emoji: string;
  accent: string;
}

export interface DemoPlayer {
  id: string;
  nickname: string;
  avatarId: string;
  totalXp: number;
  rewardPoints: number;
  level: number;
  spinTickets: number;
  completedGameIds: string[];
  claimedMissionIds: string[];
  earnedBadgeIds: string[];
  redeemedRewards: DemoClaimRecord[];
  createdAt: string;
}

export interface DemoClaimRecord {
  id: string;
  rewardId: string;
  rewardName: string;
  source: "redeem" | "spin";
  demoCode: string;
  createdAt: string;
}

export interface DemoQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type GameplayMode =
  | "dpib_builder"
  | "dpib_floorplan"
  | "titl_circuit"
  | "titl_wiring"
  | "tp_gears"
  | "tp_caliper";

export interface DemoGame {
  id: string;
  worldSlug: WorldSlug;
  gameplayMode: GameplayMode;
  title: string;
  category:
    | "Rakit Visual"
    | "Desain Denah"
    | "Simulasi Panel"
    | "Sambung Kabel"
    | "Bengkel CNC"
    | "Ukur Presisi";
  description: string;
  difficulty: "Mudah" | "Menengah" | "Tantangan";
  durationLabel: string;
  xpReward: number;
  pointReward: number;
  questions: DemoQuestion[];
}

export interface DemoWorld {
  slug: WorldSlug;
  code: "DPIB" | "TITL" | "TP";
  worldTitle: string;
  fullName: string;
  shortDesc: string;
  longDesc: string;
  imagePath: string;
  accentHex: string;
  gradientClass: string;
  badgeClass: string;
  borderClass: string;
  skills: string[];
  careers: string[];
  worldMission: {
    id: string;
    title: string;
    description: string;
    xpReward: number;
    pointReward: number;
  };
}

export interface DemoMission {
  id: string;
  title: string;
  description: string;
  targetType: "games_any" | "world_dpib" | "world_titl" | "world_tp" | "all_worlds";
  targetCount: number;
  xpReward: number;
  pointReward: number;
  grantsSpin: boolean;
}

export interface DemoBadge {
  id: string;
  name: string;
  emoji: string;
  description: string;
  conditionLabel: string;
}

export interface DemoLeaderboardPlayer {
  id: string;
  nickname: string;
  avatarId: string;
  totalXp: number;
  level: number;
  badgeCount: number;
  isCurrentUser?: boolean;
}

export interface DemoRewardItem {
  id: string;
  name: string;
  description: string;
  emoji: string;
  pointCost: number;
  stock: number;
  spinChanceLabel: string;
  isActive?: boolean;
}

export interface SpinWheelConfig {
  enabled: boolean;
  spinQuota: number;
  pointCostPerSpin: number;
  starterSpinTickets: number;
}

export function getLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

export function getLevelProgress(xp: number): {
  level: number;
  currentInLevel: number;
  neededForNext: number;
  percent: number;
} {
  const level = getLevelFromXp(xp);
  const currentInLevel = xp % 100;
  return {
    level,
    currentInLevel,
    neededForNext: 100,
    percent: Math.min(100, Math.round((currentInLevel / 100) * 100)),
  };
}
