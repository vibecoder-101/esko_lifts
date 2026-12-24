import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Reveal, TextLineReveal } from './MotionPrimitives';

interface PageHeroProps {
  /** Current page name shown in the breadcrumb */
  crumb: string;
  /** Headline: plain part, then the italic editorial accent */
  lead: string;
  accent: string;
  description: string;
  image?: string;
  action?: ReactNode;
  /** Match full-width pages instead of the default centred container */
  wide?: boolean;
}

/** Navy banner shared by every inner page. */
export default function PageHero({
  crumb,
  lead,
  accent,
  description,
  image,
  action,
  wide = false,
}: PageHeroProps) {
  return (
    <section className="relative bg-[#0B1F3B] pt-32 pb-16 overflow-hidden">
      {image ? (
        <>
          <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07152B] via-[#0B1F3B]/90 to-[#0B1F3B]/60" />
        </>
      ) : (
        <div className="absolute inset-0 blueprint-grid opacity-20 pointer-events-none" />
      )}
      <div
        className={`relative z-10 ${
          wide ? 'w-full px-5 sm:px-8 lg:px-14 xl:px-20' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
        }`}
      >
        <p className="text-xs text-slate-300 mb-4">
          <Link to="/" className="hover:text-white transition-colors">Home</Link>{' '}
          <span className="mx-2 text-slate-500">/</span>
          <span className="text-[#00B4FF] font-medium">{crumb}</span>
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.06]">
              <TextLineReveal>
                {lead}{' '}
                <em className="font-editorial font-normal italic text-[#E2F1FF] text-[1.1em]">
                  {accent}
                </em>
              </TextLineReveal>
            </h1>
            <Reveal delay={0.15} y={18}>
              <p className="text-slate-300 mt-4 max-w-2xl text-base sm:text-lg leading-relaxed">
                {description}
              </p>
            </Reveal>
          </div>
          {action && (
            <Reveal delay={0.25} y={18} className="lg:col-span-4 lg:text-right">
              {action}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
