import { LOGO_COLORS, LOGO_PATHS, LOGO_VIEWBOX } from '../data/eskoLogoPaths';

interface EskoLogoVectorProps {
  className?: string;
  /** 'light' = original colors on white; 'dark' = crisp white wordmark + brand accents on dark navy */
  variant?: 'light' | 'dark';
  showTagline?: boolean;
}

/**
 * Pixel-exact scalable vector SVG reconstruction of the client's ESKO LIFTS logo.
 * Zero white background box, infinitely crisp at any resolution.
 */
export default function EskoLogoVector({
  className = 'h-10 w-auto',
  variant = 'light',
  showTagline = true,
}: EskoLogoVectorProps) {
  const eskoFill = variant === 'dark' ? '#FFFFFF' : LOGO_COLORS.eskoBlue;
  const inkFill = variant === 'dark' ? '#E8EEF7' : LOGO_COLORS.black;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={showTagline ? LOGO_VIEWBOX : '0 0 1133 360'}
      className={className}
      role="img"
      aria-label="ESKO LIFTS — Practical and stylish lifts"
    >
      <path d={LOGO_PATHS.esko} fill={eskoFill} fillRule="evenodd" />
      <path d={LOGO_PATHS.letterL} fill={inkFill} fillRule="evenodd" />
      <path d={LOGO_PATHS.spireBlack} fill={inkFill} fillRule="evenodd" />
      <path d={LOGO_PATHS.spireRed} fill={LOGO_COLORS.spireRed} fillRule="evenodd" />
      <path d={LOGO_PATHS.fts} fill={inkFill} fillRule="evenodd" />
      <path d={LOGO_PATHS.greenArrow} fill={LOGO_COLORS.greenArrow} fillRule="evenodd" />
      <path d={LOGO_PATHS.redArrow} fill={LOGO_COLORS.redArrow} fillRule="evenodd" />
      {showTagline && (
        <path d={LOGO_PATHS.tagline} fill={inkFill} fillRule="evenodd" />
      )}
    </svg>
  );
}
