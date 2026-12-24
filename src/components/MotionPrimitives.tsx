import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import Lenis from 'lenis';
import { useIntroRevealed } from '../context/IntroContext';
import { registerLenis } from '../lib/smoothScroll';

export const ARCH_EASE = [0.22, 1, 0.36, 1] as const;
/** Slow start, long settle: how a lift door or car actually moves. */
export const LIFT_EASE = [0.72, 0, 0.16, 1] as const;

/**
 * Lenis silky inertial smooth scrolling wrapper
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.6,
    });
    registerLenis(lenis);

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      registerLenis(null);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return <>{children}</>;
}

/**
 * True once the element has scrolled comfortably into view (not just its first
 * pixel) and the intro doors are open. The large top margin also counts
 * anything already scrolled past, so a fast scroll or jump link never leaves
 * hidden content behind.
 */
export function useReveal(ref: RefObject<Element | null>, bottomInsetPercent = 12) {
  const revealed = useIntroRevealed();
  const inView = useInView(ref, { once: true, margin: `100000px 0px ${-bottomInsetPercent}% 0px` as const });
  return revealed && inView;
}

/**
 * Right-edge architectural elevator-shaft scroll progress rail
 */
export function ElevatorScrollIndicator() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  const carTop = useTransform(smooth, [0, 1], ['0%', '92%']);

  return (
    <div
      className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col items-center pointer-events-none select-none"
      aria-hidden="true"
    >
      <div className="relative w-[2px] h-32 bg-slate-400/35 rounded-full overflow-hidden">
        <motion.div
          className="absolute inset-x-0 top-0 bottom-0 bg-gradient-to-b from-[#00B4FF] to-[#1E5EFF] origin-top"
          style={{ scaleY: smooth }}
        />
      </div>
      <motion.div
        style={{ top: carTop }}
        className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#1E5EFF] ring-4 ring-[#1E5EFF]/20"
      />
    </div>
  );
}

/**
 * Clean architectural route transition — smooth curtain wipe + gentle settle
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.22, ease: 'easeOut' } }}
      transition={{ duration: 0.45, ease: ARCH_EASE }}
      className="relative"
    >
      {/* Brief elevator-curtain reveal bar across top on every route switch */}
      <motion.div
        initial={{ scaleX: 1, opacity: 1 }}
        animate={{ scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.55, ease: ARCH_EASE }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#0B1F3B] via-[#1E5EFF] to-[#00B4FF] origin-right z-[90] pointer-events-none"
      />
      {children}
    </motion.div>
  );
}

/**
 * Smooth scroll-triggered reveal with architectural cubic-bezier easing
 */
interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, y = 28, className = '' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const show = useReveal(ref);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.8, delay, ease: ARCH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked headline line that rises from behind its own baseline.
 * The padding / negative margin pair keeps descenders and italics unclipped.
 */
export function TextLineReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const show = useReveal(ref);

  return (
    <span
      ref={ref}
      className={`block overflow-hidden pt-[0.08em] -mt-[0.08em] pb-[0.2em] -mb-[0.2em] pr-[0.1em] -mr-[0.1em] ${className}`}
    >
      <motion.span
        className="block"
        initial={{ y: '125%' }}
        animate={{ y: show ? '0%' : '125%' }}
        transition={{ duration: 0.95, delay, ease: ARCH_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Section label: the hairline draws itself, then the text follows.
 */
export function Eyebrow({
  children,
  tone = 'light',
  className = '',
}: {
  children: ReactNode;
  /** Background the label sits on */
  tone?: 'light' | 'dark';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const show = useReveal(ref);
  const line = tone === 'dark' ? 'bg-[#00B4FF]' : 'bg-[#1E5EFF]';
  const text = tone === 'dark' ? 'text-[#00B4FF]' : 'text-[#1E5EFF]';

  return (
    <div ref={ref} className={`flex items-center gap-3 ${className}`}>
      <motion.span
        className={`w-8 h-px origin-left ${line}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: show ? 1 : 0 }}
        transition={{ duration: 0.7, ease: ARCH_EASE }}
      />
      <motion.span
        className={`text-[11px] font-bold uppercase tracking-[0.22em] ${text}`}
        initial={{ opacity: 0, x: -10 }}
        animate={show ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
        transition={{ duration: 0.7, delay: 0.14, ease: ARCH_EASE }}
      >
        {children}
      </motion.span>
    </div>
  );
}

/**
 * Image reveal that rises from its base like a lift car filling the frame
 */
export function CurtainImage({
  children,
  delay = 0.05,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  // Observed on the unclipped wrapper: a fully clipped element never intersects.
  const ref = useRef<HTMLDivElement>(null);
  const show = useReveal(ref);

  return (
    <div ref={ref}>
      <motion.div
        initial={{ clipPath: 'inset(100% 0% 0% 0% round 16px)' }}
        animate={{
          clipPath: show
            ? 'inset(0% 0% 0% 0% round 16px)'
            : 'inset(100% 0% 0% 0% round 16px)',
        }}
        transition={{ duration: 1.15, delay, ease: LIFT_EASE }}
        className={`overflow-hidden ${className}`}
      >
        <motion.div
          initial={{ scale: 1.16 }}
          animate={{ scale: show ? 1 : 1.16 }}
          transition={{ duration: 1.5, delay, ease: ARCH_EASE }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Two brushed-steel lift doors that part to reveal their content on scroll.
 * Place inside a `relative overflow-hidden` frame, on top of the image.
 */
export function LiftDoors({ show, delay = 0 }: { show: boolean; delay?: number }) {
  const transition = { duration: 1.15, delay, ease: LIFT_EASE };
  return (
    <div className="absolute inset-0 z-10 pointer-events-none" aria-hidden="true">
      <motion.div
        className="lift-door lift-door--left"
        initial={{ x: '0%' }}
        animate={{ x: show ? '-101%' : '0%' }}
        transition={transition}
      />
      <motion.div
        className="lift-door lift-door--right"
        initial={{ x: '0%' }}
        animate={{ x: show ? '101%' : '0%' }}
        transition={transition}
      />
    </div>
  );
}

/**
 * Image framed behind lift doors. `children` render as overlays above the image.
 */
export function DoorReveal({
  src,
  alt,
  delay = 0,
  className = '',
  imgClassName = '',
  children,
}: {
  src: string;
  alt: string;
  delay?: number;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const show = useReveal(ref);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        className="w-full h-full"
        initial={{ scale: 1.14 }}
        animate={{ scale: show ? 1 : 1.14 }}
        transition={{ duration: 1.6, delay, ease: ARCH_EASE }}
      >
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${imgClassName}`}
        />
      </motion.div>
      {children}
      <LiftDoors show={show} delay={delay} />
    </div>
  );
}

/**
 * Number whose digits roll into place like a lift's floor indicator.
 */
export function RollingNumber({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  // No inset: the hero's stats sit right at the bottom edge of the screen.
  const show = useReveal(ref, 0);

  return (
    <span ref={ref} className="inline-block">
      <span className="sr-only">{value}</span>
      <span className="inline-flex h-[1.1em] leading-[1.1] overflow-hidden" aria-hidden="true">
        {[...value].map((char, i) => {
          if (!/\d/.test(char)) return <span key={i}>{char}</span>;
          // A zero travels one full turn so that it moves too.
          const stop = Number(char) || 10;
          return (
            <motion.span
              key={i}
              className="flex flex-col"
              initial={{ y: '0em' }}
              animate={{ y: show ? `${stop * -1.1}em` : '0em' }}
              transition={{ duration: 1.3, delay: delay + i * 0.09, ease: LIFT_EASE }}
            >
              {Array.from({ length: 11 }, (_, n) => (
                <span key={n} className="block h-[1.1em]">
                  {n % 10}
                </span>
              ))}
            </motion.span>
          );
        })}
      </span>
    </span>
  );
}

/**
 * Continuous scroll-linked vertical parallax image frame. The image is taller
 * than its frame by exactly the distance it travels, so no edge ever shows.
 */
export function ParallaxFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  range = 28,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Travel in px either side of centre */
  range?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const travel = reducedMotion ? 0 : range;
  const y = useTransform(scrollYProgress, [0, 1], [-travel, travel]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        style={{ y, top: -range, height: `calc(100% + ${range * 2}px)` }}
        className={`absolute inset-x-0 w-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}
