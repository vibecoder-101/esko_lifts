import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, X } from 'lucide-react';
import { parseVideoUrl, type VideoItem } from '../context/EskoStoreContext';
import { ARCH_EASE } from './MotionPrimitives';

interface VideoLightboxModalProps {
  video: VideoItem | null;
  /** Optional orientation hint from card poster so the modal opens at the right aspect ratio before metadata loads. */
  initialVertical?: boolean;
  onClose: () => void;
}

export default function VideoLightboxModal({
  video,
  initialVertical = false,
  onClose,
}: VideoLightboxModalProps) {
  const [detected, setDetected] = useState<{ key: string; vertical: boolean } | null>(null);

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [video, onClose]);

  const parsed = video ? parseVideoUrl(video.url) : null;
  const videoKey = video ? `${video.id}::${video.url}` : '';
  const detectedVertical = detected?.key === videoKey ? detected.vertical : null;
  const isVertical = parsed
    ? parsed.vertical || (detectedVertical ?? initialVertical)
    : false;

  return (
    <AnimatePresence>
      {video && parsed && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[140] bg-[#061224]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.34, ease: ARCH_EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              isVertical ? 'max-w-md' : 'max-w-4xl'
            } max-h-[92vh] flex flex-col bg-[#0B1F3B] rounded-2xl overflow-hidden shadow-2xl border border-white/12 transition-[max-width] duration-300`}
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-white/10 shrink-0">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#00B4FF]">
                  {[video.category, video.duration].filter(Boolean).join(' · ')}
                </p>
                <h3 className="text-base sm:text-xl font-semibold text-white truncate">
                  {video.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer shrink-0"
                aria-label="Close video player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Player Stage — yields height cleanly so header & footer never clip */}
            <div
              className={`relative bg-black shrink min-h-0 w-full flex items-center justify-center overflow-hidden ${
                isVertical ? 'h-[62vh] max-h-[680px]' : 'aspect-video max-h-[70vh]'
              }`}
            >
              {parsed.type === 'direct' ? (
                <video
                  key={videoKey}
                  src={parsed.embedUrl}
                  controls
                  autoPlay
                  muted
                  playsInline
                  preload="metadata"
                  poster={video.thumbnail || undefined}
                  onLoadedMetadata={(e) => {
                    const { videoWidth, videoHeight } = e.currentTarget;
                    if (videoWidth > 0 && videoHeight > 0) {
                      setDetected({ key: videoKey, vertical: videoHeight > videoWidth });
                    }
                  }}
                  className="w-full h-full object-contain"
                />
              ) : (
                <iframe
                  key={videoKey}
                  src={parsed.embedUrl}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              )}
            </div>

            {/* Details Footer — never clips or spawns a nested scrollbar */}
            {(video.description || video.location) && (
              <div
                className={`px-5 sm:px-6 py-4 bg-[#07152B] border-t border-white/10 shrink-0 flex gap-2.5 ${
                  isVertical
                    ? 'flex-col items-start'
                    : 'flex-col sm:flex-row sm:items-center justify-between gap-3'
                }`}
              >
                {video.description && (
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                    {video.description}
                  </p>
                )}
                {video.location && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00B4FF] shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{video.location}</span>
                  </span>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
