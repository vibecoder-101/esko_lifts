import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import PageHero from '../components/PageHero';
import { Reveal } from '../components/MotionPrimitives';
import { SectionVideosBand } from '../components/ReviewsAndVideosSections';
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
      <PageHero
        crumb="Projects"
        lead="Featured"
        accent="Projects"
        description="Representative elevator installations across Hyderabad, Anantapur, and Kurnool — built for safety, smooth operation, and timeless architectural appeal."
      />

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
          {filtered.map((project, idx) => (
            <Reveal key={project.id} delay={(idx % 3) * 0.08} className="h-full">
              <div
                className="group h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-[0_10px_30px_-12px_rgba(11,31,59,0.08)] flex flex-col"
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
            </Reveal>
          ))}
        </div>
      </section>

      <SectionVideosBand placement="projects" variant="muted" id="project-videos" />
    </div>
  );
}
