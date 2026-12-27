import crypto from 'node:crypto';
import { ensureDatabaseExists, pool } from './db.ts';
import { enableRLS } from './enableRls.ts';
import {
  BRAND_INFO,
  DRIVE_SYSTEMS,
  ENGINEERING_NOTES,
  LIFT_CATEGORIES,
  LIFT_DOORS,
  OFFICE_LOCATIONS,
  PASSENGER_DIMENSIONS,
  PROJECTS,
  SHAFT_COMPONENTS,
  SPEED_CLEARANCES,
  STATS,
} from '../src/data/eskoData.ts';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export async function initDatabase() {
  await ensureDatabaseExists();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Site Settings (singleton row id = 1)
    await client.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        brand_name TEXT NOT NULL,
        tagline TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        whatsapp TEXT NOT NULL DEFAULT '',
        instagram_handle TEXT NOT NULL,
        instagram_url TEXT NOT NULL,
        brochure_path TEXT NOT NULL,
        logo_path TEXT NOT NULL,
        hero_eyebrow TEXT NOT NULL,
        hero_headline_lead TEXT NOT NULL,
        hero_headline_accent TEXT NOT NULL,
        hero_headline_bottom TEXT NOT NULL,
        hero_subtitle TEXT NOT NULL,
        stats JSONB NOT NULL DEFAULT '[]'::jsonb,
        engineering_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Databases created before the contact numbers were added
    await client.query(`
      ALTER TABLE site_settings
        ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS whatsapp TEXT NOT NULL DEFAULT '';
    `);

    // 2. Office Locations
    await client.query(`
      CREATE TABLE IF NOT EXISTS office_locations (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT NOT NULL,
        address TEXT NOT NULL,
        service_area TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 3. Lift Categories
    await client.query(`
      CREATE TABLE IF NOT EXISTS lift_categories (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        short_name TEXT NOT NULL,
        tagline TEXT NOT NULL,
        card_description TEXT NOT NULL,
        hero_image TEXT NOT NULL,
        gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
        capacity_range TEXT NOT NULL,
        speed_range TEXT NOT NULL,
        operation TEXT NOT NULL,
        efficiency TEXT NOT NULL,
        compliance TEXT NOT NULL,
        overview TEXT NOT NULL,
        highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
        specifications JSONB NOT NULL DEFAULT '[]'::jsonb,
        recommended_doors JSONB NOT NULL DEFAULT '[]'::jsonb,
        cabin_finishes JSONB NOT NULL DEFAULT '[]'::jsonb,
        ideal_for JSONB NOT NULL DEFAULT '[]'::jsonb,
        drive_options JSONB NOT NULL DEFAULT '[]'::jsonb,
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 4. Lift Doors
    await client.query(`
      CREATE TABLE IF NOT EXISTS lift_doors (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        material TEXT NOT NULL,
        image TEXT NOT NULL,
        description TEXT NOT NULL,
        features JSONB NOT NULL DEFAULT '[]'::jsonb,
        ideal_for TEXT NOT NULL,
        opening_type TEXT NOT NULL,
        safety TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 5. Drive Systems
    await client.query(`
      CREATE TABLE IF NOT EXISTS drive_systems (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        image TEXT NOT NULL,
        badge TEXT NOT NULL,
        description TEXT NOT NULL,
        specs JSONB NOT NULL DEFAULT '[]'::jsonb,
        benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
        best_for TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 6. Shaft Components
    await client.query(`
      CREATE TABLE IF NOT EXISTS shaft_components (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        x NUMERIC(6,2) NOT NULL,
        y NUMERIC(6,2) NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
    `);

    // 7. Passenger Dimensions
    await client.query(`
      CREATE TABLE IF NOT EXISTS passenger_dimensions (
        id SERIAL PRIMARY KEY,
        persons INTEGER NOT NULL,
        load_kg INTEGER NOT NULL,
        car_center_w INTEGER NOT NULL,
        car_center_d INTEGER NOT NULL,
        well_center_w INTEGER NOT NULL,
        well_center_d INTEGER NOT NULL,
        car_side_w INTEGER NOT NULL,
        car_side_d INTEGER NOT NULL,
        well_side_w INTEGER NOT NULL,
        well_side_d INTEGER NOT NULL,
        entrance INTEGER NOT NULL,
        shaft_opening INTEGER NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
    `);

    // 8. Speed Clearances
    await client.query(`
      CREATE TABLE IF NOT EXISTS speed_clearances (
        id SERIAL PRIMARY KEY,
        speed TEXT NOT NULL,
        pit_depth INTEGER NOT NULL,
        overhead_min INTEGER NOT NULL,
        clear_door_opening INTEGER NOT NULL,
        below_lintel INTEGER NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
    `);

    // 9. Projects
    await client.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        location TEXT NOT NULL,
        category TEXT NOT NULL,
        specs TEXT NOT NULL,
        image TEXT NOT NULL,
        description TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 10. Reviews
    await client.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        author TEXT NOT NULL,
        role TEXT NOT NULL,
        company_or_project TEXT NOT NULL,
        city TEXT NOT NULL,
        lift_type TEXT NOT NULL,
        rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
        quote TEXT NOT NULL,
        date TEXT NOT NULL,
        published BOOLEAN NOT NULL DEFAULT TRUE,
        featured BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 11. Videos
    await client.query(`
      CREATE TABLE IF NOT EXISTS videos (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        url TEXT NOT NULL,
        thumbnail TEXT NOT NULL,
        placement TEXT NOT NULL CHECK (placement IN ('showcase', 'hero', 'story', 'projects', 'technology', 'doors', 'lifts', 'about')),
        duration TEXT NOT NULL DEFAULT '01:30',
        sort_order INTEGER NOT NULL DEFAULT 0,
        published BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Databases created before expanded video placements and sort_order were added
    await client.query(`
      ALTER TABLE videos
        ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
    `);
    await client.query(`
      ALTER TABLE videos
        DROP CONSTRAINT IF EXISTS videos_placement_check;
    `);
    await client.query(`
      ALTER TABLE videos
        ADD CONSTRAINT videos_placement_check
        CHECK (placement IN ('showcase', 'hero', 'story', 'projects', 'technology', 'doors', 'lifts', 'about'));
    `);

    // 12. Enquiries
    await client.query(`
      CREATE TABLE IF NOT EXISTS enquiries (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL,
        lift_type TEXT NOT NULL,
        capacity TEXT NOT NULL,
        floors TEXT NOT NULL,
        message TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Site Survey', 'Quoted', 'Won')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 13. Admin Users & Sessions
    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 14. Persistent uploaded media assets (images & short videos served via /api/media/:id)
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

    // --- Seed Idempotently (only insert if table is empty) ---

    // Site settings
    const sCount = await client.query('SELECT COUNT(*)::int AS c FROM site_settings');
    if (sCount.rows[0].c === 0) {
      await client.query(
        `INSERT INTO site_settings
          (id, brand_name, tagline, email, phone, whatsapp, instagram_handle, instagram_url, brochure_path, logo_path,
           hero_eyebrow, hero_headline_lead, hero_headline_accent, hero_headline_bottom, hero_subtitle,
           stats, engineering_notes)
         VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16::jsonb)`,
        [
          BRAND_INFO.name,
          BRAND_INFO.tagline,
          BRAND_INFO.email,
          BRAND_INFO.phone,
          BRAND_INFO.whatsapp,
          BRAND_INFO.instagramHandle,
          BRAND_INFO.instagramUrl,
          BRAND_INFO.brochurePath,
          BRAND_INFO.logoPath,
          'Manufacturer · Designing · Installation',
          'Practical and',
          'Stylish',
          'Lifts for Modern Spaces',
          'Precision-engineered Passenger, Hospital, Commercial, Residential, Home, Goods, Hydraulic, and MRL elevators serving Telangana & Andhra Pradesh.',
          JSON.stringify(STATS),
          JSON.stringify(ENGINEERING_NOTES),
        ]
      );
    }

    // Offices
    const oCount = await client.query('SELECT COUNT(*)::int AS c FROM office_locations');
    if (oCount.rows[0].c === 0) {
      for (let i = 0; i < OFFICE_LOCATIONS.length; i++) {
        const o = OFFICE_LOCATIONS[i];
        await client.query(
          `INSERT INTO office_locations (id, type, city, state, address, service_area, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [o.id, o.type, o.city, o.state, o.address, o.serviceArea, i]
        );
      }
    }

    // Lift categories
    const lcCount = await client.query('SELECT COUNT(*)::int AS c FROM lift_categories');
    if (lcCount.rows[0].c === 0) {
      for (let i = 0; i < LIFT_CATEGORIES.length; i++) {
        const l = LIFT_CATEGORIES[i];
        await client.query(
          `INSERT INTO lift_categories
            (id, slug, name, short_name, tagline, card_description, hero_image, gallery,
             capacity_range, speed_range, operation, efficiency, compliance, overview,
             highlights, specifications, recommended_doors, cabin_finishes, ideal_for, drive_options, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13,$14,$15::jsonb,$16::jsonb,$17::jsonb,$18::jsonb,$19::jsonb,$20::jsonb,$21)`,
          [
            l.id, l.slug, l.name, l.shortName, l.tagline, l.cardDescription, l.heroImage,
            JSON.stringify(l.gallery), l.capacityRange, l.speedRange, l.operation, l.efficiency,
            l.compliance, l.overview, JSON.stringify(l.highlights), JSON.stringify(l.specifications),
            JSON.stringify(l.recommendedDoors), JSON.stringify(l.cabinFinishes), JSON.stringify(l.idealFor),
            JSON.stringify(l.driveOptions), i,
          ]
        );
      }
    }

    // Doors
    const dCount = await client.query('SELECT COUNT(*)::int AS c FROM lift_doors');
    if (dCount.rows[0].c === 0) {
      for (let i = 0; i < LIFT_DOORS.length; i++) {
        const d = LIFT_DOORS[i];
        await client.query(
          `INSERT INTO lift_doors (id, name, category, material, image, description, features, ideal_for, opening_type, safety, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11)`,
          [d.id, d.name, d.category, d.material, d.image, d.description, JSON.stringify(d.features), d.idealFor, d.openingType, d.safety, i]
        );
      }
    }

    // Drive systems
    const drCount = await client.query('SELECT COUNT(*)::int AS c FROM drive_systems');
    if (drCount.rows[0].c === 0) {
      for (let i = 0; i < DRIVE_SYSTEMS.length; i++) {
        const dr = DRIVE_SYSTEMS[i];
        await client.query(
          `INSERT INTO drive_systems (id, name, subtitle, image, badge, description, specs, benefits, best_for, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10)`,
          [dr.id, dr.name, dr.subtitle, dr.image, dr.badge, dr.description, JSON.stringify(dr.specs), JSON.stringify(dr.benefits), dr.bestFor, i]
        );
      }
    }

    // Shaft components
    const scCount = await client.query('SELECT COUNT(*)::int AS c FROM shaft_components');
    if (scCount.rows[0].c === 0) {
      for (let i = 0; i < SHAFT_COMPONENTS.length; i++) {
        const c = SHAFT_COMPONENTS[i];
        await client.query(
          `INSERT INTO shaft_components (id, name, category, description, x, y, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [c.id, c.name, c.category, c.description, c.x, c.y, i]
        );
      }
    }

    // Passenger dimensions
    const pdCount = await client.query('SELECT COUNT(*)::int AS c FROM passenger_dimensions');
    if (pdCount.rows[0].c === 0) {
      for (let i = 0; i < PASSENGER_DIMENSIONS.length; i++) {
        const r = PASSENGER_DIMENSIONS[i];
        await client.query(
          `INSERT INTO passenger_dimensions
            (persons, load_kg, car_center_w, car_center_d, well_center_w, well_center_d,
             car_side_w, car_side_d, well_side_w, well_side_d, entrance, shaft_opening, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [r.persons, r.loadKg, r.carCenterW, r.carCenterD, r.wellCenterW, r.wellCenterD, r.carSideW, r.carSideD, r.wellSideW, r.wellSideD, r.entrance, r.shaftOpening, i]
        );
      }
    }

    // Speed clearances
    const spCount = await client.query('SELECT COUNT(*)::int AS c FROM speed_clearances');
    if (spCount.rows[0].c === 0) {
      for (let i = 0; i < SPEED_CLEARANCES.length; i++) {
        const s = SPEED_CLEARANCES[i];
        await client.query(
          `INSERT INTO speed_clearances (speed, pit_depth, overhead_min, clear_door_opening, below_lintel, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [s.speed, s.pitDepth, s.overheadMin, s.clearDoorOpening, s.belowLintel, i]
        );
      }
    }

    // Projects
    const pCount = await client.query('SELECT COUNT(*)::int AS c FROM projects');
    if (pCount.rows[0].c === 0) {
      for (let i = 0; i < PROJECTS.length; i++) {
        const p = PROJECTS[i];
        await client.query(
          `INSERT INTO projects (id, title, location, category, specs, image, description, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [p.id, p.title, p.location, p.category, p.specs, p.image, p.description, i]
        );
      }
    }

    // Reviews
    const rCount = await client.query('SELECT COUNT(*)::int AS c FROM reviews');
    if (rCount.rows[0].c === 0) {
      const seedReviews = [
        ['rev-1', 'Raghavendra Rao', 'Managing Director', 'Sai Classic Commercial Heights', 'Hyderabad', 'Commercial Lifts', 5, 'ESKO LIFTS delivered twin Montanari M67 elevators right on schedule. The ride smoothness, glass doors, and floor leveling precision exceeded our architect’s expectations.', '2026-10-14', true, true],
        ['rev-2', 'Dr. Kavitha Reddy', 'Chief Administrator', 'Kalyandurgam Multi-Specialty Care', 'Anantapur', 'Hospital Lifts', 5, 'Zero jerks during stretcher transit and spotless SS 304 hygiene finishes. Their local Anantapur team handled drawings, shaft alignment, and ARD testing seamlessly.', '2026-09-28', true, true],
        ['rev-3', 'Srinivasulu Naidu', 'Homeowner', 'Private Duplex Villa', 'Kurnool', 'Home Lifts', 5, 'Our elderly parents use the glass home lift effortlessly every day. Whisper-quiet single-phase operation and a sleek interior that blends perfectly with our staircase.', '2026-11-05', true, true],
        ['rev-4', 'Mahesh Kulkarni', 'Project Engineer', 'Sri Venkateswara Residency', 'Hyderabad', 'Passenger Lifts', 5, 'From initial CAD lift well plans to handover of our 8-person MRL passenger lift, communication was transparent and every millimeter matched the site specification.', '2026-08-19', true, true],
        ['rev-5', 'Pradeep Goud', 'Operations Head', 'Deccan Agro Logistics Hub', 'Kurnool', 'Goods Lifts', 4, 'Our 2-ton geared goods lift runs multiple shifts daily without a hitch. Reinforced chequered flooring and sturdy collapsible gates handle pallet loads cleanly.', '2026-07-11', true, false],
      ];
      for (const r of seedReviews) {
        await client.query(
          `INSERT INTO reviews (id, author, role, company_or_project, city, lift_type, rating, quote, date, published, featured)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
          r
        );
      }
    }

    // Videos
    const vCount = await client.query('SELECT COUNT(*)::int AS c FROM videos');
    if (vCount.rows[0].c === 0) {
      const seedVideos = [
        ['vid-mrl-glass', 'MRL Gearless Drive in Glass Shaft', 'MRL Lifts', 'Glass Shaft Installation', 'Compact gearless PMSM traction drive mounted cleanly inside a glass-and-wood-slat hoistway with no machine room.', '/videos/mrl-glass-shaft-drive.mp4', '/images/videos/mrl-glass-shaft-drive.jpg', 'technology', '0:36', 1, true],
        ['vid-machine-room', 'Traction Motor & Sheave Machine Room', 'Commercial Lifts', 'Machine Room', 'Overhead traction drive motor, grooved sheave, steel machine beams, wire ropes, and control panel inside a dedicated machine room.', '/videos/traction-machine-room.mp4', '/images/videos/traction-machine-room.jpg', 'technology', '0:21', 2, true],
        ['vid-home-glass-door', 'Glass-Door Villa Home Lift', 'Home Lifts', 'Private Residence', 'Finished G+1 residential lift featuring telescopic full-glass doors, marble cladding, and an amber Greek-key backlit ceiling.', '/videos/home-lift-telescopic-glass.mp4', '/images/videos/home-lift-telescopic-glass.jpg', 'showcase', '0:43', 1, true],
        ['vid-passenger-amber', 'G+5 Auto Glass Passenger Lift', 'Passenger Lifts', 'Apartment Complex (G+5)', 'Six-stop apartment elevator with tall center-opening glass auto doors, brushed stainless steel cabin, and twin amber backlit ceiling grids.', '/videos/passenger-auto-glass-g5.mp4', '/images/videos/passenger-auto-glass-g5.jpg', 'showcase', '0:44', 2, true],
        ['vid-project-g2-auto', 'G+2 Full-Glass Auto Door Lift', 'Passenger Lifts', 'Residential Building (G+2)', 'Three-stop residential passenger lift with full-height center-opening glass auto doors and diamond-mesh stainless steel interiors.', '/videos/passenger-full-glass-g2.mp4', '/images/videos/passenger-full-glass-g2.jpg', 'showcase', '0:35', 3, true],
        ['vid-showcase-swing', 'G+3 Residential Swing Door Lift', 'Residential Lifts', 'Apartment Building (G+3)', 'Four-stop residential lift featuring manual swing landing doors, collapsible gate, and marble-clad lobby finish.', '/videos/manual-swing-collapsible-door.mp4', '/images/videos/manual-swing-collapsible-door.jpg', 'showcase', '0:41', 4, true],
        ['vid-home-ride-demo', 'ESKO Home Lift — Smooth Ride Film', 'Home Lifts', 'Completed Residence', 'Smooth gimbal film inside and outside a completed through-floor ESKO home lift with 3D amber LED ceiling and etched glass doors.', '/videos/esko-home-lift-ride.mp4', '/images/videos/esko-home-lift-ride.jpg', 'story', '0:38', 1, true],
        ['vid-doors-collapsible', 'Swing & Collapsible Door Showcase', 'Residential Lifts', 'Apartment Building (G+3)', 'Four-stop residential lift demonstrating manual swing landing doors paired with an inner collapsible gate and marble-clad lobby.', '/videos/manual-swing-collapsible-door.mp4', '/images/videos/manual-swing-collapsible-door.jpg', 'doors', '0:41', 1, true],
        ['vid-shaft-build', 'Rooftop Shaft & Machine Room Build', 'Commercial Lifts', 'Active Project Site', 'Civil shaft and overhead machine room construction prepared for ESKO lift rail, motor, and door installation.', '/videos/site-masonry-shaft-wip.mp4', '/images/videos/site-masonry-shaft-wip.jpg', 'projects', '0:27', 1, true],
        ['vid-traction-inspection', 'Overhead Traction Drive Inspection', 'Passenger Lifts', 'Project Site (G+5)', 'Close-up hoistway inspection of the traction motor, yellow handwheel and sheave, suspension wire ropes, and control cabinet.', '/videos/overhead-traction-inspection.mp4', '/images/videos/overhead-traction-inspection.jpg', 'projects', '0:21', 2, true],
        ['vid-steel-frame-about', 'Steel Shaft Frame Fabrication', 'Residential Lifts', 'On-Site Installation', 'On-site fabrication of a welded steel lift shaft structure with guide rail brackets beside a residential building.', '/videos/outdoor-steel-shaft-build.mp4', '/images/videos/outdoor-steel-shaft-build.jpg', 'about', '0:12', 1, true],
      ];
      for (const v of seedVideos) {
        await client.query(
          `INSERT INTO videos (id, title, category, location, description, url, thumbnail, placement, duration, sort_order, published)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
          v
        );
      }
    }

    // Enquiries
    const eCount = await client.query('SELECT COUNT(*)::int AS c FROM enquiries');
    if (eCount.rows[0].c === 0) {
      await client.query(
        `INSERT INTO enquiries (id, name, phone, email, city, lift_type, capacity, floors, message, status)
         VALUES
          ('enq-1', 'Anil Kumar', '+91 98480 11223', 'anil.builders@example.com', 'Hyderabad', 'Passenger Lifts', '8 Persons (544 Kg)', 'G+5', 'Need center opening SS half-vision auto door shaft drawings for our new apartment block.', 'New'),
          ('enq-2', 'Lakshmi Narayana', '+91 94401 55678', 'lakshmi.home@example.com', 'Kurnool', 'Home Lifts', '4 Persons (272 Kg)', 'G+2', 'Looking for a compact glass hydraulic lift without rooftop machine room.', 'Site Survey')`
      );
    }

    // Default Admin User (esko / admin2026) — salted scrypt hash
    const aCount = await client.query('SELECT COUNT(*)::int AS c FROM admin_users');
    if (aCount.rows[0].c === 0) {
      await client.query(
        `INSERT INTO admin_users (username, password_hash, role) VALUES ($1, $2, 'admin')`,
        ['esko', hashPassword('admin2026')]
      );
    }

    await client.query('COMMIT');
    console.log('[DB] PostgreSQL schema initialized & seeded cleanly.');
    await enableRLS();
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[DB] Initialization failed:', err);
    throw err;
  } finally {
    client.release();
  }
}

// Run standalone if invoked directly
if (process.argv[1] && process.argv[1].endsWith('initDb.ts')) {
  initDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
