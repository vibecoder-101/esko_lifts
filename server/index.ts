import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { pool } from './db.ts';
import { hashPassword, initDatabase } from './initDb.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Real persistent upload folder on disk (falls back to /tmp on read-only serverless runtimes like Vercel)
const isServerless = Boolean(process.env.VERCEL);
const uploadsDir = isServerless
  ? path.join(os.tmpdir(), 'esko-uploads')
  : path.resolve(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB — safely under Vercel's 4.5 MB request body limit
const ALLOWED_UPLOAD_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);
const MEDIA_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_UPLOAD_MIMES.has((file.mimetype || '').toLowerCase())) {
      cb(null, true);
      return;
    }
    const err = new Error(
      'Unsupported file type. Upload a JPG, PNG, WebP, AVIF, GIF, MP4, WebM, or MOV file.'
    ) as Error & { status?: number };
    err.status = 400;
    cb(err);
  },
});

// --- Helpers to map snake_case Postgres rows to camelCase API objects ---
const mapSettings = (r: Record<string, any>) => ({
  brandName: r.brand_name,
  tagline: r.tagline,
  email: r.email,
  phone: r.phone,
  whatsapp: r.whatsapp,
  instagramHandle: r.instagram_handle,
  instagramUrl: r.instagram_url,
  brochurePath: r.brochure_path,
  logoPath: r.logo_path,
  heroEyebrow: r.hero_eyebrow,
  heroHeadlineLead: r.hero_headline_lead,
  heroHeadlineAccent: r.hero_headline_accent,
  heroHeadlineBottom: r.hero_headline_bottom,
  heroSubtitle: r.hero_subtitle,
  stats: r.stats || [],
  engineeringNotes: r.engineering_notes || [],
});

const mapOffice = (r: Record<string, any>) => ({
  id: r.id,
  type: r.type,
  city: r.city,
  state: r.state,
  address: r.address,
  serviceArea: r.service_area,
  sortOrder: r.sort_order,
});

const mapLift = (r: Record<string, any>) => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  shortName: r.short_name,
  tagline: r.tagline,
  cardDescription: r.card_description,
  heroImage: r.hero_image,
  gallery: r.gallery || [],
  capacityRange: r.capacity_range,
  speedRange: r.speed_range,
  operation: r.operation,
  efficiency: r.efficiency,
  compliance: r.compliance,
  overview: r.overview,
  highlights: r.highlights || [],
  specifications: r.specifications || [],
  recommendedDoors: r.recommended_doors || [],
  cabinFinishes: r.cabin_finishes || [],
  idealFor: r.ideal_for || [],
  driveOptions: r.drive_options || [],
});

const mapDoor = (r: Record<string, any>) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  material: r.material,
  image: r.image,
  description: r.description,
  features: r.features || [],
  idealFor: r.ideal_for,
  openingType: r.opening_type,
  safety: r.safety,
});

const mapDrive = (r: Record<string, any>) => ({
  id: r.id,
  name: r.name,
  subtitle: r.subtitle,
  image: r.image,
  badge: r.badge,
  description: r.description,
  specs: r.specs || [],
  benefits: r.benefits || [],
  bestFor: r.best_for,
});

const mapShaft = (r: Record<string, any>) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  description: r.description,
  x: Number(r.x),
  y: Number(r.y),
});

const mapDim = (r: Record<string, any>) => ({
  id: r.id,
  persons: r.persons,
  loadKg: r.load_kg,
  carCenterW: r.car_center_w,
  carCenterD: r.car_center_d,
  wellCenterW: r.well_center_w,
  wellCenterD: r.well_center_d,
  carSideW: r.car_side_w,
  carSideD: r.car_side_d,
  wellSideW: r.well_side_w,
  wellSideD: r.well_side_d,
  entrance: r.entrance,
  shaftOpening: r.shaft_opening,
});

const mapSpeed = (r: Record<string, any>) => ({
  id: r.id,
  speed: r.speed,
  pitDepth: r.pit_depth,
  overheadMin: r.overhead_min,
  clearDoorOpening: r.clear_door_opening,
  belowLintel: r.below_lintel,
});

const mapProject = (r: Record<string, any>) => ({
  id: r.id,
  title: r.title,
  location: r.location,
  category: r.category,
  specs: r.specs,
  image: r.image,
  description: r.description,
});

const mapReview = (r: Record<string, any>) => ({
  id: r.id,
  author: r.author,
  role: r.role,
  companyOrProject: r.company_or_project,
  city: r.city,
  liftType: r.lift_type,
  rating: r.rating,
  quote: r.quote,
  date: r.date,
  published: r.published,
  featured: r.featured,
});

const VIDEO_PLACEMENT_VALUES = [
  'showcase',
  'hero',
  'story',
  'projects',
  'technology',
  'doors',
  'lifts',
  'about',
] as const;

const isValidVideoPlacement = (value: unknown): value is (typeof VIDEO_PLACEMENT_VALUES)[number] =>
  typeof value === 'string' && (VIDEO_PLACEMENT_VALUES as readonly string[]).includes(value);

const parseSortOrder = (value: unknown, fallback = 0): number => {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
};

const mapVideo = (r: Record<string, any>) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  location: r.location,
  description: r.description,
  url: r.url,
  thumbnail: r.thumbnail,
  placement: r.placement,
  duration: r.duration,
  sortOrder: Number(r.sort_order ?? 0),
  published: r.published,
  createdAt: String(r.created_at).slice(0, 10),
});

const mapEnquiry = (r: Record<string, any>) => ({
  id: r.id,
  name: r.name,
  phone: r.phone,
  email: r.email,
  city: r.city,
  liftType: r.lift_type,
  capacity: r.capacity,
  floors: r.floors,
  message: r.message,
  status: r.status,
  createdAt: String(r.created_at).slice(0, 10),
});

function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: missing token' });
    return;
  }
  const result = await pool.query(
    `SELECT u.id, u.username, u.role
     FROM admin_sessions s
     JOIN admin_users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > NOW()`,
    [token]
  );
  if (result.rowCount === 0) {
    res.status(401).json({ error: 'Unauthorized: session expired' });
    return;
  }
  (req as any).adminUser = result.rows[0];
  next();
}

const wrap = (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

// --- HEALTH ---
app.get('/api/health', wrap(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true, database: 'esko_lifts' });
}));

// --- PUBLIC BOOTSTRAP: Everything loaded strictly from PostgreSQL ---
app.get('/api/bootstrap', wrap(async (_req, res) => {
  const [
    settingsR,
    officesR,
    liftsR,
    doorsR,
    drivesR,
    shaftR,
    dimsR,
    speedsR,
    projectsR,
    reviewsR,
    videosR,
  ] = await Promise.all([
    pool.query('SELECT * FROM site_settings WHERE id = 1'),
    pool.query('SELECT * FROM office_locations ORDER BY sort_order, id'),
    pool.query('SELECT * FROM lift_categories ORDER BY sort_order, id'),
    pool.query('SELECT * FROM lift_doors ORDER BY sort_order, id'),
    pool.query('SELECT * FROM drive_systems ORDER BY sort_order, id'),
    pool.query('SELECT * FROM shaft_components ORDER BY sort_order, id'),
    pool.query('SELECT * FROM passenger_dimensions ORDER BY sort_order, id'),
    pool.query('SELECT * FROM speed_clearances ORDER BY sort_order, id'),
    pool.query('SELECT * FROM projects ORDER BY sort_order, created_at DESC'),
    pool.query('SELECT * FROM reviews ORDER BY created_at DESC'),
    pool.query('SELECT * FROM videos ORDER BY sort_order ASC, created_at DESC'),
  ]);

  res.json({
    settings: settingsR.rows[0] ? mapSettings(settingsR.rows[0]) : null,
    offices: officesR.rows.map(mapOffice),
    lifts: liftsR.rows.map(mapLift),
    doors: doorsR.rows.map(mapDoor),
    drives: drivesR.rows.map(mapDrive),
    shaftComponents: shaftR.rows.map(mapShaft),
    passengerDimensions: dimsR.rows.map(mapDim),
    speedClearances: speedsR.rows.map(mapSpeed),
    projects: projectsR.rows.map(mapProject),
    reviews: reviewsR.rows.map(mapReview),
    videos: videosR.rows.map(mapVideo),
  });
}));

// --- AUTH ---
app.post('/api/auth/login', wrap(async (req, res) => {
  const { username, password } = req.body || {};
  const result = await pool.query(
    'SELECT id, username, password_hash, role FROM admin_users WHERE LOWER(username) = LOWER($1)',
    [String(username || '').trim()]
  );
  if (result.rowCount === 0 || !verifyPassword(String(password || ''), result.rows[0].password_hash)) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }
  const user = result.rows[0];
  const token = crypto.randomBytes(32).toString('hex');
  await pool.query(
    `INSERT INTO admin_sessions (token, user_id, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [token, user.id]
  );
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
}));

app.get('/api/auth/me', requireAdmin, wrap(async (req, res) => {
  res.json({ user: (req as any).adminUser });
}));

app.post('/api/auth/password', requireAdmin, wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const userId = (req as any).adminUser.id;
  if (String(newPassword || '').length < 10) {
    res.status(400).json({ error: 'The new password needs at least 10 characters' });
    return;
  }
  const r = await pool.query('SELECT password_hash FROM admin_users WHERE id = $1', [userId]);
  if (!verifyPassword(String(currentPassword || ''), r.rows[0].password_hash)) {
    res.status(400).json({ error: 'The current password is not correct' });
    return;
  }
  await pool.query('UPDATE admin_users SET password_hash = $1 WHERE id = $2', [hashPassword(String(newPassword)), userId]);
  // Sign out every other device that used the old password
  const token = (req.headers.authorization || '').slice(7).trim();
  await pool.query('DELETE FROM admin_sessions WHERE user_id = $1 AND token <> $2', [userId, token]);
  res.json({ ok: true });
}));

app.post('/api/auth/logout', wrap(async (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token) {
    await pool.query('DELETE FROM admin_sessions WHERE token = $1', [token]);
  }
  res.json({ ok: true });
}));

// --- PERSISTENT MEDIA UPLOADS (PostgreSQL media_assets — works locally & on Vercel) ---
const handleSingleUpload = (req: Request, res: Response, next: NextFunction) => {
  upload.single('file')(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({
          error:
            'File is larger than 4 MB. Photos are auto-compressed; for larger videos, trim/compress below 4 MB or paste a YouTube/Instagram link.',
        });
        return;
      }
      res.status(400).json({ error: err.message || 'Invalid file upload' });
      return;
    }
    const typed = err as Error & { status?: number };
    res.status(typed.status === 400 ? 400 : 500).json({
      error: typed.message || 'Could not process uploaded file',
    });
  });
};

app.post('/api/upload', requireAdmin, handleSingleUpload, wrap(async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  const mimeType = req.file.mimetype.toLowerCase();
  const id = `med_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
  await pool.query(
    `INSERT INTO media_assets (id, filename, mime_type, size_bytes, data)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, req.file.originalname, mimeType, req.file.size, req.file.buffer]
  );
  res.json({
    url: `/api/media/${id}`,
    id,
    filename: req.file.originalname,
    size: req.file.size,
    mimeType,
  });
}));

app.get('/api/media/:id', wrap(async (req, res) => {
  const id = String(req.params.id || '');
  if (!MEDIA_ID_PATTERN.test(id)) {
    res.status(400).json({ error: 'Invalid media ID' });
    return;
  }
  const r = await pool.query(
    'SELECT mime_type, size_bytes, data FROM media_assets WHERE id = $1',
    [id]
  );
  if (r.rowCount === 0) {
    res.status(404).json({ error: 'Media not found' });
    return;
  }
  const row = r.rows[0];
  const buf: Buffer = row.data;
  const total = buf.length;

  res.setHeader('Content-Type', row.mime_type);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Accept-Ranges', 'bytes');

  const rangeHeader = req.headers.range;
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (!match || (match[1] === '' && match[2] === '')) {
      res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
      return;
    }
    let start: number;
    let end: number;
    if (match[1] === '') {
      const suffix = Number(match[2]);
      if (!Number.isFinite(suffix) || suffix <= 0) {
        res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
        return;
      }
      start = Math.max(total - suffix, 0);
      end = total - 1;
    } else {
      start = Number(match[1]);
      end = match[2] === '' ? total - 1 : Math.min(Number(match[2]), total - 1);
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || start > end) {
      res.status(416).setHeader('Content-Range', `bytes */${total}`).end();
      return;
    }
    const chunk = buf.subarray(start, end + 1);
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', String(chunk.length));
    res.send(chunk);
    return;
  }

  res.setHeader('Content-Length', String(total));
  res.status(200).send(buf);
}));

app.delete('/api/media/:id', requireAdmin, wrap(async (req, res) => {
  const id = String(req.params.id || '');
  if (!MEDIA_ID_PATTERN.test(id)) {
    res.status(400).json({ error: 'Invalid media ID' });
    return;
  }
  const r = await pool.query('DELETE FROM media_assets WHERE id = $1 RETURNING id', [id]);
  if (r.rowCount === 0) {
    res.status(404).json({ error: 'Media not found' });
    return;
  }
  res.json({ ok: true });
}));

// --- PUBLIC ENQUIRY SUBMISSION ---
app.post('/api/enquiries', wrap(async (req, res) => {
  const { name, phone, email, city, liftType, capacity, floors, message } = req.body || {};
  const id = `enq-${Date.now()}`;
  const r = await pool.query(
    `INSERT INTO enquiries (id, name, phone, email, city, lift_type, capacity, floors, message, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'New') RETURNING *`,
    [id, name, phone, email || '', city || 'Hyderabad', liftType || 'Passenger Lifts', capacity || '', floors || '', message || '']
  );
  res.status(201).json(mapEnquiry(r.rows[0]));
}));

// --- ADMIN: SITE SETTINGS ---
app.put('/api/settings', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const r = await pool.query(
    `UPDATE site_settings SET
      brand_name = COALESCE($1, brand_name),
      tagline = COALESCE($2, tagline),
      email = COALESCE($3, email),
      instagram_handle = COALESCE($4, instagram_handle),
      instagram_url = COALESCE($5, instagram_url),
      hero_eyebrow = COALESCE($6, hero_eyebrow),
      hero_headline_lead = COALESCE($7, hero_headline_lead),
      hero_headline_accent = COALESCE($8, hero_headline_accent),
      hero_headline_bottom = COALESCE($9, hero_headline_bottom),
      hero_subtitle = COALESCE($10, hero_subtitle),
      stats = COALESCE($11::jsonb, stats),
      engineering_notes = COALESCE($12::jsonb, engineering_notes),
      phone = COALESCE($13, phone),
      whatsapp = COALESCE($14, whatsapp),
      updated_at = NOW()
     WHERE id = 1 RETURNING *`,
    [
      b.brandName ?? null,
      b.tagline ?? null,
      b.email ?? null,
      b.instagramHandle ?? null,
      b.instagramUrl ?? null,
      b.heroEyebrow ?? null,
      b.heroHeadlineLead ?? null,
      b.heroHeadlineAccent ?? null,
      b.heroHeadlineBottom ?? null,
      b.heroSubtitle ?? null,
      b.stats ? JSON.stringify(b.stats) : null,
      b.engineeringNotes ? JSON.stringify(b.engineeringNotes) : null,
      b.phone ?? null,
      b.whatsapp ?? null,
    ]
  );
  res.json(mapSettings(r.rows[0]));
}));

// --- ADMIN: ENQUIRIES ---
app.get('/api/enquiries', requireAdmin, wrap(async (_req, res) => {
  const r = await pool.query('SELECT * FROM enquiries ORDER BY created_at DESC');
  res.json(r.rows.map(mapEnquiry));
}));

app.patch('/api/enquiries/:id', requireAdmin, wrap(async (req, res) => {
  const { status } = req.body || {};
  const r = await pool.query(
    'UPDATE enquiries SET status = $1 WHERE id = $2 RETURNING *',
    [status, req.params.id]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapEnquiry(r.rows[0]));
}));

app.delete('/api/enquiries/:id', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM enquiries WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
}));

// --- ADMIN: REVIEWS CRUD ---
app.post('/api/reviews', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const id = `rev-${Date.now()}`;
  const date = new Date().toISOString().slice(0, 10);
  const r = await pool.query(
    `INSERT INTO reviews (id, author, role, company_or_project, city, lift_type, rating, quote, date, published, featured)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [id, b.author, b.role || '', b.companyOrProject || '', b.city || 'Hyderabad', b.liftType || 'Passenger Lifts', Number(b.rating || 5), b.quote, date, b.published ?? true, b.featured ?? true]
  );
  res.status(201).json(mapReview(r.rows[0]));
}));

app.put('/api/reviews/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const r = await pool.query(
    `UPDATE reviews SET
      author = COALESCE($1, author),
      role = COALESCE($2, role),
      company_or_project = COALESCE($3, company_or_project),
      city = COALESCE($4, city),
      lift_type = COALESCE($5, lift_type),
      rating = COALESCE($6, rating),
      quote = COALESCE($7, quote),
      published = COALESCE($8, published),
      featured = COALESCE($9, featured)
     WHERE id = $10 RETURNING *`,
    [b.author ?? null, b.role ?? null, b.companyOrProject ?? null, b.city ?? null, b.liftType ?? null, b.rating != null ? Number(b.rating) : null, b.quote ?? null, b.published ?? null, b.featured ?? null, req.params.id]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapReview(r.rows[0]));
}));

app.delete('/api/reviews/:id', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM reviews WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
}));

// --- ADMIN: VIDEOS CRUD ---
app.post('/api/videos', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const url = String(b.url ?? '').trim();
  if (!url) {
    res.status(400).json({ error: 'Video URL is required' });
    return;
  }
  const placement = b.placement ?? 'showcase';
  if (!isValidVideoPlacement(placement)) {
    res.status(400).json({
      error: `Invalid placement. Allowed values: ${VIDEO_PLACEMENT_VALUES.join(', ')}`,
    });
    return;
  }
  if (b.sortOrder !== undefined && b.sortOrder !== null && b.sortOrder !== '' && !Number.isFinite(Number(b.sortOrder))) {
    res.status(400).json({ error: 'Display order must be a valid number' });
    return;
  }
  const id = `vid-${Date.now()}`;
  const r = await pool.query(
    `INSERT INTO videos (id, title, category, location, description, url, thumbnail, placement, duration, sort_order, published)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [
      id,
      b.title,
      b.category || 'Commercial Lifts',
      b.location || 'Hyderabad',
      b.description || '',
      url,
      b.thumbnail || '/images/hero-seamless.jpg',
      placement,
      b.duration ?? '',
      parseSortOrder(b.sortOrder, 0),
      b.published ?? true,
    ]
  );
  res.status(201).json(mapVideo(r.rows[0]));
}));

app.put('/api/videos/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  if (b.placement !== undefined && b.placement !== null && !isValidVideoPlacement(b.placement)) {
    res.status(400).json({
      error: `Invalid placement. Allowed values: ${VIDEO_PLACEMENT_VALUES.join(', ')}`,
    });
    return;
  }
  let url: string | null = null;
  if (b.url !== undefined && b.url !== null) {
    url = String(b.url).trim();
    if (!url) {
      res.status(400).json({ error: 'Video URL cannot be empty' });
      return;
    }
  }
  let sortOrder: number | null = null;
  if (b.sortOrder !== undefined && b.sortOrder !== null && b.sortOrder !== '') {
    if (!Number.isFinite(Number(b.sortOrder))) {
      res.status(400).json({ error: 'Display order must be a valid number' });
      return;
    }
    sortOrder = Math.trunc(Number(b.sortOrder));
  }
  const r = await pool.query(
    `UPDATE videos SET
      title = COALESCE($1, title),
      category = COALESCE($2, category),
      location = COALESCE($3, location),
      description = COALESCE($4, description),
      url = COALESCE($5, url),
      thumbnail = COALESCE($6, thumbnail),
      placement = COALESCE($7, placement),
      duration = COALESCE($8, duration),
      sort_order = COALESCE($9, sort_order),
      published = COALESCE($10, published)
     WHERE id = $11 RETURNING *`,
    [
      b.title ?? null,
      b.category ?? null,
      b.location ?? null,
      b.description ?? null,
      url,
      b.thumbnail ?? null,
      b.placement ?? null,
      b.duration ?? null,
      sortOrder,
      b.published ?? null,
      req.params.id,
    ]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapVideo(r.rows[0]));
}));

app.delete('/api/videos/:id', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM videos WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
}));

// --- ADMIN: OFFICES CRUD ---
app.post('/api/offices', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const id = `off-${Date.now()}`;
  const r = await pool.query(
    `INSERT INTO office_locations (id, type, city, state, address, service_area, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6, COALESCE((SELECT MAX(sort_order)+1 FROM office_locations),0)) RETURNING *`,
    [id, b.type || 'Branch Office', b.city, b.state || '', b.address, b.serviceArea || b.city]
  );
  res.status(201).json(mapOffice(r.rows[0]));
}));

app.put('/api/offices/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const r = await pool.query(
    `UPDATE office_locations SET
      type = COALESCE($1, type),
      city = COALESCE($2, city),
      state = COALESCE($3, state),
      address = COALESCE($4, address),
      service_area = COALESCE($5, service_area)
     WHERE id = $6 RETURNING *`,
    [b.type ?? null, b.city ?? null, b.state ?? null, b.address ?? null, b.serviceArea ?? null, req.params.id]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapOffice(r.rows[0]));
}));

app.delete('/api/offices/:id', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM office_locations WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
}));

// --- ADMIN: PROJECTS CRUD ---
app.post('/api/projects', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const id = `prj-${Date.now()}`;
  const r = await pool.query(
    `INSERT INTO projects (id, title, location, category, specs, image, description, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7, COALESCE((SELECT MAX(sort_order)+1 FROM projects),0)) RETURNING *`,
    [id, b.title, b.location, b.category, b.specs || '', b.image || '/images/lift-commercial.jpg', b.description || '']
  );
  res.status(201).json(mapProject(r.rows[0]));
}));

app.put('/api/projects/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const r = await pool.query(
    `UPDATE projects SET
      title = COALESCE($1, title),
      location = COALESCE($2, location),
      category = COALESCE($3, category),
      specs = COALESCE($4, specs),
      image = COALESCE($5, image),
      description = COALESCE($6, description)
     WHERE id = $7 RETURNING *`,
    [b.title ?? null, b.location ?? null, b.category ?? null, b.specs ?? null, b.image ?? null, b.description ?? null, req.params.id]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapProject(r.rows[0]));
}));

app.delete('/api/projects/:id', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
}));

// --- ADMIN: LIFT DOORS CRUD ---
app.post('/api/doors', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const id = `door-${Date.now()}`;
  const r = await pool.query(
    `INSERT INTO lift_doors (id, name, category, material, image, description, features, ideal_for, opening_type, safety, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10, COALESCE((SELECT MAX(sort_order)+1 FROM lift_doors),0)) RETURNING *`,
    [id, b.name, b.category || 'Automatic', b.material || '', b.image || '/images/catalog/door-ss-half-vision.png', b.description || '', JSON.stringify(b.features || []), b.idealFor || '', b.openingType || '', b.safety || '']
  );
  res.status(201).json(mapDoor(r.rows[0]));
}));

app.put('/api/doors/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const r = await pool.query(
    `UPDATE lift_doors SET
      name = COALESCE($1, name),
      category = COALESCE($2, category),
      material = COALESCE($3, material),
      image = COALESCE($4, image),
      description = COALESCE($5, description),
      features = COALESCE($6::jsonb, features),
      ideal_for = COALESCE($7, ideal_for),
      opening_type = COALESCE($8, opening_type),
      safety = COALESCE($9, safety),
      updated_at = NOW()
     WHERE id = $10 RETURNING *`,
    [b.name ?? null, b.category ?? null, b.material ?? null, b.image ?? null, b.description ?? null, b.features ? JSON.stringify(b.features) : null, b.idealFor ?? null, b.openingType ?? null, b.safety ?? null, req.params.id]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapDoor(r.rows[0]));
}));

app.delete('/api/doors/:id', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM lift_doors WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
}));

// --- ADMIN: DRIVE SYSTEMS CRUD ---
app.put('/api/drives/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const r = await pool.query(
    `UPDATE drive_systems SET
      name = COALESCE($1, name),
      subtitle = COALESCE($2, subtitle),
      badge = COALESCE($3, badge),
      description = COALESCE($4, description),
      best_for = COALESCE($5, best_for),
      specs = COALESCE($6::jsonb, specs),
      benefits = COALESCE($7::jsonb, benefits),
      updated_at = NOW()
     WHERE id = $8 RETURNING *`,
    [b.name ?? null, b.subtitle ?? null, b.badge ?? null, b.description ?? null, b.bestFor ?? null, b.specs ? JSON.stringify(b.specs) : null, b.benefits ? JSON.stringify(b.benefits) : null, req.params.id]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapDrive(r.rows[0]));
}));

// --- ADMIN: LIFT CATEGORIES UPDATE ---
app.put('/api/lifts/:id', requireAdmin, wrap(async (req, res) => {
  const b = req.body || {};
  const r = await pool.query(
    `UPDATE lift_categories SET
      name = COALESCE($1, name),
      short_name = COALESCE($2, short_name),
      tagline = COALESCE($3, tagline),
      card_description = COALESCE($4, card_description),
      capacity_range = COALESCE($5, capacity_range),
      speed_range = COALESCE($6, speed_range),
      overview = COALESCE($7, overview),
      hero_image = COALESCE($8, hero_image),
      highlights = COALESCE($9::jsonb, highlights),
      specifications = COALESCE($10::jsonb, specifications),
      updated_at = NOW()
     WHERE id = $11 RETURNING *`,
    [b.name ?? null, b.shortName ?? null, b.tagline ?? null, b.cardDescription ?? null, b.capacityRange ?? null, b.speedRange ?? null, b.overview ?? null, b.heroImage ?? null, b.highlights ? JSON.stringify(b.highlights) : null, b.specifications ? JSON.stringify(b.specifications) : null, req.params.id]
  );
  if (r.rowCount === 0) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(mapLift(r.rows[0]));
}));

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API ERROR]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// Export Express app for Vercel Serverless Functions
export default app;

// Start standalone HTTP server only when executed directly (local dev / VPS)
const isDirectRun = Boolean(
  process.argv[1] &&
    (process.argv[1].endsWith('server/index.ts') ||
      process.argv[1].endsWith('server\\index.ts') ||
      process.argv[1].endsWith('server/index.js') ||
      process.argv[1].endsWith('server\\index.js'))
);

if (isDirectRun && !isServerless) {
  initDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`[API] ESKO LIFTS PostgreSQL API running at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('[API] Failed to start:', err);
      process.exit(1);
    });
}
