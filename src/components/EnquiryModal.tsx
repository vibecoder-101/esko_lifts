import { useEffect, useState, type FormEvent } from 'react';
import { X, CheckCircle2, ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useEskoStore } from '../context/EskoStoreContext';
import { capacityLabel, capacityOptions } from '../data/capacity';
import { useContact } from '../lib/contact';
import { WhatsAppIcon } from './WhatsApp';
import { InstagramIcon, YouTubeIcon, useSocialLinks } from './SocialLinks';
import { VisitingCardStrip } from './VisitingCardSection';

interface EnquiryModalProps {
  isOpen: boolean;
  defaultLift?: string;
  onClose: () => void;
}

export default function EnquiryModal({ isOpen, defaultLift = 'Passenger Lifts', onClose }: EnquiryModalProps) {
  const { addEnquiry, settings, lifts, offices } = useEskoStore();
  const { phone, callHref, whatsappLink } = useContact();
  const { instagramHandle, instagramUrl, youtubeUrl } = useSocialLinks();
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: 'Hyderabad',
    liftType: defaultLift,
    floors: 'G+4',
    capacity: capacityLabel(6),
    message: '',
  });

  const optionsFor = (liftName: string) =>
    capacityOptions(lifts.find((l) => l.name === liftName)?.id);
  const capacities = optionsFor(form.liftType);

  const chooseLift = (liftType: string) =>
    setForm((prev) => {
      const options = optionsFor(liftType);
      return {
        ...prev,
        liftType,
        capacity: options.includes(prev.capacity) ? prev.capacity : options[0],
      };
    });

  // Start on the lift the visitor was looking at. Other subjects, such as a
  // drive or a drawing request, go into the notes instead.
  useEffect(() => {
    if (!isOpen) return;
    setFailed(false);
    if (lifts.some((l) => l.name === defaultLift)) {
      chooseLift(defaultLift);
    } else {
      setForm((prev) => ({ ...prev, message: prev.message || `Enquiry about: ${defaultLift}` }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultLift]);

  const summary = [
    'Hello ESKO LIFTS, I would like a quote.',
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `City: ${form.city}`,
    `Lift: ${form.liftType}, ${form.capacity}, ${form.floors}`,
    form.message && `Notes: ${form.message}`,
  ]
    .filter(Boolean)
    .join('\n');

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFailed(false);
    try {
      await addEnquiry({
      name: form.name,
      phone: form.phone,
      email: form.email,
      city: form.city,
      liftType: form.liftType,
      capacity: form.capacity,
      floors: form.floors,
      message: form.message,
      });
      setSubmitted(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#07152B]/70 backdrop-blur-sm"
      onClick={handleResetAndClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top navy header */}
        <div className="bg-[#0B1F3B] text-white px-6 sm:px-8 py-6 flex items-start justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#1E5EFF]/25 text-[#00B4FF] text-xs font-semibold uppercase tracking-wider mb-2">
              Free Site Survey &amp; Quote
            </span>
            <h2 className="text-2xl font-bold">Contact ESKO LIFTS</h2>
            <p className="text-slate-300 text-sm mt-1">
              Call or WhatsApp us, or send your details for a quote and shaft drawings.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={callHref}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white text-[#0B1F3B] text-sm font-semibold tabular-nums hover:bg-[#E2F1FF] transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{phone}</span>
              </a>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#1FA855] hover:bg-[#168A44] text-white text-sm font-semibold transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 sm:p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-bold text-[#0B1F3B]">Enquiry sent</h3>
            <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
              Thank you, <span className="font-semibold text-[#0B1F3B]">{form.name}</span>. Our{' '}
              <span className="font-semibold">{form.city}</span> engineering team will respond regarding your{' '}
              <span className="font-semibold">{form.liftType}</span> requirement ({form.capacity}, {form.floors}).
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <a
                href={whatsappLink(summary)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1FA855] hover:bg-[#168A44] text-white text-sm font-semibold transition-all"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Send on WhatsApp too</span>
              </a>
              <a
                href={`mailto:${settings?.email || 'eskolifts@gmail.com'}?subject=${encodeURIComponent(
                  `Quote Request: ${form.liftType} (${form.city})`
                )}&body=${encodeURIComponent(
                  `Name: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\nCity: ${form.city}\nLift Type: ${form.liftType}\nCapacity: ${form.capacity}\nFloors: ${form.floors}\nNotes: ${form.message}`
                )}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E5EFF] hover:bg-[#1449D6] text-white text-sm font-semibold transition-all"
              >
                <Mail className="w-4 h-4" />
                <span>Send by Email</span>
              </a>
              <button
                onClick={handleResetAndClose}
                className="px-6 py-3 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 sm:px-8 pt-6 sm:pt-7 pb-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/15 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 XXXXX XXXXX"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/15 outline-none text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@company.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/15 outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nearest Office / City
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/15 outline-none text-sm bg-white"
                >
                  {offices.map((loc) => (
                    <option key={loc.id} value={loc.city}>
                      {loc.city} ({loc.type})
                    </option>
                  ))}
                  <option value="Other Location">Other Location</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Lift Category
                </label>
                <select
                  value={form.liftType}
                  onChange={(e) => chooseLift(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] outline-none text-sm bg-white"
                >
                  {lifts.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Capacity
                </label>
                <select
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] outline-none text-sm bg-white"
                >
                  {capacities.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                  <option>Not sure yet</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Floors
                </label>
                <input
                  type="text"
                  value={form.floors}
                  onChange={(e) => setForm({ ...form, floors: e.target.value })}
                  placeholder="e.g. G+4"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Project Requirements / Shaft Notes
              </label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share shaft size, building type, door preference, or timeline..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/15 outline-none text-sm resize-none"
              />
            </div>

            {failed && (
              <p role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                Your enquiry could not be sent.{' '}
                <a href={whatsappLink(summary)} target="_blank" rel="noreferrer" className="font-semibold underline">
                  Send it on WhatsApp
                </a>{' '}
                or call{' '}
                <a href={callHref} className="font-semibold underline">
                  {phone}
                </a>
                .
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-[#1E5EFF]" />
                <span>{offices.map((o) => o.city).join(' · ')}</span>
              </div>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#1E5EFF] hover:bg-[#1449D6] text-white text-sm font-semibold shadow-[0_8px_24px_-4px_rgba(30,94,255,0.4)] disabled:opacity-60 transition-all cursor-pointer"
              >
                <span>{sending ? 'Sending…' : 'Send Enquiry'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        <div className="px-6 sm:px-8 pb-6 sm:pb-7 space-y-4">
          <VisitingCardStrip />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              See more completed lifts
            </span>
            <div className="flex items-center gap-2">
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit ESKO LIFTS on YouTube"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#FF0000]/40 text-xs font-semibold text-[#0B1F3B] transition-colors"
              >
                <YouTubeIcon colored className="w-4 h-[11px] shrink-0" />
                <span>YouTube</span>
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow @${instagramHandle} on Instagram`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#d6249f]/40 text-xs font-semibold text-[#0B1F3B] transition-colors"
              >
                <InstagramIcon colored className="w-3.5 h-3.5 shrink-0" />
                <span>@{instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
