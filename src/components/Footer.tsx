import { Link } from 'react-router-dom';
import { ArrowRight, Download, Mail, MapPin, Phone } from 'lucide-react';
import { useEskoStore } from '../context/EskoStoreContext';
import EskoLogoVector from './EskoLogoVector';
import { WhatsAppIcon } from './WhatsApp';
import { useContact } from '../lib/contact';
import {
  VISITING_CARD_DOWNLOAD_NAME,
  VISITING_CARD_SRC,
} from './VisitingCardSection';

interface FooterProps {
  onOpenEnquiry: () => void;
}

export default function Footer({ onOpenEnquiry }: FooterProps) {
  const { settings, lifts, offices } = useEskoStore();
  const { phone, callHref, whatsappLink } = useContact();
  const brochurePath = settings?.brochurePath || '/brochure/ESKO-Lifts-Catalogue.pdf';
  const email = settings?.email || 'eskolifts@gmail.com';
  const instagramHandle = settings?.instagramHandle || 'esko.lifts';
  const instagramUrl = settings?.instagramUrl || 'https://instagram.com/esko.lifts';

  return (
    <footer className="bg-[#0B1F3B] text-white relative overflow-hidden">
      {/* Subtle geometric accent */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#1E5EFF]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#00B4FF]/8 blur-3xl pointer-events-none" />

      {/* Top CTA Strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <p className="text-[#00B4FF] text-xs font-semibold uppercase tracking-[0.2em] mb-2">
              Ready to elevate your space?
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white">
              Request Custom Shaft Drawings or a Free Quote
            </h2>
            <p className="text-slate-300 mt-1.5 text-sm sm:text-base">
              Our engineering teams in Hyderabad, Anantapur, and Kurnool assist with site surveys &amp; working drawings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={onOpenEnquiry}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#1E5EFF] hover:bg-[#1449D6] text-white text-sm font-semibold transition-all shadow-[0_8px_24px_-4px_rgba(30,94,255,0.45)] cursor-pointer"
            >
              <span>Get a Quote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={brochurePath}
              download="ESKO-Lifts-Catalogue.pdf"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-white/25 hover:border-white/50 hover:bg-white/5 text-white text-sm font-semibold transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Catalogue PDF</span>
            </a>
            <a
              href={VISITING_CARD_SRC}
              download={VISITING_CARD_DOWNLOAD_NAME}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-white/20 hover:border-[#00B4FF]/60 hover:bg-white/5 text-slate-200 hover:text-white text-sm font-semibold transition-all"
            >
              <Download className="w-4 h-4 text-[#00B4FF]" />
              <span>Visiting Card</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-4 space-y-5">
          <EskoLogoVector variant="dark" className="h-12 w-auto" />
          <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
            Manufacturing, designing, and installing practical, stylish, and safety-certified vertical mobility solutions for residential, commercial, hospital, and industrial spaces.
          </p>
          <div className="flex flex-col items-start gap-2.5 pt-1">
            <a
              href={callHref}
              className="inline-flex items-center gap-2.5 text-sm text-slate-200 hover:text-[#00B4FF] transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center">
                <Phone className="w-4 h-4 text-[#00B4FF]" />
              </span>
              <span>{phone}</span>
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 text-sm text-slate-200 hover:text-[#00B4FF] transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center">
                <WhatsAppIcon className="w-4 h-4 text-[#00B4FF]" />
              </span>
              <span>WhatsApp us</span>
            </a>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2.5 text-sm text-slate-200 hover:text-[#00B4FF] transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center">
                <Mail className="w-4 h-4 text-[#00B4FF]" />
              </span>
              <span>{email}</span>
            </a>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 text-sm text-slate-200 hover:text-[#00B4FF] transition-colors"
            >
              <span className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center">
                <svg className="w-4 h-4 text-[#00B4FF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </span>
              <span>@{instagramHandle}</span>
            </a>
          </div>
        </div>

        {/* Lift Solutions */}
        <div className="lg:col-span-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Our Lifts
          </h3>
          <ul className="space-y-2.5">
            {lifts.map((lift) => (
              <li key={lift.id}>
                <Link
                  to={`/lifts/${lift.slug}`}
                  className="text-sm text-slate-300 hover:text-white transition-colors"
                >
                  {lift.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Links */}
        <div className="lg:col-span-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Explore
          </h3>
          <ul className="space-y-2.5">
            {[
              { label: 'About ESKO', to: '/about' },
              { label: 'Lift Doors', to: '/doors' },
              { label: 'Drive Technology', to: '/technology' },
              { label: 'Tech Specifications', to: '/specifications' },
              { label: 'Projects Showcase', to: '/projects' },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-slate-300 hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 3 Real Office Locations from PDF */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
            Our Offices
          </h3>
          <div className="space-y-4">
            {offices.map((office) => (
              <div key={office.id} className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#00B4FF] shrink-0 mt-1" />
                <div>
                  <p className="text-xs font-semibold text-[#00B4FF] uppercase tracking-wider">
                    {office.type} — {office.city}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
                    {office.address}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} ESKO LIFTS. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>Manufacturer · Designing · Installation</span>
            <Link
              to="/admin"
              className="text-slate-400 hover:text-[#00B4FF] transition-colors font-medium"
            >
              Admin Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
