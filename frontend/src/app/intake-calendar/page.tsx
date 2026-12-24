"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Circle, Clock, ArrowRight, Sparkles } from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import UniversityLogo from "@/components/UniversityLogo";
import { useLang } from "@/lib/i18n";

interface MonthDeadline {
  universityId: number;
  universityName: string;
  title: string;
  date: string;
}

interface IntakeMonth {
  id: string;
  year: number;
  monthIndex: number; // 0-11
  label: { en: string; fr: string; ar: string };
  tasks: { id: string; en: string; fr: string; ar: string }[];
  deadlineCount: number;
  featuredDeadlines: MonthDeadline[];
}

const INTAKE_MONTHS: IntakeMonth[] = [
  {
    id: "2026-09",
    year: 2026,
    monthIndex: 8,
    label: { en: "September 2026", fr: "Septembre 2026", ar: "شتنبر 2026" },
    tasks: [
      { id: "m1-1", en: "Choose your degree level and target field of study", fr: "Choisir votre niveau et filière d'études", ar: "تحديد المستوى الدراسي والتخصص المطلوب" },
      { id: "m1-2", en: "Shortlist 5–10 universities and check HSK / IELTS / CSCA requirements", fr: "Présélectionner 5 à 10 universités et vérifier HSK / IELTS / CSCA", ar: "اختيار 5 إلى 10 جامعات والتحقق من شروط اللغة وCSCA" },
    ],
    deadlineCount: 0,
    featuredDeadlines: [],
  },
  {
    id: "2026-10",
    year: 2026,
    monthIndex: 9,
    label: { en: "October 2026", fr: "Octobre 2026", ar: "أكتوبر 2026" },
    tasks: [
      { id: "m2-1", en: "Book your IELTS, HSK, or CSCA exam seat early", fr: "Réserver tôt votre examen IELTS, HSK ou CSCA", ar: "حجز موعد اختبار IELTS أو HSK أو CSCA مبكراً" },
      { id: "m2-2", en: "Check your passport is valid until at least September 2028", fr: "Vérifier que votre passeport est valide jusqu'en 2028", ar: "التأكد من صلاحية جواز السفر حتى 2028 على الأقل" },
    ],
    deadlineCount: 0,
    featuredDeadlines: [],
  },
  {
    id: "2026-11",
    year: 2026,
    monthIndex: 10,
    label: { en: "November 2026", fr: "Novembre 2026", ar: "نونبر 2026" },
    tasks: [
      { id: "m3-1", en: "Apostille and swear-translate your diploma and transcripts", fr: "Apostiller et traduire vos diplômes et relevés", ar: "تصديق الأبوستيل وترجمة الشهادات وكشوف النقط" },
      { id: "m3-2", en: "Ask two professors for signed recommendation letters", fr: "Demander deux lettres de recommandation signées", ar: "طلب رسالتي توصية موقعتين من أستاذين" },
    ],
    deadlineCount: 0,
    featuredDeadlines: [],
  },
  {
    id: "2026-12",
    year: 2026,
    monthIndex: 11,
    label: { en: "December 2026", fr: "Décembre 2026", ar: "دجنبر 2026" },
    tasks: [
      { id: "m4-1", en: "Write your Study Plan / Research Proposal in Writing Studio", fr: "Rédiger votre Plan d'Études / Projet de Recherche", ar: "كتابة خطة الدراسة ومقترح البحث" },
      { id: "m4-2", en: "Complete Foreigner Physical Examination & Police Clearance", fr: "Effectuer la visite médicale et demander le casier judiciaire", ar: "إجراء الفحص الطبي للأجانب واستخراج السجل العدلي" },
      { id: "m4-3", en: "CSC online portal opens — submit early top-tier university applications", fr: "Ouverture du portail CSC — premiers dépôts universitaires", ar: "فتح بوابة CSC الإلكترونية وأول آجال الجامعات الكبرى" },
    ],
    deadlineCount: 11,
    featuredDeadlines: [
      { universityId: 1, universityName: "Tsinghua University", title: "Chinese Government Scholarship (CSC) at Tsinghua", date: "15 Dec 2026" },
      { universityId: 2, universityName: "Shanghai Jiao Tong University", title: "SJTU International Graduate Scholarship", date: "15 Dec 2026" },
    ],
  },
  {
    id: "2027-01",
    year: 2027,
    monthIndex: 0,
    label: { en: "January 2027", fr: "Janvier 2027", ar: "يناير 2027" },
    tasks: [
      { id: "m5-1", en: "Apply for CSC Type A (Embassy) and Type B (Direct University)", fr: "Postuler CSC Type A (Ambassade) et Type B (Universités)", ar: "التقديم لمنحة CSC (النوع A عبر السفارة وB عبر الجامعات)" },
      { id: "m5-2", en: "Email target Chinese professors for Pre-Admission Letters", fr: "Contacter les professeurs pour une lettre de pré-admission", ar: "مراسلة الأساتذة بالصين لطلب خطاب القبول المبدئي" },
    ],
    deadlineCount: 18,
    featuredDeadlines: [
      { universityId: 1, universityName: "Tsinghua University", title: "Schwarzman Scholars Global Fellowship", date: "15 Jan 2027" },
      { universityId: 4, universityName: "Peking University", title: "Yenching Academy & PKU Excellence Grant", date: "31 Jan 2027" },
    ],
  },
  {
    id: "2027-02",
    year: 2027,
    monthIndex: 1,
    label: { en: "February 2027", fr: "Février 2027", ar: "فبراير 2027" },
    tasks: [
      { id: "m6-1", en: "Peak deadline month — finalize all 3 priority university portals", fr: "Pic des dates limites — finaliser vos 3 candidatures prioritaires", ar: "ذروة الآجال — إتمام تقديم اختياراتك الثلاثة الأساسية" },
      { id: "m6-2", en: "Double-check document scans & CSC agency numbers", fr: "Vérifier tous les scans PDF et numéros d'agence CSC", ar: "مراجعة كل الوثائق وأرقام وكالة CSC" },
    ],
    deadlineCount: 147,
    featuredDeadlines: [
      { universityId: 3, universityName: "Chinese Academy of Sciences (UCAS)", title: "ANSO Scholarship for Young Talents (Master & PhD)", date: "15 Feb 2027" },
      { universityId: 56, universityName: "Zhejiang University", title: "ZJU CSC Bilateral & University Program", date: "28 Feb 2027" },
    ],
  },
  {
    id: "2027-03",
    year: 2027,
    monthIndex: 2,
    label: { en: "March 2027", fr: "Mars 2027", ar: "مارس 2027" },
    tasks: [
      { id: "m7-1", en: "Final CSC Type B deadlines across 985 & 211 universities", fr: "Dernières dates limites CSC Type B (985 & 211)", ar: "آخر آجال منح CSC بجامعات 985 و211" },
      { id: "m7-2", en: "Prepare for online university interviews (review Past Applicant Stories)", fr: "Préparer les entretiens en ligne avec les jurys", ar: "الاستعداد للمقابلات عن بُعد مع لجان الجامعات" },
    ],
    deadlineCount: 75,
    featuredDeadlines: [
      { universityId: 21, universityName: "South China University of Technology", title: "SCUT President Scholarship", date: "31 Mar 2027" },
      { universityId: 39, universityName: "UESTC", title: "UESTC Outstanding International Student Grant", date: "31 Mar 2027" },
      { universityId: 79, universityName: "Shandong University", title: "SDU International Student Scholarship", date: "31 Mar 2027" },
    ],
  },
  {
    id: "2027-04",
    year: 2027,
    monthIndex: 3,
    label: { en: "April 2027", fr: "Avril 2027", ar: "أبريل 2027" },
    tasks: [
      { id: "m8-1", en: "Apply to Provincial & Municipal Government Scholarships as backup", fr: "Postuler aux bourses provinciales et municipales en renfort", ar: "التقديم لمنح الحكومات الإقليمية والبلدية كخيارات إضافية" },
      { id: "m8-2", en: "Complete remaining online interviews & technical checks", fr: "Finaliser les entretiens en ligne restants", ar: "إجراء المقابلات المتبقية" },
    ],
    deadlineCount: 306,
    featuredDeadlines: [
      { universityId: 105, universityName: "Zhejiang University of Technology", title: "ZJUT International Chancellor Fellowship", date: "15 Apr 2027" },
      { universityId: 103, universityName: "NUAA", title: "NUAA Aerospace & Aviation Excellence Scholarship", date: "15 Apr 2027" },
      { universityId: 104, universityName: "Hangzhou Dianzi University", title: "Zhejiang Provincial Government Scholarship", date: "30 Apr 2027" },
    ],
  },
  {
    id: "2027-05",
    year: 2027,
    monthIndex: 4,
    label: { en: "May 2027", fr: "Mai 2027", ar: "ماي 2027" },
    tasks: [
      { id: "m9-1", en: "Monitor email and CSC portal status updates daily", fr: "Surveiller vos e-mails et le portail CSC chaque jour", ar: "متابعة بريدك الإلكتروني وبوابة CSC يومياً" },
      { id: "m9-2", en: "Apply for CIS Chinese Language Teacher Scholarships if eligible", fr: "Postuler aux bourses CIS (langue chinoise) si éligible", ar: "التقديم لمنح معلمي اللغة الصينية CIS" },
    ],
    deadlineCount: 42,
    featuredDeadlines: [
      { universityId: 26, universityName: "Nanjing University", title: "Jasmine Jiangsu Provincial Full Scholarship", date: "31 May 2027" },
      { universityId: 74, universityName: "Beijing Language and Culture University", title: "International Chinese Language Teachers (CIS)", date: "15 May 2027" },
    ],
  },
  {
    id: "2027-06",
    year: 2027,
    monthIndex: 5,
    label: { en: "June 2027", fr: "Juin 2027", ar: "يونيو 2027" },
    tasks: [
      { id: "m10-1", en: "Admission results & scholarship offers arrive — confirm your seat", fr: "Réception des résultats d'admission — confirmer votre place", ar: "صدور نتائج القبول والمنح — تأكيد المقعد الجامعي" },
    ],
    deadlineCount: 0,
    featuredDeadlines: [],
  },
  {
    id: "2027-07",
    year: 2027,
    monthIndex: 6,
    label: { en: "July 2027", fr: "Juillet 2027", ar: "يوليوز 2027" },
    tasks: [
      { id: "m11-1", en: "Receive original Admission Notice & JW201 / JW202 visa form", fr: "Recevoir la lettre d'admission et le formulaire JW201/JW202", ar: "استلام شهادة القبول الأصلية واستمارة JW201 / JW202" },
      { id: "m11-2", en: "Compare Morocco–China student flights and book early", fr: "Comparer les vols étudiants Maroc–Chine et réserver tôt", ar: "مقارنة تذاكر الطيران وحجز الرحلة مبكراً" },
    ],
    deadlineCount: 0,
    featuredDeadlines: [],
  },
  {
    id: "2027-08",
    year: 2027,
    monthIndex: 7,
    label: { en: "August 2027", fr: "Août 2027", ar: "غشت 2027" },
    tasks: [
      { id: "m12-1", en: "Apply for your X1 Student Visa at the Chinese Embassy / Visa Center", fr: "Déposer votre demande de visa X1 à l'Ambassade de Chine", ar: "طلب تأشيرة الدراسة X1 بسفارة الصين" },
      { id: "m12-2", en: "Install WeChat, Alipay, maps and pack original apostilled documents", fr: "Installer WeChat, Alipay et préparer tous les originaux en bagage cabine", ar: "تثبيت WeChat وAlipay وتجهيز الوثائق الأصلية" },
    ],
    deadlineCount: 0,
    featuredDeadlines: [],
  },
  {
    id: "2027-09",
    year: 2027,
    monthIndex: 8,
    label: { en: "September 2027", fr: "Septembre 2027", ar: "شتنبر 2027" },
    tasks: [
      { id: "m13-1", en: "Arrive in China, check into campus dorm & register at university", fr: "Arriver en Chine, s'installer au campus et s'inscrire", ar: "الوصول إلى الصين والتسجيل في الجامعة والسكن الجامعي" },
      { id: "m13-2", en: "Convert X1 visa to Residence Permit within 30 days of arrival", fr: "Demander le permis de séjour dans les 30 jours après l'arrivée", ar: "استخراج بطاقة الإقامة الطلابية خلال 30 يوماً من الوصول" },
    ],
    deadlineCount: 0,
    featuredDeadlines: [],
  },
];

const STORAGE_KEY = "sc_intake_2027_checked";

export default function IntakeCalendarPage() {
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const [checked, setChecked] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth();

  const toggleTask = (id: string) => {
    setChecked((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const totalTasks = INTAKE_MONTHS.reduce((sum, m) => sum + m.tasks.length, 0);

  return (
    <div className="min-h-screen bg-[#060a14] text-slate-100 flex flex-col lg:flex-row antialiased">
      <StudentSidebar activeTab="intake-calendar" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-6">
        {/* Hero Header */}
        <div className="rounded-3xl bg-gradient-to-br from-indigo-950/70 via-[#0d152a] to-emerald-950/40 border border-indigo-500/30 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-bold">
                <Calendar className="w-3.5 h-3.5" />
                SEPTEMBER 2027 INTAKE ROADMAP
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {lang === "ar"
                  ? "التقويم الشهري لمنح الصين (دخول شتنبر 2027)"
                  : lang === "fr"
                  ? "Calendrier Mois par Mois — Rentrée Septembre 2027"
                  : "Month-by-Month Timeline for September 2027 Intake"}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {lang === "ar"
                  ? "تابع خطواتك شهراً بشهر من التحضير والأبوستيل إلى آجال منح CSC واستخراج فيزا X1."
                  : lang === "fr"
                  ? "Suivez chaque étape clé : documents, apostille, pics de dates limites CSC, entretiens, JW202 et visa X1."
                  : "Check off each milestone from document apostille and CSC portal openings to interviews, JW202 delivery, and X1 visa."}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#070d1d]/80 border border-white/10 text-center min-w-[150px]">
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {checked.length}/{totalTasks}
              </div>
              <div className="text-[11px] text-slate-400 font-semibold mt-0.5">
                {lang === "ar" ? "خطوة مكتملة" : lang === "fr" ? "Étapes validées" : "Steps Completed"}
              </div>
            </div>
          </div>
        </div>

        {/* Vertical Interactive Timeline */}
        <div className="relative pl-6 sm:pl-8 border-l-2 border-white/10 space-y-5">
          {INTAKE_MONTHS.map((m) => {
            const isNow = m.year === curYear && m.monthIndex === curMonth;
            const isPast = m.year < curYear || (m.year === curYear && m.monthIndex < curMonth);
            return (
              <div key={m.id} className="relative">
                {/* Timeline Dot */}
                <span
                  className={`absolute -left-[33px] sm:-left-[41px] top-5 w-4 h-4 rounded-full border-2 ${
                    isNow
                      ? "bg-indigo-500 border-indigo-200 shadow-lg shadow-indigo-500/60 scale-125"
                      : isPast
                      ? "bg-emerald-500 border-emerald-200"
                      : "bg-[#0d1529] border-slate-500"
                  }`}
                />

                <div
                  className={`rounded-3xl p-5 border transition-all ${
                    isNow
                      ? "bg-indigo-950/35 border-indigo-400/50 shadow-xl shadow-indigo-500/10"
                      : "bg-[#0c1324] border-white/10"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="text-base sm:text-lg font-black text-white">{m.label[l]}</h2>
                    <div className="flex items-center gap-2">
                      {isNow && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-indigo-500 text-white">
                          📍 {lang === "ar" ? "أنت هنا الآن" : lang === "fr" ? "Vous êtes ici" : "You are here"}
                        </span>
                      )}
                      {isPast && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          ✓ {lang === "ar" ? "مرحلة سابقة" : lang === "fr" ? "Passé" : "Past"}
                        </span>
                      )}
                      {m.deadlineCount > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {m.deadlineCount} {lang === "ar" ? "موعد إغلاق" : lang === "fr" ? "dates limites" : "deadlines"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Checkable Tasks */}
                  <ul className="space-y-2">
                    {m.tasks.map((task) => {
                      const done = checked.includes(task.id);
                      return (
                        <li key={task.id}>
                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className={`w-full text-left flex items-start gap-2.5 p-2 rounded-xl transition-colors cursor-pointer ${
                              done ? "bg-emerald-500/10 text-emerald-200" : "hover:bg-white/5 text-slate-200"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                            )}
                            <span className={`text-xs sm:text-sm ${done ? "line-through opacity-80" : ""}`}>
                              {task[l]}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Featured Deadlines in this Month */}
                  {m.featuredDeadlines.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          {lang === "ar"
                            ? "أبرز مواعيد الإغلاق هذا الشهر"
                            : lang === "fr"
                            ? "Dates limites phares ce mois-ci"
                            : "Key Scholarship Deadlines This Month"}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {m.featuredDeadlines.map((dl) => (
                          <Link
                            key={`${dl.universityId}-${dl.title}`}
                            href={`/university/${dl.universityId}`}
                            className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-indigo-600/15 border border-white/10 hover:border-indigo-400/40 flex items-center gap-2.5 transition-all group"
                          >
                            <UniversityLogo id={dl.universityId} name={dl.universityName} size={30} />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-white group-hover:text-indigo-300 truncate">
                                {dl.title}
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono">{dl.date}</div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-300 flex-shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
