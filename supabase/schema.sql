-- Run this once in your Supabase Dashboard -> SQL Editor

create table if not exists public.portfolio_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) between 5 and 254),
  company text not null default '' check (char_length(company) <= 120),
  topic text not null check (char_length(topic) between 3 and 1000),
  conversation_summary text not null default '' check (char_length(conversation_summary) <= 2000),
  source text not null default 'chatbot' check (source in ('chatbot', 'chatbot_form')),
  status text not null default 'new' check (status in ('new', 'contacted', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_portfolio_leads_created_at
  on public.portfolio_leads (created_at desc);

create index if not exists idx_portfolio_leads_status
  on public.portfolio_leads (status);

-- Strict Row Level Security: block all direct anon/authenticated browser access.
-- Only Vercel Serverless Functions (/api/chat, /api/lead) using SUPABASE_SERVICE_ROLE_KEY can insert.
alter table public.portfolio_leads enable row level security;
