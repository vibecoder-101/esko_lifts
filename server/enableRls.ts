import { pool } from './db.ts';

const PUBLIC_READ_TABLES = [
  'site_settings',
  'office_locations',
  'lift_categories',
  'lift_doors',
  'drive_systems',
  'shaft_components',
  'passenger_dimensions',
  'speed_clearances',
  'projects',
];

const ALL_TABLES = [
  ...PUBLIC_READ_TABLES,
  'reviews',
  'videos',
  'enquiries',
  'admin_users',
  'admin_sessions',
  'media_assets',
];

export async function enableRLS() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Enable RLS on every single table in public schema
    for (const table of ALL_TABLES) {
      await client.query(`ALTER TABLE public."${table}" ENABLE ROW LEVEL SECURITY;`);
    }

    // 2. Public read-only policies for catalog tables
    for (const table of PUBLIC_READ_TABLES) {
      const policyName = `${table}_public_read`;
      await client.query(`DROP POLICY IF EXISTS "${policyName}" ON public."${table}";`);
      await client.query(
        `CREATE POLICY "${policyName}" ON public."${table}" FOR SELECT TO anon, authenticated USING (true);`
      );
    }

    // 3. Only published reviews & videos are publicly readable
    await client.query(`DROP POLICY IF EXISTS "reviews_public_read_published" ON public.reviews;`);
    await client.query(
      `CREATE POLICY "reviews_public_read_published" ON public.reviews FOR SELECT TO anon, authenticated USING (published = true);`
    );

    await client.query(`DROP POLICY IF EXISTS "videos_public_read_published" ON public.videos;`);
    await client.query(
      `CREATE POLICY "videos_public_read_published" ON public.videos FOR SELECT TO anon, authenticated USING (published = true);`
    );

    // 4. Enquiries: allow public INSERT only (no public read/update/delete)
    await client.query(`DROP POLICY IF EXISTS "enquiries_public_insert" ON public.enquiries;`);
    await client.query(
      `CREATE POLICY "enquiries_public_insert" ON public.enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);`
    );

    // 5. admin_users, admin_sessions & media_assets: zero public policies (completely locked down)

    await client.query('COMMIT');
    console.log(`[RLS] Enabled RLS and least-privilege policies on all ${ALL_TABLES.length} tables.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[RLS] Failed:', err);
    throw err;
  } finally {
    client.release();
  }
}

if (process.argv[1] && process.argv[1].endsWith('enableRls.ts')) {
  enableRLS()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
