-- Telegram Diary Bot — initial schema

create type entry_type as enum ('expense', 'activity', 'workout', 'note');

create table users (
  id uuid primary key default gen_random_uuid(),
  telegram_id bigint unique not null,
  username text,
  first_name text,
  language text not null default 'ru' check (language in ('ru', 'kk')),
  timezone text not null default 'Asia/Almaty',
  created_at timestamptz not null default now()
);

create table entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  entry_date date not null,
  type entry_type not null,
  content text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index entries_user_date_idx on entries (user_id, entry_date desc);
create index entries_user_type_idx on entries (user_id, type, entry_date desc);

-- Row Level Security (for future web dashboard; bot uses service role)
alter table users enable row level security;
alter table entries enable row level security;

create policy "Users can read own profile"
  on users for select
  using (auth.uid()::text = id::text);

create policy "Users can read own entries"
  on entries for select
  using (user_id in (select id from users where auth.uid()::text = id::text));
