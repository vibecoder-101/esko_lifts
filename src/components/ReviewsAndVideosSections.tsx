import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { MapPin, Maximize2, Play, Quote, Star } from 'lucide-react';
import {
  getYoutubeThumb,
  parseVideoUrl,
  useEskoStore,
  type VideoItem,
  type VideoPlacement,
} from '../context/EskoStoreContext';
import { Eyebrow, Reveal, TextLineReveal } from './MotionPrimitives';
import { SocialFollowButtons } from './SocialLinks';
import VideoLightboxModal from './VideoLightboxModal';

export interface SectionVideosBandProps {
  placement: VideoPlacement;
  variant?: 'light' | 'muted' | 'dark';
  eyebrow?: string;
  title?: ReactNode;
  description?: string;
  id?: string;
  embedded?: boolean;
}

const DEFAULT_BAND_COPY: Record<
  VideoPlacement,
  { eyebrow: string; description: string }
> = {
  showcase: {
    eyebrow: 'In Motion · Project Reels',
    description:
      'Real walkthroughs, smooth ride tests, and architectural elevator showcases curated by our engineering team.',
  },
  hero: {
    eyebrow: 'Brand Film',
    description: 'Highlights from recent ESKO LIFTS installations.',
  },
  story: {
    eyebrow: 'Brand Film & Story',
    description: 'Inside ESKO LIFTS — craftsmanship, engineering, and smooth rides.',
  },
  projects: {
    eyebrow: 'Site Reels & Inspections',
    description:
      'Real on-site progress, shaft fabrication, and overhead drive inspections from active ESKO projects.',
  },
  technology: {
    eyebrow: 'Engineering in Motion',
    description:
      'Watch real ESKO gearless MRL glass-shaft drives and overhead traction machine rooms operating in the field.',
  },
  doors: {
    eyebrow: 'Doors & Cabins in Motion',
    description:
      'See our manual swing doors, collapsible gates, and finished cabin interiors demonstrated on site.',
  },
  lifts: {
    eyebrow: 'Lifts in Action',
    description:
      'Walkthroughs of completed residential, passenger, and commercial lift installations.',
  },
  about: {
    eyebrow: 'In the Field',
    description:
      'From outdoor structural steel shaft fabrication to final commissioning by our local installation team.',
  },
};

function defaultTitle(placement: VideoPlacement, isDark: boolean): ReactNode {
  const accentClass = `font-editorial font-normal italic text-[1.12em] ${
    isDark ? 'text-[#E2F1FF]' : 'text-[#1E5EFF]'
  }`;
  switch (placement) {
    case 'projects':
      return (
        <>
          From the <em className={accentClass}>Job Site</em>
        </>
      );
    case 'technology':
      return (
        <>
          Drives &amp; Shafts <em className={accentClass}>in Action</em>
        </>
      );
    case 'doors':
      return (
        <>
          Door Operation <em className={accentClass}>Walkthrough</em>
        </>
      );
    case 'lifts':
      return (
        <>
          Elevators <em className={accentClass}>in Motion</em>
        </>
      );
    case 'about':
      return (
        <>
          Built On Site by <em className={accentClass}>Our Team</em>
        </>
      );
    default:
      return (
        <>
          Watch Our <em className={accentClass}>Installations</em>
        </>
      );
  }
}

interface VideoCardProps {
  video: VideoItem;
  isDark: boolean;
  isPortrait: boolean;
  /** Media frame mode: 'portrait' (4:5), 'reel4' (3:4 for 4-up grid), 'reel5' (3:4 compact for 5-up/10-up grid), 'landscape' (16:9), 'fill-split' (stretches to match sibling card on lg). */
  frameMode: 'portrait' | 'reel4' | 'reel5' | 'landscape' | 'fill-split';
  /** Tighter card padding/typography for dense 4-col and 5-col gallery rows. */
  compact?: boolean;
  /** Enables smooth muted looping inline preview playback (used on Home Installations). */
  autoPlayInline?: boolean;
  /** Temporarily pauses inline playback (e.g. while the lightbox modal is open). */
  paused?: boolean;
  onOrientationDetected: (id: string, isVertical: boolean) => void;
  onSelect: (video: VideoItem) => void;
}

function VideoCard({
  video,
  isDark,
  isPortrait,
  frameMode,
  compact = false,
  autoPlayInline = false,
  paused = false,
  onOrientationDetected,
  onSelect,
}: VideoCardProps) {
  const thumb =
    video.thumbnail || getYoutubeThumb(video.url) || '/images/hero-seamless.jpg';
  const reducedMotion = useReducedMotion();
  const isDirect = parseVideoUrl(video.url).type === 'direct';
  const shouldAutoPlay = autoPlayInline && isDirect && !reducedMotion;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!shouldAutoPlay || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '360px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldAutoPlay]);

  useEffect(() => {
    const el = videoRef.current;
    if (!shouldAutoPlay || !el) return;
    const resume = () => {
      if (inView && !paused && !document.hidden) {
        el.play().catch(() => {});
      }
    };
    if (inView && !paused) {
      resume();
    } else {
      el.pause();
    }
    document.addEventListener('visibilitychange', resume);
    return () => document.removeEventListener('visibilitychange', resume);
  }, [shouldAutoPlay, inView, paused]);

  const mediaBoxClass =
    frameMode === 'fill-split'
      ? 'relative aspect-[4/5] lg:aspect-auto lg:flex-1 lg:min-h-[380px] overflow-hidden bg-[#061224]'
      : frameMode === 'reel4' || frameMode === 'reel5'
      ? 'relative aspect-[3/4] overflow-hidden bg-[#061224]'
      : frameMode === 'portrait'
      ? 'relative aspect-[4/5] overflow-hidden bg-[#061224]'
      : 'relative aspect-video overflow-hidden bg-[#061224]';
  const isCompact = compact || frameMode === 'reel5';

  // Use atmospheric blurred backdrop when a portrait Reel sits in a landscape slot (never chop heads/doors).
  const needsBackdrop = isPortrait && frameMode === 'landscape';

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      onOrientationDetected(video.id, naturalHeight > naturalWidth);
    }
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(video)}
      className={`group text-left w-full flex flex-col rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer h-full border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5EFF] ${
        isDark
          ? 'bg-white/[0.045] border-white/12 hover:border-[#00B4FF]/65 hover:bg-white/[0.065]'
          : 'bg-white border-slate-200/85 hover:border-[#1E5EFF]/50 shadow-[0_14px_36px_-18px_rgba(11,31,59,0.14)] hover:shadow-[0_26px_52px_-18px_rgba(11,31,59,0.22)]'
      }`}
    >
      <div className={mediaBoxClass}>
        {needsBackdrop ? (
          <>
            <img
              src={thumb}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45"
            />
            <img
              src={thumb}
              alt={video.title}
              onLoad={handleLoad}
              loading="lazy"
              className="relative z-10 w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </>
        ) : (
          <img
            src={thumb}
            alt={video.title}
            onLoad={handleLoad}
            loading="lazy"
            className={`${
              frameMode === 'fill-split' ? 'lg:absolute lg:inset-0 ' : ''
            }w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 opacity-95 group-hover:opacity-100`}
          />
        )}

        {shouldAutoPlay && (
          <video
            ref={videoRef}
            src={video.url}
            poster={thumb}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            onCanPlay={() => {
              if (inView && !paused) videoRef.current?.play().catch(() => {});
            }}
            onPlaying={() => setPlaying(true)}
            className={`absolute inset-0 z-[5] w-full h-full object-cover object-center pointer-events-none will-change-opacity [transform:translateZ(0)] transition-opacity duration-700 ease-out ${
              playing ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#061224]/75 via-transparent to-[#061224]/18 pointer-events-none" />

        {isPortrait && (
          <span
            className={`absolute z-20 px-2.5 py-1 rounded-full bg-[#061224]/72 backdrop-blur-sm border border-white/15 text-[10px] font-bold uppercase tracking-[0.16em] text-white/90 ${
              isCompact ? 'top-2.5 left-2.5' : 'top-3.5 left-3.5'
            }`}
          >
            Reel
          </span>
        )}

        {video.duration && (
          <span
            className={`absolute z-20 px-2.5 py-1 rounded-md bg-[#061224]/78 backdrop-blur-sm border border-white/10 text-[11px] font-semibold text-white tabular-nums ${
              isCompact ? 'top-2.5 right-2.5' : 'top-3.5 right-3.5'
            }`}
          >
            {video.duration}
          </span>
        )}

        {playing ? (
          <span className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#061224]/78 backdrop-blur-sm border border-white/15 text-[11px] font-medium text-white opacity-85 group-hover:opacity-100 group-hover:bg-[#1E5EFF] group-hover:border-[#1E5EFF] transition-all duration-300 pointer-events-none">
            <Maximize2 className="w-3 h-3" />
            <span>Expand</span>
          </span>
        ) : (
          <span className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <span
              className={`${
                isCompact ? 'w-12 h-12' : 'w-14 h-14'
              } rounded-full bg-white/95 group-hover:bg-[#1E5EFF] text-[#0B1F3B] group-hover:text-white flex items-center justify-center shadow-[0_14px_34px_-8px_rgba(6,18,36,0.65)] transition-all duration-300 group-hover:scale-110`}
            >
              <Play className={`${isCompact ? 'w-4 h-4' : 'w-5 h-5'} fill-current ml-0.5`} />
            </span>
          </span>
        )}
      </div>

      <div
        className={`${
          isCompact ? 'p-4 gap-1.5' : frameMode === 'reel4' ? 'p-5 xl:p-6 gap-2' : 'p-5 sm:p-6 gap-2'
        } flex flex-col flex-1 shrink-0`}
      >
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.18em] ${
            isDark ? 'text-[#00B4FF]' : 'text-[#1E5EFF]'
          }`}
        >
          {video.category}
        </p>
        <h3
          className={`${
            isCompact
              ? 'text-[15px] line-clamp-2'
              : frameMode === 'reel4'
              ? 'text-base sm:text-[17px]'
              : 'text-lg'
          } font-semibold leading-snug transition-colors ${
            isDark
              ? 'text-white group-hover:text-[#E2F1FF]'
              : 'text-[#0B1F3B] group-hover:text-[#1E5EFF]'
          }`}
        >
          {video.title}
        </h3>
        {video.description && (
          <p
            className={`${
              isCompact ? 'text-xs' : 'text-xs sm:text-sm'
            } leading-relaxed flex-1 line-clamp-2 ${
              isDark ? 'text-slate-300/90' : 'text-slate-600'
            }`}
          >
            {video.description}
          </p>
        )}
        {video.location && (
          <div
            className={`pt-3 mt-1 border-t flex items-center gap-1.5 text-xs ${
              isDark
                ? 'border-white/10 text-slate-400'
                : 'border-slate-100 text-slate-500'
            }`}
          >
            <MapPin
              className={`w-3.5 h-3.5 shrink-0 ${
                isDark ? 'text-[#00B4FF]' : 'text-[#1E5EFF]'
              }`}
            />
            <span className="truncate">{video.location}</span>
          </div>
        )}
      </div>
    </button>
  );
}

/**
 * Reusable dynamic video showcase band synced with Admin Panel → Videos.
 * Renders `null` when no published videos are assigned to the given placement.
 */
export function SectionVideosBand({
  placement,
  variant = 'light',
  eyebrow,
  title,
  description,
  id,
  embedded = false,
}: SectionVideosBandProps) {
  const { videos } = useEskoStore();
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [orientations, setOrientations] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const placementVideos = videos
    .filter((v) => v.published && v.placement === placement)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  if (placementVideos.length === 0) return null;

  const categories = Array.from(
    new Set(placementVideos.map((v) => v.category).filter(Boolean))
  );
  const showCategoryFilters =
    placement === 'projects' && placementVideos.length >= 4 && categories.length >= 2;
  const activeCategory =
    showCategoryFilters && selectedCategory !== 'All' && categories.includes(selectedCategory)
      ? selectedCategory
      : 'All';
  const visibleVideos =
    activeCategory === 'All'
      ? placementVideos
      : placementVideos.filter((v) => v.category === activeCategory);

  const isDark = variant === 'dark';
  const defaults = DEFAULT_BAND_COPY[placement];
  const resolvedEyebrow = eyebrow ?? defaults.eyebrow;
  const resolvedDescription = description ?? defaults.description;
  const resolvedTitle = title ?? defaultTitle(placement, isDark);

  const handleOrientation = (videoId: string, isVertical: boolean) => {
    setOrientations((prev) =>
      prev[videoId] === isVertical ? prev : { ...prev, [videoId]: isVertical }
    );
  };

  const isPortraitVideo = (v: VideoItem) =>
    orientations[v.id] ?? parseVideoUrl(v.url).vertical;

  const isShowcase = placement === 'showcase';
  const count = visibleVideos.length;
  const portraitCount = visibleVideos.filter(isPortraitVideo).length;
  const landscapeCount = count - portraitCount;
  const allPortrait = portraitCount === count;
  const isMixedPair = count === 2 && portraitCount === 1 && landscapeCount === 1;
  const isWideContainer =
    placementVideos.length >= 5 || (allPortrait && placementVideos.length >= 4);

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
      : 'bg-white text-[#0B1F3B] border border-slate-200/80 rounded-2xl p-6 sm:p-10';

  const headerBlock = (
    <div
      className={`${showCategoryFilters ? 'mb-7 pb-6' : 'mb-12 pb-6'} border-b ${
        isDark ? 'border-white/12' : 'border-slate-200/90'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <Eyebrow tone={isDark ? 'dark' : 'light'} className="mb-3">
            {resolvedEyebrow}
          </Eyebrow>
          <h2
            className={`text-3xl sm:text-5xl font-semibold leading-[1.08] ${
              isDark ? 'text-white' : 'text-[#0B1F3B]'
            }`}
          >
            <TextLineReveal>{resolvedTitle}</TextLineReveal>
          </h2>
        </div>
        <div className="flex flex-col items-start md:items-end gap-3.5 max-w-md">
          <p
            className={`text-sm leading-relaxed md:text-right ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {resolvedDescription}
          </p>
          {isShowcase && <SocialFollowButtons tone={isDark ? 'dark' : 'light'} showArrow />}
          {placement === 'projects' && placementVideos.length >= 4 && (
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tabular-nums border ${
                isDark
                  ? 'bg-white/[0.06] border-white/15 text-slate-200'
                  : 'bg-white border-slate-200 text-[#0B1F3B]'
              }`}
            >
              {placementVideos.length} project videos
            </span>
          )}
        </div>
      </div>

      {showCategoryFilters && (
        <div
          className="mt-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter project videos by lift category"
        >
          {(['All', ...categories] as string[]).map((cat) => {
            const active = activeCategory === cat;
            const catCount =
              cat === 'All'
                ? placementVideos.length
                : placementVideos.filter((v) => v.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E5EFF] text-white border-[#1E5EFF] shadow-sm'
                    : isDark
                    ? 'bg-white/[0.05] text-slate-200 border-white/15 hover:border-[#00B4FF]/60'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#1E5EFF]/50 hover:text-[#0B1F3B]'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : isDark
                      ? 'bg-white/10 text-slate-300'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {catCount}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  let layout: ReactNode;

  if (visibleVideos.length === 1 && allPortrait) {
    // 1 single portrait Reel — sleek editorial split
    const video = visibleVideos[0];
    layout = (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-7 space-y-5">
          <Eyebrow tone={isDark ? 'dark' : 'light'}>{resolvedEyebrow}</Eyebrow>
          <h2
            className={`text-3xl sm:text-5xl font-semibold leading-[1.08] ${
              isDark ? 'text-white' : 'text-[#0B1F3B]'
            }`}
          >
            <TextLineReveal>{resolvedTitle}</TextLineReveal>
          </h2>
          <Reveal delay={0.08}>
            <p
              className={`text-sm sm:text-base leading-relaxed max-w-xl ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {resolvedDescription}
            </p>
          </Reveal>
          <Reveal delay={0.14}>
            <button
              type="button"
              onClick={() => setActiveVideo(video)}
              className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B]'
                  : 'bg-[#0B1F3B] hover:bg-[#1E5EFF] text-white'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Reel</span>
            </button>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal delay={0.1}>
            <div className="max-w-[360px] w-full lg:ml-auto mx-auto">
              <VideoCard
                video={video}
                isDark={isDark}
                isPortrait
                frameMode="portrait"
                onOrientationDetected={handleOrientation}
                onSelect={setActiveVideo}
              />
            </div>
          </Reveal>
        </div>
      </div>
    );
  } else if (visibleVideos.length === 2 && allPortrait) {
    // 2 portrait Reels — editorial monograph split
    layout = (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-4 space-y-5">
          <Eyebrow tone={isDark ? 'dark' : 'light'}>{resolvedEyebrow}</Eyebrow>
          <h2
            className={`text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.08] ${
              isDark ? 'text-white' : 'text-[#0B1F3B]'
            }`}
          >
            <TextLineReveal>{resolvedTitle}</TextLineReveal>
          </h2>
          <Reveal delay={0.08}>
            <p
              className={`text-sm sm:text-base leading-relaxed max-w-sm ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {resolvedDescription}
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {visibleVideos.map((video, idx) => (
            <Reveal key={video.id} delay={idx * 0.08} className="h-full">
              <VideoCard
                video={video}
                isDark={isDark}
                isPortrait
                frameMode="portrait"
                onOrientationDetected={handleOrientation}
                onSelect={setActiveVideo}
              />
            </Reveal>
          ))}
        </div>
      </div>
    );
  } else if (visibleVideos.length === 1) {
    // 1 single landscape video — editorial 5/7 split
    const video = visibleVideos[0];
    layout = (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-5 space-y-5">
          <Eyebrow tone={isDark ? 'dark' : 'light'}>{resolvedEyebrow}</Eyebrow>
          <h2
            className={`text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.08] ${
              isDark ? 'text-white' : 'text-[#0B1F3B]'
            }`}
          >
            <TextLineReveal>{resolvedTitle}</TextLineReveal>
          </h2>
          <Reveal delay={0.08}>
            <p
              className={`text-sm sm:text-base leading-relaxed max-w-md ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {resolvedDescription}
            </p>
          </Reveal>
          <Reveal delay={0.14}>
            <button
              type="button"
              onClick={() => setActiveVideo(video)}
              className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B]'
                  : 'bg-[#0B1F3B] hover:bg-[#1E5EFF] text-white'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Watch Video</span>
            </button>
          </Reveal>
        </div>
        <div className="lg:col-span-7">
          <Reveal delay={0.1}>
            <VideoCard
              video={video}
              isDark={isDark}
              isPortrait={false}
              frameMode="landscape"
              onOrientationDetected={handleOrientation}
              onSelect={setActiveVideo}
            />
          </Reveal>
        </div>
      </div>
    );
  } else if (isMixedPair) {
    // 1 landscape + 1 portrait (e.g. Technology page) — aligned asymmetric 8/4 showcase
    const landscapeFirst = [...visibleVideos].sort(
      (a, b) => Number(isPortraitVideo(a)) - Number(isPortraitVideo(b))
    );
    layout = (
      <>
        {headerBlock}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {landscapeFirst.map((video, idx) => {
            const portrait = isPortraitVideo(video);
            return (
              <Reveal
                key={video.id}
                delay={idx * 0.08}
                className={portrait ? 'lg:col-span-4 h-full' : 'lg:col-span-8 h-full'}
              >
                <VideoCard
                  video={video}
                  isDark={isDark}
                  isPortrait={portrait}
                  frameMode={portrait ? 'fill-split' : 'landscape'}
                  onOrientationDetected={handleOrientation}
                  onSelect={setActiveVideo}
                />
              </Reveal>
            );
          })}
        </div>
      </>
    );
  } else if (allPortrait && (count === 5 || count >= 10)) {
    // 5 or 10+ portrait Reels — crisp symmetrical 5-column desktop gallery (2×5 at 10, zero orphans!)
    layout = (
      <>
        {headerBlock}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 xl:gap-6 items-stretch">
          {visibleVideos.map((video, idx) => (
            <Reveal key={video.id} delay={(idx % 5) * 0.04} className="h-full">
              <VideoCard
                video={video}
                isDark={isDark}
                isPortrait
                frameMode="reel5"
                compact
                autoPlayInline={isShowcase}
                paused={Boolean(activeVideo)}
                onOrientationDetected={handleOrientation}
                onSelect={setActiveVideo}
              />
            </Reveal>
          ))}
        </div>
      </>
    );
  } else if (allPortrait && count === 7) {
    // 7 portrait Reels — balanced 3 + 4 edge-to-edge layout (zero orphans)
    layout = (
      <>
        {headerBlock}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
          {visibleVideos.map((video, idx) => {
            const topRow = idx < 3;
            return (
              <Reveal
                key={video.id}
                delay={(idx % 4) * 0.04}
                className={`${topRow ? 'lg:col-span-4' : 'lg:col-span-3'} h-full`}
              >
                <VideoCard
                  video={video}
                  isDark={isDark}
                  isPortrait
                  frameMode={topRow ? 'portrait' : 'reel4'}
                  compact={!topRow}
                  autoPlayInline={isShowcase}
                  paused={Boolean(activeVideo)}
                  onOrientationDetected={handleOrientation}
                  onSelect={setActiveVideo}
                />
              </Reveal>
            );
          })}
        </div>
      </>
    );
  } else if (allPortrait && (count === 4 || count === 8)) {
    // 4 or 8 portrait Reels — spacious 4-column desktop showcase (1×4 or 2×4, continuous autoplay on Home only)
    layout = (
      <>
        {headerBlock}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8 items-stretch">
          {visibleVideos.map((video, idx) => (
            <Reveal key={video.id} delay={(idx % 4) * 0.05} className="h-full">
              <VideoCard
                video={video}
                isDark={isDark}
                isPortrait
                frameMode="reel4"
                autoPlayInline={isShowcase}
                paused={Boolean(activeVideo)}
                onOrientationDetected={handleOrientation}
                onSelect={setActiveVideo}
              />
            </Reveal>
          ))}
        </div>
      </>
    );
  } else if (allPortrait) {
    // 3, 6, or 9 portrait Reels — crisp symmetrical 3-column gallery (1×3, 2×3, 3×3)
    layout = (
      <>
        {headerBlock}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
          {visibleVideos.map((video, idx) => (
            <Reveal key={video.id} delay={(idx % 3) * 0.06} className="h-full">
              <VideoCard
                video={video}
                isDark={isDark}
                isPortrait
                frameMode="portrait"
                autoPlayInline={isShowcase}
                paused={Boolean(activeVideo)}
                onOrientationDetected={handleOrientation}
                onSelect={setActiveVideo}
              />
            </Reveal>
          ))}
        </div>
      </>
    );
  } else if (count === 10) {
    // 10 landscape/mixed videos — magazine-grade 2 featured + 4 + 4 (zero orphans, blurred backdrop for any portrait clips)
    layout = (
      <>
        {headerBlock}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
          {visibleVideos.map((video, idx) => {
            const featured = idx < 2;
            return (
              <Reveal
                key={video.id}
                delay={(idx % 4) * 0.04}
                className={`${featured ? 'lg:col-span-6' : 'lg:col-span-3'} h-full`}
              >
                <VideoCard
                  video={video}
                  isDark={isDark}
                  isPortrait={isPortraitVideo(video)}
                  frameMode="landscape"
                  compact={!featured}
                  autoPlayInline={isShowcase}
                  paused={Boolean(activeVideo)}
                  onOrientationDetected={handleOrientation}
                  onSelect={setActiveVideo}
                />
              </Reveal>
            );
          })}
        </div>
      </>
    );
  } else if (count === 5 || count === 7) {
    // 5 = 2 + 3; 7 = 3 + 4 — balanced edge-to-edge landscape/mixed rows (zero orphans)
    const firstRowCount = count === 5 ? 2 : 3;
    const gridClass = count === 5 ? 'lg:grid-cols-6' : 'lg:grid-cols-12';
    layout = (
      <>
        {headerBlock}
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridClass} gap-6 items-stretch`}>
          {visibleVideos.map((video, idx) => {
            const firstRow = idx < firstRowCount;
            const span =
              count === 5
                ? firstRow
                  ? 'lg:col-span-3'
                  : 'lg:col-span-2'
                : firstRow
                ? 'lg:col-span-4'
                : 'lg:col-span-3';
            return (
              <Reveal key={video.id} delay={(idx % 4) * 0.04} className={`${span} h-full`}>
                <VideoCard
                  video={video}
                  isDark={isDark}
                  isPortrait={isPortraitVideo(video)}
                  frameMode="landscape"
                  compact={count === 7 && !firstRow}
                  autoPlayInline={isShowcase}
                  paused={Boolean(activeVideo)}
                  onOrientationDetected={handleOrientation}
                  onSelect={setActiveVideo}
                />
              </Reveal>
            );
          })}
        </div>
      </>
    );
  } else {
    // 2, 3, 4 (2×2), 6 (2×3), 8 (2×4), 9 (3×3), or 11+ landscape/mixed — crisp symmetrical grid
    const gridCols =
      count === 2 || count === 4
        ? 'grid-cols-1 md:grid-cols-2'
        : count === 8
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : count > 10
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    layout = (
      <>
        {headerBlock}
        <div className={`grid ${gridCols} gap-6 xl:gap-7 items-stretch`}>
          {visibleVideos.map((video, idx) => (
            <Reveal key={video.id} delay={(idx % 4) * 0.05} className="h-full">
              <VideoCard
                video={video}
                isDark={isDark}
                isPortrait={isPortraitVideo(video)}
                frameMode="landscape"
                compact={count === 8 || count > 10}
                autoPlayInline={isShowcase}
                paused={Boolean(activeVideo)}
                onOrientationDetected={handleOrientation}
                onSelect={setActiveVideo}
              />
            </Reveal>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      {embedded ? (
        <div id={id} className={embeddedClass}>
          {layout}
        </div>
      ) : (
        <section
          id={id}
          className={`w-full scroll-mt-20 relative overflow-hidden ${
            isWideContainer ? 'py-24 lg:py-32' : 'py-20 lg:py-24'
          } ${bandClass}`}
        >
          {isDark && (
            <div
              aria-hidden="true"
              className="absolute inset-0 blueprint-grid opacity-12 pointer-events-none"
            />
          )}
          <div
            className={`relative z-10 mx-auto ${
              isWideContainer
                ? 'max-w-[1520px] px-6 sm:px-10 lg:px-12'
                : 'max-w-7xl px-5 sm:px-8'
            }`}
          >
            {layout}
          </div>
        </section>
      )}

      <VideoLightboxModal
        video={activeVideo}
        initialVertical={activeVideo ? isPortraitVideo(activeVideo) : false}
        onClose={() => setActiveVideo(null)}
      />
    </>
  );
}

/**
 * Home Page Video Gallery — strictly displays videos assigned to `showcase`.
 */
export function VideoShowcaseSection() {
  return <SectionVideosBand placement="showcase" variant="dark" id="installations" />;
}

/**
 * Clean Editorial Client Reviews section synced live with Admin Panel → Reviews
 */
export function ClientReviewsSection() {
  const { reviews } = useEskoStore();
  const visible = reviews.filter((r) => r.published);
  if (visible.length === 0) return null;

  const avgRating = (
    visible.reduce((sum, r) => sum + r.rating, 0) / visible.length
  ).toFixed(1);

  return (
    <section className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-24 lg:py-28 bg-white border-t border-slate-200/70">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-6 border-b border-slate-200/90">
        <div>
          <Eyebrow className="mb-3">Verified Client Voices</Eyebrow>
          <h2 className="text-3xl sm:text-5xl font-semibold text-[#0B1F3B]">
            <TextLineReveal>
              Trusted by Builders &amp;{' '}
              <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                Homeowners
              </em>
            </TextLineReveal>
          </h2>
        </div>

        {/* Summary Rating Score */}
        <Reveal delay={0.1}>
          <div className="flex items-center gap-4 px-5 py-3.5 rounded-xl bg-[#F3F5F8] border border-slate-200/80 shrink-0">
            <span className="text-3xl font-semibold text-[#0B1F3B] tabular-nums">
              {avgRating}
            </span>
            <div>
              <div className="flex items-center gap-0.5 text-amber-500">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                Based on {visible.length} verified reviews
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {visible.slice(0, 6).map((rev, idx) => (
          <Reveal key={rev.id} delay={idx * 0.05}>
            <article className="h-full rounded-2xl bg-[#FAFBFD] border border-slate-200/80 hover:border-[#1E5EFF]/40 p-7 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_18px_40px_-16px_rgba(11,31,59,0.12)]">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating ? 'fill-current' : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#1E5EFF]/25" />
                </div>

                <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  “{rev.quote}”
                </p>
              </div>

              <div className="mt-7 pt-5 border-t border-slate-200/80 flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3B]">{rev.author}</p>
                  <p className="text-xs text-slate-500">
                    {rev.role}, {rev.companyOrProject}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.14em] text-[#1E5EFF]">
                    {rev.liftType}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">{rev.city}</p>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
