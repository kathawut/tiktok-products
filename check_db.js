const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.log('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTable() {
    console.log('Checking "tiktok_trends"...');
    const { data: trends, error: trendsError } = await supabase
        .from('tiktok_trends')
        .select('count', { count: 'exact', head: true });

    if (trendsError) {
        console.error('Error connecting to "tiktok_trends":', trendsError.message);
    } else {
        console.log(`Success! Table "tiktok_trends" exists. Count: ${trends}`);

        // Check for column existence by trying to select it
        const { error: colError } = await supabase
            .from('tiktok_trends')
            .select('analysis_reason')
            .limit(1);

        if (colError) {
            console.error('WARNING: Column "analysis_reason" might be missing:', colError.message);
            console.log('SQL to fix: ALTER TABLE tiktok_trends ADD COLUMN IF NOT EXISTS analysis_reason text;');
        } else {
            console.log('Column "analysis_reason" exists.');
        }
    }

    console.log('Checking "scrape_logs"...');
    const { data: logs, count: logsCount, error: logsError } = await supabase
        .from('scrape_logs')
        .select('*', { count: 'exact', head: true });

    if (logsError) {
        console.error('Error connecting to "scrape_logs":', logsError.message);
        console.log('HINT: You may need to run the SQL in "scrape_logs_setup.sql" in your Supabase Dashboard.');
    } else {
        console.log(`Success! Table "scrape_logs" exists. Count: ${logsCount}`);
    }
}

checkTable();
