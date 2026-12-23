import pg from 'pg';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { Pool, Client } = pg;

const databaseUrl = process.env.DATABASE_URL?.trim();
const isCloudDb = Boolean(
  databaseUrl &&
    !databaseUrl.includes('localhost') &&
    !databaseUrl.includes('127.0.0.1')
);

export const dbConfig = databaseUrl
  ? {
      connectionString: databaseUrl,
      ssl: isCloudDb ? { rejectUnauthorized: false } : undefined,
      max: Number(process.env.PG_MAX_CONNECTIONS || 5),
      idleTimeoutMillis: 30000,
    }
  : {
      host: process.env.PGHOST || 'localhost',
      port: Number(process.env.PGPORT || 5432),
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD || '',
      database: process.env.PGDATABASE || 'esko_lifts',
      max: Number(process.env.PG_MAX_CONNECTIONS || 10),
    };

/**
 * Ensures the target database exists ONLY when running against a local PostgreSQL server.
 * Cloud databases like Supabase already provide the `postgres` database.
 */
export async function ensureDatabaseExists() {
  if (databaseUrl) {
    console.log('[DB] Using DATABASE_URL (skipping CREATE DATABASE)');
    return;
  }

  const adminClient = new Client({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    database: 'postgres',
  });
  await adminClient.connect();
  try {
    const dbName = process.env.PGDATABASE || 'esko_lifts';
    const check = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName]
    );
    if (check.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[DB] Created database "${dbName}"`);
    } else {
      console.log(`[DB] Database "${dbName}" already exists`);
    }
  } finally {
    await adminClient.end();
  }
}

export const pool = new Pool(dbConfig);
