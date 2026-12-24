"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  GraduationCap,
  Building2,
  Megaphone,
  Target,
  ArrowLeftRight,
  Calendar,
  Trophy,
  Star,
  Pin,
  FolderCheck,
  Sparkles,
  ShoppingBag,
  Calculator,
  BookOpen,
  Plane,
  Gift,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ShoppingCart,
  Shield,
  Briefcase,
  CreditCard,
} from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import {
  getCurrentAccount,
  clearActiveSession,
  homeRouteFor,
  isPlanActive,
  getUniversityNews,
  type ScAccountMeta,
} from "@/lib/scPlatformStore";

export type SidebarActiveTab = string;

interface StudentSidebarProps {
  activeTab?: SidebarActiveTab;
}

interface NavItemDef {
  id: string;
  href: string;
  label: { en: string; fr: string; ar: string };
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavGroupDef {
  groupLabel?: { en: string; fr: string; ar: string };
  items: NavItemDef[];
}

export default function StudentSidebar({ activeTab }: StudentSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang } = useLang();
  const l = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";

  const [mobileOpen, setMobileOpen] = useState(false);
  const [acc, setAcc] = useState<ScAccountMeta | null>(null);
  const [newsCount, setNewsCount] = useState(0);

  useEffect(() => {
    const sync = () => {
      setAcc(getCurrentAccount());
      setNewsCount(getUniversityNews().length);
    };
    sync();
    window.addEventListener("sc_store_updated", sync);
    return () => window.removeEventListener("sc_store_updated", sync);
  }, [pathname]);

  const role = acc?.role || "student";
  const activePlan = isPlanActive(acc);
  const cartCount = acc?.cart?.length || 0;

  const studentGroups: NavGroupDef[] = [
    {
      groupLabel: { en: "DISCOVER", fr: "DÉCOUVRIR", ar: "استكشاف" },
      items: [
        { id: "home", href: "/student-portal", label: { en: "Dashboard", fr: "Tableau de bord", ar: "لوحة التحكم" }, icon: LayoutGrid },
        { id: "scholarships", href: "/scholarships", label: { en: "Scholarships", fr: "Bourses", ar: "المنح الدراسية" }, icon: GraduationCap },
        { id: "universities", href: "/universities", label: { en: "Universities", fr: "Universités", ar: "الجامعات" }, icon: Building2 },
        {
          id: "news",
          href: "/news",
          label: { en: "University news", fr: "Actualités universités", ar: "أخبار الجامعات" },
          icon: Megaphone,
          badge: newsCount > 0 ? String(newsCount) : undefined,
        },
        { id: "eligibility", href: "/eligibility", label: { en: "Eligibility check", fr: "Test d'éligibilité", ar: "اختبار الأهلية" }, icon: Target },
        { id: "compare", href: "/compare", label: { en: "Compare", fr: "Comparer", ar: "المقارنة" }, icon: ArrowLeftRight },
        { id: "intake-calendar", href: "/intake-calendar", label: { en: "Intake calendar", fr: "Calendrier 2027", ar: "تقويم 2027" }, icon: Calendar },
        { id: "stories", href: "/stories", label: { en: "Success stories", fr: "Témoignages", ar: "قصص النجاح" }, icon: Trophy },
      ],
    },
    {
      groupLabel: { en: "APPLY", fr: "CANDIDATER", ar: "التقديم" },
      items: [
        {
          id: "choices",
          href: "/choices",
          label: { en: "My 3 choices", fr: "Mes 3 choix", ar: "اختياراتي الـ 3" },
          icon: Star,
          badge: acc?.choices?.length ? `${acc.choices.length}/3` : "⭐",
        },
        { id: "tracker", href: "/tracker", label: { en: "My applications", fr: "Mes candidatures", ar: "طلباتي" }, icon: Pin },
        { id: "documents", href: "/documents", label: { en: "Documents", fr: "Documents", ar: "الوثائق" }, icon: FolderCheck },
      ],
    },
    {
      groupLabel: { en: "WRITE", fr: "RÉDIGER", ar: "الكتابة" },
      items: [
        { id: "writing-studio", href: "/writing-studio", label: { en: "Writing studio", fr: "Studio de rédaction", ar: "استوديو الكتابة" }, icon: Sparkles },
      ],
    },
    {
      groupLabel: { en: "SERVICES & HELP", fr: "SERVICES & AIDE", ar: "الخدمات والمساعدة" },
      items: [
        {
          id: "services",
          href: "/services",
          label: { en: "Services", fr: "Services", ar: "الخدمات" },
          icon: ShoppingBag,
          badge: cartCount > 0 ? `🛒 ${cartCount}` : undefined,
        },
        { id: "costs", href: "/costs", label: { en: "Cost calculator", fr: "Calculateur coûts", ar: "حاسبة التكاليف" }, icon: Calculator },
        { id: "guides", href: "/guides", label: { en: "Guides", fr: "Guides pas à pas", ar: "الأدلة الإرشادية" }, icon: BookOpen },
        { id: "flights", href: "/flights", label: { en: "Flights", fr: "Vols vers la Chine", ar: "رحلات الصين" }, icon: Plane },
        { id: "invite", href: "/invite", label: { en: "Invite friends", fr: "Parrainer ($20)", ar: "ادعُ أصدقاءك ($20)" }, icon: Gift },
        { id: "plans", href: "/plans", label: { en: "Plans", fr: "Forfaits", ar: "الباقات" }, icon: CreditCard },
        { id: "profile", href: "/profile", label: { en: "My account", fr: "Mon compte", ar: "حسابي" }, icon: UserIcon },
      ],
    },
  ];

  const providerGroups: NavGroupDef[] = [
    {
      groupLabel: { en: "PARTNER PORTAL", fr: "ESPACE PARTENAIRE", ar: "بوابة الشريك" },
      items: [
        { id: "provider", href: "/provider-portal", label: { en: "Partner dashboard", fr: "Tableau prestataire", ar: "لوحة مقدم الخدمة" }, icon: Briefcase },
        { id: "profile", href: "/profile", label: { en: "My account", fr: "Mon compte", ar: "حسابي" }, icon: UserIcon },
      ],
    },
  ];

  const universityGroups: NavGroupDef[] = [
    {
      groupLabel: { en: "UNIVERSITY PORTAL", fr: "ESPACE UNIVERSITÉ", ar: "بوابة الجامعة" },
      items: [
        { id: "uniportal", href: "/university-portal", label: { en: "University portal", fr: "Portail université", ar: "بوابة الجامعة" }, icon: Building2 },
        { id: "news", href: "/news", label: { en: "Public news feed", fr: "Fil d'actualités", ar: "صفحة الإعلانات" }, icon: Megaphone },
        { id: "profile", href: "/profile", label: { en: "My account", fr: "Mon compte", ar: "حسابي" }, icon: UserIcon },
      ],
    },
  ];

  const adminGroups: NavGroupDef[] = [
    {
      groupLabel: { en: "TEAM CONSOLE", fr: "CONSOLE ÉQUIPE", ar: "لوحة الإدارة" },
      items: [
        { id: "admin", href: "/admin", label: { en: "Team Console", fr: "Console d'équipe", ar: "وحدة تحكم الفريق" }, icon: Shield },
        { id: "news", href: "/news", label: { en: "University news", fr: "Actualités", ar: "أخبار الجامعات" }, icon: Megaphone },
        { id: "services", href: "/services", label: { en: "Services catalog", fr: "Catalogue services", ar: "الخدمات" }, icon: ShoppingBag },
        { id: "profile", href: "/profile", label: { en: "My account", fr: "Mon compte", ar: "حسابي" }, icon: UserIcon },
      ],
    },
  ];

  const groups =
    role === "admin"
      ? adminGroups
      : role === "provider"
      ? providerGroups
      : role === "university"
      ? universityGroups
      : studentGroups;

  const isItemActive = (item: NavItemDef) => {
    if (activeTab && activeTab === item.id) return true;
    if (pathname === item.href) return true;
    if (item.href === "/scholarships" && pathname.startsWith("/scholarship")) return true;
    if (item.href === "/universities" && pathname.startsWith("/university/")) return true;
    if (item.href === "/guides" && (pathname.startsWith("/morocco-guide") || pathname.startsWith("/medical-guide") || pathname.startsWith("/csca") || pathname.startsWith("/pre-departure"))) return true;
    if (item.href === "/writing-studio" && (pathname.startsWith("/professor-email") || pathname.startsWith("/sop"))) return true;
    if (item.href === "/services" && pathname.startsWith("/cart")) return true;
    return false;
  };

  const handleLogout = () => {
    clearActiveSession();
    router.push("/");
  };

  const initials = (acc?.name || "SC")
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const roleBadgeLabel =
    role === "admin"
      ? "Team Console"
      : role === "provider"
      ? "Verified Partner"
      : role === "university"
      ? "University Staff"
      : activePlan
      ? acc?.plan === "premium"
        ? "Premium ($499)"
        : "Student ($99)"
      : "Free Account";

  const renderMenuBody = (closeOnClick = false) => (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-4">
        {/* Brand + Quick Top Controls */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link
            href={homeRouteFor(acc)}
            onClick={() => closeOnClick && setMobileOpen(false)}
            className="flex items-center gap-2.5 text-white font-bold text-base"
          >
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6d5ef0] to-blue-500 flex items-center justify-center text-xs font-black text-white shadow">
              SC
            </span>
            <span>
              Scholar<b className="text-[#b4abff]">China</b>
            </span>
          </Link>

          <div className="flex items-center gap-1">
            {role === "student" && (
              <Link
                href="/cart"
                onClick={() => closeOnClick && setMobileOpen(false)}
                title="Cart & Orders"
                className="relative p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#6d5ef0] text-white text-[9px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              aria-label="Language"
              className="px-1.5 py-1 rounded-lg bg-[#171b27] border border-[#2a3142] text-[11px] font-bold text-slate-200 outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="ar">ع</option>
            </select>
          </div>
        </div>

        {/* Grouped Navigation (Exact match to ScholarChina-site_17 sideGroups) */}
        <nav className="space-y-4">
          {groups.map((grp, gIdx) => (
            <div key={gIdx} className="space-y-0.5">
              {grp.groupLabel && (
                <div className="px-3 pb-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#7e879d]">
                  {grp.groupLabel[l]}
                </div>
              )}
              {grp.items.map((item) => {
                const Icon = item.icon;
                const on = isItemActive(item);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => closeOnClick && setMobileOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                      on
                        ? "bg-[#6d5ef0] text-white font-semibold shadow-md shadow-[#6d5ef0]/25"
                        : "text-[#aeb6ca] hover:text-white hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{item.label[l]}</span>
                    </span>
                    {item.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          on ? "bg-white/20 text-white" : "bg-[#1c2132] text-[#b4abff]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Upgrade Card & Account Footer */}
      <div className="pt-4 mt-4 border-t border-[#1d2230] space-y-3">
        {role === "student" && acc?.plan === "student" && activePlan && (
          <Link
            href="/checkout?plan=upgrade"
            onClick={() => closeOnClick && setMobileOpen(false)}
            className="block p-3 rounded-xl bg-gradient-to-r from-[#6d5ef0]/20 to-indigo-500/10 border border-[#6d5ef0]/40 hover:border-[#6d5ef0] transition-all"
          >
            <div className="text-xs font-bold text-white">⭐ Premium Done-For-You</div>
            <div className="text-[11px] text-[#949cb0] mt-0.5">
              Pick 3 universities — advisor handles all
            </div>
            <div className="text-xs font-bold text-[#b4abff] mt-1">Upgrade for $400 →</div>
          </Link>
        )}

        {role === "student" && !activePlan && (
          <Link
            href="/plans"
            onClick={() => closeOnClick && setMobileOpen(false)}
            className="block p-3 rounded-xl bg-[#6d5ef0]/15 border border-[#6d5ef0]/40 hover:border-[#6d5ef0] transition-all"
          >
            <div className="text-xs font-bold text-white">⭐ Unlock Full Platform</div>
            <div className="text-[11px] text-[#b4abff] mt-0.5">Plans from $99 →</div>
          </Link>
        )}

        {acc ? (
          <div className="flex items-center justify-between gap-2 px-1.5 py-1">
            <Link
              href="/profile"
              onClick={() => closeOnClick && setMobileOpen(false)}
              className="flex items-center gap-2.5 min-w-0 group"
            >
              <span className="w-8 h-8 rounded-full bg-[#6d5ef0]/25 border border-[#6d5ef0]/40 text-[#d4ceff] text-xs font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate group-hover:text-[#b4abff]">
                  {acc.name}
                </div>
                <div className="text-[10px] text-[#949cb0] truncate">{roleBadgeLabel}</div>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="p-2 rounded-lg text-[#949cb0] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/auth/login"
              className="py-2 rounded-lg bg-[#171b27] border border-[#2a3142] text-center text-xs font-bold text-white"
            >
              Log in
            </Link>
            <Link
              href="/auth/register"
              className="py-2 rounded-lg bg-[#6d5ef0] text-center text-xs font-bold text-white"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#0e111a] border-r border-[#1d2230] flex-col p-3.5 flex-shrink-0 z-30 h-screen sticky top-0 overflow-y-auto">
        {renderMenuBody(false)}
      </aside>

      {/* Mobile Sticky Header */}
      <div className="lg:hidden w-full bg-[#12151f] border-b border-[#1d2230] px-4 h-14 flex items-center justify-between sticky top-0 z-40">
        <Link href={homeRouteFor(acc)} className="flex items-center gap-2 text-white font-bold text-sm">
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6d5ef0] to-blue-500 flex items-center justify-center text-[11px] font-black">
            SC
          </span>
          <span>ScholarChina</span>
        </Link>

        <div className="flex items-center gap-2">
          {role === "student" && (
            <Link href="/cart" className="relative p-1.5 text-slate-300">
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#6d5ef0] text-white text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#0e111a] border-r border-[#1d2230] p-4 h-full overflow-y-auto">
            {renderMenuBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
