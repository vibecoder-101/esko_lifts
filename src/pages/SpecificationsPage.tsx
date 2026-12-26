import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Info, Ruler } from 'lucide-react';
import { LiftPlansExplorer } from '../components/LiftPlans';
import { VisitingCardInlineControl } from '../components/VisitingCardSection';
import { useEskoStore } from '../context/EskoStoreContext';
import { isOfferedSize, KG_PER_PERSON } from '../data/capacity';
import { DOOR_SHAFT_SIZES } from '../data/liftPlans';

interface SpecificationsPageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

type DoorMode = 'both' | 'center' | 'side';

export default function SpecificationsPage({ onOpenEnquiry }: SpecificationsPageProps) {
  const { passengerDimensions, speedClearances, settings } = useEskoStore();
  const [doorMode, setDoorMode] = useState<DoorMode>('both');
  const [highlightPersons, setHighlightPersons] = useState<number | 'all'>('all');

  const engineeringNotes = settings?.engineeringNotes || [];
  const offered = passengerDimensions.filter((r) => isOfferedSize(r.persons));
  const rows =
    highlightPersons === 'all'
      ? offered
      : offered.filter((r) => r.persons === highlightPersons);

  const uniquePersons = Array.from(new Set(offered.map((r) => r.persons)));

  return (
    <div className="bg-[#FAFBFD] min-h-screen pt-20">
      {/* Blueprint Header — matches mockup "Technical Specifications" */}
      <section className="relative bg-[#F5F7FA] blueprint-grid border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col xl:flex-row xl:items-end justify-between gap-6">
          <div>
            <p className="text-xs text-slate-500 mb-3">
              <Link to="/" className="hover:text-[#1E5EFF]">Home</Link> <span className="mx-1.5">/</span>{' '}
              <span className="text-[#0B1F3B] font-semibold">Specifications</span>
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-[#0B1F3B]">
              Technical Specifications
            </h1>
            <p className="text-slate-600 mt-3 max-w-2xl text-base">
              Detailed dimensions, capacities, pit depths, overhead clearances, and official machine room plans for ESKO Passenger Elevators. All measurements are in millimeters (mm).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0 self-start xl:self-auto">
            <a
              href={settings?.brochurePath || '/brochure/ESKO-Lifts-Catalogue.pdf'}
              download="ESKO-Lifts-Catalogue.pdf"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#1E5EFF] hover:bg-[#1449D6] text-white text-sm font-semibold shadow-[0_8px_24px_-4px_rgba(30,94,255,0.45)] transition-all shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Catalogue (PDF)</span>
            </a>
            <VisitingCardInlineControl tone="light" />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Interactive Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Opening Configuration
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'both' as DoorMode, label: 'Compare Both' },
                { id: 'center' as DoorMode, label: 'Center Opening' },
                { id: 'side' as DoorMode, label: 'Telescopic Side Opening' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setDoorMode(m.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    doorMode === m.id
                      ? 'bg-[#1E5EFF] text-white'
                      : 'bg-[#F5F7FA] text-[#0B1F3B] hover:bg-[#1E5EFF]/10'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Filter by Capacity (Persons)
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setHighlightPersons('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  highlightPersons === 'all'
                    ? 'bg-[#0B1F3B] text-white'
                    : 'bg-[#F5F7FA] text-slate-700 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              {uniquePersons.map((p) => (
                <button
                  key={p}
                  onClick={() => setHighlightPersons(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    highlightPersons === p
                      ? 'bg-[#0B1F3B] text-white'
                      : 'bg-[#F5F7FA] text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p}P
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Standard Dimensions Table (Exact PDF Page 3 data) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-5 h-5 text-[#1E5EFF]" />
            <h2 className="text-2xl font-semibold text-[#0B1F3B]">
              Standard Dimensions — Passenger Elevator (mm)
            </h2>
          </div>
          <p className="text-sm text-slate-600">
            Load is based on {KG_PER_PERSON} Kg per person. Commercial and goods lifts start from 5 persons
            (340 Kg) and go up to 1 ton.
          </p>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto spec-scroll">
            <table className="w-full text-sm text-center min-w-[820px]">
              <thead>
                <tr className="bg-[#0B1F3B] text-white text-xs uppercase tracking-wider">
                  <th rowSpan={2} className="py-3 px-3 border-r border-white/10">Persons</th>
                  <th rowSpan={2} className="py-3 px-3 border-r border-white/10">Load (Kgs)</th>
                  {(doorMode === 'both' || doorMode === 'center') && (
                    <>
                      <th colSpan={2} className="py-2.5 px-3 border-r border-white/10 bg-[#132F57]">
                        Car Inside (Center)
                      </th>
                      <th colSpan={2} className="py-2.5 px-3 border-r border-white/10 bg-[#1E5EFF]/80">
                        Lift Well (Center)
                      </th>
                    </>
                  )}
                  {(doorMode === 'both' || doorMode === 'side') && (
                    <>
                      <th colSpan={2} className="py-2.5 px-3 border-r border-white/10 bg-[#132F57]">
                        Car Inside (Side)
                      </th>
                      <th colSpan={2} className="py-2.5 px-3 border-r border-white/10 bg-[#0077B6]">
                        Lift Well (Side)
                      </th>
                    </>
                  )}
                  <th rowSpan={2} className="py-3 px-3 border-r border-white/10">Entrance</th>
                  <th rowSpan={2} className="py-3 px-3">Shaft Opening</th>
                </tr>
                <tr className="bg-[#132F57] text-slate-200 text-[11px] uppercase">
                  {(doorMode === 'both' || doorMode === 'center') && (
                    <>
                      <th className="py-2 px-2 border-r border-white/10">W</th>
                      <th className="py-2 px-2 border-r border-white/10">D</th>
                      <th className="py-2 px-2 border-r border-white/10">W</th>
                      <th className="py-2 px-2 border-r border-white/10">D</th>
                    </>
                  )}
                  {(doorMode === 'both' || doorMode === 'side') && (
                    <>
                      <th className="py-2 px-2 border-r border-white/10">W</th>
                      <th className="py-2 px-2 border-r border-white/10">D</th>
                      <th className="py-2 px-2 border-r border-white/10">W</th>
                      <th className="py-2 px-2 border-r border-white/10">D</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, i) => (
                  <tr key={i} className="hover:bg-[#F5F7FA] transition-colors">
                    <td className="py-3 px-3 font-semibold text-[#0B1F3B] border-r border-slate-100">{r.persons}</td>
                    <td className="py-3 px-3 font-semibold text-slate-700 border-r border-slate-100">{r.loadKg}</td>
                    {(doorMode === 'both' || doorMode === 'center') && (
                      <>
                        <td className="py-3 px-2 text-slate-700">{r.carCenterW}</td>
                        <td className="py-3 px-2 text-slate-700 border-r border-slate-100">{r.carCenterD}</td>
                        <td className="py-3 px-2 font-semibold text-[#1E5EFF]">{r.wellCenterW}</td>
                        <td className="py-3 px-2 font-semibold text-[#1E5EFF] border-r border-slate-100">{r.wellCenterD}</td>
                      </>
                    )}
                    {(doorMode === 'both' || doorMode === 'side') && (
                      <>
                        <td className="py-3 px-2 text-slate-700">{r.carSideW}</td>
                        <td className="py-3 px-2 text-slate-700 border-r border-slate-100">{r.carSideD}</td>
                        <td className="py-3 px-2 font-semibold text-[#0077B6]">{r.wellSideW}</td>
                        <td className="py-3 px-2 font-semibold text-[#0077B6] border-r border-slate-100">{r.wellSideD}</td>
                      </>
                    )}
                    <td className="py-3 px-3 font-medium text-slate-800 border-r border-slate-100">{r.entrance}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{r.shaftOpening}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sample plans redrawn from ESKO working drawings */}
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl font-semibold text-[#0B1F3B]">Sample Lift Plans</h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Real layouts by lift type, to help you plan the shaft before construction starts.
            </p>
          </div>
          <LiftPlansExplorer />
        </div>

        {/* Minimum shaft width by door opening */}
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl font-semibold text-[#0B1F3B]">
              Minimum Shaft Width by Door Opening
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              For traction and gearless lifts with automatic doors. All sizes in mm.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {DOOR_SHAFT_SIZES.map((group) => (
              <div key={group.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <h3 className="px-5 py-4 text-base font-semibold text-[#0B1F3B]">{group.title}</h3>
                <table className="w-full text-sm text-center tabular-nums">
                  <thead className="bg-[#0B1F3B] text-white text-xs uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-3">Clear Opening</th>
                      <th className="py-3 px-3">Door Header</th>
                      <th className="py-3 px-3">Min Shaft</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {group.rows.map((r) => (
                      <tr key={r.opening} className="hover:bg-[#F5F7FA]">
                        <td className="py-2.5 px-3 font-semibold text-[#0B1F3B]">{r.opening}</td>
                        <td className="py-2.5 px-3 text-slate-700">{r.header}</td>
                        <td className="py-2.5 px-3 font-semibold text-[#1E5EFF]">{r.shaft}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>

        {/* Speed Clearances + Engineering Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xl font-semibold text-[#0B1F3B]">
              Lift Speed &amp; Shaft Clearances (mm)
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
              <table className="w-full text-sm text-center min-w-[460px]">
                <thead className="bg-[#0B1F3B] text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-3">Speed</th>
                    <th className="py-3 px-3">Pit Depth</th>
                    <th className="py-3 px-3">Overhead Min</th>
                    <th className="py-3 px-3">Clear Door</th>
                    <th className="py-3 px-3">Below Lintel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {speedClearances.map((sc) => (
                    <tr key={sc.speed} className="hover:bg-[#F5F7FA]">
                      <td className="py-3.5 px-3 font-bold text-[#1E5EFF]">{sc.speed}</td>
                      <td className="py-3.5 px-3 font-semibold text-[#0B1F3B]">{sc.pitDepth}</td>
                      <td className="py-3.5 px-3 font-semibold text-[#0B1F3B]">{sc.overheadMin}</td>
                      <td className="py-3.5 px-3 text-slate-700">{sc.clearDoorOpening}</td>
                      <td className="py-3.5 px-3 text-slate-700">{sc.belowLintel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              Machine Room Access Door Requirement: <strong>1200 mm × 2200 mm</strong>
            </p>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Info className="w-5 h-5 text-[#1E5EFF]" />
              <h2 className="text-xl font-semibold text-[#0B1F3B]">Engineering Notes</h2>
            </div>
            <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
              {engineeringNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ol>
          </div>
        </div>

        {/* Official CAD / Technical Plans from PDF Page 3 */}
        <div className="space-y-5">
          <h2 className="text-2xl font-semibold text-[#0B1F3B]">
            Lift Well &amp; Machine Room Layout Plans
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-[#0B1F3B]">
                Center Opening Doors Plan
              </h3>
              <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                <img
                  src="/images/catalog/plan-center-opening.png"
                  alt="Lift Well and Machine Room Plan - Center Opening Doors"
                  className="w-full h-auto"
                />
              </div>
              <h3 className="text-base font-bold text-[#0B1F3B] pt-2">
                Telescopic Side Opening Plan
              </h3>
              <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                <img
                  src="/images/catalog/plan-side-opening.png"
                  alt="Telescopic Side Opening Doors Plan"
                  className="w-full h-auto"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-[#0B1F3B]">
                    Lift Well Elevation (Side Opening)
                  </h3>
                  <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                    <img
                      src="/images/catalog/elevation-side-opening.png"
                      alt="Lift Well Elevation Side Opening"
                      className="w-full max-h-[540px] object-contain mx-auto"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-[#0B1F3B]">
                    Machine Room Reference Installation
                  </h3>
                  <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                    <img
                      src="/images/catalog/machine-room-real.png"
                      alt="ESKO Lifts Real Machine Room Installation"
                      className="w-full h-auto object-cover"
                    />
                  </div>
                  <div className="rounded-2xl bg-[#0B1F3B] text-white p-5 space-y-3">
                    <h4 className="font-bold text-lg">Need Custom Working Drawings?</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Share your architectural shaft dimensions with our Hyderabad, Anantapur, or Kurnool office and we will prepare tailored CAD working drawings for your civil team.
                    </p>
                    <button
                      onClick={() => onOpenEnquiry('Custom Shaft CAD Drawing')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E5EFF] hover:bg-[#1449D6] text-xs font-semibold transition-all cursor-pointer"
                    >
                      <span>Request Working Drawings</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
