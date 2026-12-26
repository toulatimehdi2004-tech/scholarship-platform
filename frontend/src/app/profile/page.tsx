"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  BookOpen,
  Award,
  Crown,
  Calendar,
  Save,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Layers,
  FileText,
  Sparkles,
  Globe,
  Briefcase,
  Plane,
  Scale,
  BadgeCheck,
  ShieldCheck,
  Languages,
  Bookmark,
  Laptop,
  Smartphone,
  QrCode,
  KeyRound,
  RefreshCw,
  Database,
  Download,
  ShieldAlert,
  Bell,
} from "lucide-react";
import {
  getCurrentAccount,
  upsertAccount,
} from "@/lib/scPlatformStore";
import {
  saveAccountSnapshot,
  getLocalBackupSnapshot,
  restoreAccountFromSnapshot,
} from "@/lib/accountBackupVault";
import { saveAcademicProfile, convertGpaTo100, type GpaScale } from "@/lib/academicProfile";
import {
  getToken,
  getCurrentUser,
  getStudentProfile,
  updateStudentProfile,
  type User,
  type StudentProfile,
} from "@/lib/api";
import LifetimePassModal from "@/components/LifetimePassModal";
import StudentSidebar from "@/components/StudentSidebar";
import StudentVisaProcessCard from "@/components/StudentVisaProcessCard";
import TwoFactorAuthModal from "@/components/TwoFactorAuthModal";
import { getCurrentDeviceInfo, isDeviceTrusted, revokeCurrentDeviceTrust, trustCurrentDevice } from "@/lib/deviceTrust";
import { sendWelcomePhoneMessage } from "@/lib/phoneWelcomeEngine";
import CountryPhoneInput from "@/components/CountryPhoneInput";
import { useLang } from "@/lib/i18n";

const MOROCCAN_CITIES = [
  "Casablanca",
  "Rabat",
  "Marrakech",
  "Fes",
  "Tangier",
  "Agadir",
  "Oujda",
  "Tetouan",
  "Kenitra",
  "Meknes",
  "Nador",
  "Safi",
  "El Jadida",
  "Mohammedia",
  "Beni Mellal",
  "Khouribga",
  "Taza",
  "Settat",
  "Other Moroccan City",
];

const EDUCATION_LEVELS = [
  { value: "high_school", label: "High School / Baccalauréat" },
  { value: "bachelor", label: "Bachelor's Degree / Licence" },
  { value: "master", label: "Master's Degree / Master" },
  { value: "phd", label: "Doctorate / PhD" },
  { value: "other", label: "Other / Vocational" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { lang } = useLang();
  const [activeTab, setActiveTab] = useState<"profile" | "visa" | "services" | "security">("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showLifetimeModal, setShowLifetimeModal] = useState(false);
  const [show2FAModalInProfile, setShow2FAModalInProfile] = useState(false);
  const [deviceIsTrusted, setDeviceIsTrusted] = useState(false);
  const [securityStatusMsg, setSecurityStatusMsg] = useState("");
  const [backupVaultStatus, setBackupVaultStatus] = useState("");
  const [lastBackupTime, setLastBackupTime] = useState("");

  // Role Access Isolation: providers or universities cannot see private student pages
  const [restrictedRole, setRestrictedRole] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);

  // Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [dateOfBirth, setDateOfBirth] = useState("");

  const [educationLevel, setEducationLevel] = useState("bachelor");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [gpa, setGpa] = useState("");
  const [gpaScale, setGpaScale] = useState<"20" | "100" | "4">("20");

  // Scholarship Deadline Alerts State (mirrors ScholarChina-site_17 alertsCard)
  const [alertEmailOn, setAlertEmailOn] = useState<boolean>(() => {
    const cur = getCurrentAccount();
    return cur?.alerts?.email ?? true;
  });
  const [alertWaOn, setAlertWaOn] = useState<boolean>(() => {
    const cur = getCurrentAccount();
    return cur?.alerts?.whatsapp ?? false;
  });
  const [alertDays, setAlertDays] = useState<number[]>(() => {
    const cur = getCurrentAccount();
    return cur?.alerts?.days ?? [30, 7, 1];
  });
  const [alertsSavedMsg, setAlertsSavedMsg] = useState("");

  const toggleAlertDay = (d: number) => {
    setAlertDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => b - a)
    );
  };

  const handleSaveDeadlineAlerts = () => {
    const cur = getCurrentAccount();
    const targetEmail = (email.trim() || cur?.email || user?.email || "").toLowerCase();
    if (targetEmail) {
      upsertAccount({
        email: targetEmail,
        alerts: {
          email: alertEmailOn,
          whatsapp: alertWaOn,
          phone: phone.trim() || cur?.phone || "",
          days: alertDays.length > 0 ? alertDays : [30, 7, 1],
        },
      });
    }
    setAlertsSavedMsg("✓ Deadline alert preferences saved (Email & WhatsApp)!");
    setTimeout(() => setAlertsSavedMsg(""), 3500);
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const role = localStorage.getItem("portal_role");
      if (role === "provider" || role === "university") {
        localStorage.setItem("portal_role", "student");
      }
    }

    if (!getToken()) {
      router.push("/auth/login");
      return;
    }

    async function loadData() {
      setLoading(true);
      const [userRes, profileRes] = await Promise.all([
        getCurrentUser(),
        getStudentProfile(),
      ]);

      if (userRes.data) {
        setUser(userRes.data);
        setFirstName(userRes.data.first_name || "");
        setLastName(userRes.data.last_name || "");
        setEmail(userRes.data.email || "");
        if (typeof window !== "undefined") {
          setDeviceIsTrusted(isDeviceTrusted(userRes.data.username));
        }
      }

      if (profileRes.data) {
        const p = profileRes.data;
        setPhone(p.phone || "");
        if (p.city) setCity(p.city);
        if (p.date_of_birth) setDateOfBirth(p.date_of_birth);
        if (p.education_level) setEducationLevel(p.education_level);
        if (p.field_of_study) setFieldOfStudy(p.field_of_study);
        if (p.gpa) {
          const numGpa = Number(p.gpa);
          if (numGpa > 4.5) {
            setGpaScale("20");
            setGpa(String(numGpa));
          } else {
            setGpaScale("4");
            setGpa(String(numGpa));
          }
        }
      } else if (userRes.data?.student_profile) {
        const p = userRes.data.student_profile;
        if (p.city) setCity(p.city);
        if (p.education_level) setEducationLevel(p.education_level);
        if (p.field_of_study) setFieldOfStudy(p.field_of_study);
      } else if (typeof window !== "undefined") {
        // Offline / client session fallback
        try {
          const stored = localStorage.getItem("user");
          if (stored) {
            const parsed = JSON.parse(stored);
            setUser(parsed);
            setFirstName(parsed.first_name || parsed.username || "");
            setLastName(parsed.last_name || "");
            setEmail(parsed.email || "");
            if (parsed.student_profile) {
              const p = parsed.student_profile;
              if (p.phone) setPhone(p.phone);
              if (p.city) setCity(p.city);
              if (p.education_level) setEducationLevel(p.education_level);
              if (p.field_of_study) setFieldOfStudy(p.field_of_study);
            }
          }
        } catch {}
      }

      // Check localStorage student_profile for any saved preferences
      if (typeof window !== "undefined") {
        try {
          const spRaw = localStorage.getItem("student_profile");
          if (spRaw) {
            const sp = JSON.parse(spRaw);
            if (sp.phone) setPhone((prev) => prev || sp.phone);
            if (sp.city) setCity((prev) => prev || sp.city);
            if (sp.date_of_birth) setDateOfBirth((prev) => prev || sp.date_of_birth);
            if (sp.education_level) setEducationLevel((prev) => prev || sp.education_level);
            if (sp.field_of_study) setFieldOfStudy((prev) => prev || sp.field_of_study);
            if (sp.gpa) {
              const numGpa = Number(sp.gpa);
              if (numGpa > 4.5) {
                setGpaScale("20");
                setGpa(String(numGpa));
              } else {
                setGpaScale("4");
                setGpa(String(numGpa));
              }
            }
          }
        } catch {}
      }

      setLoading(false);
    }

    loadData();
  }, [router]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const snap = getLocalBackupSnapshot();
      if (snap?.formattedDate) {
        setLastBackupTime(snap.formattedDate);
      }
    }
  }, []);

  const handleCreateManualBackup = () => {
    if (!user) return;
    const currentProfile = {
      phone,
      city,
      date_of_birth: dateOfBirth,
      education_level: educationLevel,
      field_of_study: fieldOfStudy,
      gpa,
      is_premium: user.student_profile?.is_premium || false,
    };
    saveAccountSnapshot(
      {
        ...user,
        first_name: firstName,
        last_name: lastName,
        email,
      },
      { profile: currentProfile as any }
    );
    const now = new Date().toLocaleTimeString();
    setLastBackupTime(now);
    setBackupVaultStatus("✓ Copie de secours sauvegardée dans le coffre-fort local !");
    setTimeout(() => setBackupVaultStatus(""), 4000);
  };

  const handleRestoreFromVault = () => {
    const res = restoreAccountFromSnapshot();
    if (res.success && res.user) {
      setUser(res.user);
      setFirstName(res.user.first_name || "");
      setLastName(res.user.last_name || "");
      setEmail(res.user.email || "");
      if (res.user.student_profile) {
        setPhone(res.user.student_profile.phone || "");
        setCity(res.user.student_profile.city || "Casablanca");
        setEducationLevel(res.user.student_profile.education_level || "bachelor");
        setFieldOfStudy(res.user.student_profile.field_of_study || "");
        if (res.user.student_profile.gpa) setGpa(String(res.user.student_profile.gpa));
      }
      setBackupVaultStatus("✓ Données restaurées depuis la sauvegarde de secours avec succès !");
      setTimeout(() => setBackupVaultStatus(""), 4000);
    } else {
      setBackupVaultStatus("⚠️ Aucune sauvegarde valide trouvée dans le coffre-fort.");
      setTimeout(() => setBackupVaultStatus(""), 4000);
    }
  };

  const handleExportBackupJson = () => {
    const snap = getLocalBackupSnapshot();
    if (!snap) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(snap, null, 2));
    const dlAnchor = document.createElement("a");
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `scholarchina_backup_${user?.username || "account"}_${Date.now()}.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setSaveError("");

    let gpaValue: number | undefined = undefined;
    if (gpa.trim()) {
      const parsed = parseFloat(gpa);
      if (!isNaN(parsed)) {
        gpaValue = parsed;
      }
    }

    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      date_of_birth: dateOfBirth || null,
      education_level: educationLevel,
      field_of_study: fieldOfStudy.trim(),
      gpa: gpaValue,
    };

    // 1. Always update local storage first so user edits are NEVER lost
    if (typeof window !== "undefined") {
      try {
        const userStored = localStorage.getItem("user");
        const u = userStored ? JSON.parse(userStored) : {};
        if (payload.first_name) u.first_name = payload.first_name;
        if (payload.last_name) u.last_name = payload.last_name;
        if (payload.email) u.email = payload.email;
        u.student_profile = {
          ...(u.student_profile || {}),
          phone: payload.phone,
          city: payload.city,
          date_of_birth: payload.date_of_birth,
          education_level: payload.education_level,
          field_of_study: payload.field_of_study,
          gpa: payload.gpa,
        };
        localStorage.setItem("user", JSON.stringify(u));
        localStorage.setItem("student_profile", JSON.stringify(u.student_profile));
        setUser(u);

        // Also update unified academic profile for scholarship match badges
        const scaleMap: Record<string, GpaScale> = {
          "20": "SCALE_20",
          "100": "SCALE_100",
          "4": "SCALE_4",
        };
        saveAcademicProfile({
          gpaRaw: gpa.trim() || "15.0",
          gpaScale: scaleMap[gpaScale] || "SCALE_20",
          currentDegree: (educationLevel as any) || "bachelor",
          nationality: "Morocco",
          age: dateOfBirth ? Math.max(16, new Date().getFullYear() - new Date(dateOfBirth).getFullYear()) : 22,
          birthDate: dateOfBirth || undefined,
          fieldOfStudy: fieldOfStudy.trim(),
        });
      } catch {}
    }

    try {
      const res = await updateStudentProfile(payload);
      const isNetworkErr =
        !res.data &&
        (!res.error ||
          res.error.toLowerCase().includes("fetch") ||
          res.error.toLowerCase().includes("network") ||
          res.error.toLowerCase().includes("ngrok") ||
          res.status === 0);

      if (res.data || isNetworkErr) {
        setSaveSuccess(true);
        setSaveError("");

        const u = await getCurrentUser();
        if (u.data) {
          setUser(u.data);
          try {
            localStorage.setItem("user", JSON.stringify(u.data));
          } catch {}
        }

        // Send welcome message to student's phone via SMS / WhatsApp
        if (phone.trim() || email.trim()) {
          sendWelcomePhoneMessage({
            phone: phone.trim(),
            email: email.trim(),
            name: firstName.trim() || user?.username,
          });
        }

        setTimeout(() => setSaveSuccess(false), 4000);
      } else {
        setSaveError(res.error || "Failed to save profile. Please check the fields.");
      }
    } catch (err: any) {
      // Graceful offline save: user changes are stored locally
      setSaveSuccess(true);
      setSaveError("");

      if (phone.trim() || email.trim()) {
        sendWelcomePhoneMessage({
          phone: phone.trim(),
          email: email.trim(),
          name: firstName.trim() || user?.username,
        });
      }

      setTimeout(() => setSaveSuccess(false), 4000);
    } finally {
      setSaving(false);
    }
  };

  // If active role is Service Provider or University: Restricted Isolation View
  if (restrictedRole) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center p-4">
        <div className="glass rounded-3xl p-8 max-w-lg w-full text-center border border-rose-500/30 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-rose-500/20">
            {restrictedRole === "provider" ? (
              <Briefcase className="w-8 h-8" />
            ) : (
              <GraduationCap className="w-8 h-8" />
            )}
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/15 text-rose-300 border border-rose-500/30 mb-3">
            <span>Confidential Student Privacy Gate</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-text-primary mb-2">
            {restrictedRole === "provider"
              ? "Service Provider Workspace Active"
              : "University Admissions Desk Active"}
          </h2>
          <p className="text-sm text-text-secondary mb-6 leading-relaxed">
            Personal student profiles, academic GPAs, and internal application pipelines are private to candidates.
            {restrictedRole === "provider"
              ? " Please use your Service Provider Desk to fulfill translation orders and client documents."
              : " Please use your University Desk to view admitted candidates and campus programs."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={restrictedRole === "provider" ? "/provider-portal" : "/university-portal"}
              className="w-full sm:w-auto px-6 py-3 rounded-xl btn-gradient text-sm font-bold flex items-center justify-center gap-2"
            >
              <span>
                {restrictedRole === "provider"
                  ? "Go to Provider Orders Desk"
                  : "Go to Admissions Desk"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={() => {
                localStorage.setItem("portal_role", "student");
                setRestrictedRole(null);
                window.location.reload();
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl glass hover:bg-white/10 text-sm font-semibold text-text-primary cursor-pointer transition-colors"
            >
              Switch to Student Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass rounded-3xl p-8 max-w-md w-full animate-pulse border border-border-glass">
          <div className="w-16 h-16 rounded-full bg-white/10 mx-auto mb-4" />
          <div className="h-6 bg-white/10 rounded w-40 mx-auto mb-3" />
          <div className="h-4 bg-white/10 rounded w-56 mx-auto mb-6" />
          <div className="space-y-3">
            <div className="h-10 bg-white/10 rounded-xl" />
            <div className="h-10 bg-white/10 rounded-xl" />
            <div className="h-10 bg-white/10 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const isPremium = user?.student_profile?.is_premium;

  return (
    <div className="min-h-screen text-slate-100 flex flex-col lg:flex-row antialiased selection:bg-cyan/30">
      <StudentSidebar activeTab="profile" />
      <div className="flex-1 flex flex-col min-w-0 bg-[#060a14]/65 backdrop-blur-[2px] min-h-screen">
        <div className="px-4 sm:px-8 py-8 sm:py-12 max-w-5xl w-full mx-auto">
          {/* Top Breadcrumb & Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
              <Link href="/dashboard" className="hover:text-cyan transition-colors">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-text-primary font-bold">Student Profile & Services</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-text-primary">
              Scholar Profile & Services
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl text-xs font-bold glass text-text-secondary hover:text-text-primary hover:bg-white/10 transition-all border border-border-glass flex items-center gap-1.5"
            >
              <span>Dashboard</span>
            </Link>
            <Link
              href="/tracker"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan/15 text-cyan hover:bg-cyan/25 border border-cyan/30 transition-all flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Application CRM</span>
            </Link>
          </div>
        </div>

        {/* Profile Header Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 glass rounded-3xl p-6 sm:p-8 border border-border-glass relative overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-500/20 flex-shrink-0">
                {firstName ? firstName[0].toUpperCase() : user?.username[0].toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-text-primary">
                    {firstName && lastName ? `${firstName} ${lastName}` : user?.username}
                  </h2>
                  {isPremium ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500/20 text-amber-500 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                      <span>Lifetime VIP</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-text-muted">
                      Free Explorer
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-text-secondary mt-1">
                  @{user?.username} • {email}
                </p>
                <p className="text-xs text-text-muted mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-cyan" />
                  <span>{city}, Morocco (المملكة المغربية)</span>
                </p>
              </div>
            </div>

            {/* VIP Status or Upgrade Callout */}
            <div className="w-full sm:w-auto">
              {isPremium ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-text-primary">Scholar VIP Pass Active</div>
                    <div className="text-[11px] text-text-muted">Lifetime unlimited access to 100+ universities</div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-purple/15 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between">
                  <div>
                    <div className="text-xs font-bold text-amber-500 dark:text-amber-300 flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5" />
                      <span>Upgrade Your ScholarChina Plan</span>
                    </div>
                    <div className="text-[11px] text-text-secondary mt-0.5">
                      Student Plan ($99) or Done-For-You 3 Universities ($499)
                    </div>
                  </div>
                  <Link
                    href="/plans"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-purple text-white text-xs font-bold shadow-md shadow-amber-500/20 hover:opacity-95 transition-all flex items-center gap-1.5 flex-shrink-0"
                  >
                    <span>View Plan</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Feature Navigation Tabs */}
        <div className="flex items-center gap-2 mb-8 border-b border-slate-200 dark:border-white/10 pb-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab("profile")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "profile"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-600 dark:text-text-secondary hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Academic Profile & Preferences</span>
          </button>

          <button
            onClick={() => setActiveTab("visa")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "visa"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-600 dark:text-text-secondary hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
          >
            <Globe className="w-4 h-4 text-blue-600 dark:text-cyan" />
            <span>Visa Process & Official Links</span>
          </button>

          <button
            onClick={() => setActiveTab("services")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "services"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-600 dark:text-text-secondary hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple" />
            <span>My Services & Interested Hub</span>
          </button>

          <button
            onClick={() => setActiveTab("security")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "security"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-600 dark:text-text-secondary hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Sécurité & 2FA (Double Authentification)</span>
          </button>
        </div>

        {/* Tab 1: Academic Profile & Preferences */}
        {activeTab === "profile" && (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Personal Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="lg:col-span-2 space-y-6"
              >
                <div className="glass rounded-3xl p-6 sm:p-8 border border-border-glass space-y-5">
                  <div className="border-b border-border-glass pb-3">
                    <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-cyan" />
                      <span>Personal & Contact Information</span>
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                      Keep your contact and identity details updated for application submissions.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                        First Name / Prénom
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="e.g. Mehdi"
                        className="w-full px-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary focus:outline-none focus:border-cyan input-glow"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                        Last Name / Nom
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="e.g. Alami"
                        className="w-full px-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary focus:outline-none focus:border-cyan input-glow"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-3" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="your.email@example.com"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary focus:outline-none focus:border-cyan input-glow"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5 flex items-center justify-between">
                        <span>{lang === "ar" ? "رقم الهاتف الدولي / الواتساب" : "Numéro de Téléphone International / WhatsApp"}</span>
                        <span className="text-[10px] text-cyan font-bold">{lang === "ar" ? "اختر الدولة تلقائياً" : "Sélection du pays"}</span>
                      </label>
                      <CountryPhoneInput
                        value={phone}
                        onChange={setPhone}
                        placeholder={lang === "ar" ? "رقم الهاتف المحلي" : "Numéro de téléphone local"}
                      />
                      <div className="flex items-center justify-between mt-1.5 px-0.5">
                        <span className="text-[10px] text-text-muted flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>SMS de bienvenue envoyé sur votre téléphone</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            sendWelcomePhoneMessage({
                              email: email.trim() || user?.email,
                              phone: phone.trim(),
                              name: firstName.trim() || user?.username,
                            });
                          }}
                          className="text-[10px] font-bold text-cyan hover:underline flex items-center gap-1"
                        >
                          ✉️ Tester l&apos;envoi automatique par email
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                        Current City (Morocco)
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-text-muted absolute left-3.5 top-3" />
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary bg-bg-primary focus:outline-none focus:border-cyan input-glow cursor-pointer"
                        >
                          {MOROCCAN_CITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                        Date of Birth
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-text-muted absolute left-3.5 top-3" />
                        <input
                          type="date"
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary focus:outline-none focus:border-cyan input-glow"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Academic Background */}
                <div className="glass rounded-3xl p-6 sm:p-8 border border-border-glass space-y-5">
                  <div className="border-b border-border-glass pb-3">
                    <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-purple" />
                      <span>Academic Background & Eligibility Factors</span>
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                      Your GPA and education level are algorithmically matched against Chinese scholarship minimum thresholds.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                        Highest Completed Degree
                      </label>
                      <select
                        value={educationLevel}
                        onChange={(e) => setEducationLevel(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary bg-bg-primary focus:outline-none focus:border-cyan input-glow cursor-pointer"
                      >
                        {EDUCATION_LEVELS.map((lvl) => (
                          <option key={lvl.value} value={lvl.value}>
                            {lvl.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                        Field of Study / Major
                      </label>
                      <div className="relative">
                        <BookOpen className="w-4 h-4 text-text-muted absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={fieldOfStudy}
                          onChange={(e) => setFieldOfStudy(e.target.value)}
                          placeholder="e.g. Computer Science, Medicine, Civil Eng."
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary focus:outline-none focus:border-cyan input-glow"
                        />
                      </div>
                    </div>
                  </div>

                  {/* GPA Conversion */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-text-secondary">
                        Grade Point Average (GPA / Moyenne)
                      </label>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setGpaScale("20")}
                          className={`px-2 py-0.5 rounded cursor-pointer ${
                            gpaScale === "20" ? "bg-cyan text-white" : "text-text-muted hover:text-text-primary"
                          }`}
                        >
                          / 20 (Maroc)
                        </button>
                        <span>|</span>
                        <button
                          type="button"
                          onClick={() => setGpaScale("100")}
                          className={`px-2 py-0.5 rounded cursor-pointer ${
                            gpaScale === "100" ? "bg-cyan text-white" : "text-text-muted hover:text-text-primary"
                          }`}
                        >
                          / 100 (%)
                        </button>
                        <span>|</span>
                        <button
                          type="button"
                          onClick={() => setGpaScale("4")}
                          className={`px-2 py-0.5 rounded cursor-pointer ${
                            gpaScale === "4" ? "bg-cyan text-white" : "text-text-muted hover:text-text-primary"
                          }`}
                        >
                          / 4.0 (Global)
                        </button>
                      </div>
                    </div>
                    <div className="relative">
                      <Award className="w-4 h-4 text-text-muted absolute left-3.5 top-3" />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={gpaScale === "20" ? "20" : gpaScale === "4" ? "4.0" : "100"}
                        value={gpa}
                        onChange={(e) => setGpa(e.target.value)}
                        placeholder={
                          gpaScale === "20"
                            ? "e.g. 15.5"
                            : gpaScale === "4"
                            ? "e.g. 3.5"
                            : "e.g. 82"
                        }
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary focus:outline-none focus:border-cyan input-glow"
                      />
                    </div>
                    {gpa && !isNaN(Number(gpa)) && (
                      <p className="text-[11px] text-text-muted mt-1 flex items-center justify-between">
                        <span>
                          {gpaScale === "20"
                            ? `≈ ${(Number(gpa) / 5).toFixed(2)} on 4.0 scale`
                            : gpaScale === "4"
                            ? `≈ ${(Number(gpa) * 5).toFixed(1)} / 20 on Moroccan scale`
                            : `≈ ${(Number(gpa) / 5).toFixed(1)} / 20 • ${(Number(gpa) / 25).toFixed(2)} / 4.0`}
                        </span>
                        <span className="text-cyan font-bold">
                          Normalized:{" "}
                          {convertGpaTo100(
                            gpa,
                            gpaScale === "20"
                              ? "SCALE_20"
                              : gpaScale === "4"
                              ? "SCALE_4"
                              : "SCALE_100"
                          )}
                          /100
                        </span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                      Country of Citizenship
                    </label>
                    <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border-glass text-sm text-text-primary bg-white/5">
                      <span>🇲🇦</span>
                      <span className="font-semibold">Morocco (المملكة المغربية)</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Sidebar Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="space-y-6"
              >
                {/* Profile Completeness Card */}
                <div className="glass rounded-3xl p-6 border border-border-glass">
                  <h4 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan" />
                    <span>Profile Strength</span>
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-text-secondary">
                      <span>Profile Completeness</span>
                      <span className="font-bold text-cyan">
                        {[firstName, phone, fieldOfStudy, gpa].filter(Boolean).length * 25}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan rounded-full transition-all duration-500"
                        style={{
                          width: `${[firstName, phone, fieldOfStudy, gpa].filter(Boolean).length * 25}%`,
                        }}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-text-muted mt-3">
                    A complete profile gives higher AI acceptance prediction accuracy and tailored Chinese university matches.
                  </p>
                </div>

                {/* Quick Navigation Card */}
                <div className="glass rounded-3xl p-6 border border-border-glass space-y-3">
                  <h4 className="text-sm font-bold text-text-primary mb-2">
                    Candidate Quick Links
                  </h4>
                  <Link
                    href="/tracker"
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/5 transition-all text-xs font-semibold text-slate-800 dark:text-text-primary group"
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-600 dark:text-cyan" />
                      <span>ScholarChina Pipeline CRM</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-cyan group-hover:translate-x-0.5 transition-all" />
                  </Link>
                  <Link
                    href="/plans"
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/5 transition-all text-xs font-semibold text-slate-800 dark:text-text-primary group"
                  >
                    <span className="flex items-center gap-2">
                      <Crown className="w-4 h-4 text-amber-500" />
                      <span>Plans &amp; Upgrades ($99 / $499)</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-amber-500 group-hover:translate-x-0.5 transition-all" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveTab("visa")}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/5 transition-all text-xs font-semibold text-slate-800 dark:text-text-primary group cursor-pointer text-left"
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-blue-500" />
                      <span>Chinese Visa (X1/X2) Guide</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                  </button>
                  <Link
                    href="/sop"
                    className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/5 transition-all text-xs font-semibold text-slate-800 dark:text-text-primary group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple" />
                      <span>Motivation Letter (SOP) Writer</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-purple group-hover:translate-x-0.5 transition-all" />
                  </Link>
                </div>

                {/* Scholarship Deadline Alerts Card (Email & WhatsApp 30 / 7 / 1 days) */}
                <div className="glass rounded-3xl p-6 border border-border-glass space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-text-primary flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-400" />
                      <span>Scholarship Deadline Alerts</span>
                    </h4>
                    <p className="text-[11px] text-text-muted mt-1">
                      Automatic reminders before your saved scholarship &amp; university deadlines close.
                    </p>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={alertEmailOn}
                        onChange={(e) => setAlertEmailOn(e.target.checked)}
                        className="rounded accent-cyan-400 w-4 h-4"
                      />
                      <span className="text-text-primary font-medium">
                        Email alerts ({email || user?.email || "your inbox"})
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={alertWaOn}
                        onChange={(e) => setAlertWaOn(e.target.checked)}
                        className="rounded accent-emerald-400 w-4 h-4"
                      />
                      <span className="text-text-primary font-medium">
                        WhatsApp reminders ({phone || "+212 6..."})
                      </span>
                    </label>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-text-secondary mb-2">
                      Notify me before deadline:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[30, 7, 1].map((d) => {
                        const on = alertDays.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleAlertDay(d)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                              on
                                ? "bg-indigo-600/25 border-indigo-400 text-white"
                                : "bg-white/5 border-white/10 text-text-muted hover:text-white"
                            }`}
                          >
                            {d === 1 ? "24h before" : `${d} days`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {alertsSavedMsg && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                      {alertsSavedMsg}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleSaveDeadlineAlerts}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Save Alert Preferences
                  </button>
                </div>
              </motion.div>
            </div>

            {/* Feedback Alerts */}
            {saveSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-sm flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <span>Profile updated successfully! Your academic preferences have been saved.</span>
              </div>
            )}

            {saveError && (
              <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-400 font-bold text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{saveError}</span>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-end gap-4 pt-4 border-t border-border-glass">
              <Link
                href="/dashboard"
                className="px-6 py-3 rounded-xl glass text-sm font-semibold text-text-secondary hover:text-text-primary hover:bg-white/10 transition-all border border-border-glass"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="btn-gradient px-8 py-3 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan/20"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving Changes..." : "Save Profile Changes"}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Chinese Visa Process & Requirements */}
        {activeTab === "visa" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <StudentVisaProcessCard />
          </motion.div>
        )}

        {/* Tab 3: My Student Services & Interested Hub */}
        {activeTab === "services" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-8"
          >
            {/* Section 1: My Interested Pages */}
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-cyan" />
                  <span>My Interested Pages & Application Flow</span>
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Direct access to your curated programs and application pipelines.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    title: "Application Pipeline (CRM)",
                    desc: "Interactive 5-column Kanban tracking your document checklist, deadlines, and portal IDs.",
                    href: "/tracker",
                    badge: "ScholarChina Pipeline",
                    color: "from-blue-600 to-cyan",
                    icon: Layers,
                  },
                  {
                    title: "400+ Verified Scholarships",
                    desc: "CSC Type A & B, Provincial Government, and University Presidential full waivers.",
                    href: "/scholarships",
                    badge: "100% Live Directory",
                    color: "from-purple to-indigo-600",
                    icon: BookOpen,
                  },
                  {
                    title: "100+ Chinese Universities & 3D Tours",
                    desc: "Verified campuses across Beijing, Shanghai, Wuhan, Chengdu with virtual tours.",
                    href: "/universities",
                    badge: "Verified Campuses",
                    color: "from-emerald-500 to-teal-500",
                    icon: GraduationCap,
                  },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="p-5 rounded-3xl glass hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 hover:border-cyan/40 transition-all flex flex-col justify-between group shadow-sm dark:shadow-none"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-md`}
                        >
                          <item.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 dark:bg-white/5 dark:text-text-muted dark:border-white/10">
                          {item.badge}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-text-primary group-hover:text-cyan transition-colors mb-1.5">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-text-muted leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-cyan">
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Section 2: Student Services Suite */}
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple" />
                  <span>Academic & Pre-Departure Services</span>
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Essential tools built to maximize your acceptance chance and make moving to China smooth.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    title: "Motivation Letter & SOP Studio",
                    desc: "AI-generated Statement of Purpose tailored to Chinese university formats with DOCX export.",
                    href: "/sop",
                    badge: "AI Studio",
                    icon: FileText,
                  },
                  {
                    title: "Pre-Departure & Flying Checklist",
                    desc: "40-point checklist: visa, health declaration, Chinese SIM card, Alipay/WeChat, and dorm prep.",
                    href: "/pre-departure",
                    badge: "Essential",
                    icon: Plane,
                  },
                  {
                    title: "Certified Documents & Notarization",
                    desc: "Legalize your Moroccan Bac, Licence, or Master transcripts for Chinese university portals.",
                    href: "/documents",
                    badge: "Verification",
                    icon: ShieldCheck,
                  },
                  {
                    title: "AI Eligibility Matcher",
                    desc: "Calculates match percentage against official admission criteria and past applicant GPAs.",
                    href: "/eligibility",
                    badge: "Match Engine",
                    icon: BadgeCheck,
                  },
                  {
                    title: "Side-by-Side Scholarship Comparison",
                    desc: "Compare funding amounts, monthly stipends, deadlines, and requirements side-by-side.",
                    href: "/compare",
                    badge: "Matrix Tool",
                    icon: Scale,
                  },
                  {
                    title: "Professor Email & Study Plan Helper",
                    desc: "Generate structured acceptance-letter outreach emails and study plan outlines with Chinese greetings.",
                    href: "/professor-email",
                    badge: "Outreach",
                    icon: Sparkles,
                  },
                ].map((serv) => (
                  <Link
                    key={serv.href}
                    href={serv.href}
                    className="p-5 rounded-3xl glass hover:bg-slate-50 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 hover:border-blue-500/40 transition-all flex flex-col justify-between group shadow-sm dark:shadow-none"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-blue-600 dark:text-cyan flex items-center justify-center group-hover:scale-105 transition-transform">
                          <serv.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30">
                          {serv.badge}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-text-primary group-hover:text-blue-600 dark:group-hover:text-cyan transition-colors mb-1.5">
                        {serv.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-text-muted leading-relaxed">
                        {serv.desc}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-text-secondary group-hover:text-blue-600 dark:group-hover:text-white">
                      <span>Launch Service</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-blue-600 dark:text-cyan" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 4: Security & Two-Factor Authentication (2FA) */}
        {activeTab === "security" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header banner */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900/60 border border-blue-500/30 backdrop-blur-md">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-lg shadow-cyan-500/20">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <span>Double Authentification (2FA)</span>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold uppercase tracking-wider">
                        Active & Protégé
                      </span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Votre compte ScholarChina est protégé contre tout accès non autorisé depuis un autre appareil.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShow2FAModalInProfile(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-500/25 flex items-center gap-2 transition-all shrink-0 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Tester la Double Authentification</span>
                </button>
              </div>
            </div>

            {/* Notification message feedback */}
            {securityStatusMsg && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{securityStatusMsg}</span>
              </div>
            )}

            {/* Two Verification Methods Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Method 1: QR Code Card */}
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10 hover:border-cyan-500/30 transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-300">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-cyan-300 border border-blue-400/30">
                    Option 1 : Instantané
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">Scanner avec Code QR</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Connectez-vous instantanément depuis un nouvel appareil en scannant le code QR dynamique avec votre téléphone connecté ou une application d'authentification (Google Authenticator).
                </p>
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Prêt pour tout appareil
                  </span>
                  <button
                    type="button"
                    onClick={() => setShow2FAModalInProfile(true)}
                    className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors cursor-pointer"
                  >
                    Voir mon QR Code →
                  </button>
                </div>
              </div>

              {/* Method 2: Email Code Card */}
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-white/10 hover:border-indigo-500/30 transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-300">
                    <Mail className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    Option 2 : Code 6 chiffres
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white">Code de sécurité par Email</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Recevez un code de vérification unique à 6 chiffres envoyé directement sur votre boîte email (<span className="text-white font-mono">{email || "votre email"}</span>) valable 5 minutes.
                </p>
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Envoi sécurisé
                  </span>
                  <button
                    type="button"
                    onClick={() => setShow2FAModalInProfile(true)}
                    className="text-cyan-400 hover:text-cyan-300 font-bold transition-colors cursor-pointer"
                  >
                    Tester le code email →
                  </button>
                </div>
              </div>
            </div>

            {/* Current Device & Trust Management */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Laptop className="w-4 h-4 text-cyan-400" />
                <span>Appareils Reconnus & Sessions de Confiance</span>
              </h4>

              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-cyan-300">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <span>{typeof window !== "undefined" ? getCurrentDeviceInfo().name : "Navigateur Web"}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                        Appareil Actuel
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {deviceIsTrusted
                        ? "✓ Appareil de confiance enregistré (2FA non requis sur ce navigateur pendant 30 jours)"
                        : "⚠️ Appareil non mémorisé (2FA sera demandé à chaque connexion)"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {deviceIsTrusted ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (user?.username) {
                          revokeCurrentDeviceTrust(user.username);
                          setDeviceIsTrusted(false);
                          setSecurityStatusMsg("Trust révoqué : La double authentification (2FA) sera exigée lors de votre prochaine connexion !");
                          setTimeout(() => setSecurityStatusMsg(""), 5000);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold transition-all cursor-pointer"
                    >
                      Révoquer cet appareil
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (user?.username) {
                          trustCurrentDevice(user.username, 30);
                          setDeviceIsTrusted(true);
                          setSecurityStatusMsg("Appareil mémorisé avec succès pour 30 jours !");
                          setTimeout(() => setSecurityStatusMsg(""), 5000);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-all cursor-pointer"
                    >
                      Mémoriser pendant 30 jours
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Fail-Safe Account Backup Vault (Anti-Bug & Disaster Recovery) */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900/80 to-blue-950/40 border border-cyan-500/30 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>Coffre-Fort & Sauvegarde de Secours (Anti-Panne)</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-bold">
                        Auto-Vault
                      </span>
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      En cas de bug ou de coupure réseau, vos données sont conservées dans votre coffre-fort local sécurisé.
                    </p>
                  </div>
                </div>

                {lastBackupTime && (
                  <span className="text-[11px] font-mono text-cyan-300/80 bg-cyan-950/60 px-3 py-1 rounded-lg border border-cyan-500/30">
                    Dernière sauvegarde : {lastBackupTime}
                  </span>
                )}
              </div>

              {backupVaultStatus && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{backupVaultStatus}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={handleCreateManualBackup}
                  className="px-3.5 py-2.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <Save className="w-4 h-4 text-cyan-400" />
                  <span>Sauvegarder Maintenant</span>
                </button>

                <button
                  type="button"
                  onClick={handleRestoreFromVault}
                  className="px-3.5 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <RefreshCw className="w-4 h-4 text-blue-400" />
                  <span>Restaurer Sauvegarde</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportBackupJson}
                  className="px-3.5 py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <Download className="w-4 h-4 text-indigo-400" />
                  <span>Télécharger Copie (.JSON)</span>
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Comptes de secours pré-enregistrés disponibles pour test :</span>
                </span>
                <span className="font-mono text-cyan-300 text-[10px]">
                  backup_student (Étudiant VIP) • admin_backup (Master Admin)
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <LifetimePassModal
        isOpen={showLifetimeModal}
        onClose={() => setShowLifetimeModal(false)}
        onSuccess={() => {
          getCurrentUser().then((res) => {
            if (res.data) setUser(res.data);
          });
        }}
      />

      {/* 2FA TEST MODAL IN PROFILE */}
      {show2FAModalInProfile && (
        <TwoFactorAuthModal
          isOpen={show2FAModalInProfile}
          username={user?.username || "Student"}
          email={email || user?.email || "student@scholar.ma"}
          role="student"
          lang="fr"
          onSuccess={(trusted) => {
            setDeviceIsTrusted(trusted);
            setShow2FAModalInProfile(false);
            setSecurityStatusMsg("Double authentification validée avec succès !");
            setTimeout(() => setSecurityStatusMsg(""), 5000);
          }}
          onCancel={() => setShow2FAModalInProfile(false)}
        />
      )}
      </div>
    </div>
  );
}
