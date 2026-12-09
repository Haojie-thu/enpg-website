import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CshinePage } from './pages/CshinePage';
import { CeePage } from './pages/CeePage';
import { NeutrinoPage } from './pages/NeutrinoPage';
import { CollaborationsPage } from './pages/CollaborationsPage';
import { PeoplePage } from './pages/PeoplePage';
import { PublicationsPage } from './pages/PublicationsPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { GalleryPage } from './pages/GalleryPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-tech-grid text-slate-900 dark:text-slate-100">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/cshine" element={<CshinePage />} />
              <Route path="/cee" element={<CeePage />} />
              <Route path="/neutrino" element={<NeutrinoPage />} />
              <Route path="/collaborations" element={<CollaborationsPage />} />
              <Route path="/people" element={<PeoplePage />} />
              <Route path="/publications" element={<PublicationsPage />} />
              <Route path="/knowledge" element={<KnowledgePage />} />
              <Route path="/gallery" element={<GalleryPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
