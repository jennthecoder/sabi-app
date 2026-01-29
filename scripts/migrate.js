import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const { parsed: env } = dotenv.config({ path: '.env.local' });

const { Client } = pg;

async function runMigrations() {
    const config = {
        host: 'db.liduhbagjeaojoprkkap.supabase.co',
        port: 6543, // Trying pooler port
        user: 'postgres',
        password: env?.SUPABASE_DB_PASSWORD,
        database: 'postgres',
        ssl: {
            rejectUnauthorized: false
        }
    };

    const client = new Client(config);

    try {
        console.log('🔗 Connecting to Supabase...');
        await client.connect();
        console.log('Connected to Supabase!');

        const migrationsDir = './supabase/migrations';
        const files = fs.readdirSync(migrationsDir).sort();

        for (const file of files) {
            if (file.endsWith('.sql')) {
                console.log(`🏃 Running: ${file}`);
                const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
                await client.query(sql);
                console.log(`✨ Success: ${file}`);
            }
        }

        console.log('🎊 All migrations complete!');
    } catch (err) {
        console.error('Migration failed:');
        console.error(err.message);
        if (err.message.includes('timeout')) {
            console.log('\n Tip: Your network might be blocking port 5432 or 6543, or your Supabase project ID is different.');
        }
    } finally {
        await client.end();
    }
}

runMigrations();
