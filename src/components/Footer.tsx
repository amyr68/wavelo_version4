import React from 'react';
import { BrandLogo } from './BrandLogo';
import { Language, PageRoute, TranslationContent } from '../i18n/translations';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  navCopy: TranslationContent['nav'];
  footerCopy: TranslationContent['footer'];
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  language,
  onLanguageChange,
  navCopy,
  footerCopy,
}) => {
  return (
    <footer className="border-t border-dawn-200 bg-white mt-20">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-dawn-300">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="WaveloT.tech"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 rounded-md"
            >
              <BrandLogo size="footer" />
            </button>
            <p className="text-sm text-dawn-600 max-w-sm">{footerCopy.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-dawn-600">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-dawn-900 transition-colors whitespace-nowrap shrink-0"
            >
              {navCopy.home}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('product')}
              className="hover:text-dawn-900 transition-colors whitespace-nowrap shrink-0"
            >
              {navCopy.product}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-dawn-900 transition-colors whitespace-nowrap shrink-0"
            >
              {navCopy.about}
            </button>
            <span aria-hidden="true" className="text-dawn-400">
              ·
            </span>
            <button
              type="button"
              onClick={() => onLanguageChange(language === 'en' ? 'nl' : 'en')}
              className="text-wave-700 hover:text-wave-900 font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'en' ? 'Nederlands' : 'English'}
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-dawn-600">
          <span>{footerCopy.rights}</span>
          <span>
            {footerCopy.studioLocation} · waveiot.tech@gmail.com
          </span>
        </div>
      </div>
    </footer>
  );
};
