import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Gauge,
  Leaf,
  ShieldCheck,
  Users,
  Waves,
} from 'lucide-react';
import { LiftPlanCard } from '../components/LiftPlans';
import { VisitingCardInlineControl } from '../components/VisitingCardSection';
import { DoorReveal, Reveal } from '../components/MotionPrimitives';
import { isOfferedSize } from '../data/capacity';
import { planForLift } from '../data/liftPlans';
import { CABIN_FINISH_PHOTOS, EXTRA_GALLERY_PHOTOS } from '../data/sitePhotos';
import { useEskoStore } from '../context/EskoStoreContext';

interface LiftDetailPageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

type TabKey = 'Overview' | 'Specifications' | 'Dimensions' | 'Door Options' | 'Cabin Designs';
const TABS: TabKey[] = ['Overview', 'Specifications', 'Dimensions', 'Door Options', 'Cabin Designs'];

export default function LiftDetailPage({ onOpenEnquiry }: LiftDetailPageProps) {
  const { slug } = useParams();
  const { lifts, doors, passengerDimensions, settings } = useEskoStore();
  const lift = lifts.find((c) => c.slug === slug) ?? lifts[0];
  const [activeImage, setActiveImage] = useState(lift?.gallery?.[0] || '');
  const [activeTab, setActiveTab] = useState<TabKey>('Overview');

  useEffect(() => {
    if (lift?.gallery?.[0]) {
      setActiveImage(lift.gallery[0]);
      setActiveTab('Overview');
    }
  }, [lift?.id]);

  if (!lift) {
    return (
      <div className="min-h-screen pt-32 text-center text-slate-500">
        Loading lift details from database…
      </div>
    );
  }

  const gallery = [...new Set([...lift.gallery, ...(EXTRA_GALLERY_PHOTOS[lift.id] ?? [])])];
  const plan = planForLift(lift.id);
  const compatibleDoors = doors.filter((d) => lift.recommendedDoors.includes(d.id));

  return (
    <div className="bg-[#FAFBFD] min-h-screen pt-20">
      {/* Breadcrumb + Hero Split — matches mockup "Passenger Elevator" detail screen */}
      <section className="bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <p className="text-xs text-slate-500 mb-6">
            <Link to="/" className="hover:text-[#1E5EFF]">Home</Link>{' '}
            <span className="mx-1.5">/</span>
            <Link to="/lifts" className="hover:text-[#1E5EFF]">Lifts</Link>{' '}
            <span className="mx-1.5">/</span>
            <span className="text-[#0B1F3B] font-semibold">{lift.name}</span>
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <Reveal className="lg:col-span-5 space-y-5">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#1E5EFF]/10 text-[#1E5EFF] text-xs font-bold uppercase tracking-wider">
                {lift.shortName}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B1F3B] leading-tight">
                {lift.name.replace('Lifts', 'Elevator')}
              </h1>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                {lift.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => onOpenEnquiry(lift.name)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-md bg-[#1E5EFF] hover:bg-[#1449D6] text-white text-sm font-semibold shadow-[0_8px_24px_-4px_rgba(30,94,255,0.45)] transition-all cursor-pointer"
                >
                  <span>Get a Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={settings?.brochurePath || '/brochure/ESKO-Lifts-Catalogue.pdf'}
                  download="ESKO-Lifts-Catalogue.pdf"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-slate-300 hover:border-[#0B1F3B] text-[#0B1F3B] text-sm font-semibold transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Brochure</span>
                </a>
                <VisitingCardInlineControl tone="light" />
              </div>
            </Reveal>

            {/* Right Image Gallery with Vertical Thumbnails */}
            <Reveal delay={0.12} className="lg:col-span-7 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 rounded-2xl overflow-hidden bg-slate-100 shadow-[0_20px_50px_-15px_rgba(11,31,59,0.18)] aspect-[4/3]">
                <img
                  src={activeImage}
                  alt={lift.name}
                  className="w-full h-full object-cover transition-all duration-300"
                />
              </div>
              <div className="flex sm:flex-col gap-3 sm:w-24 overflow-x-auto sm:overflow-visible">
                {gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`relative shrink-0 w-20 sm:w-full h-16 sm:h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImage === img
                        ? 'border-[#1E5EFF] ring-2 ring-[#1E5EFF]/20'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${lift.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* 5-Item Quick Spec Strip — Exact Mockup Layout */}
          <div className="mt-12 pt-8 border-t border-slate-200/80 grid grid-cols-2 md:grid-cols-5 gap-6">
            {[
              { icon: Users, label: lift.capacityRange.split('(')[0].trim(), sub: 'Capacity' },
              { icon: Gauge, label: lift.speedRange, sub: 'Rated Speed' },
              { icon: Waves, label: lift.operation, sub: 'Operation' },
              { icon: Leaf, label: lift.efficiency, sub: 'Performance' },
              { icon: ShieldCheck, label: lift.compliance, sub: 'Safety' },
            ].map((item) => (
              <div key={item.sub} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5F7FA] text-[#1E5EFF] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B1F3B] leading-snug">{item.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Tabs Bar */}
      <div className="sticky top-20 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto no-scrollbar gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative px-5 py-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab
                  ? 'text-[#1E5EFF]'
                  : 'text-slate-600 hover:text-[#0B1F3B]'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#1E5EFF] rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B1F3B]">Overview</h2>
              <p className="text-slate-600 text-base leading-relaxed">{lift.overview}</p>
              <div className="space-y-3 pt-2">
                {lift.highlights.map((h) => (
                  <div key={h} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1E5EFF] shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-slate-700">{h}</span>
                  </div>
                ))}
              </div>
              <div className="pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Ideal Applications
                </p>
                <div className="flex flex-wrap gap-2">
                  {lift.idealFor.map((place) => (
                    <span
                      key={place}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0B1F3B]"
                    >
                      {place}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200/70 bg-white">
                <img
                  src={lift.heroImage}
                  alt={lift.name}
                  className="w-full h-72 object-cover"
                />
                <div className="p-6 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1E5EFF]">
                    Compatible Drive Systems
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lift.driveOptions.map((d) => (
                      <Link
                        key={d}
                        to="/technology"
                        className="px-3 py-1.5 rounded-lg bg-[#F5F7FA] hover:bg-[#1E5EFF]/10 text-xs font-semibold text-[#0B1F3B]"
                      >
                        {d}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Specifications' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden max-w-4xl">
            <div className="px-6 py-5 bg-[#0B1F3B] text-white">
              <h2 className="text-xl font-bold">{lift.name} — Key Specifications</h2>
              <p className="text-xs text-slate-300 mt-1">
                Standard engineering parameters; custom configurations available on request.
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {lift.specifications.map((spec) => (
                <div
                  key={spec.label}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 hover:bg-[#F5F7FA]/70 transition-colors"
                >
                  <span className="text-sm font-semibold text-slate-600">{spec.label}</span>
                  <span className="text-sm font-bold text-[#0B1F3B]">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Dimensions' && (
          <div className="space-y-6">
            {plan && (
              <div className="space-y-5 pb-6">
                <h2 className="text-2xl font-semibold text-[#0B1F3B]">Sample Lift Plan</h2>
                <LiftPlanCard plan={plan} />
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-[#0B1F3B]">
                  Standard Lift Well Dimensions (mm)
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Standard ESKO passenger lift sizes, based on 68 Kg per person.
                </p>
              </div>
              <Link
                to="/specifications"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E5EFF]"
              >
                <span>Open Full Specs &amp; CAD Plans</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto spec-scroll shadow-sm">
              <table className="w-full text-sm text-center min-w-[780px]">
                <thead className="bg-[#0B1F3B] text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-3">Persons</th>
                    <th className="py-3.5 px-3">Load (Kg)</th>
                    <th className="py-3.5 px-3">Car Inside (Center)</th>
                    <th className="py-3.5 px-3">Lift Well (Center)</th>
                    <th className="py-3.5 px-3">Lift Well (Side)</th>
                    <th className="py-3.5 px-3">Entrance</th>
                    <th className="py-3.5 px-3">Shaft Opening</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {passengerDimensions.filter((r) => isOfferedSize(r.persons)).map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#F5F7FA] transition-colors">
                      <td className="py-3 px-3 font-bold text-[#0B1F3B]">{row.persons}</td>
                      <td className="py-3 px-3 text-slate-700">{row.loadKg}</td>
                      <td className="py-3 px-3 text-slate-700">{row.carCenterW} × {row.carCenterD}</td>
                      <td className="py-3 px-3 font-medium text-[#1E5EFF]">{row.wellCenterW} × {row.wellCenterD}</td>
                      <td className="py-3 px-3 text-slate-700">{row.wellSideW} × {row.wellSideD}</td>
                      <td className="py-3 px-3 text-slate-700">{row.entrance}</td>
                      <td className="py-3 px-3 text-slate-700">{row.shaftOpening}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'Door Options' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-[#0B1F3B]">
              Recommended Door Options for {lift.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {compatibleDoors.map((door, idx) => (
                <div
                  key={door.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all"
                >
                  <DoorReveal
                    src={door.image}
                    alt={door.name}
                    delay={idx * 0.1}
                    className="aspect-[3/4] bg-slate-100"
                  />
                  <div className="p-4">
                    <span className="text-[11px] font-bold uppercase text-[#1E5EFF]">
                      {door.category}
                    </span>
                    <h3 className="text-base font-bold text-[#0B1F3B] mt-0.5">{door.name}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{door.openingType}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Cabin Designs' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-[#0B1F3B]">
              Customizable Cabin Finishes &amp; Interiors
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Every finish can be customised. PVC flooring is included, and designer ceilings are optional.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {lift.cabinFinishes.map((cabin, idx) => {
                const photo = CABIN_FINISH_PHOTOS[cabin.name];
                return (
                  <Reveal key={cabin.name} delay={(idx % 4) * 0.06} className="h-full">
                    <div className="h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                      {photo ? (
                        <img
                          src={photo}
                          alt={`${cabin.name} lift cabin`}
                          className="w-full h-44 sm:h-56 object-contain p-4"
                        />
                      ) : (
                        <div className="w-full h-44 sm:h-56" style={{ background: cabin.swatch }} />
                      )}
                      <div className="p-4 sm:p-5 border-t border-slate-100">
                        <h3 className="text-base sm:text-lg font-semibold text-[#0B1F3B]">{cabin.name}</h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1">{cabin.finish}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
