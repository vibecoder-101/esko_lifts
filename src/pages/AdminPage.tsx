import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Film,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Settings,
  Star,
} from 'lucide-react';
import { AdminActionsContext, inputClass, primaryButton } from '../admin/actions';
import EnquiriesTab, { EnquiryRow } from '../admin/EnquiriesTab';
import LiftsTab from '../admin/LiftsTab';
import OfficesTab from '../admin/OfficesTab';
import ProjectsTab from '../admin/ProjectsTab';
import ReviewsTab from '../admin/ReviewsTab';
import SettingsTab from '../admin/SettingsTab';
import { Field } from '../admin/ui';
import VideosTab from '../admin/VideosTab';
import EskoLogoVector from '../components/EskoLogoVector';
import { useEskoStore } from '../context/EskoStoreContext';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'videos', label: 'Videos', icon: Film },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'projects', label: 'Projects', icon: Building2 },
  { id: 'lifts', label: 'Lifts', icon: ArrowUpDown },
  { id: 'offices', label: 'Offices', icon: MapPin },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function AdminPage() {
  const { adminUser } = useEskoStore();
  return adminUser ? <Dashboard /> : <Login />;
}

function Login() {
  const { login } = useEskoStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#061224] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-2xl">
        <EskoLogoVector variant="light" className="h-12 w-auto mx-auto" />
        <h1 className="text-2xl font-semibold text-[#0B1F3B] text-center mt-5 mb-8">Admin sign in</h1>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username">
            <input required autoFocus autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Password">
            <input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
            <Lock className="w-4 h-4" />
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link to="/" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-semibold text-[#1E5EFF] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to website
        </Link>
      </div>
    </div>
  );
}

function Dashboard() {
  const { adminUser, logout, enquiries } = useEskoStore();
  const [params, setParams] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; failed: boolean } | null>(null);

  // The open tab lives in the address, so refresh and Back keep your place
  const tab: TabId = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'overview';
  const openTab = (id: TabId) => setParams(id === 'overview' ? {} : { tab: id });

  const run = useCallback(async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await action();
      setNotice({ text: done, failed: false });
      return true;
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : 'Something went wrong. Please try again.', failed: true });
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  const actions = useMemo(() => ({ run, busy }), [run, busy]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.failed ? 7000 : 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const newCount = enquiries.filter((e) => e.status === 'New').length;

  return (
    <AdminActionsContext.Provider value={actions}>
      <div className="min-h-screen bg-[#F3F5F8] flex flex-col lg:flex-row">
        <aside className="lg:w-60 lg:h-screen lg:sticky lg:top-0 bg-[#0B1F3B] text-white flex flex-col shrink-0">
          <div className="px-5 py-5 flex items-center justify-between gap-4">
            <EskoLogoVector variant="dark" className="h-9 w-auto" showTagline={false} />
            <button type="button" onClick={() => logout()} className="lg:hidden inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
          <nav aria-label="Admin" className="px-3 pb-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar lg:flex-1">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={tab === item.id ? 'page' : undefined}
                onClick={() => openTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-[#1E5EFF] text-white' : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
                {item.id === 'enquiries' && newCount > 0 && (
                  <span className="ml-auto px-2 py-0.5 rounded-full bg-white text-[#0B1F3B] text-xs font-semibold tabular-nums">
                    {newCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="hidden lg:block p-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => logout()}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-white/8 hover:text-white cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign out ({adminUser?.username})
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <header className="bg-white border-b border-slate-200 px-5 lg:px-8 py-4 flex items-center justify-between gap-4">
            <h1 className="text-xl font-semibold text-[#0B1F3B]">{TABS.find((t) => t.id === tab)?.label}</h1>
            <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E5EFF] hover:underline">
              View website <ExternalLink className="w-4 h-4" />
            </a>
          </header>
          <main className="p-5 lg:p-8">
            {tab === 'overview' && <Overview openTab={openTab} />}
            {tab === 'enquiries' && <EnquiriesTab />}
            {tab === 'videos' && <VideosTab />}
            {tab === 'reviews' && <ReviewsTab />}
            {tab === 'projects' && <ProjectsTab />}
            {tab === 'lifts' && <LiftsTab />}
            {tab === 'offices' && <OfficesTab />}
            {tab === 'settings' && <SettingsTab />}
          </main>
        </div>

        <div aria-live="polite" className="fixed bottom-5 inset-x-4 z-[140] flex justify-center pointer-events-none">
          {notice && (
            <p
              className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg ${
                notice.failed ? 'bg-red-700' : 'bg-emerald-700'
              }`}
            >
              {notice.failed ? <CircleAlert className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {notice.text}
            </p>
          )}
        </div>
      </div>
    </AdminActionsContext.Provider>
  );
}

function Overview({ openTab }: { openTab: (id: TabId) => void }) {
  const { enquiries, videos, reviews, projects } = useEskoStore();
  const fresh = enquiries.filter((e) => e.status === 'New');
  const cards: { id: TabId; label: string; value: number; note: string }[] = [
    { id: 'enquiries', label: 'New enquiries', value: fresh.length, note: `${enquiries.length} in total` },
    { id: 'videos', label: 'Videos on the website', value: videos.filter((v) => v.published).length, note: 'Add a link' },
    { id: 'reviews', label: 'Reviews on the website', value: reviews.filter((r) => r.published).length, note: 'Add a review' },
    { id: 'projects', label: 'Projects', value: projects.length, note: 'Add a project' },
  ];
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => openTab(card.id)}
            className="text-left bg-white rounded-2xl border border-slate-200 hover:border-[#1E5EFF]/50 shadow-sm p-5 transition-colors cursor-pointer"
          >
            <p className="text-sm text-slate-600">{card.label}</p>
            <p className="text-3xl font-semibold text-[#0B1F3B] mt-2 tabular-nums">{card.value}</p>
            <p className="text-xs font-semibold text-[#1E5EFF] mt-2">{card.note}</p>
          </button>
        ))}
      </div>
      <section>
        <h2 className="text-lg font-semibold text-[#0B1F3B] mb-4">Waiting for a reply</h2>
        {fresh.length ? (
          <ul className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
            {fresh.slice(0, 5).map((e) => (
              <EnquiryRow key={e.id} enquiry={e} />
            ))}
          </ul>
        ) : (
          <p className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Every enquiry has been answered.
          </p>
        )}
      </section>
    </div>
  );
}
