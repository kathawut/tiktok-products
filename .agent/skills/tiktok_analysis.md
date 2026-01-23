---
name: TikTok Product Analysis
description: A skill for scraping and analyzing trending TikTok products using FireCrawl and OpenAI.
---

# TikTok Product Analysis Skill

This skill allows you to scrape TikTok for trending products, analyze their potential using OpenAI, and store the data in Supabase.

## Workflow

1.  **Scrape**: Use FireCrawl to search for "tiktok popular products thailand" or similar queries.
2.  **Analyze**: Use OpenAI to extract product names, estimate view counts, and provide an "affiliate potential score" (1-10) with a reason.
3.  **Store**: Save the analyzed data to the `tiktok_trends` table in Supabase.
4.  **Log**: Record the scrape event in `scrape_logs`.

## Dependencies

-   FireCrawl API Key (`FIRECRAWL_API_KEY`)
-   Gemini API Key (`GEMINI_API_KEY`)
-   Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)

## Key Files

-   `app/api/scrape/route.ts`: Verification of the scraping logic.
-   `components/ProductCard.tsx`: UI for displaying product details and scores.
