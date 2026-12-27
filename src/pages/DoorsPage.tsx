import { useState } from 'react';
import { ArrowRight, Check, Shield } from 'lucide-react';
import PageHero from '../components/PageHero';
import { DoorReveal } from '../components/MotionPrimitives';
import { SectionVideosBand } from '../components/ReviewsAndVideosSections';
import { useEskoStore } from '../context/EskoStoreContext';

interface DoorsPageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

const CATEGORIES = ['All', 'Manual', 'Vision', 'Automatic', 'Glass'] as const;

export default function DoorsPage({ onOpenEnquiry }: DoorsPageProps) {
  const { doors } = useEskoStore();
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const filtered = filter === 'All' ? doors : doors.filter((d) => d.category === filter);

  return (
    <div className="bg-[#FAFBFD] min-h-screen">
      <PageHero
        crumb="Lift Doors"
        lead="Lift"
        accent="Doors"
        description="Six engineered landing door systems featured in our official catalogue — balancing rugged safety, clear visibility, and modern architectural finishes."
      />

      {/* Filter & Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap gap-2 mb-10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-[#1E5EFF] text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1E5EFF]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((door, idx) => (
            <div
              key={door.id}
              className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_10px_30px_-12px_rgba(11,31,59,0.08)] hover:shadow-[0_20px_40px_-14px_rgba(11,31,59,0.16)] transition-all flex flex-col"
            >
              <DoorReveal
                src={door.image}
                alt={door.name}
                delay={(idx % 3) * 0.12}
                className="h-80 bg-slate-100"
              >
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0B1F3B]/85 backdrop-blur-sm text-[#00B4FF] text-xs font-semibold">
                  {door.category}
                </span>
              </DoorReveal>

              <div className="p-6 flex flex-col flex-1 space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0B1F3B]">{door.name}</h2>
                  <p className="text-xs font-semibold text-[#1E5EFF] mt-0.5">{door.material}</p>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{door.description}</p>

                <ul className="space-y-1.5 pt-1 flex-1">
                  {door.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-[#1E5EFF] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Shield className="w-3.5 h-3.5 text-[#1E5EFF]" />
                    <span>{door.safety}</span>
                  </span>
                </div>

                <button
                  onClick={() => onOpenEnquiry(`Lift Door: ${door.name}`)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#F5F7FA] hover:bg-[#1E5EFF] text-[#0B1F3B] hover:text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  <span>Enquire for this Door</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <SectionVideosBand placement="doors" variant="muted" id="door-videos" />
    </div>
  );
}
