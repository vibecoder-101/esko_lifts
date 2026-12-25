/**
 * Content update from the December 2026 client call.
 *
 *   npx tsx server/updates/2026-12-client-call.ts            shows what would change
 *   npx tsx server/updates/2026-12-client-call.ts --apply    saves a backup, then writes it
 *
 * Text that was edited by hand since launch is left alone and listed instead.
 * Running it twice is safe: finished changes are skipped.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { pool } from '../db.ts';
import { BRAND_INFO, LIFT_CATEGORIES, STATS } from '../../src/data/eskoData.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const previous = JSON.parse(fs.readFileSync(path.join(here, '2026-12-client-call.previous.json'), 'utf8'));
const apply = process.argv.includes('--apply');

const LIFT_COLUMNS: Record<string, string> = {
  tagline: 'tagline',
  capacityRange: 'capacity_range',
  overview: 'overview',
  highlights: 'highlights',
  specifications: 'specifications',
  cabinFinishes: 'cabin_finishes',
};
const HERO_SUBTITLE =
  'Precision-engineered Passenger, Hospital, Commercial, Residential, Home, Goods, Hydraulic, and MRL elevators serving Telangana & Andhra Pradesh.';

/** Public text where the old spelling of the city can appear. Enquiries are customer data and stay as sent. */
const CITY_COLUMNS: Record<string, string[]> = {
  office_locations: ['city', 'address', 'service_area'],
  projects: ['title', 'location', 'description'],
  reviews: ['company_or_project', 'city', 'quote'],
  videos: ['title', 'location', 'description'],
};

type Row = Record<string, unknown>;
interface Change {
  table: string;
  id: string | number;
  column: string;
  from: unknown;
  to: unknown;
}

const show = (value: unknown) => {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return text.length > 90 ? `${text.slice(0, 90)}…` : text;
};

const client = await pool.connect();
try {
  await client.query(apply ? 'BEGIN' : 'BEGIN TRANSACTION READ ONLY');
  const read = async (table: string): Promise<Row[]> => (await client.query(`SELECT * FROM ${table}`)).rows;

  const changes: Change[] = [];
  const handEdited: Change[] = [];
  const plan = (change: Change, expected: unknown) => {
    if (isDeepStrictEqual(change.from, change.to)) return;
    (isDeepStrictEqual(change.from, expected) ? changes : handEdited).push(change);
  };

  const settings = (await read('site_settings'))[0];
  const setting = (column: string, to: unknown, expected: unknown) =>
    plan({ table: 'site_settings', id: 1, column, from: settings[column] ?? '', to }, expected);
  setting('phone', BRAND_INFO.phone, '');
  setting('whatsapp', BRAND_INFO.whatsapp, '');
  setting('stats', STATS, previous.stats);
  setting('hero_subtitle', HERO_SUBTITLE, previous.heroSubtitle);

  const lifts = await read('lift_categories');
  for (const [id, fields] of Object.entries<Row>(previous.lifts)) {
    const row = lifts.find((l) => l.id === id);
    const target = LIFT_CATEGORIES.find((l) => l.id === id) as unknown as Row;
    if (!row) continue;
    for (const [field, expected] of Object.entries(fields)) {
      const column = LIFT_COLUMNS[field];
      if (!column) throw new Error(`No column mapped for ${field}`);
      plan({ table: 'lift_categories', id, column, from: row[column], to: target[field] }, expected);
    }
  }

  for (const [table, columns] of Object.entries(CITY_COLUMNS)) {
    for (const row of await read(table)) {
      for (const column of columns) {
        const from = String(row[column] ?? '');
        const to = from.replace(/Ananthapuramu?/g, 'Anantapur');
        if (from !== to) changes.push({ table, id: row.id as string, column, from, to });
      }
    }
  }

  const mrl = LIFT_CATEGORIES.find((l) => l.id === 'mrl')!;
  const addMrl = !lifts.some((l) => l.id === mrl.id || l.slug === mrl.slug);

  console.log(`${changes.length} changes${addMrl ? ' + 1 new lift (MRL Lifts)' : ''}`);
  for (const c of changes) console.log(`  ${c.table} ${c.id} ${c.column}\n    - ${show(c.from)}\n    + ${show(c.to)}`);
  if (handEdited.length) {
    console.log(`\n${handEdited.length} left alone because they were edited by hand:`);
    for (const c of handEdited) console.log(`  ${c.table} ${c.id} ${c.column}\n    now: ${show(c.from)}\n    new: ${show(c.to)}`);
  }

  if (apply) {
    const backup = path.join(here, `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(backup, JSON.stringify({ changes, addedLift: addMrl ? mrl.id : null }, null, 2));

    await client.query(`
      ALTER TABLE site_settings
        ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS whatsapp TEXT NOT NULL DEFAULT ''`);
    for (const c of changes) {
      const json = typeof c.to !== 'string';
      const result = await client.query(
        `UPDATE ${c.table} SET ${c.column} = $1${json ? '::jsonb' : ''} WHERE id = $2`,
        [json ? JSON.stringify(c.to) : c.to, c.id]
      );
      if (result.rowCount !== 1) throw new Error(`${c.table} ${c.id} was not updated`);
    }
    if (addMrl) {
      await client.query(
        `INSERT INTO lift_categories
          (id, slug, name, short_name, tagline, card_description, hero_image, gallery, capacity_range, speed_range,
           operation, efficiency, compliance, overview, highlights, specifications, recommended_doors,
           cabin_finishes, ideal_for, drive_options, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15::jsonb,$16::jsonb,$17::jsonb,$18::jsonb,
           $19::jsonb,$20::jsonb,(SELECT COALESCE(MAX(sort_order), 0) + 1 FROM lift_categories))`,
        [
          mrl.id, mrl.slug, mrl.name, mrl.shortName, mrl.tagline, mrl.cardDescription, mrl.heroImage,
          JSON.stringify(mrl.gallery), mrl.capacityRange, mrl.speedRange, mrl.operation, mrl.efficiency,
          mrl.compliance, mrl.overview, JSON.stringify(mrl.highlights), JSON.stringify(mrl.specifications),
          JSON.stringify(mrl.recommendedDoors), JSON.stringify(mrl.cabinFinishes), JSON.stringify(mrl.idealFor),
          JSON.stringify(mrl.driveOptions),
        ]
      );
    }
    await client.query('COMMIT');
    console.log(`\nDone. Backup: ${backup}`);
  } else {
    await client.query('ROLLBACK');
    console.log('\nPreview only, nothing was written. Add --apply to write it.');
  }
} catch (err) {
  await client.query('ROLLBACK').catch(() => {});
  throw err;
} finally {
  client.release();
  await pool.end();
}
