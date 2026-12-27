/**
 * Adds a 4th vertical showcase video to Home -> Watch Our Installations
 * while keeping the Doors page video intact.
 *
 *   npx tsx server/updates/2026-12-showcase-fourth.ts            preview
 *   npx tsx server/updates/2026-12-showcase-fourth.ts --apply    write change
 */
import { pool } from '../db.ts';

const apply = process.argv.includes('--apply');

const ROW = {
  id: 'vid-showcase-swing',
  title: 'G+3 Residential Swing Door Lift',
  category: 'Residential Lifts',
  location: 'Apartment Building (G+3)',
  description:
    'Four-stop residential lift featuring manual swing landing doors, collapsible gate, and marble-clad lobby finish.',
  url: '/videos/manual-swing-collapsible-door.mp4',
  thumbnail: '/images/videos/manual-swing-collapsible-door.jpg',
  placement: 'showcase',
  duration: '0:41',
  sort_order: 4,
  published: true,
};

const client = await pool.connect();
try {
  await client.query(apply ? 'BEGIN' : 'BEGIN TRANSACTION READ ONLY');
  const existing = await client.query('SELECT id FROM videos WHERE id = $1', [ROW.id]);
  if (existing.rowCount && existing.rowCount > 0) {
    console.log(`${ROW.id} already exists — nothing to do.`);
  } else {
    console.log(`Will insert ${ROW.id} -> ${ROW.placement} #${ROW.sort_order} (${ROW.title})`);
    if (apply) {
      await client.query(
        `INSERT INTO videos (id, title, category, location, description, url, thumbnail, placement, duration, sort_order, published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (id) DO NOTHING`,
        [
          ROW.id,
          ROW.title,
          ROW.category,
          ROW.location,
          ROW.description,
          ROW.url,
          ROW.thumbnail,
          ROW.placement,
          ROW.duration,
          ROW.sort_order,
          ROW.published,
        ]
      );
      console.log('Inserted cleanly.');
    }
  }
  const showcase = await client.query(
    `SELECT id, sort_order, published, title FROM videos WHERE placement = 'showcase' ORDER BY sort_order, created_at DESC`
  );
  console.log('Showcase rows:', showcase.rows);
  await client.query(apply ? 'COMMIT' : 'ROLLBACK');
} catch (err) {
  await client.query('ROLLBACK').catch(() => {});
  throw err;
} finally {
  client.release();
  await pool.end();
}
