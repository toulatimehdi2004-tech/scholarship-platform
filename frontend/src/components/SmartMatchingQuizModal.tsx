"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Target,
  ArrowRight,
  ArrowLeft,
  Calculator,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  MapPin,
  Award,
  Heart,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { MAJOR_CATEGORIES, REAL_UNIVERSITIES, type EnrichedUniversity } from "@/data/universitiesData";
import { REAL_SCHOLARSHIPS } from "@/data/scholarshipsData";
import type { Scholarship } from "@/lib/api";
import UniversityLogo from "@/components/UniversityLogo";
import GpaCalculatorWidget from "@/components/GpaCalculatorWidget";
import { saveQuizResult, getSavedQuizResult } from "@/lib/studentId";
import { getCurrentAccount, isPlanActive, upsertAccount, addStudentChoice } from "@/lib/scPlatformStore";

export interface SmartQuizAnswers {
  level: "bachelor" | "master" | "phd" | "language";
  major: string;
  gpa: string;
  lang: "English" | "Chinese" | "any";
  fund: "full" | "partial" | "any";
  prio: "top" | "city" | "funding" | "easy";
}

export interface ScoredUniversity {
  uni: EnrichedUniversity;
  matchPct: number;
}

export interface ScoredScholarship {
  scholarship: Scholarship;
  matchPct: number;
}

const TIER1_CITIES = new Set(["Beijing", "Shanghai", "Shenzhen", "Guangzhou"]);

export function computeSmartMatches(ans: Partial<SmartQuizAnswers>): ScoredUniversity[] {
  const level = ans.level || "bachelor";
  const major = ans.major || "cs_ai";
  const gpa = parseFloat(ans.gpa || "3.2") || 3.2;
  const prio = ans.prio || "top";
  const tierPts: Record<string, number> = { c9: 3, "985": 2, "211": 1, national: 0.4 };

  const scored = REAL_UNIVERSITIES.filter((u) => u.degrees.includes(level)).map((u) => {
    let sc = 1.5;
    if (major && major !== "all" && u.majors.includes(major)) sc += 3.5;
    if (prio === "top") sc += tierPts[u.tier] ?? 0;
    if (prio === "city") sc += TIER1_CITIES.has(u.city) ? 3 : 0.5;
    if (prio === "funding") sc += Math.min(3, (u.scholarships_count || 1) * 0.45);
    if (prio === "easy") sc += u.tier === "national" ? 3 : u.tier === "211" ? 2 : 0.4;
    if (gpa >= 3.5 && (u.tier === "c9" || u.tier === "985")) sc += 1.5;
    if (gpa < 3.0 && u.tier === "c9") sc -= 2.0;
    if (gpa < 3.0 && (u.tier === "national" || u.tier === "211")) sc += 1.5;
    sc += Math.min(2, (u.scholarships_count || 1) * 0.25);

    const matchPct = Math.max(62, Math.min(98, Math.round(58 + Math.max(0, sc) * 4.1)));
    return { uni: u, matchPct };
  });

  scored.sort((a, b) => b.matchPct - a.matchPct || b.uni.scholarships_count - a.uni.scholarships_count);
  return scored.slice(0, 6);
}

export function computeSmartScholarshipMatches(ans: Partial<SmartQuizAnswers>): ScoredScholarship[] {
  const level = ans.level || "master";
  const fund = ans.fund || "full";
  const gpa = parseFloat(ans.gpa || "3.2") || 3.2;
  const uniScoreMap = new Map<number, number>();
  computeSmartMatches(ans).forEach(({ uni, matchPct }) => {
    uniScoreMap.set(uni.id, matchPct);
  });

  const filtered = REAL_SCHOLARSHIPS.filter((s) => {
    const sLevel = (s.level || "all").toLowerCase();
    if (level === "language") {
      return sLevel === "all" || sLevel.includes("lang") || s.title.toLowerCase().includes("language");
    }
    return sLevel === "all" || sLevel === level;
  });

  const pool = filtered.length > 0 ? filtered : REAL_SCHOLARSHIPS;
  const scored = pool.map((s) => {
    let pct = uniScoreMap.get(s.university) || 74;
    if (fund === "full" && s.type === "full") pct += 6;
    if (fund === "partial" && s.type !== "full") pct += 5;
    if (s.is_featured) pct += 3;
    if (gpa < 3.0 && s.type === "full") pct -= 3;
    return {
      scholarship: s,
      matchPct: Math.max(60, Math.min(98, Math.round(pct))),
    };
  });

  scored.sort((a, b) => b.matchPct - a.matchPct);
  return scored.slice(0, 6);
}

interface SmartMatchingQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  showIntro?: boolean;
  onComplete?: (answers: SmartQuizAnswers) => void;
}

export default function SmartMatchingQuizModal({
  isOpen,
  onClose,
  showIntro = false,
  onComplete,
}: SmartMatchingQuizModalProps) {
  const { lang } = useLang();
  // -1 = welcome intro screen (matches ScholarChina-site_17 openQuiz(true)), 0..5 = 6 questions, 6 = results
  const [step, setStep] = useState<number>(showIntro ? -1 : 0);
  const [gpaMode, setGpaMode] = useState<"ask" | "input" | "calc">("ask");
  const [savedToast, setSavedToast] = useState<string>("");
  const [answers, setAnswers] = useState<SmartQuizAnswers>(() => {
    const cur = getCurrentAccount();
    const saved = getSavedQuizResult(cur?.email);
    return {
      level: (saved?.level as SmartQuizAnswers["level"]) || "master",
      major: saved?.major || "cs_ai",
      gpa: saved?.gpa || "3.3",
      lang: (saved?.lang as SmartQuizAnswers["lang"]) || "English",
      fund: (saved?.fund as SmartQuizAnswers["fund"]) || "full",
      prio: (saved?.prio as SmartQuizAnswers["prio"]) || "top",
    };
  });
  const [gpaInput, setGpaInput] = useState<string>(answers.gpa || "3.3");

  const uniMatches = useMemo(() => computeSmartMatches(answers), [answers]);
  const schMatches = useMemo(() => computeSmartScholarshipMatches(answers), [answers]);

  if (!isOpen) return null;

  const curAccount = getCurrentAccount();
  const planOpen = isPlanActive(curAccount);
  const totalSteps = 6;

  const finishQuiz = (finalAns: SmartQuizAnswers) => {
    const active = getCurrentAccount();
    saveQuizResult(
      {
        ...finalAns,
        completedAt: new Date().toISOString(),
      },
      active?.email
    );
    if (active) {
      upsertAccount({ email: active.email, quizDone: true });
    }
    setStep(6);
    onComplete?.(finalAns);
  };

  const pickAndNext = <K extends keyof SmartQuizAnswers>(key: K, value: SmartQuizAnswers[K]) => {
    const nextAns = { ...answers, [key]: value };
    setAnswers(nextAns);
    if (step === 5) {
      finishQuiz(nextAns);
    } else {
      setStep((s) => s + 1);
    }
  };

  const restart = () => {
    setStep(0);
    setGpaMode("ask");
    setSavedToast("");
  };

  const handleSaveTopMatchesToChoices = () => {
    let added = 0;
    for (const { uni } of uniMatches.slice(0, 3)) {
      const res = addStudentChoice({
        kind: "university",
        id: uni.id,
        title: uni.name,
        subtitle: `${uni.city} · ${answers.level.toUpperCase()}`,
      });
      if (res.ok) added++;
    }
    setSavedToast(
      added > 0
        ? `✓ Added ${added} matched ${added === 1 ? "university" : "universities"} to My 3 Choices!`
        : "Your 3 Choices list is already full — view or edit them in My 3 Choices."
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className={`relative w-full ${
            step === 6 ? "max-w-3xl" : "max-w-2xl"
          } max-h-[90vh] overflow-y-auto rounded-3xl bg-[#12151f] border border-[#6d5ef0]/40 shadow-2xl p-5 sm:p-7 text-slate-100`}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz"
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* STEP -1: Welcome Intro Screen (Exact match to ScholarChina-site_17 QZ.step < 0) */}
          {step === -1 && (
            <div className="text-center py-4 px-2 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#6d5ef0]/20 border border-[#6d5ef0]/40 text-[#b4abff] flex items-center justify-center mx-auto">
                <Target className="w-7 h-7" />
              </div>
              <span className="inline-block font-mono text-[11px] uppercase tracking-wider text-[#b4abff]">
                {lang === "ar"
                  ? "اختبار المطابقة الذكي · 6 أسئلة"
                  : lang === "fr"
                  ? "QUIZ D'ORIENTATION · 6 QUESTIONS"
                  : "SMART MATCHING QUIZ · 6 QUESTIONS"}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {lang === "ar"
                  ? "اعثر على المنح والجامعات الصينية المناسبة لملفك"
                  : lang === "fr"
                  ? "Trouvez les bourses qui correspondent à votre profil"
                  : "Find scholarships that match you"}
              </h2>
              <p className="text-xs sm:text-sm text-[#949cb0] max-w-md mx-auto leading-relaxed">
                {lang === "ar"
                  ? "أجب عن 6 أسئلة سريعة (مع حاسبة مدمجة لتحويل معدلك من /20 أو /100 إلى سلم 4.0) لنقترح عليك أفضل الجامعات والمنح الصينية فوراً."
                  : lang === "fr"
                  ? "Répondez à 6 questions rapides (avec convertisseur GPA /20 et /100 intégré) pour voir vos meilleures universités et bourses en Chine."
                  : "Answer 6 quick questions — including a built-in /20 & /100 GPA converter if you don't know your 4.0 GPA — to see your top Chinese universities and scholarships."}
              </p>
              <div className="max-w-sm mx-auto pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="w-full py-3.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#6d5ef0]/25 transition-colors cursor-pointer"
                >
                  <span>
                    {lang === "ar"
                      ? "ابدأ الاختبار الآن"
                      : lang === "fr"
                      ? "Commencer le quiz"
                      : "Start quiz"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-[#949cb0] hover:text-white transition-colors cursor-pointer"
                >
                  {lang === "ar" ? "تخطي الآن" : lang === "fr" ? "Passer pour le moment" : "Skip for now"}
                </button>
              </div>
            </div>
          )}

          {/* Progress Bar (for steps 0..5) */}
          {step >= 0 && step < 6 && (
            <div className="mb-6 pr-10">
              <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#b4abff] mb-2">
                <span className="flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  {lang === "ar"
                    ? `السؤال ${step + 1} من ${totalSteps}`
                    : lang === "fr"
                    ? `QUESTION ${step + 1} SUR ${totalSteps}`
                    : `STEP ${step + 1} OF ${totalSteps}`}
                </span>
                <span>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#6d5ef0] to-cyan-400 transition-all duration-300"
                  style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* STEP 0: Degree Level */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {lang === "ar"
                  ? "ما المستوى الدراسي الذي تبحث عنه في الصين؟"
                  : lang === "fr"
                  ? "Quel niveau d'études visez-vous en Chine ?"
                  : "Which degree level are you applying for?"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    ["bachelor", "🎓 Bachelor / Licence", "بكالوريوس / إجازة"],
                    ["master", "📘 Master's Degree", "ماستر / ماجستير"],
                    ["phd", "🔬 PhD / Doctorate", "دكتوراه"],
                    ["language", "🈳 Chinese Language Year", "سنة لغة صينية"],
                  ] as const
                ).map(([val, labelEn, labelAr]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => pickAndNext("level", val)}
                    className={`p-4 rounded-2xl text-left font-bold text-sm border transition-all cursor-pointer ${
                      answers.level === val
                        ? "bg-[#6d5ef0]/25 border-[#6d5ef0] text-white shadow-lg shadow-[#6d5ef0]/15"
                        : "bg-white/[0.04] border-white/10 text-slate-200 hover:border-[#6d5ef0]/50 hover:bg-white/[0.08]"
                    }`}
                  >
                    {lang === "ar" ? labelAr : labelEn}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1: Major */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {lang === "ar"
                  ? "ما هو تخصصك الدراسي المطلوب؟"
                  : lang === "fr"
                  ? "Quelle filière souhaitez-vous étudier ?"
                  : "What is your target field of study?"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                {MAJOR_CATEGORIES.filter((m) => m.id !== "all").map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => pickAndNext("major", m.id)}
                    className={`p-3.5 rounded-2xl text-left text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center gap-2.5 ${
                      answers.major === m.id
                        ? "bg-[#6d5ef0]/25 border-[#6d5ef0] text-white"
                        : "bg-white/[0.04] border-white/10 text-slate-200 hover:border-[#6d5ef0]/50 hover:bg-white/[0.08]"
                    }`}
                  >
                    <span className="text-lg">{m.icon}</span>
                    <span>{lang === "ar" ? m.name_ar : lang === "fr" ? m.name_fr : m.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: GPA (with built-in Calculator!) */}
          {step === 2 && (
            <div className="space-y-4">
              {gpaMode === "ask" && (
                <>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    {lang === "ar"
                      ? "هل تعرف معدلك التراكمي على سلم 4.0 (GPA)؟"
                      : lang === "fr"
                      ? "Connaissez-vous votre GPA sur 4.0 ?"
                      : "Do you know your GPA out of 4.0?"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400">
                    {lang === "ar"
                      ? "لا تقلق إذا كانت نقطك على 20 أو 100 — سنحسبه لك فوراً."
                      : lang === "fr"
                      ? "Pas de souci si vos notes sont sur 20 ou sur 100 — nous le calculons pour vous."
                      : "No worries if your grades are out of 20, 100, or 5 — we have a built-in converter."}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setGpaMode("input")}
                      className="p-4 rounded-2xl bg-white/[0.05] hover:bg-[#6d5ef0]/20 border border-white/10 hover:border-[#6d5ef0] text-left font-bold text-sm transition-all cursor-pointer"
                    >
                      <div className="text-emerald-400 text-xs font-mono mb-1">✓ YES</div>
                      <div>
                        {lang === "ar"
                          ? "نعم، أعرف معدلي (GPA / 4)"
                          : lang === "fr"
                          ? "Oui, je connais mon GPA (/4)"
                          : "Yes, I know my GPA"}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGpaMode("calc")}
                      className="p-4 rounded-2xl bg-[#6d5ef0]/15 hover:bg-[#6d5ef0]/25 border border-[#6d5ef0]/40 text-left font-bold text-sm transition-all cursor-pointer"
                    >
                      <div className="text-[#b4abff] text-xs font-mono mb-1 flex items-center gap-1">
                        <Calculator className="w-3.5 h-3.5" /> BUILT-IN CONVERTER
                      </div>
                      <div>
                        {lang === "ar"
                          ? "لا، احسب لي معدلي من /20 أو /100"
                          : lang === "fr"
                          ? "Non, calculer depuis /20 ou /100"
                          : "No — calculate from /20, /100, or /5"}
                      </div>
                    </button>
                  </div>
                </>
              )}

              {gpaMode === "input" && (
                <div className="space-y-4">
                  <h2 className="text-xl font-black text-white">
                    {lang === "ar"
                      ? "أدخل معدلك التراكمي (من 0 إلى 4.0)"
                      : lang === "fr"
                      ? "Entrez votre GPA (sur 4.0)"
                      : "Enter your GPA (0.0 – 4.0)"}
                  </h2>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="4"
                    value={gpaInput}
                    onChange={(e) => setGpaInput(e.target.value)}
                    placeholder="3.40"
                    className="w-full px-4 py-3.5 rounded-2xl bg-white/[0.06] border border-[#6d5ef0]/40 text-lg font-mono font-bold text-white outline-none focus:border-[#6d5ef0]"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const v = Math.min(4, Math.max(0.5, parseFloat(gpaInput) || 3.2)).toFixed(2);
                        pickAndNext("gpa", v);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{lang === "ar" ? "متابعة" : lang === "fr" ? "Continuer" : "Continue"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGpaMode("calc")}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>{lang === "ar" ? "استخدام الحاسبة" : "Use GPA Calculator"}</span>
                    </button>
                  </div>
                </div>
              )}

              {gpaMode === "calc" && (
                <GpaCalculatorWidget
                  compact
                  actionLabel={
                    lang === "ar"
                      ? "استخدام هذا المعدل والمتابعة →"
                      : lang === "fr"
                      ? "Utiliser ce GPA et continuer →"
                      : "Use this GPA & continue →"
                  }
                  onApplyGpa={(g) => {
                    setGpaInput(g);
                    pickAndNext("gpa", g);
                  }}
                />
              )}
            </div>
          )}

          {/* STEP 3: Teaching Language */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {lang === "ar"
                  ? "بأي لغة تريد الدراسة في الصين؟"
                  : lang === "fr"
                  ? "Dans quelle langue souhaitez-vous étudier ?"
                  : "Preferred teaching language?"}
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {(
                  [
                    ["English", "🇬🇧 English-taught programs", "برامج بالإنجليزية 100%"],
                    ["Chinese", "🇨🇳 Chinese-taught (or +1 year language prep)", "برامج بالصينية (أو سنة لغة تحضيرية)"],
                    ["any", "🌍 Either English or Chinese", "كلاهما — لا يهم"],
                  ] as const
                ).map(([val, en, ar]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => pickAndNext("lang", val)}
                    className={`p-4 rounded-2xl text-left font-bold text-sm border transition-all cursor-pointer ${
                      answers.lang === val
                        ? "bg-[#6d5ef0]/25 border-[#6d5ef0] text-white"
                        : "bg-white/[0.04] border-white/10 text-slate-200 hover:border-[#6d5ef0]/50"
                    }`}
                  >
                    {lang === "ar" ? ar : en}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Funding */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {lang === "ar"
                  ? "ما نوع التمويل المطلوب؟"
                  : lang === "fr"
                  ? "Quel niveau de financement recherchez-vous ?"
                  : "What funding coverage do you need?"}
              </h2>
              <div className="grid grid-cols-1 gap-3">
                {(
                  [
                    ["full", "🏆 Full Scholarship (Tuition + Dorm + Monthly Stipend)", "منحة كاملة 100% (دراسة + سكن + راتب شهري)"],
                    ["partial", "🎓 Tuition Waiver / Partial Scholarship", "إعفاء دراسي أو منحة جزئية"],
                    ["any", "✨ Show all strong opportunities", "عرض جميع المنح المناسبة"],
                  ] as const
                ).map(([val, en, ar]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => pickAndNext("fund", val)}
                    className={`p-4 rounded-2xl text-left font-bold text-sm border transition-all cursor-pointer ${
                      answers.fund === val
                        ? "bg-[#6d5ef0]/25 border-[#6d5ef0] text-white"
                        : "bg-white/[0.04] border-white/10 text-slate-200 hover:border-[#6d5ef0]/50"
                    }`}
                  >
                    {lang === "ar" ? ar : en}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: Priority */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {lang === "ar"
                  ? "ما هي أولويتك القصوى في اختيار الجامعة؟"
                  : lang === "fr"
                  ? "Quelle est votre priorité principale ?"
                  : "What matters most to you?"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    ["top", "👑 Top Ranking (C9 / 985 League)", "أعلى تصنيف عالمي (C9 / 985)"],
                    ["city", "🏙️ Tier-1 City (Beijing / Shanghai / Shenzhen)", "مدن كبرى (بكين / شنغهاي / شينزين)"],
                    ["funding", "💰 Highest Scholarship Availability", "أكبر عدد من المنح المتاحة"],
                    ["easy", "✅ Higher Acceptance Probability", "أعلى نسبة قبول ممكنة"],
                  ] as const
                ).map(([val, en, ar]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => pickAndNext("prio", val)}
                    className={`p-4 rounded-2xl text-left font-bold text-sm border transition-all cursor-pointer ${
                      answers.prio === val
                        ? "bg-[#6d5ef0]/25 border-[#6d5ef0] text-white"
                        : "bg-white/[0.04] border-white/10 text-slate-200 hover:border-[#6d5ef0]/50"
                    }`}
                  >
                    {lang === "ar" ? ar : en}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: Results (Top 3 Universities + Top 6 Scholarships — exact match to ScholarChina-site_17) */}
          {step === 6 && (
            <div className="space-y-5">
              <div className="pr-8">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {lang === "ar" ? "النتائج المخصصة لملفك" : lang === "fr" ? "VOS MEILLEURES CORRESPONDANCES" : "YOUR SMART MATCHES"}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
                  {lang === "ar"
                    ? "أفضل الجامعات والمنح الصينية المطابقة لملفك"
                    : lang === "fr"
                    ? "Vos universités et bourses recommandées en Chine"
                    : "Your Top Matched Universities & Scholarships"}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  GPA {answers.gpa}/4.0 · {answers.level.toUpperCase()} ·{" "}
                  {answers.fund === "full" ? "Full Funding" : "All Funding"}
                </p>
              </div>

              {parseFloat(answers.gpa) < 3.0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                  💡 Tip: With a GPA below 3.0/4.0, provincial and Project 211 / National universities give significantly higher CSC &amp; university scholarship acceptance odds.
                </div>
              )}

              {/* Top 3 Matched Universities */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#b4abff] font-bold">
                  {lang === "ar" ? "أفضل 3 جامعات مطابقة" : lang === "fr" ? "TOP 3 UNIVERSITÉS" : "TOP 3 MATCHED UNIVERSITIES"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {uniMatches.slice(0, 3).map(({ uni, matchPct }) => (
                    <Link
                      key={uni.id}
                      href={planOpen ? `/university/${uni.id}` : "/plans"}
                      onClick={onClose}
                      className="p-3.5 rounded-2xl bg-[#171b27] hover:bg-[#6d5ef0]/15 border border-[#2a3142] hover:border-[#6d5ef0] transition-all flex items-start gap-3 group"
                    >
                      <UniversityLogo id={uni.id} name={uni.name} size={42} />
                      <div className="min-w-0 flex-1">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {matchPct}% MATCH
                        </span>
                        <h4 className="text-xs font-bold text-white group-hover:text-[#b4abff] transition-colors mt-1 truncate">
                          {uni.name}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                          <MapPin className="w-3 h-3" /> {uni.city} ·{" "}
                          <span className="text-amber-300">{uni.scholarships_count} grants</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Top 6 Matched Scholarships */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#b4abff] font-bold">
                  {lang === "ar" ? "أفضل 6 منح مطابقة" : lang === "fr" ? "TOP 6 BOURSES" : "TOP 6 MATCHED SCHOLARSHIPS"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {schMatches.map(({ scholarship: s, matchPct }) => (
                    <Link
                      key={s.id}
                      href={planOpen ? `/scholarships/${s.id}` : "/plans"}
                      onClick={onClose}
                      className="p-3.5 rounded-2xl bg-[#171b27] hover:bg-[#6d5ef0]/15 border border-[#2a3142] hover:border-[#6d5ef0] transition-all flex flex-col justify-between gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#6d5ef0]/20 text-[#b4abff]">
                          {s.type} · {s.level}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-emerald-500/20 text-emerald-300">
                          {matchPct}% MATCH
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white line-clamp-1">{s.title}</div>
                      <div className="flex items-center justify-between text-[11px] text-[#949cb0]">
                        <span className="truncate">{s.university_name}</span>
                        <span className="flex items-center gap-1 text-amber-300 shrink-0 ml-2">
                          <Award className="w-3 h-3" />
                          {(s.application_deadline || "2027").slice(0, 10)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {savedToast && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                  {savedToast}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={restart}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === "ar" ? "إعادة الاختبار" : lang === "fr" ? "Refaire le quiz" : "Retake Quiz"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                  >
                    {lang === "ar" ? "إغلاق" : lang === "fr" ? "Fermer" : "Close"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {curAccount && (
                    <button
                      type="button"
                      onClick={handleSaveTopMatchesToChoices}
                      className="px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>
                        {lang === "ar"
                          ? "حفظ في اختياراتي الـ 3"
                          : lang === "fr"
                          ? "Ajouter à mes 3 choix"
                          : "Add to My 3 Choices"}
                      </span>
                    </button>
                  )}

                  <Link
                    href={planOpen ? `/scholarships?level=${answers.level}` : "/plans"}
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-[#6d5ef0]/25"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {planOpen
                        ? lang === "ar"
                          ? "استعراض المنح المطابقة"
                          : lang === "fr"
                          ? "Voir les bourses correspondantes"
                          : "Explore Matching Scholarships"
                        : lang === "ar"
                        ? "فتح جميع التفاصيل ←"
                        : lang === "fr"
                        ? "Débloquer tous les détails →"
                        : "Unlock full scholarship details →"}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Back / Skip Nav Bar */}
          {step >= 0 && step < 6 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (step === 2 && gpaMode !== "ask") {
                      setGpaMode("ask");
                    } else {
                      setStep((s) => s - 1);
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{lang === "ar" ? "رجوع" : lang === "fr" ? "Retour" : "Back"}</span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
              >
                {lang === "ar" ? "تخطي الآن" : lang === "fr" ? "Passer" : "Skip for now"}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
