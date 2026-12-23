import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import Lenis from 'lenis';

export const ARCH_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Lenis silky inertial smooth scrolling wrapper
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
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
      <div className="relative w-[2px] h-32 bg-[#0B1F3B]/15 rounded-full overflow-hidden">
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
      exit={{ opacity: 0, y: -14 }}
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

export function Reveal({ children, delay = 0, y = 22, className = '' }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.65, delay, ease: ARCH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked architectural headline line reveal (reliable span wrapper)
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
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '40%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.7, delay, ease: ARCH_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Architectural curtain image reveal (clip-path wipe)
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
  return (
    <motion.div
      initial={{ clipPath: 'inset(10% 0% 0% 0% round 16px)', opacity: 0.25 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.85, delay, ease: ARCH_EASE }}
      className={`overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Continuous scroll-linked vertical parallax image frame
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
  range?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-range, range]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.04, 1.08]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        style={{ y, scale }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}
