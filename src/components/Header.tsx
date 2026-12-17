import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Language, PageRoute, TranslationContent } from '../i18n/translations';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  copy: TranslationContent['nav'];
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  language,
  onLanguageChange,
  copy,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const syncScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 36);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [currentPage]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const navItems: { id: PageRoute; label: string }[] = [
    { id: 'home', label: copy.home },
    { id: 'product', label: copy.product },
    { id: 'about', label: copy.about },
  ];

  const handleSelectPage = (page: PageRoute) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  // Transparent white-text state at scrollY === 0 over full-bleed hero; solid bar on scroll
  const solidHeader = isScrolled || mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out ${
        solidHeader
          ? 'bg-white border-b border-dawn-200 shadow-xs'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className={`text-left focus-visible:outline-none focus-visible:ring-2 rounded-md py-1 shrink-0 ${
            solidHeader
              ? 'focus-visible:ring-wave-700'
              : 'focus-visible:ring-white'
          }`}
          aria-label="WaveloT.tech"
        >
          <BrandLogo
            size="header"
            variant={solidHeader ? 'dark' : 'light'}
          />
        </button>

        {/* Zone 2: Desktop single-line navigation links */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-8"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 rounded-sm ${
                  solidHeader
                    ? `focus-visible:ring-wave-700 ${
                        isActive
                          ? 'text-wave-700'
                          : 'text-dawn-600 hover:text-dawn-900'
                      }`
                    : `focus-visible:ring-white ${
                        isActive
                          ? 'text-white'
                          : 'text-white/85 hover:text-white'
                      }`
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-px h-0.5 rounded-full transition-colors duration-200 ${
                      solidHeader ? 'bg-wave-700' : 'bg-white'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Desktop EN / NL language selector & Mobile Hamburger button */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label={copy.languageLabel}
            className={`hidden md:inline-flex items-center p-0.5 rounded-lg border transition-colors duration-200 ${
              solidHeader
                ? 'bg-dawn-200 border-dawn-300'
                : 'bg-transparent border-white/35'
            }`}
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                solidHeader
                  ? `focus-visible:ring-wave-700 ${
                      language === 'en'
                        ? 'bg-dawn-50 text-wave-800 shadow-xs'
                        : 'text-dawn-600 hover:text-dawn-900'
                    }`
                  : `focus-visible:ring-white ${
                      language === 'en'
                        ? 'bg-white/22 text-white'
                        : 'text-white/75 hover:text-white'
                    }`
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('nl')}
              aria-pressed={language === 'nl'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                solidHeader
                  ? `focus-visible:ring-wave-700 ${
                      language === 'nl'
                        ? 'bg-dawn-50 text-wave-800 shadow-xs'
                        : 'text-dawn-600 hover:text-dawn-900'
                    }`
                  : `focus-visible:ring-white ${
                      language === 'nl'
                        ? 'bg-white/22 text-white'
                        : 'text-white/75 hover:text-white'
                    }`
              }`}
            >
              NL
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 ${
              solidHeader
                ? 'border-dawn-200 bg-dawn-50 text-dawn-800 hover:bg-dawn-100 focus-visible:ring-wave-700'
                : 'border-white/30 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white'
            }`}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? copy.menuClose : copy.menuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Subtle hairline scroll-progress indicator strictly when scrolled */}
      {isScrolled && (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-dawn-200/70 overflow-hidden"
        >
          <div
            className="h-full bg-wave-700 origin-left transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      )}

      {/* Mobile hamburger drawer + backdrop */}
      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-[#06121e]/35 z-40"
          />
          <nav
            aria-label="Mobile navigation"
            className="md:hidden relative z-50 border-t border-dawn-200 bg-white px-5 py-4 flex flex-col gap-1.5 shadow-lg"
          >
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-wave-100 text-wave-800'
                      : 'text-dawn-700 hover:bg-dawn-100'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-wave-700"
                    />
                  )}
                </button>
              );
            })}

            <div className="mt-2 pt-3 border-t border-dawn-200 flex items-center justify-between px-1">
              <span className="text-xs font-medium text-dawn-500">
                {copy.languageLabel}
              </span>
              <div
                role="group"
                aria-label={copy.languageLabel}
                className="inline-flex items-center p-0.5 rounded-lg border bg-dawn-200 border-dawn-300"
              >
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  aria-pressed={language === 'en'}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    language === 'en'
                      ? 'bg-dawn-50 text-wave-800 shadow-xs'
                      : 'text-dawn-600 hover:text-dawn-900'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('nl')}
                  aria-pressed={language === 'nl'}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    language === 'nl'
                      ? 'bg-dawn-50 text-wave-800 shadow-xs'
                      : 'text-dawn-600 hover:text-dawn-900'
                  }`}
                >
                  NL
                </button>
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
};
