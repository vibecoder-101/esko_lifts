import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  Compass,
  Factory,
  Layers,
  MapPin,
  Play,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import type { DriveSystem } from '../data/eskoData';
import MachineSpotlightModal from '../components/MachineSpotlightModal';
import {
  ClientReviewsSection,
  VideoShowcaseSection,
} from '../components/ReviewsAndVideosSections';
import LiftRideSection from '../components/LiftRideSection';
import VisitingCardSection, {
  VisitingCardInlineControl,
} from '../components/VisitingCardSection';
import { parseVideoUrl, useEskoStore } from '../context/EskoStoreContext';
import { useIntroRevealed } from '../context/IntroContext';
import { useMediaQuery } from '../lib/useMediaQuery';
import {
  ARCH_EASE,
  CurtainImage,
  DoorReveal,
  Eyebrow,
  ParallaxFrame,
  Reveal,
  RollingNumber,
  TextLineReveal,
} from '../components/MotionPrimitives';

interface HomePageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

const STAT_ICON_MAP: Record<string, typeof Award> = {
  award: Award,
  building: Building2,
  layers: Layers,
  'map-pin': MapPin,
};

// Cinematic multi-scene ambient reel used when no custom MP4 is present
const HERO_SCENES = [
  {
    src: '/images/hero-seamless.jpg',
    label: '01 / Panoramic Atrium Systems',
  },
  {
    src: '/images/cabin-luxury.jpg',
    label: '02 / Bespoke Architectural Cabins',
  },
  {
    src: '/images/lift-commercial.jpg',
    label: '03 / High-Traffic Commercial Towers',
  },
];

/** The pinned lift ride needs room; everyone else gets the card grid. */
const LIFT_RIDE_QUERY =
  '(min-width: 1024px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)';

export default function HomePage({ onOpenEnquiry }: HomePageProps) {
  const { videos, settings, lifts, doors, drives, offices } = useEskoStore();
  const stats = settings?.stats || [];
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyDetected, setStoryDetected] = useState<{
    key: string;
    vertical: boolean;
  } | null>(null);
  const [spotlightDrive, setSpotlightDrive] = useState<DriveSystem | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [videoAvailable, setVideoAvailable] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const revealed = useIntroRevealed();
  const canRide = useMediaQuery(LIFT_RIDE_QUERY);

  // If admin published a direct hero MP4/WebM video in Admin Panel -> Videos, use it!
  const customHeroVideo = videos.find(
    (v) =>
      v.published &&
      v.placement === 'hero' &&
      v.url.trim().length > 0 &&
      parseVideoUrl(v.url).type === 'direct'
  );
  const heroVideoSrc = customHeroVideo?.url || '/videos/hero-elevator.mp4';

  const storyVideo = [...videos]
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .find((v) => v.published && v.placement === 'story' && v.url.trim().length > 0);
  const storyParsed = storyVideo ? parseVideoUrl(storyVideo.url) : null;
  const storyVideoKey = storyVideo ? `${storyVideo.id}::${storyVideo.url}` : '';
  const storyIsVertical = storyParsed
    ? storyParsed.vertical ||
      (storyDetected?.key === storyVideoKey && storyDetected.vertical)
    : false;

  useEffect(() => {
    if (!storyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStoryOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [storyOpen]);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ['0%', '18%']);
  const heroContentOpacity = useTransform(heroScroll, [0, 0.72], [1, 0]);
  const heroContentY = useTransform(heroScroll, [0, 0.72], ['0%', '-12%']);

  // Cycle ambient reel smoothly every 7s when custom MP4 isn't supplied
  useEffect(() => {
    if (videoAvailable) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [videoAvailable]);

  const featuredLifts = lifts.filter((l) => l.id !== 'mrl').slice(0, 6);

  return (
    <div className="bg-[#FAFBFD]">
      {/* 1. CINEMATIC FULL-BLEED HERO — Supports Custom MP4 + Seamless Animated Reel */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-between bg-[#061224] overflow-hidden"
      >
        {/* Background Video Slot / Seamless Ken Burns Reel */}
        <motion.div
          style={{ y: heroBgY }}
          initial={{ scale: 1.14 }}
          animate={{ scale: revealed ? 1 : 1.14 }}
          transition={{ duration: 2.2, ease: ARCH_EASE }}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          {/* Optional custom MP4 video: place your video at public/videos/hero-elevator.mp4 */}
          <video
            key={heroVideoSrc}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              videoAvailable ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            autoPlay
            loop
            muted
            playsInline
            poster="/images/hero-seamless.jpg"
            onCanPlay={() => setVideoAvailable(true)}
            onError={() => setVideoAvailable(false)}
          >
            <source src={heroVideoSrc} type="video/mp4" />
          </video>

          {/* Fallback seamless cinematic reel (no vertical split seam!) */}
          {!videoAvailable && (
            <AnimatePresence mode="sync">
              <motion.img
                key={HERO_SCENES[sceneIdx].src}
                src={HERO_SCENES[sceneIdx].src}
                alt="ESKO Lifts architectural showcase"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.6, ease: ARCH_EASE }}
                className="absolute inset-0 w-full h-full object-cover hero-reel-motion"
              />
            </AnimatePresence>
          )}
        </motion.div>

        {/* Refined atmospheric dark vignette for effortless readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#061224]/88 via-[#061224]/52 to-[#061224]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061224]/92 via-transparent to-[#061224]/45" />

        {/* Subtle vertical light beam evoking smooth elevator ascent */}
        <div className="absolute right-[18%] top-0 bottom-0 w-px bg-white/10 pointer-events-none hidden lg:block">
          <div className="w-full h-36 bg-gradient-to-b from-transparent via-[#00B4FF]/70 to-transparent elevator-beam" />
        </div>

        {/* Hero Typography & Actions */}
        <motion.div
          style={{ opacity: heroContentOpacity, y: heroContentY }}
          className="relative z-10 w-full px-5 sm:px-8 lg:px-14 xl:px-20 flex-1 flex items-center pt-28 pb-16"
        >
          <div className="max-w-3xl">
            {/* Clean architectural eyebrow rule (no generic SaaS pill) */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={revealed ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
              transition={{ duration: 0.8, ease: ARCH_EASE }}
              className="flex items-center gap-4 mb-7"
            >
              <span className="w-10 h-px bg-[#00B4FF]" />
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-slate-200">
                {settings?.heroEyebrow || 'Manufacturer · Designing · Installation'}
              </span>
            </motion.div>

            {/* Editorial Display Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-[74px] font-semibold text-white leading-[1.03] tracking-[-0.03em]">
              <div className="overflow-hidden pb-[0.18em] -mb-[0.18em]">
                <motion.span
                  initial={{ y: '122%' }}
                  animate={{ y: revealed ? '0%' : '122%' }}
                  transition={{ duration: 1.05, delay: 0.08, ease: ARCH_EASE }}
                  className="block"
                >
                  {settings?.heroHeadlineLead || 'Practical and'}{' '}
                  <em className="font-editorial font-normal italic text-[#E2F1FF] text-[1.1em] tracking-normal">
                    {settings?.heroHeadlineAccent || 'Stylish'}
                  </em>
                </motion.span>
              </div>
              <div className="overflow-hidden pb-[0.18em] -mb-[0.18em]">
                <motion.span
                  initial={{ y: '122%' }}
                  animate={{ y: revealed ? '0%' : '122%' }}
                  transition={{ duration: 1.05, delay: 0.2, ease: ARCH_EASE }}
                  className="block font-light text-white/95"
                >
                  {settings?.heroHeadlineBottom || 'Lifts for Modern Spaces'}
                </motion.span>
              </div>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.8, delay: 0.34, ease: ARCH_EASE }}
              className="mt-7 text-base sm:text-lg text-slate-200/85 leading-relaxed max-w-xl font-normal"
            >
              {settings?.heroSubtitle || 'Precision-engineered Passenger, Hospital, Commercial, Residential, Home, Goods, and Hydraulic elevators serving Telangana & Andhra Pradesh.'}
            </motion.p>

            {/* Sharp Refined CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.8, delay: 0.46, ease: ARCH_EASE }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/lifts"
                className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-md bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B] font-semibold text-sm tracking-[0.02em] transition-all duration-300"
              >
                <span>Explore Our Lifts</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <button
                onClick={() => setStoryOpen(true)}
                className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-md border border-white/25 hover:border-white/60 text-white font-medium text-sm tracking-[0.02em] backdrop-blur-sm transition-all duration-300 cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full border border-white/40 group-hover:bg-white group-hover:text-[#0B1F3B] flex items-center justify-center transition-colors">
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </span>
                <span>Brand Film &amp; Story</span>
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom Architectural Stats Strip + Reel Progress */}
        <div className="relative z-10 border-t border-white/12 bg-[#061224]/70 backdrop-blur-md">
          <div className="w-full pl-5 pr-[76px] sm:pl-8 sm:pr-24 lg:px-14 xl:pl-20 xl:pr-28 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 sm:gap-x-10 gap-y-4 flex-1">
              {stats.map((stat, i) => {
                const Icon = STAT_ICON_MAP[stat.icon] ?? Award;
                return (
                  <div key={stat.label} className="flex items-center gap-2.5 sm:gap-3.5">
                    <Icon className="w-4 h-4 text-[#00B4FF] shrink-0" strokeWidth={1.75} />
                    <div>
                      <p className="text-xl sm:text-2xl font-semibold text-white leading-none tracking-tight">
                        <RollingNumber value={stat.value} delay={0.3 + i * 0.1} />
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.12em] text-slate-300/80 mt-1">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ambient Scene Indicator */}
            {!videoAvailable && (
              <div className="hidden xl:flex items-center gap-4 shrink-0 border-l border-white/12 pl-6">
                <span className="text-[11px] tracking-[0.14em] uppercase text-slate-300/90 font-medium w-56 text-right">
                  {HERO_SCENES[sceneIdx].label}
                </span>
                <div className="flex gap-1.5">
                  {HERO_SCENES.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setSceneIdx(i)}
                      aria-label={`View scene ${i + 1}`}
                      className={`h-[3px] rounded-full transition-all duration-500 cursor-pointer ${
                        sceneIdx === i ? 'w-7 bg-[#00B4FF]' : 'w-2.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. ABOUT SECTION — Architectural Editorial Split */}
      <section className="py-24 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          <div className="lg:col-span-6">
            <CurtainImage className="rounded-2xl shadow-[0_24px_60px_-20px_rgba(11,31,59,0.22)]">
              <ParallaxFrame
                src="/images/about-engineer.jpg"
                alt="ESKO Lifts engineer inspecting modern elevator shaft"
                className="h-[380px] sm:h-[480px]"
                range={26}
              />
            </CurtainImage>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <Eyebrow className="mb-4">About ESKO Lifts</Eyebrow>

            <h2 className="text-3xl sm:text-5xl font-semibold text-[#0B1F3B] leading-[1.08]">
              <TextLineReveal>Engineering Vertical</TextLineReveal>
              <TextLineReveal delay={0.08}>
                Mobility with{' '}
                <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.12em]">
                  Precision
                </em>
              </TextLineReveal>
            </h2>

            <Reveal delay={0.14}>
              <p className="text-slate-600 leading-relaxed text-base max-w-xl">
                <strong className="text-[#0B1F3B] font-semibold">ESKO LIFTS</strong> is a dedicated manufacturer and solution provider of high-performance elevators. We merge Swiss-inspired mechanical discipline, modern cabin design, and rigorous on-site installation to deliver vertical transport that endures for decades.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-200">
                {[
                  { icon: Factory, label: 'Manufacturing', sub: 'Precision built' },
                  { icon: Compass, label: 'Designing', sub: 'Custom CAD' },
                  { icon: Wrench, label: 'Installation', sub: 'Turnkey handover' },
                ].map((pillar) => (
                  <div key={pillar.label} className="pt-4">
                    <pillar.icon className="w-5 h-5 text-[#1E5EFF] mb-2.5" strokeWidth={1.6} />
                    <p className="text-sm font-semibold text-[#0B1F3B]">{pillar.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{pillar.sub}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.26}>
              <div className="pt-3 flex flex-wrap gap-4 items-center">
                <Link
                  to="/about"
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-md bg-[#0B1F3B] hover:bg-[#1E5EFF] text-white text-sm font-semibold transition-colors duration-300"
                >
                  <span>Discover Our Story</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  to="/specifications"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3B] hover:text-[#1E5EFF] border-b border-[#0B1F3B]/30 hover:border-[#1E5EFF] pb-0.5 transition-colors"
                >
                  <span>Technical Specifications</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. OUR RANGE OF LIFTS — pinned floor-by-floor ride, or cards on small screens */}
      {canRide && lifts.length > 1 ? (
        <LiftRideSection lifts={lifts} />
      ) : (
        <section className="py-24 lg:py-28 bg-[#F3F5F8]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14 pb-6 border-b border-slate-200/90">
              <div>
                <Eyebrow className="mb-3">Vertical Mobility Portfolio</Eyebrow>
                <h2 className="text-3xl sm:text-5xl font-semibold text-[#0B1F3B]">
                  <TextLineReveal>
                    Our Range of{' '}
                    <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                      Lifts
                    </em>
                  </TextLineReveal>
                </h2>
              </div>
              <Reveal delay={0.1}>
                <Link
                  to="/lifts"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3B] hover:text-[#1E5EFF] group"
                >
                  <span>View All {lifts.length} Categories</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredLifts.map((lift, i) => (
                <Reveal key={lift.id} delay={i * 0.06}>
                  <Link
                    to={`/lifts/${lift.slug}`}
                    className="group relative block h-72 rounded-2xl overflow-hidden shadow-[0_14px_34px_-16px_rgba(11,31,59,0.22)] hover:shadow-[0_26px_48px_-14px_rgba(11,31,59,0.34)] transition-all duration-500"
                  >
                    <img
                      src={lift.heroImage}
                      alt={lift.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061224]/95 via-[#0B1F3B]/50 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#00B4FF] mb-1">
                          0{i + 1} · {lift.speedRange}
                        </p>
                        <h3 className="text-xl font-semibold text-white group-hover:text-[#E2F1FF] transition-colors">
                          {lift.shortName}
                        </h3>
                        <p className="text-xs text-slate-200/90 mt-1">{lift.cardDescription}</p>
                      </div>
                      <span className="w-9 h-9 rounded-full border border-white/35 bg-white/10 group-hover:bg-[#1E5EFF] group-hover:border-[#1E5EFF] flex items-center justify-center text-white shrink-0 transition-all duration-300">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            {/* MRL feature strip */}
            <Reveal delay={0.12}>
              <Link
                to="/lifts/mrl-lifts"
                className="mt-8 group flex flex-col md:flex-row items-center gap-7 p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/90 hover:border-[#1E5EFF]/40 shadow-[0_12px_32px_-16px_rgba(11,31,59,0.1)] transition-all duration-300"
              >
                <div className="w-full md:w-64 h-40 rounded-xl overflow-hidden shrink-0">
                  <img
                    src="/images/passenger-lift-lobby.jpg"
                    alt="MRL lifts"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E5EFF] mb-2">
                    New · Machine Room-Less
                  </p>
                  <h3 className="text-2xl font-semibold text-[#0B1F3B] group-hover:text-[#1E5EFF] transition-colors">
                    MRL Lifts: No Machine Room
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                    The motor sits inside the shaft, so nothing is built on your roof. Made for luxury homes and villas, with a pitless option.
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0B1F3B] group-hover:bg-[#1E5EFF] text-white text-sm font-semibold shrink-0 transition-colors">
                  <span>Explore</span>
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* 4. LIFT DOORS & CABIN SOLUTIONS — Deep Navy Gallery */}
      <section className="relative bg-[#0B1F3B] overflow-hidden py-24 lg:py-28">
        <div className="absolute inset-0 blueprint-grid opacity-15 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <Eyebrow tone="dark">06 Catalogue Door Options</Eyebrow>
            <h2 className="text-3xl sm:text-5xl font-semibold text-white leading-[1.08]">
              <TextLineReveal>Lift Doors &amp;</TextLineReveal>
              <TextLineReveal delay={0.08}>
                <em className="font-editorial font-normal italic text-[#E2F1FF] text-[1.12em]">
                  Cabin
                </em>{' '}
                Solutions
              </TextLineReveal>
            </h2>
            <Reveal delay={0.14}>
              <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                Durable, safety-interlocked landing doors designed for modern lobbies — from rugged collapsible gates to architectural full-glass SS automatic doors.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/doors"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B] text-sm font-semibold transition-colors"
                >
                  <span>Explore Door Range</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/specifications"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-white/20 hover:border-white/50 text-white text-sm font-medium transition-colors"
                >
                  <span>View Clearances</span>
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7 grid grid-cols-3 gap-3 sm:gap-4">
            {doors.slice(0, 6).map((door, idx) => (
              <Link
                key={door.id}
                to="/doors"
                className="group block rounded-xl overflow-hidden border border-white/10"
              >
                <DoorReveal
                  src={door.image}
                  alt={door.name}
                  delay={(idx % 3) * 0.12}
                  className="aspect-[3/4] bg-slate-900"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-[#061224]/92 via-transparent to-transparent" />
                  <p className="absolute inset-x-2 bottom-3 text-[11px] sm:text-xs font-medium text-white text-center leading-tight">
                    {door.name}
                  </p>
                </DoorReveal>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TECHNOLOGY & DRIVE SYSTEMS */}
      <section className="py-24 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14 pb-6 border-b border-slate-200/90">
            <div>
              <Eyebrow className="mb-3">Proven Drive Engineering</Eyebrow>
              <h2 className="text-3xl sm:text-5xl font-semibold text-[#0B1F3B]">
                <TextLineReveal>
                  Technology &amp;{' '}
                  <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                    Components
                  </em>
                </TextLineReveal>
              </h2>
            </div>
            <Reveal delay={0.1}>
              <Link
                to="/technology"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3B] hover:text-[#1E5EFF] group"
              >
                <span>Inspect Interactive Shaft</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {drives.map((drive, idx) => (
              <Reveal key={drive.id} delay={idx * 0.08}>
                <button
                  type="button"
                  onClick={() => setSpotlightDrive(drive)}
                  className="group text-left w-full rounded-2xl bg-[#F3F5F8] border border-slate-200/70 hover:border-[#1E5EFF] p-6 flex flex-col h-full transition-all duration-300 hover:shadow-[0_24px_48px_-18px_rgba(11,31,59,0.18)] cursor-pointer"
                >
                  <div className="h-56 rounded-xl bg-white flex flex-col mb-6 overflow-hidden">
                    <div className="px-4 pt-3 pb-1 shrink-0">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B1F3B]/70">
                        {drive.badge}
                      </span>
                    </div>
                    <div className="flex-1 min-h-0 flex items-center justify-center px-4 pb-4 overflow-hidden">
                      <img
                        src={drive.image}
                        alt={drive.name}
                        className="max-h-full w-auto object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-[#0B1F3B] group-hover:text-[#1E5EFF] transition-colors">
                    {drive.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#1E5EFF] mt-1">{drive.subtitle}</p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed flex-1">
                    {drive.description}
                  </p>
                  <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-[#0B1F3B] group-hover:text-[#1E5EFF]">
                    <span>Inspect Machine Details</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROJECT VIDEOS GALLERY (Synced live with Admin Panel → Videos) */}
      <VideoShowcaseSection />

      {/* 7. VERIFIED CLIENT REVIEWS (Synced live with Admin Panel → Reviews) */}
      <ClientReviewsSection />

      {/* 8. SERVICE LOCATIONS STRIP */}
      <section className="py-20 bg-[#F3F5F8] border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#1E5EFF] mb-2">
                Telangana &amp; Andhra Pradesh
              </p>
              <h2 className="text-2xl sm:text-4xl font-semibold text-[#0B1F3B]">
                {offices.length} Offices Serving You Locally
              </h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offices.map((loc, idx) => (
              <Reveal key={loc.id} delay={idx * 0.07}>
                <div className="bg-white rounded-2xl p-7 border border-slate-200/80 h-full hover:border-[#1E5EFF]/40 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1E5EFF]">
                      {loc.type}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-[#00B4FF]" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#0B1F3B]">{loc.city}</h3>
                  <p className="text-xs text-slate-500 font-medium mb-3">{loc.state}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{loc.address}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. OFFICIAL VISITING CARD */}
      <VisitingCardSection variant="light" id="visiting-card" />

      {/* Brand Story / Film Modal */}
      <AnimatePresence>
        {storyOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="ESKO LIFTS Film and Story"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#061224]/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setStoryOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.35, ease: ARCH_EASE }}
              className={`bg-[#0B1F3B] text-white rounded-2xl w-full ${
                storyVideo && storyParsed
                  ? storyIsVertical
                    ? 'max-w-lg'
                    : 'max-w-3xl'
                  : 'max-w-2xl'
              } max-h-[92vh] overflow-y-auto border border-white/15 relative shadow-2xl`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setStoryOpen(false)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[#061224]/60 hover:bg-white/15 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              {storyVideo && storyParsed && (
                <div
                  className={`relative bg-black w-full border-b border-white/10 ${
                    storyIsVertical ? 'h-[52vh] max-h-[460px]' : 'aspect-video'
                  }`}
                >
                  {storyParsed.type === 'direct' ? (
                    <video
                      key={storyVideoKey}
                      src={storyParsed.embedUrl}
                      poster={storyVideo.thumbnail || undefined}
                      controls
                      muted
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={(e) => {
                        const { videoWidth, videoHeight } = e.currentTarget;
                        if (videoWidth > 0 && videoHeight > 0) {
                          setStoryDetected({
                            key: storyVideoKey,
                            vertical: videoHeight > videoWidth,
                          });
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <iframe
                      key={storyVideoKey}
                      src={storyParsed.embedUrl}
                      title={storyVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  )}
                </div>
              )}

              <div className="p-6 sm:p-8">
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#00B4FF] font-semibold mb-2">
                  {storyVideo
                    ? [
                        'ESKO LIFTS Film & Story',
                        storyVideo.category,
                        storyVideo.duration,
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : 'ESKO LIFTS Film & Story'}
                </p>
                <h3 className="text-2xl sm:text-3xl font-semibold mb-3 pr-8">
                  {storyVideo?.title || settings?.tagline || 'Practical and stylish lifts'}
                </h3>
                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                  {storyVideo?.description ||
                    'From precision shaft engineering and Italian-grade traction drives to bespoke stainless steel and panoramic glass cabins, ESKO LIFTS delivers end-to-end vertical mobility across Hyderabad, Anantapur, and Kurnool.'}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStoryOpen(false);
                      onOpenEnquiry();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>Talk to Our Team</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <a
                    href={settings?.brochurePath || '/brochure/ESKO-Lifts-Catalogue.pdf'}
                    download="ESKO-Lifts-Catalogue.pdf"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md border border-white/25 hover:bg-white/10 text-sm font-medium transition-colors"
                  >
                    Download Catalogue PDF
                  </a>
                  <VisitingCardInlineControl tone="dark" />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Centered Machine Spotlight Modal */}
      <MachineSpotlightModal
        selectedDrive={spotlightDrive}
        onSelectDrive={setSpotlightDrive}
        onClose={() => setSpotlightDrive(null)}
        onEnquire={(subject) => onOpenEnquiry(subject)}
      />
    </div>
  );
}
