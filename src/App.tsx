import { lazy, Suspense, useCallback, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EnquiryModal from './components/EnquiryModal';
import { WhatsAppButton } from './components/WhatsApp';
import ScrollToTop from './components/ScrollToTop';
import EskoIntroLoader from './components/EskoIntroLoader';
import { EskoStoreProvider } from './context/EskoStoreContext';
import { IntroRevealedContext } from './context/IntroContext';
import { scrollToY } from './lib/smoothScroll';
import {
  ElevatorScrollIndicator,
  PageTransition,
  SmoothScrollProvider,
} from './components/MotionPrimitives';
import HomePage from './pages/HomePage';
import LiftsPage from './pages/LiftsPage';
import LiftDetailPage from './pages/LiftDetailPage';
import DoorsPage from './pages/DoorsPage';
import TechnologyPage from './pages/TechnologyPage';
import SpecificationsPage from './pages/SpecificationsPage';
import AboutPage from './pages/AboutPage';
import ProjectsPage from './pages/ProjectsPage';

// Visitors never need the admin panel, so it is only downloaded on /admin
const AdminPage = lazy(() => import('./pages/AdminPage'));

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [defaultLift, setDefaultLift] = useState('Passenger Lifts');
  const [showIntro, setShowIntro] = useState(!isAdminRoute);
  const [revealed, setRevealed] = useState(isAdminRoute);

  const revealPage = useCallback(() => setRevealed(true), []);
  const removeIntro = useCallback(() => setShowIntro(false), []);

  const openEnquiry = (liftType?: string) => {
    setDefaultLift(liftType || 'Passenger Lifts');
    setEnquiryOpen(true);
  };

  // Dedicated full-screen Admin Console without public header/footer/intro
  if (isAdminRoute) {
    return (
      <>
        <ScrollToTop />
        <Suspense fallback={<div className="min-h-screen bg-[#061224]" />}>
          <AdminPage />
        </Suspense>
      </>
    );
  }

  return (
    <IntroRevealedContext.Provider value={revealed}>
      {showIntro && <EskoIntroLoader onReveal={revealPage} onComplete={removeIntro} />}
      <SmoothScrollProvider>
        <ElevatorScrollIndicator />
        <div className="flex flex-col min-h-screen bg-[#FAFBFD] text-[#0F172A]">
          <Navbar onOpenEnquiry={() => openEnquiry()} />

          <main className="flex-1">
            {/* Jump to the top between pages, once the old page has faded out */}
            <AnimatePresence
              mode="wait"
              onExitComplete={() => scrollToY(0, { immediate: true })}
            >
              <Routes location={location} key={location.pathname}>
                <Route
                  path="/"
                  element={
                    <PageTransition>
                      <HomePage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/about"
                  element={
                    <PageTransition>
                      <AboutPage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/lifts"
                  element={
                    <PageTransition>
                      <LiftsPage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/lifts/:slug"
                  element={
                    <PageTransition>
                      <LiftDetailPage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/doors"
                  element={
                    <PageTransition>
                      <DoorsPage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/technology"
                  element={
                    <PageTransition>
                      <TechnologyPage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/specifications"
                  element={
                    <PageTransition>
                      <SpecificationsPage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="/projects"
                  element={
                    <PageTransition>
                      <ProjectsPage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
                <Route
                  path="*"
                  element={
                    <PageTransition>
                      <HomePage onOpenEnquiry={openEnquiry} />
                    </PageTransition>
                  }
                />
              </Routes>
            </AnimatePresence>
          </main>

          <Footer onOpenEnquiry={() => openEnquiry()} />

          <WhatsAppButton />

          <EnquiryModal
            isOpen={enquiryOpen}
            defaultLift={defaultLift}
            onClose={() => setEnquiryOpen(false)}
          />
        </div>
      </SmoothScrollProvider>
    </IntroRevealedContext.Provider>
  );
}

export default function App() {
  return (
    <EskoStoreProvider>
      <BrowserRouter>
        <MotionConfig reducedMotion="user">
          <AppShell />
        </MotionConfig>
      </BrowserRouter>
    </EskoStoreProvider>
  );
}
