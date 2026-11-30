/**
 * Dynamic Project Registry — Youssef Salem Portfolio
 * Add a new object to PORTFOLIO_PROJECTS to render a new card + full case study automatically.
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: 'hasanaty',
    index: '01',
    name: 'Hasanaty',
    nativeName: 'حسناتي',
    category: ['mobile'],
    categoryLabel: 'Cross-Platform Mobile App',
    status: {
      label: 'Live on Google Play & App Store',
      tone: 'live',
    },
    tagline: 'Offline-first Islamic worship companion, Holy Quran reader & daily analytics dashboard.',
    summary:
      'An Arabic-first cross-platform Flutter application engineered for daily spiritual consistency — combining Fard & Sunnah prayer tracking, daily analytics, Adhan notifications, a complete Quran & Azkar library, GPS Qibla compass, and independent typography accessibility controls.',
    previewType: 'phone',
    accentColor: '#38BDF8',
    technologies: [
      'Flutter',
      'Dart',
      'BLoC / Cubit',
      'Sqflite',
      'Local Notifications',
      'GPS & Compass',
    ],
    links: [
      {
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.elsewedy.hasanaty',
        type: 'primary',
        icon: 'play',
      },
      {
        label: 'App Store',
        url: 'https://apps.apple.com/eg/app/%D8%AD%D8%B3%D9%86%D8%A7%D8%AA%D9%8A/id6814148864',
        type: 'secondary',
        icon: 'apple',
      },
      {
        label: 'Official Website',
        url: 'https://elsewedyindustries.co/hasanaty/',
        type: 'ghost',
        icon: 'external',
      },
    ],
    screenshots: [
      {
        src: 'assets/images/hasanaty/screen-06.jpeg',
        caption: 'Home Dashboard — Daily Ayah, Next Prayer Countdown & Quick Shortcuts',
      },
      {
        src: 'assets/images/hasanaty/screen-01.jpeg',
        caption: 'Prayers & Sunnah Tracker — Weekly Streak Rings & Scheduled Times',
      },
      {
        src: 'assets/images/hasanaty/screen-04.jpeg',
        caption: 'Progress Dashboard — Fard, Sunnah, Daily Quran Wird & Tasbih Metrics',
      },
      {
        src: 'assets/images/hasanaty/screen-02.jpeg',
        caption: 'Holy Quran Index — Daily Reading Goal & Resume-Where-You-Left-Off',
      },
      {
        src: 'assets/images/hasanaty/screen-05.jpeg',
        caption: 'Quran Mushaf Reader — Dark Mode Reading View with Custom Typography',
      },
      {
        src: 'assets/images/hasanaty/screen-03.jpeg',
        caption: 'Complete Azkar Library — Weekly Completion Tracker & Custom Zikr Builder',
      },
      {
        src: 'assets/images/hasanaty/screen-08.jpeg',
        caption: 'Live Qibla Compass — Real-Time Sensor Heading & Distance to Makkah',
      },
      {
        src: 'assets/images/hasanaty/screen-07.jpeg',
        caption: 'Accessibility Settings — Independent Global & Quran Font Scaling',
      },
    ],
    caseStudy: {
      overview:
        'Hasanaty is a production cross-platform mobile application published on both Google Play and the Apple App Store. Designed in Arabic with a calm dark-first interface, it brings prayer tracking, Quran reading, Azkar, Adhan alerts, and Qibla direction into a fast offline-first experience.',
      problemAndSolution: {
        problem:
          'Users often split their daily worship routines across multiple separate apps for prayer schedules, Quran reading, Azkar counters, and Qibla direction — often dealing with cluttered interfaces or rigid font sizes that hinder comfortable reading.',
        solution:
          'Engineered a unified offline-first Flutter experience backed by Sqflite that consolidates daily prayer/Sunnah check-ins, progress analytics, Quran & Azkar reading, Adhan notifications, and independent app-wide vs. Quran font size scaling.',
      },
      features: [
        'Daily Fard & Sunnah prayer checklist with weekly streak visualization and Adhan alerts.',
        'Dedicated analytics dashboard aggregating prayers, Sunnahs, daily Quran Wird pages, Azkar, and Tasbih counts.',
        'Built-in Holy Quran reader with Surah browsing, daily goal tracking, and instant reading resumption.',
        'Complete Azkar categories with interactive counter and ability to add custom Zikr entries.',
        'Real-time GPS Qibla compass showing bearing angle, device heading, and distance to Makkah.',
        'Independent accessibility controls for global app font scaling and Mushaf reader customization.',
      ],
      architecture:
        'Built with Flutter and Dart using BLoC / Cubit for predictable state transitions across navigation tabs, daily tracking, and dynamic theme/font preferences. Persists user progress, custom Azkar, and reading bookmarks locally via Sqflite for instant offline responsiveness.',
      contribution:
        'End-to-end Flutter architecture, UI/UX implementation, Cubit state management, Sqflite local persistence layer, notification scheduling, accessibility font-scaling engine, and cross-platform release preparation for Google Play and Apple App Store.',
    },
  },
  {
    id: 'sehetna',
    index: '02',
    name: 'Sehetna',
    nativeName: 'صحتنا — Client',
    category: ['mobile', 'ecosystem'],
    categoryLabel: 'Two-Sided Healthcare • Patient App',
    status: {
      label: 'Launching on Google Play',
      tone: 'launching',
    },
    logo: 'assets/images/sehetna/client-logo.png',
    logoLightBg: true,
    tagline: 'Real-time on-demand home healthcare booking for doctors, nurses, therapists & labs.',
    summary:
      'Connects patients directly with home-visit medical providers — including specialty doctors, nursing care, speech therapists, radiology centers, and medical analysis labs — powered by real-time Firestore request matching and prescription uploads.',
    previewType: 'phone',
    accentColor: '#3B82F6',
    technologies: [
      'Flutter',
      'Dart',
      'BLoC / Cubit',
      'Cloud Firestore Real-Time',
      'Firebase Storage',
      'Image Upload',
    ],
    links: [],
    screenshots: [
      {
        src: 'assets/images/sehetna/appointment-screen.png',
        caption: 'Appointments Hub — Upcoming Doctor Visits, Lab Results & Nursing Schedule',
      },
      {
        src: 'assets/images/sehetna/specialties-information.png',
        caption: 'Specialty Details — Transparent Upfront Home Visit Pricing (EGP)',
      },
      {
        src: 'assets/images/sehetna/waiting-request.png',
        caption: 'Real-Time Matching — Live Firestore Radar While Connecting to a Provider',
      },
      {
        src: 'assets/images/sehetna/specialties-information-2.png',
        caption: 'Confirmed Request — Assigned Doctor Details, ETA, Fees & Direct Call',
      },
      {
        src: 'assets/images/sehetna/view-details-page.png',
        caption: 'Appointment Details — Feedback, Ratings, Complaints & Booking Actions',
      },
      {
        src: 'assets/images/sehetna/onboarding1.png',
        caption: 'Patient Onboarding — Home Medical Care & Post-Surgery Support',
      },
    ],
    caseStudy: {
      overview:
        'Sehetna is the patient-facing Flutter application of a real-time two-sided home healthcare platform. It enables households to summon doctors, nurses, speech therapists, radiology labs, or medical analysis labs directly to their home without waiting rooms.',
      problemAndSolution: {
        problem:
          'Coordinating home medical visits or home sample collection from diagnostic labs traditionally requires manual phone calls, opaque pricing, and slow back-and-forth when sharing medical prescriptions.',
        solution:
          'Built a real-time request pipeline over Cloud Firestore where patients see upfront visit pricing for standard specialties, upload prescription photos directly for lab/radiology requests, track live provider matching, and review full visit history and ratings.',
      },
      features: [
        'On-demand home booking for doctors across specialties, nurses, speech therapists, radiology labs, and analysis labs.',
        'Real-time Firestore request dispatching with live waiting state until a nearby provider accepts.',
        'Prescription photo attachment flow tailored for radiology and medical analysis lab requests.',
        'Transparent upfront pricing for medical visits, paired with dynamic lab quoting upon acceptance.',
        'Complete visit history, doctor ETA & direct calling, provider ratings, feedback, and complaints.',
      ],
      architecture:
        'Structured in Flutter using BLoC / Cubit streams listening to Cloud Firestore documents for instantaneous booking state transitions (Pending → Matched → Ongoing → Completed), combined with image upload handling for prescriptions.',
      contribution:
        'Designed and built the Flutter client application, real-time Firestore listener architecture with Cubit, prescription upload workflow, appointment lifecycle UI, and Google Play release preparation.',
    },
  },
  {
    id: 'sehetna-provider',
    index: '03',
    name: 'Sehetna Provider',
    nativeName: 'صحتنا — Provider',
    category: ['mobile', 'ecosystem'],
    categoryLabel: 'Two-Sided Healthcare • Provider App',
    status: {
      label: 'Launching on Google Play',
      tone: 'launching',
    },
    logo: 'assets/images/sehetna-provider/provider-logo.png',
    logoLightBg: false,
    tagline: 'Companion real-time operations app for doctors, nurses, radiology & analysis labs.',
    summary:
      'The supply-side companion powering Sehetna. Enables doctors, nurses, and diagnostic labs to go online for incoming real-time requests, inspect attached patient prescriptions, submit custom lab quotes, and track visits, revenue, and patient reviews.',
    previewType: 'phone',
    accentColor: '#10B981',
    technologies: [
      'Flutter',
      'Dart',
      'BLoC / Cubit',
      'Cloud Firestore Real-Time',
      'Two-Sided Sync',
      'Analytics Dashboard',
    ],
    links: [],
    screenshots: [
      {
        src: 'assets/images/sehetna-provider/home-screen.png',
        caption: 'Provider Dashboard — Live Request Count, Monthly Revenue & Ongoing Visits',
      },
      {
        src: 'assets/images/sehetna-provider/my-complains.png',
        caption: 'Patient Feedbacks — Chronological Ratings & Verified Patient Reviews',
      },
      {
        src: 'assets/images/sehetna-provider/profile-screen-2.png',
        caption: 'Provider Profile — Account Security, Analytics, Feedbacks & Support',
      },
      {
        src: 'assets/images/sehetna-provider/splash-screen-2.png',
        caption: 'Provider Brand Identity — Dedicated Emerald Visual System',
      },
    ],
    caseStudy: {
      overview:
        'Sehetna Provider is the companion Flutter application engineered for healthcare professionals and diagnostic labs operating on the Sehetna platform. It synchronizes directly with the Sehetna client app in real time via Cloud Firestore.',
      problemAndSolution: {
        problem:
          'Home-visit providers and labs need an immediate way to toggle availability, evaluate incoming requests (especially reading handwritten/printed prescriptions before quoting lab tests), and monitor earnings and patient satisfaction.',
        solution:
          'Engineered a dedicated provider app with real-time request streams, prescription preview + dynamic lab price quoting on acceptance, ongoing visit location tracking, revenue analytics, and feedback management.',
      },
      features: [
        'Availability control to receive real-time incoming patient home-visit requests.',
        'Lab-specific workflow: inspect uploaded patient prescription images and enter a custom price quote upon acceptance.',
        'Dashboard summarizing total requests, monthly revenue trends (EGP), and active ongoing home visits with location access.',
        'Patient feedback and star-rating feed alongside complaints and profile management.',
      ],
      architecture:
        'Shares the Cloud Firestore real-time schema with Sehetna Client while maintaining a cleanly separated Flutter codebase and emerald design identity, orchestrated via Cubit state controllers.',
      contribution:
        'Built the provider-side Flutter application, real-time incoming request listeners, dynamic lab quoting flow, revenue/request stats dashboard, and Google Play launch readiness.',
    },
  },
  {
    id: 'hasanaty-web',
    index: '04',
    name: 'Hasanaty Web Portal',
    nativeName: 'App Launch Site',
    category: ['web'],
    categoryLabel: 'Web Distribution & Compliance Portal',
    status: {
      label: 'Live Production Website',
      tone: 'live',
    },
    tagline: 'Official web presence & store-compliance portal supporting Google Play & App Store publishing.',
    summary:
      'Built and launched the companion website for Hasanaty to support Google Play & Apple App Store publishing workflows, host required store compliance pages, and route Android & iOS visitors directly to official store downloads.',
    previewType: 'web',
    liveDomain: 'elsewedyindustries.co/hasanaty',
    accentColor: '#A78BFA',
    technologies: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'Responsive Web',
      'Store Publishing Compliance',
    ],
    links: [
      {
        label: 'Visit Live Website',
        url: 'https://elsewedyindustries.co/hasanaty/',
        type: 'primary',
        icon: 'external',
      },
      {
        label: 'Google Play Listing',
        url: 'https://play.google.com/store/apps/details?id=com.elsewedy.hasanaty',
        type: 'ghost',
        icon: 'play',
      },
    ],
    screenshots: [
      {
        src: 'assets/images/hasanaty/screen-06.jpeg',
        caption: 'Featured App Preview — Hasanaty Home Screen (Mobile App)',
      },
      {
        src: 'assets/images/hasanaty/screen-08.jpeg',
        caption: 'Featured App Preview — Live Qibla Compass (Mobile App)',
      },
    ],
    caseStudy: {
      overview:
        'A clean, lightweight companion web portal created specifically to accompany the Hasanaty mobile application through Google Play and Apple App Store verification, distribution, and user onboarding.',
      problemAndSolution: {
        problem:
          'Publishing production apps on Google Play and the App Store requires a reliable public web presence for app verification, store links, and user-facing policy documentation.',
        solution:
          'Created and deployed a focused, responsive product landing portal hosted at elsewedyindustries.co/hasanaty that presents the app clearly and links directly to official store pages.',
      },
      features: [
        'Clean product showcase introducing Hasanaty across desktop and mobile browsers.',
        'Direct store routing for Android (Google Play) and iOS (Apple App Store).',
        'Supports mobile store publishing verification and compliance requirements.',
      ],
      architecture:
        'Lightweight, zero-bloat static responsive web implementation engineered for fast load speed and straightforward maintenance.',
      contribution:
        'Designed, coded, and published the web portal alongside the mobile app release workflow.',
    },
  },
];
