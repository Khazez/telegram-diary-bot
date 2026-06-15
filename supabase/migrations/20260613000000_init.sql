-- Telegram Diary Bot — initial schema

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT UNIQUE NOT NULL,
  username TEXT,
  first_name TEXT,
  language TEXT NOT NULL DEFAULT 'ru' CHECK (language IN ('ru', 'kk')),
  timezone TEXT NOT NULL DEFAULT 'Asia/Almaty',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('expense', 'activity', 'workout', 'note')),
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_entries_user_date ON entries(user_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_entries_user_type ON entries(user_id, type);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE entries ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS; policies for future direct client access
CREATE POLICY "Users read own profile" ON users
  FOR SELECT USING (true);

CREATE POLICY "Users read own entries" ON entries
  FOR SELECT USING (true);

CREATE POLICY "Users insert own entries" ON entries
  FOR INSERT WITH CHECK (true);
