import React, { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BackNavBar } from './components/BackNavBar';
import { SciTechBackground } from './components/SciTechBackground';
import { HomePage } from './pages/HomePage';

// Route-level code splitting: keeps initial bundle lightweight without removing any 3D/dynamic features
const CshinePage = lazy(() => import('./pages/CshinePage').then((m) => ({ default: m.CshinePage })));
const CshineRootPage = lazy(() =>
  import('./pages/CshineRootPage').then((m) => ({ default: m.CshineRootPage }))
);
const CeePage = lazy(() => import('./pages/CeePage').then((m) => ({ default: m.CeePage })));
const NeutrinoPage = lazy(() => import('./pages/NeutrinoPage').then((m) => ({ default: m.NeutrinoPage })));
const CollaborationsPage = lazy(() =>
  import('./pages/CollaborationsPage').then((m) => ({ default: m.CollaborationsPage }))
);
const PeoplePage = lazy(() => import('./pages/PeoplePage').then((m) => ({ default: m.PeoplePage })));
const PublicationsPage = lazy(() =>
  import('./pages/PublicationsPage').then((m) => ({ default: m.PublicationsPage }))
);
const KnowledgePage = lazy(() => import('./pages/KnowledgePage').then((m) => ({ default: m.KnowledgePage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const PageLoader: React.FC = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <div className="flex items-center gap-3 rounded-xl glass-panel px-5 py-3 text-sm font-mono text-cyan-600 dark:text-cyan-300">
      <span className="h-3 w-3 rounded-full bg-cyan-500 animate-ping" />
      <span>Loading ENPG Module...</span>
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <div className="relative min-h-screen flex flex-col bg-tech-grid text-slate-900 dark:text-slate-100">
          <SciTechBackground />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <BackNavBar />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/cshine" element={<CshinePage />} />
                  <Route path="/cshine/cshineroot" element={<CshineRootPage />} />
                  <Route path="/cee" element={<CeePage />} />
                  <Route path="/neutrino" element={<NeutrinoPage />} />
                  <Route path="/collaborations" element={<CollaborationsPage />} />
                  <Route path="/people" element={<PeoplePage />} />
                  <Route path="/publications" element={<PublicationsPage />} />
                  <Route path="/knowledge" element={<KnowledgePage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
        </div>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
