import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, Gauge, Users } from 'lucide-react';
import type { LiftCategory } from '../data/eskoData';
import { scrollToY } from '../lib/smoothScroll';
import { ARCH_EASE, Eyebrow, Reveal, TextLineReveal } from './MotionPrimitives';

/** Scroll distance between two floors, as a share of the viewport height. */
const FLOOR_SCROLL_VH = 62;
/** Share of that distance the car rests at each floor before and after moving. */
const DWELL = 0.24;
/** Floor-to-floor travel: over 100% so the slab between two floors is visible. */
const FLOOR_STEP = 104;

/** Maps linear scroll onto lift motion: rest, accelerate, decelerate, rest. */
function toFloorPosition(progress: number, floors: number) {
  const x = progress * (floors - 1);
  const floor = Math.min(Math.floor(x), floors - 2);
  const t = Math.min(1, Math.max(0, (x - floor - DWELL) / (1 - 2 * DWELL)));
  return floor + t * t * (3 - 2 * t);
}

/** Content for every floor stacked up the shaft, moved past a fixed window. */
function Shaft({ position, children }: { position: MotionValue<number>; children: React.ReactNode }) {
  const y = useTransform(position, (p) => `${p * FLOOR_STEP}%`);
  return (
    <motion.div style={{ y }} className="absolute inset-0 will-change-transform">
      {children}
    </motion.div>
  );
}

const floorOffset = (i: number) => ({ top: `${i * -FLOOR_STEP}%` });

/**
 * Pinned "ride" through the lift range. Scrolling moves the car floor by floor;
 * the button panel jumps straight to any of them.
 */
export default function LiftRideSection({ lifts }: { lifts: LiftCategory[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [goingUp, setGoingUp] = useState(true);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const position = useTransform(scrollYProgress, (p) => toFloorPosition(p, lifts.length));

  useMotionValueEvent(position, 'change', (latest) => {
    const previous = position.getPrevious() ?? 0;
    if (latest !== previous) setGoingUp(latest > previous);
    setActive(Math.round(latest));
  });

  const goToFloor = (floor: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const distance = section.offsetHeight - window.innerHeight;
    scrollToY(top + (floor / (lifts.length - 1)) * distance);
  };

  const lift = lifts[active] ?? lifts[0];

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#F3F5F8]"
      style={{ height: `${(lifts.length - 1) * FLOOR_SCROLL_VH + 100}vh` }}
      aria-label="Our range of lifts"
    >
      <div className="sticky top-0 h-screen pt-28 pb-10">
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 grid grid-cols-12 gap-12">
          {/* Heading + details for the current floor */}
          <div className="col-span-5 flex flex-col justify-between py-2">
            <div>
              <Eyebrow className="mb-3">Vertical Mobility Portfolio</Eyebrow>
              <h2 className="text-4xl xl:text-5xl font-semibold text-[#0B1F3B]">
                <TextLineReveal>
                  Our Range of{' '}
                  <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                    Lifts
                  </em>
                </TextLineReveal>
              </h2>
              <Reveal delay={0.1}>
                <Link
                  to="/lifts"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3B] hover:text-[#1E5EFF] group"
                >
                  <span>View All {lifts.length} Categories</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>

            <div>
              <div
                className="relative overflow-hidden h-[1em] w-[1.35em] text-[104px] xl:text-[128px] leading-none font-light tracking-[-0.04em] tabular-nums text-[#0B1F3B] font-[family-name:var(--font-heading)]"
                aria-hidden="true"
              >
                <Shaft position={position}>
                  {lifts.map((l, i) => (
                    <span key={l.id} className="absolute inset-x-0 h-full" style={floorOffset(i)}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  ))}
                </Shaft>
              </div>

              {/* Fixed height so the number above never shifts between floors */}
              <div className="mt-5 h-[232px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={lift.id}
                    initial={{ opacity: 0, y: goingUp ? -14 : 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.4, ease: ARCH_EASE }}
                  >
                    <h3 className="text-2xl xl:text-3xl font-semibold text-[#0B1F3B]">
                      {lift.name}
                    </h3>
                    <p className="mt-2 text-slate-600 leading-relaxed max-w-md line-clamp-2">
                      {lift.tagline}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#0B1F3B]">
                      <span className="inline-flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#1E5EFF]" strokeWidth={1.75} />
                        {lift.capacityRange.split('(')[0].trim()}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Gauge className="w-4 h-4 text-[#1E5EFF]" strokeWidth={1.75} />
                        {lift.speedRange}
                      </span>
                    </div>
                    <Link
                      to={`/lifts/${lift.slug}`}
                      className="group mt-6 inline-flex items-center gap-2.5 px-6 py-3 rounded-md bg-[#0B1F3B] hover:bg-[#1E5EFF] text-white text-sm font-semibold transition-colors duration-300"
                    >
                      <span>Explore {lift.shortName}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* View out of the car, passing each floor */}
          <div className="col-span-7 flex gap-6 min-h-0">
            <Link
              to={`/lifts/${lift.slug}`}
              aria-label={`Explore ${lift.name}`}
              className="relative flex-1 rounded-2xl overflow-hidden bg-[#061224] shadow-[0_28px_64px_-24px_rgba(11,31,59,0.45)]"
            >
              <Shaft position={position}>
                {lifts.map((l, i) => (
                  <img
                    key={l.id}
                    src={l.heroImage}
                    alt={l.name}
                    className="absolute inset-x-0 w-full h-full object-cover"
                    style={floorOffset(i)}
                  />
                ))}
              </Shaft>
            </Link>

            {/* Car operating panel */}
            <div className="self-center flex flex-col items-center gap-2 [@media(max-height:700px)]:gap-1.5 rounded-2xl bg-[#0B1F3B] px-3 py-4 shadow-[0_20px_44px_-20px_rgba(11,31,59,0.6)]">
              <div className="mb-1 flex flex-col items-center" aria-hidden="true">
                <ChevronUp
                  className={`w-5 h-5 transition-colors duration-300 ${goingUp ? 'text-[#49C13B]' : 'text-white/20'}`}
                  strokeWidth={2.5}
                />
                <ChevronDown
                  className={`-mt-1.5 w-5 h-5 transition-colors duration-300 ${goingUp ? 'text-white/20' : 'text-[#F2413E]'}`}
                  strokeWidth={2.5}
                />
              </div>
              {lifts
                .map((l, i) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => goToFloor(i)}
                    title={l.name}
                    aria-label={`Go to ${l.name}`}
                    aria-current={i === active}
                    className={`w-10 h-10 [@media(max-height:700px)]:w-9 [@media(max-height:700px)]:h-9 rounded-full border text-sm font-semibold tabular-nums transition-all duration-300 cursor-pointer ${
                      i === active
                        ? 'border-[#00B4FF] text-white bg-[#1E5EFF] shadow-[0_0_0_4px_rgba(0,180,255,0.18)]'
                        : 'border-white/20 text-white/70 hover:border-white/60 hover:text-white'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))
                .reverse()}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
