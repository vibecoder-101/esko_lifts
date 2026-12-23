import pg from 'pg';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { Pool, Client } = pg;

export const dbConfig = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'esko_lifts',
};

/**
 * Ensures the target PostgreSQL database exists before connecting the pool.
 */
export async function ensureDatabaseExists() {
  const adminClient = new Client({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: 'postgres',
  });
  await adminClient.connect();
  try {
    const check = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbConfig.database]
    );
    if (check.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE "${dbConfig.database}"`);
      console.log(`[DB] Created database "${dbConfig.database}"`);
    } else {
      console.log(`[DB] Database "${dbConfig.database}" already exists`);
    }
  } finally {
    await adminClient.end();
  }
}

export const pool = new Pool(dbConfig);
