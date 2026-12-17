import React, { useRef, useState } from 'react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { TranslationContent } from '../i18n/translations';
import { ResilientImage } from '../components/ResilientImage';
import { PrecisionButton } from '../components/PrecisionButton';
import { SpotlightCard } from '../components/SpotlightCard';
import { TeamScrollGallery } from '../components/TeamScrollGallery';
import { InteractiveLocationCard } from '../components/InteractiveLocationCard';

interface AboutPageProps {
  copy: TranslationContent['about'];
  language?: 'en' | 'nl';
}

const ABOUT_HERO_IMAGE = '/src/assets/images/hero_about_tilburg.webp';
const STUDIO_IMAGE = '/src/assets/images/about_studio_atelier.webp';
const HQ_BUILDING_IMAGE = '/src/assets/images/company_hq_tilburg.webp';

export const AboutPage: React.FC<AboutPageProps> = ({ copy, language = 'en' }) => {
  const factsRef = useRef<HTMLElement | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!name.trim() || !validEmail || !message.trim()) {
      setError(copy.validationError);
      return;
    }
    setError('');
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  const handleScrollToFacts = () => {
    factsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      {/* Full-Viewport 100svh Studio Hero (Mobile & Desktop) */}
      <section className="relative w-full min-h-[100svh] flex flex-col justify-end overflow-hidden bg-[#071320]">
        <img
          src={ABOUT_HERO_IMAGE}
          alt={copy.studioImageAlt}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-[58%_35%] sm:object-center select-none"
        />

        {/* Calibrated dark atmospheric scrims for crisp white header & editorial legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06121e]/78 via-[#06121e]/28 to-[#06121e]/92"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06121e]/86 via-[#06121e]/42 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1200px] w-full px-5 sm:px-8 pt-28 pb-10 sm:pb-16 flex items-end justify-between gap-6">
          <div className="max-w-2xl space-y-5">
            <p className="text-xs font-medium text-wave-200 tracking-wide">
              {copy.meta}
            </p>
            <h1
              className="font-display font-semibold tracking-tight text-white headline-balance leading-[1.06]"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)' }}
            >
              {copy.title}
            </h1>
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-white/85 max-w-xl">
              {copy.lead}
            </p>
          </div>

          <button
            type="button"
            onClick={handleScrollToFacts}
            aria-label="Scroll to studio profile"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Studio Facts Strip */}
        <section
          ref={factsRef}
          className="scroll-mt-16 py-10 md:py-12 border-b border-dawn-300 grid grid-cols-1 sm:grid-cols-3 gap-6"
        >
          {copy.facts.map((fact) => (
            <div key={fact.label} className="space-y-1">
              <span className="block text-xs text-dawn-600">{fact.label}</span>
              <span className="block font-display text-base font-semibold text-dawn-900 tabular-nums">
                {fact.value}
              </span>
            </div>
          ))}
        </section>

        {/* Editorial Story + Studio Material Craft Plate */}
        <section className="py-14 md:py-20 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-dawn-900">
                {copy.storyTitle}
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-5 max-w-2xl">
              {copy.storyParagraphs.map((paragraph, idx) => (
                <p key={idx} className="text-base leading-relaxed text-dawn-700">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 overflow-hidden rounded-xl border border-dawn-300 bg-dawn-50">
              <ResilientImage
                src={HQ_BUILDING_IMAGE}
                alt={copy.hqImageAlt}
                aspectClassName="aspect-[16/10]"
                fallbackTitle="Waveiot.tech B.V. · Tilburg HQ"
                className="w-full h-full min-h-[260px] object-cover block"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-5">
              <div className="overflow-hidden rounded-xl border border-dawn-300 bg-dawn-50 flex-1">
                <ResilientImage
                  src={STUDIO_IMAGE}
                  alt={copy.studioImageAlt}
                  aspectClassName="aspect-[16/10]"
                  fallbackTitle="Waveiot.tech B.V. · Tilburg Studio"
                  className="w-full h-full min-h-[190px] object-cover block"
                />
              </div>
              <SpotlightCard className="p-5 sm:p-6">
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-dawn-900">
                    {copy.hqTitle}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-dawn-600">
                    {copy.hqLead}
                  </p>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="py-14 md:py-20 border-t border-dawn-300">
          <div className="space-y-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-dawn-900">
              {copy.principlesTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {copy.principles.map((principle) => (
                <SpotlightCard key={principle.index} className="p-6">
                  <div className="space-y-2.5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xs font-medium text-wave-700 tabular-nums">
                        {principle.index}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-dawn-900">
                        {principle.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-dawn-600">
                      {principle.description}
                    </p>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Expanding Architectural Leadership & Engineering Showcase */}
      <TeamScrollGallery
        eyebrow={copy.teamEyebrow}
        title={copy.teamTitle}
        lead={copy.teamLead}
        members={copy.teamMembers}
        language={language}
      />

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">

        {/* Contact Section */}
        <section className="py-14 md:py-20 border-t border-dawn-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2.5">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-dawn-900">
                  {copy.contactTitle}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-dawn-600">
                  {copy.contactBody}
                </p>
              </div>

              <dl className="space-y-4 pt-4 border-t border-dawn-300 text-sm">
                <div>
                  <dt className="text-xs text-dawn-600">{copy.addressLabel}</dt>
                  <dd className="text-dawn-900 font-medium mt-1 space-y-0.5 leading-snug">
                    {copy.addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-dawn-600">
                    {copy.directEmailLabel}
                  </dt>
                  <dd className="text-wave-700 font-medium mt-0.5">
                    <a
                      href="mailto:waveiot.tech@gmail.com"
                      className="hover:underline underline-offset-4"
                    >
                      waveiot.tech@gmail.com
                    </a>
                  </dd>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-xs text-dawn-600">{copy.phoneLabel}</dt>
                    <dd className="text-dawn-900 font-medium mt-0.5 tabular-nums">
                      <a
                        href="tel:+31647200179"
                        className="hover:text-wave-700 transition-colors"
                      >
                        +31647200179
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-dawn-600">
                      {copy.registrationLabel}
                    </dt>
                    <dd className="text-dawn-900 font-medium mt-0.5 tabular-nums">
                      KvK: 82284148 · BTW: 862410897B01
                    </dd>
                  </div>
                </div>
              </dl>

              <InteractiveLocationCard
                mapTitle={copy.mapTitle}
                mapCta={copy.mapCta}
                hqImageAlt={copy.hqImageAlt}
              />
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-xl border border-dawn-300 bg-dawn-50 p-6 sm:p-8">
                {sent ? (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-lg bg-wave-50 border border-wave-200 px-4 py-4 text-sm text-wave-900"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-wave-700 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{copy.successMessage}</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="about-name"
                          className="block text-xs font-medium text-dawn-700"
                        >
                          {copy.nameLabel}
                        </label>
                        <input
                          id="about-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder={copy.namePlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-dawn-100 border border-dawn-300 text-sm text-dawn-900 placeholder:text-dawn-600/70 focus:outline-none focus:border-wave-700 focus:ring-1 focus:ring-wave-700"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="about-email"
                          className="block text-xs font-medium text-dawn-700"
                        >
                          {copy.emailLabel}
                        </label>
                        <input
                          id="about-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder={copy.emailPlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-dawn-100 border border-dawn-300 text-sm text-dawn-900 placeholder:text-dawn-600/70 focus:outline-none focus:border-wave-700 focus:ring-1 focus:ring-wave-700"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="about-message"
                        className="block text-xs font-medium text-dawn-700"
                      >
                        {copy.messageLabel}
                      </label>
                      <textarea
                        id="about-message"
                        rows={4}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder={copy.messagePlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-dawn-100 border border-dawn-300 text-sm text-dawn-900 placeholder:text-dawn-600/70 focus:outline-none focus:border-wave-700 focus:ring-1 focus:ring-wave-700 resize-y"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    <div className="pt-1">
                      <PrecisionButton type="submit" variant="primary">
                        {copy.submitLabel}
                      </PrecisionButton>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
