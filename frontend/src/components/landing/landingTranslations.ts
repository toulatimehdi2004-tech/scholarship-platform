import type { Lang } from "@/lib/i18n";

export interface TrackerSampleUni {
  key: "zhejiang" | "tsinghua" | "fudan";
  tabLabel: string;
  code: string;
  color: string;
  name: string;
  program: string;
  statusLabel: string;
  statusTone: "amber" | "green" | "purple";
  currentStepIndex: number; // 0..5
  completedUpTo: number; // steps strictly < completedUpTo are done (green)
  steps: string[];
  updates: { day: string; text: string }[];
  docs: { name: string; status: string; tone: "green" | "amber" }[];
}

export interface LandingCopy {
  noticeText: string;
  noticeCta: string;
  nav: {
    why: string;
    how: string;
    offer: string;
    plans: string;
    calendar: string;
    login: string;
    signup: string;
    dashboard: string;
  };
  hero: {
    pill: string;
    h1: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    bullets: [string, string, string];
    trackerHeader: string;
    updatesLabel: string;
    docsLabel: string;
  };
  trackerSamples: TrackerSampleUni[];
  marqueeHeading: string;
  stats: [
    { value: number; suffix: string; label: string },
    { value: number; suffix: string; label: string },
    { value: number; suffix: string; label: string }
  ];
  why: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cards: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string }
    ];
    tableTitle: string;
    colFeature: string;
    colUs: string;
    colAgency: string;
    rows: { feature: string; us: string; agency: string }[];
    footnote: string;
  };
  how: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: [
      { tag: string; title: string; desc: string },
      { tag: string; title: string; desc: string },
      { tag: string; title: string; desc: string }
    ];
  };
  calendar: {
    eyebrow: string;
    title: string;
    subtitle: string;
    phases: { window: string; title: string; desc: string; badge: string; active?: boolean }[];
  };
  offer: {
    eyebrow: string;
    title: string;
    subtitle: string;
    guestHint: string;
    cards: [
      { key: string; title: string; desc: string; href: string },
      { key: string; title: string; desc: string; href: string },
      { key: string; title: string; desc: string; href: string },
      { key: string; title: string; desc: string; href: string }
    ];
  };
  sides: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cards: [
      { tag: string; title: string; desc: string; cta: string; role: "student" },
      { tag: string; title: string; desc: string; cta: string; role: "provider" },
      { tag: string; title: string; desc: string; cta: string; role: "university" }
    ];
  };
  stories: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cta: string;
    secondaryCta: string;
  };
  plans: {
    eyebrow: string;
    title: string;
    subtitle: string;
    student: {
      name: string;
      price: string;
      period: string;
      subtitle: string;
      features: { text: string; included: boolean }[];
      cta: string;
    };
    premium: {
      ribbon: string;
      name: string;
      price: string;
      period: string;
      subtitle: string;
      features: { text: string; included: boolean }[];
      cta: string;
    };
    trust: [
      { tag: string; text: string },
      { tag: string; text: string },
      { tag: string; text: string }
    ];
  };
  faq: {
    title: string;
    subtitle: string;
    items: { q: string; a: string }[];
  };
  finalCta: {
    title: string;
    subtitle: string;
    cta: string;
  };
  footer: {
    tagline: string;
    colPlatform: string;
    colLegal: string;
    colOfficial: string;
    platformLinks: { label: string; href: string }[];
    legalLinks: { label: string; href: string }[];
    officialLinks: { label: string; href: string }[];
    copyright: string;
  };
  gateModal: {
    eyebrow: string;
    defaultTitle: string;
    uniTitlePrefix: string;
    desc: string;
    signupBtn: string;
    loginBtn: string;
    note: string;
  };
  whatsappLabel: string;
}

export const LANDING_COPY: Record<Lang, LandingCopy> = {
  en: {
    noticeText: "2027 Chinese Government Scholarship (CSC) & University cycle is open — direct official portals linked.",
    noticeCta: "See intake dates →",
    nav: {
      why: "Why us",
      how: "How it works",
      offer: "What we offer",
      plans: "Plans",
      calendar: "Intake calendar",
      login: "Log in",
      signup: "Sign up",
      dashboard: "Dashboard",
    },
    hero: {
      pill: "2027 INTAKE · APPLICATIONS OPEN",
      h1: "See every step of your scholarship application.",
      subtitle:
        "Pick 3 universities. Your advisor prepares, translates and submits your file — and you watch it move in your tracker, with a date on every update.",
      ctaPrimary: "Create your free account",
      ctaSecondary: "Plans from $99",
      bullets: [
        "A named advisor, reachable on WhatsApp",
        "Nothing submitted without your approval",
        "Official source linked on every scholarship",
      ],
      trackerHeader: "MY 3 CHOICES · SAMPLE — CLICK A TAB",
      updatesLabel: "UPDATES FROM YOUR ADVISOR",
      docsLabel: "DOCUMENTS",
    },
    trackerSamples: [
      {
        key: "zhejiang",
        tabLabel: "Zhejiang",
        code: "ZJU",
        color: "#2b6cb0",
        name: "Zhejiang University",
        program: "CSC Master's · Computer Science",
        statusLabel: "IN PROGRESS · 3 / 6",
        statusTone: "amber",
        completedUpTo: 2,
        currentStepIndex: 2,
        steps: ["Choices received", "File review", "Translation", "Study plan", "Submitted", "Visa"],
        updates: [
          {
            day: "DAY 6",
            text: "Your diploma and transcripts are with the sworn translator. Ready in 5 days.",
          },
          {
            day: "DAY 2",
            text: "File reviewed. Your GPA meets the program requirement.",
          },
        ],
        docs: [
          { name: "Passport", status: "SENT", tone: "green" },
          { name: "Apostilled diploma", status: "SENT", tone: "green" },
          { name: "Medical form", status: "NEEDED", tone: "amber" },
        ],
      },
      {
        key: "tsinghua",
        tabLabel: "Tsinghua",
        code: "THU",
        color: "#6d3b9e",
        name: "Tsinghua University",
        program: "CSC Master's · Artificial Intelligence",
        statusLabel: "SUBMITTED · 5 / 6",
        statusTone: "green",
        completedUpTo: 4,
        currentStepIndex: 4,
        steps: ["Choices received", "File review", "Translation", "Study plan", "Submitted", "Visa"],
        updates: [
          {
            day: "DAY 14",
            text: "Application submitted on Tsinghua portal & CSC Type B. Receipt PDF uploaded.",
          },
          {
            day: "DAY 9",
            text: "Study plan approved by you and finalized with supervisor research keywords.",
          },
        ],
        docs: [
          { name: "Passport", status: "SENT", tone: "green" },
          { name: "Sworn transcripts", status: "SENT", tone: "green" },
          { name: "Study plan & CV", status: "SENT", tone: "green" },
        ],
      },
      {
        key: "fudan",
        tabLabel: "Fudan",
        code: "FDU",
        color: "#1e4fa3",
        name: "Fudan University",
        program: "Shanghai Gov. Scholarship · Data Science",
        statusLabel: "STUDY PLAN · 4 / 6",
        statusTone: "purple",
        completedUpTo: 3,
        currentStepIndex: 3,
        steps: ["Choices received", "File review", "Translation", "Study plan", "Submitted", "Visa"],
        updates: [
          {
            day: "DAY 10",
            text: "Study plan draft v2 is ready in your Writing Studio for your final sign-off.",
          },
          {
            day: "DAY 5",
            text: "Sworn Chinese translations verified with red seal and attached to your vault.",
          },
        ],
        docs: [
          { name: "Passport", status: "SENT", tone: "green" },
          { name: "Sworn translation", status: "SENT", tone: "green" },
          { name: "2 reference letters", status: "NEEDED", tone: "amber" },
        ],
      },
    ],
    marqueeHeading: "Scholarships from 102 universities across China",
    stats: [
      { value: 585, suffix: "+", label: "scholarships with official links" },
      { value: 102, suffix: "+", label: "Chinese universities" },
      { value: 7, suffix: "+", label: "documents the AI helps you write" },
    ],
    why: {
      eyebrow: "WHY SCHOLARCHINA",
      title: "Built so you never have to guess where your file is.",
      subtitle:
        "Most students lose months chasing vague messages from middlemen. We give you clear pricing, direct official sources, and live visibility from day one.",
      cards: [
        {
          title: "Clear price",
          desc: "Two transparent plans published upfront — $99 self-guided or $499 done-with-advisor. Zero surprise commissions or secret university kickbacks.",
        },
        {
          title: "Everything visible",
          desc: "Every document, sworn translation, submission receipt, and advisor note is timestamped inside your personal tracker.",
        },
        {
          title: "Your choice",
          desc: "You pick your own 3 target universities from 102 accredited campuses. Nothing is ever sent without your written sign-off.",
        },
      ],
      tableTitle: "ScholarChina vs a traditional agency",
      colFeature: "What matters",
      colUs: "ScholarChina",
      colAgency: "Traditional agency",
      rows: [
        {
          feature: "Access & communication",
          us: "100% online workspace + named advisor on WhatsApp",
          agency: "Office visits, generic hotlines, slow callbacks",
        },
        {
          feature: "Pricing transparency",
          us: "Public flat plans ($99 or $499) — zero hidden fees",
          agency: "Opaque quotes ($1,500–$4,000+) & extra add-on charges",
        },
        {
          feature: "University selection",
          us: "You freely pick 3 universities based on real eligibility",
          agency: "Pushed toward partner schools that pay commissions",
        },
        {
          feature: "Application tracking",
          us: "Live 6-step tracker with dated advisor updates",
          agency: "“We’ll message you when there is news”",
        },
        {
          feature: "Translations & files",
          us: "Every document & receipt stored in your own vault",
          agency: "No copies of what was translated or uploaded",
        },
        {
          feature: "Official scholarship sources",
          us: "Direct CSC & university portal links on every listing",
          agency: "Screenshots and verbal promises with no source link",
        },
        {
          feature: "Approval & accountability",
          us: "Nothing submitted without your approval + written terms",
          agency: "Portal logins withheld; unclear refund rules",
        },
      ],
      footnote:
        "* Government application fees (if a university charges one), notarization, medical exam, and embassy visa fees are paid directly to official authorities — never marked up by ScholarChina.",
    },
    how: {
      eyebrow: "HOW IT WORKS",
      title: "From free account to admission notice in three clear steps.",
      subtitle: "No guesswork, no scattered PDFs — every step lives in one calm workspace.",
      steps: [
        {
          tag: "STEP 01",
          title: "Create your account & pick 3 universities",
          desc: "Enter your GPA, degree level, and major. Browse 585+ scholarships with official links and shortlist your top 3 Chinese universities.",
        },
        {
          tag: "STEP 02",
          title: "Prepare, translate & approve your file",
          desc: "Use our AI Writing Studio for your study plan, CV, and professor emails — or let your Premium advisor coordinate sworn translations and file review.",
        },
        {
          tag: "STEP 03",
          title: "Track submission, admission & visa",
          desc: "Approve your final dossier before submission. Follow every dated milestone from CSC portal receipt to JW202 form and X1 student visa.",
        },
      ],
    },
    calendar: {
      eyebrow: "2027 INTAKE CALENDAR",
      title: "Key dates for the 2027 China scholarship cycle.",
      subtitle: "Chinese universities open early and close strict portals in UTC+8 (Beijing Time). Plan ahead with clear milestones.",
      phases: [
        {
          window: "OCT – DEC 2026",
          title: "Shortlist & Professor Outreach",
          desc: "Select 3 universities, draft your Study Plan, and request Pre-Admission letters from supervisors.",
          badge: "NOW OPEN",
          active: true,
        },
        {
          window: "JAN – MAR 2027",
          title: "CSC & University Deadlines",
          desc: "Submit CSC Type A/B and direct university scholarship portals before strict Beijing-time cutoffs.",
          badge: "PEAK WINDOW",
        },
        {
          window: "APR – JUN 2027",
          title: "Interviews & Admission Notices",
          desc: "Attend online academic interviews and receive your official Admission Notice + JW201/JW202 form.",
          badge: "RESULTS",
        },
        {
          window: "JUL – SEP 2027",
          title: "X1 Visa & Campus Arrival",
          desc: "Complete your Foreigner Physical Exam, apply for your X1 student visa, and fly to China.",
          badge: "DEPARTURE",
        },
      ],
    },
    offer: {
      eyebrow: "WHAT WE OFFER",
      title: "Everything in one account.",
      subtitle: "Every tool a serious scholarship applicant needs — built into a single dashboard.",
      guestHint: "Sign up free to unlock",
      cards: [
        {
          key: "search",
          title: "Search, check and compare",
          desc: "Filter 585+ CSC, provincial, and university scholarships by GPA, language, zero-fee status, and real out-of-pocket cost.",
          href: "/scholarships",
        },
        {
          key: "studio",
          title: "Writing studio with AI",
          desc: "Generate structured Study Plans, SOPs, CVs, and polite professor acceptance-letter emails with optional Chinese cover summaries.",
          href: "/professor-email",
        },
        {
          key: "news",
          title: "News from universities",
          desc: "Stay ahead of 2027 admissions calls, CSCA exam updates, and dual Embassy vs. University deadline countdowns.",
          href: "/universities",
        },
        {
          key: "services",
          title: "Verified services",
          desc: "Coordinate sworn red-seal translations, Hague Apostille checklists, visa preparation, and airport pickup in China.",
          href: "/services",
        },
      ],
    },
    sides: {
      eyebrow: "ECOSYSTEM",
      title: "One platform, three sides.",
      subtitle: "Built primarily for international applicants, with dedicated workspaces for trusted partners.",
      cards: [
        {
          tag: "STUDENT",
          title: "Apply with total clarity",
          desc: "Browse 585+ scholarships, check eligibility, draft application documents, and track every university deadline in real time.",
          cta: "Join as student →",
          role: "student",
        },
        {
          tag: "SERVICE PROVIDER",
          title: "Deliver verified student services",
          desc: "Sworn translators, notarization specialists, and China arrival coordinators supporting students with transparent timelines.",
          cta: "Join as provider →",
          role: "provider",
        },
        {
          tag: "UNIVERSITY",
          title: "Reach prepared applicants",
          desc: "Publish official 2027 scholarship calls, link direct admission portals, and connect with qualified international candidates.",
          cta: "Join as university →",
          role: "university",
        },
      ],
    },
    stories: {
      eyebrow: "STUDENT OUTCOMES",
      title: "Your success story could be the first one here.",
      subtitle:
        "We’re onboarding the 2027 China scholarship cohort now. Start your free account, explore real past applicant GPAs and interview questions, and build a standout file.",
      cta: "Start free →",
      secondaryCta: "Explore applicant insights",
    },
    plans: {
      eyebrow: "TRANSPARENT PLANS",
      title: "Simple pricing. No hidden agency margins.",
      subtitle: "Start free to explore scholarships, then upgrade only if you want full tools or hands-on advisor execution.",
      student: {
        name: "Student Plan",
        price: "$99",
        period: "one-time · 2027 cycle",
        subtitle: "For independent students applying themselves with full tools & verified sources.",
        features: [
          { text: "Full access to 585+ scholarships & 102 university guides", included: true },
          { text: "AI Writing Studio (Study Plan, SOP, CV, Professor emails)", included: true },
          { text: "Document Vault with 6-month expiry & deadline alerts", included: true },
          { text: "Step-by-step country legalization checklists & blank forms", included: true },
          { text: "Dedicated WhatsApp advisor preparing & submitting 3 files", included: false },
        ],
        cta: "Start with Student Plan",
      },
      premium: {
        ribbon: "Most complete",
        name: "Premium Plan",
        price: "$499",
        period: "one-time · 3 universities",
        subtitle: "Done-with-you application management from shortlist to X1 visa guidance.",
        features: [
          { text: "Everything in Student Plan included", included: true },
          { text: "Named personal advisor reachable directly on WhatsApp", included: true },
          { text: "End-to-end preparation & submission for 3 target universities", included: true },
          { text: "Sworn translation coordination & live 6-step tracker updates", included: true },
          { text: "Final approval before every submission + clear written guarantee", included: true },
        ],
        cta: "Choose Premium Plan",
      },
      trust: [
        {
          tag: "PRIVACY",
          text: "Your passport, transcripts, and portal credentials stay encrypted in your account — never sold or shared with brokers.",
        },
        {
          tag: "CLEAR PRICES",
          text: "What you see here is what you pay. Official university or embassy fees go straight to the institution.",
        },
        {
          tag: "HONESTY",
          text: "We show real competition levels, GPA benchmarks, and out-of-pocket costs — never fake 100% promises.",
        },
      ],
    },
    faq: {
      title: "Questions",
      subtitle: "Straight answers before you create your account.",
      items: [
        {
          q: "Are Chinese Government (CSC) scholarships really free to apply for?",
          a: "The CSC portal itself charges zero application fee. Some individual universities charge a standard registration fee (typically 400–800 RMB), while many partner universities charge 0 RMB. ScholarChina clearly marks every zero-fee scholarship and links the official portal directly.",
        },
        {
          q: "What is the difference between the $99 Student Plan and the $499 Premium Plan?",
          a: "The $99 Student Plan gives you complete self-apply software: all 585+ scholarships, AI Writing Studio, Document Vault expiry alerts, and legalization checklists. The $499 Premium Plan pairs you with a named human advisor on WhatsApp who reviews, coordinates translations for, and submits your applications to 3 universities with your approval at every step.",
        },
        {
          q: "Can I see everything before my application is submitted?",
          a: "Yes — always. Every translated document, Study Plan draft, and application form is uploaded to your live tracker with a date stamp. Nothing is ever submitted to a university or CSC portal without your explicit approval.",
        },
        {
          q: "How do guarantees and refunds work?",
          a: "We never make dishonest claims about controlling university admissions committees. Instead, we guarantee on-time, compliant preparation and submission for all 3 chosen universities under written service terms — and if we fail to deliver our part of the process, you are covered by our transparent refund policy.",
        },
      ],
    },
    finalCta: {
      title: "Open your free account",
      subtitle: "Explore 102 Chinese universities, check your eligibility in 2 minutes, and see your scholarship roadmap clearly.",
      cta: "Start free",
    },
    footer: {
      tagline: "Your scholarship in China, without the stress. Clear prices, direct official sources, and live tracking for every application.",
      colPlatform: "Platform",
      colLegal: "Legal",
      colOfficial: "Official sources",
      platformLinks: [
        { label: "Why us", href: "#why" },
        { label: "How it works", href: "#how" },
        { label: "What we offer", href: "#offer" },
        { label: "Plans", href: "#plans-land" },
        { label: "Intake calendar", href: "#calendar" },
      ],
      legalLinks: [
        { label: "Privacy policy", href: "#plans-land" },
        { label: "Terms & transparent pricing", href: "#plans-land" },
        { label: "Anti-agent commitment", href: "#why" },
      ],
      officialLinks: [
        { label: "CSC Official Portal (Campus China)", href: "https://studyinchina.csc.edu.cn/" },
        { label: "Chinese Visa Application Center", href: "https://www.visaforchina.cn/" },
        { label: "Ministry of Education (PRC)", href: "http://en.moe.gov.cn/" },
      ],
      copyright: "© 2026 ScholarChina. All rights reserved.",
    },
    gateModal: {
      eyebrow: "FREE ACCOUNT REQUIRED",
      defaultTitle: "Sign up free to unlock this workspace",
      uniTitlePrefix: "Explore scholarships at",
      desc: "Create your free ScholarChina account in 30 seconds to view verified scholarship quotas, official portal links, and your personal eligibility score.",
      signupBtn: "Create free account",
      loginBtn: "I already have an account",
      note: "No credit card required to browse and check eligibility.",
    },
    whatsappLabel: "Chat with an advisor on WhatsApp",
  },

  fr: {
    noticeText: "Le cycle 2027 des bourses du gouvernement chinois (CSC) et universitaires est ouvert — liens officiels directs inclus.",
    noticeCta: "Voir le calendrier →",
    nav: {
      why: "Pourquoi nous",
      how: "Comment ça marche",
      offer: "Ce qu'on offre",
      plans: "Tarifs",
      calendar: "Calendrier",
      login: "Connexion",
      signup: "S'inscrire",
      dashboard: "Mon espace",
    },
    hero: {
      pill: "RENTRÉE 2027 · CANDIDATURES OUVERTES",
      h1: "Suivez chaque étape de votre demande de bourse.",
      subtitle:
        "Choisissez 3 universités. Votre conseiller prépare, traduit et dépose votre dossier — et vous le voyez avancer en direct dans votre tracker, avec une date sur chaque mise à jour.",
      ctaPrimary: "Créer mon compte gratuit",
      ctaSecondary: "Offres dès 99 $",
      bullets: [
        "Un conseiller nommé, joignable sur WhatsApp",
        "Rien n'est soumis sans votre validation",
        "Source officielle liée sur chaque bourse",
      ],
      trackerHeader: "MES 3 CHOIX · APERÇU — CLIQUEZ UN ONGLET",
      updatesLabel: "MISES À JOUR DU CONSEILLER",
      docsLabel: "DOCUMENTS",
    },
    trackerSamples: [
      {
        key: "zhejiang",
        tabLabel: "Zhejiang",
        code: "ZJU",
        color: "#2b6cb0",
        name: "Zhejiang University",
        program: "Master CSC · Informatique",
        statusLabel: "EN COURS · 3 / 6",
        statusTone: "amber",
        completedUpTo: 2,
        currentStepIndex: 2,
        steps: ["Choix reçus", "Audit dossier", "Traduction", "Plan d'études", "Soumis", "Visa"],
        updates: [
          {
            day: "JOUR 6",
            text: "Votre diplôme et vos relevés sont chez le traducteur assermenté. Prêts sous 5 jours.",
          },
          {
            day: "JOUR 2",
            text: "Dossier vérifié. Votre moyenne répond aux critères du programme.",
          },
        ],
        docs: [
          { name: "Passeport", status: "ENVOYÉ", tone: "green" },
          { name: "Diplôme apostillé", status: "ENVOYÉ", tone: "green" },
          { name: "Formulaire médical", status: "REQUIS", tone: "amber" },
        ],
      },
      {
        key: "tsinghua",
        tabLabel: "Tsinghua",
        code: "THU",
        color: "#6d3b9e",
        name: "Tsinghua University",
        program: "Master CSC · Intelligence Artificielle",
        statusLabel: "SOUMIS · 5 / 6",
        statusTone: "green",
        completedUpTo: 4,
        currentStepIndex: 4,
        steps: ["Choix reçus", "Audit dossier", "Traduction", "Plan d'études", "Soumis", "Visa"],
        updates: [
          {
            day: "JOUR 14",
            text: "Dossier soumis sur le portail Tsinghua & CSC Type B. Reçu PDF ajouté.",
          },
          {
            day: "JOUR 9",
            text: "Plan d'études validé par vos soins avec les mots-clés du laboratoire.",
          },
        ],
        docs: [
          { name: "Passeport", status: "ENVOYÉ", tone: "green" },
          { name: "Relevés traduits", status: "ENVOYÉ", tone: "green" },
          { name: "Plan d'études & CV", status: "ENVOYÉ", tone: "green" },
        ],
      },
      {
        key: "fudan",
        tabLabel: "Fudan",
        code: "FDU",
        color: "#1e4fa3",
        name: "Fudan University",
        program: "Bourse Shanghai · Data Science",
        statusLabel: "PLAN D'ÉTUDES · 4 / 6",
        statusTone: "purple",
        completedUpTo: 3,
        currentStepIndex: 3,
        steps: ["Choix reçus", "Audit dossier", "Traduction", "Plan d'études", "Soumis", "Visa"],
        updates: [
          {
            day: "JOUR 10",
            text: "La version 2 de votre plan d'études est prête dans le studio pour validation.",
          },
          {
            day: "JOUR 5",
            text: "Traductions chinoises certifiées vérifiées et archivées dans votre coffre.",
          },
        ],
        docs: [
          { name: "Passeport", status: "ENVOYÉ", tone: "green" },
          { name: "Traduction assermentée", status: "ENVOYÉ", tone: "green" },
          { name: "2 lettres de recomm.", status: "REQUIS", tone: "amber" },
        ],
      },
    ],
    marqueeHeading: "Des bourses issues de 102 universités partout en Chine",
    stats: [
      { value: 585, suffix: "+", label: "bourses avec liens officiels" },
      { value: 102, suffix: "+", label: "universités chinoises" },
      { value: 7, suffix: "+", label: "documents rédigés avec l'IA" },
    ],
    why: {
      eyebrow: "POURQUOI SCHOLARCHINA",
      title: "Conçu pour ne plus jamais deviner où en est votre dossier.",
      subtitle:
        "Trop d'étudiants perdent des mois à relancer des intermédiaires opaques. Ici, les prix sont clairs, les sources sont officielles et chaque action est visible.",
      cards: [
        {
          title: "Prix clair",
          desc: "Deux formules affichées publiquement — 99 $ en autonomie ou 499 $ accompagné. Zéro commission cachée ni marge secrète.",
        },
        {
          title: "Tout est visible",
          desc: "Chaque document, traduction assermentée, récépissé de dépôt et note du conseiller est daté dans votre tracker personnel.",
        },
        {
          title: "Votre choix",
          desc: "Vous sélectionnez librement vos 3 universités parmi 102 campus accrédités. Rien n'est envoyé sans votre accord explicite.",
        },
      ],
      tableTitle: "ScholarChina face à une agence traditionnelle",
      colFeature: "Critère",
      colUs: "ScholarChina",
      colAgency: "Agence traditionnelle",
      rows: [
        {
          feature: "Accès & échanges",
          us: "Espace 100 % en ligne + conseiller dédié sur WhatsApp",
          agency: "Rendez-vous en bureau, réponses lentes et floues",
        },
        {
          feature: "Transparence tarifaire",
          us: "Tarifs fixes publics (99 $ ou 499 $) — zéro frais cachés",
          agency: "Devis opaques (1 500–4 000 $+) et suppléments imprévus",
        },
        {
          feature: "Choix des universités",
          us: "Vous choisissez 3 universités selon votre vraie éligibilité",
          agency: "Orientation vers les écoles qui versent une commission",
        },
        {
          feature: "Suivi du dossier",
          us: "Tracker 6 étapes en direct avec dates sur chaque action",
          agency: "« On vous rappelle dès qu'on a des nouvelles »",
        },
        {
          feature: "Documents & traductions",
          us: "Chaque fichier et récépissé reste dans votre coffre-fort",
          agency: "Aucune visibilité sur ce qui est traduit ou déposé",
        },
        {
          feature: "Sources officielles",
          us: "Liens directs CSC et portails universitaires sur chaque fiche",
          agency: "Captures d'écran et promesses verbales sans source",
        },
        {
          feature: "Validation & garanties",
          us: "Rien n'est soumis sans votre feu vert + conditions écrites",
          agency: "Accès portail confisqués ; règles de remboursement floues",
        },
      ],
      footnote:
        "* Les éventuels frais d'inscription universitaires, légalisations, visite médicale et frais de visa consulaire sont réglés directement aux autorités officielles, sans aucune marge de ScholarChina.",
    },
    how: {
      eyebrow: "COMMENT ÇA MARCHE",
      title: "Du compte gratuit à la lettre d'admission en 3 étapes.",
      subtitle: "Aucune confusion, aucun PDF perdu — tout avance au même endroit.",
      steps: [
        {
          tag: "ÉTAPE 01",
          title: "Créez votre compte et choisissez 3 universités",
          desc: "Indiquez votre moyenne, diplôme et filière. Parcourez 585+ bourses officielles et sélectionnez vos 3 universités cibles.",
        },
        {
          tag: "ÉTAPE 02",
          title: "Préparez, traduisez et validez votre dossier",
          desc: "Rédigez votre plan d'études, CV et emails professeurs avec l'IA — ou confiez la coordination et les traductions à votre conseiller Premium.",
        },
        {
          tag: "ÉTAPE 03",
          title: "Suivez le dépôt, l'admission et le visa",
          desc: "Validez votre dossier final avant envoi, puis suivez chaque étape datée jusqu'au formulaire JW202 et au visa étudiant X1.",
        },
      ],
    },
    calendar: {
      eyebrow: "CALENDRIER RENTRÉE 2027",
      title: "Les dates clés du cycle de bourses en Chine 2027.",
      subtitle: "Les universités chinoises ferment strictement à l'heure de Pékin (UTC+8). Anticipez chaque jalon sereinement.",
      phases: [
        {
          window: "OCT – DÉC 2026",
          title: "Sélection & Contact Professeurs",
          desc: "Choisissez 3 universités, rédigez votre plan d'études et demandez vos lettres de pré-acceptation.",
          badge: "OUVERT",
          active: true,
        },
        {
          window: "JAN – MAR 2027",
          title: "Clôtures CSC & Universités",
          desc: "Dépôt des candidatures CSC Type A/B et portails universitaires avant les dates limites officielles.",
          badge: "PÉRIODE CLÉ",
        },
        {
          window: "AVR – JUI 2027",
          title: "Entretiens & Admissions",
          desc: "Passation des entretiens en ligne et réception de la lettre d'admission officielle + JW201/JW202.",
          badge: "RÉSULTATS",
        },
        {
          window: "JUIL – SEP 2027",
          title: "Visa X1 & Départ Campus",
          desc: "Visite médicale officielle, demande de visa étudiant X1 à l'ambassade et arrivée sur le campus.",
          badge: "DÉPART",
        },
      ],
    },
    offer: {
      eyebrow: "CE QU'ON OFFRE",
      title: "Tout dans un seul compte.",
      subtitle: "Chaque outil essentiel pour candidater sérieusement en Chine, réuni dans un seul tableau de bord.",
      guestHint: "Inscription gratuite pour débloquer",
      cards: [
        {
          key: "search",
          title: "Chercher, vérifier et comparer",
          desc: "Filtrez 585+ bourses CSC, provinciales et universitaires par moyenne, langue, 0 frais de dossier et coût réel.",
          href: "/scholarships",
        },
        {
          key: "studio",
          title: "Studio de rédaction avec IA",
          desc: "Générez des plans d'études, lettres de motivation, CV et emails aux professeurs avec résumé en chinois.",
          href: "/professor-email",
        },
        {
          key: "news",
          title: "Actualités des universités",
          desc: "Suivez les appels à candidatures 2027, l'examen CSCA et les doubles deadlines Ambassade & Université.",
          href: "/universities",
        },
        {
          key: "services",
          title: "Services vérifiés",
          desc: "Traductions assermentées avec cachet rouge, checklists d'Apostille, préparation visa et accueil aéroport.",
          href: "/services",
        },
      ],
    },
    sides: {
      eyebrow: "ÉCOSYSTÈME",
      title: "Une plateforme, trois acteurs.",
      subtitle: "Pensée d'abord pour les étudiants internationaux, avec des espaces dédiés à nos partenaires vérifiés.",
      cards: [
        {
          tag: "ÉTUDIANT",
          title: "Candidatez en toute clarté",
          desc: "Explorez 585+ bourses, vérifiez votre éligibilité, préparez vos pièces et suivez chaque échéance en direct.",
          cta: "Rejoindre en tant qu'étudiant →",
          role: "student",
        },
        {
          tag: "PRESTATAIRE",
          title: "Proposez des services vérifiés",
          desc: "Traducteurs assermentés, spécialistes légalisation et accompagnateurs en Chine avec délais transparents.",
          cta: "Rejoindre en tant que prestataire →",
          role: "provider",
        },
        {
          tag: "UNIVERSITÉ",
          title: "Accueillez des dossiers prêts",
          desc: "Publiez vos appels 2027, reliez vos portails officiels et recevez des candidatures internationales complètes.",
          cta: "Rejoindre en tant qu'université →",
          role: "university",
        },
      ],
    },
    stories: {
      eyebrow: "PARCOURS ÉTUDIANTS",
      title: "Votre histoire de réussite pourrait être la première ici.",
      subtitle:
        "Nous accompagnons dès maintenant la promotion 2027. Créez votre compte gratuit, consultez les vraies moyennes admises et questions d'entretien, et préparez un dossier solide.",
      cta: "Commencer gratuitement →",
      secondaryCta: "Voir les retours candidats",
    },
    plans: {
      eyebrow: "TARIFS TRANSPARENTS",
      title: "Des prix simples. Zéro marge d'agence cachée.",
      subtitle: "Créez un compte gratuit pour explorer, puis passez à une formule uniquement si vous souhaitez tous les outils ou un accompagnement complet.",
      student: {
        name: "Formule Étudiant",
        price: "99 $",
        period: "paiement unique · cycle 2027",
        subtitle: "Pour les candidats autonomes qui veulent tous les outils et les sources vérifiées.",
        features: [
          { text: "Accès complet aux 585+ bourses & 102 guides universitaires", included: true },
          { text: "Studio IA (Plan d'études, SOP, CV, Emails professeurs)", included: true },
          { text: "Coffre-fort documents avec alertes d'expiration 6 mois", included: true },
          { text: "Checklists de légalisation par pays & formulaires vierges", included: true },
          { text: "Conseiller dédié sur WhatsApp préparant & soumettant 3 dossiers", included: false },
        ],
        cta: "Choisir la Formule Étudiant",
      },
      premium: {
        ribbon: "La plus complète",
        name: "Formule Premium",
        price: "499 $",
        period: "paiement unique · 3 universités",
        subtitle: "Gestion complète de vos 3 candidatures jusqu'au guidage visa X1.",
        features: [
          { text: "Tout ce qui est inclus dans la Formule Étudiant", included: true },
          { text: "Conseiller personnel nommé, joignable directement sur WhatsApp", included: true },
          { text: "Préparation & dépôt de bout en bout pour 3 universités cibles", included: true },
          { text: "Coordination des traductions assermentées & suivi 6 étapes", included: true },
          { text: "Validation finale avant chaque envoi + garantie écrite claire", included: true },
        ],
        cta: "Choisir la Formule Premium",
      },
      trust: [
        {
          tag: "CONFIDENTIALITÉ",
          text: "Votre passeport, vos relevés et identifiants restent chiffrés dans votre compte — jamais revendus à des tiers.",
        },
        {
          tag: "PRIX CLAIRS",
          text: "Le tarif affiché est exactement ce que vous payez. Les frais officiels vont directement aux universités et consulats.",
        },
        {
          tag: "HONNÊTETÉ",
          text: "Nous affichons le niveau réel de concurrence, les moyennes requises et les coûts réels — jamais de fausses promesses.",
        },
      ],
    },
    faq: {
      title: "Questions fréquentes",
      subtitle: "Des réponses directes avant d'ouvrir votre compte.",
      items: [
        {
          q: "La candidature aux bourses du gouvernement chinois (CSC) est-elle gratuite ?",
          a: "Le portail CSC lui-même ne facture aucun frais. Certaines universités demandent des frais d'étude de dossier (400 à 800 RMB), tandis que beaucoup sont à 0 RMB. ScholarChina indique clairement chaque bourse sans frais et fournit le lien officiel direct.",
        },
        {
          q: "Quelle est la différence entre la formule à 99 $ et la formule Premium à 499 $ ?",
          a: "La formule Étudiant (99 $) débloque tous les outils en autonomie : 585+ bourses, Studio IA, coffre-fort avec alertes d'expiration et checklists de légalisation. La formule Premium (499 $) vous attribue un conseiller humain nommé sur WhatsApp qui prépare, coordonne les traductions et soumet vos 3 dossiers avec votre validation à chaque étape.",
        },
        {
          q: "Puis-je tout vérifier avant que mon dossier ne soit soumis ?",
          a: "Oui, systématiquement. Chaque traduction, plan d'études et formulaire est visible dans votre tracker avec sa date. Aucune candidature n'est envoyée sans votre accord explicite.",
        },
        {
          q: "Comment fonctionnent les garanties et remboursements ?",
          a: "Nous ne prétendons jamais contrôler les jurys universitaires. Nous garantissons par écrit une préparation conforme et un dépôt dans les délais pour vos 3 universités choisies, avec une politique de remboursement transparente si nous ne remplissons pas nos engagements.",
        },
      ],
    },
    finalCta: {
      title: "Ouvrez votre compte gratuit",
      subtitle: "Explorez 102 universités chinoises, vérifiez votre éligibilité en 2 minutes et visualisez clairement votre feuille de route.",
      cta: "Commencer gratuitement",
    },
    footer: {
      tagline: "Votre bourse en Chine, sans le stress. Tarifs clairs, sources officielles directes et suivi en direct à chaque étape.",
      colPlatform: "Plateforme",
      colLegal: "Légal",
      colOfficial: "Sources officielles",
      platformLinks: [
        { label: "Pourquoi nous", href: "#why" },
        { label: "Comment ça marche", href: "#how" },
        { label: "Ce qu'on offre", href: "#offer" },
        { label: "Tarifs", href: "#plans-land" },
        { label: "Calendrier", href: "#calendar" },
      ],
      legalLinks: [
        { label: "Politique de confidentialité", href: "#plans-land" },
        { label: "Conditions & tarifs clairs", href: "#plans-land" },
        { label: "Engagement sans intermédiaire opaque", href: "#why" },
      ],
      officialLinks: [
        { label: "Portail Officiel CSC (Campus China)", href: "https://studyinchina.csc.edu.cn/" },
        { label: "Centre de demande de visa chinois", href: "https://www.visaforchina.cn/" },
        { label: "Ministère de l'Éducation (RPC)", href: "http://en.moe.gov.cn/" },
      ],
      copyright: "© 2026 ScholarChina. Tous droits réservés.",
    },
    gateModal: {
      eyebrow: "COMPTE GRATUIT REQUIS",
      defaultTitle: "Inscrivez-vous gratuitement pour débloquer cet espace",
      uniTitlePrefix: "Voir les bourses de",
      desc: "Créez votre compte gratuit ScholarChina en 30 secondes pour consulter les quotas vérifiés, les portails officiels et votre score d'éligibilité.",
      signupBtn: "Créer mon compte gratuit",
      loginBtn: "J'ai déjà un compte",
      note: "Aucune carte bancaire requise pour explorer et vérifier votre éligibilité.",
    },
    whatsappLabel: "Discuter avec un conseiller sur WhatsApp",
  },

  ar: {
    noticeText: "باب التقديم لمنح الحكومة الصينية (CSC) والجامعات لدورة 2027 مفتوح الآن — مع روابط البوابات الرسمية مباشرة.",
    noticeCta: "عرض التقويم ←",
    nav: {
      why: "لماذا نحن",
      how: "كيف نعمل",
      offer: "ما نقدمه",
      plans: "الباقات",
      calendar: "تقويم التقديم",
      login: "تسجيل الدخول",
      signup: "حساب جديد",
      dashboard: "لوحتي",
    },
    hero: {
      pill: "دورة 2027 · باب التقديم مفتوح",
      h1: "تابع كل خطوة في طلب المنحة الدراسية بوضوح تام.",
      subtitle:
        "اختر 3 جامعات. يقوم مستشارك بتجهيز ملفك وترجمته وتقديمه — بينما تشاهد كل مرحلة تتقدم في المتتبع المباشر، مع تاريخ لكل تحديث.",
      ctaPrimary: "أنشئ حسابك المجاني",
      ctaSecondary: "الباقات تبدأ من 99$",
      bullets: [
        "مستشار شخصي معروف الاسم، متاح على واتساب",
        "لا يتم إرسال أي طلب دون موافقتك المسبقة",
        "رابط المصدر الرسمي مرفق مع كل منحة",
      ],
      trackerHeader: "اختياراتي الـ 3 · نموذج تفاعلي — اضغط على تبويب",
      updatesLabel: "تحديثات مستشارك",
      docsLabel: "الوثائق",
    },
    trackerSamples: [
      {
        key: "zhejiang",
        tabLabel: "تشجيانغ",
        code: "ZJU",
        color: "#2b6cb0",
        name: "جامعة تشجيانغ (Zhejiang)",
        program: "ماستر CSC · علوم الحاسوب",
        statusLabel: "قيد التنفيذ · 3 / 6",
        statusTone: "amber",
        completedUpTo: 2,
        currentStepIndex: 2,
        steps: ["استلام الاختيارات", "مراجعة الملف", "الترجمة", "خطة الدراسة", "تم التقديم", "التأشيرة"],
        updates: [
          {
            day: "اليوم 6",
            text: "شهادتك وكشوف النقاط لدى المترجم المحلف. ستكون جاهزة خلال 5 أيام.",
          },
          {
            day: "اليوم 2",
            text: "تمت مراجعة الملف. معدلك يستوفي شروط البرنامج بالكامل.",
          },
        ],
        docs: [
          { name: "جواز السفر", status: "مُرسل", tone: "green" },
          { name: "الشهادة مع الأبوستيل", status: "مُرسل", tone: "green" },
          { name: "الفحص الطبي", status: "مطلوب", tone: "amber" },
        ],
      },
      {
        key: "tsinghua",
        tabLabel: "تسينغهوا",
        code: "THU",
        color: "#6d3b9e",
        name: "جامعة تسينغهوا (Tsinghua)",
        program: "ماستر CSC · الذكاء الاصطناعي",
        statusLabel: "تم التقديم · 5 / 6",
        statusTone: "green",
        completedUpTo: 4,
        currentStepIndex: 4,
        steps: ["استلام الاختيارات", "مراجعة الملف", "الترجمة", "خطة الدراسة", "تم التقديم", "التأشيرة"],
        updates: [
          {
            day: "اليوم 14",
            text: "تم تقديم الطلب على بوابة تسينغهوا وبوابة CSC Type B ورفع وصل التقديم.",
          },
          {
            day: "اليوم 9",
            text: "تم اعتماد خطة الدراسة بعد موافقتك ومطابقتها مع مجال المشرف.",
          },
        ],
        docs: [
          { name: "جواز السفر", status: "مُرسل", tone: "green" },
          { name: "كشوف النقاط المترجمة", status: "مُرسل", tone: "green" },
          { name: "خطة الدراسة والسيرة", status: "مُرسل", tone: "green" },
        ],
      },
      {
        key: "fudan",
        tabLabel: "فودان",
        code: "FDU",
        color: "#1e4fa3",
        name: "جامعة فودان (Fudan)",
        program: "منحة شنغهاي · علم البيانات",
        statusLabel: "خطة الدراسة · 4 / 6",
        statusTone: "purple",
        completedUpTo: 3,
        currentStepIndex: 3,
        steps: ["استلام الاختيارات", "مراجعة الملف", "الترجمة", "خطة الدراسة", "تم التقديم", "التأشيرة"],
        updates: [
          {
            day: "اليوم 10",
            text: "النسخة الثانية من خطة الدراسة جاهزة في استوديو الكتابة لمراجعتك الأخيرة.",
          },
          {
            day: "اليوم 5",
            text: "تم التحقق من الترجمة الصينية المعتمدة وإضافتها إلى خزينة وثائقك.",
          },
        ],
        docs: [
          { name: "جواز السفر", status: "مُرسل", tone: "green" },
          { name: "الترجمة المحلفة", status: "مُرسل", tone: "green" },
          { name: "رسالتا توصية", status: "مطلوب", tone: "amber" },
        ],
      },
    ],
    marqueeHeading: "منح دراسية من 102 جامعة معتمدة في مختلف أنحاء الصين",
    stats: [
      { value: 585, suffix: "+", label: "منحة دراسية بروابط رسمية" },
      { value: 102, suffix: "+", label: "جامعة صينية معتمدة" },
      { value: 7, suffix: "+", label: "وثائق يساعدك الذكاء الاصطناعي في كتابتها" },
    ],
    why: {
      eyebrow: "لماذا SCHOLARCHINA",
      title: "مصممة لتعرف دائماً أين وصل ملفك دون تخمين.",
      subtitle:
        "يضيع الكثير من الطلاب أشهراً في انتظار ردود غامضة من الوسطاء. نحن نمنحك أسعاراً واضحة، ومصادر رسمية مباشرة، ومتابعة لحظية من اليوم الأول.",
      cards: [
        {
          title: "سعر واضح",
          desc: "باقتان واضحتان منشورتان علناً — 99$ للتقديم الذاتي أو 499$ مع مستشار. بدون عمولات خفية أو مفاجآت.",
        },
        {
          title: "كل شيء مرئي",
          desc: "كل وثيقة وترجمة محلفة وإيصال تقديم وملاحظة من مستشارك موثقة بالتاريخ داخل متتبع طلباتك.",
        },
        {
          title: "اختيارك أنت",
          desc: "أنت من يختار 3 جامعات من بين 102 جامعة معتمدة. لا يُرسل أي طلب أبداً بدون موافقتك الصريحة.",
        },
      ],
      tableTitle: "مقارنة ScholarChina مع الوكالات التقليدية",
      colFeature: "المعيار",
      colUs: "ScholarChina",
      colAgency: "الوكالة التقليدية",
      rows: [
        {
          feature: "التواصل والوصول",
          us: "مساحة عمل إلكترونية 100% + مستشار معروف على واتساب",
          agency: "زيارات مكتبية وردود متأخرة وغير واضحة",
        },
        {
          feature: "شفافية الأسعار",
          us: "أسعار ثابتة ومعلنة (99$ أو 499$) — صفر رسوم مخفية",
          agency: "أسعار غامضة (1,500–4,000$+) وتكاليف إضافية مفاجئة",
        },
        {
          feature: "اختيار الجامعات",
          us: "تختار 3 جامعات بحرية وفق أهليتك الأكاديمية الحقيقية",
          agency: "توجيهك نحو جامعات تدفع عمولات للوسيط",
        },
        {
          feature: "تتبع الطلبات",
          us: "متتبع مباشر من 6 مراحل مع تاريخ لكل تحديث",
          agency: "«سنتصل بك عندما تصلنا أخبار»",
        },
        {
          feature: "الوثائق والترجمة",
          us: "كل ملف وترجمة وإيصال محفوظ في خزينتك الشخصية",
          agency: "لا توجد نسخ واضحة لما تم ترجمته أو رفعه",
        },
        {
          feature: "مصادر المنح الرسمية",
          us: "روابط CSC وبوابات الجامعات الرسمية في كل منحة",
          agency: "لقطات شاشة ووعود شفهية بدون مصدر رسمي",
        },
        {
          feature: "الموافقة والمسؤولية",
          us: "لا تقديم بدون موافقتك + شروط مكتوبة وواضحة",
          agency: "حجب بيانات البوابة وقواعد استرجاع غير واضحة",
        },
      ],
      footnote:
        "* أي رسوم تسجيل جامعية رسمية (إن وجدت) أو تصديق أو فحص طبي أو رسوم تأشيرة تُدفع مباشرة للجهات الرسمية دون أي هامش إضافي من ScholarChina.",
    },
    how: {
      eyebrow: "كيف تعمل المنصة",
      title: "من الحساب المجاني إلى القبول الجامعي في 3 خطوات واضحة.",
      subtitle: "بدون تشتت أو ملفات ضائعة — كل مرحلة في مكان واحد منظم.",
      steps: [
        {
          tag: "الخطوة 01",
          title: "أنشئ حسابك واختر 3 جامعات",
          desc: "أدخل معدلك ومستواك وتخصصك. تصفح أكثر من 585 منحة بروابط رسمية وحدد أفضل 3 جامعات تناسبك.",
        },
        {
          tag: "الخطوة 02",
          title: "جهّز ملفك وترجمه ووافق عليه",
          desc: "استخدم استوديو الذكاء الاصطناعي لخطة الدراسة والسيرة ورسائل الأساتذة — أو دع مستشارك في باقة Premium ينسق الترجمة والمراجعة.",
        },
        {
          tag: "الخطوة 03",
          title: "تابع التقديم والقبول والتأشيرة",
          desc: "راجع ملفك النهائي قبل الإرسال، ثم تابع كل مرحلة مؤرخة من إيصال بوابة CSC حتى استمارة JW202 وتأشيرة X1.",
        },
      ],
    },
    calendar: {
      eyebrow: "تقويم دورة 2027",
      title: "المواعيد الأساسية لمنح الصين 2027.",
      subtitle: "تغلق الجامعات الصينية بواباتها بدقة حسب توقيت بكين (UTC+8). خطّط لكل مرحلة في وقتها.",
      phases: [
        {
          window: "أكتوبر – ديسمبر 2026",
          title: "اختيار الجامعات ومراسلة الأساتذة",
          desc: "حدد 3 جامعات، واكتب خطة الدراسة، واطلب رسائل القبول المبدئي من الأساتذة المشرفين.",
          badge: "مفتوح الآن",
          active: true,
        },
        {
          window: "يناير – مارس 2027",
          title: "المواعيد النهائية لـ CSC والجامعات",
          desc: "تقديم ملفات منحة CSC (النوع A و B) ومنح الجامعات قبل مواعيد الإغلاق الرسمية.",
          badge: "ذروة التقديم",
        },
        {
          window: "أبريل – يونيو 2027",
          title: "المقابلات وإشعارات القبول",
          desc: "إجراء المقابلات الأكاديمية عبر الإنترنت واستلام إشعار القبول الرسمي واستمارة JW201/JW202.",
          badge: "النتائج",
        },
        {
          window: "يوليو – سبتمبر 2027",
          title: "تأشيرة X1 والسفر إلى الحرم",
          desc: "إتمام الفحص الطبي للأجانب، والتقديم على تأشيرة الدراسة X1، والاستعداد للسفر إلى الصين.",
          badge: "المغادرة",
        },
      ],
    },
    offer: {
      eyebrow: "ما نقدمه",
      title: "كل ما تحتاجه في حساب واحد.",
      subtitle: "أدوات عملية مصممة لكل طالب جاد في التقديم للمنح الصينية.",
      guestHint: "سجّل مجاناً لفتح الأداة",
      cards: [
        {
          key: "search",
          title: "ابحث وتحقق وقارن",
          desc: "فلتر أكثر من 585 منحة حكومية وإقليمية وجامعية حسب المعدل واللغة ورسوم التقديم (0 رسوم) والتكلفة الفعلية.",
          href: "/scholarships",
        },
        {
          key: "studio",
          title: "استوديو الكتابة بالذكاء الاصطناعي",
          desc: "أنشئ خطط دراسة ورسائل دافع وسير ذاتية ورسائل رسمية للأساتذة مع ملخص احترافي بالصينية.",
          href: "/professor-email",
        },
        {
          key: "news",
          title: "أخبار وإعلانات الجامعات",
          desc: "تابع فتح التسجيل لدورة 2027 ومستجدات اختبار CSCA والمواعيد النهائية المزدوجة للسفارة والجامعة.",
          href: "/universities",
        },
        {
          key: "services",
          title: "خدمات معتمدة وموثوقة",
          desc: "تنسيق الترجمة المحلفة، قوائم تصديق الأبوستيل، تجهيز التأشيرة، وخدمة الاستقبال في مطارات الصين.",
          href: "/services",
        },
      ],
    },
    sides: {
      eyebrow: "المنظومة",
      title: "منصة واحدة، ثلاثة أطراف.",
      subtitle: "مصممة أساساً للطلاب الدوليين، مع مساحات مخصصة للشركاء المعتمدين.",
      cards: [
        {
          tag: "طالب",
          title: "قدّم بوضوح وثقة كاملة",
          desc: "تصفح 585+ منحة، تحقق من أهليتك، حضّر وثائقك وتابع جميع المواعيد النهائية لحظياً.",
          cta: "انضم كطالب ←",
          role: "student",
        },
        {
          tag: "مزود خدمات",
          title: "قدّم خدمات طلابية موثقة",
          desc: "للمترجمين المحلفين ومختصي التصديق ومرافقي الوصول في الصين بجداول زمنية شفافة.",
          cta: "انضم كمزود خدمات ←",
          role: "provider",
        },
        {
          tag: "جامعة",
          title: "تواصل مع مرشحين جاهزين",
          desc: "انشر منح 2027 الرسمية واربط بوابات القبول المباشرة لاستقبال ملفات دولية مكتملة.",
          cta: "انضم كجامعة ←",
          role: "university",
        },
      ],
    },
    stories: {
      eyebrow: "قصص النجاح",
      title: "قصة نجاحك قد تكون الأولى هنا.",
      subtitle:
        "نستقبل الآن دفعة منح الصين 2027. ابدأ حسابك المجاني، اطّلع على المعدلات المقبولة وأسئلة المقابلات الحقيقية، وابنِ ملفاً قوياً.",
      cta: "ابدأ مجاناً ←",
      secondaryCta: "استكشف تجارب المتقدمين",
    },
    plans: {
      eyebrow: "باقات شفافة",
      title: "أسعار واضحة. بدون هوامش وسطاء مخفية.",
      subtitle: "ابدأ مجاناً لتصفح المنح، ولا تقم بالترقية إلا إذا أردت الأدوات الكاملة أو التنفيذ الكامل مع مستشار.",
      student: {
        name: "باقة الطالب",
        price: "99$",
        period: "دفعة واحدة · دورة 2027",
        subtitle: "للطلاب المستقلين الذين يقدمون بأنفسهم مع كافة الأدوات والمصادر الرسمية.",
        features: [
          { text: "وصول كامل لأكثر من 585 منحة و102 دليل جامعة", included: true },
          { text: "استوديو الذكاء الاصطناعي (خطة الدراسة، SOP، السيرة، إيميل الأستاذ)", included: true },
          { text: "خزينة الوثائق مع تنبيهات انتهاء الصلاحية (6 أشهر)", included: true },
          { text: "قوائم التصديق حسب البلد والنماذج الرسمية الفارغة", included: true },
          { text: "مستشار خاص على واتساب يجهز ويقدم 3 ملفات نيابة عنك", included: false },
        ],
        cta: "اختر باقة الطالب",
      },
      premium: {
        ribbon: "الأكثر اكتمالاً",
        name: "باقة Premium",
        price: "499$",
        period: "دفعة واحدة · 3 جامعات",
        subtitle: "إدارة شاملة لطلباتك في 3 جامعات من الاختيار حتى إرشادات تأشيرة X1.",
        features: [
          { text: "كل مزايا باقة الطالب مشمولة بالكامل", included: true },
          { text: "مستشار شخصي معروف الاسم ومتاح مباشرة على واتساب", included: true },
          { text: "تجهيز وتقديم شامل لـ 3 جامعات من اختيارك", included: true },
          { text: "تنسيق الترجمة المحلفة وتحديثات المتتبع بـ 6 مراحل", included: true },
          { text: "موافقتك النهائية قبل كل إرسال + ضمان مكتوب وواضح", included: true },
        ],
        cta: "اختر باقة Premium",
      },
      trust: [
        {
          tag: "الخصوصية",
          text: "جواز سفرك وكشوف نقاطك وبياناتك محفوظة بأمان في حسابك — لا تُباع ولا تُشارك مع وسطاء.",
        },
        {
          tag: "أسعار واضحة",
          text: "السعر الظاهر هو بالضبط ما تدفعه. أي رسوم رسمية تُدفع مباشرة للجامعة أو السفارة.",
        },
        {
          tag: "الصدق والشفافية",
          text: "نعرض مستوى المنافسة الحقيقي والمعدلات المطلوبة والتكاليف الواقعية — بدون وعود وهمية.",
        },
      ],
    },
    faq: {
      title: "الأسئلة الشائعة",
      subtitle: "إجابات مباشرة وواضحة قبل إنشاء حسابك.",
      items: [
        {
          q: "هل التقديم لمنح الحكومة الصينية (CSC) مجاني فعلاً؟",
          a: "بوابة CSC نفسها مجانية 100%. بعض الجامعات تطلب رسوم تسجيل قياسية (400 إلى 800 يوان)، بينما جامعات أخرى مجانية تماماً (0 يوان). توضّح ScholarChina كل منحة بدون رسوم وتربطك بالبوابة الرسمية مباشرة.",
        },
        {
          q: "ما الفرق بين باقة الطالب (99$) وباقة Premium (499$)؟",
          a: "باقة الطالب (99$) تمنحك كل أدوات التقديم الذاتي: 585+ منحة، استوديو الذكاء الاصطناعي، خزينة الوثائق وتنبيهات الصلاحية، وقوائم التصديق. أما باقة Premium (499$) فتوفر لك مستشاراً بشرياً معروف الاسم على واتساب يتولى المراجعة وتنسيق الترجمة وتقديم 3 جامعات بموافقتك في كل مرحلة.",
        },
        {
          q: "هل يمكنني مراجعة كل شيء قبل إرسال طلبي؟",
          a: "نعم دائماً. كل وثيقة مترجمة وخطة دراسة واستمارة تُرفع في المتتبع المباشر مع تاريخها. لا يتم إرسال أي ملف لأي جامعة أو لبوابة CSC بدون موافقتك الصريحة.",
        },
        {
          q: "كيف تعمل الضمانات وسياسة الاسترجاع؟",
          a: "نحن لا ندّعي أبداً التحكم في قرارات لجان القبول الجامعية. لكننا نضمن كتابياً تجهيز وتقديم ملفاتك الـ 3 بدقة وفي الوقت المحدد وفق شروط واضحة، مع سياسة استرجاع شفافة إذا لم ننفذ التزامنا.",
        },
      ],
    },
    finalCta: {
      title: "افتح حسابك المجاني",
      subtitle: "استكشف 102 جامعة صينية، وتحقق من أهليتك في دقيقتين، وشاهد خارطة طريق منحتك بوضوح.",
      cta: "ابدأ مجاناً",
    },
    footer: {
      tagline: "منحتك الدراسية في الصين بدون توتر. أسعار واضحة، مصادر رسمية مباشرة، وتتبع لحظي لكل طلب.",
      colPlatform: "المنصة",
      colLegal: "قانوني",
      colOfficial: "مصادر رسمية",
      platformLinks: [
        { label: "لماذا نحن", href: "#why" },
        { label: "كيف نعمل", href: "#how" },
        { label: "ما نقدمه", href: "#offer" },
        { label: "الباقات", href: "#plans-land" },
        { label: "تقويم التقديم", href: "#calendar" },
      ],
      legalLinks: [
        { label: "سياسة الخصوصية", href: "#plans-land" },
        { label: "الشروط والأسعار الشفافة", href: "#plans-land" },
        { label: "التزامنا بدون وسطاء", href: "#why" },
      ],
      officialLinks: [
        { label: "بوابة CSC الرسمية (Campus China)", href: "https://studyinchina.csc.edu.cn/" },
        { label: "مركز طلبات التأشيرة الصينية", href: "https://www.visaforchina.cn/" },
        { label: "وزارة التعليم الصينية (MOE)", href: "http://en.moe.gov.cn/" },
      ],
      copyright: "© 2026 ScholarChina. جميع الحقوق محفوظة.",
    },
    gateModal: {
      eyebrow: "يتطلب حساباً مجانياً",
      defaultTitle: "سجّل مجاناً لفتح هذه المساحة",
      uniTitlePrefix: "استكشف منح",
      desc: "أنشئ حسابك المجاني في ScholarChina خلال 30 ثانية للاطلاع على المنح الموثقة والروابط الرسمية ودرجة أهليتك.",
      signupBtn: "إنشاء حساب مجاني",
      loginBtn: "لدي حساب بالفعل",
      note: "لا يتطلب بطاقة بنكية للتصفح والتحقق من الأهلية.",
    },
    whatsappLabel: "تحدث مع مستشار على واتساب",
  },
};
