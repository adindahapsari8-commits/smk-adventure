-- SMK ADVENTURE V1.0 — Cloudflare D1 (SQLite) Initial Schema
PRAGMA foreign_keys = ON;

-- 1. Players
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT 'cyber-fox',
  player_token_hash TEXT NOT NULL UNIQUE,
  total_xp INTEGER NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  total_points INTEGER NOT NULL DEFAULT 0 CHECK (total_points >= 0),
  level INTEGER NOT NULL DEFAULT 1 CHECK (level >= 1),
  spin_tickets INTEGER NOT NULL DEFAULT 0 CHECK (spin_tickets >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_players_nickname ON players(nickname);
CREATE INDEX IF NOT EXISTS idx_players_created_at ON players(created_at);
CREATE INDEX IF NOT EXISTS idx_players_leaderboard ON players(total_xp DESC, created_at ASC);

-- 2. Departments
CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  world_name TEXT NOT NULL,
  accent_color TEXT NOT NULL DEFAULT '#06b6d4',
  description TEXT NOT NULL,
  image_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- 3. Games
CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  department_id TEXT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  game_type TEXT NOT NULL CHECK (game_type IN ('quiz', 'picture_guess', 'puzzle', 'matching')),
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'normal' CHECK (difficulty IN ('easy', 'normal', 'hard')),
  xp_reward INTEGER NOT NULL DEFAULT 20,
  point_reward INTEGER NOT NULL DEFAULT 10,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_games_department ON games(department_id, is_active);

-- 4. Questions (correct_answer NEVER sent to client before completion)
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  image_url TEXT,
  options TEXT NOT NULL, -- JSON array/object depending on game_type
  correct_answer TEXT NOT NULL, -- JSON or string checked server-side
  explanation TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'normal',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_questions_game ON questions(game_id, sort_order);

-- 5. Game Sessions
CREATE TABLE IF NOT EXISTS game_sessions (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  correct_answers INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  points_earned INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned'))
);

CREATE INDEX IF NOT EXISTS idx_game_sessions_player ON game_sessions(player_id, game_id, status);
CREATE INDEX IF NOT EXISTS idx_game_sessions_completed ON game_sessions(status, completed_at DESC);

-- 6. Session Answers (anti-cheat: 1 answer per question per session + idempotency)
CREATE TABLE IF NOT EXISTS session_answers (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  submitted_answer TEXT NOT NULL,
  is_correct INTEGER NOT NULL DEFAULT 0,
  idempotency_key TEXT NOT NULL UNIQUE,
  answered_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(session_id, question_id)
);

-- 7. Missions
CREATE TABLE IF NOT EXISTS missions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  mission_type TEXT NOT NULL,
  target_value INTEGER NOT NULL DEFAULT 1,
  xp_reward INTEGER NOT NULL DEFAULT 25,
  point_reward INTEGER NOT NULL DEFAULT 15,
  grants_spin INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- 8. Player Missions
CREATE TABLE IF NOT EXISTS player_missions (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  progress INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  claimed_at TEXT,
  UNIQUE(player_id, mission_id)
);

CREATE INDEX IF NOT EXISTS idx_player_missions_player ON player_missions(player_id);

-- 9. Achievements
CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_url TEXT NOT NULL DEFAULT 'trophy',
  condition_type TEXT NOT NULL,
  condition_value INTEGER NOT NULL DEFAULT 1
);

-- 10. Player Achievements
CREATE TABLE IF NOT EXISTS player_achievements (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(player_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_player_achievements_player ON player_achievements(player_id);

-- 11. Point & XP Transactions (immutable ledger)
CREATE TABLE IF NOT EXISTS point_transactions (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('game_reward', 'mission_reward', 'department_bonus', 'all_departments_bonus', 'redeem', 'spin_bonus', 'admin_adjust')),
  xp_amount INTEGER NOT NULL DEFAULT 0,
  point_amount INTEGER NOT NULL DEFAULT 0,
  reference_id TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_point_tx_player ON point_transactions(player_id, created_at DESC);

-- 12. Rewards
CREATE TABLE IF NOT EXISTS rewards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  point_cost INTEGER NOT NULL DEFAULT 20 CHECK (point_cost >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  spin_weight INTEGER NOT NULL DEFAULT 10 CHECK (spin_weight >= 0),
  reward_type TEXT NOT NULL DEFAULT 'both' CHECK (reward_type IN ('redeem', 'spin', 'both')),
  is_active INTEGER NOT NULL DEFAULT 1
);

-- 13. Spin Records
CREATE TABLE IF NOT EXISTS spin_records (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  reward_id TEXT NOT NULL REFERENCES rewards(id) ON DELETE RESTRICT,
  result_code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'cancelled')),
  verified_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  claimed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_spin_records_player ON spin_records(player_id, created_at DESC);

-- 14. Reward Claims (Redeem & Unified Claim Verification)
CREATE TABLE IF NOT EXISTS reward_claims (
  id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  reward_id TEXT NOT NULL REFERENCES rewards(id) ON DELETE RESTRICT,
  source_type TEXT NOT NULL DEFAULT 'redeem' CHECK (source_type IN ('redeem', 'spin')),
  claim_code TEXT NOT NULL UNIQUE,
  claim_code_hash TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'cancelled')),
  verified_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  claimed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_reward_claims_player ON reward_claims(player_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reward_claims_status ON reward_claims(status, created_at DESC);

-- 15. Admin & Operator Users
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('ADMIN', 'OPERATOR')),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 16. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- 17. App Settings (School Profile, Game Config, Event Lock)
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
