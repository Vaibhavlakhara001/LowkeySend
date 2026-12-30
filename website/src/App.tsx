import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import type { ReleaseInfo } from './lib/api';
import { fetchLatestVersion } from './lib/api';
import { FALLBACK_RELEASE } from './data/siteContent';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { FeaturesPage } from './pages/FeaturesPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { FaqPage } from './pages/FaqPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/TermsOfServicePage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

export function App() {
  const [release, setRelease] = useState<ReleaseInfo>(FALLBACK_RELEASE);

  const refreshRelease = useCallback(() => {
    fetchLatestVersion()
      .then((info) => setRelease(info))
      .catch(() => {
        // Keep verified fallback metadata when offline
      });
  }, []);

  useEffect(() => {
    refreshRelease();
  }, [refreshRelease]);

  return (
    <BrowserRouter>
      <ScrollManager />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <div className="flex min-h-dvh flex-col overflow-x-clip bg-white text-[var(--text)]">
        <Navbar release={release} />
        <main id="main-content" className="flex-1 min-w-0">
          <Routes>
            <Route path="/" element={<HomePage release={release} />} />
            <Route path="/features" element={<FeaturesPage release={release} />} />
            <Route path="/downloads" element={<DownloadsPage release={release} />} />
            <Route path="/how-it-works" element={<HowItWorksPage release={release} />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfServicePage />} />
            <Route path="/admin" element={<AdminPage onReleaseUpdated={refreshRelease} />} />
            <Route path="*" element={<NotFoundPage release={release} />} />
          </Routes>
        </main>
        <Footer release={release} />
      </div>
    </BrowserRouter>
  );
}

export default App;
