/**
 * Expands video placements across site pages, adds sort_order, removes
 * placeholder YouTube seed videos (vid-1..3 pointing to aqz-KE-bpKQ), and
 * seeds the 10 curated ESKO Instagram videos.
 *
 *   npx tsx server/updates/2026-12-instagram-videos.ts            shows what would change
 *   npx tsx server/updates/2026-12-instagram-videos.ts --apply    saves a backup, then writes it
 *
 * Safe to run multiple times: existing curated/edited rows are skipped via
 * ON CONFLICT (id) DO NOTHING and placeholder deletion only targets the known
 * aqz-KE-bpKQ seed URLs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../db.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const apply = process.argv.includes('--apply');

const PLACEMENTS = [
  'showcase',
  'hero',
  'story',
  'projects',
  'technology',
  'doors',
  'lifts',
  'about',
] as const;

const PLACEHOLDER_IDS = ['vid-1', 'vid-2', 'vid-3'];
const PLACEHOLDER_MARKER = 'aqz-KE-bpKQ';

interface SeedVideo {
  id: string;
  title: string;
  category: string;
  location: string;
  description: string;
  url: string;
  thumbnail: string;
  placement: (typeof PLACEMENTS)[number];
  duration: string;
  sortOrder: number;
  published: boolean;
}

const CURATED_VIDEOS: SeedVideo[] = [
  {
    id: 'vid-mrl-glass',
    title: 'MRL Gearless Drive in Glass Shaft',
    category: 'MRL Lifts',
    location: 'Glass Shaft Installation',
    description: 'Compact gearless PMSM traction drive mounted cleanly inside a glass-and-wood-slat hoistway with no machine room.',
    url: '/videos/mrl-glass-shaft-drive.mp4',
    thumbnail: '/images/videos/mrl-glass-shaft-drive.jpg',
    placement: 'technology',
    duration: '0:36',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'vid-machine-room',
    title: 'Traction Motor & Sheave Machine Room',
    category: 'Commercial Lifts',
    location: 'Machine Room',
    description: 'Overhead traction drive motor, grooved sheave, steel machine beams, wire ropes, and control panel inside a dedicated machine room.',
    url: '/videos/traction-machine-room.mp4',
    thumbnail: '/images/videos/traction-machine-room.jpg',
    placement: 'technology',
    duration: '0:21',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'vid-home-glass-door',
    title: 'Glass-Door Villa Home Lift',
    category: 'Home Lifts',
    location: 'Private Residence',
    description: 'Finished G+1 residential lift featuring telescopic full-glass doors, marble cladding, and an amber Greek-key backlit ceiling.',
    url: '/videos/home-lift-telescopic-glass.mp4',
    thumbnail: '/images/videos/home-lift-telescopic-glass.jpg',
    placement: 'showcase',
    duration: '0:43',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'vid-passenger-amber',
    title: 'G+5 Auto Glass Passenger Lift',
    category: 'Passenger Lifts',
    location: 'Apartment Complex (G+5)',
    description: 'Six-stop apartment elevator with tall center-opening glass auto doors, brushed stainless steel cabin, and twin amber backlit ceiling grids.',
    url: '/videos/passenger-auto-glass-g5.mp4',
    thumbnail: '/images/videos/passenger-auto-glass-g5.jpg',
    placement: 'showcase',
    duration: '0:44',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'vid-project-g2-auto',
    title: 'G+2 Full-Glass Auto Door Lift',
    category: 'Passenger Lifts',
    location: 'Residential Building (G+2)',
    description: 'Three-stop residential passenger lift with full-height center-opening glass auto doors and diamond-mesh stainless steel interiors.',
    url: '/videos/passenger-full-glass-g2.mp4',
    thumbnail: '/images/videos/passenger-full-glass-g2.jpg',
    placement: 'showcase',
    duration: '0:35',
    sortOrder: 3,
    published: true,
  },
  {
    id: 'vid-home-ride-demo',
    title: 'ESKO Home Lift — Smooth Ride Film',
    category: 'Home Lifts',
    location: 'Completed Residence',
    description: 'Smooth gimbal film inside and outside a completed through-floor ESKO home lift with 3D amber LED ceiling and etched glass doors.',
    url: '/videos/esko-home-lift-ride.mp4',
    thumbnail: '/images/videos/esko-home-lift-ride.jpg',
    placement: 'story',
    duration: '0:38',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'vid-doors-collapsible',
    title: 'Swing & Collapsible Door Showcase',
    category: 'Residential Lifts',
    location: 'Apartment Building (G+3)',
    description: 'Four-stop residential lift demonstrating manual swing landing doors paired with an inner collapsible gate and marble-clad lobby.',
    url: '/videos/manual-swing-collapsible-door.mp4',
    thumbnail: '/images/videos/manual-swing-collapsible-door.jpg',
    placement: 'doors',
    duration: '0:41',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'vid-shaft-build',
    title: 'Rooftop Shaft & Machine Room Build',
    category: 'Commercial Lifts',
    location: 'Active Project Site',
    description: 'Civil shaft and overhead machine room construction prepared for ESKO lift rail, motor, and door installation.',
    url: '/videos/site-masonry-shaft-wip.mp4',
    thumbnail: '/images/videos/site-masonry-shaft-wip.jpg',
    placement: 'projects',
    duration: '0:27',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'vid-traction-inspection',
    title: 'Overhead Traction Drive Inspection',
    category: 'Passenger Lifts',
    location: 'Project Site (G+5)',
    description: 'Close-up hoistway inspection of the traction motor, yellow handwheel and sheave, suspension wire ropes, and control cabinet.',
    url: '/videos/overhead-traction-inspection.mp4',
    thumbnail: '/images/videos/overhead-traction-inspection.jpg',
    placement: 'projects',
    duration: '0:21',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'vid-steel-frame-about',
    title: 'Steel Shaft Frame Fabrication',
    category: 'Residential Lifts',
    location: 'On-Site Installation',
    description: 'On-site fabrication of a welded steel lift shaft structure with guide rail brackets beside a residential building.',
    url: '/videos/outdoor-steel-shaft-build.mp4',
    thumbnail: '/images/videos/outdoor-steel-shaft-build.jpg',
    placement: 'about',
    duration: '0:12',
    sortOrder: 1,
    published: true,
  },
];

const client = await pool.connect();
try {
  await client.query(apply ? 'BEGIN' : 'BEGIN TRANSACTION READ ONLY');

  const colRes = await client.query(
    `SELECT 1 FROM information_schema.columns WHERE table_name = 'videos' AND column_name = 'sort_order'`
  );
  const needsSortOrder = colRes.rowCount === 0;

  const conRes = await client.query(
    `SELECT conname, pg_get_constraintdef(oid) AS def
     FROM pg_constraint
     WHERE conrelid = 'videos'::regclass AND conname = 'videos_placement_check'`
  );
  const currentConstraint = conRes.rows[0]?.def ?? null;
  const needsConstraintUpdate =
    !currentConstraint || !PLACEMENTS.every((p) => currentConstraint.includes(`'${p}'`));

  const existingRes = await client.query(`SELECT * FROM videos ORDER BY created_at ASC`);
  const existingIds = new Set(existingRes.rows.map((r) => String(r.id)));

  const toDelete = existingRes.rows.filter(
    (r) => PLACEHOLDER_IDS.includes(String(r.id)) && String(r.url || '').includes(PLACEHOLDER_MARKER)
  );
  const toInsert = CURATED_VIDEOS.filter((v) => !existingIds.has(v.id));

  console.log(`Schema changes: sort_order=${needsSortOrder ? 'ADD' : 'exists'}, videos_placement_check=${needsConstraintUpdate ? 'UPDATE (8 placements)' : 'up-to-date'}`);
  console.log(`Placeholder rows to delete (${toDelete.length}): ${toDelete.map((r) => `${r.id} (${r.title})`).join(', ') || 'none'}`);
  console.log(`Curated rows to insert (${toInsert.length}):`);
  for (const v of toInsert) {
    console.log(`  + ${v.id} [${v.placement} #${v.sortOrder}] ${v.title} -> ${v.url}`);
  }

  if (apply) {
    const backup = path.join(here, `backup-videos-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(
      backup,
      JSON.stringify(
        {
          constraint: currentConstraint,
          hadSortOrder: !needsSortOrder,
          videos: existingRes.rows,
        },
        null,
        2
      )
    );

    if (needsSortOrder) {
      await client.query(`ALTER TABLE videos ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0`);
    }

    if (needsConstraintUpdate) {
      const list = PLACEMENTS.map((p) => `'${p}'`).join(', ');
      await client.query(`ALTER TABLE videos DROP CONSTRAINT IF EXISTS videos_placement_check`);
      await client.query(
        `ALTER TABLE videos ADD CONSTRAINT videos_placement_check CHECK (placement IN (${list}))`
      );
    }

    for (const r of toDelete) {
      await client.query(
        `DELETE FROM videos WHERE id = $1 AND url LIKE $2`,
        [r.id, `%${PLACEHOLDER_MARKER}%`]
      );
    }

    for (const v of CURATED_VIDEOS) {
      await client.query(
        `INSERT INTO videos (id, title, category, location, description, url, thumbnail, placement, duration, sort_order, published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (id) DO NOTHING`,
        [
          v.id,
          v.title,
          v.category,
          v.location,
          v.description,
          v.url,
          v.thumbnail,
          v.placement,
          v.duration,
          v.sortOrder,
          v.published,
        ]
      );
    }

    const finalRes = await client.query(
      `SELECT id, placement, sort_order, published, title, url FROM videos ORDER BY placement, sort_order, created_at DESC`
    );
    await client.query('COMMIT');
    console.log(`\nDone. Backup: ${backup}`);
    console.log(`Final videos (${finalRes.rowCount}):`);
    for (const r of finalRes.rows) {
      console.log(`  ${r.id} | ${r.placement} #${r.sort_order} | pub=${r.published} | ${r.title} | ${r.url}`);
    }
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
