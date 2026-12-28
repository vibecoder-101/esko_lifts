import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import type {
  DimensionRow,
  DriveSystem,
  LiftCategory,
  LiftDoor,
  OfficeLocation,
  ShaftComponent,
  SpeedClearanceRow,
} from '../data/eskoData';

export interface SiteSettings {
  brandName: string;
  tagline: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  instagramHandle: string;
  instagramUrl: string;
  brochurePath: string;
  logoPath: string;
  heroEyebrow: string;
  heroHeadlineLead: string;
  heroHeadlineAccent: string;
  heroHeadlineBottom: string;
  heroSubtitle: string;
  stats: { value: string; label: string; icon: string }[];
  engineeringNotes: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  location: string;
  category: string;
  specs: string;
  image: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  companyOrProject: string;
  city: string;
  liftType: string;
  rating: number;
  quote: string;
  date: string;
  published: boolean;
  featured: boolean;
}

export type VideoPlacement =
  | 'showcase'
  | 'hero'
  | 'story'
  | 'projects'
  | 'technology'
  | 'doors'
  | 'lifts'
  | 'about';

export interface VideoPlacementMeta {
  value: VideoPlacement;
  label: string;
  shortLabel: string;
  section: string;
  description: string;
  /** How many published videos fit cleanly in this section's current layout. */
  recommendedMax: number;
  /** True when the website only displays the #1 published video in this slot. */
  singleSlot?: boolean;
  /** Clear guidance shown to admins about space available on the page. */
  layoutHint: string;
  /** Public route where admins can inspect the assigned video(s). */
  livePath: string;
  /** Short hint explaining exactly where to find the video on that page. */
  whereToFind: string;
  directOnly?: boolean;
}

export const VIDEO_PLACEMENTS: readonly VideoPlacementMeta[] = [
  {
    value: 'showcase',
    label: 'Home · Installations Section',
    shortLabel: 'Installations',
    section: 'Home',
    description: 'Featured project reels inside the Watch Our Installations band on the home page.',
    recommendedMax: 4,
    layoutHint: '4 videos fill one clean, continuously playing row on the homepage.',
    livePath: '/#installations',
    whereToFind: 'Scroll to “Watch Our Installations” on the Home page.',
  },
  {
    value: 'hero',
    label: 'Home · Hero Background',
    shortLabel: 'Hero BG',
    section: 'Home',
    description: 'Muted looping background film behind the home hero (direct MP4/WebM file only).',
    recommendedMax: 1,
    singleSlot: true,
    layoutHint: 'Only 1 video plays at a time behind the Home hero. Extra videos stay saved as backups.',
    livePath: '/',
    whereToFind: 'Plays automatically as the background of the top Home hero.',
    directOnly: true,
  },
  {
    value: 'story',
    label: 'Home · Brand Film & Story Modal',
    shortLabel: 'Brand Story',
    section: 'Home',
    description: 'Plays inside the Brand Film & Story modal opened from the home page hero.',
    recommendedMax: 1,
    singleSlot: true,
    layoutHint: 'Only 1 video plays inside the Brand Film & Story popup. Extra videos stay saved as backups.',
    livePath: '/',
    whereToFind: 'On the Home page hero, click the “Brand Film & Story” button beside “Explore Our Lifts”.',
  },
  {
    value: 'projects',
    label: 'Projects Page · Site Reels',
    shortLabel: 'Projects',
    section: 'Projects',
    description: 'On-site progress, shaft build, and commissioning clips on the Projects page.',
    recommendedMax: 10,
    layoutHint: 'Supports up to 10 videos in a balanced responsive gallery (auto-adapts rows with no empty gaps).',
    livePath: '/projects',
    whereToFind: 'Scroll to “From the Job Site” on the Projects page.',
  },
  {
    value: 'technology',
    label: 'Technology Page · Engineering & Drives',
    shortLabel: 'Technology',
    section: 'Technology',
    description: 'Drive motors, machine rooms, and mechanism walkthroughs on the Technology page.',
    recommendedMax: 2,
    layoutHint: 'Best with 2 videos (landscape + portrait split on Technology).',
    livePath: '/technology#engineering-videos',
    whereToFind: 'Click “05 Videos” in the Technology page navigation bar.',
  },
  {
    value: 'doors',
    label: 'Doors Page · Doors & Cabins',
    shortLabel: 'Doors',
    section: 'Doors',
    description: 'Door operation and cabin interior showcases on the Doors page.',
    recommendedMax: 3,
    layoutHint: 'Best with 1–3 videos (1 shows featured; 2–3 form a balanced row).',
    livePath: '/doors',
    whereToFind: 'Scroll to “Door Operation Walkthrough” below the door catalogue.',
  },
  {
    value: 'lifts',
    label: 'Lifts Page · Lift Categories in Action',
    shortLabel: 'Lifts',
    section: 'Lifts',
    description: 'Lift category walkthroughs shown on the Lifts catalog page.',
    recommendedMax: 3,
    layoutHint: 'Best with 1–3 videos. Section stays hidden automatically when empty.',
    livePath: '/lifts',
    whereToFind: 'Scroll to “Elevators in Motion” on the Lifts page.',
  },
  {
    value: 'about',
    label: 'About Page · Fieldwork & Fabrication',
    shortLabel: 'About',
    section: 'About',
    description: 'Team fieldwork and steel shaft fabrication clips on the About page.',
    recommendedMax: 2,
    layoutHint: 'Best with 1–2 videos between Workflow and Offices & Contact.',
    livePath: '/about',
    whereToFind: 'Scroll to “Built On Site by Our Team” on the About page.',
  },
] as const;

export const VIDEO_PLACEMENT_LABEL: Record<VideoPlacement, string> = VIDEO_PLACEMENTS.reduce(
  (acc, item) => {
    acc[item.value] = item.label;
    return acc;
  },
  {} as Record<VideoPlacement, string>
);

export interface VideoItem {
  id: string;
  title: string;
  category: string;
  location: string;
  description: string;
  url: string;
  thumbnail: string;
  placement: VideoPlacement;
  duration: string;
  sortOrder: number;
  published: boolean;
  createdAt: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Site Survey' | 'Quoted' | 'Won';

export interface EnquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  liftType: string;
  capacity: string;
  floors: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  username: string;
  role: string;
}

interface EskoStoreContextValue {
  loading: boolean;
  error: string | null;
  settings: SiteSettings | null;
  offices: OfficeLocation[];
  lifts: LiftCategory[];
  doors: LiftDoor[];
  drives: DriveSystem[];
  shaftComponents: ShaftComponent[];
  passengerDimensions: DimensionRow[];
  speedClearances: SpeedClearanceRow[];
  projects: ProjectItem[];
  reviews: ReviewItem[];
  videos: VideoItem[];
  enquiries: EnquiryItem[];

  // Auth
  adminUser: AdminUser | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;

  // Reload
  refreshAll: () => Promise<void>;
  refreshEnquiries: () => Promise<void>;

  // File Upload to disk
  uploadFile: (file: File) => Promise<string>;

  // Mutations (all persisted directly to PostgreSQL)
  updateSettings: (patch: Partial<SiteSettings>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  addReview: (review: Omit<ReviewItem, 'id' | 'date'>) => Promise<void>;
  updateReview: (id: string, patch: Partial<ReviewItem>) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  addVideo: (video: Omit<VideoItem, 'id' | 'createdAt'>) => Promise<void>;
  updateVideo: (id: string, patch: Partial<VideoItem>) => Promise<void>;
  deleteVideo: (id: string) => Promise<void>;

  addOffice: (office: Omit<OfficeLocation, 'id'>) => Promise<void>;
  updateOffice: (id: string, patch: Partial<OfficeLocation>) => Promise<void>;
  deleteOffice: (id: string) => Promise<void>;

  addProject: (project: Omit<ProjectItem, 'id'>) => Promise<void>;
  updateProject: (id: string, patch: Partial<ProjectItem>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  addDoor: (door: Omit<LiftDoor, 'id'>) => Promise<void>;
  updateDoor: (id: string, patch: Partial<LiftDoor>) => Promise<void>;
  deleteDoor: (id: string) => Promise<void>;

  updateDrive: (id: string, patch: Partial<DriveSystem>) => Promise<void>;
  updateLift: (id: string, patch: Partial<LiftCategory>) => Promise<void>;

  addEnquiry: (enquiry: Omit<EnquiryItem, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => Promise<void>;
  deleteEnquiry: (id: string) => Promise<void>;
}

const TOKEN_KEY = 'esko_admin_token_v1';

const YOUTUBE_URL =
  /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/;
const INSTAGRAM_URL = /instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(p|reels?|tv)\/([A-Za-z0-9_-]+)/;

export type VideoSource = 'youtube' | 'vimeo' | 'instagram' | 'direct';

export function parseVideoUrl(url: string): {
  type: VideoSource;
  embedUrl: string;
  /** Reels and Shorts are filmed upright and need a tall player. */
  vertical: boolean;
} {
  const trimmed = (url || '').trim();
  const youtube = trimmed.match(YOUTUBE_URL);
  if (youtube) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${youtube[1]}?autoplay=1&rel=0`,
      vertical: trimmed.includes('/shorts/'),
    };
  }
  const instagram = trimmed.match(INSTAGRAM_URL);
  if (instagram) {
    const kind = instagram[1] === 'reels' ? 'reel' : instagram[1];
    return {
      type: 'instagram',
      embedUrl: `https://www.instagram.com/${kind}/${instagram[2]}/embed/`,
      vertical: true,
    };
  }
  const vimeo = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) {
    return {
      type: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1`,
      vertical: false,
    };
  }
  return { type: 'direct', embedUrl: trimmed, vertical: false };
}

export function getYoutubeThumb(url: string): string | null {
  const match = (url || '').match(YOUTUBE_URL);
  return match ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null;
}

const EskoStoreContext = createContext<EskoStoreContextValue | null>(null);

export function EskoStoreProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [offices, setOffices] = useState<OfficeLocation[]>([]);
  const [lifts, setLifts] = useState<LiftCategory[]>([]);
  const [doors, setDoors] = useState<LiftDoor[]>([]);
  const [drives, setDrives] = useState<DriveSystem[]>([]);
  const [shaftComponents, setShaftComponents] = useState<ShaftComponent[]>([]);
  const [passengerDimensions, setPassengerDimensions] = useState<DimensionRow[]>([]);
  const [speedClearances, setSpeedClearances] = useState<SpeedClearanceRow[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  const getToken = () => localStorage.getItem(TOKEN_KEY) || '';

  const authHeaders = useCallback((): HeadersInit => {
    const t = getToken();
    return {
      'Content-Type': 'application/json',
      ...(t ? { Authorization: `Bearer ${t}` } : {}),
    };
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error(`API error (${res.status})`);
      const data = await res.json();
      setSettings(data.settings);
      setOffices(data.offices || []);
      setLifts(data.lifts || []);
      setDoors(data.doors || []);
      setDrives(data.drives || []);
      setShaftComponents(data.shaftComponents || []);
      setPassengerDimensions(data.passengerDimensions || []);
      setSpeedClearances(data.speedClearances || []);
      setProjects(data.projects || []);
      setReviews(data.reviews || []);
      setVideos(data.videos || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load data from PostgreSQL API');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshEnquiries = useCallback(async () => {
    const t = getToken();
    if (!t) return;
    const res = await fetch('/api/enquiries', {
      headers: { Authorization: `Bearer ${t}` },
    });
    if (res.ok) {
      setEnquiries(await res.json());
    }
  }, []);

  // Load everything from PostgreSQL on app mount
  useEffect(() => {
    refreshAll();
    const t = getToken();
    if (t) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${t}` } })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => {
          setAdminUser(d.user);
          return refreshEnquiries();
        })
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
          setAdminUser(null);
        });
    }
  }, [refreshAll, refreshEnquiries]);

  // --- Auth ---
  const login = async (username: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Invalid credentials');
    }
    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
    setAdminUser(data.user);
    await refreshEnquiries();
  };

  const logout = async () => {
    const t = getToken();
    if (t) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${t}` },
      }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    setAdminUser(null);
    setEnquiries([]);
  };

  /** Calls the API and turns failures into a message the admin can act on. */
  const request = async (path: string, method: string, body?: unknown) => {
    const isFile = body instanceof FormData;
    const res = await fetch(`/api/${path}`, {
      method,
      headers: isFile ? { Authorization: `Bearer ${getToken()}` } : authHeaders(),
      body: body === undefined || isFile ? (body as FormData | undefined) : JSON.stringify(body),
    });
    if (res.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      setAdminUser(null);
      throw new Error('Your session has ended. Please sign in again.');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || 'Could not save. Please try again.');
    return data;
  };

  const uploadFile = async (file: File): Promise<string> => {
    const form = new FormData();
    form.append('file', file);
    return (await request('upload', 'POST', form)).url;
  };

  const updateSettings = async (patch: Partial<SiteSettings>) =>
    setSettings(await request('settings', 'PUT', patch));

  const changePassword = async (currentPassword: string, newPassword: string) => {
    await request('auth/password', 'POST', { currentPassword, newPassword });
  };

  /** Add, update and delete for one list, kept in step with the database. */
  function listActions<T extends { id: string }, New>(
    path: string,
    setList: Dispatch<SetStateAction<T[]>>,
    addTo: 'start' | 'end' = 'start'
  ) {
    return {
      add: async (item: New) => {
        const created: T = await request(path, 'POST', item);
        setList((prev) => (addTo === 'start' ? [created, ...prev] : [...prev, created]));
      },
      update: async (id: string, patch: Partial<T>) => {
        const updated: T = await request(`${path}/${id}`, 'PUT', patch);
        setList((prev) => prev.map((item) => (item.id === id ? updated : item)));
      },
      remove: async (id: string) => {
        await request(`${path}/${id}`, 'DELETE');
        setList((prev) => prev.filter((item) => item.id !== id));
      },
    };
  }

  const reviewActions = listActions<ReviewItem, Omit<ReviewItem, 'id' | 'date'>>('reviews', setReviews);
  const videoActions = listActions<VideoItem, Omit<VideoItem, 'id' | 'createdAt'>>('videos', setVideos);
  const projectActions = listActions<ProjectItem, Omit<ProjectItem, 'id'>>('projects', setProjects);
  const officeActions = listActions<OfficeLocation, Omit<OfficeLocation, 'id'>>('offices', setOffices, 'end');
  const doorActions = listActions<LiftDoor, Omit<LiftDoor, 'id'>>('doors', setDoors, 'end');
  const driveActions = listActions<DriveSystem, never>('drives', setDrives);
  const liftActions = listActions<LiftCategory, never>('lifts', setLifts);

  const addEnquiry = async (enquiry: Omit<EnquiryItem, 'id' | 'status' | 'createdAt'>) => {
    const created: EnquiryItem = await request('enquiries', 'POST', enquiry);
    setEnquiries((prev) => [created, ...prev]);
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const updated: EnquiryItem = await request(`enquiries/${id}`, 'PATCH', { status });
    setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
  };

  const deleteEnquiry = async (id: string) => {
    await request(`enquiries/${id}`, 'DELETE');
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <EskoStoreContext.Provider
      value={{
        loading,
        error,
        settings,
        offices,
        lifts,
        doors,
        drives,
        shaftComponents,
        passengerDimensions,
        speedClearances,
        projects,
        reviews,
        videos,
        enquiries,
        adminUser,
        login,
        logout,
        refreshAll,
        refreshEnquiries,
        uploadFile,
        updateSettings,
        changePassword,
        addReview: reviewActions.add,
        updateReview: reviewActions.update,
        deleteReview: reviewActions.remove,
        addVideo: videoActions.add,
        updateVideo: videoActions.update,
        deleteVideo: videoActions.remove,
        addOffice: officeActions.add,
        updateOffice: officeActions.update,
        deleteOffice: officeActions.remove,
        addProject: projectActions.add,
        updateProject: projectActions.update,
        deleteProject: projectActions.remove,
        addDoor: doorActions.add,
        updateDoor: doorActions.update,
        deleteDoor: doorActions.remove,
        updateDrive: driveActions.update,
        updateLift: liftActions.update,
        addEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
      }}
    >
      {children}
    </EskoStoreContext.Provider>
  );
}

export function useEskoStore() {
  const ctx = useContext(EskoStoreContext);
  if (!ctx) throw new Error('useEskoStore must be used inside EskoStoreProvider');
  return ctx;
}
