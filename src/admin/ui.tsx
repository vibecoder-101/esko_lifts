import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import { inputClass, primaryButton, quietButton, useAdminActions } from './actions';

export function Field({
  label,
  hint,
  className = '',
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-slate-500 mt-1.5">{hint}</span>}
    </label>
  );
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      {title && <h2 className="text-lg font-semibold text-[#0B1F3B] mb-5">{title}</h2>}
      {children}
    </section>
  );
}

export function Modal({
  title,
  onClose,
  onSave,
  children,
}: {
  title: string;
  onClose: () => void;
  onSave: () => void;
  children: ReactNode;
}) {
  const { busy } = useAdminActions();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave();
  };

  return (
    <div className="fixed inset-0 z-[130] bg-[#061224]/70 flex items-center justify-center p-4">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="bg-[#0B1F3B] text-white px-6 py-4 flex items-center justify-between">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto">{children}</div>
        <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={quietButton}>
            Cancel
          </button>
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}

/** Asks once more before deleting, without a pop-up. */
export function DeleteButton({ label, onDelete }: { label: string; onDelete: () => void }) {
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setAsking(false), 4000);
    return () => clearTimeout(timer);
  }, [asking]);

  return asking ? (
    <button
      type="button"
      onClick={onDelete}
      className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
    >
      Confirm delete
    </button>
  ) : (
    <button
      type="button"
      onClick={() => setAsking(true)}
      aria-label={`Delete ${label}`}
      title="Delete"
      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

export function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`Edit ${label}`} className={quietButton}>
      <Pencil className="w-3.5 h-3.5" />
      Edit
    </button>
  );
}

const SITE_IMAGES = [
  { label: 'Glass atrium', path: '/images/hero-seamless.jpg' },
  { label: 'Luxury cabin', path: '/images/cabin-luxury.jpg' },
  { label: 'Steel lift lobby', path: '/images/passenger-lift-lobby.jpg' },
  { label: 'Inside the shaft', path: '/images/lift-shaft-interior.jpg' },
  { label: 'Commercial', path: '/images/lift-commercial.jpg' },
  { label: 'Hospital', path: '/images/lift-hospital.jpg' },
  { label: 'Residential', path: '/images/lift-residential.jpg' },
  { label: 'Home', path: '/images/lift-home.jpg' },
  { label: 'Hydraulic', path: '/images/lift-hydraulic.jpg' },
  { label: 'Goods', path: '/images/lift-goods.jpg' },
];

/** Pick one of the site's photos, or paste a link to another image. */
export function ImageField({
  label,
  value,
  onChange,
  automatic,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Label for leaving the choice empty, when a cover can be found automatically. */
  automatic?: string;
}) {
  const known = !value || SITE_IMAGES.some((i) => i.path === value);
  const [custom, setCustom] = useState(!known);
  return (
    <div className="sm:col-span-2 flex items-start gap-4">
      <div className="w-24 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
        {value && <img src={value} alt="" className="w-full h-full object-cover" />}
      </div>
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label={label}>
          <select
            value={custom ? 'custom' : value}
            onChange={(e) => {
              setCustom(e.target.value === 'custom');
              if (e.target.value !== 'custom') onChange(e.target.value);
            }}
            className={inputClass}
          >
            {automatic && <option value="">{automatic}</option>}
            {SITE_IMAGES.map((i) => (
              <option key={i.path} value={i.path}>
                {i.label}
              </option>
            ))}
            <option value="custom">Another image…</option>
          </select>
        </Field>
        {custom && (
          <Field label="Image link">
            <input
              required
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://… or /images/…"
              className={inputClass}
            />
          </Field>
        )}
      </div>
    </div>
  );
}
