import {
  ArrowRight,
  Compass,
  Factory,
  Mail,
  MapPin,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import PageHero from '../components/PageHero';
import { SectionVideosBand } from '../components/ReviewsAndVideosSections';
import VisitingCardSection from '../components/VisitingCardSection';
import {
  CurtainImage,
  Eyebrow,
  ParallaxFrame,
  Reveal,
  RollingNumber,
  TextLineReveal,
} from '../components/MotionPrimitives';
import { useEskoStore } from '../context/EskoStoreContext';

interface AboutPageProps {
  onOpenEnquiry: (liftType?: string) => void;
}

export default function AboutPage({ onOpenEnquiry }: AboutPageProps) {
  const { settings, offices } = useEskoStore();
  const stats = settings?.stats || [];
  const tagline = settings?.tagline || 'Practical and stylish lifts';
  const email = settings?.email || 'eskolifts@gmail.com';
  const instagramUrl = settings?.instagramUrl || 'https://instagram.com/esko.lifts';
  const instagramHandle = settings?.instagramHandle || 'esko.lifts';

  return (
    <div className="bg-[#FAFBFD] min-h-screen">
      <PageHero
        crumb="About"
        lead="About"
        accent="ESKO LIFTS"
        description={`${tagline} — Trusted manufacturer, designer, and installer of residential, commercial, hospital, goods, and hydraulic elevators.`}
      />

      {/* Story Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <CurtainImage className="rounded-2xl">
            <ParallaxFrame
              src="/images/about-engineer.jpg"
              alt="ESKO Lifts engineer"
              className="h-[380px] sm:h-[460px]"
            />
          </CurtainImage>
        </div>
        <div className="lg:col-span-6 space-y-5">
          <Eyebrow>Our Philosophy</Eyebrow>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B1F3B] leading-[1.12]">
            <TextLineReveal>Engineering Vertical</TextLineReveal>
            <TextLineReveal delay={0.08}>
              Mobility with{' '}
              <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.12em]">
                Precision
              </em>
            </TextLineReveal>
          </h2>
          <Reveal delay={0.12} className="space-y-5">
            <p className="text-slate-600 leading-relaxed">
              ESKO LIFTS partners with architects, builders, homeowners, and industrial operators across Telangana and Andhra Pradesh to deliver vertical transport that combines dependable mechanical safety with clean, contemporary cabin aesthetics.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Whether it is a compact home glass lift, a hygienic stretcher elevator for a hospital, or a 5-ton geared goods lift, every project receives full site survey support, tailored shaft working drawings, quality-inspected components, and professional commissioning.
            </p>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3">
            {stats.map((s, idx) => (
              <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-4 text-center">
                <p className="text-2xl font-semibold text-[#1E5EFF]">
                  <RollingNumber value={s.value} delay={idx * 0.1} />
                </p>
                <p className="text-[11px] font-medium text-slate-600 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Pillars Process */}
      <section className="bg-white py-16 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B1F3B]">Our End-to-End Workflow</h2>
            <p className="text-slate-600 mt-2 text-sm">
              Three core disciplines featured on the front of our catalogue — executed under one accountable roof.
            </p>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[
              {
                icon: Factory,
                step: '01',
                title: 'Manufacturer',
                desc: 'Precision-fabricated cabins, heavy-gauge structural frames, landing doors, and certified drive assemblies built for long service life.',
              },
              {
                icon: Compass,
                step: '02',
                title: 'Designing',
                desc: 'Tailored CAD lift well layouts, machine room plans, cabin finish palettes, and door configurations matched to your exact building.',
              },
              {
                icon: Wrench,
                step: '03',
                title: 'Installation',
                desc: 'Skilled local field technicians handle rail alignment, electrical commissioning, safety testing, and clean handover.',
              },
            ].map((p, idx) => (
              <Reveal key={p.title} delay={idx * 0.1} className="h-full">
                <div
                  className="relative h-full bg-[#F5F7FA] rounded-2xl p-7 border border-slate-200/70 space-y-4"
                >
                  <span className="absolute top-6 right-7 text-4xl font-semibold text-[#1E5EFF]/10">
                    {p.step}
                  </span>
                  <div className="w-12 h-12 rounded-2xl bg-[#1E5EFF] text-white flex items-center justify-center">
                    <p.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0B1F3B]">{p.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Fieldwork & Fabrication Videos (synced with Admin → Videos) */}
      <SectionVideosBand placement="about" variant="muted" id="fieldwork-videos" />

      {/* Offices & Direct Contact */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Eyebrow className="mb-3">Find Us</Eyebrow>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0B1F3B]">
              <TextLineReveal>
                Offices &amp;{' '}
                <em className="font-editorial font-normal italic text-[#1E5EFF] text-[1.1em]">
                  Contact
                </em>
              </TextLineReveal>
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-semibold text-[#0B1F3B] hover:border-[#1E5EFF]"
            >
              <Mail className="w-4 h-4 text-[#1E5EFF]" />
              <span>{email}</span>
            </a>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-semibold text-[#0B1F3B] hover:border-[#1E5EFF]"
            >
              <svg className="w-4 h-4 text-[#1E5EFF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              <span>@{instagramHandle}</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offices.map((office, idx) => (
            <Reveal key={office.id} delay={idx * 0.08} className="h-full">
              <div
                className="h-full bg-white rounded-2xl p-7 border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#1E5EFF]/10 text-[#1E5EFF] text-xs font-bold">
                    {office.type}
                  </span>
                  <MapPin className="w-5 h-5 text-[#00B4FF]" />
                </div>
                <h3 className="text-xl font-bold text-[#0B1F3B]">{office.city}</h3>
                <p className="text-xs font-semibold text-slate-500">{office.serviceArea}</p>
                <p className="text-sm text-slate-600 leading-relaxed pt-1">{office.address}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <VisitingCardSection variant="muted" embedded id="visiting-card" />

        <div className="bg-[#0B1F3B] text-white rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1E5EFF]/25 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-[#00B4FF]" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">Planning a New Building or Retrofit?</h3>
              <p className="text-slate-300 text-sm mt-1">
                Book a free technical consultation with our local ESKO LIFTS representative.
              </p>
            </div>
          </div>
          <button
            onClick={() => onOpenEnquiry()}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-md bg-[#1E5EFF] hover:bg-[#1449D6] text-white text-sm font-semibold shrink-0 cursor-pointer"
          >
            <span>Enquire Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
