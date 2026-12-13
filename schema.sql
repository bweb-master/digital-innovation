-- Cloudflare D1 Schema for Digital Innovation Academic Platform
-- ماستر الشريعة والابتكار الرقمي

CREATE TABLE IF NOT EXISTS platform_store (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS platform_backups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_key TEXT NOT NULL,
  snapshot TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  gender TEXT NOT NULL DEFAULT 'ذكر',
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'طالب',
  assigned_roles TEXT NOT NULL DEFAULT '[]',
  publish_mode TEXT NOT NULL DEFAULT 'direct',
  student_id TEXT,
  phone TEXT,
  bio TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS student_progress (
  user_id TEXT PRIMARY KEY,
  completed_lesson_ids TEXT NOT NULL DEFAULT '[]',
  visited_lesson_ids TEXT NOT NULL DEFAULT '[]',
  last_lesson_id TEXT,
  last_subject_id TEXT,
  quiz_scores TEXT NOT NULL DEFAULT '{}',
  downloaded_pdfs TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lesson_comments (
  id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL,
  user_id TEXT,
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  content TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_comments_lesson ON lesson_comments(lesson_id);
CREATE INDEX IF NOT EXISTS idx_backups_entity ON platform_backups(entity_key, id DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
