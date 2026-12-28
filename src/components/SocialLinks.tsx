import { useId } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useEskoStore } from '../context/EskoStoreContext';

export const ESKO_INSTAGRAM_URL = 'https://www.instagram.com/esko.lifts/';
export const ESKO_INSTAGRAM_HANDLE = 'esko.lifts';
export const ESKO_YOUTUBE_URL = 'https://www.youtube.com/@eskoliftspracticalandstylishli';

/** Official Instagram rounded-glyph icon (authentic gradient square or monochrome). */
export function InstagramIcon({
  className = 'w-4 h-4',
  colored = false,
}: {
  className?: string;
  colored?: boolean;
}) {
  const gradId = useId();

  if (colored) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="5%" stopColor="#fdf497" />
            <stop offset="45%" stopColor="#fd5949" />
            <stop offset="60%" stopColor="#d6249f" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect width="24" height="24" rx="6.2" fill={`url(#${gradId})`} />
        <rect
          x="4.5"
          y="4.5"
          width="15"
          height="15"
          rx="4.4"
          stroke="#fff"
          strokeWidth="1.75"
        />
        <circle cx="12" cy="12" r="3.4" stroke="#fff" strokeWidth="1.75" />
        <circle cx="16.45" cy="7.55" r="1.05" fill="#fff" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

/** Official YouTube rounded-badge play icon (authentic red badge or monochrome). */
export function YouTubeIcon({
  className = 'w-4 h-4',
  colored = false,
}: {
  className?: string;
  colored?: boolean;
}) {
  if (colored) {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <path
          d="M27.4 3.12A3.52 3.52 0 0 0 24.92.63C22.74.04 14 .04 14 .04S5.26.04 3.08.63A3.52 3.52 0 0 0 .6 3.12C.02 5.31.02 9.88.02 9.88s0 4.57.58 6.76a3.52 3.52 0 0 0 2.48 2.49c2.18.59 10.92.59 10.92.59s8.74 0 10.92-.59a3.52 3.52 0 0 0 2.48-2.49c.58-2.19.58-6.76.58-6.76s0-4.57-.58-6.76Z"
          fill="#FF0000"
        />
        <path d="M11.2 14.09V5.67l7.28 4.21-7.28 4.21Z" fill="#fff" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 20" className={className} fill="currentColor" aria-hidden="true">
      <path d="M27.4 3.12A3.52 3.52 0 0 0 24.92.63C22.74.04 14 .04 14 .04S5.26.04 3.08.63A3.52 3.52 0 0 0 .6 3.12C.02 5.31.02 9.88.02 9.88s0 4.57.58 6.76a3.52 3.52 0 0 0 2.48 2.49c2.18.59 10.92.59 10.92.59s8.74 0 10.92-.59a3.52 3.52 0 0 0 2.48-2.49c.58-2.19.58-6.76.58-6.76s0-4.57-.58-6.76ZM11.2 14.09V5.67l7.28 4.21-7.28 4.21Z" />
    </svg>
  );
}

export function useSocialLinks() {
  const { settings } = useEskoStore();
  const instagramHandle = settings?.instagramHandle?.trim().replace(/^@/, '') || ESKO_INSTAGRAM_HANDLE;
  const rawIgUrl = settings?.instagramUrl?.trim() || '';
  const instagramUrl = rawIgUrl.includes('instagram.com')
    ? rawIgUrl.replace('https://instagram.com/', 'https://www.instagram.com/')
    : ESKO_INSTAGRAM_URL;
  return {
    instagramHandle,
    instagramUrl,
    youtubeUrl: ESKO_YOUTUBE_URL,
  };
}

interface SocialFollowButtonsProps {
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showArrow?: boolean;
  shape?: 'pill' | 'rect';
  className?: string;
}

/** Paired YouTube & Instagram follow pills with official full-color brand icons. */
export function SocialFollowButtons({
  tone = 'light',
  size = 'sm',
  showArrow = false,
  shape = 'pill',
  className = '',
}: SocialFollowButtonsProps) {
  const { instagramHandle, instagramUrl, youtubeUrl } = useSocialLinks();
  const isDark = tone === 'dark';
  const radius = shape === 'pill' ? 'rounded-full' : 'rounded-lg';
  const pad = size === 'md' ? 'px-4 py-2.5 text-sm gap-2.5' : 'px-3.5 py-2 text-xs sm:text-[13px] gap-2';

  const base = `group inline-flex items-center font-semibold border transition-all duration-300 ${radius} ${pad}`;
  const ytStyle = isDark
    ? 'bg-white/[0.06] border-white/15 text-white hover:bg-white/[0.12] hover:border-[#FF4D4D]/55'
    : 'bg-white border-slate-200 text-[#0B1F3B] hover:border-[#FF0000]/40 hover:shadow-[0_8px_22px_-12px_rgba(255,0,0,0.28)]';
  const igStyle = isDark
    ? 'bg-white/[0.06] border-white/15 text-white hover:bg-white/[0.12] hover:border-[#E1306C]/60'
    : 'bg-white border-slate-200 text-[#0B1F3B] hover:border-[#d6249f]/40 hover:shadow-[0_8px_22px_-12px_rgba(214,36,159,0.28)]';

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <a
        href={youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit ESKO LIFTS on YouTube"
        title="ESKO LIFTS on YouTube"
        className={`${base} ${ytStyle}`}
      >
        <YouTubeIcon colored className={size === 'md' ? 'w-5 h-[14px] shrink-0' : 'w-[18px] h-[13px] shrink-0'} />
        <span>YouTube</span>
        {showArrow && (
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        )}
      </a>

      <a
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Follow @${instagramHandle} on Instagram`}
        title={`@${instagramHandle} on Instagram`}
        className={`${base} ${igStyle}`}
      >
        <InstagramIcon colored className={size === 'md' ? 'w-4 h-4 shrink-0' : 'w-[15px] h-[15px] shrink-0'} />
        <span>@{instagramHandle}</span>
        {showArrow && (
          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        )}
      </a>
    </div>
  );
}
