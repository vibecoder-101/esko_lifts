import { useState } from 'react';
import { MapPin, Play, Quote, Star } from 'lucide-react';
import {
  getYoutubeThumb,
  useEskoStore,
  type VideoItem,
} from '../context/EskoStoreContext';
import { Reveal, TextLineReveal } from './MotionPrimitives';
import VideoLightboxModal from './VideoLightboxModal';

/**
 * Clean Architectural Video Gallery synced live with Admin Panel → Videos
 */
export function VideoShowcaseSection() {
  const { videos } = useEskoStore();
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const visibleVideos = videos.filter((v) => v.published && v.placement !== 'hero');
  if (visibleVideos.length === 0) return null;

  return (
    <section className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-24 lg:py-28 bg-[#0B1F3B] text-white relative overflow-hidden">
      <div className="absolute inset-0 blueprint-grid opacity-12 pointer-events-none" />
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-6 border-b border-white/12">
          <div>
            <Reveal>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-px bg-[#00B4FF]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#00B4FF]">
                  In Motion · Project Reels
                </span>
              </div>
            </Reveal>
            <h2 className="text-3xl sm:text-5xl font-semibold text-white">
              <TextLineReveal>
                Watch Our{' '}
                <em className="font-editorial font-normal italic text-[#E2F1FF] text-[1.12em]">
                  Installations
                </em>
              </TextLineReveal>
            </h2>
          </div>
          <p className="text-sm text-slate-300 max-w-md">
            Real walkthroughs, smooth ride tests, and architectural elevator showcases curated by our engineering team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleVideos.map((video, idx) => {
            const thumb = video.thumbnail || getYoutubeThumb(video.url) || '/images/hero-seamless.jpg';
            return (
              <Reveal key={video.id} delay={idx * 0.06}>
                <button
                  type="button"
                  onClick={() => setActiveVideo(video)}
                  className="group text-left w-full flex flex-col rounded-2xl overflow-hidden bg-white/[0.04] border border-white/10 hover:border-[#00B4FF]/60 transition-all duration-300 cursor-pointer h-full"
                >
                  <div className="relative aspect-video overflow-hidden bg-slate-900">
                    <img
                      src={thumb}
                      alt={video.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061224]/85 via-[#061224]/25 to-transparent" />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#061224]/80 backdrop-blur-sm text-[11px] font-semibold text-white tabular-nums">
                      {video.duration}
                    </span>
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-white/95 group-hover:bg-[#1E5EFF] text-[#0B1F3B] group-hover:text-white flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-110">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </span>
                  </div>
                  <div className="p-6 flex flex-col flex-1 gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#00B4FF]">
                      {video.category}
                    </p>
                    <h3 className="text-lg font-semibold text-white group-hover:text-[#E2F1FF] transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed flex-1">
                      {video.description}
                    </p>
                    <div className="pt-3 mt-1 border-t border-white/10 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-[#00B4FF]" />
                      <span>{video.location}</span>
                    </div>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>

      <VideoLightboxModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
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
          <Reveal>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-px bg-[#1E5EFF]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#1E5EFF]">
                Verified Client Voices
              </span>
            </div>
          </Reveal>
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
