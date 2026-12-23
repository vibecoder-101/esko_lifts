import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LOGO_COLORS, LOGO_PATHS, LOGO_VIEWBOX } from '../data/eskoLogoPaths';

interface EskoIntroLoaderProps {
  onComplete: () => void;
}

// Tuned VVVF traction curve for weighted mechanical calm
const TRACTION_EASE = [0.16, 1, 0.3, 1] as const;
const FADE_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Subtle 4-point precision starburst glint rendered strictly at
 * key metal apexes (the Spire 'I' tip and Green UP arrow peak).
 */
function SpecularSparkle({
  cx,
  cy,
  size = 22,
  delay,
}: {
  cx: number;
  cy: number;
  size?: number;
  delay: number;
}) {
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.2, rotate: -15 }}
      animate={{
        opacity: [0, 0.95, 0],
        scale: [0.2, 1.15, 0.15],
        rotate: [-15, 0, 22],
      }}
      transition={{
        duration: 0.62,
        delay,
        times: [0, 0.42, 1],
        ease: [0.4, 0, 0.2, 1],
      }}
      style={{ transformOrigin: `${cx}px ${cy}px`, pointerEvents: 'none' }}
    >
      <path
        d={`M${cx},${cy - size} C${cx + size * 0.09},${cy - size * 0.09} ${cx + size * 0.09},${cy - size * 0.09} ${cx + size},${cy} C${cx + size * 0.09},${cy + size * 0.09} ${cx + size * 0.09},${cy + size * 0.09} ${cx},${cy + size} C${cx - size * 0.09},${cy + size * 0.09} ${cx - size * 0.09},${cy + size * 0.09} ${cx - size},${cy} C${cx - size * 0.09},${cy - size * 0.09} ${cx - size * 0.09},${cy - size * 0.09} ${cx},${cy - size} Z`}
        fill="#FFFFFF"
      />
      <circle cx={cx} cy={cy} r={size * 0.14} fill="#E0F2FE" />
    </motion.g>
  );
}

/**
 * International-grade pure-vector opening sequence built EXCLUSIVELY
 * from the actual components inside the client's ESKO LIFTS logo SVG:
 *   1. Green UP & Red DOWN arrows perform counterweight motion
 *   2. Spire 'I' & Red Base lock vertically on axis
 *   3. ESKO + L + FTS assemble into exact logo coordinates
 *   4. Tagline settles softly
 *   5. Dual-pass brushed-chrome specular gleam + trailing filament + apex glints
 *   6. Silky pure opacity fade-out dissolve revealing the full-bleed Hero
 */
export default function EskoIntroLoader({ onComplete }: EskoIntroLoaderProps) {
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // Assembly (0 -> 1.92s) + dual metallic sheen & glints (1.92 -> 2.95s) + brief breath -> fade out
    const fadeTimer = setTimeout(() => setFading(true), 3120);
    const doneTimer = setTimeout(() => {
      setGone(true);
      onComplete();
    }, 3920);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (gone) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: 0.78, ease: FADE_EASE }}
      onClick={() => {
        setFading(true);
        setTimeout(() => {
          setGone(true);
          onComplete();
        }, 720);
      }}
      className={`fixed inset-0 z-[200] bg-white flex items-center justify-center overflow-hidden select-none ${
        fading ? 'pointer-events-none' : 'cursor-pointer'
      }`}
      aria-label="ESKO LIFTS"
    >
      {/* Pure gallery-white canvas — ultra-subtle scale breath on fade dissolve */}
      <motion.div
        animate={{
          opacity: fading ? 0 : 1,
          scale: fading ? 1.035 : 1,
        }}
        transition={{ duration: 0.76, ease: FADE_EASE }}
        className="w-[min(78vw,660px)] px-4"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={LOGO_VIEWBOX}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="ESKO LIFTS — Practical and stylish lifts"
        >
          <defs>
            {/* Exact vector silhouette clip so the metallic shine ONLY touches the logo */}
            <clipPath id="esko-logo-shine-clip" clipPathUnits="userSpaceOnUse">
              <path d={LOGO_PATHS.esko} clipRule="evenodd" />
              <path d={LOGO_PATHS.letterL} clipRule="evenodd" />
              <path d={LOGO_PATHS.spireBlack} clipRule="evenodd" />
              <path d={LOGO_PATHS.spireRed} clipRule="evenodd" />
              <path d={LOGO_PATHS.fts} clipRule="evenodd" />
              <path d={LOGO_PATHS.greenArrow} clipRule="evenodd" />
              <path d={LOGO_PATHS.redArrow} clipRule="evenodd" />
              <path d={LOGO_PATHS.tagline} clipRule="evenodd" />
            </clipPath>

            {/* Primary broad brushed-chrome specular reflection */}
            <linearGradient id="esko-chrome-primary" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="22%" stopColor="#93C5FD" stopOpacity="0.24" />
              <stop offset="44%" stopColor="#E0F2FE" stopOpacity="0.62" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="56%" stopColor="#E0F2FE" stopOpacity="0.65" />
              <stop offset="78%" stopColor="#93C5FD" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Secondary razor-thin steel glint filament trailing behind Pass 1 */}
            <linearGradient id="esko-chrome-filament" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#BAE6FD" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Subtle cool ambient edge-glow filter for the specular sparkles */}
            <filter id="esko-sparkle-glow" x="-120%" y="-120%" width="340%" height="340%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ACT 1 (0.00s – 1.50s): Counterweight arrows motion */}
          <motion.g
            initial={{ x: -486, y: 155, opacity: 0 }}
            animate={{
              x: [-486, -486, 0],
              y: [155, 0, 0],
              opacity: [0, 1, 1],
            }}
            transition={{
              duration: 1.5,
              times: [0, 0.56, 1],
              ease: TRACTION_EASE,
            }}
          >
            <path
              d={LOGO_PATHS.greenArrow}
              fill={LOGO_COLORS.greenArrow}
              fillRule="evenodd"
            />
          </motion.g>

          <motion.g
            initial={{ x: -486, y: -155, opacity: 0 }}
            animate={{
              x: [-486, -486, 0],
              y: [-155, 0, 0],
              opacity: [0, 1, 1],
            }}
            transition={{
              duration: 1.5,
              times: [0, 0.56, 1],
              ease: TRACTION_EASE,
            }}
          >
            <path
              d={LOGO_PATHS.redArrow}
              fill={LOGO_COLORS.redArrow}
              fillRule="evenodd"
            />
          </motion.g>

          {/* ACT 2 (0.62s – 1.52s): Spire 'I' & crimson base lock vertically */}
          <motion.g
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.72, delay: 0.62, ease: TRACTION_EASE }}
          >
            <path
              d={LOGO_PATHS.spireRed}
              fill={LOGO_COLORS.spireRed}
              fillRule="evenodd"
            />
          </motion.g>

          <motion.g
            initial={{ y: -42, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.78, delay: 0.74, ease: TRACTION_EASE }}
          >
            <path
              d={LOGO_PATHS.spireBlack}
              fill={LOGO_COLORS.black}
              fillRule="evenodd"
            />
          </motion.g>

          {/* ACT 3 (1.00s – 1.76s): Wordmark glyphs settle into exact alignment */}
          <motion.g
            initial={{ x: 26, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.68, delay: 1.0, ease: TRACTION_EASE }}
          >
            <path
              d={LOGO_PATHS.esko}
              fill={LOGO_COLORS.eskoBlue}
              fillRule="evenodd"
            />
          </motion.g>

          <motion.g
            initial={{ x: 14, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.62, delay: 1.08, ease: TRACTION_EASE }}
          >
            <path
              d={LOGO_PATHS.letterL}
              fill={LOGO_COLORS.black}
              fillRule="evenodd"
            />
          </motion.g>

          <motion.g
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.64, delay: 1.12, ease: TRACTION_EASE }}
          >
            <path
              d={LOGO_PATHS.fts}
              fill={LOGO_COLORS.black}
              fillRule="evenodd"
            />
          </motion.g>

          {/* ACT 4 (1.38s – 1.98s): Exact vector tagline rises smoothly */}
          <motion.g
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.62, delay: 1.38, ease: TRACTION_EASE }}
          >
            <path
              d={LOGO_PATHS.tagline}
              fill={LOGO_COLORS.black}
              fillRule="evenodd"
            />
          </motion.g>

          {/*
            ACT 5 (1.92s – 2.94s): Dual-Pass Studio Metallic Gleam
            Clipped strictly inside the exact logo vector silhouette — zero spill
          */}
          <g
            clipPath="url(#esko-logo-shine-clip)"
            style={{ pointerEvents: 'none', mixBlendMode: 'screen' }}
          >
            {/* Pass 1: Broad brushed-chrome primary sweep */}
            <g transform="skewX(-20)">
              <motion.rect
                y={-90}
                width={260}
                height={680}
                fill="url(#esko-chrome-primary)"
                initial={{ x: -340, opacity: 0 }}
                animate={{
                  x: [-340, 1520],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 0.88,
                  delay: 1.92,
                  times: [0, 0.12, 0.88, 1],
                  ease: [0.42, 0, 0.2, 1],
                }}
              />
            </g>

            {/* Pass 2: Crisp thin trailing glint filament */}
            <g transform="skewX(-20)">
              <motion.rect
                y={-90}
                width={64}
                height={680}
                fill="url(#esko-chrome-filament)"
                initial={{ x: -240, opacity: 0 }}
                animate={{
                  x: [-240, 1540],
                  opacity: [0, 0.95, 0.95, 0],
                }}
                transition={{
                  duration: 0.86,
                  delay: 2.08,
                  times: [0, 0.12, 0.88, 1],
                  ease: [0.42, 0, 0.2, 1],
                }}
              />
            </g>
          </g>

          {/* Precision specular sparkles timed precisely as the beam crosses the apexes */}
          <g filter="url(#esko-sparkle-glow)" style={{ pointerEvents: 'none' }}>
            {/* Tip of the Spire 'I' (x=789-135=654, y=95-88=7) */}
            <SpecularSparkle cx={654} cy={14} size={22} delay={2.36} />
            {/* Peak of the Green UP Arrow (x=1173-135=1038, y=191-88=103) */}
            <SpecularSparkle cx={1038} cy={104} size={18} delay={2.62} />
          </g>
        </svg>
      </motion.div>
    </motion.div>
  );
}
