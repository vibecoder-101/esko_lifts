import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Film,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Play,
  Plus,
  Settings,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  getYoutubeThumb,
  useEskoStore,
  type EnquiryStatus,
  type ProjectItem,
  type ReviewItem,
  type VideoItem,
  type VideoPlacement,
} from '../context/EskoStoreContext';
import type { OfficeLocation } from '../data/eskoData';
import EskoLogoVector from '../components/EskoLogoVector';
import VideoLightboxModal from '../components/VideoLightboxModal';

type AdminTab = 'overview' | 'settings' | 'reviews' | 'videos' | 'projects' | 'offices' | 'enquiries';

const THUMB_PRESETS = [
  { label: 'Panoramic Atrium', path: '/images/hero-seamless.jpg' },
  { label: 'Luxury Cabin', path: '/images/cabin-luxury.jpg' },
  { label: 'Commercial Bank', path: '/images/lift-commercial.jpg' },
  { label: 'Hospital Stretcher', path: '/images/lift-hospital.jpg' },
  { label: 'Home Glass Villa', path: '/images/lift-home.jpg' },
  { label: 'Hydraulic Showroom', path: '/images/lift-hydraulic.jpg' },
  { label: 'Goods Freight', path: '/images/lift-goods.jpg' },
];

const STATUS_BADGE: Record<EnquiryStatus, string> = {
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  'Site Survey': 'bg-purple-50 text-purple-700 border-purple-200',
  Quoted: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Won: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function AdminPage() {
  const {
    adminUser,
    login,
    logout,
    uploadFile,
    settings,
    updateSettings,
    lifts,
    offices,
    addOffice,
    updateOffice,
    deleteOffice,
    projects,
    addProject,
    updateProject,
    deleteProject,
    reviews,
    addReview,
    updateReview,
    deleteReview,
    videos,
    addVideo,
    updateVideo,
    deleteVideo,
    enquiries,
    updateEnquiryStatus,
    deleteEnquiry,
  } = useEskoStore();

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);
  const [previewVideo, setPreviewVideo] = useState<VideoItem | null>(null);

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState({
    tagline: '',
    email: '',
    instagramHandle: '',
    heroEyebrow: '',
    heroHeadlineLead: '',
    heroHeadlineAccent: '',
    heroHeadlineBottom: '',
    heroSubtitle: '',
  });

  useEffect(() => {
    if (settings) {
      setSettingsDraft({
        tagline: settings.tagline,
        email: settings.email,
        instagramHandle: settings.instagramHandle,
        heroEyebrow: settings.heroEyebrow,
        heroHeadlineLead: settings.heroHeadlineLead,
        heroHeadlineAccent: settings.heroHeadlineAccent,
        heroHeadlineBottom: settings.heroHeadlineBottom,
        heroSubtitle: settings.heroSubtitle,
      });
    }
  }, [settings]);

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewDraft, setReviewDraft] = useState({
    author: '',
    role: '',
    companyOrProject: '',
    city: 'Hyderabad',
    liftType: 'Passenger Lifts',
    rating: 5,
    quote: '',
    published: true,
    featured: true,
  });

  // Video modal state
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoDraft, setVideoDraft] = useState<{
    title: string;
    category: string;
    location: string;
    description: string;
    url: string;
    thumbnail: string;
    placement: VideoPlacement;
    duration: string;
    published: boolean;
  }>({
    title: '',
    category: 'Commercial Lifts',
    location: 'Hyderabad',
    description: '',
    url: '',
    thumbnail: '/images/hero-seamless.jpg',
    placement: 'showcase',
    duration: '01:30',
    published: true,
  });

  // Project modal state
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectDraft, setProjectDraft] = useState({
    title: '',
    location: 'Hyderabad',
    category: 'Commercial Lifts',
    specs: '',
    image: '/images/lift-commercial.jpg',
    description: '',
  });

  // Office modal state
  const [officeModalOpen, setOfficeModalOpen] = useState(false);
  const [editingOfficeId, setEditingOfficeId] = useState<string | null>(null);
  const [officeDraft, setOfficeDraft] = useState<{
    type: 'Head Office' | 'Branch Office';
    city: string;
    state: string;
    address: string;
    serviceArea: string;
  }>({
    type: 'Branch Office',
    city: '',
    state: 'Telangana',
    address: '',
    serviceArea: '',
  });

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setLoginError('');
    try {
      await login(loginForm.username, loginForm.password);
    } catch (err: any) {
      setLoginError(err.message || 'Invalid username or password.');
    } finally {
      setBusy(false);
    }
  };

  // --- Settings save ---
  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    await updateSettings({
      ...settingsDraft,
      instagramUrl: `https://instagram.com/${settingsDraft.instagramHandle.replace(/^@/, '')}`,
    });
    flash('Site & Hero settings saved to PostgreSQL!');
  };

  // --- Review handlers ---
  const openNewReview = () => {
    setEditingReviewId(null);
    setReviewDraft({
      author: '',
      role: '',
      companyOrProject: '',
      city: 'Hyderabad',
      liftType: lifts[0]?.name || 'Passenger Lifts',
      rating: 5,
      quote: '',
      published: true,
      featured: true,
    });
    setReviewModalOpen(true);
  };
  const openEditReview = (r: ReviewItem) => {
    setEditingReviewId(r.id);
    setReviewDraft({
      author: r.author,
      role: r.role,
      companyOrProject: r.companyOrProject,
      city: r.city,
      liftType: r.liftType,
      rating: r.rating,
      quote: r.quote,
      published: r.published,
      featured: r.featured,
    });
    setReviewModalOpen(true);
  };
  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (editingReviewId) {
      await updateReview(editingReviewId, reviewDraft);
      flash('Review updated in PostgreSQL.');
    } else {
      await addReview(reviewDraft);
      flash('Review saved to PostgreSQL & published live!');
    }
    setReviewModalOpen(false);
  };

  // --- Video handlers ---
  const openNewVideo = () => {
    setEditingVideoId(null);
    setVideoDraft({
      title: '',
      category: lifts[0]?.name || 'Commercial Lifts',
      location: 'Hyderabad',
      description: '',
      url: '',
      thumbnail: '/images/hero-seamless.jpg',
      placement: 'showcase',
      duration: '01:30',
      published: true,
    });
    setVideoModalOpen(true);
  };
  const openEditVideo = (v: VideoItem) => {
    setEditingVideoId(v.id);
    setVideoDraft({
      title: v.title,
      category: v.category,
      location: v.location,
      description: v.description,
      url: v.url,
      thumbnail: v.thumbnail,
      placement: v.placement,
      duration: v.duration,
      published: v.published,
    });
    setVideoModalOpen(true);
  };
  const handleServerVideoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    try {
      const uploadedUrl = await uploadFile(file);
      setVideoDraft((prev) => ({
        ...prev,
        url: uploadedUrl,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
      }));
      flash(`Uploaded "${file.name}" permanently to server!`);
    } catch (err: any) {
      flash(`Upload failed: ${err.message}`);
    } finally {
      setUploadingVideo(false);
    }
  };
  const submitVideo = async (e: FormEvent) => {
    e.preventDefault();
    const autoThumb = getYoutubeThumb(videoDraft.url);
    const payload = {
      ...videoDraft,
      thumbnail: videoDraft.thumbnail || autoThumb || '/images/hero-seamless.jpg',
    };
    if (editingVideoId) {
      await updateVideo(editingVideoId, payload);
      flash('Video updated in PostgreSQL.');
    } else {
      await addVideo(payload);
      flash('Video saved to PostgreSQL & published live!');
    }
    setVideoModalOpen(false);
  };

  // --- Project handlers ---
  const openNewProject = () => {
    setEditingProjectId(null);
    setProjectDraft({
      title: '',
      location: 'Hyderabad',
      category: lifts[0]?.name || 'Commercial Lifts',
      specs: '',
      image: '/images/lift-commercial.jpg',
      description: '',
    });
    setProjectModalOpen(true);
  };
  const openEditProject = (p: ProjectItem) => {
    setEditingProjectId(p.id);
    setProjectDraft({
      title: p.title,
      location: p.location,
      category: p.category,
      specs: p.specs,
      image: p.image,
      description: p.description,
    });
    setProjectModalOpen(true);
  };
  const submitProject = async (e: FormEvent) => {
    e.preventDefault();
    if (editingProjectId) {
      await updateProject(editingProjectId, projectDraft);
      flash('Project updated in PostgreSQL.');
    } else {
      await addProject(projectDraft);
      flash('Project added to PostgreSQL!');
    }
    setProjectModalOpen(false);
  };

  // --- Office handlers ---
  const openNewOffice = () => {
    setEditingOfficeId(null);
    setOfficeDraft({
      type: 'Branch Office',
      city: '',
      state: 'Telangana',
      address: '',
      serviceArea: '',
    });
    setOfficeModalOpen(true);
  };
  const openEditOffice = (o: OfficeLocation) => {
    setEditingOfficeId(o.id);
    setOfficeDraft({
      type: o.type,
      city: o.city,
      state: o.state,
      address: o.address,
      serviceArea: o.serviceArea,
    });
    setOfficeModalOpen(true);
  };
  const submitOffice = async (e: FormEvent) => {
    e.preventDefault();
    if (editingOfficeId) {
      await updateOffice(editingOfficeId, officeDraft);
      flash('Office updated in PostgreSQL.');
    } else {
      await addOffice(officeDraft);
      flash('New office saved to PostgreSQL!');
    }
    setOfficeModalOpen(false);
  };

  // KPIs
  const publishedReviews = reviews.filter((r) => r.published);
  const avgRating = publishedReviews.length
    ? (publishedReviews.reduce((s, r) => s + r.rating, 0) / publishedReviews.length).toFixed(1)
    : '0.0';
  const publishedVideos = videos.filter((v) => v.published);
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;

  // --- LOGIN GATE (Real PostgreSQL scrypt auth) ---
  if (!adminUser) {
    return (
      <div className="min-h-screen bg-[#061224] flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-20 pointer-events-none" />
        <div className="relative z-10 w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-8">
            <EskoLogoVector variant="light" className="h-12 w-auto mb-5" />
            <h1 className="text-2xl font-semibold text-[#0B1F3B]">Admin Console</h1>
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mt-2 inline-flex items-center gap-1.5 font-semibold">
              <Database className="w-3.5 h-3.5" />
              <span>Connected to PostgreSQL (esko_lifts)</span>
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                placeholder="esko"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E5EFF] outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E5EFF] outline-none text-sm"
              />
            </div>
            {loginError && (
              <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#0B1F3B] hover:bg-[#1E5EFF] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{busy ? 'Authenticating…' : 'Sign In to Dashboard'}</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-3">
            <p className="text-xs text-slate-500">
              Admin account: <strong className="text-[#0B1F3B]">esko</strong> /{' '}
              <strong className="text-[#0B1F3B]">admin2026</strong>
            </p>
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5EFF] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F5F8] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0B1F3B] text-white flex flex-col shrink-0">
        <div className="px-6 py-6 border-b border-white/10">
          <Link to="/" className="block">
            <EskoLogoVector variant="dark" className="h-9 w-auto" showTagline={false} />
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#00B4FF] mt-1.5 font-semibold flex items-center gap-1.5">
              <Database className="w-3 h-3" />
              <span>PostgreSQL CMS</span>
            </p>
          </Link>
        </div>

        <nav className="p-4 space-y-1 flex-1 flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1 lg:gap-0">
          {[
            { id: 'overview' as AdminTab, label: 'Overview', icon: LayoutDashboard },
            { id: 'settings' as AdminTab, label: 'Site & Hero', icon: Settings },
            { id: 'reviews' as AdminTab, label: `Reviews (${reviews.length})`, icon: Star },
            { id: 'videos' as AdminTab, label: `Videos (${videos.length})`, icon: Film },
            { id: 'projects' as AdminTab, label: `Projects (${projects.length})`, icon: Building2 },
            { id: 'offices' as AdminTab, label: `Offices (${offices.length})`, icon: MapPin },
            { id: 'enquiries' as AdminTab, label: `Enquiries (${newEnquiriesCount > 0 ? `${newEnquiriesCount} new` : enquiries.length})`, icon: Inbox },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === item.id ? 'bg-[#1E5EFF] text-white' : 'text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 hidden lg:block">
          <Link to="/" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-semibold text-white">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Live Website</span>
          </Link>
          <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer">
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out ({adminUser.username})</span>
          </button>
        </div>
      </aside>

      {/* Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#0B1F3B]">
              {tab === 'overview' && 'PostgreSQL CMS Overview'}
              {tab === 'settings' && 'Site & Hero Settings'}
              {tab === 'reviews' && 'Client Reviews Manager'}
              {tab === 'videos' && 'Videos & Reels Manager'}
              {tab === 'projects' && 'Projects Portfolio Manager'}
              {tab === 'offices' && 'Office Locations Manager'}
              {tab === 'enquiries' && 'Quote Enquiries Inbox'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Every change writes directly to PostgreSQL database <code>esko_lifts</code>.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {tab === 'reviews' && (
              <button onClick={openNewReview} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E5EFF] hover:bg-[#0B1F3B] text-white text-xs sm:text-sm font-semibold cursor-pointer">
                <Plus className="w-4 h-4" /> Add Review
              </button>
            )}
            {tab === 'videos' && (
              <button onClick={openNewVideo} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E5EFF] hover:bg-[#0B1F3B] text-white text-xs sm:text-sm font-semibold cursor-pointer">
                <Plus className="w-4 h-4" /> Add Video
              </button>
            )}
            {tab === 'projects' && (
              <button onClick={openNewProject} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E5EFF] hover:bg-[#0B1F3B] text-white text-xs sm:text-sm font-semibold cursor-pointer">
                <Plus className="w-4 h-4" /> Add Project
              </button>
            )}
            {tab === 'offices' && (
              <button onClick={openNewOffice} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E5EFF] hover:bg-[#0B1F3B] text-white text-xs sm:text-sm font-semibold cursor-pointer">
                <Plus className="w-4 h-4" /> Add Office
              </button>
            )}
          </div>
        </header>

        <div className="p-6 lg:p-10 space-y-8 flex-1">
          {toast && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-md max-w-md">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {[
                  { label: 'Published Reviews', value: publishedReviews.length, sub: `Avg ${avgRating} ★ rating` },
                  { label: 'Active Videos', value: publishedVideos.length, sub: `${videos.length} total in DB` },
                  { label: 'Projects & Offices', value: `${projects.length} / ${offices.length}`, sub: 'Live portfolio & branches' },
                  { label: 'New Enquiries', value: newEnquiriesCount, sub: `${enquiries.length} total stored` },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{kpi.label}</p>
                    <p className="text-3xl font-semibold text-[#0B1F3B] mt-2 tabular-nums">{kpi.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{kpi.sub}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
                <h2 className="text-lg font-semibold text-[#0B1F3B] mb-4">Recent Enquiries</h2>
                <div className="divide-y divide-slate-100">
                  {enquiries.slice(0, 5).map((e) => (
                    <div key={e.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[#0B1F3B]">{e.name} — {e.liftType}</p>
                        <p className="text-xs text-slate-500">{e.city} · {e.capacity} · {e.createdAt}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${STATUS_BADGE[e.status]}`}>
                        {e.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SITE & HERO SETTINGS */}
          {tab === 'settings' && (
            <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-3xl space-y-5 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Brand Tagline</label>
                  <input value={settingsDraft.tagline} onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF]" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Hero Eyebrow Label</label>
                  <input value={settingsDraft.heroEyebrow} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroEyebrow: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Headline Lead</label>
                  <input value={settingsDraft.heroHeadlineLead} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadlineLead: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF]" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Serif Italic Accent</label>
                  <input value={settingsDraft.heroHeadlineAccent} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadlineAccent: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF]" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Headline Line 2</label>
                  <input value={settingsDraft.heroHeadlineBottom} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadlineBottom: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Hero Subtitle</label>
                <textarea rows={3} value={settingsDraft.heroSubtitle} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF] resize-none" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Contact Email</label>
                  <input type="email" value={settingsDraft.email} onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF]" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Instagram Handle</label>
                  <input value={settingsDraft.instagramHandle} onChange={(e) => setSettingsDraft({ ...settingsDraft, instagramHandle: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-[#1E5EFF]" />
                </div>
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-lg bg-[#1E5EFF] hover:bg-[#0B1F3B] text-white text-sm font-semibold transition-colors cursor-pointer">
                Save Settings to PostgreSQL
              </button>
            </form>
          )}

          {/* REVIEWS */}
          {tab === 'reviews' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {reviews.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between gap-4 shadow-sm">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex gap-0.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < r.rating ? 'fill-current' : 'text-slate-300'}`} />
                        ))}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${r.published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {r.published ? 'Live' : 'Hidden'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">“{r.quote}”</p>
                    <p className="text-sm font-semibold text-[#0B1F3B] mt-4">{r.author}</p>
                    <p className="text-xs text-slate-500">{r.role}, {r.companyOrProject}</p>
                    <p className="text-[11px] font-semibold text-[#1E5EFF] mt-1">{r.liftType} · {r.city}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button onClick={async () => { await updateReview(r.id, { published: !r.published }); flash('Visibility updated in PostgreSQL.'); }} className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#F3F5F8] text-xs font-semibold cursor-pointer">
                      {r.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {r.published ? 'Hide' : 'Publish'}
                    </button>
                    <button onClick={() => openEditReview(r)} className="p-2 rounded-lg bg-[#F3F5F8] hover:bg-[#1E5EFF] hover:text-white cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={async () => { await deleteReview(r.id); flash('Review deleted from PostgreSQL.'); }} className="p-2 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* VIDEOS */}
          {tab === 'videos' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {videos.map((v) => {
                const thumb = v.thumbnail || getYoutubeThumb(v.url) || '/images/hero-seamless.jpg';
                return (
                  <div key={v.id} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm flex flex-col">
                    <div className="relative aspect-video bg-slate-900">
                      <img src={thumb} alt={v.title} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#0B1F3B]/85 text-[10px] font-bold uppercase text-[#00B4FF]">{v.placement === 'hero' ? 'Hero BG' : v.placement}</span>
                      <button onClick={() => setPreviewVideo(v)} className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/40 cursor-pointer">
                        <span className="w-12 h-12 rounded-full bg-white text-[#0B1F3B] flex items-center justify-center"><Play className="w-5 h-5 fill-current ml-0.5" /></span>
                      </button>
                    </div>
                    <div className="p-5 flex-1 flex flex-col gap-2">
                      <p className="text-[10px] font-bold uppercase text-[#1E5EFF]">{v.category} · {v.location}</p>
                      <h3 className="text-base font-semibold text-[#0B1F3B]">{v.title}</h3>
                      <p className="text-xs text-slate-600 flex-1">{v.description}</p>
                      <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                        <button onClick={async () => { await updateVideo(v.id, { published: !v.published }); flash('Video status updated.'); }} className="flex-1 py-2 rounded-lg bg-[#F3F5F8] text-xs font-semibold cursor-pointer">{v.published ? 'Hide' : 'Publish'}</button>
                        <button onClick={() => openEditVideo(v)} className="p-2 rounded-lg bg-[#F3F5F8] hover:bg-[#1E5EFF] hover:text-white cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={async () => { await deleteVideo(v.id); flash('Video deleted.'); }} className="p-2 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* PROJECTS */}
          {tab === 'projects' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {projects.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
                  <img src={p.image} alt={p.title} className="h-44 w-full object-cover" />
                  <div className="p-5 flex-1 flex flex-col gap-2">
                    <p className="text-[10px] font-bold uppercase text-[#1E5EFF]">{p.category} · {p.location}</p>
                    <h3 className="text-base font-semibold text-[#0B1F3B]">{p.title}</h3>
                    <p className="text-xs font-medium text-slate-500">{p.specs}</p>
                    <p className="text-xs text-slate-600 flex-1">{p.description}</p>
                    <div className="flex gap-2 pt-3 border-t border-slate-100">
                      <button onClick={() => openEditProject(p)} className="flex-1 py-2 rounded-lg bg-[#F3F5F8] hover:bg-[#1E5EFF] hover:text-white text-xs font-semibold cursor-pointer">Edit</button>
                      <button onClick={async () => { await deleteProject(p.id); flash('Project deleted.'); }} className="p-2 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* OFFICES */}
          {tab === 'offices' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {offices.map((o) => (
                <div key={o.id} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-3 shadow-sm">
                  <span className="text-[10px] font-bold uppercase text-[#1E5EFF]">{o.type}</span>
                  <h3 className="text-xl font-semibold text-[#0B1F3B]">{o.city}</h3>
                  <p className="text-xs text-slate-500">{o.state} · {o.serviceArea}</p>
                  <p className="text-sm text-slate-600 flex-1">{o.address}</p>
                  <div className="flex gap-2 pt-3 border-t border-slate-100">
                    <button onClick={() => openEditOffice(o)} className="flex-1 py-2 rounded-lg bg-[#F3F5F8] hover:bg-[#1E5EFF] hover:text-white text-xs font-semibold cursor-pointer">Edit</button>
                    <button onClick={async () => { await deleteOffice(o.id); flash('Office removed.'); }} className="p-2 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ENQUIRIES */}
          {tab === 'enquiries' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto spec-scroll shadow-sm">
              <table className="w-full text-sm min-w-[840px]">
                <thead>
                  <tr className="bg-[#0B1F3B] text-white text-xs uppercase text-left">
                    <th className="py-3.5 px-5">Client</th>
                    <th className="py-3.5 px-4">Requirement</th>
                    <th className="py-3.5 px-4">Message</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((enq) => (
                    <tr key={enq.id} className="align-top hover:bg-[#FAFBFD]">
                      <td className="py-4 px-5">
                        <p className="font-semibold text-[#0B1F3B]">{enq.name}</p>
                        <p className="text-xs text-slate-500">{enq.city} · {enq.createdAt}</p>
                        <div className="flex gap-3 mt-1 text-xs text-[#1E5EFF]">
                          <a href={`tel:${enq.phone}`} className="inline-flex items-center gap-1 hover:underline"><Phone className="w-3 h-3" /> {enq.phone}</a>
                          {enq.email && <a href={`mailto:${enq.email}`} className="inline-flex items-center gap-1 hover:underline"><Mail className="w-3 h-3" /> Email</a>}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold">{enq.liftType}</p>
                        <p className="text-xs text-slate-600">{enq.capacity}</p>
                        <p className="text-xs text-slate-500">Floors: {enq.floors}</p>
                      </td>
                      <td className="py-4 px-4 max-w-xs text-xs text-slate-600">{enq.message || '—'}</td>
                      <td className="py-4 px-4">
                        <select value={enq.status} onChange={async (e) => { await updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus); flash(`Status updated to ${e.target.value}`); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${STATUS_BADGE[enq.status]}`}>
                          {(['New', 'Contacted', 'Site Survey', 'Quoted', 'Won'] as EnquiryStatus[]).map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button onClick={async () => { await deleteEnquiry(enq.id); flash('Enquiry deleted.'); }} className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-[130] bg-[#061224]/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setReviewModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3B] text-white px-6 py-4 flex justify-between"><h2 className="font-semibold">{editingReviewId ? 'Edit Review' : 'Add Review'}</h2><button onClick={() => setReviewModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <form onSubmit={submitReview} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="Client Name *" value={reviewDraft.author} onChange={(e) => setReviewDraft({ ...reviewDraft, author: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
                <input required placeholder="Role *" value={reviewDraft.role} onChange={(e) => setReviewDraft({ ...reviewDraft, role: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="Project / Company *" value={reviewDraft.companyOrProject} onChange={(e) => setReviewDraft({ ...reviewDraft, companyOrProject: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
                <select value={reviewDraft.city} onChange={(e) => setReviewDraft({ ...reviewDraft, city: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm bg-white"><option>Hyderabad</option><option>Ananthapuramu</option><option>Kurnool</option></select>
              </div>
              <div className="grid grid-cols-2 gap-4 items-center">
                <select value={reviewDraft.liftType} onChange={(e) => setReviewDraft({ ...reviewDraft, liftType: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm bg-white">{lifts.map((l) => <option key={l.id}>{l.name}</option>)}</select>
                <div className="flex gap-1">{[1, 2, 3, 4, 5].map((s) => <button key={s} type="button" onClick={() => setReviewDraft({ ...reviewDraft, rating: s })} className="cursor-pointer"><Star className={`w-6 h-6 ${s <= reviewDraft.rating ? 'text-amber-500 fill-current' : 'text-slate-300'}`} /></button>)}</div>
              </div>
              <textarea required rows={3} placeholder="Review Quote *" value={reviewDraft.quote} onChange={(e) => setReviewDraft({ ...reviewDraft, quote: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
              <div className="flex justify-end gap-2"><button type="button" onClick={() => setReviewModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button><button type="submit" className="px-5 py-2 rounded-lg bg-[#1E5EFF] text-white text-sm font-semibold cursor-pointer">Save to PostgreSQL</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Video Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-[130] bg-[#061224]/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setVideoModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3B] text-white px-6 py-4 flex justify-between"><h2 className="font-semibold">{editingVideoId ? 'Edit Video' : 'Add Video'}</h2><button onClick={() => setVideoModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <form onSubmit={submitVideo} className="p-6 space-y-4">
              <input required placeholder="Video Title *" value={videoDraft.title} onChange={(e) => setVideoDraft({ ...videoDraft, title: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder="YouTube / Vimeo / MP4 URL *" value={videoDraft.url} onChange={(e) => setVideoDraft({ ...videoDraft, url: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
                <label className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-dashed border-[#1E5EFF] bg-[#1E5EFF]/5 text-xs font-semibold text-[#1E5EFF] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingVideo ? 'Uploading…' : 'Upload MP4 to Server'}</span>
                  <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={handleServerVideoUpload} className="hidden" />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <select value={videoDraft.placement} onChange={(e) => setVideoDraft({ ...videoDraft, placement: e.target.value as VideoPlacement })} className="px-3 py-2 rounded-lg border text-sm bg-white"><option value="showcase">Project Showcase</option><option value="story">Brand Story</option><option value="hero">Hero BG Video</option></select>
                <select value={videoDraft.category} onChange={(e) => setVideoDraft({ ...videoDraft, category: e.target.value })} className="px-3 py-2 rounded-lg border text-sm bg-white">{lifts.map((l) => <option key={l.id}>{l.name}</option>)}</select>
                <input placeholder="Duration" value={videoDraft.duration} onChange={(e) => setVideoDraft({ ...videoDraft, duration: e.target.value })} className="px-3 py-2 rounded-lg border text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Location" value={videoDraft.location} onChange={(e) => setVideoDraft({ ...videoDraft, location: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm" />
                <select value={videoDraft.thumbnail} onChange={(e) => setVideoDraft({ ...videoDraft, thumbnail: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm bg-white">{THUMB_PRESETS.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}</select>
              </div>
              <textarea rows={2} placeholder="Description" value={videoDraft.description} onChange={(e) => setVideoDraft({ ...videoDraft, description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
              <div className="flex justify-end gap-2"><button type="button" onClick={() => setVideoModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button><button type="submit" className="px-5 py-2 rounded-lg bg-[#1E5EFF] text-white text-sm font-semibold cursor-pointer">Save Video</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Project Modal */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-[130] bg-[#061224]/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setProjectModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3B] text-white px-6 py-4 flex justify-between"><h2 className="font-semibold">{editingProjectId ? 'Edit Project' : 'Add Project'}</h2><button onClick={() => setProjectModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <form onSubmit={submitProject} className="p-6 space-y-4">
              <input required placeholder="Project Title *" value={projectDraft.title} onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="Location *" value={projectDraft.location} onChange={(e) => setProjectDraft({ ...projectDraft, location: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm" />
                <select value={projectDraft.category} onChange={(e) => setProjectDraft({ ...projectDraft, category: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm bg-white">{lifts.map((l) => <option key={l.id}>{l.name}</option>)}</select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Specs (e.g. 13P · 1.25 m/s)" value={projectDraft.specs} onChange={(e) => setProjectDraft({ ...projectDraft, specs: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm" />
                <select value={projectDraft.image} onChange={(e) => setProjectDraft({ ...projectDraft, image: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm bg-white">{THUMB_PRESETS.map((p) => <option key={p.path} value={p.path}>{p.label}</option>)}</select>
              </div>
              <textarea rows={3} placeholder="Description" value={projectDraft.description} onChange={(e) => setProjectDraft({ ...projectDraft, description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
              <div className="flex justify-end gap-2"><button type="button" onClick={() => setProjectModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button><button type="submit" className="px-5 py-2 rounded-lg bg-[#1E5EFF] text-white text-sm font-semibold cursor-pointer">Save Project</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Office Modal */}
      {officeModalOpen && (
        <div className="fixed inset-0 z-[130] bg-[#061224]/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setOfficeModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#0B1F3B] text-white px-6 py-4 flex justify-between"><h2 className="font-semibold">{editingOfficeId ? 'Edit Office' : 'Add Office'}</h2><button onClick={() => setOfficeModalOpen(false)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <form onSubmit={submitOffice} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <select value={officeDraft.type} onChange={(e) => setOfficeDraft({ ...officeDraft, type: e.target.value as 'Head Office' | 'Branch Office' })} className="px-3.5 py-2 rounded-lg border text-sm bg-white"><option value="Head Office">Head Office</option><option value="Branch Office">Branch Office</option></select>
                <input required placeholder="City *" value={officeDraft.city} onChange={(e) => setOfficeDraft({ ...officeDraft, city: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="State *" value={officeDraft.state} onChange={(e) => setOfficeDraft({ ...officeDraft, state: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm" />
                <input placeholder="Service Area" value={officeDraft.serviceArea} onChange={(e) => setOfficeDraft({ ...officeDraft, serviceArea: e.target.value })} className="px-3.5 py-2 rounded-lg border text-sm" />
              </div>
              <textarea required rows={3} placeholder="Full Address *" value={officeDraft.address} onChange={(e) => setOfficeDraft({ ...officeDraft, address: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border text-sm" />
              <div className="flex justify-end gap-2"><button type="button" onClick={() => setOfficeModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button><button type="submit" className="px-5 py-2 rounded-lg bg-[#1E5EFF] text-white text-sm font-semibold cursor-pointer">Save Office</button></div>
            </form>
          </div>
        </div>
      )}

      <VideoLightboxModal video={previewVideo} onClose={() => setPreviewVideo(null)} />
    </div>
  );
}
