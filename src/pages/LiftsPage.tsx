import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';
import { useEskoStore } from '../context/EskoStoreContext';

interface LiftsPageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

const FILTERS = ['All', 'Residential', 'Commercial', 'Healthcare', 'Industrial'];

export default function LiftsPage({ onOpenEnquiry }: LiftsPageProps) {
  const { lifts, settings } = useEskoStore();
  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = lifts.filter((lift) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Residential') return ['residential', 'home', 'passenger', 'hydraulic'].includes(lift.id);
    if (activeFilter === 'Commercial') return ['passenger', 'commercial', 'hydraulic'].includes(lift.id);
    if (activeFilter === 'Healthcare') return lift.id === 'hospital';
    if (activeFilter === 'Industrial') return lift.id === 'goods' || lift.id === 'hydraulic';
    return true;
  });

  return (
    <div className="bg-[#FAFBFD] min-h-screen">
      {/* Dark Header Banner — Matches Mockup "Our Lifts" page */}
      <section className="relative bg-[#0B1F3B] pt-32 pb-16 overflow-hidden">
        <img
          src="/images/hero-elevator.jpg"
          alt="ESKO Lifts range"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07152B] via-[#0B1F3B]/90 to-[#0B1F3B]/60" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-slate-300 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> <span className="mx-1.5">/</span>{' '}
            <span className="text-[#00B4FF]">Our Lifts</span>
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Our Lifts</h1>
          <p className="text-slate-200 mt-3 max-w-2xl text-base sm:text-lg">
            A complete range of elevators designed for every space — from compact private homes and hospitals to high-rise commercial towers and heavy-duty factories.
          </p>
        </div>
      </section>

      {/* Filter Bar + Catalog Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  activeFilter === f
                    ? 'bg-[#1E5EFF] text-white shadow-[0_6px_18px_-4px_rgba(30,94,255,0.45)]'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1E5EFF]/40'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <a
            href={settings?.brochurePath || '/brochure/ESKO-Lifts-Catalogue.pdf'}
            download="ESKO-Lifts-Catalogue.pdf"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white border border-slate-200 hover:border-[#1E5EFF] text-sm font-semibold text-[#0B1F3B] transition-all"
          >
            <Download className="w-4 h-4 text-[#1E5EFF]" />
            <span>Download Catalogue (PDF)</span>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((lift) => (
            <div
              key={lift.id}
              className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_10px_30px_-12px_rgba(11,31,59,0.08)] hover:shadow-[0_22px_40px_-14px_rgba(11,31,59,0.16)] transition-all flex flex-col"
            >
              <Link to={`/lifts/${lift.slug}`} className="block relative h-60 overflow-hidden bg-slate-100">
                <img
                  src={lift.heroImage}
                  alt={lift.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0B1F3B]/80 backdrop-blur-sm text-white text-[11px] font-semibold">
                  {lift.speedRange}
                </span>
              </Link>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#0B1F3B] group-hover:text-[#1E5EFF] transition-colors">
                      {lift.name}
                    </h2>
                    <p className="text-xs font-semibold text-[#1E5EFF] mt-1">{lift.capacityRange}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed flex-1">
                  {lift.tagline}
                </p>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    to={`/lifts/${lift.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3B] hover:text-[#1E5EFF] transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => onOpenEnquiry(lift.name)}
                    className="px-4 py-1.5 rounded-full bg-[#F5F7FA] hover:bg-[#1E5EFF] text-[#0B1F3B] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Get Quote
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
