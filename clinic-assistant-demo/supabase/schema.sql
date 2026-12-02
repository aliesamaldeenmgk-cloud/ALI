-- Run once in the Supabase SQL editor (optional).
-- One table holds everything the demo does, so it can be shown as a live list.
create table if not exists public.demo_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id text not null,
  channel text not null check (channel in ('chat', 'voice')),
  kind text not null,
  label text not null,
  detail text not null,
  booking jsonb
);

-- Only the server (service role key) can read or write. No public access.
alter table public.demo_events enable row level security;
