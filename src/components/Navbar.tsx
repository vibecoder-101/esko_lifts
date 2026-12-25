import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { ARCH_EASE } from './MotionPrimitives';
import EskoLogoVector from './EskoLogoVector';
import { useContact } from '../lib/contact';

interface NavbarProps {
  onOpenEnquiry: () => void;
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Lifts', to: '/lifts' },
  { label: 'Doors', to: '/doors' },
  { label: 'Technology', to: '/technology' },
  { label: 'Specs', to: '/specifications' },
  { label: 'Projects', to: '/projects' },
];

export default function Navbar({ onOpenEnquiry }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { phone, callHref } = useContact();

  const isDarkHeroRoute =
    location.pathname === '/' ||
    location.pathname === '/lifts' ||
    location.pathname === '/technology' ||
    location.pathname === '/doors' ||
    location.pathname === '/projects' ||
    location.pathname === '/about';

  const useDarkMode = isDarkHeroRoute && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        useDarkMode
          ? 'glass-nav-dark py-2'
          : 'glass-nav-light py-0 shadow-[0_4px_24px_-12px_rgba(11,31,59,0.12)]'
      }`}
    >
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20 h-20 flex items-center justify-between gap-6">
        {/* Clean Vector SVG Logo Lockup — Zero White Box */}
        <Link to="/" className="flex items-center shrink-0 group">
          <EskoLogoVector
            variant={useDarkMode ? 'dark' : 'light'}
            className="h-9 sm:h-10 w-auto transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Architectural Center Navigation with sliding active hairline */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.to);

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={`relative py-2 text-[13px] font-medium tracking-[0.04em] transition-colors duration-250 ${
                  useDarkMode
                    ? isActive
                      ? 'text-white'
                      : 'text-white/70 hover:text-white'
                    : isActive
                    ? 'text-[#0B1F3B] font-semibold'
                    : 'text-slate-600 hover:text-[#0B1F3B]'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="esko-nav-indicator"
                    transition={{ duration: 0.35, ease: ARCH_EASE }}
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                      useDarkMode ? 'bg-[#00B4FF]' : 'bg-[#1E5EFF]'
                    }`}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Minimal Architectural CTA */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={callHref}
            aria-label={`Call ESKO LIFTS on ${phone}`}
            className={`inline-flex items-center gap-2 p-2.5 xl:px-3 rounded-md text-[13px] font-semibold tabular-nums transition-colors duration-300 ${
              useDarkMode
                ? 'text-white hover:bg-white/10'
                : 'text-[#0B1F3B] hover:bg-slate-100'
            }`}
          >
            <Phone className="w-4.5 h-4.5 xl:w-4 xl:h-4" />
            <span className="hidden xl:inline">{phone}</span>
          </a>
          <button
            onClick={onOpenEnquiry}
            className={`hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold tracking-[0.02em] transition-all duration-300 cursor-pointer rounded-md ${
              useDarkMode
                ? 'bg-white text-[#0B1F3B] hover:bg-[#00B4FF] hover:text-[#061224]'
                : 'bg-[#0B1F3B] text-white hover:bg-[#1E5EFF]'
            }`}
          >
            <span>Contact Us</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden p-2 rounded-lg transition-colors ${
              useDarkMode
                ? 'text-white hover:bg-white/10'
                : 'text-[#0B1F3B] hover:bg-slate-100'
            }`}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: ARCH_EASE }}
            className="lg:hidden overflow-hidden bg-[#061224]/98 backdrop-blur-xl border-t border-white/10"
          >
            <div className="px-6 py-6 space-y-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `block px-3 py-3 text-base font-medium border-b border-white/8 transition-colors ${
                      isActive ? 'text-[#00B4FF]' : 'text-slate-200 hover:text-white'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onOpenEnquiry();
                }}
                className="w-full mt-5 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md bg-[#1E5EFF] text-white text-sm font-semibold"
              >
                <span>Contact Us</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href={callHref}
                className="w-full mt-3 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md border border-white/25 text-white text-sm font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>Call {phone}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
