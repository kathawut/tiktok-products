-- Create the table for TikTok Trends
create table if not exists tiktok_trends (
  id uuid default gen_random_uuid() primary key,
  product_name text not null,
  video_url text,
  view_count bigint,
  affiliate_potential_score int check (affiliate_potential_score between 1 and 10),
  analysis_reason text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table tiktok_trends enable row level security;

-- Create policy to allow public read access
create policy "Allow public read access"
on tiktok_trends for select
to anon
using (true);

-- Create policy to allow authenticated/anon insert (for the scraper)
-- In production, you might want to restrict this to service_role only
create policy "Allow insert access"
on tiktok_trends for insert
to anon
with check (true);
