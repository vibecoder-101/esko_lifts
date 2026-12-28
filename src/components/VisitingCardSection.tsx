import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Maximize2, Phone, X } from 'lucide-react';
import { useContact } from '../lib/contact';
import { WhatsAppIcon } from './WhatsApp';
import { InstagramIcon, YouTubeIcon, useSocialLinks } from './SocialLinks';
import { ARCH_EASE, Eyebrow, Reveal, TextLineReveal } from './MotionPrimitives';

export const VISITING_CARD_SRC = '/images/esko-visiting-card.png';
export const VISITING_CARD_DOWNLOAD_NAME = 'ESKO-Lifts-Visiting-Card.png';
export const VISITING_CARD_ALT =
  'ESKO LIFTS official visiting card with contact numbers, Hyderabad office address, email, and Instagram QR code';

export interface VisitingCardSectionProps {
  variant?: 'light' | 'muted' | 'dark';
  eyebrow?: string;
  title?: ReactNode;
  description?: string;
  id?: string;
  /** Renders as a framed rounded panel inside an existing section container instead of a full-bleed band. */
  embedded?: boolean;
}

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
}

function VisitingCardLightbox({ isOpen, onClose }: LightboxProps) {
  const { phone, callHref, whatsappLink } = useContact();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="ESKO LIFTS visiting card preview"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[130] bg-[#061224]/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.3, ease: ARCH_EASE }}
            className="w-full max-w-5xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header row */}
            <div className="flex items-center justify-between gap-4 text-white">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#00B4FF]">
                  ESKO LIFTS
                </p>
                <p className="text-sm sm:text-base font-medium text-white/95">
                  Official Visiting Card — Scan QR or save offline
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close visiting card preview"
                className="w-10 h-10 rounded-full border border-white/20 bg-white/10 hover:bg-white hover:text-[#0B1F3B] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Full-resolution card frame preserving exact 1659:948 aspect ratio */}
            <div className="w-full rounded-xl overflow-hidden bg-white shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/20">
              <img
                src={VISITING_CARD_SRC}
                alt={VISITING_CARD_ALT}
                width={1659}
                height={948}
                className="block w-full h-auto aspect-[1659/948] object-contain"
              />
            </div>

            {/* Bottom action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-300 tabular-nums">
                PNG · 1659 × 948 px · Ready to print or forward
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={callHref}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-white/20 hover:border-white/50 text-white text-xs sm:text-sm font-medium transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{phone}</span>
                </a>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#1FA855] hover:bg-[#168A44] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={VISITING_CARD_SRC}
                  download={VISITING_CARD_DOWNLOAD_NAME}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B] text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Visiting Card</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function VisitingCardSection({
  variant = 'light',
  eyebrow = 'Official Business Card',
  title,
  description = 'Keep our direct sales and office contacts, Hyderabad address, email, and Instagram QR code saved on your phone or share it with your architect and builder.',
  id,
  embedded = false,
}: VisitingCardSectionProps) {
  const { phone, callHref, whatsappLink } = useContact();
  const { instagramHandle, instagramUrl, youtubeUrl } = useSocialLinks();
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const isDark = variant === 'dark';

  const bandClass =
    variant === 'dark'
      ? 'bg-[#0B1F3B] text-white border-t border-white/10'
      : variant === 'muted'
      ? 'bg-[#F3F5F8] text-[#0B1F3B] border-t border-slate-200/70'
      : 'bg-white text-[#0B1F3B] border-t border-slate-200/70';

  const embeddedClass =
    variant === 'dark'
      ? 'bg-[#0B1F3B] text-white border border-white/12 rounded-2xl p-6 sm:p-10'
      : variant === 'muted'
      ? 'bg-[#F3F5F8] text-[#0B1F3B] border border-slate-200/80 rounded-2xl p-6 sm:p-10'
      : 'bg-white text-[#0B1F3B] border border-slate-200/80 rounded-2xl p-6 sm:p-10 shadow-[0_12px_36px_-16px_rgba(11,31,59,0.08)]';

  const defaultHeading = (
    <>
      Save Our{' '}
      <em
        className={`font-editorial font-normal italic text-[1.1em] ${
          isDark ? 'text-[#E2F1FF]' : 'text-[#1E5EFF]'
        }`}
      >
        Visiting Card
      </em>
    </>
  );

  const content = (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
      {/* Copy & Actions */}
      <div className="lg:col-span-5 space-y-6">
        <div>
          <Eyebrow tone={isDark ? 'dark' : 'light'} className="mb-3">
            {eyebrow}
          </Eyebrow>
          <h2
            className={`text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.08] ${
              isDark ? 'text-white' : 'text-[#0B1F3B]'
            }`}
          >
            <TextLineReveal>{title ?? defaultHeading}</TextLineReveal>
          </h2>
        </div>

        <Reveal delay={0.08}>
          <p
            className={`text-sm sm:text-base leading-relaxed max-w-md ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {description}
          </p>
        </Reveal>

        <Reveal delay={0.14}>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={VISITING_CARD_SRC}
              download={VISITING_CARD_DOWNLOAD_NAME}
              className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-md text-sm font-semibold transition-all duration-300 ${
                isDark
                  ? 'bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B]'
                  : 'bg-[#0B1F3B] hover:bg-[#1E5EFF] text-white shadow-[0_10px_24px_-12px_rgba(11,31,59,0.5)]'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Download Visiting Card</span>
            </a>

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-md border text-sm font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'border-white/25 hover:border-white/60 text-white hover:bg-white/5'
                  : 'border-slate-300 hover:border-[#0B1F3B] text-[#0B1F3B] bg-white/80 hover:bg-white'
              }`}
            >
              <Maximize2 className="w-4 h-4" />
              <span>View Full Size</span>
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <div
            className={`pt-5 border-t grid grid-cols-2 gap-x-6 gap-y-3 max-w-sm ${
              isDark ? 'border-white/12' : 'border-slate-200/90'
            }`}
          >
            <a
              href={callHref}
              className={`inline-flex items-center gap-2 text-sm font-semibold tabular-nums transition-colors ${
                isDark
                  ? 'text-slate-200 hover:text-[#00B4FF]'
                  : 'text-[#0B1F3B] hover:text-[#1E5EFF]'
              }`}
            >
              <Phone
                className={`w-4 h-4 ${isDark ? 'text-[#00B4FF]' : 'text-[#1E5EFF]'}`}
                strokeWidth={1.8}
              />
              <span>{phone}</span>
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors ${
                isDark
                  ? 'text-slate-200 hover:text-[#4ade80]'
                  : 'text-[#0B1F3B] hover:text-[#168A44]'
              }`}
            >
              <WhatsAppIcon className="w-4 h-4 text-[#1FA855]" />
              <span>WhatsApp</span>
            </a>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit ESKO LIFTS on YouTube"
              className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors ${
                isDark
                  ? 'text-slate-200 hover:text-[#ff7878]'
                  : 'text-[#0B1F3B] hover:text-[#CC0000]'
              }`}
            >
              <YouTubeIcon colored className="w-[18px] h-[13px] shrink-0" />
              <span>YouTube</span>
            </a>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow @${instagramHandle} on Instagram`}
              className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors ${
                isDark
                  ? 'text-slate-200 hover:text-[#f472b6]'
                  : 'text-[#0B1F3B] hover:text-[#d6249f]'
              }`}
            >
              <InstagramIcon colored className="w-4 h-4 shrink-0" />
              <span>@{instagramHandle}</span>
            </a>
          </div>
          <p
            className={`mt-3 text-xs tabular-nums ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            PNG format · 1659 × 948 px · Click card to inspect &amp; scan QR
          </p>
        </Reveal>
      </div>

      {/* Realistic Executive Card Showcase */}
      <div className="lg:col-span-7">
        <Reveal delay={0.1}>
          <div className="relative max-w-[660px] lg:ml-auto pr-2.5 pb-2.5">
            {/* Subtle architectural drafting offset border */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-xl border pointer-events-none ${
                isDark ? 'border-[#00B4FF]/20' : 'border-[#0B1F3B]/10'
              }`}
            />

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Inspect ESKO LIFTS visiting card in full size"
              className={`group relative block w-full rounded-xl overflow-hidden bg-white text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5EFF] focus-visible:ring-offset-2 transition-all duration-500 ease-out hover:-translate-y-1 ${
                isDark
                  ? 'border border-white/20 shadow-[0_28px_64px_-22px_rgba(0,0,0,0.65)] hover:shadow-[0_36px_76px_-20px_rgba(0,0,0,0.75)] focus-visible:ring-offset-[#0B1F3B]'
                  : 'border border-[#0B1F3B]/12 shadow-[0_24px_60px_-22px_rgba(11,31,59,0.26),0_4px_14px_-4px_rgba(11,31,59,0.08)] hover:shadow-[0_34px_70px_-20px_rgba(11,31,59,0.34),0_8px_20px_-6px_rgba(11,31,59,0.12)]'
              }`}
            >
              <img
                src={VISITING_CARD_SRC}
                alt={VISITING_CARD_ALT}
                width={1659}
                height={948}
                loading="lazy"
                className="block w-full h-auto aspect-[1659/948] object-contain"
              />
              {/* Subtle hover hint badge — unobstructed at rest */}
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1F3B]/88 text-white text-xs font-medium backdrop-blur-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-300 pointer-events-none">
                <Maximize2 className="w-3.5 h-3.5 text-[#00B4FF]" />
                <span>Preview full size</span>
              </span>
            </button>
          </div>
        </Reveal>
      </div>
    </div>
  );

  return (
    <>
      {embedded ? (
        <div id={id} className={embeddedClass}>
          {content}
        </div>
      ) : (
        <section id={id} className={`py-20 lg:py-24 relative overflow-hidden ${bandClass}`}>
          {isDark && (
            <div
              aria-hidden="true"
              className="absolute inset-0 blueprint-grid opacity-15 pointer-events-none"
            />
          )}
          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">{content}</div>
        </section>
      )}

      <VisitingCardLightbox isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)} />
    </>
  );
}

export interface VisitingCardStripProps {
  className?: string;
}

/** Compact downloadable visiting card strip for modals (e.g. Contact Us / EnquiryModal). */
export function VisitingCardStrip({ className = '' }: VisitingCardStripProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <div
        className={`rounded-2xl bg-[#F3F5F8] border border-slate-200/85 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${className}`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Preview ESKO LIFTS visiting card"
            className="group relative w-[108px] sm:w-[120px] shrink-0 rounded-lg overflow-hidden bg-white border border-[#0B1F3B]/12 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5EFF]"
          >
            <img
              src={VISITING_CARD_SRC}
              alt={VISITING_CARD_ALT}
              width={1659}
              height={948}
              className="block w-full h-auto aspect-[1659/948] object-contain"
            />
            <span className="absolute inset-0 bg-[#0B1F3B]/0 group-hover:bg-[#0B1F3B]/20 transition-colors flex items-center justify-center">
              <Maximize2 className="w-4 h-4 text-white drop-shadow opacity-0 group-hover:opacity-100 transition-opacity" />
            </span>
          </button>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#0B1F3B] leading-snug">
              Save Our Visiting Card
            </p>
            <p className="text-xs text-slate-600 mt-0.5 leading-snug">
              Contacts, Hyderabad office &amp; QR code
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:border-[#0B1F3B] text-[#0B1F3B] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          <a
            href={VISITING_CARD_SRC}
            download={VISITING_CARD_DOWNLOAD_NAME}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#0B1F3B] hover:bg-[#1E5EFF] text-white text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </a>
        </div>
      </div>

      <VisitingCardLightbox isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)} />
    </>
  );
}

export interface VisitingCardInlineControlProps {
  tone?: 'light' | 'dark';
  shape?: 'rect' | 'pill';
  /** Button label text. */
  label?: string;
  className?: string;
}

/**
 * Compact clickable visiting card mini-preview paired with a direct PNG download button.
 * Designed to sit directly beside "Download Catalogue PDF" / "Download Brochure" controls.
 */
export function VisitingCardInlineControl({
  tone = 'light',
  shape = 'rect',
  label = 'Download Visiting Card',
  className = '',
}: VisitingCardInlineControlProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const isDark = tone === 'dark';
  const isPill = shape === 'pill';

  return (
    <>
      <div
        className={`inline-flex items-center gap-2.5 shrink-0 border transition-colors ${
          isPill ? 'rounded-full py-[3px] pl-2.5 pr-4' : 'rounded-md p-[3px] pr-3.5'
        } ${
          isDark
            ? 'bg-white/[0.06] border-white/20 hover:border-[#00B4FF]/60'
            : 'bg-white border-slate-200 hover:border-[#1E5EFF]/50 shadow-sm'
        } ${className}`}
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Preview ESKO LIFTS visiting card in full size"
          title="Click to inspect & scan QR code"
          className={`group relative w-[64px] shrink-0 overflow-hidden bg-white border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5EFF] ${
            isPill ? 'rounded-[3px]' : 'rounded-[4px]'
          } ${isDark ? 'border-white/25' : 'border-[#0B1F3B]/15'}`}
        >
          <img
            src={VISITING_CARD_SRC}
            alt={VISITING_CARD_ALT}
            width={1659}
            height={948}
            className="block w-full h-auto aspect-[1659/948] object-contain"
          />
          <span className="absolute inset-0 bg-[#0B1F3B]/0 group-hover:bg-[#0B1F3B]/35 transition-colors flex items-center justify-center">
            <Maximize2 className="w-3.5 h-3.5 text-white drop-shadow opacity-0 group-hover:opacity-100 transition-opacity" />
          </span>
        </button>

        <span
          aria-hidden="true"
          className={`h-5 w-px shrink-0 ${isDark ? 'bg-white/15' : 'bg-slate-200'}`}
        />

        <a
          href={VISITING_CARD_SRC}
          download={VISITING_CARD_DOWNLOAD_NAME}
          className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            isDark
              ? 'text-slate-100 hover:text-[#00B4FF]'
              : 'text-[#0B1F3B] hover:text-[#1E5EFF]'
          }`}
        >
          <Download
            className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#00B4FF]' : 'text-[#1E5EFF]'}`}
          />
          <span>{label}</span>
        </a>
      </div>

      <VisitingCardLightbox isOpen={lightboxOpen} onClose={() => setLightboxOpen(false)} />
    </>
  );
}

export default VisitingCardSection;
