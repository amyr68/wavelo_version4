import React, { Suspense, lazy, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { PageRoute, TranslationContent } from '../i18n/translations';
import type {
  CameraPresetId,
  EyeTrackerSceneCopy,
  RequestedCameraView,
  SceneModeId,
} from '../components/EyeTrackerScene';
import { PrecisionButton } from '../components/PrecisionButton';
import { KinematicMarquee } from '../components/KinematicMarquee';
import { SpotlightCard } from '../components/SpotlightCard';
import { OpticalAsciiTiles } from '../components/OpticalAsciiTiles';
import { EngineeringAccordion } from '../components/EngineeringAccordion';
import { EyeTrackingLoader } from '../components/EyeTrackingLoader';
import homeCameraMonitorUrl from '../assets/images/home_camera_monitor_top_1797095975580.jpg';

const EyeTrackerScene = lazy(() =>
  import('../components/EyeTrackerScene').then((m) => ({
    default: m.EyeTrackerScene,
  }))
);

interface HomePageProps {
  copy: TranslationContent['home'];
  scene3dCopy: EyeTrackerSceneCopy;
  loaderCopy: TranslationContent['loader'];
  onNavigate: (page: PageRoute) => void;
}

const HOME_HERO_IMAGE = homeCameraMonitorUrl;

export const HomePage: React.FC<HomePageProps> = ({
  copy,
  scene3dCopy,
  loaderCopy,
  onNavigate,
}) => {
  const sceneAnchorRef = useRef<HTMLDivElement | null>(null);
  const [requestedView, setRequestedView] =
    useState<RequestedCameraView | null>(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleInspectSubsystem = (
    preset: CameraPresetId,
    mode?: SceneModeId
  ) => {
    setRequestedView({ preset, mode, nonce: Date.now() });
    sceneAnchorRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  const handleScrollToStage = () => {
    sceneAnchorRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!isValid) {
      setError(copy.notifyError);
      return;
    }
    setError('');
    setSubmitted(true);
    setEmail('');
  };

  return (
    <div>
      {/* Full-Viewport 100svh Dark Atmospheric Hero (Consistent with About & Product Pages) */}
      <section className="relative w-full min-h-[100svh] flex flex-col justify-end overflow-hidden bg-[#071320]">
        <img
          src={HOME_HERO_IMAGE}
          alt={copy.heroTitle}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[74%_42%] sm:object-center select-none"
        />

        {/* Calibrated dark atmospheric scrims matching About & Product heroes for crisp white typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06121e]/82 via-[#06121e]/38 to-[#06121e]/94"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06121e]/92 via-[#06121e]/56 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1200px] w-full px-5 sm:px-8 pt-28 pb-10 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
            <div className="lg:col-span-7 max-w-xl space-y-5">
              <p className="text-xs font-medium text-wave-200 tracking-wide">
                {copy.kicker}
              </p>

              <h1
                className="font-display font-semibold tracking-tight text-white headline-balance leading-[1.06]"
                style={{ fontSize: 'clamp(2.1rem, 4.1vw, 3.6rem)' }}
              >
                {copy.heroTitle}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-white/85 max-w-lg">
                {copy.heroBody}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-5">
                <PrecisionButton
                  variant="primary"
                  onClick={() => onNavigate('product')}
                >
                  <span>{copy.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </PrecisionButton>

                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="py-2 text-sm font-medium text-white/90 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 underline underline-offset-4 decoration-white/40 hover:decoration-white"
                >
                  {copy.heroSecondaryCta}
                </button>

                <button
                  type="button"
                  onClick={handleScrollToStage}
                  aria-label="Scroll to 3D viewport"
                  className="ml-auto inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Kinematic Specification Strip */}
      <KinematicMarquee items={copy.marqueeItems} />

      {/* Full-Width / Full-Viewport Interactive 3D Workspace Scene */}
      <section className="w-full">
        <div ref={sceneAnchorRef} className="scroll-mt-16 w-full">
          <Suspense
            fallback={
              <div className="relative w-full h-[calc(100svh-4rem)] min-h-[540px] bg-[#081523] overflow-hidden">
                <EyeTrackingLoader
                  variant="viewport"
                  progress={32}
                  title={loaderCopy.sceneTitle}
                  subtitle={loaderCopy.sceneSubtitle}
                />
              </div>
            }
          >
            <EyeTrackerScene
              copy={scene3dCopy}
              loaderCopy={{
                title: loaderCopy.sceneTitle,
                subtitle: loaderCopy.sceneSubtitle,
              }}
              requestedView={requestedView}
            />
          </Suspense>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* 3-Pillar Mechanical & Spatial Spotlight Summary + Optical Field */}
        <section className="pt-12 pb-14 md:pt-16 md:pb-20">

          {/* 3-Pillar Mechanical & Spatial Spotlight Summary */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {copy.pillars.map((pillar) => (
              <SpotlightCard key={pillar.index} className="p-6">
                <div className="space-y-2.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xs font-medium text-wave-700 tabular-nums">
                      {pillar.index}
                    </span>
                    <h2 className="font-display text-base font-semibold text-dawn-900">
                      {pillar.title}
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-dawn-600">
                    {pillar.description}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>

          {/* Interactive Optical ASCII Reticle Grid (ReactBits AsciiTiles Inspired) */}
          <div className="mt-10">
            <OpticalAsciiTiles
              eyebrow={copy.opticalField.eyebrow}
              title={copy.opticalField.title}
              description={copy.opticalField.description}
              hint={copy.opticalField.hint}
            />
          </div>
        </section>

        {/* Synchronized Subsystem Walkthrough Chapters */}
        <section className="py-14 md:py-20 border-t border-dawn-300 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs font-medium text-wave-700">
                {copy.walkthroughEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-dawn-900 headline-balance">
                {copy.walkthroughTitle}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-sm sm:text-base leading-relaxed text-dawn-600">
                {copy.walkthroughLead}
              </p>
            </div>
          </div>

          <EngineeringAccordion
            chapters={copy.chapters}
            onInspect={handleInspectSubsystem}
          />
        </section>

        {/* Interactive Motion & Operation Tips */}
        <section className="py-14 md:py-16 border-t border-dawn-300 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-wave-700">
              {copy.tipsEyebrow}
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-dawn-900 headline-balance">
              {copy.tipsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {copy.tips.map((tip) => (
              <SpotlightCard key={tip.index} className="p-6">
                <div className="space-y-2.5">
                  <span className="block text-xs font-medium text-wave-700 tabular-nums">
                    {tip.index}
                  </span>
                  <h3 className="font-display text-base font-semibold text-dawn-900">
                    {tip.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-dawn-600">
                    {tip.description}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* Minimal Launch Notification Strip */}
        <section className="py-12 md:py-16 border-t border-dawn-300">
          <div className="rounded-xl bg-dawn-50 border border-dawn-300 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2 max-w-md">
              <h2 className="font-display text-xl font-semibold text-dawn-900">
                {copy.notifyTitle}
              </h2>
              <p className="text-sm leading-relaxed text-dawn-600">
                {copy.notifyBody}
              </p>
            </div>

            <div className="w-full lg:max-w-md">
              {submitted ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-lg bg-wave-50 border border-wave-200 px-4 py-3 text-sm text-wave-900"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-wave-700 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{copy.notifySuccess}</span>
                </div>
              ) : (
                <form
                  onSubmit={handleNotifySubmit}
                  noValidate
                  className="space-y-2"
                >
                  <div className="flex flex-col sm:flex-row gap-3">
                    <label htmlFor="home-notify-email" className="sr-only">
                      {copy.notifyPlaceholder}
                    </label>
                    <input
                      id="home-notify-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={copy.notifyPlaceholder}
                      className="flex-1 min-w-0 px-4 py-2.5 rounded-lg bg-dawn-100 border border-dawn-300 text-sm text-dawn-900 placeholder:text-dawn-600/70 focus:outline-none focus:border-wave-700 focus:ring-1 focus:ring-wave-700"
                    />
                    <PrecisionButton type="submit" variant="primary">
                      {copy.notifySubmit}
                    </PrecisionButton>
                  </div>
                  {error && (
                    <p role="alert" className="text-xs text-red-700">
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
