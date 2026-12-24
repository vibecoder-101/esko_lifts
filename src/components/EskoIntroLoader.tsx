import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useEskoStore } from '../context/EskoStoreContext';
import { LOGO_COLORS, LOGO_PATHS, LOGO_VIEWBOX } from '../data/eskoLogoPaths';
import { setScrollLocked } from '../lib/smoothScroll';
import './EskoIntroLoader.css';

interface EskoIntroLoaderProps {
  /** Doors have started to part: page entrance animations can begin. */
  onReveal: () => void;
  /** Doors are fully open: the intro can be removed. */
  onComplete: () => void;
}

const LOGO_WIDTH = 1133;
/** The one x where a cut touches no glyph: "ESKO / Practical and" | "LIFTS / stylish lifts" */
const SEAM_X = 580.5;

const ASSEMBLED_MS = 2250;
const MAX_DATA_WAIT_MS = 1500;
const REVEAL_AFTER_OPEN_MS = 320;
const DOOR_MS = 1150;

const subpaths = (d: string) => d.match(/M[^Z]+Z/g) ?? [];
const startX = (d: string) => Number(d.slice(1).split(',')[0]);

// The "O" is two sub-paths (outline + counter); "FT" is a single joined shape.
const [E = '', S = '', K = '', ...O] = subpaths(LOGO_PATHS.esko);
const [FT = '', LAST_S = ''] = subpaths(LOGO_PATHS.fts);
const TAGLINE = subpaths(LOGO_PATHS.tagline);
const TAGLINE_LEFT = TAGLINE.filter((d) => startX(d) < SEAM_X).join('');
const TAGLINE_RIGHT = TAGLINE.filter((d) => startX(d) >= SEAM_X).join('');

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

/** A glyph that rises into place from behind its masked baseline. */
function Rise({ d, fill, delay, from = 262, slow = false }: {
  d: string;
  fill: string;
  delay: number;
  from?: number;
  slow?: boolean;
}) {
  return (
    <path
      d={d}
      fill={fill}
      fillRule="evenodd"
      className={`esko-intro__rise ${slow ? 'esko-intro__rise--slow' : ''}`}
      style={vars({ '--d': `${delay}ms`, '--from': `${from}px` })}
    />
  );
}

/**
 * Opening sequence built only from the client's own logo artwork. The logo is
 * assembled across two closed lift doors, which then part to reveal the page.
 */
export default function EskoIntroLoader({ onReveal, onComplete }: EskoIntroLoaderProps) {
  const { loading } = useEskoStore();
  const reducedMotion = useReducedMotion();
  const [assembled, setAssembled] = useState(false);
  const [waitedEnough, setWaitedEnough] = useState(false);
  const [skipped, setSkipped] = useState(false);

  // Hold the doors briefly if content is still loading, but never indefinitely.
  const opening = skipped || (assembled && (!loading || waitedEnough));

  // Distance (in logo units) from below the fold up to the "I"'s resting place.
  const [travel] = useState(() => {
    const logoPx = Math.min(window.innerWidth * 0.84, 660);
    return (window.innerHeight / 2) * (LOGO_WIDTH / logoPx) + 320;
  });

  const callbacks = useRef({ onReveal, onComplete });
  useEffect(() => {
    callbacks.current = { onReveal, onComplete };
  });

  useEffect(() => {
    const hold = reducedMotion ? 700 : ASSEMBLED_MS;
    const assembledTimer = setTimeout(() => setAssembled(true), hold);
    const waitTimer = setTimeout(() => setWaitedEnough(true), hold + MAX_DATA_WAIT_MS);
    return () => {
      clearTimeout(assembledTimer);
      clearTimeout(waitTimer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    setScrollLocked(!opening);
    return () => setScrollLocked(false);
  }, [opening]);

  useEffect(() => {
    if (!opening) return;
    const revealTimer = setTimeout(
      () => callbacks.current.onReveal(),
      reducedMotion ? 0 : REVEAL_AFTER_OPEN_MS
    );
    const doneTimer = setTimeout(
      () => callbacks.current.onComplete(),
      reducedMotion ? 320 : DOOR_MS + 50
    );
    return () => {
      clearTimeout(revealTimer);
      clearTimeout(doneTimer);
    };
  }, [opening, reducedMotion]);

  const skip = useCallback(() => setSkipped(true), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [skip]);

  return (
    <div
      className={`esko-intro ${opening ? 'is-opening' : ''}`}
      style={vars({ '--seam': SEAM_X / LOGO_WIDTH, '--travel': `${travel}px` })}
      onClick={skip}
      aria-hidden="true"
    >
      <div className="esko-intro__scrim" />

      <div className="esko-intro__door esko-intro__door--left">
        <svg viewBox={LOGO_VIEWBOX} className="esko-intro__logo">
          <defs>
            <clipPath id="intro-word-left">
              <rect x="0" y="96" width={SEAM_X} height="253" />
            </clipPath>
            <clipPath id="intro-tag-left">
              <rect x="0" y="368" width={SEAM_X} height="116" />
            </clipPath>
          </defs>
          <g clipPath="url(#intro-word-left)">
            <Rise d={O.join('')} fill={LOGO_COLORS.eskoBlue} delay={950} />
            <Rise d={K} fill={LOGO_COLORS.eskoBlue} delay={1010} />
            <Rise d={S} fill={LOGO_COLORS.eskoBlue} delay={1070} />
            <Rise d={E} fill={LOGO_COLORS.eskoBlue} delay={1130} />
          </g>
          <g clipPath="url(#intro-tag-left)">
            <Rise d={TAGLINE_LEFT} fill={LOGO_COLORS.black} delay={1420} from={120} />
          </g>
        </svg>
      </div>

      <div className="esko-intro__door esko-intro__door--right">
        <span className="esko-intro__gap esko-intro__gap--top" />
        <span className="esko-intro__gap esko-intro__gap--bottom" />
        <svg viewBox={LOGO_VIEWBOX} className="esko-intro__logo">
          <defs>
            <clipPath id="intro-word-right">
              <rect x={SEAM_X} y="96" width={LOGO_WIDTH - SEAM_X} height="253" />
            </clipPath>
            <clipPath id="intro-tag-right">
              <rect x={SEAM_X} y="368" width={LOGO_WIDTH - SEAM_X} height="116" />
            </clipPath>
          </defs>
          <line
            className="esko-intro__rail"
            x1="655"
            x2="655"
            y1={244 - travel}
            y2={244 + travel}
          />
          <g clipPath="url(#intro-word-right)">
            <Rise d={LOGO_PATHS.letterL} fill={LOGO_COLORS.black} delay={880} />
            <Rise d={FT} fill={LOGO_COLORS.black} delay={910} />
            <Rise d={LAST_S} fill={LOGO_COLORS.black} delay={970} />
            <Rise d={LOGO_PATHS.greenArrow} fill={LOGO_COLORS.greenArrow} delay={960} slow />
            <Rise
              d={LOGO_PATHS.redArrow}
              fill={LOGO_COLORS.redArrow}
              delay={960}
              from={-262}
              slow
            />
          </g>
          <g className="esko-intro__car">
            <path d={LOGO_PATHS.spireBlack} fill={LOGO_COLORS.black} fillRule="evenodd" />
            <path d={LOGO_PATHS.spireRed} fill={LOGO_COLORS.spireRed} fillRule="evenodd" />
          </g>
          <g clipPath="url(#intro-tag-right)">
            <Rise d={TAGLINE_RIGHT} fill={LOGO_COLORS.black} delay={1420} from={120} />
          </g>
        </svg>
      </div>
    </div>
  );
}
