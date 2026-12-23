import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Shield } from 'lucide-react';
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
      {/* Dark Banner */}
      <section className="relative bg-[#0B1F3B] pt-32 pb-16 overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-20" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-slate-300 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> <span className="mx-1.5">/</span>{' '}
            <span className="text-[#00B4FF]">Lift Doors</span>
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Lift Doors</h1>
          <p className="text-slate-200 mt-3 max-w-2xl text-base sm:text-lg">
            Six engineered landing door systems featured in our official catalogue — balancing rugged safety, clear visibility, and modern architectural finishes.
          </p>
        </div>
      </section>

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
          {filtered.map((door) => (
            <div
              key={door.id}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-[0_10px_30px_-12px_rgba(11,31,59,0.08)] hover:shadow-[0_20px_40px_-14px_rgba(11,31,59,0.16)] transition-all flex flex-col"
            >
              <div className="relative h-80 bg-slate-100 overflow-hidden">
                <img
                  src={door.image}
                  alt={door.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0B1F3B]/85 backdrop-blur-sm text-[#00B4FF] text-xs font-semibold">
                  {door.category}
                </span>
              </div>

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
    </div>
  );
}
