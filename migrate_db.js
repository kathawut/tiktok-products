const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Extract ref from URL: https://[ref].supabase.co
// Example: https://jqxrkqxutpdsivohaick.supabase.co -> jqxrkqxutpdsivohaick
const ref = supabaseUrl.split('//')[1].split('.')[0];
const password = process.env.SUPABASE_DB_PASSWORD;

// Direct connection string for Supabase (Session mode, port 5432)
const directConnectionString = `postgres://postgres:${password}@db.${ref}.supabase.co:5432/postgres`;

console.log('Connecting to database...');

const client = new Client({
    connectionString: directConnectionString,
    ssl: { rejectUnauthorized: false } // Required for Supabase
});

async function runMigration() {
    try {
        await client.connect();
        console.log('Connected.');

        const sqlPath = path.join(__dirname, 'update_schema.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Running migration from:', sqlPath);
        await client.query(sql);
        console.log('Migration successful!');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

runMigration();
