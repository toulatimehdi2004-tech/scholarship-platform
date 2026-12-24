"use client";

import { useState, useMemo } from "react";
import {
  FileText,
  Copy,
  Check,
  Download,
  Sparkles,
  BookOpen,
  Microscope,
  Mail,
  PenLine,
  UserCheck,
  Landmark,
  ScrollText,
} from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import { useLang } from "@/lib/i18n";

interface FieldDef {
  key: string;
  label: { en: string; fr: string; ar: string };
  placeholder: string;
  multiline?: boolean;
}

const FIELDS: Record<string, FieldDef> = {
  name: {
    key: "name",
    label: { en: "Your full name", fr: "Votre nom complet", ar: "اسمك الكامل" },
    placeholder: "Mehdi Benali",
  },
  program: {
    key: "program",
    label: { en: "Target program", fr: "Programme visé", ar: "البرنامج المستهدف" },
    placeholder: "Master's in Computer Science",
  },
  uni: {
    key: "uni",
    label: { en: "Target university", fr: "Université visée", ar: "الجامعة المستهدفة" },
    placeholder: "Zhejiang University",
  },
  degree: {
    key: "degree",
    label: { en: "Current degree & school", fr: "Diplôme actuel et établissement", ar: "شهادتك الحالية ومؤسستك" },
    placeholder: "Bachelor of Science in Software Engineering, Mohammed V University",
  },
  bg: {
    key: "bg",
    label: { en: "Academic background, GPA & projects", fr: "Parcours, GPA et projets", ar: "المسار الدراسي، المعدل والمشاريع" },
    placeholder: "GPA 16.4/20 (3.7/4.0). Built an AI medical imaging project and completed a 6-month engineering internship.",
    multiline: true,
  },
  why: {
    key: "why",
    label: { en: "Why China & this university", fr: "Pourquoi la Chine et cette université", ar: "لماذا الصين وهذه الجامعة" },
    placeholder: "China leads global innovation in AI and smart infrastructure, and this university's labs align directly with my research goals.",
    multiline: true,
  },
  plan: {
    key: "plan",
    label: { en: "Study / research focus", fr: "Axe d'études ou de recherche", ar: "محور الدراسة أو البحث" },
    placeholder: "Distributed machine learning systems and energy-efficient edge computing.",
    multiline: true,
  },
  goals: {
    key: "goals",
    label: { en: "Career goals after graduation", fr: "Objectifs après le diplôme", ar: "أهدافك المهنية بعد التخرج" },
    placeholder: "Lead AI research projects bridging Morocco and China in green technology.",
    multiline: true,
  },
  topic: {
    key: "topic",
    label: { en: "Research title / topic", fr: "Sujet de recherche", ar: "عنوان / موضوع البحث" },
    placeholder: "Federated Learning for Low-Power Medical Diagnostics",
  },
  methods: {
    key: "methods",
    label: { en: "Methods & methodology", fr: "Méthodologie", ar: "المنهجية والأدوات" },
    placeholder: "Quantitative benchmarking using PyTorch, real-world clinical datasets, and privacy-preserving aggregation.",
    multiline: true,
  },
  prof: {
    key: "prof",
    label: { en: "Professor's last name", fr: "Nom du professeur", ar: "اسم الأستاذ العائلي" },
    placeholder: "Zhang",
  },
  area: {
    key: "area",
    label: { en: "Professor's research area", fr: "Domaine de recherche du professeur", ar: "مجال بحث الأستاذ" },
    placeholder: "Computer Vision & Autonomous Robotics",
  },
  referee: {
    key: "referee",
    label: { en: "Referee's full name", fr: "Nom du professeur référent", ar: "اسم الأستاذ المزكّي" },
    placeholder: "Prof. Karim El Fassi",
  },
  referee_title: {
    key: "referee_title",
    label: { en: "Referee's title & institution", fr: "Titre et établissement du référent", ar: "صفة المزكّي ومؤسسته" },
    placeholder: "Associate Professor of Computer Science, ENSIAS Rabat",
  },
  relation: {
    key: "relation",
    label: { en: "How the referee knows you", fr: "Lien avec le référent", ar: "كيف يعرفك المزكّي" },
    placeholder: "his/her thesis supervisor and algorithms professor for two academic years",
  },
  strengths: {
    key: "strengths",
    label: { en: "Key strengths to highlight", fr: "Points forts confirmés", ar: "نقاط القوة التي يؤكدها" },
    placeholder: "Consistently ranked in the top 5% of the cohort, demonstrating exceptional analytical rigor, independent research skills, and teamwork.",
    multiline: true,
  },
  education: {
    key: "education",
    label: { en: "Education (years, school, degree, grade)", fr: "Formation (années, école, diplôme, mention)", ar: "التكوين (السنوات، المؤسسة، الشهادة، الميزة)" },
    placeholder: "2022–2026 | B.Sc. Computer Science, Mohammed V University, Rabat — 16.4/20 (Très Bien)",
    multiline: true,
  },
  experience: {
    key: "experience",
    label: { en: "Experience, internships & projects", fr: "Expériences, stages et projets", ar: "الخبرات، التداريب والمشاريع" },
    placeholder: "2025 | Software Engineering Intern, Casablanca — Built data pipeline reducing latency by 35%.",
    multiline: true,
  },
  skills: {
    key: "skills",
    label: { en: "Skills & languages", fr: "Compétences et langues", ar: "المهارات واللغات" },
    placeholder: "Python, TypeScript, PyTorch, SQL | Languages: English (IELTS 7.0), French (Fluent), Arabic (Native), Chinese (HSK 3)",
    multiline: true,
  },
  sponsor: {
    key: "sponsor",
    label: { en: "Financial sponsor's name", fr: "Nom du garant financier", ar: "اسم الكفيل المالي" },
    placeholder: "Ahmed Benali",
  },
  relation_s: {
    key: "relation_s",
    label: { en: "Sponsor's relation to you", fr: "Lien avec le garant", ar: "صلة الكفيل بك" },
    placeholder: "father",
  },
  amount: {
    key: "amount",
    label: { en: "Annual guaranteed amount", fr: "Montant annuel garanti", ar: "المبلغ السنوي المضمون" },
    placeholder: "$8,000 USD / 80,000 MAD",
  },
};

interface TemplateDef {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  title: { en: string; fr: string; ar: string };
  fields: string[];
  body: string;
}

const TEMPLATES: TemplateDef[] = [
  {
    id: "study_plan",
    icon: BookOpen,
    badge: "CSC Required",
    title: { en: "Study Plan (CSC)", fr: "Plan d'Études (CSC)", ar: "خطة الدراسة (CSC)" },
    fields: ["name", "program", "uni", "degree", "bg", "why", "plan", "goals"],
    body: `STUDY PLAN
{name} — {program}, {uni}

1. Introduction
My name is {name}. I hold {degree} and I am applying for the {program} at {uni} under the Chinese Government Scholarship (CSC).

2. Academic Background
{bg}

3. Why China and {uni}
{why}

4. Study and Research Plan
{plan}

Year 1: Complete core coursework, strengthen Chinese language proficiency, and conduct an extensive literature review with my academic advisor.
Year 2: Execute experimental research, publish peer-reviewed findings, and complete my thesis defense with distinction.

5. Career Goals
{goals}

6. Conclusion
I am fully committed to respecting Chinese laws and university regulations, completing my degree on schedule, and serving as a positive academic bridge between my home country and China.

Sincerely,
{name}`,
  },
  {
    id: "research",
    icon: Microscope,
    badge: "Master / PhD",
    title: { en: "Research Proposal", fr: "Projet de Recherche", ar: "مقترح بحث علمي" },
    fields: ["name", "program", "uni", "topic", "bg", "methods", "goals"],
    body: `RESEARCH PROPOSAL
Applicant: {name}
Target Program: {program} at {uni}

Title: {topic}

1. Background and Problem Statement
{bg}

2. Research Questions
- How can current methodologies in {topic} be improved for higher accuracy and efficiency?
- What empirical metrics validate the proposed framework in real-world deployments?

3. Methodology
{methods}

4. Proposed Timeline
- Semesters 1–2: Literature review, coursework, and dataset/lab preparation.
- Semesters 3–4: Experimental design, implementation, and iterative evaluation.
- Semesters 5–6: Paper submission to international journals/conferences and thesis defense.

5. Expected Outcomes & Impact
{goals}

6. References
[Insert 5–10 recent peer-reviewed references relevant to {topic}]`,
  },
  {
    id: "motivation",
    icon: ScrollText,
    badge: "1-Page Letter",
    title: { en: "Motivation Letter", fr: "Lettre de Motivation", ar: "رسالة التحفيز" },
    fields: ["name", "program", "uni", "degree", "bg", "why", "goals"],
    body: `Dear Admissions Committee of {uni},

I am writing to express my strong interest in applying for the {program} at {uni}. I hold {degree} and am eager to pursue the next stage of my academic development in China.

{bg}

{why}

After graduation, my objective is to {goals}

Thank you very much for considering my application. I look forward to the opportunity to contribute to the international academic community at {uni}.

Sincerely,
{name}`,
  },
  {
    id: "prof_email",
    icon: Mail,
    badge: "Pre-Admission",
    title: { en: "Email to a Professor", fr: "E-mail à un Professeur", ar: "رسالة إلى مشرف جامعي" },
    fields: ["name", "prof", "uni", "area", "program", "bg"],
    body: `Subject: Prospective {program} Student — Research Interest in {area}

尊敬的{prof}教授，您好！

Dear Professor {prof},

My name is {name}. {bg}

I have carefully read about your research on {area} at {uni}, and it aligns closely with the academic work I wish to pursue. I am applying for the {program} (Chinese Government Scholarship / University Scholarship) and would be deeply honored to join your research group.

Would you consider supervising my application and providing a pre-admission / acceptance letter if my background fits your laboratory's needs? I have attached my CV, academic transcripts, and a brief research outline for your review.

Thank you very much for your valuable time and consideration.

Best regards,
{name}`,
  },
  {
    id: "recommendation",
    icon: UserCheck,
    badge: "2 Letters Needed",
    title: { en: "Recommendation Letter Draft", fr: "Lettre de Recommandation (Brouillon)", ar: "مسودة رسالة توصية" },
    fields: ["name", "referee", "referee_title", "relation", "strengths", "program", "uni"],
    body: `LETTER OF RECOMMENDATION

To the Admissions Committee of {uni},

I am {referee}, {referee_title}. I have known {name} as {relation}, and it is my sincere pleasure to support their application to the {program} at {uni}.

{strengths}

Based on their academic dedication, intellectual curiosity, and personal integrity, I am confident that {name} will excel in an international research environment in China. I recommend {name} for admission and scholarship consideration without reservation.

Please feel free to contact me if you require any further information.

Sincerely,
{referee}
{referee_title}
[Official Signature, University Stamp, Date, Institutional Email & Phone]`,
  },
  {
    id: "cv",
    icon: FileText,
    badge: "Academic Format",
    title: { en: "Academic CV", fr: "CV Académique", ar: "سيرة ذاتية أكاديمية" },
    fields: ["name", "education", "experience", "skills"],
    body: `{name}
[Email Address] · [Phone / WhatsApp] · [City, Country] · [LinkedIn / GitHub]

EDUCATION
{education}

EXPERIENCE & ACADEMIC PROJECTS
{experience}

TECHNICAL SKILLS & LANGUAGES
{skills}

HONORS & REFERENCES
- Available upon request (Two academic recommendation letters enclosed).`,
  },
  {
    id: "sponsor",
    icon: Landmark,
    badge: "Visa / Self-Funded",
    title: { en: "Financial Support Letter", fr: "Attestation de Prise en Charge", ar: "رسالة الكفالة المالية" },
    fields: ["name", "sponsor", "relation_s", "amount", "program", "uni"],
    body: `FINANCIAL SUPPORT & SPONSORSHIP LETTER

To Whom It May Concern (Admissions Office of {uni} & Chinese Visa Center),

I, {sponsor}, {relation_s} of {name}, hereby confirm that I am financially able and willing to sponsor {name} throughout their studies in the {program} at {uni} in China.

I guarantee financial coverage for tuition, accommodation, living expenses, and travel up to {amount} per academic year for the full duration of the program.

Enclosed: Official bank balance certificate / last 6 months bank statement and copy of sponsor's national ID.

Sincerely,
{sponsor}
[Signature, Date, Phone Number, National ID / Passport Number]`,
  },
];

export default function WritingStudioPage() {
  const { lang } = useLang();
  const [selectedId, setSelectedId] = useState<string>("study_plan");
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const activeTpl = TEMPLATES.find((tpl) => tpl.id === selectedId) || TEMPLATES[0];

  const renderedText = useMemo(() => {
    let out = activeTpl.body;
    for (const fieldKey of activeTpl.fields) {
      const val = (values[fieldKey] || "").trim() || FIELDS[fieldKey]?.placeholder || `[${fieldKey}]`;
      out = out.split(`{${fieldKey}}`).join(val);
    }
    return out;
  }, [activeTpl, values]);

  const wordCount = useMemo(
    () => renderedText.trim().split(/\s+/).filter(Boolean).length,
    [renderedText]
  );

  const fillDemoExample = () => {
    const filled: Record<string, string> = { ...values };
    for (const k of activeTpl.fields) {
      filled[k] = FIELDS[k]?.placeholder || "";
    }
    setValues(filled);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(renderedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleDownload = () => {
    const blob = new Blob([renderedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ScholarChina_${activeTpl.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  return (
    <div className="min-h-screen bg-[#060a14] text-slate-100 flex flex-col lg:flex-row antialiased">
      <StudentSidebar activeTab="writing-studio" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-[11px] font-mono font-bold mb-2">
              <PenLine className="w-3.5 h-3.5" />
              7 APPLICATION DOCUMENTS · 100% OFFLINE STUDIO
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {lang === "ar"
                ? "استوديو كتابة وثائق المنحة الصينية (7 نماذج)"
                : lang === "fr"
                ? "Studio de Rédaction — 7 Documents Officiels CSC"
                : "Scholarship Writing Studio (7 Essential Documents)"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {lang === "ar"
                ? "أنشئ خطة الدراسة، مقترح البحث، رسالة الأستاذ، التوصية، السيرة الذاتية ورسالة الكفالة في دقائق."
                : lang === "fr"
                ? "Rédigez votre Plan d'Études, Projet de Recherche, E-mail Professeur, Recommandation, CV et Prise en Charge."
                : "Generate your CSC Study Plan, Research Proposal, Motivation Letter, Professor Email, Recommendation Draft, Academic CV & Financial Support Letter."}
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoExample}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-indigo-300 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "ملء بمثال جاهز" : lang === "fr" ? "Remplir un exemple" : "Fill Sample Profile"}</span>
          </button>
        </div>

        {/* Document Picker Strip (7 documents) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            const active = tpl.id === activeTpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  active
                    ? "bg-indigo-600/25 border-indigo-400 text-white shadow-lg shadow-indigo-500/15"
                    : "bg-[#0c1324] border-white/10 text-slate-300 hover:border-indigo-400/40 hover:bg-white/[0.06]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`w-4 h-4 ${active ? "text-indigo-300" : "text-slate-400"}`} />
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/5 text-slate-400">
                    {tpl.badge}
                  </span>
                </div>
                <span className="text-xs font-bold leading-snug">{tpl.title[l]}</span>
              </button>
            );
          })}
        </div>

        {/* 2-Column Builder & Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Form Inputs */}
          <div className="lg:col-span-5 rounded-3xl bg-[#0c1324] border border-white/10 p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-white border-b border-white/10 pb-3">
              {activeTpl.title[l]} —{" "}
              <span className="text-indigo-300">
                {lang === "ar" ? "أدخل معلوماتك" : lang === "fr" ? "Vos informations" : "Your Details"}
              </span>
            </h2>

            {activeTpl.fields.map((fieldKey) => {
              const f = FIELDS[fieldKey];
              if (!f) return null;
              return (
                <div key={fieldKey}>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1.5">
                    {f.label[l]}
                  </label>
                  {f.multiline ? (
                    <textarea
                      rows={3}
                      value={values[fieldKey] || ""}
                      onChange={(e) => setValues((prev) => ({ ...prev, [fieldKey]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070d1c] border border-white/10 text-xs text-white placeholder:text-slate-500 outline-none focus:border-indigo-400 resize-y"
                    />
                  ) : (
                    <input
                      type="text"
                      value={values[fieldKey] || ""}
                      onChange={(e) => setValues((prev) => ({ ...prev, [fieldKey]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070d1c] border border-white/10 text-xs text-white placeholder:text-slate-500 outline-none focus:border-indigo-400"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Live Formatted Document Preview */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0c1324] border border-indigo-500/30 p-5 space-y-4 sticky top-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-white">{activeTpl.title[l]}</h2>
                <p className="text-[11px] text-slate-400 font-mono">
                  {wordCount} words · Ready for CSC / University Portal
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copied
                      ? lang === "ar"
                        ? "تم النسخ!"
                        : "Copied!"
                      : lang === "ar"
                      ? "نسخ النص"
                      : lang === "fr"
                      ? "Copier"
                      : "Copy Text"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>.TXT</span>
                </button>
              </div>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] leading-relaxed text-slate-100 bg-[#070c19] border border-white/10 rounded-2xl p-5 min-h-[420px] max-h-[620px] overflow-y-auto">
              {renderedText}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}
