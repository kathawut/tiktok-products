# Database Schema Update Required

The automated migration script failed to connect to your Supabase instance directly. You need to manually add the `analysis_reason` column to your database to support the AI analysis features.

## Instructions

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard).
2. Open the **SQL Editor**.
3. Create a new query and paste the following SQL:

```sql
-- Add analysis_reason column to tiktok_trends table
ALTER TABLE tiktok_trends ADD COLUMN IF NOT EXISTS analysis_reason text;
```

4. Click **Run**.
5. Once successful, return here and I will verify the setup.
