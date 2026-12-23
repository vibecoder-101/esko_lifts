import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useEskoStore } from '../context/EskoStoreContext';

interface ProjectsPageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

const PROJECT_FILTERS = [
  'All',
  'Commercial Lifts',
  'Hospital Lifts',
  'Residential Lifts',
  'Home Lifts',
  'Goods Lifts',
  'Hydraulic Lifts',
];

export default function ProjectsPage({ onOpenEnquiry }: ProjectsPageProps) {
  const { projects } = useEskoStore();
  const [filter, setFilter] = useState('All');
  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="bg-[#FAFBFD] min-h-screen">
      <section className="relative bg-[#0B1F3B] pt-32 pb-16 overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-20" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-slate-300 mb-3">
            <Link to="/" className="hover:text-white">Home</Link> <span className="mx-1.5">/</span>{' '}
            <span className="text-[#00B4FF]">Projects</span>
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Featured Projects</h1>
          <p className="text-slate-200 mt-3 max-w-2xl text-base sm:text-lg">
            Representative elevator installations across Hyderabad, Ananthapuramu, and Kurnool — built for safety, smooth operation, and timeless architectural appeal.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap gap-2 mb-10">
          {PROJECT_FILTERS.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-[#1E5EFF] text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#1E5EFF]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-[0_10px_30px_-12px_rgba(11,31,59,0.08)] flex flex-col"
            >
              <div className="relative h-60 overflow-hidden bg-slate-100">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#0B1F3B]/85 backdrop-blur-sm text-white text-[11px] font-semibold">
                  {project.category}
                </span>
              </div>
              <div className="p-6 flex flex-col flex-1 space-y-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E5EFF]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{project.location}</span>
                </p>
                <h2 className="text-xl font-bold text-[#0B1F3B]">{project.title}</h2>
                <p className="text-xs font-semibold text-slate-500 bg-[#F5F7FA] px-3 py-1.5 rounded-lg self-start">
                  {project.specs}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  {project.description}
                </p>
                <button
                  onClick={() => onOpenEnquiry(project.category)}
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3B] hover:text-[#1E5EFF] cursor-pointer"
                >
                  <span>Build a similar lift</span>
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
