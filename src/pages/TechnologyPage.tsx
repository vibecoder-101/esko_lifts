import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Maximize2,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import type { DriveSystem } from '../data/eskoData';
import { useEskoStore } from '../context/EskoStoreContext';
import MachineSpotlightModal from '../components/MachineSpotlightModal';
import PageHero from '../components/PageHero';
import { SectionVideosBand } from '../components/ReviewsAndVideosSections';
import VisitingCardSection from '../components/VisitingCardSection';
import {
  ARCH_EASE,
  CurtainImage,
  Eyebrow,
  ParallaxFrame,
  Reveal,
  TextLineReveal,
} from '../components/MotionPrimitives';
import { scrollToY } from '../lib/smoothScroll';

interface TechnologyPageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

const SECTION_LINKS = [
  { id: 'drive-systems', num: '01', label: 'Drive Systems' },
  { id: 'shaft-architecture', num: '02', label: 'Shaft Components (12)' },
  { id: 'safety-systems', num: '03', label: 'Safety Systems' },
  { id: 'control-systems', num: '04', label: 'Control Systems' },
  { id: 'visiting-card', num: '05', label: 'Visiting Card' },
];

const SAFETY_FEATURES = [
  {
    num: '01',
    title: 'Overspeed Governor & Safety Gear',
    desc: 'Continuously monitors rope velocity and mechanically clamps the elevator car onto steel guide rails if descent speed ever exceeds safe tolerances.',
  },
  {
    num: '02',
    title: 'Automatic Rescue Device (ARD)',
    desc: 'During sudden power outages, battery-backed rescue electronics glide the cabin softly to the nearest floor and open the doors automatically.',
  },
  {
    num: '03',
    title: 'Full-Height Infrared Door Curtain',
    desc: 'Dense multi-beam optical sensors detect passengers or luggage in the doorway and reopen doors instantly without physical contact.',
  },
  {
    num: '04',
    title: 'Electromechanical Door Interlocks',
    desc: 'Every landing door locks both mechanically and electrically; the drive cannot energize unless every floor door is fully secured.',
  },
  {
    num: '05',
    title: 'Pit Buffers & Over-Travel Limits',
    desc: 'Redundant upper and lower limit switches paired with shock-absorbing pit buffers safeguard passengers at the extremes of travel.',
  },
  {
    num: '06',
    title: 'Overload Protection & Intercom',
    desc: 'Load-weighing sensor halts departure when capacity is exceeded, supported by an integrated emergency alarm and cabin intercom.',
  },
];

export default function TechnologyPage({ onOpenEnquiry }: TechnologyPageProps) {
  const { drives, shaftComponents, videos } = useEskoStore();
  const [spotlightDrive, setSpotlightDrive] = useState<DriveSystem | null>(null);
  const [selectedCompId, setSelectedCompId] = useState<string>('');
  const hasTechVideos = videos.some(
    (v) => v.published && v.placement === 'technology'
  );
  const navLinks = hasTechVideos
    ? [
        ...SECTION_LINKS.slice(0, 4),
        { id: 'engineering-videos', num: '05', label: 'Videos' },
        { id: 'visiting-card', num: '06', label: 'Visiting Card' },
      ]
    : SECTION_LINKS;

  const effectiveSelectedId = selectedCompId || shaftComponents[0]?.id || '';
  const selectedCompIdx = Math.max(
    0,
    shaftComponents.findIndex((c) => c.id === effectiveSelectedId)
  );
  const selectedComp = shaftComponents[selectedCompIdx] ?? shaftComponents[0];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 132;
      scrollToY(y);
    }
  };

  return (
    <div className="bg-[#FAFBFD] min-h-screen">
      <PageHero
        crumb="Technology"
        lead="Engineering &"
        accent="Technology"
        description="Every ESKO elevator combines proven global traction drives, precision shaft guidance, multi-layer safety interlocks, and intelligent VVVF control. Explore the complete system below."
        wide
        action={
          <button
            onClick={() => onOpenEnquiry('Technical Engineering Consultation')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#1E5EFF] hover:bg-white text-white hover:text-[#0B1F3B] text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>Speak to an Engineer</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        }
      />

      {/* Subtle Sticky Section Anchor Jump-Nav (Replaces Filter-Style Tabs!) */}
      <nav className="sticky top-20 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/80">
        <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 flex items-center gap-6 sm:gap-10 overflow-x-auto no-scrollbar">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className="group flex items-center gap-2 py-4 text-xs sm:text-[13px] font-semibold text-slate-600 hover:text-[#0B1F3B] whitespace-nowrap border-b-2 border-transparent hover:border-[#1E5EFF] transition-all cursor-pointer"
            >
              <span className="text-[#1E5EFF] font-bold">{link.num}</span>
              <span>{link.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* 01 — DRIVE SYSTEMS (Click any machine to open centered Spotlight Modal!) */}
      <section
        id="drive-systems"
        className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-20 lg:py-24 bg-white border-b border-slate-200/70"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 pb-6 border-b border-slate-200/80">
          <div>
            <Eyebrow className="mb-3">01 · Traction Drive Machines</Eyebrow>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B1F3B]">
              <TextLineReveal>
                Choose Your{' '}
                <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                  Drive System
                </em>
              </TextLineReveal>
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Tap any machine below to open its full engineering specifications and ideal building pairings in focus view.
          </p>
        </div>

        {/* 3 Clickable Machine Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {drives.map((drive, idx) => (
            <Reveal key={drive.id} delay={idx * 0.08}>
              <button
                type="button"
                onClick={() => setSpotlightDrive(drive)}
                className="group text-left w-full rounded-2xl bg-[#F3F5F8] border border-slate-200/80 hover:border-[#1E5EFF] p-6 sm:p-7 flex flex-col h-full transition-all duration-300 hover:shadow-[0_24px_50px_-16px_rgba(11,31,59,0.2)] cursor-pointer"
              >
                <div className="h-64 shrink-0 rounded-xl bg-white flex flex-col p-3.5 sm:p-4 mb-6 overflow-hidden">
                  <div className="flex items-center justify-between gap-3 shrink-0 pb-2">
                    <span className="min-w-0 text-[10px] font-bold uppercase tracking-[0.14em] leading-tight text-[#1E5EFF]">
                      0{idx + 1} · {drive.badge}
                    </span>
                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#F3F5F8] group-hover:bg-[#1E5EFF] text-[#0B1F3B] group-hover:text-white flex items-center justify-center transition-colors">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="flex-1 min-h-0 flex items-center justify-center px-2 pt-1 pb-2 overflow-hidden">
                    <img
                      src={drive.image}
                      alt={drive.name}
                      className="max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>

                <h3 className="text-2xl font-semibold text-[#0B1F3B] group-hover:text-[#1E5EFF] transition-colors">
                  {drive.name}
                </h3>
                <p className="text-xs font-semibold text-[#1E5EFF] mt-1">{drive.subtitle}</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed flex-1">
                  {drive.description}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-200/80 grid grid-cols-2 gap-3 text-xs">
                  {drive.specs.slice(0, 2).map((s) => (
                    <div key={s.label}>
                      <span className="text-slate-500 block text-[10px] uppercase tracking-wider">
                        {s.label}
                      </span>
                      <span className="font-semibold text-[#0B1F3B]">{s.value}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-[#0B1F3B] group-hover:text-[#1E5EFF]">
                  <span>Inspect Machine Details</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        {/* Clean Side-by-Side Comparison Strip */}
        <Reveal delay={0.12}>
          <div className="mt-12 rounded-2xl border border-slate-200 bg-[#FAFBFD] overflow-x-auto spec-scroll">
            <table className="w-full text-sm min-w-[680px]">
              <thead>
                <tr className="bg-[#0B1F3B] text-white text-xs uppercase tracking-wider text-left">
                  <th className="py-3.5 px-5">Machine</th>
                  <th className="py-3.5 px-5">Architecture</th>
                  <th className="py-3.5 px-5">Pit &amp; Machine Room</th>
                  <th className="py-3.5 px-5">Ideal Building Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {drives.map((d, i) => (
                  <tr
                    key={d.id}
                    onClick={() => setSpotlightDrive(d)}
                    className="hover:bg-[#1E5EFF]/5 cursor-pointer transition-colors"
                  >
                    <td className="py-4 px-5 font-semibold text-[#0B1F3B]">{d.name}</td>
                    <td className="py-4 px-5 text-slate-600">{d.specs[0]?.value || d.subtitle}</td>
                    <td className="py-4 px-5 font-semibold text-[#0B1F3B]">
                      {i === 0 ? 'No Pit & No Machine Room (In-Shaft)' : 'Pit & Overhead Room'}
                    </td>
                    <td className="py-4 px-5 text-slate-700">{d.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      {/* 02 — COMPLETE INTERACTIVE SHAFT ARCHITECTURE (Always Visible!) */}
      <section
        id="shaft-architecture"
        className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-20 lg:py-24 bg-[#F3F5F8] border-b border-slate-200/70"
      >
        <div className="mb-12 pb-6 border-b border-slate-200/90 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Eyebrow className="mb-3">02 · Anatomy of an Elevator</Eyebrow>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B1F3B]">
              <TextLineReveal>
                Inside the{' '}
                <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                  Shaft Architecture
                </em>
              </TextLineReveal>
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Select any numbered marker on the cutaway diagram or browse the 12-part guide to see exactly how every component works together.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Cutaway Diagram */}
          <div className="lg:col-span-6 xl:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-sm">
            <div className="relative rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
              <img
                src="/images/catalog/shaft-cutaway.png"
                alt="ESKO Lifts Complete Elevator Shaft Cutaway"
                className="w-full h-auto block"
              />
              {shaftComponents.map((comp, idx) => {
                const isActive = comp.id === effectiveSelectedId;
                return (
                  <button
                    key={comp.id}
                    onClick={() => setSelectedCompId(comp.id)}
                    style={{ left: `${comp.x}%`, top: `${comp.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center transition-all shadow-md cursor-pointer ${
                      isActive
                        ? 'bg-[#1E5EFF] text-white scale-125 ring-4 ring-[#1E5EFF]/30 z-20'
                        : 'bg-[#0B1F3B]/90 text-white hover:bg-[#1E5EFF] z-10'
                    }`}
                    title={`${idx + 1}. ${comp.name}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Component Deep-Dive + Full 12-Part Directory */}
          <div className="lg:col-span-6 xl:col-span-7 space-y-6 lg:sticky lg:top-36">
            {selectedComp && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedComp.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: ARCH_EASE }}
                  className="bg-[#0B1F3B] text-white rounded-2xl p-7 sm:p-8 shadow-lg"
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00B4FF]">
                      Component {String(selectedCompIdx + 1).padStart(2, '0')} · {selectedComp.category}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold">{selectedComp.name}</h3>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed mt-3 max-w-2xl">
                    {selectedComp.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            )}

            {/* Clean Numbered 12-Part Grid (all visible!) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {shaftComponents.map((comp, idx) => {
                const active = comp.id === effectiveSelectedId;
                return (
                  <button
                    key={comp.id}
                    onClick={() => setSelectedCompId(comp.id)}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${
                      active
                        ? 'bg-white border-[#1E5EFF] shadow-[0_8px_24px_-12px_rgba(30,94,255,0.4)]'
                        : 'bg-white/75 border-slate-200/80 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                          active ? 'text-[#1E5EFF]' : 'text-slate-400'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')} · {comp.category}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        active ? 'text-[#1E5EFF]' : 'text-[#0B1F3B]'
                      }`}
                    >
                      {comp.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 03 — SAFETY ARCHITECTURE (Always Visible!) */}
      <section
        id="safety-systems"
        className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-20 lg:py-24 bg-white border-b border-slate-200/70"
      >
        <div className="mb-12 pb-6 border-b border-slate-200/80">
          <Eyebrow className="mb-3">03 · Passenger Protection</Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B1F3B]">
            <TextLineReveal>
              Multi-Layer{' '}
              <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                Safety Architecture
              </em>
            </TextLineReveal>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <figure className="lg:col-span-4">
            <CurtainImage className="rounded-2xl">
              <ParallaxFrame
                src="/images/lift-shaft-interior.jpg"
                alt="View down a lift shaft showing guide rails, suspension ropes and the car-top pulley"
                className="h-[400px] sm:h-[520px] lg:h-[600px]"
              />
            </CurtainImage>
            <figcaption className="mt-3 text-xs text-slate-500">
              Inside a lift shaft: guide rails, suspension ropes and the car-top pulley.
            </figcaption>
          </figure>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:col-span-8 gap-x-8 gap-y-10">
            {SAFETY_FEATURES.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.05}>
                <div className="pt-5 border-t border-slate-200 space-y-3 h-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.18em] text-[#1E5EFF]">
                      {item.num}
                    </span>
                    <ShieldAlert className="w-4 h-4 text-[#0B1F3B]/50" strokeWidth={1.7} />
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B1F3B]">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 04 — CONTROL SYSTEMS (Always Visible!) */}
      <section
        id="control-systems"
        className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 py-20 lg:py-24 bg-[#0B1F3B] text-white"
      >
        <div className="mb-12 pb-6 border-b border-white/12">
          <Eyebrow tone="dark" className="mb-3">04 · Intelligence &amp; Efficiency</Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-semibold text-white">
            <TextLineReveal>
              Smart{' '}
              <em className="font-editorial font-normal italic text-[#E2F1FF] text-[1.1em]">
                Control Systems
              </em>
            </TextLineReveal>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Reveal>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-8 sm:p-10 space-y-5 h-full">
              <div className="w-12 h-12 rounded-xl bg-[#1E5EFF]/25 text-[#00B4FF] flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-semibold">Arkel Control System</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Our lifts run on Arkel controllers. The controller coordinates hall calls, car calls, door dwell timers, and duplex group dispatching to cut wait times and minimize empty travel.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-slate-200">
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#00B4FF] shrink-0" /> Full selective collective dispatch</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#00B4FF] shrink-0" /> Automatic fan &amp; LED standby sleep mode</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#00B4FF] shrink-0" /> Built-in diagnostic fault memory for fast servicing</li>
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-8 sm:p-10 space-y-5 h-full">
              <div className="w-12 h-12 rounded-xl bg-[#00B4FF]/20 text-[#00B4FF] flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-semibold">Closed-Loop VVVF Drive Inverter</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Variable Voltage Variable Frequency (VVVF) control governs motor torque smoothly across every floor — eliminating harsh jerks and lowering monthly energy bills.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-slate-200">
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#00B4FF] shrink-0" /> Compatible with 400V 3-Phase 50Hz power</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#00B4FF] shrink-0" /> Lower starting inrush current &amp; reduced heat</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-[#00B4FF] shrink-0" /> Pinpoint ±3 mm floor leveling for seniors &amp; stretchers</li>
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 05 — ENGINEERING & DRIVE VIDEOS (synced with Admin → Videos) */}
      <SectionVideosBand
        placement="technology"
        variant="muted"
        id="engineering-videos"
        eyebrow="05 · Engineering in Motion"
      />

      {/* VISITING CARD */}
      <VisitingCardSection
        variant="light"
        id="visiting-card"
        eyebrow={`${hasTechVideos ? '06' : '05'} · Official Business Card`}
      />

      {/* Centered Machine Spotlight Modal */}
      <MachineSpotlightModal
        selectedDrive={spotlightDrive}
        onSelectDrive={setSpotlightDrive}
        onClose={() => setSpotlightDrive(null)}
        onEnquire={(subject) => onOpenEnquiry(subject)}
      />
    </div>
  );
}
