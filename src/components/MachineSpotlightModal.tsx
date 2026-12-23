import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import type { DriveSystem } from '../data/eskoData';
import { useEskoStore } from '../context/EskoStoreContext';
import { ARCH_EASE } from './MotionPrimitives';

interface MachineSpotlightModalProps {
  selectedDrive: DriveSystem | null;
  onSelectDrive: (drive: DriveSystem) => void;
  onClose: () => void;
  onEnquire: (subject: string) => void;
}

export default function MachineSpotlightModal({
  selectedDrive,
  onSelectDrive,
  onClose,
  onEnquire,
}: MachineSpotlightModalProps) {
  const { drives } = useEskoStore();
  useEffect(() => {
    if (!selectedDrive || drives.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        const idx = drives.findIndex((d) => d.id === selectedDrive.id);
        onSelectDrive(drives[(idx + 1) % drives.length]);
      }
      if (e.key === 'ArrowLeft') {
        const idx = drives.findIndex((d) => d.id === selectedDrive.id);
        onSelectDrive(drives[(idx - 1 + drives.length) % drives.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDrive, drives, onClose, onSelectDrive]);

  const currentIdx = selectedDrive
    ? drives.findIndex((d) => d.id === selectedDrive.id)
    : -1;

  const goPrev = () => {
    if (currentIdx === -1 || drives.length === 0) return;
    onSelectDrive(drives[(currentIdx - 1 + drives.length) % drives.length]);
  };

  const goNext = () => {
    if (currentIdx === -1 || drives.length === 0) return;
    onSelectDrive(drives[(currentIdx + 1) % drives.length]);
  };

  return (
    <AnimatePresence>
      {selectedDrive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-[#061224]/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ duration: 0.38, ease: ARCH_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-2xl shadow-[0_32px_90px_-20px_rgba(6,18,36,0.55)] overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Top Utility Bar */}
            <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-slate-200/80 bg-[#FAFBFD] shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E5EFF]">
                  Drive System 0{currentIdx + 1} / 0{drives.length}
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-xs font-medium text-slate-600">{selectedDrive.badge}</span>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-slate-200/70 text-[#0B1F3B] transition-colors cursor-pointer"
                aria-label="Close machine details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Center Content Grid */}
            <div className="overflow-y-auto flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedDrive.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: ARCH_EASE }}
                  className="grid grid-cols-1 md:grid-cols-12"
                >
                  {/* Left: Crisp Machine Visual */}
                  <div className="md:col-span-5 bg-[#F3F5F8] p-8 flex flex-col items-center justify-center relative min-h-[260px]">
                    <img
                      src={selectedDrive.image}
                      alt={selectedDrive.name}
                      className="max-h-72 w-auto object-contain drop-shadow-[0_18px_28px_rgba(11,31,59,0.16)]"
                    />
                    <div className="mt-6 w-full pt-4 border-t border-slate-200/80 text-center">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Recommended Application
                      </p>
                      <p className="text-xs font-semibold text-[#0B1F3B] mt-1">
                        {selectedDrive.bestFor}
                      </p>
                    </div>
                  </div>

                  {/* Right: Clean Engineering Details */}
                  <div className="md:col-span-7 p-6 sm:p-8 flex flex-col gap-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1E5EFF]">
                        {selectedDrive.subtitle}
                      </p>
                      <h2 className="text-3xl font-semibold text-[#0B1F3B] mt-1">
                        {selectedDrive.name}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed mt-3">
                        {selectedDrive.description}
                      </p>
                    </div>

                    {/* Key Specs Grid */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      {selectedDrive.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="p-3.5 rounded-xl bg-[#FAFBFD] border border-slate-200/80"
                        >
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                            {spec.label}
                          </p>
                          <p className="text-xs sm:text-sm font-semibold text-[#0B1F3B] mt-1">
                            {spec.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Why Customers Choose This */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
                        Key Engineering Advantages
                      </p>
                      <ul className="space-y-2">
                        {selectedDrive.benefits.map((b) => (
                          <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-[#1E5EFF] shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Navigation & CTA Footer */}
            <div className="px-6 sm:px-8 py-4 border-t border-slate-200/80 bg-[#FAFBFD] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={goPrev}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 hover:border-[#0B1F3B] text-xs font-semibold text-[#0B1F3B] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 hover:border-[#0B1F3B] text-xs font-semibold text-[#0B1F3B] transition-colors cursor-pointer"
                >
                  <span>Next Machine</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={() => {
                  const name = selectedDrive.name;
                  onClose();
                  onEnquire(`Drive System: ${name}`);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1E5EFF] hover:bg-[#0B1F3B] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Enquire About {selectedDrive.name}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
