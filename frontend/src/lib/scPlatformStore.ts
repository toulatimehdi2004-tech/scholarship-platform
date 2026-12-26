// Unified ScholarChina Platform Store & Content Catalog
// Mirrors the exact structure, cross-page flows, roles, plans, cart, 3-choices,
// university news, referrals, provider listings, and team console from ScholarChina v17.

export type ScRole = "student" | "provider" | "university" | "admin";
export type ScPlanId = "student" | "premium" | null;

export interface ScChoiceItem {
  kind: "university" | "scholarship";
  id: number;
  title: string;
  subtitle: string;
  stage: number; // 0..5
  result: "pending" | "admitted" | "rejected";
  updates: { date: string; text: string }[];
  docs: { name: string; sent: boolean }[];
}

export interface ScFeeReceipt {
  id: string;
  label: string;
  choiceIndex: number; // -1 = general
  amount: number;
  date: string;
  receiptNote?: string;
}

export interface ScServiceOrder {
  id: string;
  serviceId: string;
  serviceTitle: string;
  providerEmail?: string;
  providerName: string;
  studentEmail: string;
  studentName: string;
  price: number;
  includedInPremium?: boolean;
  status: "paid" | "in_progress" | "delivered" | "completed" | "refund_requested" | "refunded";
  note?: string;
  createdAt: string;
  receivedAt?: string;
  messages: { by: "student" | "provider" | "team"; text: string; date: string }[];
}

export interface ScPartnerListing {
  id: string;
  ownerEmail: string;
  company: string;
  category: string;
  name: string;
  desc: string;
  price: number;
  verified: boolean;
  createdAt: string;
}

export type ScNewsType = "admission" | "deadline" | "scholarship" | "event" | "news";

export interface ScUniversityPost {
  id: string;
  ownerEmail: string;
  uniId: number;
  uniName: string;
  type: ScNewsType;
  title: string;
  body: string;
  deadline?: string;
  link?: string;
  date: string;
  sample?: boolean;
  views: number;
  interestedEmails: string[];
}

export interface ScDeadlineAlerts {
  email: boolean;
  whatsapp: boolean;
  phone: string;
  days: number[]; // e.g. [30, 7, 1]
}

export interface ScOutboxEmail {
  id: string;
  to: string;
  name: string;
  kind: "welcome" | "plan_activated" | "order_delivered" | "deadline_alert" | "security_code";
  subject: string;
  body: string;
  date: string;
  deliveryMode: "smtp_dispatched" | "logged";
}

export interface ScAccountMeta {
  email: string;
  name: string;
  phone: string;
  role: ScRole;
  plan: ScPlanId;
  planUntil: string | null;
  org?: string;
  category?: string;
  country?: string;
  uniId?: number | null;
  jobTitle?: string;
  verified?: boolean;
  studentId?: string;
  quizDone?: boolean;
  alerts?: ScDeadlineAlerts;
  refCode?: string;
  referredBy?: string;
  refDiscount?: number;
  refCash?: number;
  refFriends?: { email: string; name: string; date: string; bought: boolean }[];
  cart: string[];
  choices: ScChoiceItem[];
  choicesSent: string | null;
  fees: ScFeeReceipt[];
  payments: { id: string; amount: number; label: string; date: string }[];
  payoutMethod?: { type: "stripe" | "bank" | "paypal"; summary: string };
}

export const SC_PLANS = {
  student: {
    id: "student" as const,
    price: 99,
    name: { en: "Student Plan", fr: "Plan Étudiant", ar: "باقة الطالب" },
    tagline: {
      en: "Everything you need to find, prepare and track your scholarship applications yourself.",
      fr: "Tout pour trouver, préparer et suivre vos candidatures vous-même.",
      ar: "كل ما تحتاجه للبحث عن المنح وتحضير وتتبع ملفاتك بنفسك.",
    },
    features: {
      en: [
        "Full search across 585+ scholarships & 102 Chinese universities",
        "Direct official CSC & university portal links on every listing",
        "Eligibility matcher, side-by-side comparison & GPA calculator",
        "7-document Writing Studio (Study Plan, Research Proposal, CV, Professor Email…)",
        "Application tracker, Document Vault & 2027 Intake Calendar",
        "Step-by-step CSC, Morocco Apostille, Medical, Visa & CSCA guides",
      ],
      fr: [
        "Accès complet aux 585+ bourses et 102 universités chinoises",
        "Liens officiels directs CSC et portails universitaires",
        "Test d'éligibilité, comparateur côte à côte et calculateur GPA",
        "Studio de rédaction (7 documents : Plan d'études, Projet, CV, E-mail prof…)",
        "Suivi des candidatures, coffre-fort documents & calendrier 2027",
        "Guides pas à pas : CSC, Apostille Maroc, Médical, Visa & CSCA",
      ],
      ar: [
        "وصول كامل لأكثر من 585 منحة و102 جامعة صينية",
        "روابط رسمية مباشرة لبوابة CSC والجامعات",
        "اختبار الأهلية، المقارنة وحاسبة المعدل التراكمي GPA",
        "استوديو الكتابة (7 وثائق: خطة الدراسة، مقترح البحث، السيرة الذاتية…)",
        "متتبع الطلبات، خزنة الوثائق وتقويم دخول 2027",
        "أدلة خطوة بخطوة: CSC، الأبوستيل، الفحص الطبي، الفيزا وCSCA",
      ],
    },
  },
  premium: {
    id: "premium" as const,
    price: 499,
    name: { en: "Premium Plan", fr: "Plan Premium", ar: "باقة بريميوم الشاملة" },
    tagline: {
      en: "Pick 3 universities — your named advisor prepares, translates and submits everything for you.",
      fr: "Choisissez 3 universités — votre conseiller prépare, traduit et soumet tout pour vous.",
      ar: "اختر 3 جامعات — مستشارك الشخصي يجهز ويترجم ويقدم كل شيء نيابة عنك.",
    },
    features: {
      en: [
        "Everything in Student Plan ($99) included",
        "Pick 3 universities or scholarships — done-for-you submission",
        "Named personal advisor reachable on WhatsApp",
        "File review, Study Plan writing, 2 recommendation drafts & sworn translations included",
        "Live 6-step tracker with dated advisor updates & document requests",
        "Nothing submitted without your approval",
        "Written Admission Refund Guarantee ($499 − verified university portal fees)",
      ],
      fr: [
        "Tout le Plan Étudiant (99 $) inclus",
        "Choisissez 3 universités ou bourses — dépôt clé en main",
        "Conseiller personnel nommé, joignable sur WhatsApp",
        "Audit du dossier, Plan d'études, 2 lettres de recommandation & traductions inclus",
        "Suivi en direct en 6 étapes avec mises à jour datées du conseiller",
        "Rien n'est soumis sans votre validation",
        "Garantie écrite de remboursement (499 $ − frais officiels des universités)",
      ],
      ar: [
        "يشمل جميع مزايا باقة الطالب ($99)",
        "اختر 3 جامعات أو منح — تقديم متكامل نيابة عنك",
        "مستشار شخصي مخصص متاح عبر واتساب",
        "يشمل مراجعة الملف، خطة الدراسة، رسالتي توصية والترجمة المحلفة",
        "تتبع مباشر من 6 مراحل مع تحديثات مؤرخة من مستشارك",
        "لا يتم إرسال أي ملف بدون موافقتك",
        "ضمان استرداد مكتوب ($499 ناقص رسوم بوابات الجامعات المثبتة بفواتير)",
      ],
    },
  },
};

export interface ScCatalogService {
  id: string;
  icon: string;
  price: number;
  premiumIncluded: boolean;
  t: { en: string; fr: string; ar: string };
  d: { en: string; fr: string; ar: string };
}

export const SC_SERVICES: ScCatalogService[] = [
  {
    id: "review",
    icon: "🔎",
    price: 49,
    premiumIncluded: true,
    t: { en: "File review with an advisor", fr: "Audit du dossier avec un conseiller", ar: "مراجعة الملف مع مستشار" },
    d: { en: "A 45-minute call to check your profile, choices and documents.", fr: "Un appel de 45 minutes pour vérifier votre profil, vos choix et vos documents.", ar: "مكالمة لمدة 45 دقيقة لفحص ملفك واختياراتك ووثائقك." },
  },
  {
    id: "sop",
    icon: "✍️",
    price: 79,
    premiumIncluded: true,
    t: { en: "Study plan (SOP) writing", fr: "Rédaction du plan d'études (SOP)", ar: "كتابة خطة الدراسة (SOP)" },
    d: { en: "A tailored 800–1000 word study plan for one program, with one revision.", fr: "Un plan d'études personnalisé de 800 à 1000 mots pour un programme, avec une révision.", ar: "خطة دراسة مخصصة من 800 إلى 1000 كلمة لبرنامج واحد مع مراجعة واحدة." },
  },
  {
    id: "rec",
    icon: "📨",
    price: 39,
    premiumIncluded: true,
    t: { en: "Recommendation letters (2)", fr: "Lettres de recommandation (2)", ar: "رسالتا توصية (2)" },
    d: { en: "Two draft letters for your professors to review and sign.", fr: "Deux brouillons de lettres que vos professeurs relisent et signent.", ar: "مسودتا رسالتين يراجعهما أساتذتك ويوقعانهما." },
  },
  {
    id: "translation",
    icon: "🌐",
    price: 35,
    premiumIncluded: true,
    t: { en: "Sworn translation (per document)", fr: "Traduction assermentée (par document)", ar: "ترجمة محلّفة (لكل وثيقة)" },
    d: { en: "Certified translation into English or Chinese.", fr: "Traduction certifiée en anglais ou en chinois.", ar: "ترجمة معتمدة إلى الإنجليزية أو الصينية." },
  },
  {
    id: "legalization",
    icon: "🏛️",
    price: 65,
    premiumIncluded: true,
    t: { en: "Apostille & legalization handling", fr: "Gestion de l'apostille et de la légalisation", ar: "متابعة الأبوستيل والمصادقة" },
    d: { en: "We handle the apostille process for your diploma and transcripts.", fr: "Nous gérons l'apostille de votre diplôme et de vos relevés de notes.", ar: "نتكفل بإجراءات الأبوستيل لشهادتك وكشوف نقطك." },
  },
  {
    id: "prof",
    icon: "👨‍🏫",
    price: 29,
    premiumIncluded: true,
    t: { en: "Professor contact package", fr: "Pack contact professeurs", ar: "باقة التواصل مع الأساتذة" },
    d: { en: "We find 5 matching supervisors and write personalised emails.", fr: "Nous trouvons 5 directeurs adaptés et rédigeons des e-mails personnalisés.", ar: "نجد 5 مشرفين مناسبين ونكتب رسائل مخصصة." },
  },
  {
    id: "submit",
    icon: "📤",
    price: 69,
    premiumIncluded: true,
    t: { en: "Application submission (1 university)", fr: "Dépôt de candidature (1 université)", ar: "تقديم الطلب (جامعة واحدة)" },
    d: { en: "We fill and submit the CSC and university portals for you.", fr: "Nous remplissons et déposons les portails CSC et université pour vous.", ar: "نملأ ونقدم بوابتي CSC والجامعة نيابة عنك." },
  },
  {
    id: "interview",
    icon: "🎤",
    price: 39,
    premiumIncluded: true,
    t: { en: "Interview coaching (1 hour)", fr: "Préparation à l'entretien (1 heure)", ar: "تدريب على المقابلة (ساعة)" },
    d: { en: "Mock interview with feedback before your university interview.", fr: "Simulation d'entretien avec retours avant votre entretien.", ar: "مقابلة تجريبية مع ملاحظات قبل مقابلة الجامعة." },
  },
  {
    id: "medical",
    icon: "🩺",
    price: 45,
    premiumIncluded: true,
    t: { en: "Medical form check", fr: "Vérification du formulaire médical", ar: "مراجعة الاستمارة الطبية" },
    d: { en: "We check your Foreigner Physical Examination Form before you send it.", fr: "Nous vérifions votre formulaire d'examen médical avant l'envoi.", ar: "نراجع استمارة الفحص الطبي للأجانب قبل إرسالها." },
  },
  {
    id: "visa",
    icon: "🛂",
    price: 59,
    premiumIncluded: true,
    t: { en: "Student visa file (X1 / X2)", fr: "Dossier de visa étudiant (X1 / X2)", ar: "ملف تأشيرة الطالب (X1 / X2)" },
    d: { en: "Visa form, appointment and document check.", fr: "Formulaire, rendez-vous et vérification des documents.", ar: "الاستمارة والموعد ومراجعة الوثائق." },
  },
  {
    id: "pickup",
    icon: "🚕",
    price: 65,
    premiumIncluded: false,
    t: { en: "Airport pickup in China", fr: "Accueil à l'aéroport en Chine", ar: "الاستقبال في مطار الصين" },
    d: { en: "A driver meets you at arrival and takes you to campus.", fr: "Un chauffeur vous accueille et vous conduit au campus.", ar: "سائق يستقبلك عند الوصول ويوصلك إلى الحرم الجامعي." },
  },
  {
    id: "housing",
    icon: "🏠",
    price: 89,
    premiumIncluded: false,
    t: { en: "Off-campus housing search", fr: "Recherche de logement hors campus", ar: "البحث عن سكن خارج الحرم" },
    d: { en: "We shortlist 3 verified apartments near your university.", fr: "Nous sélectionnons 3 logements vérifiés près de votre université.", ar: "نقترح 3 شقق موثوقة قرب جامعتك." },
  },
];

export const PROVIDER_CATEGORIES = [
  { id: "translation", t: { en: "Translation", fr: "Traduction", ar: "ترجمة" } },
  { id: "legal", t: { en: "Apostille & legal", fr: "Apostille et juridique", ar: "أبوستيل وقانوني" } },
  { id: "visa", t: { en: "Visa agency", fr: "Agence de visa", ar: "وكالة تأشيرات" } },
  { id: "housing", t: { en: "Housing", fr: "Logement", ar: "سكن" } },
  { id: "pickup", t: { en: "Airport pickup & transport", fr: "Accueil et transport", ar: "استقبال ونقل" } },
  { id: "insurance", t: { en: "Insurance", fr: "Assurance", ar: "تأمين" } },
  { id: "tutoring", t: { en: "Chinese / test tutoring", fr: "Cours de chinois / tests", ar: "دروس الصينية / الاختبارات" } },
  { id: "travel", t: { en: "Travel agency", fr: "Agence de voyage", ar: "وكالة أسفار" } },
  { id: "other", t: { en: "Other", fr: "Autre", ar: "أخرى" } },
];

export const SC_GUIDES = [
  {
    id: "csc",
    icon: "🎓",
    deepHref: "/scholarships",
    deepLabel: { en: "Browse CSC Scholarships", fr: "Explorer les bourses CSC", ar: "تصفح منح CSC" },
    t: { en: "How to apply for a CSC scholarship", fr: "Comment postuler à la bourse CSC", ar: "كيف تقدم على منحة CSC" },
    steps: {
      en: [
        "Choose 1–3 programs and check that your diploma level and GPA match the requirements.",
        "Find the university's CSC agency number on its international admissions page.",
        "Create an account on the official CSC portal (studyinchina.csc.edu.cn) and fill in the application.",
        "Upload your documents: passport, apostilled diploma and transcripts, study plan, 2 recommendation letters, medical form, non-criminal record.",
        "Submit, then apply on the university's own portal if it asks you to.",
        "Most deadlines are between January and April. Watch your email for interviews and pre-admission letters.",
      ],
      fr: [
        "Choisissez 1 à 3 programmes et vérifiez que votre niveau de diplôme et votre moyenne correspondent aux conditions.",
        "Trouvez le numéro d'agence CSC de l'université sur sa page d'admission internationale.",
        "Créez un compte sur le portail officiel CSC (studyinchina.csc.edu.cn) et remplissez la candidature.",
        "Téléversez vos documents : passeport, diplôme et relevés apostillés, plan d'études, 2 lettres de recommandation, formulaire médical, casier judiciaire.",
        "Validez, puis postulez sur le portail de l'université si elle le demande.",
        "La plupart des dates limites sont entre janvier et avril. Surveillez vos e-mails pour les entretiens et lettres de pré-admission.",
      ],
      ar: [
        "اختر من 1 إلى 3 برامج وتأكد أن مستوى شهادتك ومعدلك يوافقان الشروط.",
        "ابحث عن رقم وكالة CSC للجامعة في صفحة القبول الدولي الخاصة بها.",
        "أنشئ حسابًا على بوابة CSC الرسمية (studyinchina.csc.edu.cn) واملأ الطلب.",
        "ارفع وثائقك: جواز السفر، الشهادة وكشوف النقط مع الأبوستيل، خطة الدراسة، رسالتا توصية، الاستمارة الطبية، السجل العدلي.",
        "أرسل الطلب، ثم قدّم على بوابة الجامعة إذا طلبت ذلك.",
        "معظم الآجال بين يناير وأبريل. راقب بريدك للمقابلات ورسائل القبول المبدئي.",
      ],
    },
  },
  {
    id: "docs",
    icon: "🏛️",
    deepHref: "/morocco-guide",
    deepLabel: { en: "Open Detailed Morocco Apostille Guide", fr: "Guide détaillé Apostille Maroc", ar: "فتح دليل الأبوستيل المفصل للمغرب" },
    t: { en: "Preparing documents in Morocco (apostille)", fr: "Préparer ses documents au Maroc (apostille)", ar: "تحضير الوثائق في المغرب (الأبوستيل)" },
    steps: {
      en: [
        "Since November 2023 China accepts the apostille, so Moroccan documents no longer need legalization at the Chinese embassy.",
        "Get certified copies of your diploma and transcripts from your school or university.",
        "Request the apostille online (apostille.ma) from the competent Moroccan authority for each document.",
        "Have each document translated into English or Chinese by a sworn translator.",
        "Request your non-criminal record (casier judiciaire) early — it must usually be less than 6 months old.",
        "Scan everything in colour as PDF, one file per document, clearly named.",
      ],
      fr: [
        "Depuis novembre 2023, la Chine accepte l'apostille : les documents marocains n'ont plus besoin d'être légalisés à l'ambassade de Chine.",
        "Obtenez des copies certifiées de votre diplôme et de vos relevés auprès de votre établissement.",
        "Demandez l'apostille (apostille.ma) auprès de l'autorité marocaine compétente pour chaque document.",
        "Faites traduire chaque document en anglais ou en chinois par un traducteur assermenté.",
        "Demandez votre extrait de casier judiciaire tôt — il doit généralement dater de moins de 6 mois.",
        "Scannez tout en couleur au format PDF, un fichier par document, clairement nommé.",
      ],
      ar: [
        "منذ نوفمبر 2023 تقبل الصين الأبوستيل، فلم تعد الوثائق المغربية بحاجة إلى المصادقة في سفارة الصين.",
        "احصل على نسخ مصادق عليها من شهادتك وكشوف نقطك من مؤسستك.",
        "اطلب الأبوستيل عبر البوابة الرسمية لكل وثيقة.",
        "ترجم كل وثيقة إلى الإنجليزية أو الصينية لدى مترجم محلّف.",
        "اطلب السجل العدلي مبكرًا — يجب غالبًا ألا يتجاوز عمره 6 أشهر.",
        "امسح كل الوثائق بالألوان بصيغة PDF، ملف لكل وثيقة باسم واضح.",
      ],
    },
  },
  {
    id: "medical",
    icon: "🩺",
    deepHref: "/medical-guide",
    deepLabel: { en: "Open Hospital & Medical Form Guide", fr: "Guide Visite Médicale & Hôpitaux", ar: "دليل الفحص الطبي والمستشفيات" },
    t: { en: "The medical examination form", fr: "Le formulaire d'examen médical", ar: "استمارة الفحص الطبي" },
    steps: {
      en: [
        "Download the Foreigner Physical Examination Form.",
        "Do the exam at a public or recognised hospital: blood test (including HIV and syphilis), chest X-ray and ECG.",
        "The doctor must sign every page and the hospital must stamp your photo.",
        "The form is valid for 6 months — plan the date so it is still valid when you arrive.",
        "Keep the original and all lab results; you may need them for your residence permit in China.",
      ],
      fr: [
        "Téléchargez le formulaire d'examen médical pour étrangers.",
        "Faites l'examen dans un hôpital public ou reconnu : analyse de sang (dont VIH et syphilis), radio thoracique et ECG.",
        "Le médecin doit signer chaque page et l'hôpital doit tamponner votre photo.",
        "Le formulaire est valable 6 mois — choisissez la date pour qu'il soit encore valide à votre arrivée.",
        "Gardez l'original et tous les résultats ; ils peuvent servir pour votre permis de séjour en Chine.",
      ],
      ar: [
        "حمّل استمارة الفحص الطبي للأجانب.",
        "أجرِ الفحص في مستشفى عمومي أو معترف به: تحليل الدم، صورة أشعة للصدر، وتخطيط القلب.",
        "يجب أن يوقع الطبيب كل صفحة وأن يختم المستشفى صورتك.",
        "الاستمارة صالحة لمدة 6 أشهر — اختر التاريخ بحيث تبقى صالحة عند وصولك.",
        "احتفظ بالأصل وكل النتائج؛ قد تحتاجها لتصريح الإقامة في الصين.",
      ],
    },
  },
  {
    id: "visa",
    icon: "🛂",
    deepHref: "/flights",
    deepLabel: { en: "Compare Flights & Transit Rules", fr: "Voir les vols et règles de transit", ar: "مقارنة الرحلات وقواعد العبور" },
    t: { en: "Visa and arrival in China", fr: "Visa et arrivée en Chine", ar: "التأشيرة والوصول إلى الصين" },
    steps: {
      en: [
        "After admission you receive an admission letter and a JW201 or JW202 visa form.",
        "Apply for an X1 visa (studies longer than 180 days) or X2 visa (shorter) through the Chinese visa centre or embassy.",
        "Bring your passport, admission letter, JW form, medical form, photo and the visa application form.",
        "Check transit rules for your flight.",
        "Register at your university on arrival and apply for your residence permit within 30 days.",
      ],
      fr: [
        "Après l'admission, vous recevez une lettre d'admission et un formulaire JW201 ou JW202.",
        "Demandez un visa X1 (études > 180 jours) ou X2 via le centre de visa ou l'ambassade de Chine.",
        "Apportez passeport, lettre d'admission, formulaire JW, formulaire médical, photo et formulaire de visa.",
        "Vérifiez les règles de transit de votre vol.",
        "Inscrivez-vous à l'université dès l'arrivée et demandez votre permis de séjour dans les 30 jours.",
      ],
      ar: [
        "بعد القبول تتسلم رسالة القبول واستمارة JW201 أو JW202.",
        "اطلب تأشيرة X1 (دراسة لأكثر من 180 يومًا) أو X2 عبر مركز التأشيرات أو سفارة الصين.",
        "أحضر جواز السفر، رسالة القبول، استمارة JW، الاستمارة الطبية، صورة واستمارة التأشيرة.",
        "تحقق من قواعد العبور لرحلتك.",
        "سجّل في جامعتك عند الوصول واطلب تصريح الإقامة خلال 30 يومًا.",
      ],
    },
  },
  {
    id: "csca",
    icon: "📝",
    deepHref: "/csca",
    deepLabel: { en: "Open Interactive CSCA Simulator", fr: "Ouvrir le simulateur CSCA", ar: "فتح محاكي اختبار CSCA" },
    t: { en: "CSCA test (bachelor applicants)", fr: "Test CSCA (candidats en licence)", ar: "اختبار CSCA (مرشحو الإجازة)" },
    steps: {
      en: [
        "The China Scholastic Competency Assessment (CSCA) is the academic test for international bachelor applicants.",
        "Register on csca.cn and choose subjects based on your major.",
        "Engineering and computer science usually need Mathematics + Physics.",
        "Business and economics usually need Mathematics only.",
        "Always confirm the exact subjects on the target university's admission page, and book early.",
      ],
      fr: [
        "Le CSCA (China Scholastic Competency Assessment) est le test académique des candidats internationaux en licence.",
        "Inscrivez-vous sur csca.cn et choisissez les matières selon votre filière.",
        "L'ingénierie et l'informatique demandent généralement Mathématiques + Physique.",
        "Le commerce et l'économie demandent généralement uniquement les Mathématiques.",
        "Confirmez toujours les matières exactes sur la page d'admission de l'université, et réservez tôt.",
      ],
      ar: [
        "اختبار CSCA هو الاختبار الأكاديمي للمرشحين الدوليين لسلك الإجازة.",
        "سجّل على csca.cn واختر المواد حسب تخصصك.",
        "الهندسة والمعلوميات تتطلب عادة الرياضيات + الفيزياء.",
        "التجارة والاقتصاد تتطلب عادة الرياضيات فقط.",
        "تأكد دائمًا من المواد المطلوبة في صفحة القبول بالجامعة، واحجز مبكرًا.",
      ],
    },
  },
  {
    id: "predeparture",
    icon: "🧳",
    deepHref: "/pre-departure",
    deepLabel: { en: "Open Interactive Pre-Departure Checklist", fr: "Check-list interactive avant départ", ar: "فتح قائمة ما قبل السفر التفاعلية" },
    t: { en: "Pre-departure checklist", fr: "Check-list avant le départ", ar: "قائمة ما قبل السفر" },
    steps: {
      en: [
        "Passport with visa, admission letter, JW form and original medical form in your hand luggage.",
        "Original diplomas and transcripts (apostilled) plus copies.",
        "Around 8–12 passport photos and some cash in CNY for the first days.",
        "Install the apps you will need before leaving: WeChat, Alipay, a translation app and a map app.",
        "Medicine you take regularly, with a prescription.",
        "Tell your bank you are travelling, and share your flight with your university or pickup service.",
      ],
      fr: [
        "Passeport avec visa, lettre d'admission, formulaire JW et formulaire médical original en bagage cabine.",
        "Diplômes et relevés originaux (apostillés) et des copies.",
        "Environ 8 à 12 photos d'identité et un peu d'espèces en CNY pour les premiers jours.",
        "Installez WeChat, Alipay, une application de traduction et une carte qui fonctionne en Chine.",
        "Vos médicaments habituels, avec ordonnance.",
        "Prévenez votre banque et communiquez votre vol à l'université ou au service d'accueil.",
      ],
      ar: [
        "جواز السفر مع التأشيرة، رسالة القبول، استمارة JW والاستمارة الطبية الأصلية في حقيبة اليد.",
        "الشهادات وكشوف النقط الأصلية (مع الأبوستيل) ونسخ منها.",
        "حوالي 8 إلى 12 صورة شخصية وبعض النقود باليوان للأيام الأولى.",
        "ثبّت WeChat وAlipay وتطبيق ترجمة وتطبيق خرائط يعمل في الصين.",
        "أدويتك المعتادة مع الوصفة الطبية.",
        "أخبر بنكك بسفرك، وأرسل معلومات رحلتك إلى الجامعة أو خدمة الاستقبال.",
      ],
    },
  },
];

export const CHOICE_STAGE_LABELS = {
  en: ["Choices received", "File review", "Translation", "Study plan", "Submitted", "Visa"],
  fr: ["Choix reçus", "Audit du dossier", "Traduction", "Plan d'études", "Soumis", "Visa"],
  ar: ["استلام الاختيارات", "مراجعة الملف", "الترجمة", "خطة الدراسة", "تم التقديم", "التأشيرة"],
};

const ACCOUNTS_KEY = "sc_v17_accounts";
const ACTIVE_EMAIL_KEY = "sc_v17_active_email";
const NEWS_KEY = "sc_v17_news";
const LISTINGS_KEY = "sc_v17_partner_listings";
const ORDERS_KEY = "sc_v17_orders";
const OUTBOX_KEY = "sc_v17_outbox";

export function getEmailOutbox(): ScOutboxEmail[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(OUTBOX_KEY);
    return raw ? (JSON.parse(raw) as ScOutboxEmail[]) : [];
  } catch {
    return [];
  }
}

export function recordOutboxEmail(
  entry: Omit<ScOutboxEmail, "id" | "date">
): ScOutboxEmail {
  const rec: ScOutboxEmail = {
    ...entry,
    id: `em_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    date: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      const prev = getEmailOutbox();
      localStorage.setItem(OUTBOX_KEY, JSON.stringify([rec, ...prev].slice(0, 300)));
    } catch {}
  }
  emitStoreChange();
  return rec;
}

function emitStoreChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("sc_store_updated"));
  }
}

export function getAllAccounts(): Record<string, ScAccountMeta> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, ScAccountMeta>) : {};
    if (!parsed["team@scholarchina.com"]) {
      parsed["team@scholarchina.com"] = {
        email: "team@scholarchina.com",
        name: "ScholarChina Team",
        phone: "+212 660 123 456",
        role: "admin",
        plan: null,
        planUntil: null,
        verified: true,
        cart: [],
        choices: [],
        choicesSent: null,
        fees: [],
        payments: [],
      };
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return {};
  }
}

function makeRefCode(name: string, existing: Set<string>): string {
  const base = (name.replace(/[^A-Za-z]/g, "").toUpperCase() || "SCHOLAR").slice(0, 6);
  let code = "";
  do {
    code = `${base}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  } while (existing.has(code));
  return code;
}

export function getCurrentAccount(): ScAccountMeta | null {
  if (typeof window === "undefined") return null;
  const all = getAllAccounts();
  let activeEmail = "";
  try {
    activeEmail = (localStorage.getItem(ACTIVE_EMAIL_KEY) || "").toLowerCase();
  } catch {}

  if (activeEmail && all[activeEmail]) {
    return all[activeEmail];
  }

  // Fallback sync from Django auth `user` in localStorage
  try {
    const userStr = localStorage.getItem("user");
    const token = localStorage.getItem("auth_token") || localStorage.getItem("token");
    if (userStr && token) {
      const u = JSON.parse(userStr) as {
        username?: string;
        email?: string;
        first_name?: string;
        last_name?: string;
        student_profile?: { is_premium?: boolean };
      };
      const email = (u.email || `${u.username || "student"}@scholarchina.local`).toLowerCase();
      const savedRole = (localStorage.getItem("portal_role") as ScRole) || "student";
      if (!all[email]) {
        const codes = new Set(Object.values(all).map((a) => a.refCode || "").filter(Boolean));
        const displayName =
          [u.first_name, u.last_name].filter(Boolean).join(" ").trim() || u.username || "Student";
        all[email] = {
          email,
          name: displayName,
          phone: "",
          role: savedRole,
          plan: u.student_profile?.is_premium ? "student" : null,
          planUntil: u.student_profile?.is_premium
            ? new Date(Date.now() + 365 * 86400000).toISOString()
            : null,
          refCode: makeRefCode(displayName, codes),
          cart: [],
          choices: [],
          choicesSent: null,
          fees: [],
          payments: [],
        };
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(all));
      }
      localStorage.setItem(ACTIVE_EMAIL_KEY, email);
      return all[email];
    }
  } catch {}

  return null;
}

export function upsertAccount(
  partial: Partial<ScAccountMeta> & { email: string }
): ScAccountMeta {
  const email = partial.email.trim().toLowerCase();
  const all = getAllAccounts();
  const codes = new Set(Object.values(all).map((a) => a.refCode || "").filter(Boolean));
  const prev = all[email];
  const name = partial.name ?? prev?.name ?? email.split("@")[0];

  const merged: ScAccountMeta = {
    email,
    name,
    phone: partial.phone ?? prev?.phone ?? "",
    role: partial.role ?? prev?.role ?? "student",
    plan: partial.plan !== undefined ? partial.plan : (prev?.plan ?? null),
    planUntil: partial.planUntil !== undefined ? partial.planUntil : (prev?.planUntil ?? null),
    org: partial.org ?? prev?.org,
    category: partial.category ?? prev?.category,
    country: partial.country ?? prev?.country ?? "Morocco",
    uniId: partial.uniId !== undefined ? partial.uniId : prev?.uniId,
    jobTitle: partial.jobTitle ?? prev?.jobTitle,
    verified: partial.verified ?? prev?.verified ?? false,
    studentId: partial.studentId ?? prev?.studentId,
    quizDone: partial.quizDone !== undefined ? partial.quizDone : (prev?.quizDone ?? false),
    alerts: partial.alerts ?? prev?.alerts ?? {
      email: true,
      whatsapp: Boolean(partial.phone ?? prev?.phone),
      phone: partial.phone ?? prev?.phone ?? "",
      days: [30, 7, 1],
    },
    refCode: prev?.refCode || partial.refCode || makeRefCode(name, codes),
    referredBy: partial.referredBy ?? prev?.referredBy,
    refDiscount: partial.refDiscount ?? prev?.refDiscount ?? 0,
    refCash: partial.refCash ?? prev?.refCash ?? 0,
    refFriends: partial.refFriends ?? prev?.refFriends ?? [],
    cart: partial.cart ?? prev?.cart ?? [],
    choices: partial.choices ?? prev?.choices ?? [],
    choicesSent: partial.choicesSent !== undefined ? partial.choicesSent : (prev?.choicesSent ?? null),
    fees: partial.fees ?? prev?.fees ?? [],
    payments: partial.payments ?? prev?.payments ?? [],
    payoutMethod: partial.payoutMethod ?? prev?.payoutMethod,
  };

  all[email] = merged;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(all));
    } catch {}
  }
  emitStoreChange();
  return merged;
}

export function setActiveSession(account: ScAccountMeta) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACTIVE_EMAIL_KEY, account.email.toLowerCase());
    localStorage.setItem("portal_role", account.role);
    if (!localStorage.getItem("auth_token") && !localStorage.getItem("token")) {
      localStorage.setItem("auth_token", `sc_local_${Date.now()}`);
    }
    const existingUser = localStorage.getItem("user");
    if (!existingUser) {
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: Date.now(),
          username: account.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_"),
          email: account.email,
          first_name: account.name,
          is_staff: account.role === "admin",
          student_profile: { is_premium: Boolean(account.plan) },
        })
      );
    }
  } catch {}
  emitStoreChange();
}

export function clearActiveSession() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ACTIVE_EMAIL_KEY);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("portal_role");
  } catch {}
  emitStoreChange();
}

export function isPlanActive(acc: ScAccountMeta | null): boolean {
  if (!acc || acc.role !== "student" || !acc.plan || !acc.planUntil) return false;
  return new Date(acc.planUntil).getTime() > Date.now();
}

export function isPremiumStudent(acc: ScAccountMeta | null): boolean {
  return Boolean(acc && isPlanActive(acc) && acc.plan === "premium");
}

export function homeRouteFor(acc: ScAccountMeta | null): string {
  if (!acc) return "/";
  if (acc.role === "admin") return "/admin";
  if (acc.role === "provider") return "/provider-portal";
  if (acc.role === "university") return "/university-portal";
  return isPlanActive(acc) ? "/student-portal" : "/plans";
}

export function activateStudentPlan(
  planKind: "student" | "premium" | "upgrade",
  amountPaid: number
): ScAccountMeta | null {
  const cur = getCurrentAccount();
  if (!cur) return null;
  const targetPlan: "student" | "premium" =
    planKind === "upgrade" || planKind === "premium" ? "premium" : "student";
  const until = new Date(Date.now() + 365 * 86400000).toISOString();
  const label =
    planKind === "upgrade"
      ? "Upgrade to Premium Plan"
      : targetPlan === "premium"
      ? "Premium Plan ($499)"
      : "Student Plan ($99)";

  // Reward referrer if applicable
  if (cur.referredBy) {
    const all = getAllAccounts();
    const refAcc = all[cur.referredBy];
    if (refAcc) {
      const updatedFriends = (refAcc.refFriends || []).map((f) =>
        f.email === cur.email ? { ...f, bought: true } : f
      );
      upsertAccount({
        email: refAcc.email,
        refCash: (refAcc.refCash || 0) + 20,
        refFriends: updatedFriends,
      });
    }
  }

  const updated = upsertAccount({
    email: cur.email,
    plan: targetPlan,
    planUntil: until,
    refDiscount: 0,
    payments: [
      ...(cur.payments || []),
      { id: `pay_${Date.now()}`, amount: amountPaid, label, date: new Date().toISOString() },
    ],
  });

  recordOutboxEmail({
    to: cur.email,
    name: cur.name,
    kind: "plan_activated",
    subject: `ScholarChina — ${label} Activated`,
    body: `Hello ${cur.name},\n\nYour ${label} ($${amountPaid}) is now active until ${new Date(until).toLocaleDateString()}.\nStudent ID: ${cur.studentId || "Assigned in dashboard"}\n\n— ScholarChina Admissions Team`,
    deliveryMode: "logged",
  });

  // Sync legacy paid_vip_accounts so scholarship cards unlock immediately
  try {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const u = JSON.parse(userStr) as { username?: string; student_profile?: { is_premium?: boolean } };
      const paid = JSON.parse(localStorage.getItem("paid_vip_accounts") || "[]") as string[];
      const uname = (u.username || cur.email.split("@")[0]).toLowerCase();
      if (!paid.includes(uname)) paid.push(uname);
      localStorage.setItem("paid_vip_accounts", JSON.stringify(paid));
      u.student_profile = { ...(u.student_profile || {}), is_premium: true };
      localStorage.setItem("user", JSON.stringify(u));
    }
  } catch {}

  return updated;
}

export function applyReferralCode(code: string): { ok: boolean; error?: string } {
  const cur = getCurrentAccount();
  if (!cur) return { ok: false, error: "Please log in first." };
  const clean = code.trim().toUpperCase();
  if (!clean) return { ok: false, error: "Enter a referral code." };
  const all = getAllAccounts();
  const match = Object.values(all).find((a) => (a.refCode || "").toUpperCase() === clean);
  if (!match) return { ok: false, error: "Invalid referral code." };
  if (match.email === cur.email) return { ok: false, error: "You cannot use your own code." };

  upsertAccount({
    email: cur.email,
    referredBy: match.email,
    refDiscount: 20,
  });
  const friends = match.refFriends || [];
  if (!friends.some((f) => f.email === cur.email)) {
    upsertAccount({
      email: match.email,
      refFriends: [
        ...friends,
        { email: cur.email, name: cur.name, date: new Date().toISOString(), bought: false },
      ],
    });
  }
  return { ok: true };
}

// ── Cart & Service Orders ─────────────────────────────────────────────
export function toggleCartItem(serviceId: string): string[] {
  const cur = getCurrentAccount();
  if (!cur) return [];
  const next = cur.cart.includes(serviceId)
    ? cur.cart.filter((id) => id !== serviceId)
    : [...cur.cart, serviceId];
  upsertAccount({ email: cur.email, cart: next });
  return next;
}

export function getAllOrders(): ScServiceOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as ScServiceOrder[]) : [];
  } catch {
    return [];
  }
}

export function createServiceOrders(items: {
  serviceId: string;
  serviceTitle: string;
  price: number;
  providerEmail?: string;
  providerName: string;
  includedInPremium?: boolean;
  note?: string;
}[]): ScServiceOrder[] {
  const cur = getCurrentAccount();
  if (!cur) return [];
  const all = getAllOrders();
  const created: ScServiceOrder[] = items.map((it, idx) => ({
    id: `ORD-${Date.now().toString(36).toUpperCase()}-${idx + 1}`,
    serviceId: it.serviceId,
    serviceTitle: it.serviceTitle,
    providerEmail: it.providerEmail,
    providerName: it.providerName,
    studentEmail: cur.email,
    studentName: cur.name,
    price: it.price,
    includedInPremium: it.includedInPremium,
    status: "paid",
    note: it.note,
    createdAt: new Date().toISOString(),
    messages: [
      {
        by: "team",
        text: "Order received! Our advisor / verified partner will begin shortly.",
        date: new Date().toISOString(),
      },
    ],
  }));
  const nextAll = [...created, ...all];
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(nextAll));
  } catch {}
  upsertAccount({ email: cur.email, cart: [] });
  emitStoreChange();
  return created;
}

export function updateServiceOrder(
  orderId: string,
  updater: (o: ScServiceOrder) => ScServiceOrder
) {
  let deliveredOrder: ScServiceOrder | null = null;
  const next = getAllOrders().map((o) => {
    if (o.id !== orderId) return o;
    const updated = updater(o);
    if (o.status !== "delivered" && updated.status === "delivered") {
      deliveredOrder = updated;
    }
    return updated;
  });
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  } catch {}
  if (deliveredOrder) {
    const ord: ScServiceOrder = deliveredOrder;
    recordOutboxEmail({
      to: ord.studentEmail,
      name: ord.studentName,
      kind: "order_delivered",
      subject: `ScholarChina — Your service "${ord.serviceTitle}" has been delivered`,
      body: `Hello ${ord.studentName},\n\n${ord.providerName} has marked your order (${ord.id}: ${ord.serviceTitle}) as delivered. Please review it in your Cart & Service Orders page.\n\n— ScholarChina Team`,
      deliveryMode: "logged",
    });
  }
  emitStoreChange();
}

// ── Partner Listings ──────────────────────────────────────────────────
export function getPartnerListings(): ScPartnerListing[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LISTINGS_KEY);
    if (raw) return JSON.parse(raw) as ScPartnerListing[];
    const seeded: ScPartnerListing[] = [
      {
        id: "pl-1",
        ownerEmail: "partner@rabat-translate.ma",
        company: "Atlas Sworn Translation Office (Rabat)",
        category: "translation",
        name: "Sworn Chinese + English Diploma & Transcript Pack",
        desc: "Certified red-seal translation accepted by CSC & all 102 Chinese universities (48h delivery).",
        price: 55,
        verified: true,
        createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
      },
      {
        id: "pl-2",
        ownerEmail: "pickup@beijing-welcome.cn",
        company: "ChinaStudent Arrival Desk (Beijing & Shanghai)",
        category: "pickup",
        name: "PEK / PKX / PVG Airport Meet + SIM Card + Campus Check-in",
        desc: "Bilingual resident meets you at arrival gate, sets up Chinese SIM/Alipay, and escorts you to dorm.",
        price: 60,
        verified: true,
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      },
    ];
    localStorage.setItem(LISTINGS_KEY, JSON.stringify(seeded));
    return seeded;
  } catch {
    return [];
  }
}

export function addPartnerListing(listing: Omit<ScPartnerListing, "id" | "createdAt">) {
  const all = getPartnerListings();
  const item: ScPartnerListing = {
    ...listing,
    id: `pl-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(LISTINGS_KEY, JSON.stringify([item, ...all]));
  } catch {}
  emitStoreChange();
  return item;
}

export function deletePartnerListing(id: string) {
  const next = getPartnerListings().filter((l) => l.id !== id);
  try {
    localStorage.setItem(LISTINGS_KEY, JSON.stringify(next));
  } catch {}
  emitStoreChange();
}

// ── University News & Announcements ───────────────────────────────────
export function getUniversityNews(): ScUniversityPost[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(NEWS_KEY);
    if (raw) return JSON.parse(raw) as ScUniversityPost[];
    const seeded: ScUniversityPost[] = [
      {
        id: "ann-1",
        ownerEmail: "admissions@tsinghua.edu.cn",
        uniId: 1,
        uniName: "Tsinghua University",
        type: "admission",
        title: "September 2027 Graduate & CSC Type B Applications Open",
        body: "International applicants for Master's and Doctoral programs in Engineering, Computer Science, and Public Policy may now submit online applications through the Tsinghua Graduate Admissions Portal.",
        deadline: "2027-02-28",
        link: "https://www.tsinghua.edu.cn/en/",
        date: new Date(Date.now() - 2 * 86400000).toISOString(),
        views: 142,
        interestedEmails: [],
      },
      {
        id: "ann-2",
        ownerEmail: "global@zju.edu.cn",
        uniId: 56,
        uniName: "Zhejiang University",
        type: "event",
        title: "Online Info Session: English-Taught STEM & Medicine Scholarships",
        body: "Join Zhejiang University's International College admissions officers for a live Q&A covering CSC agency number 10335, supervisor pre-admission letters, and campus housing in Hangzhou.",
        deadline: "2027-01-25",
        link: "https://www.zju.edu.cn/english/",
        date: new Date(Date.now() - 4 * 86400000).toISOString(),
        views: 98,
        interestedEmails: [],
      },
      {
        id: "ann-3",
        ownerEmail: "isc@sjtu.edu.cn",
        uniId: 2,
        uniName: "Shanghai Jiao Tong University",
        type: "scholarship",
        title: "SJTU International Graduate & Shanghai Government Full Scholarships",
        body: "Full tuition waiver, on-campus accommodation, and monthly living stipend (3,000–3,500 CNY) available for outstanding 2027 international candidates.",
        deadline: "2027-03-15",
        link: "https://en.sjtu.edu.cn/",
        date: new Date(Date.now() - 6 * 86400000).toISOString(),
        views: 119,
        interestedEmails: [],
      },
    ];
    localStorage.setItem(NEWS_KEY, JSON.stringify(seeded));
    return seeded;
  } catch {
    return [];
  }
}

export function publishUniversityPost(
  post: Omit<ScUniversityPost, "id" | "date" | "views" | "interestedEmails">
) {
  const all = getUniversityNews();
  const created: ScUniversityPost = {
    ...post,
    id: `ann-${Date.now().toString(36)}`,
    date: new Date().toISOString(),
    views: 1,
    interestedEmails: [],
  };
  try {
    localStorage.setItem(NEWS_KEY, JSON.stringify([created, ...all]));
  } catch {}
  emitStoreChange();
  return created;
}

export function togglePostInterest(postId: string, userEmail: string) {
  const all = getUniversityNews().map((p) => {
    if (p.id !== postId) return p;
    const exists = p.interestedEmails.includes(userEmail);
    return {
      ...p,
      views: p.views + 1,
      interestedEmails: exists
        ? p.interestedEmails.filter((e) => e !== userEmail)
        : [...p.interestedEmails, userEmail],
    };
  });
  try {
    localStorage.setItem(NEWS_KEY, JSON.stringify(all));
  } catch {}
  emitStoreChange();
}

export function deleteUniversityPost(postId: string) {
  const next = getUniversityNews().filter((p) => p.id !== postId);
  try {
    localStorage.setItem(NEWS_KEY, JSON.stringify(next));
  } catch {}
  emitStoreChange();
}

// ── My 3 Choices Helpers ──────────────────────────────────────────────
export function addStudentChoice(choice: {
  kind: "university" | "scholarship";
  id: number;
  title: string;
  subtitle: string;
}): { ok: boolean; message: string } {
  const cur = getCurrentAccount();
  if (!cur) return { ok: false, message: "Please sign in first." };
  if (cur.choices.some((c) => c.kind === choice.kind && c.id === choice.id)) {
    return { ok: false, message: "Already in your 3 choices." };
  }
  if (cur.choices.length >= 3) {
    return { ok: false, message: "You already picked 3 choices. Remove one in My 3 Choices first." };
  }
  const next: ScChoiceItem[] = [
    ...cur.choices,
    {
      ...choice,
      stage: 0,
      result: "pending",
      updates: [
        {
          date: new Date().toISOString(),
          text: "Added to your 3 target choices.",
        },
      ],
      docs: [
        { name: "Passport (valid 12+ months)", sent: false },
        { name: "Apostilled diploma & transcripts", sent: false },
        { name: "Foreigner Physical Examination Form", sent: false },
      ],
    },
  ];
  upsertAccount({ email: cur.email, choices: next });
  return { ok: true, message: "Added to My 3 Choices!" };
}
