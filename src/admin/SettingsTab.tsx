import { useState, type FormEvent } from 'react';
import { useEskoStore, type SiteSettings } from '../context/EskoStoreContext';
import { BRAND_INFO } from '../data/eskoData';
import { inputClass, primaryButton, useAdminActions } from './actions';
import { Card, Field } from './ui';

export default function SettingsTab() {
  const { settings } = useEskoStore();
  if (!settings) return <p className="text-sm text-slate-500">Loading settings…</p>;
  return (
    <div className="max-w-3xl space-y-6">
      <SiteForm settings={settings} />
      <PasswordForm />
    </div>
  );
}

function SiteForm({ settings }: { settings: SiteSettings }) {
  const { updateSettings } = useEskoStore();
  const { run, busy } = useAdminActions();
  const [draft, setDraft] = useState({
    phone: settings.phone || BRAND_INFO.phone,
    whatsapp: settings.whatsapp || BRAND_INFO.whatsapp,
    email: settings.email,
    instagramHandle: settings.instagramHandle,
    stats: settings.stats,
    tagline: settings.tagline,
    heroEyebrow: settings.heroEyebrow,
    heroHeadlineLead: settings.heroHeadlineLead,
    heroHeadlineAccent: settings.heroHeadlineAccent,
    heroHeadlineBottom: settings.heroHeadlineBottom,
    heroSubtitle: settings.heroSubtitle,
  });
  const set = (patch: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...patch }));
  const setStat = (index: number, patch: Partial<SiteSettings['stats'][number]>) =>
    set({ stats: draft.stats.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

  const text = (key: 'tagline' | 'heroEyebrow' | 'heroHeadlineLead' | 'heroHeadlineAccent' | 'heroHeadlineBottom', label: string) => (
    <Field label={label}>
      <input required value={draft[key]} onChange={(e) => set({ [key]: e.target.value })} className={inputClass} />
    </Field>
  );

  const save = (e: FormEvent) => {
    e.preventDefault();
    const instagramHandle = draft.instagramHandle.trim().replace(/^@/, '');
    run(
      () => updateSettings({ ...draft, instagramHandle, instagramUrl: `https://www.instagram.com/${instagramHandle}/` }),
      'Settings saved. The website is updated.'
    );
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <Card title="Contact details">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Phone number">
            <input required type="tel" value={draft.phone} onChange={(e) => set({ phone: e.target.value })} className={inputClass} />
          </Field>
          <Field label="WhatsApp number">
            <input required type="tel" value={draft.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Email">
            <input required type="email" value={draft.email} onChange={(e) => set({ email: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Instagram name">
            <input required value={draft.instagramHandle} onChange={(e) => set({ instagramHandle: e.target.value })} className={inputClass} />
          </Field>
        </div>
      </Card>

      <Card title="Home page numbers">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {draft.stats.map((stat, i) => (
            <div key={stat.icon} className="grid grid-cols-3 gap-2">
              <Field label="Number">
                <input required value={stat.value} onChange={(e) => setStat(i, { value: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Label" className="col-span-2">
                <input required value={stat.label} onChange={(e) => setStat(i, { label: e.target.value })} className={inputClass} />
              </Field>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Home page headline">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {text('heroEyebrow', 'Small line on top')}
          {text('heroHeadlineLead', 'Headline start')}
          {text('heroHeadlineAccent', 'Highlighted word')}
          {text('heroHeadlineBottom', 'Headline end')}
          {text('tagline', 'Company tagline')}
          <Field label="Text under the headline" className="sm:col-span-2">
            <textarea required rows={3} value={draft.heroSubtitle} onChange={(e) => set({ heroSubtitle: e.target.value })} className={inputClass} />
          </Field>
        </div>
      </Card>

      <button type="submit" disabled={busy} className={primaryButton}>
        {busy ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  );
}

function PasswordForm() {
  const { changePassword } = useEskoStore();
  const { run, busy } = useAdminActions();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const saved = await run(() => changePassword(current, next), 'Password changed. Other devices are signed out.');
    if (saved) {
      setCurrent('');
      setNext('');
    }
  };

  return (
    <Card title="Change password">
      <form onSubmit={save} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Current password">
            <input required type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
          </Field>
          <Field label="New password" hint="At least 10 characters">
            <input required type="password" autoComplete="new-password" minLength={10} value={next} onChange={(e) => setNext(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <button type="submit" disabled={busy} className={primaryButton}>
          Change password
        </button>
      </form>
    </Card>
  );
}
