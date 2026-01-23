-- Phase 2: The Curator - Products Table

create table if not exists products (
  id uuid default gen_random_uuid() primary key,
  keyword text not null,
  video_url text unique not null,
  title text,
  description text,
  metadata jsonb,
  ai_score int, -- Score 0-100 from Gemini
  ai_analysis jsonb, -- Analysis result (reasoning, suggested hook)
  status text default 'raw', -- raw, analyzed, ready_to_post
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Improve performance
create index if not exists idx_products_status on products(status);
create index if not exists idx_products_ai_score on products(ai_score desc);

-- Enable RLS
alter table products enable row level security;

-- Policies (Open for now for simplicity, can lock down later)
create policy "Allow public read access products"
on products for select
to anon
using (true);

create policy "Allow insert access products"
on products for insert
to anon
with check (true);

create policy "Allow update access products"
on products for update
to anon
using (true);
