import {
  CameraPresetId,
  EyeTrackerSceneCopy,
  SceneModeId,
} from '../components/EyeTrackerScene';

export type Language = 'en' | 'nl';
export type PageRoute = 'home' | 'product' | 'about';

export interface SubsystemChapter {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  motionDetail: string;
  imageSrc: string;
  imageAlt: string;
  preset: CameraPresetId;
  mode?: SceneModeId;
  inspectLabel: string;
}

export interface MotionTipItem {
  index: string;
  title: string;
  description: string;
}

export interface TranslationContent {
  nav: {
    home: string;
    product: string;
    about: string;
    menuOpen: string;
    menuClose: string;
    languageLabel: string;
  };
  loader: {
    siteTitle: string;
    siteSubtitle: string;
    sceneTitle: string;
    sceneSubtitle: string;
  };
  scene3d: EyeTrackerSceneCopy;
  home: {
    kicker: string;
    heroTitle: string;
    heroBody: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroEyeLabel: string;
    heroCamera: {
      ariaLabel: string;
      badge: string;
      greetings: string[];
      scrollDownLine: string;
      scrollUpLine: string;
      hoverFocusLine: string;
    };
    marqueeItems: string[];
    pillars: {
      index: string;
      title: string;
      description: string;
    }[];
    opticalField: {
      eyebrow: string;
      title: string;
      description: string;
      hint: string;
    };
    walkthroughEyebrow: string;
    walkthroughTitle: string;
    walkthroughLead: string;
    chapters: SubsystemChapter[];
    tipsEyebrow: string;
    tipsTitle: string;
    tips: MotionTipItem[];
    notifyTitle: string;
    notifyBody: string;
    notifyPlaceholder: string;
    notifySubmit: string;
    notifyError: string;
    notifySuccess: string;
  };
  product: {
    statusMeta: string;
    title: string;
    lead: string;
    heroImageAlt: string;
    kinematicsTitle: string;
    kinematicsBody: string;
    simulatorSubtitle: string;
    simulatorTitle: string;
    simulatorLead: string;
    breakdownStages: {
      index: string;
      eyebrow: string;
      title: string;
      summary: string;
      specs: { label: string; value: string }[];
      motionNote: string;
    }[];
    dofCards: {
      index: string;
      title: string;
      axisLabel: string;
      description: string;
    }[];
    specsTitle: string;
    specs: {
      parameter: string;
      value: string;
      notes: string;
    }[];
    backToDemoCta: string;
    contactStudioCta: string;
    notifyTitle: string;
    notifyBody: string;
    notifyPlaceholder: string;
    notifySubmit: string;
    notifyError: string;
    notifySuccess: string;
  };
  about: {
    meta: string;
    title: string;
    lead: string;
    studioImageAlt: string;
    hqTitle: string;
    hqLead: string;
    hqImageAlt: string;
    teamEyebrow: string;
    teamTitle: string;
    teamLead: string;
    teamMembers: {
      index: string;
      name: string;
      role: string;
      bio: string;
      imageSrc: string;
    }[];
    storyTitle: string;
    storyParagraphs: string[];
    principlesTitle: string;
    principles: {
      index: string;
      title: string;
      description: string;
    }[];
    facts: {
      label: string;
      value: string;
    }[];
    contactTitle: string;
    contactBody: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    validationError: string;
    successMessage: string;
    addressLabel: string;
    addressLines: string[];
    directEmailLabel: string;
    phoneLabel: string;
    registrationLabel: string;
    mapTitle: string;
    mapCta: string;
  };
  footer: {
    tagline: string;
    studioLocation: string;
    rights: string;
  };
}

export const translations: Record<Language, TranslationContent> = {
  en: {
    nav: {
      home: 'Home',
      product: 'Product',
      about: 'About Us',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      languageLabel: 'Language',
    },
    loader: {
      siteTitle: 'WaveloT Optical Calibration',
      siteSubtitle: 'Initializing dual-axis gaze optics and workspace stage...',
      sceneTitle: 'Acquiring 3D Operator & Eye Optics',
      sceneSubtitle: 'Aligning linear rail carriage and corneal pupil targets...',
    },
    scene3d: {
      badge: 'WaveloT.tech · Dual-Axis Rail & Pupil Optics',
      hint: 'Drag inside viewport to orbit freely · Scroll to zoom',
      hideControls: 'Hide Settings',
      showControls: 'Show Settings',
      modeLabel: 'Motion',
      modeCalibration: 'Natural + Cursor',
      modeSweep: 'Auto L↔R + Cursor',
      modeCursor: 'Cursor Lock',
      modeExploded: 'Exploded Optics',
      pauseLabel: 'Pause',
      resumeLabel: 'Play',
      voiceOnLabel: 'Voice On',
      voiceOffLabel: 'Voice Muted',
      beamsLabel: 'Optic Rays',
      cameraLabel: 'Camera View',
      camBehindUser: '01. Behind User',
      camCameraChase: '02. Camera Chase',
      camCameraMacro: '03. Camera Macro',
      camOverhead: '04. Overhead',
      camOperatorFace: '05. Face & Talk',
      camHandsDesk: '06. Hands & Desk',
      activityLabel: 'Workstation Activity',
      activityAuto: 'Auto Flow',
      activityTyping: '10-Finger Type',
      activityMouse: 'Mouse & Scroll',
      activitySpeaking: 'Speak',
      hudShow: 'Show Dock (H)',
      hudHide: 'Hide Dock',
      statusTyping: 'Typing on Keyboard',
      statusMouse: 'Mouse & Scroll',
      statusSpeaking: 'Speaking · Lip-Sync',
      statusReading: 'Reading Monitors',
      storyLabel: 'Character Interaction',
      storyAuto: 'Auto Dialogue',
      storyCurious: 'Ask Camera',
      storyHappy: 'Happy / Laugh',
      storySad: 'Sad / Concerned',
      finishLabel: 'Hardware Finish',
      finishWave: 'Wave Blue',
      finishOrange: 'Signal Orange',
      finishAsh: 'Dawn Ash',
      finishObsidian: 'Obsidian',
      finishTeal: 'Nordic Teal',
      backdropLabel: 'Studio Background',
      backdropDawn: 'Dawn Mist',
      backdropGallery: 'Pure White',
      backdropLab: 'Dark Lab',
      backdropWarm: 'Warm Stone',
      reticleLabel: 'Monitor Pointer',
      reticleOptical: 'Optical Ring',
      reticleCursor: 'Mouse Cursor',
      reticleDot: 'Laser Dot',
      reticlePulse: 'IR Pulse',
      monitorsLabel: 'Live Monitor Feeds',
      monitorAllRandom: 'All Random',
      monitorLeft: 'Left Screen',
      monitorCenter: 'Center Screen',
      monitorRight: 'Right Screen',
      feedWebsite: 'Wikipedia',
      feedWebShowcase: 'Nature Photo',
      feedDialogue: 'Q&A Chat',
      feedCode: 'VS Code',
      feedMath: 'Math',
      feedEyeScan: 'Eye Scan',
      feedVideo: 'Video',
      feedDiagram: 'Schematic',
      feedRandom: 'Random',
      resetView: 'Reset',
      telemetryRail: 'Rail X',
      telemetryAim: 'Gimbal',
      fallbackTitle: '3D Optical Preview',
      fallbackBody: 'WebGL is disabled in this browser environment.',
      touchLockHint: 'Double-click to enter 3D view & orbit · Scroll to move page',
      touchExitLabel: 'Double-click to lock 3D · Scroll Page',
      mobileTouchLockHint: 'Double-tap to explore 3D · Swipe to scroll page',
      mobileExploreExitLabel: 'Free 3D · Auto-locks in 5s · Lock',
      mobileDiscoverTitle: 'Double Tap to Explore',
      mobileDiscoverSubtitle: 'Rotate & inspect 3D',
    },
    home: {
      kicker: 'Rail-Mounted Optical Gaze Hardware · Tilburg, NL',
      heroTitle: 'Dual-axis rail eye tracking built around natural human gaze.',
      heroBody:
        'A motorized Wave Blue camera carriage glides left and right along a precision aluminum rail while its gimbaled lens tracks the pupil across a triple-monitor workspace—eliminating wearable headsets.',
      heroPrimaryCta: 'Explore Full Architecture',
      heroSecondaryCta: 'About Our Studio',
      heroEyeLabel: 'Live 2D Camera Gaze & Greeting',
      heroCamera: {
        ariaLabel:
          'Interactive 2D WaveloT camera looking at you, greeting you, and tracking your cursor and scroll',
        badge: 'WAVELO CAM · ONLINE',
        greetings: [
          'Hello there! Welcome to WaveloT — how are you doing today?',
          'Nice to meet you! My 2D lens follows wherever you point or scroll.',
          'Hope you are having a great day! Scroll down to explore the studio.',
        ],
        scrollDownLine:
          'Scrolling down? I am looking right toward that area with you!',
        scrollUpLine:
          'Welcome back to the top! How is everything looking so far?',
        hoverFocusLine:
          'Right here with you! Move your mouse or scroll and watch me follow.',
      },
      marqueeItems: [
        '2-DOF Linear Rail',
        '±540 mm X-Axis Travel',
        '850 nm Corneal Glint Ring',
        'Sapphire Multi-Element Optic',
        '1,080 mm Triple-Monitor Span',
        'Wave Blue CNC Anodized',
        'Zero Wearable Headgear',
        'Tilburg Optical Engineering',
      ],
      pillars: [
        {
          index: '01.',
          title: 'Lateral Linear Rail (DOF 1)',
          description:
            'The camera carriage translates strictly left and right along the overhead T-slot aluminum rail to stay aligned with the viewer’s gaze path.',
        },
        {
          index: '02.',
          title: 'Precision Pupil Gimbal (DOF 2)',
          description:
            'A compact yaw-and-pitch optical head locks its sapphire lens and infrared emitter ring onto the exact center of the moving pupil.',
        },
        {
          index: '03.',
          title: 'Zoom-Out Workspace Scale',
          description:
            'Scroll out in the 3D scene above to reveal the full seated operator, ergonomic chair, triple displays, and live Wave Blue gaze heatmap.',
        },
      ],
      opticalField: {
        eyebrow: 'Interactive Corneal Vector Field',
        title: 'Responsive infrared reticle lock across the desktop horizon.',
        description:
          'Move your pointer across this sensor grid to preview how the WaveloT.tech optical head weights corneal reflections and dynamically tightens aperture focus around the active gaze coordinate.',
        hint: 'Move cursor or touch across the optical reticle grid',
      },
      walkthroughEyebrow: 'System Breakdown',
      walkthroughTitle: 'Every subsystem working in one synchronized 3D loop.',
      walkthroughLead:
        'Inspect each stage of the WaveloT.tech optical rail architecture below, or jump the interactive 3D viewport directly to any subsystem.',
      chapters: [
        {
          index: '01.',
          eyebrow: 'Anatomical Gaze Target',
          title: 'Realistic Pupil & Corneal Glint Capture',
          description:
            'Instead of abstract target markers, the system locks onto natural ocular geometry—tracking subtle pupil contraction, radial iris displacement, and corneal infrared reflections across wide monitor sweeps.',
          motionDetail:
            'Binocular convergence rotates both eyes smoothly toward active screen coordinates while the sapphire lens maintains constant pupil lock.',
          imageSrc: '/src/assets/images/chapter_iris_gaze.webp',
          imageAlt:
            'Macro optical photograph of a blue human iris and pupil framed behind a Wave Blue sapphire anti-reflective lens.',
          preset: 'behind_user',
          mode: 'calibration',
          inspectLabel: 'Inspect Behind User in 3D',
        },
        {
          index: '02.',
          eyebrow: 'Two-Motion Mechanical Rig',
          title: 'Horizontal Rail Slide & Optical Lens Aim',
          description:
            'Mechanically disciplined to exactly two primary motions: smooth left-to-right carriage travel on four V-groove stainless rollers along the aluminum beam, paired with micro-gimbal lens aiming toward the pupil.',
          motionDetail:
            'Articulated drag-chain links carry power and high-speed optical data cleanly as the Wave Blue anodized carriage traverses the rail.',
          imageSrc: '/src/assets/images/chapter_carriage_assembly.webp',
          imageAlt:
            'Studio flat-lay of the Wave Blue CNC gimbal carriage, stainless V-groove bearings, sapphire dome, and drag chain.',
          preset: 'camera_closeup',
          mode: 'exploded',
          inspectLabel: 'Inspect Camera Macro in 3D',
        },
        {
          index: '03.',
          eyebrow: 'Multi-Monitor Research Desk',
          title: 'Seated Operator & Live Gaze Heatmap Telemetry',
          description:
            'Mounted above three angled displays on a rigid aluminum gantry, the tracker captures unobstructed eye motion across wide multi-screen workstations without intrusive desk clutter or head straps.',
          motionDetail:
            'Switch to Camera Chase view to ride directly behind the moving rail camera and observe the operator’s eyes and head motion from the front.',
          imageSrc: '/src/assets/images/chapter_desk_environment.webp',
          imageAlt:
            'Daylight architectural photo of a pale oak triple-monitor workstation with overhead aluminum rail and Wave Blue optical pod.',
          preset: 'camera_chase',
          mode: 'calibration',
          inspectLabel: 'Follow Camera Chase View',
        },
      ],
      tipsEyebrow: 'Interactive Controls & Motion Tips',
      tipsTitle: 'How to inspect every angle and motion in the 3D viewport.',
      tips: [
        {
          index: '01.',
          title: 'Zoom Out to Reveal the Character',
          description:
            'Use your scroll wheel, pinch gesture, or click “Operator & Desk” in the bottom dock to pull back from the macro eye view and reveal the full seated head, torso, and triple-monitor desk.',
        },
        {
          index: '02.',
          title: 'Steer the Pupil with Your Cursor',
          description:
            'Switch the bottom control dock to “Cursor Steer” and move your pointer across the 3D canvas—watch the eye look toward your cursor while the rail camera slides laterally and re-aims.',
        },
        {
          index: '03.',
          title: 'Open Exploded Optics Layers',
          description:
            'Select “Exploded Optics” to separate the sapphire lens dome, focus collar, IR illuminator ring, and Wave Blue housing cap while tracking continues.',
        },
      ],
      notifyTitle: 'Follow the WaveloT.tech hardware release',
      notifyBody:
        'Leave your email to receive the complete engineering dossier, SDK documentation, and early-access batch dates.',
      notifyPlaceholder: 'name@company.com',
      notifySubmit: 'Notify Me',
      notifyError: 'Please enter a valid email address.',
      notifySuccess:
        'Thank you. You will receive a single update when the full release dossier opens.',
    },
    product: {
      statusMeta: 'Hardware Architecture · Dual-Axis Rail Eye Tracker',
      title: 'Precision linear-rail eye tracking for multi-monitor workstations.',
      lead: 'WaveloT.tech combines a rigid overhead T-slot aluminum gantry with a two-degree-of-freedom Wave Blue camera carriage—delivering stable pupil tracking across triple-display desks.',
      heroImageAlt:
        'Wave Blue anodized eye-tracking camera carriage on a brushed aluminum linear rail above three desktop monitors.',
      kinematicsTitle: 'Two Mechanical Degrees of Freedom',
      kinematicsBody:
        'Instead of relying on static wide-angle cameras that lose resolution at screen edges, our carriage physically follows lateral eye displacement along the rail and aims a narrow-field telephoto optic directly at the pupil.',
      simulatorSubtitle: 'Scroll-Driven 3D Engineering Breakdown',
      simulatorTitle: 'Inspect every layer, axis, and scan angle as you scroll.',
      simulatorLead:
        'Scroll through each stage—or click any chapter card—to animate the 3D rail assembly, separate internal optical layers, and inspect exact sweep geometry.',
      breakdownStages: [
        {
          index: '01',
          eyebrow: 'System Overview · Central Ocular Lock',
          title: 'Seated Operator, Overhead Rail & Triple-Monitor Horizon',
          summary:
            'Built around a fixed real-world eye center in front of three monitors, the Signal Orange WAVELO carriage slides smoothly along the 1,080 mm overhead beam—continuously aiming its gimbaled lens down at the operator’s pupils without headgear.',
          specs: [
            { label: 'Rail Span', value: '1,080 mm' },
            { label: 'Eye Target', value: 'Fixed Center' },
            { label: 'Displays', value: '3× Desktop' },
          ],
          motionNote:
            'Observe how the white ocular gaze rays project from both eyeballs to the screen cursor while the overhead camera tracks around the eye center.',
        },
        {
          index: '02',
          eyebrow: 'DOF-1 & DOF-2 · Mechanical Rail & Gimbal',
          title: 'Lateral V-Roller Traverse & Calibrated Protractor Sweep',
          summary:
            'Dual stainless V-groove shafts, timing belt, and rear articulating drag chain carry the orange saddle ±540 mm horizontally while top-mounted yaw (±32°) and pitch (−22°) axes keep the camera barrel perpendicular to the pupil.',
          specs: [
            { label: 'Lateral Travel', value: '±540 mm' },
            { label: 'Yaw / Pitch', value: '±32° / −22°' },
            { label: 'Backlash', value: '< 0.03 mm' },
          ],
          motionNote:
            'Laser protractor arcs illuminate real-time yaw and pitch gimbal envelopes as the carriage sweeps left and right.',
        },
        {
          index: '03',
          eyebrow: 'Internal Camera Optics · Exploded Stack',
          title: 'Top Cover Lift, Sapphire Dome, 850 nm Ring & CMOS Die',
          summary:
            'Inside the matte-black rectangular housing, the gunmetal upper lid lifts above the copper driver PCB while five precision layers separate forward: sapphire dome, threaded barrel, 12-emitter 850 nm IR ring, glass doublet, and global-shutter NIR sensor.',
          specs: [
            { label: 'Front Optic', value: 'Sapphire AR' },
            { label: 'IR Array', value: '12× 850 nm' },
            { label: 'Sensor', value: '90 Hz CMOS' },
          ],
          motionNote:
            'Scrolling to Stage 03 lifts the top camera cover and expands all five internal optical and CMOS wafer elements.',
        },
        {
          index: '04',
          eyebrow: 'Ocular Anatomy & PCCR Vector Scan · Exploded Eye',
          title: 'Cornea, Fibrous Iris, Spectral Bands & Red/Green/Blue Vector',
          summary:
            'The scene zooms directly into the character’s right eye socket as ocular layers separate cleanly: posterior retina/fovea cup, multi-color 850/940 nm spectral rings, amber fibrous iris, and PCCR crosshairs showing Red Pupil Center (P), Green Corneal Glint (CR), and Blue P–CR gaze vector.',
          specs: [
            { label: 'Pupil Center', value: 'Red Crosshair' },
            { label: 'Corneal Glint', value: 'Green 850 nm' },
            { label: 'Vector Delta', value: 'Blue V = CR − P' },
          ],
          motionNote:
            'See how separating Pupil Center (red) from Corneal Reflection (green) produces the invariant blue gaze vector at 0.42° accuracy.',
        },
        {
          index: '05',
          eyebrow: 'Head Yaw + Orbital Socket Eye Coupling',
          title: 'Synchronized Neck Rotation & Intraocular Saccade Tracking',
          summary:
            'Viewed from a clean anatomical profile angle, slight natural head yaw (±22°) combines seamlessly with rapid eyeball rotation inside the orbital sockets—while the overhead WAVELO camera continuously locks onto the shifting pupil coordinates.',
          specs: [
            { label: 'Head Yaw', value: '±22° Natural' },
            { label: 'Eye Saccade', value: '±35° Socket' },
            { label: 'IR Cone', value: 'Continuous Lock' },
          ],
          motionNote:
            'Watch head orientation and independent intraocular rotation feed simultaneous 850 nm Purkinje tracking and monitor gaze rays.',
        },
        {
          index: '06',
          eyebrow: 'Desktop Cursor Homography · Multi-Screen Target',
          title: 'Real-Time Gaze Coordinates Projected Across Three Displays',
          summary:
            'From over the operator’s shoulder, follow binocular white/cyan sightlines projecting onto the red/green cursor reticle moving smoothly across Left, Center, and Right workstation monitors at 11.1 ms end-to-end latency.',
          specs: [
            { label: 'Covered Width', value: '5,760 px Span' },
            { label: 'Latency', value: '11.1 ms' },
            { label: 'Wearable Gear', value: 'None Required' },
          ],
          motionNote:
            'Use Auto Sweep or click Left / Center / Right below to direct the character’s gaze cursor and overhead rail camera live.',
        },
      ],
      dofCards: [
        {
          index: '01.',
          title: 'Linear Rail Carriage Translation',
          axisLabel: 'Axis X · ±540 mm Travel',
          description:
            'Precision belt-driven Wave Blue saddle gliding on four stainless V-groove bearings along the horizontal aluminum extrusion beam.',
        },
        {
          index: '02.',
          title: 'Gimbaled Pupil Aim & Micro-Focus',
          axisLabel: 'Pan / Pitch · Optical Lock',
          description:
            'Compact dual-axis gimbal fork keeps the infrared illuminator ring and sapphire lens centered perpendicularly on the moving pupil.',
        },
      ],
      specsTitle: 'Preliminary Optical & Mechanical Envelope',
      specs: [
        {
          parameter: 'Rail Travel Envelope',
          value: '1,080 mm',
          notes: 'Horizontal T-slot linear rail spanning up to three 27" monitors',
        },
        {
          parameter: 'Camera Motions',
          value: '2-DOF',
          notes: 'Lateral X-rail slide + precision gimbaled pupil-lock lens aim',
        },
        {
          parameter: 'Illumination Ring',
          value: '850 nm IR',
          notes: '12 recessed micro-emitters producing crisp corneal glint tracking',
        },
        {
          parameter: 'Primary Finish',
          value: 'Wave Blue / Dawn Ash',
          notes: 'Matte CNC anodized aluminum carriage & Dawn Ash ceramic accents',
        },
      ],
      backToDemoCta: 'Explore Interactive 3D on Home',
      contactStudioCta: 'Contact Our Team',
      notifyTitle: 'Request early-access hardware specifications',
      notifyBody:
        'Enter your email address to receive the complete datasheet, SDK API reference, and pre-order allocation schedule.',
      notifyPlaceholder: 'you@organization.com',
      notifySubmit: 'Notify Me',
      notifyError: 'Please enter a valid email address.',
      notifySuccess:
        'Recorded. We will notify you once the full technical datasheet is published.',
    },
    about: {
      meta: 'Our Studio · Tilburg, Netherlands · Eye-Tracking & Optics',
      title: 'Calm instruments for studying human attention.',
      lead: 'Waveiot.tech B.V. is an independent hardware and optics company based in Tilburg, the Netherlands. We design precision eye-tracking tools that belong naturally on modern desks.',
      studioImageAlt:
        'Designers reviewing Wave Blue and Dawn Ash material samples inside our daylight-filled studio.',
      hqTitle: 'Our Headquarters in Tilburg',
      hqLead:
        'Optical assembly, NIR sensor calibration, and industrial aluminum machining take place inside our daylight studio campus in Tilburg, the Netherlands.',
      hqImageAlt:
        'Modern glass and brushed aluminum headquarters building of Waveiot.tech B.V. in Tilburg, Netherlands.',
      teamEyebrow: 'Leadership & Engineering',
      teamTitle: 'Four specialists guiding optical research and hardware craft.',
      teamLead:
        'Select any specialist panel to inspect their optical research focus and role inside our Tilburg laboratory.',
      teamMembers: [
        {
          index: '01.',
          name: 'Hendrik van der Meer',
          role: 'Chief Executive Officer & Optical Architect',
          bio: 'Leads non-wearable infrared eye-tracking geometry and long-baseline multi-monitor calibration research.',
          imageSrc: '/src/assets/images/team_member_1.webp',
        },
        {
          index: '02.',
          name: 'Dr. Sofie Verhoeven',
          role: 'Head of Computer Vision & Corneal Modeling',
          bio: 'Designs sub-millimeter Purkinje glint extraction pipelines and low-latency pupil homography solvers.',
          imageSrc: '/src/assets/images/team_member_2.webp',
        },
        {
          index: '03.',
          name: 'Pieter de Groot',
          role: 'Principal Mechatronics & Rail Engineer',
          bio: 'Engineered the whisper-quiet 2-DOF linear aluminum gantry, V-groove bearings, and micro-gimbal actuator.',
          imageSrc: '/src/assets/images/team_member_3.webp',
        },
        {
          index: '04.',
          name: 'Anouk Lindeman',
          role: 'Director of Hardware Product & Studio Operations',
          bio: 'Oversees industrial finish tolerances, laboratory partnerships across Europe, and ISO-grade batch assembly.',
          imageSrc: '/src/assets/images/team_member_4.webp',
        },
      ],
      storyTitle: 'Why we build eye trackers',
      storyParagraphs: [
        'Traditional gaze-tracking hardware often looks clinical and intrusive—covered in glossy plastic, bright indicator LEDs, and bulky mounts that change how people naturally behave in front of a screen.',
        'We started WaveloT.tech to craft eye-tracking equipment with architectural restraint. By pairing precision infrared optics with matte Wave Blue aluminum and Dawn Ash ceramic, our instruments remain quiet in the room while capturing clean, reliable gaze data.',
      ],
      principlesTitle: 'Studio Principles',
      principles: [
        {
          index: '01.',
          title: 'Unobtrusive Presence',
          description:
            'Subjects and users behave most naturally when the hardware disappears into their workspace.',
        },
        {
          index: '02.',
          title: 'Transparent Optics',
          description:
            'Clean calibration pipelines and verifiable gaze coordinates without opaque black-box filtering.',
        },
        {
          index: '03.',
          title: 'Long-Term Serviceability',
          description:
            'Modular optical assemblies built with durable European fasteners so labs can rely on them for years.',
        },
      ],
      facts: [
        { label: 'Company Base', value: 'Tilburg, NL' },
        { label: 'Focus Area', value: 'Rail Eye Tracking' },
        { label: 'KvK Registration', value: '82284148' },
      ],
      contactTitle: 'Get in touch',
      contactBody:
        'For research pilot inquiries, accessibility partnerships, or early hardware demos, send us a direct note.',
      nameLabel: 'Name',
      namePlaceholder: 'Your full name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@company.nl',
      messageLabel: 'Message',
      messagePlaceholder:
        'Tell us briefly about your eye-tracking use case...',
      submitLabel: 'Send Message',
      validationError:
        'Please complete your name, a valid email address, and a short message.',
      successMessage:
        'Thank you for writing. Our studio team will reply within two business days.',
      addressLabel: 'Post Address',
      addressLines: [
        'Waveiot.tech B.V.',
        'Renkumlaan 117',
        '5035 EC, Tilburg',
        'Netherlands, Europe',
      ],
      directEmailLabel: 'Email',
      phoneLabel: 'Phone',
      registrationLabel: 'KvK & BTW',
      mapTitle: 'Location · Google Maps',
      mapCta: 'Open in Google Maps',
    },
    footer: {
      tagline:
        'Precision rail-mounted eye-tracking hardware in Wave Blue and Dawn Ash.',
      studioLocation: 'Tilburg, The Netherlands',
      rights: 'Waveiot.tech B.V. All rights reserved.',
    },
  },
  nl: {
    nav: {
      home: 'Home',
      product: 'Product',
      about: 'Over ons',
      menuOpen: 'Menu openen',
      menuClose: 'Menu sluiten',
      languageLabel: 'Taal',
    },
    loader: {
      siteTitle: 'WaveloT Optische Kalibratie',
      siteSubtitle: 'Initialiseren van dual-axis blikoptiek en werkplek...',
      sceneTitle: '3D Gebruiker & Oogoptiek Laden',
      sceneSubtitle: 'Uitlijnen van railwagen en cornea-richtpunten...',
    },
    scene3d: {
      badge: 'WaveloT.tech · Dual-Axis Rail & Pupiloptiek',
      hint: 'Sleep in het venster om te draaien · Scroll om te zoomen',
      hideControls: 'Verberg instellingen',
      showControls: 'Toon instellingen',
      modeLabel: 'Beweging',
      modeCalibration: 'Natuurlijk + Cursor',
      modeSweep: 'Auto L↔R + Cursor',
      modeCursor: 'Cursor-lock',
      modeExploded: 'Opengewerkt',
      pauseLabel: 'Pauze',
      resumeLabel: 'Start',
      voiceOnLabel: 'Stem Aan',
      voiceOffLabel: 'Stem Uit',
      beamsLabel: 'Optiekstralen',
      cameraLabel: 'Camerastandpunt',
      camBehindUser: '01. Achter gebruiker',
      camCameraChase: '02. Achter camera',
      camCameraMacro: '03. Macro camera',
      camOverhead: '04. Bovenaanzicht',
      camOperatorFace: '05. Gezicht & Gesprek',
      camHandsDesk: '06. Handen & Bureau',
      activityLabel: 'Werkplek-activiteit',
      activityAuto: 'Automatisch',
      activityTyping: '10-Vinger Typen',
      activityMouse: 'Muis & Scroll',
      activitySpeaking: 'Spreken',
      hudShow: 'Toon paneel (H)',
      hudHide: 'Verberg paneel',
      statusTyping: 'Typen op toetsenbord',
      statusMouse: 'Muis & Scrollen',
      statusSpeaking: 'Spreken · Lip-sync',
      statusReading: 'Schermen lezen',
      storyLabel: 'Karakter-interactie',
      storyAuto: 'Auto Dialoog',
      storyCurious: 'Vraag Camera',
      storyHappy: 'Blij / Lachen',
      storySad: 'Bezorgd / Verdrietig',
      finishLabel: 'Behuizing',
      finishWave: 'Golfblauw',
      finishOrange: 'Signaal Oranje',
      finishAsh: 'Licht As',
      finishObsidian: 'Obsidiaan',
      finishTeal: 'Noords Groen',
      backdropLabel: 'Achtergrondkleur',
      backdropDawn: 'Ochtendnevel',
      backdropGallery: 'Zuiver Wit',
      backdropLab: 'Donker Lab',
      backdropWarm: 'Zacht Steen',
      reticleLabel: 'Scherm-aanwijzer',
      reticleOptical: 'Optiek-ring',
      reticleCursor: 'Muiscursor',
      reticleDot: 'Laserpunt',
      reticlePulse: 'IR-puls',
      monitorsLabel: 'Live Schermbeelden',
      monitorAllRandom: 'Alles Willekeurig',
      monitorLeft: 'Linker Scherm',
      monitorCenter: 'Middelste Scherm',
      monitorRight: 'Rechter Scherm',
      feedWebsite: 'Wikipedia',
      feedWebShowcase: 'Natuurfoto',
      feedDialogue: 'Vraag & Antwoord',
      feedCode: 'VS Code',
      feedMath: 'Wiskunde',
      feedEyeScan: 'Oogscan',
      feedVideo: 'Video',
      feedDiagram: 'Schema',
      feedRandom: 'Willekeurig',
      resetView: 'Herstel',
      telemetryRail: 'Rail X',
      telemetryAim: 'Gimbal',
      fallbackTitle: '3D Optische Weergave',
      fallbackBody: 'WebGL is uitgeschakeld in deze browseromgeving.',
      touchLockHint: 'Dubbelklik om 3D te draaien & zoomen · Scroll om te bladeren',
      touchExitLabel: 'Dubbelklik om 3D te vergrendelen · Scroll',
      mobileTouchLockHint: 'Dubbeltik om 3D te verkennen · Veeg om te scrollen',
      mobileExploreExitLabel: '3D Vrij · Vergrendelt na 5s · Sluit',
      mobileDiscoverTitle: 'Double Tap to Explore',
      mobileDiscoverSubtitle: 'Draai & bekijk in 3D',
    },
    home: {
      kicker: 'Rail-gemonteerde Eye-Tracking Hardware · Tilburg, NL',
      heroTitle:
        'Dual-axis rail eye-tracking rondom de natuurlijke menselijke blik.',
      heroBody:
        'Een gemotoriseerde Golfblauwe camerawagen schuift over een aluminium lineaire rail terwijl de cardanische lens scherp op de bewegende pupil gericht blijft boven een drie-schermen werkplek.',
      heroPrimaryCta: 'Bekijk volledige architectuur',
      heroSecondaryCta: 'Over onze studio',
      heroEyeLabel: 'Live 2D Camera & Begroeting',
      heroCamera: {
        ariaLabel:
          'Interactieve 2D WaveloT-camera die je aankijkt, begroet en je cursor en scrollbeweging volgt',
        badge: 'WAVELO CAM · ACTIEF',
        greetings: [
          'Hallo! Welkom bij WaveloT — hoe gaat het vandaag met je?',
          'Leuk je te ontmoeten! Mijn 2D-lens kijkt mee waar je wijst of scrolt.',
          'Ik hoop dat je een fijne dag hebt! Scroll gerust omlaag om te kijken.',
        ],
        scrollDownLine:
          'Scroll je omlaag? Ik kijk meteen met je mee naar dat gedeelte!',
        scrollUpLine:
          'Weer terug bovenaan! Welkom terug — bevalt alles tot nu toe?',
        hoverFocusLine:
          'Ik kijk recht naar je! Beweeg je muis of scroll en zie hoe ik volg.',
      },
      marqueeItems: [
        '2-DOF Lineaire Rail',
        '±540 mm X-as Bereik',
        '850 nm Cornea IR-ring',
        'Saffier Multi-Optiek',
        '1.080 mm Drie-Schermen',
        'Golfblauw CNC Aluminium',
        'Zonder Hoofdbeugel',
        'Tilburg Optische Studio',
      ],
      pillars: [
        {
          index: '01.',
          title: 'Lineaire Railverplaatsing (DOF 1)',
          description:
            'De camerawagen beweegt uitsluitend links en rechts over de T-slot aluminium rail mee met het horizontale kijkpad.',
        },
        {
          index: '02.',
          title: 'Nauwkeurige Pupil-gimbal (DOF 2)',
          description:
            'Een compacte pan/tilt camerakop richt de saffierlens en IR-ring voortdurend exact op het middelpunt van de pupil.',
        },
        {
          index: '03.',
          title: 'Uitzoomen naar Werkplekschaal',
          description:
            'Zoom uit in het 3D-model om het zittende hoofd en de schouders van de gebruiker voor de drie schermen zichtbaar te maken.',
        },
      ],
      opticalField: {
        eyebrow: 'Interactief Cornea-vectorveld',
        title: 'Responsieve infrarood-richting over het volledige bureaubereik.',
        description:
          'Beweeg je cursor over dit optische raster om te ervaren hoe het WaveloT.tech systeem reflecties op het hoornvlies weegt en de lensfocus dynamisch aanscherpt rondom de actieve blikrichting.',
        hint: 'Beweeg cursor of vinger over het optische raster',
      },
      walkthroughEyebrow: 'Systeemopbouw',
      walkthroughTitle:
        'Elk subsysteem synchroon in één interactief 3D-ontwerp.',
      walkthroughLead:
        'Verken hieronder elk onderdeel van het WaveloT.tech railsysteem of richt het 3D-aanzicht direct op het gekozen subsysteem.',
      chapters: [
        {
          index: '01.',
          eyebrow: 'Anatomisch Richtpunt',
          title: 'Realistische Pupil- & Cornea-registratie',
          description:
            'In plaats van abstracte symbolen volgt het systeem de echte ooggeometrie—inclusief pupilreactie, vezelige irisstructuur en infrarode reflecties over het gehele blikveld.',
          motionDetail:
            'Binoculaire convergentie draait beide ogen vloeiend mee met de kijkrichting terwijl de lens op de pupil gefocust blijft.',
          imageSrc: '/src/assets/images/chapter_iris_gaze.webp',
          imageAlt:
            'Macrofoto van een blauw oog achter een Golfblauwe saffierlens met infrarode reflectiering.',
          preset: 'behind_user',
          mode: 'calibration',
          inspectLabel: 'Bekijk achter gebruiker in 3D',
        },
        {
          index: '02.',
          eyebrow: 'Twee-assig Mechanisme',
          title: 'Horizontale Railbeweging & Lensuitlijning',
          description:
            'Mechanisch opgebouwd rond twee zuivere bewegingen: zijdelingse verplaatsing over vier stalen geleiderollen op de rail en nauwkeurige gimbal-uitlijning richting pupil.',
          motionDetail:
            'Een flexibele kabelrups voert voeding en optische data geruisloos mee terwijl de Golfblauwe wagen over de rail beweegt.',
          imageSrc: '/src/assets/images/chapter_carriage_assembly.webp',
          imageAlt:
            'Studio-overzicht van de Golfblauwe CNC camerawagen, stalen lagers, saffierlens en kabelrups.',
          preset: 'camera_closeup',
          mode: 'exploded',
          inspectLabel: 'Bekijk Macro Camera in 3D',
        },
        {
          index: '03.',
          eyebrow: 'Onderzoekswerkplek',
          title: 'Zittende Gebruiker & Live Blik-heatmap',
          description:
            'Gemonteerd boven drie gebogen monitoren op een stevig aluminium portaal meet de tracker zonder bril of hoofdband de volledige scherminteractie.',
          motionDetail:
            'Kies Achter Camera om mee te bewegen met de railcamera en de ogen van de gebruiker frontaal te volgen.',
          imageSrc: '/src/assets/images/chapter_desk_environment.webp',
          imageAlt:
            'Architecturale daglichtfoto van een eiken werkplek met drie schermen en Golfblauwe railcamera.',
          preset: 'camera_chase',
          mode: 'calibration',
          inspectLabel: 'Volg Camera Chase-weergave',
        },
      ],
      tipsEyebrow: 'Bediening & Bewegingstips',
      tipsTitle: 'Zo verken je elke hoek en beweging in de 3D-weergave.',
      tips: [
        {
          index: '01.',
          title: 'Zoom uit om de gebruiker te zien',
          description:
            'Scroll uit of klik op “Werkplek” in de onderste balk om vanuit het close-up oogbeeld het zittende karakter voor de drie schermen te tonen.',
        },
        {
          index: '02.',
          title: 'Stuur de blik met je cursor',
          description:
            'Kies “Volg cursor” en beweeg je muis door het 3D-venster; de railcamera schuift direct mee naar links of rechts terwijl de lens op de pupil richt.',
        },
        {
          index: '03.',
          title: 'Bekijk opengewerkte lenslagen',
          description:
            'Activeer “Opengewerkt” om de saffierlens, focuskraag, IR-ring en behuizing tijdens het volgen van de pupil te scheiden.',
        },
      ],
      notifyTitle: 'Volg de WaveloT.tech hardware-lancering',
      notifyBody:
        'Laat je e-mailadres achter voor het volledige technische dossier, SDK-documentatie en vroege testkits.',
      notifyPlaceholder: 'naam@bedrijf.nl',
      notifySubmit: 'Houd mij op de hoogte',
      notifyError: 'Vul een geldig e-mailadres in.',
      notifySuccess:
        'Bedankt. Je ontvangt één bericht zodra het technische dossier gereed is.',
    },
    product: {
      statusMeta: 'Hardware-architectuur · Dual-Axis Rail Eye Tracker',
      title: 'Nauwkeurige lineaire rail eye-tracking voor meerdere schermen.',
      lead: 'WaveloT.tech combineert een stijf aluminium T-slot portaal met een Golfblauwe twee-assige camerawagen voor stabiele pupiltracking boven drie monitoren.',
      heroImageAlt:
        'Golfblauwe geanodiseerde eye-tracking camerawagen op een aluminium rail boven drie monitoren.',
      kinematicsTitle: 'Twee mechanische vrijheidsgraden',
      kinematicsBody:
        'In plaats van vaste groothoekcamera’s schuift onze wagen horizontaal mee over de rail en richt een smalle telelens rechtstreeks op de pupil.',
      simulatorSubtitle: 'Scroll-gedreven 3D-techniekuitleg',
      simulatorTitle: 'Verken elke laag, as en scanhoek terwijl je scrolt.',
      simulatorLead:
        'Scroll langs elk hoofdstuk—of klik op een kaart—om het 3D-railsysteem te bewegen, interne optiek te openen en exacte scanhoeken te bekijken.',
      breakdownStages: [
        {
          index: '01',
          eyebrow: 'Systeemoverzicht · Oogcentrum Lock',
          title: 'Zittende Gebruiker, Railportaal & Drie Monitoren',
          summary:
            'Gebouwd rond een vast oogpunt voor drie monitoren schuift de signaaloranje WAVELO-wagen vloeiend over de 1.080 mm rail en richt de gimbal continu op de pupillen zonder enige bril of hoofdband.',
          specs: [
            { label: 'Railbereik', value: '1.080 mm' },
            { label: 'Oogdoel', value: 'Vast Centrum' },
            { label: 'Schermen', value: '3× Bureau' },
          ],
          motionNote:
            'Volg hoe witte kijkstralen van beide pupillen op de schermcursor vallen terwijl de camera rond het oogpunt beweegt.',
        },
        {
          index: '02',
          eyebrow: 'DOF-1 & DOF-2 · Mechanische Rail & Gimbal',
          title: 'Zijdelingse V-Groefslag & Laser-Gradenbogen',
          summary:
            'RVS-geleideassen, tandriem en flexibele kabelrups sturen de oranje slede ±540 mm horizontaal terwijl de bovenliggende pan- (±32°) en tilt-assen (−22°) de lens loodrecht gericht houden.',
          specs: [
            { label: 'Zijdelingse Slag', value: '±540 mm' },
            { label: 'Pan / Tilt', value: '±32° / −22°' },
            { label: 'Speling', value: '< 0,03 mm' },
          ],
          motionNote:
            'Gradenbogen tonen realtime het actieve draai- en kantelbereik tijdens elke railbeweging.',
        },
        {
          index: '03',
          eyebrow: 'Interne Camera-Optiek · Opengewerkt',
          title: 'Topkap Open, Saffierlens, 850 nm Ring & CMOS-Chip',
          summary:
            'De metalen bovenklep opent boven de koperen driverprint terwijl vijf precisielagen naar voren schuiven: saffierkoepel, schroefdraadvat, 12-punts IR-ring, glazen doublet en NIR global-shutter sensor.',
          specs: [
            { label: 'Frontoptiek', value: 'Saffier AR' },
            { label: 'IR-array', value: '12× 850 nm' },
            { label: 'Sensor', value: '90 Hz CMOS' },
          ],
          motionNote:
            'Bij Stap 03 opent de camerabehuizing zich en ontvouwen alle interne lenzen en sensordelen zich langs de optische as.',
        },
        {
          index: '04',
          eyebrow: 'Ooganatomie & PCCR Vectorscan · Opengewerkt Oog',
          title: 'Cornea, Vezel-Iris, Spectraalringen & Rood/Groen/Blauwe Vector',
          summary:
            'De camera zoomt in op de oogkas terwijl ooglagen zich openen: netvlies-fovea kom, meerkleurige 850/940 nm spectrumringen, amber-iris en de PCCR-kruisen met Rood Pupilcentrum (P), Groene Glans (CR) en Blauwe Blikvector.',
          specs: [
            { label: 'Pupilcentrum', value: 'Rood Kruis' },
            { label: 'Corneaglans', value: 'Groen 850 nm' },
            { label: 'Vectorverschil', value: 'Blauw V = CR − P' },
          ],
          motionNote:
            'Bekijk hoe het verschil tussen het rode pupilmiddelpunt en de groene corneareflectie de zuivere blikrichting oplevert.',
        },
        {
          index: '05',
          eyebrow: 'Hoofddraaiing + Oogbolkoppeling',
          title: 'Synchrone Nekrotatie & Saccadische Oogbeweging',
          summary:
            'Vanaf het zijprofiel zie je hoe lichte hoofdbeweging (±22°) samenwerkt met snelle oogbeweging in de oogkassen, terwijl de bovenliggende camera feilloos op de pupil blijft gefocust.',
          specs: [
            { label: 'Hoofddraai', value: '±22° Natuurlijk' },
            { label: 'Oogrotatie', value: '±35° Oogkas' },
            { label: 'IR-bundel', value: 'Continu Lock' },
          ],
          motionNote:
            'Observeer hoe hoofdpositie en onafhankelijke oogbeweging gelijktijdig door de IR-camera worden gevolgd.',
        },
        {
          index: '06',
          eyebrow: 'Bureaublad Cursor-Homografie · Schermprojectie',
          title: 'Realtime Blikcoördinaten op Drie Schermen',
          summary:
            'Volg over de schouder van de gebruiker hoe beide oogstralen samenkomen op de bewegende rood-groene cursor over het linker-, midden- en rechterscherm met 11,1 ms vertraging.',
          specs: [
            { label: 'Werkbreedte', value: '5.760 px' },
            { label: 'Vertraging', value: '11,1 ms' },
            { label: 'Hoofdbeugel', value: 'Niet Nodig' },
          ],
          motionNote:
            'Kies Auto Sweep of klik op Links, Midden of Rechts hieronder om de blikcursor en railcamera live aan te sturen.',
        },
      ],
      dofCards: [
        {
          index: '01.',
          title: 'Lineaire Railverplaatsing',
          axisLabel: 'X-as · ±540 mm Bereik',
          description:
            'Riemaangedreven Golfblauwe wagen op vier stalen V-groef lagers langs de horizontale aluminium rail.',
        },
        {
          index: '02.',
          title: 'Gimbal Pupil-richting & Focus',
          axisLabel: 'Pan / Tilt · Optische Lock',
          description:
            'Compacte twee-assige gimbal houdt de IR-ring en saffierlens loodrecht gericht op het middelpunt van de bewegende pupil.',
        },
      ],
      specsTitle: 'Voorlopige optische & mechanische specificaties',
      specs: [
        {
          parameter: 'Railbereik',
          value: '1.080 mm',
          notes: 'Horizontale T-slot rail boven maximaal drie 27"-monitoren',
        },
        {
          parameter: 'Camerabewegingen',
          value: '2-DOF',
          notes: 'Zijdelingse X-rail schuifbeweging + gimbaled pupil-lensrichting',
        },
        {
          parameter: 'IR-verlichting',
          value: '850 nm IR',
          notes: '12 micro-emitters voor scherpe corneareflex-tracking',
        },
        {
          parameter: 'Afwerking',
          value: 'Golfblauw / Licht As',
          notes: 'Mat geanodiseerd CNC-aluminium en Licht As keramiek',
        },
      ],
      backToDemoCta: 'Bekijk Interactieve 3D op Home',
      contactStudioCta: 'Neem contact op',
      notifyTitle: 'Vraag technische specificaties aan',
      notifyBody:
        'Vul je e-mailadres in om de volledige datasheet, SDK-API en voorverkoopplanning te ontvangen.',
      notifyPlaceholder: 'jij@organisatie.nl',
      notifySubmit: 'Houd mij op de hoogte',
      notifyError: 'Vul een geldig e-mailadres in.',
      notifySuccess:
        'Genoteerd. We informeren je zodra de technische datasheet online staat.',
    },
    about: {
      meta: 'Onze Studio · Tilburg, Nederland · Eye-Tracking & Optiek',
      title: 'Rustige instrumenten om menselijke aandacht te meten.',
      lead: 'Waveiot.tech B.V. is een onafhankelijk hardware- en optiekbedrijf in Tilburg, Nederland. Wij ontwerpen nauwkeurige eye-tracking apparatuur die vanzelfsprekend past op moderne werkplekken.',
      studioImageAlt:
        'Ontwerpers bekijken Golfblauwe en Licht As materiaalstalen in onze studio.',
      hqTitle: 'Ons Hoofdkantoor in Tilburg',
      hqLead:
        'Optische assemblage, NIR-sensorkalibratie en CNC-aluminiumbewerking vinden plaats op onze moderne campus in Tilburg.',
      hqImageAlt:
        'Modern glazen en aluminium hoofdkantoor van Waveiot.tech B.V. in Tilburg, Nederland.',
      teamEyebrow: 'Directie & Optische Engineering',
      teamTitle: 'Vier specialisten achter ons hardware- en optiekonderzoek.',
      teamLead:
        'Selecteer een paneel om het onderzoeksprofiel en vakgebied binnen ons laboratorium in Tilburg te bekijken.',
      teamMembers: [
        {
          index: '01.',
          name: 'Hendrik van der Meer',
          role: 'CEO & Optisch Systeemarchitect',
          bio: 'Leidt de ontwikkeling van niet-draagbare infrarood oogoptiek en kalibratie voor brede werkplekken.',
          imageSrc: '/src/assets/images/team_member_1.webp',
        },
        {
          index: '02.',
          name: 'Dr. Sofie Verhoeven',
          role: 'Hoofd Computer Vision & Cornea-modellering',
          bio: 'Ontwerpt sub-millimeter Purkinje-glint algoritmen en snelle pupil-homografie pijplijnen.',
          imageSrc: '/src/assets/images/team_member_2.webp',
        },
        {
          index: '03.',
          name: 'Pieter de Groot',
          role: 'Hoofd Mechatronica & Railmechaniek',
          bio: 'Ontwierp het fluisterstille 2-DOF aluminium railportaal en de snelle micro-gimbal aansturing.',
          imageSrc: '/src/assets/images/team_member_3.webp',
        },
        {
          index: '04.',
          name: 'Anouk Lindeman',
          role: 'Directeur Hardwareproduct & Studio',
          bio: 'Beheert industriële materiaaltoleranties, Europese onderzoeksrelaties en hoogwaardige serieproductie.',
          imageSrc: '/src/assets/images/team_member_4.webp',
        },
      ],
      storyTitle: 'Waarom we eye-trackers bouwen',
      storyParagraphs: [
        'Traditionele oogvolgsystemen ogen vaak klinisch en opdringerig—met glanzend plastic, felle lampjes en grote houders die het natuurlijke kijkgedrag voor een scherm beïnvloeden.',
        'We zijn WaveloT.tech begonnen om eye-tracking instrumenten te maken met architecturale terughoudendheid. Door precieze infraroodoptiek te combineren met mat Golfblauw aluminium en Licht As keramiek blijft het apparaat onopvallend terwijl het betrouwbare data vastlegt.',
      ],
      principlesTitle: 'Studioprincipes',
      principles: [
        {
          index: '01.',
          title: 'Onopvallende aanwezigheid',
          description:
            'Deelnemers en gebruikers kijken het meest natuurlijk wanneer hardware wegvalt in de werkomgeving.',
        },
        {
          index: '02.',
          title: 'Transparante optiek',
          description:
            'Heldere kalibratiepijplijnen en verifieerbare blikcoördinaten zonder verborgen black-box filtering.',
        },
        {
          index: '03.',
          title: 'Duurzaam onderhoudbaar',
          description:
            'Modulaire optische componenten met standaard Europese bevestigingen voor jarenlang betrouwbaar gebruik.',
        },
      ],
      facts: [
        { label: 'Vestiging', value: 'Tilburg, NL' },
        { label: 'Specialisatie', value: 'Rail Eye-Tracking' },
        { label: 'KvK-nummer', value: '82284148' },
      ],
      contactTitle: 'Neem contact op',
      contactBody:
        'Voor onderzoeksprojecten, toegankelijkheidspartnerschappen of een vroege hardware-demonstratie kun je ons rechtstreeks schrijven.',
      nameLabel: 'Naam',
      namePlaceholder: 'Je volledige naam',
      emailLabel: 'E-mailadres',
      emailPlaceholder: 'jij@bedrijf.nl',
      messageLabel: 'Bericht',
      messagePlaceholder:
        'Vertel kort iets over jouw toepassing voor eye-tracking...',
      submitLabel: 'Verstuur bericht',
      validationError:
        'Vul je naam, een geldig e-mailadres en een kort bericht in.',
      successMessage:
        'Bedankt voor je bericht. Ons team reageert binnen twee werkdagen.',
      addressLabel: 'Postadres',
      addressLines: [
        'Waveiot.tech B.V.',
        'Renkumlaan 117',
        '5035 EC, Tilburg',
        'Netherlands, Europe',
      ],
      directEmailLabel: 'E-mailadres',
      phoneLabel: 'Telefoon',
      registrationLabel: 'KvK & BTW',
      mapTitle: 'Locatie · Google Maps',
      mapCta: 'Open in Google Maps',
    },
    footer: {
      tagline:
        'Nauwkeurige rail-gemonteerde eye-tracking hardware in Golfblauw en Licht As.',
      studioLocation: 'Tilburg, Nederland',
      rights: 'Waveiot.tech B.V. Alle rechten voorbehouden.',
    },
  },
};
