import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Language, PageRoute, translations } from './i18n/translations';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';
import { AboutPage } from './pages/AboutPage';
import { EyeTrackingLoader } from './components/EyeTrackingLoader';
import {
  preloadImageAsset,
  warmSiteAssetsInBackground,
} from './utils/assetPreloader';
import homeCameraMonitorUrl from './assets/images/home_camera_monitor_top_1797095975580.jpg';

function getInitialPage(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'product' || hash === 'about' || hash === 'home') {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [page, setPage] = useState<PageRoute>(getInitialPage);
  const [bootProgress, setBootProgress] = useState(32);
  const [bootVisible, setBootVisible] = useState(true);

  const copy = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Optical Eye-Scan Preloader + Instant Background WebP Pre-Decoding Across All Pages
  useEffect(() => {
    warmSiteAssetsInBackground();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setBootProgress(100);
      setBootVisible(false);
      return;
    }

    let heroReady = false;
    void Promise.all([
      preloadImageAsset(homeCameraMonitorUrl),
      preloadImageAsset('/assets/aistudio/wavelo-logo-white.webp'),
    ]).then(() => {
      heroReady = true;
    });

    let current = 36;
    const interval = window.setInterval(() => {
      const cap = heroReady ? 100 : 90;
      current = Math.min(cap, current + (heroReady ? 32 : 14));
      setBootProgress(current);
      if (current >= 100) {
        window.clearInterval(interval);
        window.setTimeout(() => setBootVisible(false), 120);
      }
    }, 55);

    const safetyTimeout = window.setTimeout(() => {
      setBootProgress(100);
      setBootVisible(false);
    }, 850);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(safetyTimeout);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setPage(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextPage: PageRoute) => {
    setPage(nextPage);
    if (window.location.hash !== `#${nextPage}`) {
      window.history.pushState(null, '', `#${nextPage}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-dawn-100 text-dawn-900">
        <AnimatePresence>
          {bootVisible && (
            <motion.div
              key="site-eye-loader"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 z-[100]"
            >
              <EyeTrackingLoader
                variant="fullscreen"
                progress={bootProgress}
                title={copy.loader.siteTitle}
                subtitle={copy.loader.siteSubtitle}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <Header
          currentPage={page}
          onNavigate={handleNavigate}
          language={language}
          onLanguageChange={setLanguage}
          copy={copy.nav}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${page}-${language}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {page === 'home' && (
                <HomePage
                  copy={copy.home}
                  scene3dCopy={copy.scene3d}
                  loaderCopy={copy.loader}
                  onNavigate={handleNavigate}
                />
              )}
              {page === 'product' && (
                <ProductPage
                  copy={copy.product}
                  marqueeItems={copy.home.marqueeItems}
                  language={language}
                  onNavigate={handleNavigate}
                />
              )}
              {page === 'about' && <AboutPage copy={copy.about} language={language} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer
          onNavigate={handleNavigate}
          language={language}
          onLanguageChange={setLanguage}
          navCopy={copy.nav}
          footerCopy={copy.footer}
        />
      </div>
    </MotionConfig>
  );
}
