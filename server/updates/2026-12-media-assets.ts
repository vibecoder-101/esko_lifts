/**
 * Creates the persistent `media_assets` table for Admin "Add from device"
 * image and short video uploads (works identically on localhost and Vercel
 * serverless), and enables RLS with zero public PostgREST policies.
 *
 *   npx tsx server/updates/2026-12-media-assets.ts            shows what would change
 *   npx tsx server/updates/2026-12-media-assets.ts --apply    creates table & enables RLS
 */
import { pool } from '../db.ts';

const apply = process.argv.includes('--apply');

const client = await pool.connect();
try {
  await client.query(apply ? 'BEGIN' : 'BEGIN TRANSACTION READ ONLY');

  const tblRes = await client.query(
    `SELECT relrowsecurity AS rls
     FROM pg_class c
     JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' AND c.relname = 'media_assets'`
  );
  const exists = (tblRes.rowCount ?? 0) > 0;
  const rlsAlreadyOn = Boolean(tblRes.rows[0]?.rls);

  const policyRes = exists
    ? await client.query(
        `SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'media_assets'`
      )
    : { rows: [] as { policyname: string }[] };

  console.log(
    `media_assets: exists=${exists}, rls=${rlsAlreadyOn}, policies=${policyRes.rows.length}`
  );

  if (apply) {
    await client.query(`
      CREATE TABLE IF NOT EXISTS media_assets (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        data BYTEA NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await client.query(`ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;`);

    const check = await client.query(
      `SELECT c.relrowsecurity AS rls,
              (SELECT COUNT(*)::int FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = 'media_assets') AS policies,
              (SELECT COUNT(*)::int FROM public.media_assets) AS row_count
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public' AND c.relname = 'media_assets'`
    );
    await client.query('COMMIT');
    console.log('Applied cleanly:', check.rows[0]);
  } else {
    await client.query('ROLLBACK');
    console.log('Preview only, nothing was written. Add --apply to write it.');
  }
} catch (err) {
  await client.query('ROLLBACK').catch(() => {});
  throw err;
} finally {
  client.release();
  await pool.end();
}
