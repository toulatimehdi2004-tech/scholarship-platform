"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Compass,
  DollarSign,
  ExternalLink,
  Eye,
  FileCheck2,
  Globe,
  Lock,
  Menu,
  MessageCircle,
  Moon,
  Newspaper,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Tag,
  X,
} from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import { LANDING_COPY, type TrackerSampleUni } from "./landingTranslations";
import UniversityLogo from "@/components/UniversityLogo";
import { getCurrentAccount, homeRouteFor } from "@/lib/scPlatformStore";
import "./landing.css";

interface MarqueeUniversity {
  id: number;
  name: string;
  abbr: string;
  accent: string;
}

const MARQUEE_ROW_1: MarqueeUniversity[] = [
  { id: 1, name: "Tsinghua University", abbr: "THU", accent: "#6d3b9e" },
  { id: 4, name: "Peking University", abbr: "PKU", accent: "#9b1c2c" },
  { id: 13, name: "Fudan University", abbr: "FDU", accent: "#1e4fa3" },
  { id: 56, name: "Zhejiang University", abbr: "ZJU", accent: "#2b6cb0" },
  { id: 2, name: "Shanghai Jiao Tong Univ.", abbr: "SJTU", accent: "#b91c1c" },
  { id: 66, name: "USTC", abbr: "USTC", accent: "#1d4ed8" },
  { id: 26, name: "Nanjing University", abbr: "NJU", accent: "#6b21a8" },
  { id: 47, name: "Xi'an Jiaotong University", abbr: "XJTU", accent: "#0369a1" },
  { id: 77, name: "Harbin Inst. of Tech (HIT)", abbr: "HIT", accent: "#1e3a8a" },
  { id: 6, name: "Beihang University", abbr: "BUAA", accent: "#0284c7" },
];

const MARQUEE_ROW_2: MarqueeUniversity[] = [
  { id: 38, name: "Sichuan University", abbr: "SCU", accent: "#991b1b" },
  { id: 20, name: "Sun Yat-sen University", abbr: "SYSU", accent: "#047857" },
  { id: 33, name: "Wuhan University", abbr: "WHU", accent: "#0f766e" },
  { id: 14, name: "Tongji University", abbr: "TJU", accent: "#1d4ed8" },
  { id: 73, name: "Huazhong Univ. (HUST)", abbr: "HUST", accent: "#b45309" },
  { id: 78, name: "Xiamen University", abbr: "XMU", accent: "#2563eb" },
  { id: 50, name: "Tianjin University", abbr: "TJU", accent: "#0369a1" },
  { id: 79, name: "Shandong University", abbr: "SDU", accent: "#881337" },
  { id: 59, name: "Jilin University", abbr: "JLU", accent: "#1e40af" },
  { id: 83, name: "UESTC Chengdu", abbr: "UESTC", accent: "#3730a3" },
];

const COMPARISON_ICONS = [
  MessageCircle,
  DollarSign,
  Compass,
  Eye,
  FileCheck2,
  ExternalLink,
  ShieldCheck,
];

const OFFER_ICONS = [Search, Sparkles, Newspaper, ShieldCheck];

function AnimatedCount({
  target,
  suffix,
  start,
}: {
  target: number;
  suffix: string;
  start: boolean;
}) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!start) return;
    let rafId = 0;
    const duration = 1100;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [start, target]);

  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

const TRACKER_UNI_IDS: Record<TrackerSampleUni["key"], number> = {
  zhejiang: 56,
  tsinghua: 1,
  fudan: 13,
};

function UniversityBadge({
  id,
  name,
  abbr,
  color,
  size = 28,
}: {
  id: number;
  name: string;
  abbr: string;
  color: string;
  size?: number;
}) {
  return (
    <UniversityLogo
      id={id}
      name={name}
      abbr={abbr}
      fallbackColor={color}
      size={size}
      rounded="full"
    />
  );
}

function subscribeLocalStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("sc-theme-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("sc-theme-change", callback);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  try {
    return localStorage.getItem("sc-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function getAuthSnapshot(): boolean {
  try {
    return Boolean(
      localStorage.getItem("auth_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("user")
    );
  } catch {
    return false;
  }
}

export default function LandingPage() {
  const router = useRouter();
  const { lang, setLang } = useLang();
  const copy = LANDING_COPY[lang] || LANDING_COPY.en;
  const isRtl = lang === "ar";
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

  // Scoped Light/Dark Theme (defaults to dark, persisted in localStorage)
  const scTheme = useSyncExternalStore(
    subscribeLocalStore,
    getThemeSnapshot,
    () => "dark"
  );
  const isLoggedIn = useSyncExternalStore(
    subscribeLocalStore,
    getAuthSnapshot,
    () => false
  );
  const [showNotice, setShowNotice] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  // Interactive Hero Tracker tab state
  const [activeTrackerKey, setActiveTrackerKey] = useState<TrackerSampleUni["key"]>("zhejiang");

  // Sign-up gate modal state (triggered by marquee pills or locked feature cards for guests)
  const [gateModal, setGateModal] = useState<{
    open: boolean;
    title: string;
    targetHref?: string;
  }>({ open: false, title: "" });

  // Logo image fallback state
  const [logoFailed, setLogoFailed] = useState(false);

  // Stats count-up visibility
  const statsRef = useRef<HTMLDivElement | null>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  // Language dropdown ref for outside click close
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-sc-theme", scTheme);
  }, [scTheme]);

  // Close language dropdown on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Scroll-reveal IntersectionObserver
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".sc-reveal"));
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Stats count-up observer
  useEffect(() => {
    const node = statsRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setStatsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = scTheme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("sc-theme", next);
      document.documentElement.setAttribute("data-sc-theme", next);
      window.dispatchEvent(new Event("sc-theme-change"));
    } catch {}
  };

  const handleSelectLang = (next: Lang) => {
    setLang(next);
    setLangDropdownOpen(false);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id.replace(/^#/, ""));
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleUniversityClick = (uni: MarqueeUniversity) => {
    if (isLoggedIn) {
      router.push(`/university/${uni.id}`);
    } else {
      setGateModal({
        open: true,
        title: `${copy.gateModal.uniTitlePrefix} ${uni.name}`,
        targetHref: `/university/${uni.id}`,
      });
    }
  };

  const handleOfferCardClick = (title: string, href: string) => {
    if (isLoggedIn) {
      router.push(href);
    } else {
      setGateModal({
        open: true,
        title,
        targetHref: href,
      });
    }
  };

  const handleRoleJoin = (role: "student" | "provider" | "university") => {
    try {
      localStorage.setItem("portal_role", role);
    } catch {}
    router.push(`/auth/register?role=${role}`);
  };

  const activeSample =
    copy.trackerSamples.find((s) => s.key === activeTrackerKey) || copy.trackerSamples[0];

  const langBadge = lang === "ar" ? "ع" : lang.toUpperCase();

  const navItems = [
    { label: copy.nav.why, href: "#why" },
    { label: copy.nav.how, href: "#how" },
    { label: copy.nav.offer, href: "#offer" },
    { label: copy.nav.plans, href: "#plans-land" },
    { label: copy.nav.calendar, href: "/intake-calendar" },
  ];

  const handleNavClick = (href: string) => {
    if (href.startsWith("#")) {
      scrollToSection(href);
    } else {
      setMobileMenuOpen(false);
      router.push(href);
    }
  };

  const dashboardHref = isLoggedIn ? homeRouteFor(getCurrentAccount()) : "/auth/register";

  return (
    <div
      className="sc-landing"
      data-sc-theme={scTheme}
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* ═══════════════════════════════════════════════════════════════
          A. OPTIONAL SOLID OPAQUE TOP NOTICE BAR
         ═══════════════════════════════════════════════════════════════ */}
      {showNotice && (
        <div className="sc-notice-bar">
          <div className="sc-container flex items-center justify-between gap-3 py-2 min-h-[34px]">
            <div className="flex items-center gap-2 flex-wrap text-[12px] leading-snug">
              <span
                className="inline-block w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: "var(--sc-green)" }}
              />
              <span>{copy.noticeText}</span>
              <Link
                href="/intake-calendar"
                className="font-semibold underline underline-offset-2 cursor-pointer"
                style={{ color: "#b4abff" }}
              >
                {copy.noticeCta}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setShowNotice(false)}
              aria-label="Dismiss announcement"
              className="p-0.5 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          A. STICKY TOP HEADER (height: 62px)
         ═══════════════════════════════════════════════════════════════ */}
      <header className={`sc-header ${showNotice ? "sc-header-with-notice" : ""}`}>
        <div className="sc-container h-full flex items-center justify-between gap-4">
          {/* Left: Circular Logo (34x34) + Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 flex-shrink-0 text-white no-underline group"
          >
            <span
              className="w-[34px] h-[34px] rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 border border-white/20"
              style={{
                background: "linear-gradient(135deg, #6d5ef0, #3b82f6)",
              }}
            >
              {!logoFailed ? (
                <img
                  src={`${basePath}/scholar-china-logo.png`}
                  alt="ScholarChina"
                  width={34}
                  height={34}
                  className="w-full h-full object-cover"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <span className="sc-display text-xs font-bold text-white">SC</span>
              )}
            </span>
            <span className="sc-display text-[17px] font-bold tracking-tight text-white">
              ScholarChina
            </span>
          </Link>

          {/* Center: Desktop Smooth-Scroll Nav Links */}
          <nav className="sc-desktop-nav" aria-label="Primary">
            {navItems.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className="px-3 py-1.5 rounded-lg text-[13.5px] font-medium text-[#cfd5e6] hover:text-white hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Language Dropdown, Theme Toggle, Log in, Sign up */}
          <div className="sc-desktop-actions">
            {/* Language Dropdown */}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen((v) => !v)}
                aria-expanded={langDropdownOpen}
                aria-label="Select language"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] text-[13px] font-semibold text-[#e2e6f3] hover:text-white hover:bg-white/10 border border-white/12 transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#b4abff]" />
                <span>{langBadge}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              {langDropdownOpen && (
                <div
                  className="absolute mt-2 w-36 rounded-[12px] p-1.5 shadow-2xl z-50"
                  style={{
                    right: isRtl ? "auto" : 0,
                    left: isRtl ? 0 : "auto",
                    backgroundColor: "#171b2e",
                    border: "1px solid rgba(255,255,255,0.12)",
                  }}
                >
                  {(
                    [
                      { code: "en", label: "English", badge: "EN" },
                      { code: "fr", label: "Français", badge: "FR" },
                      { code: "ar", label: "العربية", badge: "ع" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => handleSelectLang(opt.code)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer"
                      style={{
                        backgroundColor:
                          lang === opt.code ? "rgba(109, 94, 240, 0.25)" : "transparent",
                        color: lang === opt.code ? "#ffffff" : "#cfd5e6",
                        fontWeight: lang === opt.code ? 600 : 500,
                      }}
                    >
                      <span>{opt.label}</span>
                      <span className="sc-mono text-[11px] opacity-80">{opt.badge}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Light / Dark Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={scTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={scTheme === "dark" ? "Light mode" : "Dark mode"}
              className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center text-[#e2e6f3] hover:text-white hover:bg-white/10 border border-white/12 transition-colors cursor-pointer"
            >
              {scTheme === "dark" ? (
                <Sun className="w-4 h-4 text-[#f0a840]" />
              ) : (
                <Moon className="w-4 h-4 text-[#b4abff]" />
              )}
            </button>

            {isLoggedIn ? (
              <Link href={dashboardHref} className="sc-btn-primary !py-2 !px-4 !text-[13.5px]">
                {copy.nav.dashboard}
              </Link>
            ) : (
              <>
                <Link href="/auth/login" className="sc-nav-ghost">
                  {copy.nav.login}
                </Link>
                <Link
                  href="/auth/register"
                  className="sc-btn-primary !py-2 !px-4 !text-[13.5px]"
                >
                  {copy.nav.signup}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls (< 1100px) */}
          <div className="sc-mobile-toggle items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center text-[#e2e6f3] hover:bg-white/10 border border-white/12 cursor-pointer"
            >
              {scTheme === "dark" ? (
                <Sun className="w-4 h-4 text-[#f0a840]" />
              ) : (
                <Moon className="w-4 h-4 text-[#b4abff]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center text-white hover:bg-white/10 border border-white/15 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu (< 1100px) */}
        {mobileMenuOpen && (
          <div
            className="border-b border-white/10 px-4 py-4 shadow-2xl"
            style={{ backgroundColor: "#14182a" }}
          >
            <div className="sc-container !px-0 flex flex-col gap-2">
              {navItems.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="w-full text-start px-3 py-2.5 rounded-lg text-[14px] font-medium text-[#e2e6f3] hover:text-white hover:bg-white/8 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}

              {/* Language Pills inside Mobile Drawer */}
              <div className="flex items-center gap-2 pt-2 pb-1 border-t border-white/10 mt-1">
                {(
                  [
                    { code: "en", label: "EN" },
                    { code: "fr", label: "FR" },
                    { code: "ar", label: "عربي" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => handleSelectLang(opt.code)}
                    className="flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer border transition-colors"
                    style={{
                      backgroundColor:
                        lang === opt.code ? "rgba(109,94,240,0.28)" : "rgba(255,255,255,0.04)",
                      borderColor:
                        lang === opt.code ? "#6d5ef0" : "rgba(255,255,255,0.1)",
                      color: "#ffffff",
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Auth Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                {isLoggedIn ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="sc-btn-primary col-span-2"
                  >
                    {copy.nav.dashboard}
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="sc-nav-ghost !py-2.5"
                    >
                      {copy.nav.login}
                    </Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="sc-btn-primary !py-2.5"
                    >
                      {copy.nav.signup}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ═══════════════════════════════════════════════════════════════
          B. HERO SECTION (2-Column Split)
         ═══════════════════════════════════════════════════════════════ */}
      <section className="sc-hero-section pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="sc-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Copy & CTAs */}
            <div className="lg:col-span-6">
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5"
                style={{
                  backgroundColor: "var(--sc-green-tint)",
                  border: "1px solid rgba(51, 211, 145, 0.28)",
                }}
              >
                <span className="sc-status-dot" />
                <span
                  className="sc-mono text-[11px] font-semibold"
                  style={{ color: "var(--sc-green)" }}
                >
                  {copy.hero.pill}
                </span>
              </div>

              <h1
                className="font-bold text-[34px] sm:text-[46px] lg:text-[50px] leading-[1.13] mb-5"
                style={{ color: "var(--sc-text)" }}
              >
                {copy.hero.h1}
              </h1>

              <p
                className="text-[15.5px] sm:text-[16.5px] leading-[1.62] mb-7 max-w-[530px]"
                style={{ color: "var(--sc-muted)" }}
              >
                {copy.hero.subtitle}
              </p>

              {/* CTA Row */}
              <div className="flex flex-wrap items-center gap-3 mb-7">
                <Link
                  href={isLoggedIn ? "/student-portal" : "/auth/register"}
                  className="sc-btn-primary !px-6 !py-3 !text-[15px]"
                >
                  <span>{copy.hero.ctaPrimary}</span>
                  <ArrowRight className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`} />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection("#plans-land")}
                  className="sc-btn-ghost !px-5 !py-3 !text-[15px]"
                >
                  {copy.hero.ctaSecondary}
                </button>
              </div>

              {/* 3 Green Checkmark Trust Bullets */}
              <ul className="space-y-2.5">
                {copy.hero.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5 text-[14px]"
                    style={{ color: "var(--sc-muted)" }}
                  >
                    <span
                      className="w-5 h-5 rounded-full inline-flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: "var(--sc-green-tint)",
                        color: "var(--sc-green)",
                      }}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                    <span style={{ color: "var(--sc-text)" }}>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column: Interactive Sample Application Tracker Card */}
            <div className="lg:col-span-6">
              <div
                className="sc-card overflow-hidden"
                style={{ boxShadow: "var(--sc-shadow)" }}
              >
                {/* Mock Window Frame Top Bar */}
                <div
                  className="px-4 py-3 flex items-center justify-between gap-3 border-b"
                  style={{
                    backgroundColor: "var(--sc-soft)",
                    borderColor: "var(--sc-border)",
                  }}
                >
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f2685c]/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f0a840]/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#33d391]/80" />
                  </div>
                  <span
                    className="sc-mono text-[10.5px] font-semibold truncate"
                    style={{ color: "var(--sc-muted)" }}
                  >
                    {copy.hero.trackerHeader}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 space-y-5">
                  {/* Interactive University Tabs */}
                  <div
                    className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-[10px] border"
                    style={{
                      backgroundColor: "var(--sc-soft)",
                      borderColor: "var(--sc-border)",
                    }}
                    role="tablist"
                    aria-label="Sample university tracker tabs"
                  >
                    {copy.trackerSamples.map((sample) => {
                      const isActive = sample.key === activeSample.key;
                      return (
                        <button
                          key={sample.key}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveTrackerKey(sample.key)}
                          className="px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer"
                          style={{
                            backgroundColor: isActive ? "var(--sc-accent)" : "transparent",
                            color: isActive ? "#ffffff" : "var(--sc-muted)",
                          }}
                        >
                          {sample.tabLabel}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected University Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <UniversityBadge
                        id={TRACKER_UNI_IDS[activeSample.key]}
                        name={activeSample.name}
                        abbr={activeSample.code}
                        color={activeSample.color}
                        size={44}
                      />
                      <div className="min-w-0">
                        <div
                          className="sc-display font-bold text-[16.5px] leading-tight truncate"
                          style={{ color: "var(--sc-text)" }}
                        >
                          {activeSample.name}
                        </div>
                        <div
                          className="text-[12.5px] mt-0.5 truncate"
                          style={{ color: "var(--sc-muted)" }}
                        >
                          {activeSample.program}
                        </div>
                      </div>
                    </div>

                    {/* Right-aligned Status Pill */}
                    <span
                      className="sc-mono inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-semibold flex-shrink-0"
                      style={{
                        backgroundColor:
                          activeSample.statusTone === "green"
                            ? "var(--sc-green-tint)"
                            : activeSample.statusTone === "purple"
                            ? "var(--sc-accent-tint)"
                            : "var(--sc-amber-tint)",
                        color:
                          activeSample.statusTone === "green"
                            ? "var(--sc-green)"
                            : activeSample.statusTone === "purple"
                            ? "var(--sc-accent-soft)"
                            : "var(--sc-amber)",
                      }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor:
                            activeSample.statusTone === "green"
                              ? "var(--sc-green)"
                              : activeSample.statusTone === "purple"
                              ? "var(--sc-accent-soft)"
                              : "var(--sc-amber)",
                        }}
                      />
                      {activeSample.statusLabel}
                    </span>
                  </div>

                  {/* 6-Step Horizontal Progress Bar */}
                  <div
                    className="p-3.5 rounded-[10px] border"
                    style={{
                      backgroundColor: "var(--sc-soft)",
                      borderColor: "var(--sc-border)",
                    }}
                  >
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {activeSample.steps.map((stepLabel, idx) => {
                        const isDone = idx < activeSample.completedUpTo;
                        const isCurrent = idx === activeSample.currentStepIndex;
                        const barColor = isDone
                          ? "var(--sc-green)"
                          : isCurrent
                          ? "var(--sc-amber)"
                          : "var(--sc-border-strong)";

                        return (
                          <div key={idx} className="flex flex-col gap-1.5">
                            <div
                              className="h-1.5 rounded-full w-full transition-colors duration-300"
                              style={{ backgroundColor: barColor }}
                            />
                            <div className="flex items-center gap-1">
                              {isDone && (
                                <Check
                                  className="w-3 h-3 flex-shrink-0"
                                  style={{ color: "var(--sc-green)" }}
                                />
                              )}
                              <span
                                className="text-[10.5px] leading-tight font-medium truncate"
                                style={{
                                  color: isDone
                                    ? "var(--sc-green)"
                                    : isCurrent
                                    ? "var(--sc-amber)"
                                    : "var(--sc-muted)",
                                  fontWeight: isCurrent || isDone ? 600 : 500,
                                }}
                                title={stepLabel}
                              >
                                {stepLabel}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2-Column Bottom Details inside Card */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                    {/* Left: Updates from Your Advisor */}
                    <div className="sm:col-span-7 space-y-2.5">
                      <div
                        className="sc-mono text-[10.5px] font-semibold"
                        style={{ color: "var(--sc-muted)" }}
                      >
                        {copy.hero.updatesLabel}
                      </div>
                      {activeSample.updates.map((upd, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-[10px] border text-[12.5px] leading-snug"
                          style={{
                            backgroundColor: "var(--sc-soft)",
                            borderColor: "var(--sc-border)",
                          }}
                        >
                          <span
                            className="sc-mono text-[10px] font-bold block mb-1"
                            style={{
                              color: idx === 0 ? "var(--sc-accent-soft)" : "var(--sc-muted)",
                            }}
                          >
                            {upd.day}
                          </span>
                          <p style={{ color: "var(--sc-text)" }}>{upd.text}</p>
                        </div>
                      ))}
                    </div>

                    {/* Right: Documents Status */}
                    <div className="sm:col-span-5 space-y-2.5">
                      <div
                        className="sc-mono text-[10.5px] font-semibold"
                        style={{ color: "var(--sc-muted)" }}
                      >
                        {copy.hero.docsLabel}
                      </div>
                      <div
                        className="rounded-[10px] border divide-y"
                        style={{
                          backgroundColor: "var(--sc-soft)",
                          borderColor: "var(--sc-border)",
                        }}
                      >
                        {activeSample.docs.map((doc, idx) => (
                          <div
                            key={idx}
                            className="px-3 py-2.5 flex items-center justify-between gap-2 text-[12.5px]"
                            style={{ borderColor: "var(--sc-border)" }}
                          >
                            <span
                              className="truncate font-medium"
                              style={{ color: "var(--sc-text)" }}
                            >
                              {doc.name}
                            </span>
                            <span
                              className="sc-mono text-[9.5px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                              style={{
                                backgroundColor:
                                  doc.tone === "green"
                                    ? "var(--sc-green-tint)"
                                    : "var(--sc-amber-tint)",
                                color:
                                  doc.tone === "green"
                                    ? "var(--sc-green)"
                                    : "var(--sc-amber)",
                              }}
                            >
                              {doc.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          C. UNIVERSITY LOGO MARQUEE STRIP (Dual-Row Infinite)
         ═══════════════════════════════════════════════════════════════ */}
      <section
        className="py-10 border-y sc-reveal"
        style={{ borderColor: "var(--sc-border)" }}
      >
        <div className="sc-container mb-6 text-center">
          <p
            className="text-[13.5px] font-medium"
            style={{ color: "var(--sc-muted)" }}
          >
            {copy.marqueeHeading}
          </p>
        </div>

        {/* Force dir="ltr" inside marquee tracks so CSS translateX loop works in Arabic RTL */}
        <div className="space-y-3" dir="ltr">
          <div className="sc-marquee-viewport">
            <div className="sc-marquee-track sc-marquee-left">
              {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((uni, i) => (
                <button
                  key={`r1-${uni.id}-${i}`}
                  type="button"
                  onClick={() => handleUniversityClick(uni)}
                  className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border transition-all cursor-pointer flex-shrink-0 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: "var(--sc-surface)",
                    borderColor: "var(--sc-border)",
                    color: "var(--sc-text)",
                  }}
                >
                  <UniversityBadge id={uni.id} name={uni.name} abbr={uni.abbr} color={uni.accent} size={28} />
                  <span className="text-[13px] font-medium whitespace-nowrap">
                    {uni.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="sc-marquee-viewport">
            <div className="sc-marquee-track sc-marquee-right">
              {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((uni, i) => (
                <button
                  key={`r2-${uni.id}-${i}`}
                  type="button"
                  onClick={() => handleUniversityClick(uni)}
                  className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border transition-all cursor-pointer flex-shrink-0 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: "var(--sc-surface)",
                    borderColor: "var(--sc-border)",
                    color: "var(--sc-text)",
                  }}
                >
                  <UniversityBadge id={uni.id} name={uni.name} abbr={uni.abbr} color={uni.accent} size={28} />
                  <span className="text-[13px] font-medium whitespace-nowrap">
                    {uni.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          D. ANIMATED STATS STRIP (3 Columns)
         ═══════════════════════════════════════════════════════════════ */}
      <section className="py-12 sc-reveal" ref={statsRef}>
        <div className="sc-container">
          <div
            className="sc-card grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x"
            style={{ borderColor: "var(--sc-border)" }}
          >
            {copy.stats.map((stat, idx) => (
              <div
                key={idx}
                className="px-6 py-7 text-center"
                style={{ borderColor: "var(--sc-border)" }}
              >
                <div
                  className="sc-display text-[36px] sm:text-[42px] font-bold leading-none mb-2"
                  style={{ color: "var(--sc-text)" }}
                >
                  <AnimatedCount
                    target={stat.value}
                    suffix={stat.suffix}
                    start={statsVisible}
                  />
                </div>
                <p className="text-[14px]" style={{ color: "var(--sc-muted)" }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          E. "WHY US" SECTION + AGENCY COMPARISON TABLE (#why)
         ═══════════════════════════════════════════════════════════════ */}
      <section id="why" className="py-16 sm:py-20 sc-anchor sc-reveal">
        <div className="sc-container">
          <div className="max-w-2xl mb-10">
            <span
              className="sc-mono text-[11px] font-semibold block mb-2.5"
              style={{ color: "var(--sc-accent-soft)" }}
            >
              {copy.why.eyebrow}
            </span>
            <h2 className="text-[28px] sm:text-[36px] font-bold leading-[1.18] mb-3">
              {copy.why.title}
            </h2>
            <p className="text-[15.5px]" style={{ color: "var(--sc-muted)" }}>
              {copy.why.subtitle}
            </p>
          </div>

          {/* 3 Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
            {copy.why.cards.map((card, idx) => {
              const Icon = idx === 0 ? Tag : idx === 1 ? Eye : Compass;
              return (
                <div key={idx} className="sc-card sc-card-hover p-6">
                  <div
                    className="w-10 h-10 rounded-[10px] flex items-center justify-center mb-4"
                    style={{
                      backgroundColor: "var(--sc-accent-tint)",
                      color: "var(--sc-accent-soft)",
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-[18px] font-bold mb-2">{card.title}</h3>
                  <p className="text-[14.5px]" style={{ color: "var(--sc-muted)" }}>
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Comparison Table */}
          <div>
            <h3 className="text-[20px] sm:text-[22px] font-bold mb-4">
              {copy.why.tableTitle}
            </h3>
            <div className="sc-table-wrap">
              <table className="sc-comp-table">
                <thead>
                  <tr>
                    <th className="w-[26%]">{copy.why.colFeature}</th>
                    <th className="w-[37%]">
                      <span
                        className="inline-flex items-center gap-2"
                        style={{ color: "var(--sc-accent-soft)" }}
                      >
                        <Award className="w-4 h-4" />
                        {copy.why.colUs}
                      </span>
                    </th>
                    <th className="w-[37%]" style={{ color: "var(--sc-muted)" }}>
                      {copy.why.colAgency}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {copy.why.rows.map((row, idx) => {
                    const RowIcon = COMPARISON_ICONS[idx % COMPARISON_ICONS.length];
                    return (
                      <tr key={idx}>
                        <td>
                          <div className="flex items-center gap-2.5 font-medium">
                            <RowIcon
                              className="w-4 h-4 flex-shrink-0"
                              style={{ color: "var(--sc-muted)" }}
                            />
                            <span>{row.feature}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-start gap-2.5">
                            <span
                              className="w-5 h-5 rounded-full inline-flex items-center justify-center flex-shrink-0 mt-0.5"
                              style={{
                                backgroundColor: "var(--sc-green-tint)",
                                color: "var(--sc-green)",
                              }}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            </span>
                            <span style={{ color: "var(--sc-text)" }}>{row.us}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-start gap-2.5">
                            <span
                              className="w-5 h-5 rounded-full inline-flex items-center justify-center flex-shrink-0 mt-0.5"
                              style={{
                                backgroundColor: "var(--sc-danger-tint)",
                                color: "var(--sc-danger)",
                              }}
                            >
                              <X className="w-3.5 h-3.5 stroke-[2.5]" />
                            </span>
                            <span style={{ color: "var(--sc-muted)" }}>{row.agency}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[12.5px] mt-3" style={{ color: "var(--sc-muted)" }}>
              {copy.why.footnote}
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          F. "HOW IT WORKS" SECTION (#how)
         ═══════════════════════════════════════════════════════════════ */}
      <section
        id="how"
        className="py-16 sm:py-20 border-t sc-anchor sc-reveal"
        style={{ borderColor: "var(--sc-border)" }}
      >
        <div className="sc-container">
          <div className="max-w-2xl mb-10">
            <span
              className="sc-mono text-[11px] font-semibold block mb-2.5"
              style={{ color: "var(--sc-accent-soft)" }}
            >
              {copy.how.eyebrow}
            </span>
            <h2 className="text-[28px] sm:text-[36px] font-bold leading-[1.18] mb-3">
              {copy.how.title}
            </h2>
            <p className="text-[15.5px]" style={{ color: "var(--sc-muted)" }}>
              {copy.how.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {copy.how.steps.map((step, idx) => (
              <div key={idx} className="sc-card sc-card-hover p-6 flex flex-col">
                <span
                  className="sc-mono text-[11px] font-bold px-2.5 py-1 rounded-full self-start mb-4"
                  style={{
                    backgroundColor: "var(--sc-accent-tint)",
                    color: "var(--sc-accent-soft)",
                  }}
                >
                  {step.tag}
                </span>
                <h3 className="text-[18px] font-bold leading-snug mb-2.5">{step.title}</h3>
                <p className="text-[14.5px]" style={{ color: "var(--sc-muted)" }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          INTAKE CALENDAR SECTION (#calendar — linked from Sticky Nav)
         ═══════════════════════════════════════════════════════════════ */}
      <section
        id="calendar"
        className="py-14 border-t sc-anchor sc-reveal"
        style={{ borderColor: "var(--sc-border)" }}
      >
        <div className="sc-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <span
                className="sc-mono text-[11px] font-semibold block mb-2"
                style={{ color: "var(--sc-blue)" }}
              >
                {copy.calendar.eyebrow}
              </span>
              <h2 className="text-[25px] sm:text-[32px] font-bold leading-[1.2] mb-2">
                {copy.calendar.title}
              </h2>
              <p className="text-[14.5px]" style={{ color: "var(--sc-muted)" }}>
                {copy.calendar.subtitle}
              </p>
            </div>
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full self-start md:self-auto"
              style={{
                backgroundColor: "var(--sc-soft)",
                border: "1px solid var(--sc-border)",
              }}
            >
              <Calendar className="w-3.5 h-3.5" style={{ color: "var(--sc-accent-soft)" }} />
              <span className="sc-mono text-[11px]" style={{ color: "var(--sc-muted)" }}>
                UTC+8 · BEIJING TIME
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {copy.calendar.phases.map((phase, idx) => (
              <div
                key={idx}
                className="sc-card p-5 flex flex-col justify-between"
                style={{
                  borderColor: phase.active ? "var(--sc-accent)" : "var(--sc-border)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="sc-mono text-[10.5px] font-bold"
                      style={{ color: "var(--sc-muted)" }}
                    >
                      {phase.window}
                    </span>
                    <span
                      className="sc-mono text-[9.5px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: phase.active
                          ? "var(--sc-green-tint)"
                          : "var(--sc-soft)",
                        color: phase.active ? "var(--sc-green)" : "var(--sc-muted)",
                      }}
                    >
                      {phase.badge}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-bold mb-1.5">{phase.title}</h3>
                  <p className="text-[13.5px]" style={{ color: "var(--sc-muted)" }}>
                    {phase.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          G. "EVERYTHING IN ONE ACCOUNT" FEATURE GRID (#offer — 2x2)
         ═══════════════════════════════════════════════════════════════ */}
      <section
        id="offer"
        className="py-16 sm:py-20 border-t sc-anchor sc-reveal"
        style={{ borderColor: "var(--sc-border)" }}
      >
        <div className="sc-container">
          <div className="max-w-2xl mb-10">
            <span
              className="sc-mono text-[11px] font-semibold block mb-2.5"
              style={{ color: "var(--sc-accent-soft)" }}
            >
              {copy.offer.eyebrow}
            </span>
            <h2 className="text-[28px] sm:text-[36px] font-bold leading-[1.18] mb-3">
              {copy.offer.title}
            </h2>
            <p className="text-[15.5px]" style={{ color: "var(--sc-muted)" }}>
              {copy.offer.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {copy.offer.cards.map((card, idx) => {
              const Icon = OFFER_ICONS[idx % OFFER_ICONS.length];
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => handleOfferCardClick(card.title, card.href)}
                  className="sc-card sc-card-hover p-6 text-start flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div
                        className="w-11 h-11 rounded-[10px] flex items-center justify-center"
                        style={{
                          backgroundColor: "var(--sc-accent-tint)",
                          color: "var(--sc-accent-soft)",
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      {!isLoggedIn && (
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
                          style={{
                            backgroundColor: "var(--sc-soft)",
                            border: "1px solid var(--sc-border)",
                            color: "var(--sc-muted)",
                          }}
                          title={copy.offer.guestHint}
                        >
                          <Lock className="w-3 h-3" />
                          <span>{copy.offer.guestHint}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-[18.5px] font-bold mb-2 group-hover:underline decoration-[#6d5ef0] underline-offset-4">
                      {card.title}
                    </h3>
                    <p className="text-[14.5px]" style={{ color: "var(--sc-muted)" }}>
                      {card.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          H. "ONE PLATFORM, THREE SIDES" ROLE CARDS (#sides)
         ═══════════════════════════════════════════════════════════════ */}
      <section
        id="sides"
        className="py-16 sm:py-20 border-t sc-anchor sc-reveal"
        style={{ borderColor: "var(--sc-border)" }}
      >
        <div className="sc-container">
          <div className="max-w-2xl mb-10">
            <span
              className="sc-mono text-[11px] font-semibold block mb-2.5"
              style={{ color: "var(--sc-accent-soft)" }}
            >
              {copy.sides.eyebrow}
            </span>
            <h2 className="text-[28px] sm:text-[36px] font-bold leading-[1.18] mb-3">
              {copy.sides.title}
            </h2>
            <p className="text-[15.5px]" style={{ color: "var(--sc-muted)" }}>
              {copy.sides.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {copy.sides.cards.map((side) => {
              const colorMap =
                side.role === "student"
                  ? { color: "var(--sc-accent-soft)", bg: "var(--sc-accent-tint)" }
                  : side.role === "provider"
                  ? { color: "var(--sc-blue)", bg: "var(--sc-blue-tint)" }
                  : { color: "var(--sc-green)", bg: "var(--sc-green-tint)" };

              return (
                <div
                  key={side.role}
                  className="sc-card sc-card-hover p-6 flex flex-col justify-between gap-6"
                >
                  <div>
                    <span
                      className="sc-mono text-[11px] font-bold px-2.5 py-1 rounded-full inline-block mb-4"
                      style={{
                        backgroundColor: colorMap.bg,
                        color: colorMap.color,
                      }}
                    >
                      {side.tag}
                    </span>
                    <h3 className="text-[18.5px] font-bold mb-2">{side.title}</h3>
                    <p className="text-[14.5px]" style={{ color: "var(--sc-muted)" }}>
                      {side.desc}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleRoleJoin(side.role)}
                      className="text-[14px] font-semibold inline-flex items-center gap-1 cursor-pointer hover:underline underline-offset-4"
                      style={{ color: colorMap.color }}
                    >
                      {side.cta}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          I. SUCCESS STORIES / SOCIAL PROOF BANNER
         ═══════════════════════════════════════════════════════════════ */}
      <section className="py-10 sc-reveal">
        <div className="sc-container">
          <div
            className="sc-card p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            style={{
              backgroundColor: "var(--sc-soft)",
              borderColor: "var(--sc-border-strong)",
            }}
          >
            <div className="max-w-2xl">
              <span
                className="sc-mono text-[11px] font-semibold block mb-2"
                style={{ color: "var(--sc-green)" }}
              >
                {copy.stories.eyebrow}
              </span>
              <h2 className="text-[24px] sm:text-[28px] font-bold leading-snug mb-2">
                {copy.stories.title}
              </h2>
              <p className="text-[14.5px]" style={{ color: "var(--sc-muted)" }}>
                {copy.stories.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
              <Link
                href={isLoggedIn ? "/student-portal" : "/auth/register"}
                className="sc-btn-primary"
              >
                {copy.stories.cta}
              </Link>
              <Link href="/stories" className="sc-btn-ghost">
                <BookOpen className="w-4 h-4" />
                <span>{copy.stories.secondaryCta}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          J. PRICING PLANS SECTION (#plans-land) + 3-COLUMN TRUST STRIP
         ═══════════════════════════════════════════════════════════════ */}
      <section
        id="plans-land"
        className="py-16 sm:py-20 border-t sc-anchor sc-reveal"
        style={{ borderColor: "var(--sc-border)" }}
      >
        <div className="sc-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span
              className="sc-mono text-[11px] font-semibold block mb-2.5"
              style={{ color: "var(--sc-accent-soft)" }}
            >
              {copy.plans.eyebrow}
            </span>
            <h2 className="text-[28px] sm:text-[36px] font-bold leading-[1.18] mb-3">
              {copy.plans.title}
            </h2>
            <p className="text-[15.5px]" style={{ color: "var(--sc-muted)" }}>
              {copy.plans.subtitle}
            </p>
          </div>

          {/* 2-Column Centered Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-[880px] mx-auto mb-10">
            {/* Student Plan ($99) */}
            <div className="sc-card p-7 flex flex-col justify-between">
              <div>
                <h3 className="text-[20px] font-bold mb-1.5">
                  {copy.plans.student.name}
                </h3>
                <p className="text-[14px] mb-6" style={{ color: "var(--sc-muted)" }}>
                  {copy.plans.student.subtitle}
                </p>

                <div className="flex items-baseline gap-2 mb-6 pb-6 border-b" style={{ borderColor: "var(--sc-border)" }}>
                  <span className="sc-display text-[40px] font-bold leading-none">
                    {copy.plans.student.price}
                  </span>
                  <span className="text-[13px]" style={{ color: "var(--sc-muted)" }}>
                    {copy.plans.student.period}
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  {copy.plans.student.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[14px]"
                      style={{
                        opacity: feat.included ? 1 : 0.45,
                        color: feat.included ? "var(--sc-text)" : "var(--sc-muted)",
                      }}
                    >
                      <span
                        className="w-5 h-5 rounded-full inline-flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          backgroundColor: feat.included
                            ? "var(--sc-green-tint)"
                            : "var(--sc-soft)",
                          color: feat.included ? "var(--sc-green)" : "var(--sc-muted)",
                        }}
                      >
                        {feat.included ? (
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        ) : (
                          <X className="w-3 h-3" />
                        )}
                      </span>
                      <span className={feat.included ? "" : "line-through"}>
                        {feat.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={
                  isLoggedIn
                    ? "/checkout?plan=student"
                    : "/auth/register?role=student&next=%2Fcheckout%3Fplan%3Dstudent"
                }
                className="sc-btn-ghost w-full !py-3"
              >
                {copy.plans.student.cta}
              </Link>
            </div>

            {/* Premium Plan ($499) — Highlighted */}
            <div
              className="sc-card p-7 flex flex-col justify-between relative"
              style={{
                borderColor: "var(--sc-accent)",
                boxShadow: "0 16px 44px rgba(109, 94, 240, 0.16)",
              }}
            >
              {/* Ribbon Pill */}
              <span
                className="sc-mono text-[10.5px] font-bold px-3 py-1 rounded-full absolute -top-3.5"
                style={{
                  right: isRtl ? "auto" : 22,
                  left: isRtl ? 22 : "auto",
                  backgroundColor: "var(--sc-accent)",
                  color: "#ffffff",
                }}
              >
                {copy.plans.premium.ribbon}
              </span>

              <div>
                <h3 className="text-[20px] font-bold mb-1.5">
                  {copy.plans.premium.name}
                </h3>
                <p className="text-[14px] mb-6" style={{ color: "var(--sc-muted)" }}>
                  {copy.plans.premium.subtitle}
                </p>

                <div className="flex items-baseline gap-2 mb-6 pb-6 border-b" style={{ borderColor: "var(--sc-border)" }}>
                  <span className="sc-display text-[40px] font-bold leading-none">
                    {copy.plans.premium.price}
                  </span>
                  <span className="text-[13px]" style={{ color: "var(--sc-muted)" }}>
                    {copy.plans.premium.period}
                  </span>
                </div>

                <ul className="space-y-3 mb-8">
                  {copy.plans.premium.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[14px]">
                      <span
                        className="w-5 h-5 rounded-full inline-flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{
                          backgroundColor: "var(--sc-green-tint)",
                          color: "var(--sc-green)",
                        }}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                      <span>{feat.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={
                  isLoggedIn
                    ? "/checkout?plan=premium"
                    : "/auth/register?role=student&next=%2Fcheckout%3Fplan%3Dpremium"
                }
                className="sc-btn-primary w-full !py-3"
              >
                {copy.plans.premium.cta}
              </Link>
            </div>
          </div>

          {/* 3-Column Trust Strip Below Plans */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-[980px] mx-auto">
            {copy.plans.trust.map((item, idx) => (
              <div
                key={idx}
                className="rounded-[12px] p-5 border"
                style={{
                  backgroundColor: "var(--sc-soft)",
                  borderColor: "var(--sc-border)",
                }}
              >
                <span
                  className="sc-mono text-[11px] font-bold block mb-2"
                  style={{ color: "var(--sc-blue)" }}
                >
                  {item.tag}
                </span>
                <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--sc-muted)" }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          K. FAQ ACCORDION SECTION (<details>/<summary>)
         ═══════════════════════════════════════════════════════════════ */}
      <section
        className="py-16 sm:py-20 border-t sc-reveal"
        style={{ borderColor: "var(--sc-border)" }}
      >
        <div className="sc-container max-w-[820px]">
          <div className="text-center mb-10">
            <h2 className="text-[28px] sm:text-[34px] font-bold mb-2">
              {copy.faq.title}
            </h2>
            <p className="text-[15px]" style={{ color: "var(--sc-muted)" }}>
              {copy.faq.subtitle}
            </p>
          </div>

          <div className="space-y-3">
            {copy.faq.items.map((item, idx) => (
              <details key={idx} className="sc-faq-item" open={idx === 0}>
                <summary className="sc-faq-summary">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 sc-faq-chevron" />
                </summary>
                <div className="sc-faq-body">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          L. FINAL CTA BANNER
         ═══════════════════════════════════════════════════════════════ */}
      <section className="py-12 sc-reveal">
        <div className="sc-container">
          <div
            className="rounded-[16px] px-6 py-11 sm:px-12 sm:py-14 text-center border"
            style={{
              background: "var(--sc-cta-bg)",
              borderColor: "var(--sc-cta-border)",
              color: "#f0f2f7",
            }}
          >
            <h2 className="text-[28px] sm:text-[36px] font-bold mb-3 text-white">
              {copy.finalCta.title}
            </h2>
            <p className="text-[15.5px] text-[#cfd5e6] max-w-xl mx-auto mb-7">
              {copy.finalCta.subtitle}
            </p>
            <Link
              href={isLoggedIn ? "/student-portal" : "/auth/register"}
              className="inline-flex items-center justify-center gap-2 font-bold text-[15px] px-7 py-3.5 rounded-[10px] transition-transform hover:-translate-y-0.5 shadow-xl"
              style={{
                backgroundColor: "var(--sc-cta-btn-bg)",
                color: "var(--sc-cta-btn-text)",
              }}
            >
              <span>{copy.finalCta.cta}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          L. MULTI-COLUMN FOOTER
         ═══════════════════════════════════════════════════════════════ */}
      <footer
        className="pt-14 pb-10 border-t mt-8"
        style={{
          borderColor: "var(--sc-border)",
          backgroundColor: "var(--sc-surface)",
        }}
      >
        <div className="sc-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b" style={{ borderColor: "var(--sc-border)" }}>
            {/* Brand Summary */}
            <div className="lg:col-span-4 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-[32px] h-[32px] rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 border"
                  style={{
                    borderColor: "var(--sc-border-strong)",
                    background: "linear-gradient(135deg, #6d5ef0, #3b82f6)",
                  }}
                >
                  {!logoFailed ? (
                    <img
                      src={`${basePath}/scholar-china-logo.png`}
                      alt="ScholarChina"
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="sc-display text-xs font-bold text-white">SC</span>
                  )}
                </span>
                <span className="sc-display text-[17px] font-bold">ScholarChina</span>
              </div>
              <p className="text-[13.5px] leading-relaxed" style={{ color: "var(--sc-muted)" }}>
                {copy.footer.tagline}
              </p>
            </div>

            {/* Platform Links */}
            <div className="lg:col-span-3">
              <h4 className="sc-mono text-[11px] font-bold mb-4" style={{ color: "var(--sc-text)" }}>
                {copy.footer.colPlatform}
              </h4>
              <ul className="space-y-2.5 text-[14px]">
                {copy.footer.platformLinks.map((lnk) => (
                  <li key={lnk.href}>
                    <Link
                      href={lnk.href}
                      className="hover:underline underline-offset-4 cursor-pointer"
                      style={{ color: "var(--sc-muted)" }}
                    >
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Links */}
            <div className="lg:col-span-2">
              <h4 className="sc-mono text-[11px] font-bold mb-4" style={{ color: "var(--sc-text)" }}>
                {copy.footer.colLegal}
              </h4>
              <ul className="space-y-2.5 text-[14px]">
                {copy.footer.legalLinks.map((lnk) => (
                  <li key={lnk.href}>
                    <Link
                      href={lnk.href}
                      className="hover:underline underline-offset-4 cursor-pointer text-start"
                      style={{ color: "var(--sc-muted)" }}
                    >
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Official Sources */}
            <div className="lg:col-span-3">
              <h4 className="sc-mono text-[11px] font-bold mb-4" style={{ color: "var(--sc-text)" }}>
                {copy.footer.colOfficial}
              </h4>
              <ul className="space-y-2.5 text-[14px]">
                {copy.footer.officialLinks.map((lnk) => (
                  <li key={lnk.href}>
                    <a
                      href={lnk.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                      style={{ color: "var(--sc-muted)" }}
                    >
                      <span>{lnk.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-75 flex-shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px]" style={{ color: "var(--sc-muted)" }}>
            <span>{copy.footer.copyright}</span>
            <span className="sc-mono text-[11px]">
              SCHOLARCHINA · 2027 INTAKE
            </span>
          </div>
        </div>
      </footer>

      {/* ═══════════════════════════════════════════════════════════════
          GUEST SIGN-UP GATE MODAL (Marquee pills & locked feature cards)
         ═══════════════════════════════════════════════════════════════ */}
      {gateModal.open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sc-gate-title"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setGateModal({ open: false, title: "" })}
          />
          <div
            className="sc-card relative z-10 w-full max-w-[440px] p-6 sm:p-7"
            style={{
              boxShadow: "var(--sc-shadow)",
              borderColor: "var(--sc-border-strong)",
            }}
          >
            <button
              type="button"
              onClick={() => setGateModal({ open: false, title: "" })}
              aria-label="Close modal"
              className="absolute top-4 p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              style={{
                right: isRtl ? "auto" : 16,
                left: isRtl ? 16 : "auto",
                color: "var(--sc-muted)",
              }}
            >
              <X className="w-4 h-4" />
            </button>

            <div
              className="w-11 h-11 rounded-[10px] flex items-center justify-center mb-4"
              style={{
                backgroundColor: "var(--sc-accent-tint)",
                color: "var(--sc-accent-soft)",
              }}
            >
              <Lock className="w-5 h-5" />
            </div>

            <span
              className="sc-mono text-[10.5px] font-bold block mb-1.5"
              style={{ color: "var(--sc-accent-soft)" }}
            >
              {copy.gateModal.eyebrow}
            </span>

            <h3 id="sc-gate-title" className="text-[20px] font-bold leading-snug mb-2">
              {gateModal.title || copy.gateModal.defaultTitle}
            </h3>

            <p className="text-[14px] mb-6" style={{ color: "var(--sc-muted)" }}>
              {copy.gateModal.desc}
            </p>

            <div className="space-y-2.5">
              <Link
                href={
                  gateModal.targetHref
                    ? `/auth/register?next=${encodeURIComponent(gateModal.targetHref)}`
                    : "/auth/register"
                }
                className="sc-btn-primary w-full !py-3"
              >
                <span>{copy.gateModal.signupBtn}</span>
                <ArrowRight className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`} />
              </Link>
              <Link
                href={
                  gateModal.targetHref
                    ? `/auth/login?next=${encodeURIComponent(gateModal.targetHref)}`
                    : "/auth/login"
                }
                className="sc-btn-ghost w-full !py-2.5"
              >
                {copy.gateModal.loginBtn}
              </Link>
            </div>

            <p
              className="text-[12px] text-center mt-4"
              style={{ color: "var(--sc-muted)" }}
            >
              {copy.gateModal.note}
            </p>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          FLOATING WHATSAPP ACTION BUTTON (Bottom-Right, Circular Green)
         ═══════════════════════════════════════════════════════════════ */}
      <a
        href="https://wa.me/212600000000?text=Hello%20ScholarChina%2C%20I%20would%20like%20help%20with%20my%202027%20China%20scholarship%20application."
        target="_blank"
        rel="noopener noreferrer"
        aria-label={copy.whatsappLabel}
        title={copy.whatsappLabel}
        className="fixed bottom-5 right-5 z-[60] w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-transform hover:scale-105 active:scale-95"
        style={{
          backgroundColor: "#25D366",
          boxShadow: "0 10px 28px rgba(37, 211, 102, 0.38)",
        }}
      >
        <svg
          viewBox="0 0 32 32"
          className="w-7 h-7 fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.592 4.46 1.716 6.4L3.2 28.8l6.58-1.724a12.74 12.74 0 0 0 6.224 1.624h.004c7.058 0 12.796-5.74 12.796-12.8 0-3.42-1.332-6.634-3.752-9.052A12.72 12.72 0 0 0 16.004 3.2zm0 23.332h-.004a10.6 10.6 0 0 1-5.408-1.48l-.388-.23-3.904 1.024 1.044-3.808-.252-.4a10.56 10.56 0 0 1-1.624-5.638c0-5.844 4.756-10.6 10.604-10.6 2.832 0 5.492 1.104 7.492 3.108a10.53 10.53 0 0 1 3.104 7.496c0 5.844-4.756 10.6-10.664 10.528zm5.816-7.94c-.32-.16-1.888-.932-2.18-1.04-.292-.108-.504-.16-.716.16-.212.32-.824 1.04-1.012 1.252-.184.212-.372.24-.692.08-.32-.16-1.348-.496-2.568-1.584-.948-.848-1.588-1.896-1.776-2.216-.184-.32-.02-.492.14-.652.144-.144.32-.372.48-.56.16-.184.212-.32.32-.532.108-.212.052-.4-.028-.56-.08-.16-.716-1.728-.984-2.368-.26-.624-.52-.54-.716-.548-.184-.01-.4-.01-.612-.01-.212 0-.56.08-.852.4-.292.32-1.116 1.092-1.116 2.664 0 1.572 1.144 3.092 1.304 3.304.16.212 2.252 3.44 5.456 4.824.764.328 1.36.524 1.824.672.764.244 1.46.208 2.012.128.612-.092 1.888-.772 2.152-1.516.268-.744.268-1.384.188-1.516-.08-.132-.292-.212-.612-.372z" />
        </svg>
      </a>
    </div>
  );
}
