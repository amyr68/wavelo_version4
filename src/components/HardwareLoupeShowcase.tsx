import React, { useState } from 'react';

type ShowcaseAngleId =
  | 'prototype_side'
  | 'prototype_front'
  | 'pupil_macro'
  | 'pccr_math';

interface TelemetryPin {
  id: string;
  xPct: number;
  yPct: number;
  code: string;
  tagValue: string;
  title: string;
  spec: string;
  detail: string;
}

interface AngleStageDef {
  id: ShowcaseAngleId;
  tabLabel: string;
  imageSrc: string;
  imageClassName: string;
  pins: TelemetryPin[];
}

interface HardwareLoupeShowcaseProps {
  imageSrc?: string;
  imageAlt: string;
  language?: 'en' | 'nl';
}

const PHOTO_SIDE = '/assets/aistudio/image_bc0b9034.webp';
const PHOTO_FRONT = '/assets/aistudio/image_10b8988b.webp';
const PHOTO_EYE = '/assets/aistudio/image_5e7f0dc8.webp';
const PHOTO_PCCR = '/assets/aistudio/images__93__bae0b21d.webp';

const STAGES_EN: AngleStageDef[] = [
  {
    id: 'prototype_side',
    tabLabel: '01 · Rail & Camera Rig',
    imageSrc: PHOTO_SIDE,
    imageClassName: 'w-full h-full object-cover object-center block',
    pins: [
      {
        id: 'lens',
        xPct: 59,
        yPct: 30,
        code: 'LENS',
        tagValue: '16mm · 850nm · 90Hz',
        title: 'NIR Machine-Vision Lens & Barrel',
        spec: 'f = 16 mm · f/2.0 · 850 nm Bandpass',
        detail:
          'Threaded matte-black telephoto optical barrel captures crisp dark-pupil contrast across wide workstation depths without ambient room glare.',
      },
      {
        id: 'carriage',
        xPct: 50,
        yPct: 57,
        code: 'RAIL',
        tagValue: '±540mm · 4× Rollers',
        title: 'WAVELO Orange Saddle & V-Roller Truck',
        spec: '1,080 mm Travel · Timing-Belt Driven',
        detail:
          'Custom orange carriage straddles the T-slot aluminum beam with dual bottom-mounted V-groove wheels and zero-backlash belt clamping.',
      },
      {
        id: 'chain',
        xPct: 24,
        yPct: 60,
        code: 'BELT',
        tagValue: '0.03mm · Zero-Play',
        title: 'Toothed Timing Belt & Drag Chain',
        spec: 'GT2 Steel-Core Belt + Flex Chain',
        detail:
          'Paired high-tension timing belt and rear articulated cable carrier route power and 90 Hz camera telemetry cleanly along the beam.',
      },
      {
        id: 'monitor',
        xPct: 72,
        yPct: 86,
        code: 'SCREEN',
        tagValue: '3× Displays · 11.1ms',
        title: 'Monitor Horizon & Cursor Lock Plane',
        spec: '3× 27" Span · 11.1 ms Pipeline',
        detail:
          'Mounted directly above multi-monitor bezels, converting lens angle and rail coordinate directly into real-time desktop cursor gaze coordinates.',
      },
    ],
  },
  {
    id: 'prototype_front',
    tabLabel: '02 · Gimbal & Lens Core',
    imageSrc: PHOTO_FRONT,
    imageClassName: 'w-full h-full object-cover object-[50%_28%] scale-[1.06] block',
    pins: [
      {
        id: 'front_lens',
        xPct: 43,
        yPct: 28,
        code: 'OPTIC',
        tagValue: 'f/2.0 · NIR Filter',
        title: 'Precision Coaxial Infrared Objective',
        spec: '850 nm Filter · Global Shutter CMOS',
        detail:
          'Recessed multi-coated lens front isolates 850 nm corneal reflections while suppressing visible-spectrum monitor flicker.',
      },
      {
        id: 'gimbal',
        xPct: 53,
        yPct: 47,
        code: 'GIMBAL',
        tagValue: '±32° Yaw · −22° Tilt',
        title: 'Two-Axis Orange & Black Pivot Yoke',
        spec: '0.04° Angular Repeatability',
        detail:
          'Compact pan-and-tilt fork decouples rotational pointing from horizontal gantry travel for perpetual perpendicular pupil alignment.',
      },
      {
        id: 'saddle_front',
        xPct: 51,
        yPct: 64,
        code: 'WAVELO',
        tagValue: '2-DOF Chassis · Dual Wheel',
        title: 'Embossed WAVELO Linear Saddle',
        spec: 'Preloaded Bottom Rollers',
        detail:
          'Rigid orange carriage links the overhead rail mechanics with the top-mounted optical box and rear drag chain.',
      },
    ],
  },
  {
    id: 'pupil_macro',
    tabLabel: '03 · Corneal Pupil Lock',
    imageSrc: PHOTO_EYE,
    imageClassName: 'w-full h-full object-cover object-center block',
    pins: [
      {
        id: 'pupil_center',
        xPct: 50,
        yPct: 56,
        code: 'PUPIL',
        tagValue: 'Ø 3.84mm · Locked',
        title: 'Sub-Millimeter Dark Pupil Centroid',
        spec: 'Ø 3.84 mm · 90 Hz Centroid Lock',
        detail:
          'Real-time ellipse fitting locks onto the exact dark pupil boundary center even under natural blink recovery and iris dilation.',
      },
      {
        id: 'purkinje',
        xPct: 53,
        yPct: 44,
        code: 'GLINT',
        tagValue: '12-Pt · 850nm Ring',
        title: 'Corneal Purkinje Reflection Geometry',
        spec: '0.42° Mean Gaze Accuracy',
        detail:
          'Crisp ring glints mirrored on the curved tear film decouple subtle head micro-movements from true rotational gaze shifts.',
      },
      {
        id: 'pccr_overlay',
        xPct: 66,
        yPct: 35,
        code: 'P-CR',
        tagValue: 'P → CR Vector Lock',
        title: 'Pupil-Center Corneal-Reflection Vector',
        spec: 'Red P Axis · Green CR Axis',
        detail:
          'Measuring the delta between the Red Pupil center crosshair and Green Purkinje glint crosshair yields sub-degree screen gaze coordinates.',
      },
    ],
  },
  {
    id: 'pccr_math',
    tabLabel: '04 · PCCR Vector Calibration',
    imageSrc: PHOTO_PCCR,
    imageClassName: 'w-full h-full object-cover object-center block',
    pins: [
      {
        id: 'red_crosshair',
        xPct: 47,
        yPct: 53,
        code: 'P-AXIS',
        tagValue: 'Pupil Center (Red)',
        title: 'Fitted Dark-Pupil Elliptical Center',
        spec: 'Sub-pixel Ellipse Fit',
        detail:
          'Red vertical and horizontal reference lines bisect the exact geometric centroid of the pupil across dynamic brightness levels.',
      },
      {
        id: 'green_glint',
        xPct: 58,
        yPct: 42,
        code: 'CR-GLINT',
        tagValue: 'Purkinje Reflection (Green)',
        title: '1st-Surface Corneal Reflection Reference',
        spec: '850 nm Point Anchor',
        detail:
          'Green crosshairs track the invariant mirror glint reflected from the anterior cornea surface during natural head sway.',
      },
      {
        id: 'blue_vector',
        xPct: 52,
        yPct: 48,
        code: 'VECTOR',
        tagValue: 'ΔX +4.2° · ΔY −1.8°',
        title: 'Invariant Blue Gaze Vector Arrow',
        spec: '0.42° Mean Gaze Accuracy',
        detail:
          'Subtracting Pupil Center from Corneal Reflection extracts pure eyeball rotation independent of millimeter-scale head translation.',
      },
    ],
  },
];

const STAGES_NL: AngleStageDef[] = [
  {
    id: 'prototype_side',
    tabLabel: '01 · Rail & Camerawagen',
    imageSrc: PHOTO_SIDE,
    imageClassName: 'w-full h-full object-cover object-center block',
    pins: [
      {
        id: 'lens',
        xPct: 59,
        yPct: 30,
        code: 'LENS',
        tagValue: '16mm · 850nm · 90Hz',
        title: 'NIR Machine-Vision Lens & Behuizing',
        spec: 'f = 16 mm · f/2.0 · 850 nm Bandpass',
        detail:
          'Matzwarte telelens legt haarscherpe pupilcontrasten vast over een brede werkplek zonder hinderlijke schittering.',
      },
      {
        id: 'carriage',
        xPct: 50,
        yPct: 57,
        code: 'RAIL',
        tagValue: '±540mm · 4× Rollen',
        title: 'WAVELO Oranje Wagen & V-Groefrollen',
        spec: '1.080 mm Slag · Tandriemaandrijving',
        detail:
          'Oranje wagen geleidt geruisloos over de T-slot aluminium balk dankzij voorgespannen rollagers en tandriemaandrijving.',
      },
      {
        id: 'chain',
        xPct: 24,
        yPct: 60,
        code: 'RIEM',
        tagValue: '0,03mm · Spelingvrij',
        title: 'Tandriem & Flexibele Kabelrups',
        spec: 'GT2 Staalkern-riem + Kabelrups',
        detail:
          'Geleid voeding en 90 Hz sensordata storingsvrij mee langs de rail zonder hangende kabels voor het scherm.',
      },
      {
        id: 'monitor',
        xPct: 72,
        yPct: 86,
        code: 'SCHERM',
        tagValue: '3× Schermen · 11,1ms',
        title: 'Monitorrand & Cursor-referentievlak',
        spec: '3× 27" Bereik · 11,1 ms Vertraging',
        detail:
          'Direct boven de monitoren geplaatst om railpositie en lenshoek realtime om te zetten in cursorcoördinaten.',
      },
    ],
  },
  {
    id: 'prototype_front',
    tabLabel: '02 · Gimbal & Voorlens',
    imageSrc: PHOTO_FRONT,
    imageClassName: 'w-full h-full object-cover object-[50%_28%] scale-[1.06] block',
    pins: [
      {
        id: 'front_lens',
        xPct: 43,
        yPct: 28,
        code: 'OPTIEK',
        tagValue: 'f/2.0 · NIR-filter',
        title: 'Coaxiale Infrarood Objectieflens',
        spec: '850 nm Filter · Global-Shutter CMOS',
        detail:
          'Meervoudig gecoate lens isoleert 850 nm corneareflecties en onderdrukt zichtbaar schermlicht.',
      },
      {
        id: 'gimbal',
        xPct: 53,
        yPct: 47,
        code: 'GIMBAL',
        tagValue: '±32° Pan · −22° Tilt',
        title: 'Twee-assige Oranje & Zwarte Gimbal',
        spec: '0,04° Hoeknauwkeurigheid',
        detail:
          'Compacte pan/tilt-vork ontkoppelt kijkrichting van zijdelingse railverplaatsing voor zuivere pupiltracking.',
      },
      {
        id: 'saddle_front',
        xPct: 51,
        yPct: 64,
        code: 'WAVELO',
        tagValue: '2-DOF · Dubbele Rollen',
        title: 'WAVELO Lineaire Slede',
        spec: 'Voorgespannen Onderrollen',
        detail:
          'Stijve behuizing verbindt de lineaire aluminium rail met de bovenop gemonteerde camera-unit.',
      },
    ],
  },
  {
    id: 'pupil_macro',
    tabLabel: '03 · Cornea & Pupil',
    imageSrc: PHOTO_EYE,
    imageClassName: 'w-full h-full object-cover object-center block',
    pins: [
      {
        id: 'pupil_center',
        xPct: 50,
        yPct: 56,
        code: 'PUPIL',
        tagValue: 'Ø 3,84mm · Lock',
        title: 'Sub-millimeter Pupilcentrum',
        spec: 'Ø 3,84 mm · 90 Hz Centroid Lock',
        detail:
          'Snelle ellipsdetectie bepaalt het exacte middelpunt van de pupil tijdens oogbeweging en lichtaanpassing.',
      },
      {
        id: 'purkinje',
        xPct: 53,
        yPct: 44,
        code: 'GLINT',
        tagValue: '12-Pt · 850nm Ring',
        title: 'Cornea Purkinje-reflectiering',
        spec: '0,42° Gemiddelde Bliknauwkeurigheid',
        detail:
          'Infrarode puntreflecties op het hoornvlies compenseren kleine hoofdbewegingen voor stabiele blikberekening.',
      },
      {
        id: 'pccr_overlay',
        xPct: 66,
        yPct: 35,
        code: 'P-CR',
        tagValue: 'P → CR Vector Lock',
        title: 'Pupil-Center Cornea-Reflectievector',
        spec: 'Rode P-as · Groene CR-as',
        detail:
          'Het vectorverschil tussen het rode pupilcentrum en de groene Purkinje-reflectie levert sub-graad schermcoördinaten.',
      },
    ],
  },
  {
    id: 'pccr_math',
    tabLabel: '04 · PCCR Vector Kalibratie',
    imageSrc: PHOTO_PCCR,
    imageClassName: 'w-full h-full object-cover object-center block',
    pins: [
      {
        id: 'red_crosshair',
        xPct: 47,
        yPct: 53,
        code: 'P-AS',
        tagValue: 'Pupilcentrum (Rood)',
        title: 'Nauwkeurige Ellips-Pupilbepaling',
        spec: 'Sub-pixel Centroid Fit',
        detail:
          'Rode kruislijnen kruisen exact op het geometrische middelpunt van de pupil ongeacht wisselend schermlicht.',
      },
      {
        id: 'green_glint',
        xPct: 58,
        yPct: 42,
        code: 'CR-GLINT',
        tagValue: 'Purkinje-glans (Groen)',
        title: 'Hoornvlies Referentiepunt',
        spec: '850 nm Ankerpunt',
        detail:
          'Groene lijnen volgen de stabiele infrarode lichtreflectie op het hoornvlies om lichte hoofdbewegingen te compenseren.',
      },
      {
        id: 'blue_vector',
        xPct: 52,
        yPct: 48,
        code: 'VECTOR',
        tagValue: 'ΔX +4,2° · ΔY −1,8°',
        title: 'Blauwe Blikrichtingsvector',
        spec: '0,42° Gemiddelde Nauwkeurigheid',
        detail:
          'Het verschil tussen pupilcentrum en corneareflectie isoleert zuivere oogrotatie voor directe cursorsturing.',
      },
    ],
  },
];

/**
 * Redesigned Hardware Prototype & Multi-Angle Optical Inspector.
 * Showcases all three authentic prototype/pupil photos with live numerical telemetry badges
 * anchored on the Camera Lens, Human Pupil, and an Interactive 3-Monitor Cursor Pad.
 */
export const HardwareLoupeShowcase: React.FC<HardwareLoupeShowcaseProps> = ({
  language = 'en',
}) => {
  const isNl = language === 'nl';
  const stages = isNl ? STAGES_NL : STAGES_EN;
  const activeStage = stages[0];
  const [selectedPinId, setSelectedPinId] = useState(activeStage.pins[0].id);

  const activePin =
    activeStage.pins.find((p) => p.id === selectedPinId) ?? activeStage.pins[0];

  return (
    <div className="rounded-2xl border border-dawn-300 bg-white overflow-hidden shadow-xs">
      {/* Selected Pin Full Detail Banner */}
      <div className="p-4 sm:p-6 bg-dawn-50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-wave-700 tabular-nums">
              {activePin.code}
            </span>
            <span aria-hidden="true" className="text-dawn-400">
              ·
            </span>
            <span className="font-medium text-wave-800">{activePin.spec}</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-dawn-900">
            {activePin.title}
          </h3>
          <p className="text-sm text-dawn-600 leading-relaxed">
            {activePin.detail}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeStage.pins.map((pin) => {
            const selected = pin.id === activePin.id;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedPinId(pin.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors tabular-nums ${
                  selected
                    ? 'bg-wave-700 border-wave-700 text-white'
                    : 'bg-white border-dawn-300 text-dawn-800 hover:border-wave-700'
                }`}
              >
                {pin.code}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
