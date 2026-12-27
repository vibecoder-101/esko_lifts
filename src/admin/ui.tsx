import { useEffect, useState, type DragEvent, type FormEvent, type ReactNode } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Link2,
  Loader2,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEskoStore } from '../context/EskoStoreContext';
import { compressImageFile, formatBytes, MAX_UPLOAD_BYTES } from '../lib/mediaUpload';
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

export function SectionHeader({ title, className = '' }: { title: string; className?: string }) {
  return (
    <div className={`sm:col-span-2 pt-2 first:pt-0 ${className}`}>
      <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E5EFF] pb-2 border-b border-slate-200/80">
        {title}
      </h3>
    </div>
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
  saveDisabled = false,
  children,
}: {
  title: string;
  onClose: () => void;
  onSave: () => void;
  saveDisabled?: boolean;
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
    if (!saveDisabled) onSave();
  };

  return (
    <div
      className="fixed inset-0 z-[130] bg-[#061224]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200/60"
      >
        <div className="bg-[#0B1F3B] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <h2 className="font-semibold text-base sm:text-lg">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-2 gap-5 overflow-y-auto">
          {children}
        </div>
        <div className="px-6 sm:px-7 py-4 bg-[#FAFBFD] border-t border-slate-200 flex justify-end gap-2.5 shrink-0">
          <button type="button" onClick={onClose} className={quietButton}>
            Cancel
          </button>
          <button type="submit" disabled={busy || saveDisabled} className={primaryButton}>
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

type ImageSourceMode = 'device' | 'site' | 'link';

function initialImageMode(value: string): ImageSourceMode {
  if (!value) return 'device';
  if (SITE_IMAGES.some((i) => i.path === value)) return 'site';
  if (value.startsWith('/api/media/') || value.startsWith('/uploads/')) return 'device';
  return 'link';
}

/**
 * Spacious photo picker supporting direct device upload (auto-compressed, <= 4 MB),
 * built-in site photography, or a custom image link.
 */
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
  const { uploadFile } = useEskoStore();
  const [mode, setMode] = useState<ImageSourceMode>(() => initialImageMode(value));
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadedName, setUploadedName] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose an image file (JPG, PNG, WebP, or AVIF).');
      return;
    }

    setUploading(true);
    try {
      const processed = await compressImageFile(file);
      if (processed.size > MAX_UPLOAD_BYTES) {
        setUploadError(
          `Photo is ${formatBytes(processed.size)} after compression. Please pick an image under 4 MB.`
        );
        return;
      }
      const url = await uploadFile(processed);
      onChange(url);
      setUploadedName(file.name);
      setMode('device');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragActive(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const isStoredUpload = value.startsWith('/api/media/') || value.startsWith('/uploads/');
  const knownSitePhoto = SITE_IMAGES.some((i) => i.path === value);

  const modes: { id: ImageSourceMode; label: string; icon?: typeof Upload }[] = [
    { id: 'device', label: 'From device', icon: Upload },
    { id: 'site', label: 'Site photo' },
    { id: 'link', label: 'Image link', icon: Link2 },
  ];

  return (
    <div className="sm:col-span-2 rounded-xl bg-[#FAFBFD] border border-slate-200 p-4 space-y-3.5">
      {/* Header Row: Label + Segmented Source Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 gap-0.5">
          {modes.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  setUploadError('');
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#0B1F3B] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1F3B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Row: Preview Thumbnail + Single Spacious Control */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative w-28 h-20 rounded-lg border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
          {value ? (
            <>
              <img src={value} alt="" className="w-full h-full object-cover" />
              {automatic && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setUploadedName('');
                  }}
                  title="Clear photo"
                  aria-label="Clear photo"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#061224]/75 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </>
          ) : (
            <ImageIcon className="w-6 h-6 text-slate-300" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          {mode === 'device' && (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-lg border border-dashed transition-colors cursor-pointer ${
                dragActive
                  ? 'border-[#1E5EFF] bg-[#1E5EFF]/5'
                  : 'border-slate-300 bg-white hover:border-[#1E5EFF]'
              } ${uploading ? 'opacity-70 pointer-events-none' : ''}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#F3F5F8] text-[#1E5EFF] flex items-center justify-center shrink-0">
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[#0B1F3B] truncate">
                    {uploading
                      ? 'Optimizing & uploading photo…'
                      : isStoredUpload
                      ? 'Replace uploaded photo'
                      : 'Choose photo from device'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    JPG, PNG, WebP · Auto-compressed · Max 4 MB
                  </p>
                </div>
              </div>
              <span className="self-start sm:self-center px-3 py-1.5 rounded-md bg-[#0B1F3B] text-white text-xs font-semibold shrink-0">
                Browse
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleFile(file);
                }}
                className="sr-only"
              />
            </label>
          )}

          {mode === 'site' && (
            <select
              value={knownSitePhoto ? value : ''}
              onChange={(e) => {
                setUploadedName('');
                onChange(e.target.value);
              }}
              className={inputClass}
            >
              {automatic && <option value="">{automatic}</option>}
              {!automatic && !knownSitePhoto && (
                <option value="" disabled>
                  Select a site photo…
                </option>
              )}
              {SITE_IMAGES.map((i) => (
                <option key={i.path} value={i.path}>
                  {i.label}
                </option>
              ))}
            </select>
          )}

          {mode === 'link' && (
            <input
              required={!automatic}
              value={value}
              onChange={(e) => {
                setUploadedName('');
                onChange(e.target.value);
              }}
              placeholder="https://… or /images/…"
              className={inputClass}
            />
          )}

          {mode === 'device' && isStoredUpload && !uploadError && (
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 truncate">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Uploaded{uploadedName ? `: ${uploadedName}` : ''} ({value})
              </span>
            </p>
          )}

          {uploadError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
