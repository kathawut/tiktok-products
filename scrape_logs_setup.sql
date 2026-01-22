-- Create table to track daily scraping logs
create table if not exists scrape_logs (
    id uuid default gen_random_uuid() primary key,
    scraped_date date not null default current_date,
    scraped_at timestamp with time zone default timezone('utc'::text, now()) not null,
    total_products_found int default 0,
    search_query text,
    unique(scraped_date, search_query)
);

-- Enable RLS
alter table scrape_logs enable row level security;

-- Policies
create policy "Allow public read access logs"
on scrape_logs for select
to anon
using (true);

create policy "Allow insert access logs"
on scrape_logs for insert
to anon
with check (true);
