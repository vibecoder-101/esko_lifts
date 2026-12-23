import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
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

export type VideoPlacement = 'hero' | 'showcase' | 'story';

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

export function parseVideoUrl(url: string): {
  type: 'youtube' | 'vimeo' | 'direct';
  embedUrl: string;
} {
  const trimmed = (url || '').trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      type: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }
  return { type: 'direct', embedUrl: trimmed };
}

export function getYoutubeThumb(url: string): string | null {
  const ytMatch = (url || '').match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return ytMatch ? `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg` : null;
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

  // --- Real Server File Upload ---
  const uploadFile = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
      body: fd,
    });
    if (!res.ok) throw new Error('File upload failed');
    const data = await res.json();
    return data.url;
  };

  // --- Settings ---
  const updateSettings = async (patch: Partial<SiteSettings>) => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update settings');
    setSettings(await res.json());
  };

  // --- Reviews ---
  const addReview = async (review: Omit<ReviewItem, 'id' | 'date'>) => {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(review),
    });
    if (!res.ok) throw new Error('Failed to add review');
    const created = await res.json();
    setReviews((prev) => [created, ...prev]);
  };

  const updateReview = async (id: string, patch: Partial<ReviewItem>) => {
    const res = await fetch(`/api/reviews/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update review');
    const updated = await res.json();
    setReviews((prev) => prev.map((r) => (r.id === id ? updated : r)));
  };

  const deleteReview = async (id: string) => {
    const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to delete review');
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  // --- Videos ---
  const addVideo = async (video: Omit<VideoItem, 'id' | 'createdAt'>) => {
    const res = await fetch('/api/videos', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(video),
    });
    if (!res.ok) throw new Error('Failed to add video');
    const created = await res.json();
    setVideos((prev) => [created, ...prev]);
  };

  const updateVideo = async (id: string, patch: Partial<VideoItem>) => {
    const res = await fetch(`/api/videos/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update video');
    const updated = await res.json();
    setVideos((prev) => prev.map((v) => (v.id === id ? updated : v)));
  };

  const deleteVideo = async (id: string) => {
    const res = await fetch(`/api/videos/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to delete video');
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  // --- Offices ---
  const addOffice = async (office: Omit<OfficeLocation, 'id'>) => {
    const res = await fetch('/api/offices', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(office),
    });
    if (!res.ok) throw new Error('Failed to add office');
    const created = await res.json();
    setOffices((prev) => [...prev, created]);
  };

  const updateOffice = async (id: string, patch: Partial<OfficeLocation>) => {
    const res = await fetch(`/api/offices/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update office');
    const updated = await res.json();
    setOffices((prev) => prev.map((o) => (o.id === id ? updated : o)));
  };

  const deleteOffice = async (id: string) => {
    const res = await fetch(`/api/offices/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to delete office');
    setOffices((prev) => prev.filter((o) => o.id !== id));
  };

  // --- Projects ---
  const addProject = async (project: Omit<ProjectItem, 'id'>) => {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(project),
    });
    if (!res.ok) throw new Error('Failed to add project');
    const created = await res.json();
    setProjects((prev) => [created, ...prev]);
  };

  const updateProject = async (id: string, patch: Partial<ProjectItem>) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update project');
    const updated = await res.json();
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  const deleteProject = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to delete project');
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // --- Doors ---
  const addDoor = async (door: Omit<LiftDoor, 'id'>) => {
    const res = await fetch('/api/doors', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(door),
    });
    if (!res.ok) throw new Error('Failed to add door');
    const created = await res.json();
    setDoors((prev) => [...prev, created]);
  };

  const updateDoor = async (id: string, patch: Partial<LiftDoor>) => {
    const res = await fetch(`/api/doors/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update door');
    const updated = await res.json();
    setDoors((prev) => prev.map((d) => (d.id === id ? updated : d)));
  };

  const deleteDoor = async (id: string) => {
    const res = await fetch(`/api/doors/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to delete door');
    setDoors((prev) => prev.filter((d) => d.id !== id));
  };

  // --- Drives & Lifts ---
  const updateDrive = async (id: string, patch: Partial<DriveSystem>) => {
    const res = await fetch(`/api/drives/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update drive system');
    const updated = await res.json();
    setDrives((prev) => prev.map((d) => (d.id === id ? updated : d)));
  };

  const updateLift = async (id: string, patch: Partial<LiftCategory>) => {
    const res = await fetch(`/api/lifts/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error('Failed to update lift category');
    const updated = await res.json();
    setLifts((prev) => prev.map((l) => (l.id === id ? updated : l)));
  };

  // --- Enquiries ---
  const addEnquiry = async (enquiry: Omit<EnquiryItem, 'id' | 'status' | 'createdAt'>) => {
    const res = await fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiry),
    });
    if (!res.ok) throw new Error('Failed to submit enquiry');
    const created = await res.json();
    setEnquiries((prev) => [created, ...prev]);
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update status');
    const updated = await res.json();
    setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
  };

  const deleteEnquiry = async (id: string) => {
    const res = await fetch(`/api/enquiries/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (!res.ok) throw new Error('Failed to delete enquiry');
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
        addReview,
        updateReview,
        deleteReview,
        addVideo,
        updateVideo,
        deleteVideo,
        addOffice,
        updateOffice,
        deleteOffice,
        addProject,
        updateProject,
        deleteProject,
        addDoor,
        updateDoor,
        deleteDoor,
        updateDrive,
        updateLift,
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
