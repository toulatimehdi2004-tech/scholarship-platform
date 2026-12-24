"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Copy,
  Check,
  Target,
  Star,
  Megaphone,
  ArrowRight,
  Sparkles,
  Calculator,
  FolderCheck,
  BookOpen,
  Plane,
  ShoppingBag,
  Gift,
  Calendar,
  ShoppingCart,
} from "lucide-react";
import StudentSidebar from "@/components/StudentSidebar";
import NotificationCenterDropdown from "@/components/NotificationCenterDropdown";
import MyDocumentVaultSection from "@/components/MyDocumentVaultSection";
import UniversityLogo from "@/components/UniversityLogo";
import GpaCalculatorWidget from "@/components/GpaCalculatorWidget";
import SmartMatchingQuizModal, { computeSmartMatches } from "@/components/SmartMatchingQuizModal";
import { getOrCreateStudentId, getSavedQuizResult, type SavedQuizResult } from "@/lib/studentId";
import {
  getCurrentAccount,
  isPlanActive,
  getUniversityNews,
  getAllOrders,
  CHOICE_STAGE_LABELS,
  type ScAccountMeta,
  type ScUniversityPost,
} from "@/lib/scPlatformStore";
import { REAL_SCHOLARSHIPS } from "@/data/scholarshipsData";
import { useLang } from "@/lib/i18n";

export default function StudentPortalPage() {
  const router = useRouter();
  const { lang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [news, setNews] = useState<ScUniversityPost[]>([]);
  const [ordersCount, setOrdersCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [quizOpen, setQuizOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [savedQuiz, setSavedQuiz] = useState<SavedQuizResult | null>(() => getSavedQuizResult());

  useEffect(() => {
    const sync = () => {
      const cur = getCurrentAccount();
      setAcc(cur);
      setNews(getUniversityNews().slice(0, 3));
      if (cur) {
        setOrdersCount(getAllOrders().filter((o) => o.studentEmail === cur.email).length);
      }
    };
    sync();

    try {
      if (sessionStorage.getItem("sc_trigger_quiz") === "1") {
        sessionStorage.removeItem("sc_trigger_quiz");
        if (!getSavedQuizResult()) {
          setTimeout(() => setQuizOpen(true), 350);
        }
      }
    } catch {}

    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, []);

  const firstName = (acc?.name || "Scholar").split(" ")[0];
  const studentId = acc?.studentId || getOrCreateStudentId(acc?.email || "student");
  const planActive = isPlanActive(acc);

  const topQuizMatches = savedQuiz
    ? computeSmartMatches({
        level: savedQuiz.level as "bachelor" | "master" | "phd" | "language",
        major: savedQuiz.major,
        gpa: savedQuiz.gpa,
        lang: savedQuiz.lang as "English" | "Chinese" | "any",
        fund: savedQuiz.fund as "full" | "partial" | "any",
        prio: savedQuiz.prio as "top" | "city" | "funding" | "easy",
      }).slice(0, 3)
    : [];

  const recommendedScholarships = REAL_SCHOLARSHIPS.slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/scholarships?query=${encodeURIComponent(q)}` : "/scholarships");
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(studentId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {}
  };

  const quickLinks = [
    { href: "/writing-studio", icon: Sparkles, label: { en: "Writing Studio (7 docs)", fr: "Studio de rédaction (7 docs)", ar: "استوديو الكتابة (7 وثائق)" } },
    { href: "/news", icon: Megaphone, label: { en: "University News", fr: "Actualités universités", ar: "أخبار الجامعات" } },
    { href: "/eligibility", icon: Target, label: { en: "Eligibility Check", fr: "Test d'éligibilité", ar: "اختبار الأهلية" } },
    { href: "/costs", icon: Calculator, label: { en: "Cost Calculator", fr: "Calculateur de coûts", ar: "حاسبة التكاليف" } },
    { href: "/intake-calendar", icon: Calendar, label: { en: "2027 Intake Calendar", fr: "Calendrier rentrée 2027", ar: "تقويم دخول 2027" } },
    { href: "/documents", icon: FolderCheck, label: { en: "Document Checklist", fr: "Liste des documents", ar: "قائمة الوثائق" } },
    { href: "/guides", icon: BookOpen, label: { en: "Step-by-Step Guides", fr: "Guides pas à pas", ar: "الأدلة الإرشادية" } },
    { href: "/flights", icon: Plane, label: { en: "Flights to China", fr: "Vols vers la Chine", ar: "رحلات إلى الصين" } },
    { href: "/services", icon: ShoppingBag, label: { en: "Services Marketplace", fr: "Marché des services", ar: "سوق الخدمات" } },
    { href: "/invite", icon: Gift, label: { en: "Invite Friends ($20)", fr: "Parrainer un ami (20 $)", ar: "ادعُ أصدقاءك ($20)" } },
  ];

  return (
    <div className="min-h-screen bg-[#0a0c12] text-[#f0f2f7] flex flex-col lg:flex-row antialiased">
      <StudentSidebar activeTab="home" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        {/* Top Appbar: Global Search + Student ID + Bell + Cart + Profile */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-xl px-3.5 py-2 rounded-xl bg-[#12151f] border border-[#1d2230] focus-within:border-[#6d5ef0] flex items-center gap-2.5"
          >
            <Search className="w-4 h-4 text-[#949cb0] flex-shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                l === "ar"
                  ? "ابحث في 585 منحة و102 جامعة صينية..."
                  : l === "fr"
                  ? "Rechercher parmi 585 bourses et 102 universités..."
                  : "Search 585 scholarships & 102 Chinese universities..."
              }
              className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-[#949cb0] outline-none"
            />
          </form>

          <div className="flex items-center justify-end gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCopyId}
              title="Copy your unique Student ID"
              className="px-3 py-1.5 rounded-lg bg-[#12151f] hover:bg-[#171b27] border border-[#2a3142] text-[#b4abff] text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span className="text-[#949cb0]">ID:</span>
              <span>{studentId}</span>
              {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <NotificationCenterDropdown variant="portal" />

            <Link
              href="/cart"
              title="Cart & Service Orders"
              className="relative p-2 rounded-lg bg-[#12151f] hover:bg-[#171b27] border border-[#2a3142] text-slate-200"
            >
              <ShoppingCart className="w-4 h-4" />
              {(acc?.cart?.length || 0) > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#6d5ef0] text-white text-[9px] font-bold flex items-center justify-center">
                  {acc?.cart.length}
                </span>
              )}
            </Link>

            <Link
              href="/profile"
              className="px-3 py-1.5 rounded-lg bg-[#12151f] hover:bg-[#171b27] border border-[#2a3142] text-xs font-bold text-white"
            >
              👤 {firstName}
            </Link>
          </div>
        </div>

        {/* Welcome Header & Plan Status (Exact match to P.dashboard in zip) */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {l === "ar"
                ? `مرحباً، ${firstName} 👋`
                : l === "fr"
                ? `Bienvenue, ${firstName} 👋`
                : `Welcome, ${firstName} 👋`}
            </h1>
            <p className="text-xs sm:text-sm text-[#949cb0] mt-1">
              Plan:{" "}
              <b className="text-white">
                {planActive
                  ? acc?.plan === "premium"
                    ? "Premium Plan ($499)"
                    : "Student Plan ($99)"
                  : "Free Account"}
              </b>
              {acc?.planUntil && planActive
                ? ` · Valid until ${new Date(acc.planUntil).toLocaleDateString()}`
                : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {acc?.plan === "student" && planActive && (
              <Link
                href="/checkout?plan=upgrade"
                className="px-4 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold"
              >
                ⭐ Upgrade to Premium ($400)
              </Link>
            )}
            {!planActive && (
              <Link
                href="/plans"
                className="px-4 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold"
              >
                ⭐ Choose Plan ($99 / $499)
              </Link>
            )}
          </div>
        </div>

        {/* My 3 Choices Summary Strip (Links directly to /choices) */}
        <div className="rounded-2xl bg-[#12151f] border border-[#6d5ef0]/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-[#b4abff]" />
              <h2 className="text-sm sm:text-base font-bold text-white">
                {acc?.choicesSent
                  ? "My 3 Submitted Choices — Live Advisor Progress"
                  : `My 3 Target Universities (${acc?.choices?.length || 0} / 3 picked)`}
              </h2>
            </div>
            {acc?.choices && acc.choices.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {acc.choices.map((c, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-[#171b27] border border-[#2a3142] text-xs text-[#e2e6f3]"
                  >
                    {i + 1}. <b>{c.title}</b> ·{" "}
                    <span className="text-[#b4abff]">{CHOICE_STAGE_LABELS.en[c.stage]}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#949cb0]">
                Shortlist your 3 dream Chinese universities and watch every step from file review to X1 visa.
              </p>
            )}
          </div>
          <Link
            href="/choices"
            className="px-4 py-2.5 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 self-start sm:self-center"
          >
            <span>{acc?.choicesSent ? "Open Live Tracker" : "Pick My 3 Choices"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 6-Question Smart Matching Quiz Card */}
        <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#6d5ef0]/20 text-[#b4abff] flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white">
                  {topQuizMatches.length > 0
                    ? "🎯 Your Top Matched Chinese Universities"
                    : "Find Scholarships That Match Your Profile (6 Questions)"}
                </h2>
                <p className="text-xs text-[#949cb0]">
                  {savedQuiz?.gpa
                    ? `Matched for GPA ${savedQuiz.gpa}/4.0 · ${savedQuiz.level.toUpperCase()}`
                    : "Includes built-in /20 & /100 GPA converter if you don't know your 4.0 GPA."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#6d5ef0] hover:bg-[#5b4be0] text-white text-xs font-bold cursor-pointer"
            >
              {topQuizMatches.length > 0 ? "↺ Retake Quiz" : "Take 6-Question Quiz →"}
            </button>
          </div>

          {topQuizMatches.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {topQuizMatches.map(({ uni, matchPct }) => (
                <Link
                  key={uni.id}
                  href={`/university/${uni.id}`}
                  className="p-3 rounded-xl bg-[#171b27] hover:bg-[#1e2334] border border-[#2a3142] hover:border-[#6d5ef0] flex items-center gap-3 transition-all"
                >
                  <UniversityLogo id={uni.id} name={uni.name} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">{uni.name}</div>
                    <div className="text-[11px] text-[#949cb0]">{uni.city}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-mono text-[10px] font-bold">
                    {matchPct}%
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* 3 Clickable KPI Cards (Exact match to P.dashboard lines 430-432) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/scholarships"
            className="rounded-2xl bg-[#12151f] hover:bg-[#171b27] border border-[#1d2230] hover:border-[#6d5ef0] p-5 transition-all"
          >
            <div className="text-2xl font-extrabold text-white font-mono">585+</div>
            <div className="text-xs text-[#949cb0] mt-1">Browse &amp; Save Scholarships →</div>
          </Link>
          <Link
            href="/tracker"
            className="rounded-2xl bg-[#12151f] hover:bg-[#171b27] border border-[#1d2230] hover:border-[#6d5ef0] p-5 transition-all"
          >
            <div className="text-2xl font-extrabold text-[#b4abff] font-mono">
              {acc?.choices?.length || 0}
            </div>
            <div className="text-xs text-[#949cb0] mt-1">Tracked Applications →</div>
          </Link>
          <Link
            href="/cart"
            className="rounded-2xl bg-[#12151f] hover:bg-[#171b27] border border-[#1d2230] hover:border-[#6d5ef0] p-5 transition-all"
          >
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">{ordersCount}</div>
            <div className="text-xs text-[#949cb0] mt-1">Service Orders &amp; Cart →</div>
          </Link>
        </div>

        {/* Weighted GPA Calculator */}
        <GpaCalculatorWidget />

        {/* 2-Column Split: Recommended Scholarships & Vault vs University News & Quick Tools */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">✨ Recommended Scholarships</h2>
                <Link href="/scholarships" className="text-xs font-bold text-[#b4abff] hover:underline">
                  View all 585+ →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {recommendedScholarships.map((s) => (
                  <Link
                    key={s.id}
                    href={`/scholarships/${s.id}`}
                    className="p-4 rounded-xl bg-[#171b27] hover:bg-[#1e2334] border border-[#2a3142] hover:border-[#6d5ef0] flex flex-col justify-between gap-3 transition-all"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-mono text-[10px] font-bold uppercase">
                          {s.type}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/5 text-[#cfd5e6] font-mono text-[10px] uppercase">
                          {s.level}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white line-clamp-2">{s.title}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <UniversityLogo id={s.university} name={s.university_name || "University"} size={24} />
                        <span className="text-xs text-[#949cb0] truncate">
                          {s.university_name} · {s.university_city}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs font-bold text-[#b4abff] flex items-center justify-between pt-2 border-t border-[#2a3142]">
                      <span>{s.application_deadline || "2027 Intake"}</span>
                      <span>Details →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Document Vault with Expiry Badges */}
            <MyDocumentVaultSection />
          </div>

          {/* Right Column (4 cols): University News + Quick Links (Exact match to P.dashboard line 439-442) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">📣 University News</h2>
                <Link href="/news" className="text-xs font-semibold text-[#b4abff] hover:underline">
                  All news →
                </Link>
              </div>
              <div className="space-y-3">
                {news.map((n) => (
                  <Link
                    key={n.id}
                    href="/news"
                    className="p-3 rounded-xl bg-[#171b27] hover:bg-[#1e2334] border border-[#2a3142] flex items-start gap-2.5 transition-colors"
                  >
                    <UniversityLogo id={n.uniId} name={n.uniName} size={32} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white line-clamp-2">{n.title}</div>
                      <div className="text-[11px] text-[#949cb0] mt-0.5 truncate">
                        {n.uniName} · {n.type}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#12151f] border border-[#1d2230] p-5 space-y-2">
              <h2 className="text-sm font-bold text-white mb-2">Quick Tools &amp; Pages</h2>
              {quickLinks.map((ql) => {
                const Icon = ql.icon;
                return (
                  <Link
                    key={ql.href}
                    href={ql.href}
                    className="px-3 py-2.5 rounded-xl bg-[#171b27] hover:bg-[#22283a] border border-[#2a3142] hover:border-[#6d5ef0] text-xs font-semibold text-[#e2e6f3] flex items-center justify-between transition-all"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#b4abff]" />
                      <span>{ql.label[l]}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#949cb0]" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <SmartMatchingQuizModal
        isOpen={quizOpen}
        onClose={() => setQuizOpen(false)}
        onComplete={(ans) =>
          setSavedQuiz({
            ...ans,
            completedAt: new Date().toISOString(),
          })
        }
      />
    </div>
  );
}
