import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, X } from 'lucide-react';
import { parseVideoUrl, type VideoItem } from '../context/EskoStoreContext';
import { ARCH_EASE } from './MotionPrimitives';

interface VideoLightboxModalProps {
  video: VideoItem | null;
  onClose: () => void;
}

export default function VideoLightboxModal({ video, onClose }: VideoLightboxModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video, onClose]);

  const parsed = video ? parseVideoUrl(video.url) : null;

  return (
    <AnimatePresence>
      {video && parsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-[#061224]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.34, ease: ARCH_EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${parsed.vertical ? 'max-w-md' : 'max-w-4xl'} max-h-[94vh] flex flex-col bg-[#0B1F3B] rounded-2xl overflow-hidden shadow-2xl border border-white/12`}
          >
            {/* Header */}
            <div className="px-6 py-4 flex items-center justify-between gap-4 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#00B4FF]">
                  {[video.category, video.duration].filter(Boolean).join(' · ')}
                </p>
                <h3 className="text-lg sm:text-xl font-semibold text-white truncate">
                  {video.title}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer shrink-0"
                aria-label="Close video player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Player Stage */}
            <div className={`relative bg-black ${parsed.vertical ? 'h-[68vh]' : 'aspect-video'}`}>
              {parsed.type === 'direct' ? (
                <video
                  src={parsed.embedUrl}
                  controls
                  autoPlay
                  playsInline
                  poster={video.thumbnail}
                  className="w-full h-full object-contain"
                />
              ) : (
                <iframe
                  src={parsed.embedUrl}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              )}
            </div>

            {/* Details Footer */}
            <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#07152B]">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {video.description}
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00B4FF] shrink-0">
                <MapPin className="w-3.5 h-3.5" />
                <span>{video.location}</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
